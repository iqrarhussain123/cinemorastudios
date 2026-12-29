// Local browser test fixture. Never forward a form or create an actual booking.
import { build } from "esbuild";
import { generateKeyPair, exportJWK } from "jose";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
const localModule = async () => {
  const result = await build({
    entryPoints: ["cloudflare/forms.mjs"],
    platform: "node",
    target: "node20",
    format: "esm",
    bundle: true,
    write: false,
  });
  return import(
    "data:text/javascript;base64," +
      Buffer.from(result.outputFiles[0].contents).toString("base64")
  );
};
export async function fixture(page, onBooking = () => {}) {
  const { submit } = await localModule();
  const keys = await generateKeyPair("RSA-OAEP-256", { extractable: true });
  const mock = { limit: async () => ({ success: true }) };
  const env = {
    SUBMISSION_KEY: JSON.stringify(await exportJWK(keys.privateKey)),
    STUDIO_AUTH_SECRET: randomBytes(32).toString("hex"),
    BOOK_LIMIT: mock,
    FORM_LIMIT: mock,
  };
  const apply = async () => Response.json({ accepted: true, saved: false });
  await page.route("**/api/book", (route) => route.abort());
  await page.route("**/api/submit", async (route) => {
    const req = route.request();
    const raw = req.postData();
    if (raw)
      assert.doesNotMatch(
        raw,
        /example\.test|Test Founder|Private business description/,
      );
    const request = new Request(req.url(), {
      method: req.method(),
      headers: await req.allHeaders(),
      body: raw,
    });
    const result = await submit(request, env, {
      podcast: apply,
      ghostwriting: apply,
      book: async (req) => {
        onBooking(await req.json());
        return Response.json({ meetLink: null });
      },
      countBooking: async () => {},
    });
    await route.fulfill({
      status: result.status,
      headers: Object.fromEntries(result.headers),
      body: await result.text(),
    });
  });
  await page.route(
    "https://challenges.cloudflare.com/turnstile/v0/api.js*",
    (r) =>
      r.fulfill({
        contentType: "application/javascript",
        body: "window.turnstile={render:(el,opts)=>{opts.callback('local-test-only');return 'local'},remove:()=>{}}",
      }),
  );
}
