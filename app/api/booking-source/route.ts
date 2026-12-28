import { platform, utmSource } from "@/lib/booking/source";
import { readSource, sourceCookie } from "@/lib/booking/source-cookie";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  if (!origin || origin !== url.origin || request.headers.get("sec-fetch-site") === "cross-site" ||
      !request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({}, {status:403});
  }
  const input = await request.json().catch(() => null);
  if (typeof input?.allow !== "boolean") return Response.json({}, {status:400});
  const headers = new Headers({"Cache-Control":"private, no-store"});
  if (!input.allow || request.headers.get("sec-gpc") === "1") {
    headers.set("Set-Cookie",sourceCookie(null));
    return Response.json({source:null},{headers});
  }

  const ref = request.headers.get("referer");
  const page = ref && URL.canParse(ref) ? new URL(ref) : null;
  const tagged = page?.origin === origin ? platform(utmSource(page.searchParams)) : null;
  const source = readSource(request) ?? tagged ?? platform(input.source);
  if (source) headers.set("Set-Cookie",sourceCookie(source));
  return Response.json({source},{headers});
}
