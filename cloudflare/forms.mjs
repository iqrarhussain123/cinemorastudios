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
/**
 * Idempotency for the mutating form actions.
 *
 * Without this, a submission whose response is lost in transit — a flaky
 * connection, a background tab, a browser retry — books a second meeting and
 * sends a second notification when the visitor tries again. The client sends
 * the same nonce on every retry of one attempt, so the second request returns
 * the first request's answer instead of running the handler twice.
 *
 * The row is claimed before the handler runs, not after, so two requests
 * racing in parallel cannot both pass the check. The loser is told the first
 * is still in flight rather than being handed an empty response.
 */
const REPLAY_WINDOW = 3600000;

async function claim(env, nonce) {
  const now = Date.now();
  const taken = await env.INSIGHTS.prepare(
    "INSERT INTO form_submissions(id,response,created) VALUES(?,'',?) ON CONFLICT(id) DO NOTHING",
  )
    .bind(nonce, now)
    .run();
  if (taken.meta?.changes) return { fresh: true };

  const prior = await env.INSIGHTS.prepare(
    "SELECT response FROM form_submissions WHERE id=? AND created>?",
  )
    .bind(nonce, now - REPLAY_WINDOW)
    .first();
  // No row means the nonce is older than the window; treat it as fresh rather
  // than refusing a visitor who came back much later.
  if (!prior) return { fresh: true };
  return { fresh: false, response: prior.response ? JSON.parse(prior.response) : null };
}

async function record(env, nonce, data) {
  await env.INSIGHTS.batch([
    env.INSIGHTS.prepare("UPDATE form_submissions SET response=? WHERE id=?").bind(
      JSON.stringify(data),
      nonce,
    ),
    env.INSIGHTS.prepare("DELETE FROM form_submissions WHERE created<=?").bind(
      Date.now() - REPLAY_WINDOW,
    ),
  ]);
}

/** Release a claim so a genuine failure can be retried rather than wedged. */
function release(env, nonce) {
  return env.INSIGHTS.prepare("DELETE FROM form_submissions WHERE id=? AND response=''")
    .bind(nonce)
    .run()
    .catch(() => {});
}

let previous, privateKey;
export async function submit(request, env, handlers) {
  const jwk = JSON.parse(env.SUBMISSION_KEY);
  if (request.method === "GET") {
    const { n, e, kty } = jwk;
    return Response.json({ key: { n, e, kty, alg: algo }, time: Date.now() });
  }
  let action, payload, reply, nonce;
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
    nonce = data.nonce;
    if (
      !Number.isSafeInteger(data.time) ||
      Math.abs(Date.now() - data.time) > 120000 ||
      reply.length !== 32 ||
      // Older clients cached before this shipped send no nonce; those still
      // work, they simply get no replay protection.
      (nonce != null && !/^[0-9a-f-]{36}$/.test(nonce)) ||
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

  // "restore" only reads, so it is left out: replaying it is harmless and it
  // must keep working when a visitor reloads the page.
  const guarded = nonce && (action === "book" || action === "apply");
  if (guarded) {
    const seen = await claim(env, nonce);
    if (!seen.fresh) {
      return seen.response
        ? respond(seen.response.body, seen.response.status, seen.response.cookie)
        : respond(
            { error: "That submission is still going through. Give it a moment." },
            409,
          );
    }
  }

  const text = JSON.stringify(payload);
  const headers = new Headers(request.headers);
  headers.set("Content-Length", String(encoder.encode(text).length));
  const inner = new Request(request.url, {
    method: "POST",
    headers,
    body: text,
  });
  Object.defineProperty(inner, "nextUrl", { value: new URL(request.url) });
  // Replays return exactly what the first attempt produced, cookie included —
  // without it a replayed "apply" would leave the visitor unable to restore.
  const settle = async (body, status = 200, cookie) => {
    if (guarded) await record(env, nonce, { body, status, cookie }).catch(() => {});
    return respond(body, status, cookie);
  };
  const abandon = async (body, status) => {
    if (guarded) await release(env, nonce);
    return respond(body, status);
  };

  let result;
  try {
    result = await handler(inner);
  } catch (error) {
    // The handler threw, so nothing was recorded; let the visitor try again.
    await abandon({ error: "Something went wrong. Please try again." }, 500);
    throw error;
  }
  const data = await result.json();
  if (!result.ok) return abandon(data, result.status);
  if (action === "book") {
    await handlers
      .countBooking(request, env, payload)
      .catch(() => console.error("Booking count unavailable"));
    return settle({
      confirmed: true,
      meetLink: payload.application ? null : data.meetLink,
    });
  }
  if (payload.stage !== "qualification") return settle(data);
  const app = parseApplication(payload);
  if (!app) return abandon({ error: "Your form expired. Please start again." }, 410);
  const id = binding(request) || crypto.randomUUID();
  const receipt = await new EncryptJWT({ app })
    .setProtectedHeader({ alg: "dir", enc })
    .setIssuedAt()
    .setExpirationTime("1h")
    .setIssuer(issuer)
    .setAudience("calendar")
    .encrypt(receiptKey(env, id));
  return settle(
    { ...data, receipt },
    200,
    tag +
      "=" +
      id +
      "; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Strict",
  );
}
