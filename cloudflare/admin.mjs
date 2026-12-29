import { identity } from "./security.mjs";
import { createHmac, randomBytes, randomInt } from "node:crypto";
import { sendAlertEmail } from "../lib/booking/alert";
import { pages, paths, dynamicDoc, valid } from "./catalog.mjs";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
};
const json = (v, status = 200, cookie) =>
  Response.json(v, {
    status,
    headers: { ...headers, ...(cookie ? { "Set-Cookie": cookie } : {}) },
  });
const fail = (error, status = 400) => json({ error }, status);
const sign = (env, s) =>
  createHmac("sha256", env.STUDIO_AUTH_SECRET)
    .update("studio:" + s)
    .digest("hex");
const cookie = "__Host-cinemora-admin";
const session = (value, seconds) =>
  cookie +
  "=" +
  value +
  "; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=" +
  seconds;
function sid(req, env) {
  const token = req.headers
    .get("Cookie")
    ?.match(/(?:^|;\s*)__Host-cinemora-admin=([a-f0-9]{64})(?:;|$)/)?.[1];
  return token && identity(req)
    ? sign(env, "session:" + identity(req) + ":" + token)
    : "";
}
export async function authorized(req, env) {
  const id = sid(req, env);
  return (
    !!id &&
    !!(await env.INSIGHTS.prepare(
      "SELECT 1 FROM studio_auth WHERE id=? AND expires>?",
    )
      .bind(id, Date.now())
      .first())
  );
}
async function login(req, env, action) {
  const db = env.INSIGHTS,
    now = Date.now();
  const user = identity(req);
  if (!user) return fail("Access required.", 403);
  if (action === "request") {
    const challenge = randomBytes(32).toString("hex");
    const hour = Math.floor(now / 3600000);
    const quota = await db
      .prepare(
        "INSERT INTO studio_auth(id,digest,created,expires,attempts) VALUES(?, '',?,?,1) ON CONFLICT(id) DO UPDATE SET attempts=attempts+1 WHERE attempts<6",
      )
      .bind("hour-" + hour, now, (hour + 1) * 3600000)
      .run();
    if (!quota.meta.changes)
      return fail("Too many requests. Try again next hour.", 429);
    const code = String(randomInt(10000000, 100000000));
    await db
      .prepare("DELETE FROM studio_auth WHERE expires<=?")
      .bind(now)
      .run();
    const result = await db
      .prepare(
        "INSERT INTO studio_auth(id,digest,created,expires) VALUES ('code',?,?,?) ON CONFLICT(id) DO UPDATE SET digest=excluded.digest,created=excluded.created,expires=excluded.expires,attempts=0 WHERE created<=?",
      )
      .bind(
        sign(env, "otp:" + user + ":" + challenge + ":" + code),
        now,
        now + 300000,
        now - 90000,
      )
      .run();
    if (!result.meta.changes)
      return fail(
        "Please wait 90 seconds before requesting another code.",
        429,
      );
    await sendAlertEmail(
      "Your Cinemora Studio sign-in code",
      "Your code is " +
        code +
        ". It expires in 5 minutes. Only use it on the Cinemora admin page. If you did not request this, ignore this email.",
    );
    return json(
      { ok: true },
      200,
      "__Host-studio-check=" +
        challenge +
        "; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=300",
    );
  }
  const challenge = req.headers
    .get("Cookie")
    ?.match(/(?:^|;\s*)__Host-studio-check=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!challenge) return fail("Request a fresh code in this browser.", 401);
  const { code } = await req.json();
  if (typeof code !== "string" || !/^\d{8}$/.test(code))
    return fail("Enter the eight-digit code.");
  const ticket = await db
    .prepare(
      "UPDATE studio_auth SET attempts=attempts+1 WHERE id='code' AND attempts<5 AND expires>? RETURNING created",
    )
    .bind(now)
    .first();
  if (
    !ticket ||
    !(
      await db
        .prepare(
          "DELETE FROM studio_auth WHERE id='code' AND created=? AND digest=?",
        )
        .bind(
          ticket.created,
          sign(env, "otp:" + user + ":" + challenge + ":" + code),
        )
        .run()
    ).meta.changes
  )
    return fail(
      "Code invalid or expired. Request another after five attempts.",
      401,
    );
  const token = randomBytes(32).toString("hex");
  await db
    .prepare(
      "INSERT INTO studio_auth(id,digest,created,expires) VALUES(?, '',?,?)",
    )
    .bind(sign(env, "session:" + user + ":" + token), now, now + 7200000)
    .run();
  return json({ ok: true }, 200, session(token, 7200));
}
const mediaTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
};
async function upload(req, env) {
  const mime = req.headers.get("Content-Type"),
    n = Number(req.headers.get("Content-Length"));
  if (!Object.hasOwn(mediaTypes, mime) || !n || n > 50 * 1024 * 1024)
    return fail("Use JPG, PNG, WebP, MP4 or WebM files up to 50 MB.");
  const name = decodeURIComponent(
    req.headers.get("X-File-Name") || "Media",
  ).slice(0, 155);
  const id = crypto.randomUUID() + "." + mediaTypes[mime];
  await env.MEDIA.put(id, req.body, { httpMetadata: { contentType: mime } });
  await env.INSIGHTS.prepare("INSERT INTO studio_media VALUES(?,?,?,?,?)")
    .bind(id, name, mime, n, Date.now())
    .run();
  return json({ id, name, mime, bytes: n });
}
export async function media(req, env, key) {
  if (
    !/^[a-f0-9-]{36}\.(webp|jpg|png|mp4|webm)$/.test(key) ||
    !["GET", "HEAD"].includes(req.method)
  )
    return fail("Not found", 404);
  const obj =
    req.method === "HEAD"
      ? await env.MEDIA.head(key)
      : await env.MEDIA.get(key, { range: req.headers });
  if (!obj) return fail("Not found", 404);
  const h = new Headers({
    ETag: obj.httpEtag,
    "Accept-Ranges": "bytes",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Cache-Control": "public,max-age=31536000,immutable",
  });
  obj.writeHttpMetadata(h);
  const part = obj.range;
  h.set("Content-Length", String(part?.length ?? obj.size));
  if (part)
    h.set(
      "Content-Range",
      "bytes " +
        part.offset +
        "-" +
        (part.offset + part.length - 1) +
        "/" +
        obj.size,
    );
  return new Response(obj.body ?? null, {
    headers: h,
    status: part ? 206 : 200,
  });
}
export async function admin(req, env, url, report) {
  if (!identity(req)) return fail("Access required.", 403);
  const db = env.INSIGHTS;
  if (
    url.pathname === "/cms" ||
    url.pathname === "/cms/" ||
    url.pathname === "/admin" ||
    url.pathname === "/admin/"
  ) {
    return new Response(
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cinemora Studio</title><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/studio.css"></head><body><div id="root"></div><script defer src="/studio.js"></script></body></html>',
      {
        headers: {
          ...headers,
          "Content-Type": "text/html;charset=UTF-8",
          "Content-Security-Policy":
            "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'; form-action 'self'; img-src 'self' data:",
        },
      },
    );
  }
  const action = url.pathname.slice("/api/admin/".length),
    post = req.method === "POST";
  if (!post && req.method !== "GET") return fail("Unsupported method", 405);
  if (post) {
    if (
      req.headers.get("origin") !== url.origin ||
      req.headers.get("sec-fetch-site") === "cross-site" ||
      req.headers.get("X-Studio") !== "1"
    )
      return fail("Invalid origin", 403);
    if (
      action !== "upload" &&
      (!req.headers.get("content-type")?.startsWith("application/json") ||
        Number(req.headers.get("content-length")) > 125000)
    )
      return fail("Invalid submission.");
    if (action === "request" || action === "verify")
      return login(req, env, action);
  }
  if (!(await authorized(req, env))) return fail("Sign in to continue.", 401);
  if (post && action === "logout") {
    await db
      .prepare("DELETE FROM studio_auth WHERE id=?")
      .bind(sid(req, env))
      .run();
    return json({ ok: true }, 200, session("", 0));
  }
  if (!post && action === "report") return report(req, env, true);
  if (!post && action === "library") {
    const { results } = await db
      .prepare("SELECT * FROM studio_media ORDER BY created DESC")
      .all();
    return json(results);
  }
  if (post && action === "upload") return upload(req, env);
  if (post && action === "delete-media") {
    const { id } = await req.json();
    if (
      typeof id !== "string" ||
      !(await db
        .prepare("SELECT 1 FROM studio_media WHERE id=?")
        .bind(id)
        .first())
    )
      return fail("Unknown file.");
    if (
      await db
        .prepare(
          "SELECT 1 FROM studio_versions WHERE instr(payload,?)>0 LIMIT 1",
        )
        .bind("/media/" + id)
        .first()
    )
      return fail("A saved version still uses this file.");
    await env.MEDIA.delete(id);
    await db.prepare("DELETE FROM studio_media WHERE id=?").bind(id).run();
    return json({ ok: true });
  }
  if (!post && action === "index") {
    const { results } = await db
      .prepare(
        "SELECT doc, MAX(rev) rev,stage,modified,json_extract(payload,'$.title') title FROM studio_versions GROUP BY doc ORDER BY modified DESC",
      )
      .all();
    return json({ defaults: pages, paths, docs: results });
  }
  const doc = url.searchParams.get("doc");
  if (!Object.hasOwn(pages, doc) && !dynamicDoc(doc))
    return fail("Choose a valid page address.");
  if (!post && action === "document") {
    const history = (
      await db
        .prepare(
          "SELECT rev,stage,modified FROM studio_versions WHERE doc=? ORDER BY rev DESC LIMIT 100",
        )
        .bind(doc)
        .all()
    ).results;
    const rev = Number(url.searchParams.get("rev")) || history[0]?.rev;
    const row = rev
      ? await db
          .prepare("SELECT payload FROM studio_versions WHERE doc=? AND rev=?")
          .bind(doc, rev)
          .first()
      : null;
    const live = await db
      .prepare(
        "SELECT stage,payload FROM studio_versions WHERE doc=? AND stage!='draft' ORDER BY rev DESC LIMIT 1",
      )
      .bind(doc)
      .first();
    return json({
      live:
        live?.stage === "published"
          ? { ...pages[doc], ...JSON.parse(live.payload) }
          : pages[doc] || null,
      history,
      data: row
        ? { ...pages[doc], ...JSON.parse(row.payload) }
        : pages[doc] || null,
    });
  }
  if (post && action === "save") {
    const { data, stage, rev } = await req.json();
    if (
      !Number.isSafeInteger(rev) ||
      rev < 0 ||
      !["published", "draft", "archived"].includes(stage)
    )
      return fail("Invalid version.");
    if (!valid(doc, data))
      return fail(
        "Complete the required fields. Check links and media, then try again.",
      );
    const payload = JSON.stringify(data);
    if (payload.length > 90000) return fail("This page is too long.");
    const saved = await db
      .prepare(
        "INSERT INTO studio_versions(doc,rev,stage,payload,modified) SELECT ?,?,?,?,? WHERE COALESCE((SELECT MAX(rev) FROM studio_versions WHERE doc=?),0)=?",
      )
      .bind(doc, rev + 1, stage, payload, Date.now(), doc, rev)
      .run();
    return saved.meta.changes
      ? json({ rev: rev + 1 })
      : fail("A newer version exists. Reopen the editor before saving.", 409);
  }
  return fail("Not found", 404);
}
