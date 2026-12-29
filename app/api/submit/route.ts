// Next.js loopback preview only. Production dispatches via cloudflare/worker.mjs.
import { generateKeyPair, exportJWK } from "jose";
import { randomBytes } from "node:crypto";
import { POST as book } from "../book/route";
import { NextRequest } from "next/server";
import { submit } from "@/cloudflare/forms.mjs";
import { POST as podcast } from "../podcast-distribution/apply/route";
import { POST as ghostwriting } from "../ghostwriting-for-linkedin/apply/route";

async function previewKeys() {
  const { privateKey } = await generateKeyPair("RSA-OAEP-256", {
    extractable: true,
    modulusLength: 3072,
  });
  const localLimit = { limit: async () => ({ success: true }) };
  return {
    SUBMISSION_KEY: JSON.stringify(await exportJWK(privateKey)),
    STUDIO_AUTH_SECRET: randomBytes(32).toString("hex"),
    BOOK_LIMIT: localLimit,
    FORM_LIMIT: localLimit,
  };
}
let keys: ReturnType<typeof previewKeys> | undefined;
async function handle(req: NextRequest) {
  if (
    process.env.NODE_ENV !== "development" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(req.nextUrl.hostname)
  )
    return new Response(null, { status: 404 });
  if (
    req.method === "POST" &&
    (req.headers.get("origin") !== req.nextUrl.origin ||
      Number(req.headers.get("content-length")) > 24000)
  )
    return new Response(null, { status: 403 });
  keys ??= previewKeys();
  const result = await submit(req, await keys, {
    podcast,
    ghostwriting,
    book: async (r: NextRequest) => {
      const secret = process.env.TURNSTILE_SECRET;
      if (!secret)
        return Response.json(
          { error: "Turnstile is not configured in local preview." },
          { status: 503 },
        );
      const { proof } = await r.clone().json();
      const check = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ secret, response: proof }),
        },
      );
      const v = await check.json();
      if (
        !v.success ||
        v.action !== "booking" ||
        v.hostname !== req.nextUrl.hostname
      )
        return Response.json(
          { error: "Verification required." },
          { status: 403 },
        );
      return book(r);
    },
    countBooking: async () => {},
  });
  result.headers.set("Cache-Control", "private, no-store");
  return result;
}
export { handle as GET, handle as POST };
