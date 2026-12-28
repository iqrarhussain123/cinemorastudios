import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { isQualified, episodes, offerPrices, readiness, revenues, parseContact } from "../lib/podcast-distribution/application";

process.env.GHL_WEBHOOK_URL = "https://ghl.example.test/podcast";

test("podcast eligibility covers every option combination", () => {
  let qualified = 0;
  for (const offerPrice of offerPrices) for (const count of episodes) for (const revenue of revenues) for (const ready of readiness) {
    const actual = isQualified({ product: "Founder coaching", offerPrice, episodes: count, revenue, readiness: ready });
    const expected = offerPrice !== "Under $1,000" && count !== "0–1" && revenue !== "Under $10K" && ready !== "Just looking";
    assert.equal(actual, expected);
    if (actual) qualified++;
  }
  assert.equal(qualified, 16);
});

test("only genuine HTTPS LinkedIn/Instagram profile URLs pass validation", () => {
  for (const socialUrl of ["https://www.linkedin.com/in/founder", "https://instagram.com/founder/"]) assert.ok(parseContact({ name: "Founder", email: "founder@example.test", socialUrl }));
  for (const socialUrl of ["javascript:alert(1)", "https://linkedin.com.attacker.test/in/founder", "http://linkedin.com/in/founder", "https://instagram.com/", "https://user:password@instagram.com/founder"]) assert.equal(parseContact({ name: "Founder", email: "founder@example.test", socialUrl }), null);
});

test("application endpoint saves both stages and scores answers without gating bookings", async () => {
  const { POST } = await import("../app/api/podcast-distribution/apply/route");
  const originalFetch = globalThis.fetch;
  const received: Record<string, unknown>[] = [];
  globalThis.fetch = async (_url, options) => { received.push(JSON.parse(String(options?.body))); return new Response("{}", { status: 200 }); };
  const contact = { name: "Test Founder", email: "founder@example.test", socialUrl: "https://www.linkedin.com/in/founder", applicationId: "12345678-1234-1234-1234-123456789012", attribution: { utm: { utm_source: "email", utm_campaign: "january", unwanted: "ignored" }, referrer: "https://example.test/email", landingPage: "https://www.cinemorastudios.agency/podcast-distribution?utm_source=email" } };
  const qualified = { product: "Executive coaching", offerPrice: "$1,000–$5,000", episodes: "2–4", revenue: "$10K–$50K", readiness: "In the next 3 months" };
  const send = (data: object, origin = "http://localhost:3100") => POST(new NextRequest("http://localhost:3100/api/podcast-distribution/apply", { method: "POST", headers: { "Content-Type": "application/json", origin }, body: JSON.stringify(data) }));
  try {
    const first = await send({ ...contact, stage: "contact", offer: "ghostwriting" });
    assert.equal(first.status, 200);
    assert.deepEqual(await first.json(), { saved: true, accepted: true });
    assert.equal(received[0].offer, "podcast");
    assert.equal(received[0].stage, "contact");
    assert.deepEqual(received[0].utm, { utm_source: "email", utm_campaign: "january" });
    assert.equal(received[0].referrer, contact.attribution.referrer);

    const forwarded = await POST(new NextRequest("http://localhost:3100/api/podcast-distribution/apply", { method: "POST", headers: { "Content-Type": "application/json", origin: "https://www.cinemorastudios.agency", "x-forwarded-host": "www.cinemorastudios.agency", "x-forwarded-proto": "https" }, body: JSON.stringify({ ...contact, stage: "contact" }) }));
    assert.equal(forwarded.status, 200, "public origin must work behind a proxy with an internal URL");
    received.splice(1, 1);

    const second = await send({ ...contact, ...qualified, stage: "qualification" });
    const qualifiedResult = await second.json();
    assert.equal(qualifiedResult.qualified, true);
    assert.deepEqual(qualifiedResult, { accepted: true, saved: true, qualified: true });
    assert.deepEqual(received[1].tags, ["podcast", "qualified"]);

    const rejected = await send({ ...contact, ...qualified, stage: "qualification", revenue: "Under $10K", qualified: true });
    assert.deepEqual(await rejected.json(), { saved: true, accepted: true, qualified: false });
    assert.deepEqual(received[2].tags, ["podcast", "nurture"]);
    assert.equal(received[2].newsletterConsent, false);

    const beforeInvalid = received.length;
    assert.equal((await send({ ...contact, ...qualified, stage: "qualification", episodes: "500+ followers" })).status, 400);
    assert.equal((await send({ ...contact, stage: "contact", website: "bot" })).status, 400);
    assert.equal((await send({ ...contact, stage: "contact" }, "https://unrelated.test")).status, 403);
    assert.equal(received.length, beforeInvalid);

    globalThis.fetch = async () => new Response("unavailable", { status: 500 });
    assert.deepEqual(await (await send({ ...contact, stage: "contact" })).json(), { saved: false, accepted: true });
    globalThis.fetch = async () => { throw new Error("network unavailable"); };
    assert.deepEqual(await (await send({ ...contact, stage: "contact" })).json(), { saved: false, accepted: true });
  } finally { globalThis.fetch = originalFetch; }
});
