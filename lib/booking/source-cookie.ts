import { createHmac, timingSafeEqual } from "node:crypto";
import { platform, type Platform } from "./source";

const production = process.env.NODE_ENV === "production";
const cookie = production ? "__Host-cinemora-source" : "cinemora-source";
const lifetime = 30 * 60;

function signature(value: string) {
  const secret = process.env.BOOKING_SOURCE_SECRET || (!production && "local-development-only");
  if (!secret) throw new Error("Missing booking source signing key.");
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function readSource(request: Request): Platform | null {
  if (request.headers.get("sec-gpc") === "1") return null;
  const raw = request.headers.get("cookie")?.split(/;\s*/).find(c => c.startsWith(cookie + "="));
  if (!raw) return null;
  const [key, expires, mac, ...extra] = raw.slice(cookie.length + 1).split(".");
  if (!mac || extra.length || !/^\d+$/.test(expires) || Number(expires) <= Date.now() || platform(key) !== key) return null;
  const expected = Buffer.from(signature(key + "." + expires));
  const supplied = Buffer.from(mac);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected) ? platform(key) : null;
}

export function sourceCookie(source: Platform | null) {
  const payload = source + "." + (Date.now() + lifetime * 1000);
  const value = source ? payload + "." + signature(payload) : "";
  return cookie + "=" + value + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
    (source ? lifetime : 0) + (production ? "; Secure" : "");
}
