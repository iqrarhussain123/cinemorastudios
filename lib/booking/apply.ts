import { NextRequest, NextResponse } from "next/server";
import { parseContact, parseAttribution } from "@/lib/podcast-distribution/application";
import { type Offer, parseApplication } from "./funnel";

export async function apply(request: NextRequest, offer: Offer, webhook: string) {
  const response = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  const origin = request.headers.get("origin");
  // Next may expose an internal localhost URL while the browser uses the public
  // host (including behind Cloudflare). Compare against the forwarded authority.
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host).split(",")[0].trim();
  const protocol = (request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "")).split(",")[0].trim();
  if (origin && origin !== `${protocol}://${host}`) return response({ error: "Please submit the application from this website." }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > 16000) return response({ error: "Please shorten your answers and try again." }, 413);
  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 16000) return response({ error: "Please shorten your answers and try again." }, 413);
    input = JSON.parse(raw);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("invalid");
  } catch { return response({ error: "Please check your application and try again." }, 400); }
  if (input.website) return response({ error: "Please try again." }, 400);
  const contact = parseContact(input);
  const stage = input.stage;
  if (!contact || (stage !== "contact" && stage !== "qualification")) return response({ error: "Check your contact details. You can leave the profile blank." }, 400);
  if (typeof input.applicationId !== "string" || !/^[a-zA-Z0-9-]{16,80}$/.test(input.applicationId)) return response({ error: "Please refresh the page and try again." }, 400);
  const app = stage === "qualification" ? parseApplication({ ...input, offer }) : null;
  if (stage === "qualification" && !app) return response({ error: "Please answer every question." }, 400);
  // The calendar can accept the complete application even when the optional CRM is offline.
  const result = (saved: boolean) => response({ saved, accepted: true, ...(app ? { qualified: app.qualified } : {}) });
  if (!webhook) return result(false);
  try {
    const endpoint = new URL(webhook);
    const localTest = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(endpoint.hostname);
    if (endpoint.protocol !== "https:" && !localTest) throw new Error("invalid endpoint");
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Idempotency-Key": `${input.applicationId}:${stage}` },
      body: JSON.stringify({
        ...contact, ...app, ...parseAttribution(input.attribution),
        applicationId: input.applicationId, stage, offer,
        qualified: app?.qualified ?? null,
        tags: stage === "contact" ? [offer, "application-started"] : [offer, app?.qualified ? "qualified" : "nurture"],
        newsletterConsent: input.newsletterConsent === true,
      }),
      signal: AbortSignal.timeout(3500),
      cache: "no-store",
    });
    return result(upstream.ok);
  } catch { return result(false); }
}
