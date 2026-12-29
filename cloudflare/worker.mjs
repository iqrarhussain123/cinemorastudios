import { submit } from "./forms.mjs";
import { guard, protect } from "./security.mjs";
import { GET as availability } from "../app/api/availability/route";
import { POST as bookingSource } from "../app/api/booking-source/route";
import { POST as book } from "../app/api/book/route";
import { POST as podcast } from "../app/api/podcast-distribution/apply/route";
import { POST as ghostwriting } from "../app/api/ghostwriting-for-linkedin/apply/route";
import { admin, media } from "./admin.mjs";
import { publication } from "./publish.mjs";
import { readSource } from "../lib/booking/source-cookie";
import { platform } from "../lib/booking/source";
import { parseMetric, parseTraffic, slug } from "../lib/insights/schema";

const day = (offset = 0) =>
  new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
const json = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
function audience(req) {
  if (req.headers.get("sec-gpc") === "1") return {};
  const country = req.cf?.country || "";
  const language =
    req.headers
      .get("accept-language")
      ?.toLowerCase()
      .match(/^([a-z]{2})(?:-|,|;|$)/)?.[1] || "";
  return {
    country: /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : "",
    language,
  };
}
async function insights(request, env, signedIn = false) {
  const db = env.INSIGHTS;
  if (request.method === "GET") {
    if (!signedIn) return json({}, 404);
    const days = Math.min(
      90,
      Math.max(
        1,
        Math.floor(Number(request.nextUrl.searchParams.get("days")) || 7),
      ),
    );
    const { results } = await db
      .prepare(
        "SELECT day, metric, total FROM counts WHERE day >= ? ORDER BY day DESC",
      )
      .bind(day(days - 1))
      .all();
    return json({
      storage: "Cloudflare D1",
      rows: results.map(({ day, metric, total }) => ({
        ...JSON.parse(metric),
        date: day,
        count: total,
      })),
    });
  }
  if (request.headers.get("sec-gpc") === "1") return json({ ok: true });
  const events = await request.json().catch(() => null);
  if (!Array.isArray(events) || !events.length || events.length > 20)
    return json({}, 400);
  const counts = new Map();
  for (const raw of events) {
    const metric = parseMetric(raw);
    if (!metric) return json({}, 400);
    if (metric.kind === "booking") continue; // The calendar handler is authoritative.
    metric.source = platform(metric.source) || metric.source;
    metric.first = platform(metric.first) || metric.first;
    const key = JSON.stringify({ ...metric, ...audience(request) });
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const add = db.prepare(
    "INSERT INTO counts(day,metric,total) VALUES(?,?,?) ON CONFLICT(day,metric) DO UPDATE SET total=total+excluded.total",
  );
  await db.batch([
    ...Array.from(counts, ([key, n]) => add.bind(day(), key, n)),
    db.prepare("DELETE FROM counts WHERE day<=?").bind(day(90)),
  ]);
  return json({ ok: true });
}

async function countBooking(req, env, body) {
  const t =
    req.headers.get("sec-gpc") === "1" ? null : parseTraffic(body.traffic);
  const ctx = t ? body.context : null;
  const source = t
    ? readSource(req) || platform(t.source) || t.source
    : "unattributed";
  const row = {
    ...(t ? audience(req) : {}),
    ...(t || {
      first: source,
      entry: "",
      visitor: "",
      medium: "",
      campaign: "",
      content: "",
    }),
    source,
    first: t ? platform(t.first) || t.first : source,
    page: t ? (ctx?.page === "/" ? "/" : "/booking") : "",
    device: ["desktop", "mobile", "tablet"].includes(ctx?.device)
      ? ctx.device
      : "",
    cta: typeof ctx?.cta === "string" ? slug(ctx.cta) : "",
    item: body.application?.offer || "direct",
    section: "calendar",
    kind: "booking",
  };
  await env.INSIGHTS.batch([
    env.INSIGHTS.prepare(
      "INSERT INTO counts(day,metric,total) VALUES(?,?,1) ON CONFLICT(day,metric) DO UPDATE SET total=total+1",
    ).bind(day(), JSON.stringify(row)),
    env.INSIGHTS.prepare("DELETE FROM counts WHERE day<=?").bind(day(90)),
  ]);
}
async function verifyAndBook(request, env) {
  const url = new URL(request.url);
  const body = await request
    .clone()
    .json()
    .catch(() => null);
  if (
    typeof body?.proof !== "string" ||
    !body.proof ||
    body.proof.length > 2048 ||
    !env.TURNSTILE_SECRET
  )
    return json({ error: "Please complete the security check." }, 403);
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: env.TURNSTILE_SECRET,
        response: body.proof,
      }),
      signal: AbortSignal.timeout(8000),
    },
  );
  const proof = await response.json();
  if (
    !response.ok ||
    !proof.success ||
    proof.hostname !== url.hostname ||
    proof.action !== "booking"
  )
    return json({ error: "Please retry the security check." }, 403);
  const result = await book(request);
  return result;
}
const routes = new Map([
  ["POST /api/booking-source", bookingSource],
  ["GET /api/availability", availability],
  ["POST /api/submit", submit],
  ["GET /api/submit", submit],

  ["POST /api/insights", insights],
]);
const redirects = new Map([
  ["/privacypolicy", "/privacy-policy"],
  ["/termsofservice", "/terms-of-service"],
]);
const site = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (
      url.hostname === "cinemorastudios.agency" ||
      redirects.has(path) ||
      url.protocol === "http:"
    ) {
      if (url.hostname === "cinemorastudios.agency")
        url.hostname = "www.cinemorastudios.agency";
      url.protocol = "https:";
      url.pathname = redirects.get(path) || path;
      return Response.redirect(url.href, 308);
    }

    if (path === "/insights" || path === "/insights/")
      return Response.redirect(url.origin + "/admin", 302);
    try {
      if (path.startsWith("/media/"))
        return await media(request, env, path.slice(7));
      if (
        path === "/cms" ||
        path === "/cms/" ||
        path === "/admin" ||
        path === "/admin/" ||
        path.startsWith("/api/admin/")
      ) {
        Object.defineProperty(request, "nextUrl", { value: url });
        return await admin(request, env, url, insights);
      }
      const published = await publication(request, env, url);
      if (published) return published;
    } catch {
      if (
        path.startsWith("/api/admin/") ||
        path.startsWith("/admin") ||
        path.startsWith("/cms") ||
        path.startsWith("/media/") ||
        url.searchParams.has("studioPreview") ||
        /^\/(pages|journal)\//.test(path)
      )
        return json({ error: "Service unavailable. Please try again." }, 503);
      console.error("Content unavailable, using original site");
    }
    if (path.startsWith("/api/")) {
      const handler = routes.get(request.method + " " + path);
      if (!handler) return json({}, 404);
      if (request.method === "POST") {
        if (
          request.headers.get("Origin") !== url.origin ||
          request.headers.get("Sec-Fetch-Site") === "cross-site"
        )
          return json({}, 403);
        if (
          !request.headers
            .get("content-type")
            ?.startsWith("application/json") ||
          Number(request.headers.get("content-length")) > 24000
        )
          return json({}, 400);
      }
      try {
        Object.defineProperty(request, "nextUrl", { value: url });
        if (handler === submit)
          return await submit(request, env, {
            podcast,
            ghostwriting,
            book: (r) => verifyAndBook(r, env),
            countBooking,
          });
        return await handler(request, env);
      } catch {
        return json({ error: "Service unavailable. Please try again." }, 503);
      }
    }
    const response = await env.ASSETS.fetch(request);
    let out = new Response(response.body, response);
    // Static Assets may return a complete file for range requests.
    // Supply a valid partial response so video players can seek.
    const range = request.headers.get("Range");
    if (
      path.endsWith(".mp4") &&
      request.method === "GET" &&
      response.status === 200 &&
      range
    ) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      const bytes = await response.arrayBuffer();
      const size = bytes.byteLength;
      let start = match?.[1]
        ? Number(match[1])
        : Math.max(0, size - Number(match?.[2] || size));
      let end =
        match?.[1] && match[2]
          ? Math.min(size - 1, Number(match[2]))
          : size - 1;
      const headers = new Headers(response.headers);
      headers.set("Accept-Ranges", "bytes");
      if (!match || start > end || start >= size) {
        headers.set("Content-Range", "bytes */" + size);
        headers.delete("Content-Length");
        return new Response(null, { status: 416, headers });
      }
      headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
      headers.set("Content-Length", String(end - start + 1));
      out = new Response(bytes.slice(start, end + 1), { status: 206, headers });
    }
    out.headers.set("X-Content-Type-Options", "nosniff");
    out.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    if (path.startsWith("/_next/static/"))
      out.headers.set("Cache-Control", "public, max-age=31536000, immutable");
    if (path.startsWith("/assets/") || path.startsWith("/images/"))
      out.headers.set("Cache-Control", "public, max-age=86400");
    if (path === "/insights") {
      out.headers.set("Cache-Control", "private, no-store");
      out.headers.set("X-Robots-Tag", "noindex");
    }
    return out;
  },
};

const worker = {
  async fetch(req, env) {
    try {
      const stop = await guard(req, env);
      return protect(stop || (await site.fetch(req, env)), req);
    } catch {
      return protect(json({ error: "Please try again later." }, 503), req);
    }
  },
};

export default worker;
