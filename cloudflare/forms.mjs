import {
  CompactEncrypt,
  compactDecrypt,
  importJWK,
  base64url,
  EncryptJWT,
  jwtDecrypt,
} from "jose";
import { createHmac } from "node:crypto";
import { parseApplication } from "../lib/booking/funnel";
import { limitKey } from "./security.mjs";
const encoder = new TextEncoder(),
  decoder = new TextDecoder();
const algo = "RSA-OAEP-256",
  enc = "A256GCM";
const privateOptions = {
  keyManagementAlgorithms: ["dir"],
  contentEncryptionAlgorithms: [enc],
};
const issuer = "cinemora-forms";
const tag = "__Host-cm-flow";
function binding(req) {
  return req.headers
    .get("Cookie")
    ?.match(/(?:^|;\s*)__Host-cm-flow=([a-f0-9-]{36})(?:;|$)/)?.[1];
}
function receiptKey(env, id) {
  return createHmac("sha256", env.STUDIO_AUTH_SECRET)
    .update("form-handoff:" + id)
    .digest();
}
async function restore(req, env, receipt) {
  const id = binding(req);
  if (!id || typeof receipt !== "string") return null;
  try {
    const { payload } = await jwtDecrypt(receipt, receiptKey(env, id), {
      ...privateOptions,
      issuer,
      audience: "calendar",
      requiredClaims: ["exp"],
    });
    return parseApplication(payload.app);
  } catch {
    return null;
  }
}
let previous, privateKey;
export async function submit(request, env, handlers) {
  const jwk = JSON.parse(env.SUBMISSION_KEY);
  if (request.method === "GET") {
    const { n, e, kty } = jwk;
    return Response.json({ key: { n, e, kty, alg: algo }, time: Date.now() });
  }
  let action, payload, reply;
  try {
    if (previous !== env.SUBMISSION_KEY) {
      privateKey = await importJWK(jwk, algo);
      previous = env.SUBMISSION_KEY;
    }
    const { packet } = await request.json();
    if (typeof packet !== "string") throw Error();
    const { plaintext } = await compactDecrypt(packet, privateKey, {
      keyManagementAlgorithms: [algo],
      contentEncryptionAlgorithms: [enc],
    });
    const data = JSON.parse(decoder.decode(plaintext));
    action = data.action;
    payload = data.payload;
    reply = base64url.decode(data.reply);
    if (
      !Number.isSafeInteger(data.time) ||
      Math.abs(Date.now() - data.time) > 120000 ||
      reply.length !== 32 ||
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload)
    )
      throw Error();
  } catch {
    return Response.json({ error: "Invalid submission." }, { status: 400 });
  }
  async function respond(data, status = 200, cookie) {
    const packet = await new CompactEncrypt(
      encoder.encode(JSON.stringify(data)),
    )
      .setProtectedHeader({ alg: "dir", enc })
      .encrypt(reply);
    return Response.json(
      { packet },
      { status, headers: cookie ? { "Set-Cookie": cookie } : {} },
    );
  }
  const key = limitKey(
    env,
    request.headers.get("cf-connecting-ip") || "unknown",
  );
  const limiter = action === "book" ? env.BOOK_LIMIT : env.FORM_LIMIT;
  if (!(await limiter.limit({ key })).success)
    return respond({ error: "Please wait a minute and try again." }, 429);
  const expired = () =>
    respond({ error: "Your form expired. Please start again." }, 410);
  if (action === "restore") {
    const app = await restore(request, env, payload.receipt);
    if (!app || app.offer !== payload.offer) return expired();
    return respond({ name: app.name, email: app.email, offer: app.offer });
  }
  let handler;
  if (action === "apply") {
    handler =
      payload.offer === "podcast"
        ? handlers.podcast
        : payload.offer === "ghostwriting"
          ? handlers.ghostwriting
          : null;
  } else if (action === "book") {
    handler = handlers.book;
    delete payload.application;
    if (payload.receipt != null) {
      const app = await restore(request, env, payload.receipt);
      if (!app || app.offer !== payload.offer) return expired();
      payload.application = app;
    }
    delete payload.receipt;
  }
  if (!handler) return respond({ error: "Unknown form." }, 400);
  const text = JSON.stringify(payload);
  const headers = new Headers(request.headers);
  headers.set("Content-Length", String(encoder.encode(text).length));
  const inner = new Request(request.url, {
    method: "POST",
    headers,
    body: text,
  });
  Object.defineProperty(inner, "nextUrl", { value: new URL(request.url) });
  const result = await handler(inner);
  const data = await result.json();
  if (!result.ok) return respond(data, result.status);
  if (action === "book") {
    await handlers
      .countBooking(request, env, payload)
      .catch(() => console.error("Booking count unavailable"));
    return respond({
      confirmed: true,
      meetLink: payload.application ? null : data.meetLink,
    });
  }
  if (payload.stage !== "qualification") return respond(data);
  const app = parseApplication(payload);
  if (!app) return expired();
  const id = binding(request) || crypto.randomUUID();
  const receipt = await new EncryptJWT({ app })
    .setProtectedHeader({ alg: "dir", enc })
    .setIssuedAt()
    .setExpirationTime("1h")
    .setIssuer(issuer)
    .setAudience("calendar")
    .encrypt(receiptKey(env, id));
  return respond(
    { ...data, receipt },
    200,
    tag +
      "=" +
      id +
      "; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Strict",
  );
}
