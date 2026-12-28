import { createHash, createHmac } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";

let keys, issuer;
const identities = new WeakMap();
export function identity(req) {
  return identities.get(req);
}
export async function authenticate(req, env, preview) {
  const token = preview
    ? req.headers
        .get("Cookie")
        ?.match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1]
    : req.headers.get("Cf-Access-Jwt-Assertion");
  if (
    !token ||
    !env.ACCESS_AUD ||
    !env.ACCESS_OWNER_HASH ||
    !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.ACCESS_ISSUER)
  )
    return false;
  try {
    if (issuer !== env.ACCESS_ISSUER) {
      issuer = env.ACCESS_ISSUER;
      keys = createRemoteJWKSet(new URL(issuer + "/cdn-cgi/access/certs"), {
        timeoutDuration: 4500,
        cacheMaxAge: 600000,
      });
    }
    const { payload: p } = await jwtVerify(token, keys, {
      issuer: env.ACCESS_ISSUER,
      audience: env.ACCESS_AUD,
      algorithms: ["RS256"],
      requiredClaims: ["sub", "exp", "iat", "email"],
      clockTolerance: 5,
    });
    if (
      !p.sub ||
      typeof p.email !== "string" ||
      p.type !== "app" ||
      createHash("sha256")
        .update(p.email.trim().toLowerCase())
        .digest("hex") !== env.ACCESS_OWNER_HASH
    )
      return false;
    identities.set(req, p.sub);
    return true;
  } catch {
    return false;
  }
}

export function limitKey(env, value) {
  return createHmac("sha256", env.STUDIO_AUTH_SECRET)
    .update("limits:" + value)
    .digest("hex");
}
export async function guard(req, env) {
  const url = new URL(req.url),
    path = url.pathname;
  const reject = (status) =>
    new Response(null, {
      status,
      headers: {
        "cache-control": "private, no-store",
        ...(status === 429 ? { "Retry-After": "60" } : {}),
      },
    });
  if (
    !["www.cinemorastudios.agency", "cinemorastudios.agency"].includes(
      url.hostname,
    )
  )
    return reject(404);
  if (
    url.protocol !== "https:" ||
    url.hostname !== "www.cinemorastudios.agency"
  )
    return null;
  const admin =
    /^\/(cms|admin|insights)(\/|$)|^\/api\/admin(\/|$)|^\/studio\.(js|css)$/.test(
      path,
    );
  const preview = url.searchParams.has("studioPreview");
  const api = path.startsWith("/api/");
  if (!api && !admin && !preview) return null;
  if (api && req.headers.get("sec-fetch-site") === "cross-site")
    return reject(403);
  if (
    req.method === "POST" &&
    (req.headers.get("origin") !== url.origin ||
      req.headers.get("sec-fetch-site") === "same-site")
  )
    return reject(403);
  if ((admin || preview) && !(await authenticate(req, env, !admin && preview)))
    return reject(403);
  if (!api) return null;
  if (req.method === "POST") {
    const size = req.headers.get("content-length");
    if (!size || !/^\d+$/.test(size)) return reject(411);
    if (
      Number(size) >
      (path === "/api/admin/upload" ? 52428800 : admin ? 125000 : 24000)
    )
      return reject(413);
  }
  const client = limitKey(
    env,
    req.headers.get("cf-connecting-ip") || "unknown",
  );
  const category =
    path === "/api/book"
      ? "BOOK_LIMIT"
      : path.endsWith("/apply")
        ? "FORM_LIMIT"
        : path === "/api/availability"
          ? "CALENDAR_LIMIT"
          : admin
            ? "STUDIO_LIMIT"
            : "API_LIMIT";
  if (!(await env[category].limit({ key: client })).success) return reject(429);
  return null;
}
export function protect(res, req) {
  const out = new Response(res.body, res),
    h = out.headers;
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Strict-Transport-Security", "max-age=31536000");
  h.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  );
  if (!h.has("Referrer-Policy"))
    h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  const url = new URL(req.url);
  if (url.pathname.startsWith("/api/") || url.searchParams.has("studioPreview"))
    h.set("Cache-Control", "private, no-store");
  if (h.get("Content-Type")?.includes("text/html")) {
    const frame = url.searchParams.has("studioPreview") && res.ok;
    h.set("X-Frame-Options", frame ? "SAMEORIGIN" : "DENY");
    if (!h.has("Content-Security-Policy"))
      h.set(
        "Content-Security-Policy",
        "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests",
      );
  }
  return out;
}
