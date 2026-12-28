import {
  CompactEncrypt,
  base64url,
  compactDecrypt,
  importJWK,
  generateKeyPair,
  SignJWT,
  exportJWK,
} from "jose";
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const { Miniflare } = req("../.cloudflare/studio-test/node_modules/miniflare");
const { chromium } = req(
  "../../podcast-verification-tools/node_modules/playwright",
);
const host = "https://www.cinemorastudios.agency";
const issuer = "https://example.cloudflareaccess.com",
  owner = "owner@example.test";
const { privateKey, publicKey } = await generateKeyPair("RS256");
const formKeys = await generateKeyPair("RSA-OAEP-256", { extractable: true });
const jwk = {
  ...(await exportJWK(publicKey)),
  kid: "local",
  alg: "RS256",
  use: "sig",
};
const claim = (email = owner, aud = "local", expiry = "10m") =>
  new SignJWT({ email, type: "app" })
    .setProtectedHeader({ alg: "RS256", kid: "local" })
    .setSubject("mock-owner")
    .setAudience(aud)
    .setIssuer(issuer)
    .setIssuedAt()
    .setExpirationTime(expiry)
    .sign(privateKey);
const assertion = await claim(),
  access = { "Cf-Access-Jwt-Assertion": assertion };
const limits = JSON.parse(
  readFileSync("cloudflare/metadata.example.json", "utf8"),
).bindings.filter((x) => x.type === "ratelimit");
let code,
  token = "";
const mf = new Miniflare({
  modules: true,
  scriptPath: ".cloudflare/worker.mjs",
  compatibilityDate: "2026-05-01",
  compatibilityFlags: ["nodejs_compat"],
  ratelimits: Object.fromEntries(
    limits.map((x) => [x.name, { simple: x.simple }]),
  ),
  bindings: {
    ACCESS_ISSUER: issuer,
    ACCESS_AUD: "local",
    ACCESS_OWNER_HASH: createHash("sha256").update(owner).digest("hex"),
    TURNSTILE_SECRET: "test",
    SUBMISSION_KEY: JSON.stringify(await exportJWK(formKeys.privateKey)),
    STUDIO_AUTH_SECRET: "test-only",
    ALERT_EMAIL: owner,
    BOOKING_SOURCE_SECRET: "test-only",
    GOOGLE_CLIENT_ID: "test",
    GOOGLE_CLIENT_SECRET: "test",
    GOOGLE_REFRESH_TOKEN: "test",
  },
  d1Databases: ["INSIGHTS"],
  r2Buckets: ["MEDIA"],
  serviceBindings: {
    ASSETS: async (r) => {
      const path = new URL(r.url).pathname;
      let file = ".cloudflare/site/out" + (path === "/" ? "/index.html" : path);
      if (!/\.\w+$/.test(file)) file += ".html";
      const type =
        {
          html: "text/html;charset=utf-8",
          js: "text/javascript",
          css: "text/css",
          woff2: "font/woff2",
          xml: "application/xml",
          jpg: "image/jpeg",
          png: "image/png",
          webp: "image/webp",
        }[file.split(".").pop()] || "application/octet-stream";
      if (!existsSync(file) || file.endsWith(".mp4"))
        return new Response(null, { status: 404 });
      return new Response(readFileSync(file), {
        headers: { "content-type": type },
      });
    },
  },
  outboundService: async (r) => {
    if (r.url === issuer + "/cdn-cgi/access/certs")
      return Response.json({ keys: [jwk] });
    if (r.url === "https://challenges.cloudflare.com/turnstile/v0/siteverify")
      return Response.json({
        success: (await r.json()).response === "mock-ok",
        hostname: new URL(host).hostname,
        action: "booking",
      });
    if (r.url.includes("oauth2."))
      return Response.json({ access_token: "mock" });
    if (r.url.includes("gmail.googleapis")) {
      const body = Buffer.from((await r.json()).raw, "base64url").toString();
      code = body.match(/Your code is (\d+)/)?.[1];
      return Response.json({});
    }
    if (r.url.includes("freeBusy"))
      return Response.json({ calendars: { primary: { busy: [] } } });
    if (r.url.includes("/events"))
      return Response.json({
        id: "mock-id",
        hangoutLink: "https://meet.google.com/mock",
      });
    throw Error("Unexpected outbound request");
  },
});
let browser;
async function send(path, body, session = token) {
  const headers = {
    origin: host,
    "x-studio": "1",
    "Content-Type": "application/json",
    ...access,
    cookie: "CF_Authorization=" + assertion + "; " + session,
    ...(body
      ? { "Content-Length": String(Buffer.byteLength(JSON.stringify(body))) }
      : {}),
  };
  return mf.dispatchFetch(host + path, {
    method: body ? "POST" : "GET",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}
async function secure(action, payload, cookie = "") {
  const { key, time } = await (await send("/api/submit")).json();
  assert.deepEqual(Object.keys(key).sort(), ["alg", "e", "kty", "n"]);
  const pub = await importJWK(key, "RSA-OAEP-256"),
    reply = crypto.getRandomValues(new Uint8Array(32));
  const packet = await new CompactEncrypt(
    new TextEncoder().encode(
      JSON.stringify({ action, payload, time, reply: base64url.encode(reply) }),
    ),
  )
    .setProtectedHeader({ alg: "RSA-OAEP-256", enc: "A256GCM" })
    .encrypt(pub);
  const r = await send("/api/submit", { packet }, cookie);
  if (
    r.status !== 200 &&
    r.status !== 403 &&
    r.status !== 429 &&
    r.status !== 410
  )
    throw Error("Secure form status " + r.status);
  const out = await r.clone().json();
  assert.ok(out.packet);
  const { plaintext } = await compactDecrypt(out.packet, reply);
  const data = JSON.parse(new TextDecoder().decode(plaintext));
  if (action === "book" && r.ok) {
    assert.equal(data.confirmed, true);
    assert.ok(!data.eventId);
  }
  return r;
}
const call = async (path, body) => {
  const res = await send("/api/admin/" + path, body);
  if (!res.ok) throw Error(path + " " + res.status + " " + (await res.text()));
  return res.json();
};
const snap = async (page, name) =>
  page.screenshot({ path: ".cloudflare/" + name + ".png" });
try {
  const db = await mf.getD1Database("INSIGHTS");
  await db.exec(
    "CREATE TABLE counts(day TEXT,metric TEXT,total INTEGER,PRIMARY KEY(day,metric));\n" +
      readFileSync("cloudflare/studio.sql", "utf8"),
  );
  assert.equal((await send("/api/admin/report")).status, 401);
  assert.equal((await send("/?studioPreview=home")).status, 403);
  for (const v of [
    "",
    await claim("other@example.test"),
    await claim(owner, "wrong"),
    await claim(owner, "local", "-60s"),
  ])
    assert.equal(
      (
        await mf.dispatchFetch(host + "/cms", {
          headers: { "Cf-Access-Jwt-Assertion": v },
        })
      ).status,
      403,
    );
  assert.equal(
    (await mf.dispatchFetch("https://alt.workers.dev/cms", { headers: access }))
      .status,
    404,
  );
  assert.equal((await send("/api/insights")).status, 404);
  const challenge = await send("/api/admin/request", {});
  assert.equal(challenge.status, 200);
  assert.equal((await send("/api/admin/verify", { code })).status, 401);
  token = challenge.headers.get("set-cookie").split(";")[0];
  assert.ok(code);
  assert.equal((await send("/api/admin/request", {})).status, 429);
  const auth = await send("/api/admin/verify", { code });
  assert.equal(auth.status, 200);
  assert.match(
    auth.headers.get("set-cookie"),
    /Secure; HttpOnly; SameSite=Strict; Max-Age=7200/,
  );
  token = auth.headers.get("set-cookie").split(";")[0];
  assert.equal((await send("/api/admin/verify", { code })).status, 401);
  console.log("Private sign-in, cooldown and one-time use passed");
  const { defaults } = await call("index");
  const t = {
    entry: "/podcast-distribution",
    source: "instagram",
    first: "instagram",
    campaign: "profile",
    content: "",
    medium: "social",
    visitor: "new",
  };
  const base = {
    ...t,
    item: "play",
    page: "/booking",
    section: "calendar",
    device: "mobile",
  };
  const events = [
    "click",
    "visit",
    "video_start",
    "video_end",
    "visible",
    "view",
    "booking",
  ].map((kind) => ({ ...base, kind }));
  assert.equal((await send("/api/insights", events)).status, 200);
  assert.equal(
    (await call("report")).rows.some((x) => x.kind === "booking"),
    false,
  );
  const dt = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const slots = await (await send("/api/availability?date=" + dt)).json();
  const source = await send("/api/booking-source", {
    allow: true,
    source: "linkedin",
  });
  assert.equal((await send("/api/book", { name: "Test" })).status, 404);
  assert.equal((await secure("book", { proof: "mock-fail" })).status, 403);
  assert.equal((await send("/api/submit", { email: "invalid" })).status, 400);
  const confirmed = await secure(
    "book",
    {
      proof: "mock-ok",
      name: "Local test",
      email: "test@example.org",
      startISO: slots.slots[0],
      traffic: t,
      context: { page: "/booking", device: "mobile" },
    },
    source.headers.get("set-cookie").split(";")[0],
  );
  assert.equal(confirmed.status, 200);
  assert.equal(
    (await call("report")).rows.find((x) => x.kind === "booking")?.source,
    "linkedin",
  );
  console.log("Calendar confirmation counted once, signed source wins");
  for (const [id, data] of Object.entries(defaults)) {
    if (id === "ghost")
      data.blocks = [
        {
          type: "metric",
          text: "12 & 24",
          caption: "Demo metric",
          motion: "rise",
          tone: "pine",
          align: "center",
        },
        { type: "paragraph", text: "Hidden text", hidden: true },
      ];
    if (data.faq) {
      data.faq[0][0] = "Is <this> safe?";
      data.heading1 = "Test heading & <b>title</b>";
    }
    await call("save?doc=" + id, { data, stage: "draft", rev: 0 });
    assert.equal(
      (
        await send("/api/admin/save?doc=" + id, {
          data,
          stage: "draft",
          rev: 0,
        })
      ).status,
      409,
    );
    if (id === "home") {
      assert.ok(!(await (await send("/")).text()).includes("Test heading"));
      assert.ok(
        (await (await send("/?studioPreview=home")).text()).includes(
          "Test heading",
        ),
      );
    }
    await call("save?doc=" + id, { data, stage: "published", rev: 1 });
  }
  const publishedPage = await (await send("/ghostwriting-for-linkedin")).text();
  assert.ok(publishedPage.includes("<strong>12 &amp; 24</strong>"));
  assert.ok(!publishedPage.includes("<p>Hidden text</p>"));
  const html = await (await send("/")).text();
  assert.ok(html.includes("Test heading &amp; &lt;b&gt;title&lt;/b&gt;"));
  assert.ok(html.includes("Is &lt;this&gt; safe?"));
  const key = "journal/test-post",
    pageData = {
      title: "QA",
      description: "Temporary",
      blocks: [{ type: "button", text: "Call", url: "/booking" }],
    };
  assert.equal(
    (
      await send("/api/admin/save?doc=" + key, {
        data: {
          ...pageData,
          blocks: [{ type: "button", text: "No", url: "javascript:foo" }],
        },
        stage: "published",
        rev: 0,
      })
    ).status,
    400,
  );
  for (const [rev, stage] of [
    "draft",
    "published",
    "draft",
    "archived",
  ].entries()) {
    await call("save?doc=" + key, { data: pageData, stage, rev });
    const live = rev === 1 || rev === 2;
    assert.equal((await send("/" + key, "", "")).status, live ? 200 : 404);
    assert.equal(
      (await (await send("/sitemap.xml")).text()).includes(key),
      live,
    );
  }
  console.log(
    "All built-ins, preview, version conflicts, publication, escaping, sitemap and unpublishing passed",
  );
  const bytes = readFileSync("public/logo.jpg");
  const upload = await mf.dispatchFetch(host + "/api/admin/upload", {
    method: "POST",
    headers: {
      origin: host,
      ...access,
      cookie: token,
      "content-type": "image/jpeg",
      "x-studio": "1",
      "x-file-name": "logo.jpg",
      "content-length": String(bytes.length),
    },
    body: bytes,
  });
  if (!upload.ok) throw Error(await upload.text());
  const file = await upload.json();
  const r = await mf.dispatchFetch(host + "/media/" + file.id, {
    headers: { range: "bytes=1-20" },
  });
  assert.equal(r.status, 206);
  assert.equal((await r.arrayBuffer()).byteLength, 20);
  console.log("Media upload and seeking passed");
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: [
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--disable-background-timer-throttling",
    ],
  });
  const page = await browser.newPage({
    viewport: { width: 1420, height: 960 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(30000);
  await page.context().addCookies([
    {
      name: "CF_Authorization",
      value: assertion,
      url: host,
      secure: true,
      httpOnly: true,
    },
    {
      name: token.split("=")[0],
      value: token.split("=")[1],
      url: host,
      secure: true,
      httpOnly: true,
    },
  ]);
  await page.route("**/*", async (route) => {
    const req = route.request();
    if (
      req
        .url()
        .startsWith("https://challenges.cloudflare.com/turnstile/v0/api.js")
    )
      return route.fulfill({
        contentType: "application/javascript",
        body: "window.turnstile={render:(el,opts)=>{opts.callback('mock-ok');return 'local'},remove:()=>{}}",
      });
    if (!req.url().startsWith(host + "/")) return route.abort();
    const response = await mf.dispatchFetch(req.url(), {
      method: req.method(),
      headers: {
        ...(await req.allHeaders()),
        ...access,
        ...(req.postDataBuffer()
          ? { "content-length": String(req.postDataBuffer().length) }
          : {}),
        "x-forwarded-host": new URL(host).host,
        "x-forwarded-proto": "https",
      },
      body: req.postDataBuffer() || undefined,
    });
    if (req.url() === host + "/api/submit" && req.method() === "POST") {
      assert.doesNotMatch(
        req.postData(),
        /founder@example|Test Founder|revenue|mock-ok/,
      );
      const out = await response.clone().text();
      assert.doesNotMatch(out, /founder@example|Test Founder|revenue|mock-ok/);
      console.log("Private submission", response.status);
    }
    await route.fulfill({
      status: response.status,
      body: Buffer.from(await response.arrayBuffer()),
      headers: Object.fromEntries(response.headers),
    });
  });

  for (const [i, route] of [
    "podcast-distribution",
    "ghostwriting-for-linkedin",
  ].entries()) {
    await page.setViewportSize(
      i ? { width: 390, height: 844 } : { width: 1360, height: 900 },
    );
    await page.goto(host + "/" + route + "/apply", {
      waitUntil: "domcontentloaded",
    });
    if (!i) await page.getByText("No thanks", { exact: true }).click();
    const go = page.getByRole("button", { name: "Continue", exact: true });
    await go.click();
    await page.locator("#email-error").waitFor();
    await page.locator("[name=name]").fill("Test Founder");
    await page.locator("[name=email]").fill("founder@example.test");
    if (!i)
      await page
        .locator("[name=socialUrl]")
        .fill(host + "/" + route + "/apply");
    await page.locator("[name=email]").focus();
    await page
      .locator(".pd-application-card")
      .screenshot({ path: ".cloudflare/contact" + i + ".png" });
    await go.click();
    await page
      .locator("[name=product]")
      .fill("A sample offer", { timeout: 5500 })
      .catch(async (err) => {
        console.log(await page.locator("form").first().innerText(), errors);
        throw err;
      });
    for (const key of ["offerPrice", i ? "followers" : "episodes", "readiness"])
      await page.locator("[name=" + key + "]").selectOption({ index: 1 });
    await page
      .locator("[name=revenue]")
      .selectOption({ label: "Prefer to discuss on the call" });
    await page.getByRole("button", { name: "Choose a time" }).click();
    await page.waitForURL(
      host + "/booking#" + (i ? "ghostwriting" : "podcast"),
    );
    const handoff = await page.evaluate(() =>
      sessionStorage.getItem("cinemora-booking-application"),
    );
    assert.doesNotMatch(handoff, /founder@example|Test Founder|revenue/);
    const { offer, receipt } = JSON.parse(handoff);
    assert.equal((await secure("restore", { offer, receipt })).status, 410);
    await page.locator('[data-insight="choose-time"]').first().click();
    await page.locator("form input[type=email]").waitFor();
    assert.equal(
      await page.locator("form input[type=email]").inputValue(),
      "founder@example.test",
    );
    await page.getByRole("button", { name: "Confirm booking" }).click();
    await page.waitForURL(host + "/" + route + "/thank-you");
    assert.equal(
      await page.evaluate(() =>
        sessionStorage.getItem("cinemora-booking-application"),
      ),
      null,
    );
  }
  console.log(
    "PASS intake, optional profile, private revenue, and calendar handoff",
  );
  await page.setViewportSize({ width: 1420, height: 960 });
  await page.evaluate(() => localStorage.clear());
  await page.goto(host + "/admin");
  await page.waitForSelector("table");
  await snap(page, "dashboard");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  for (const tab of ["Sources", "Clicks", "Videos", "Bookings", "Pages"])
    await click(tab);
  await page.locator(".cover img").last().waitFor();
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".cover img")].every(
      (x) => x.naturalWidth > 0,
    ),
  );
  await snap(page, "library");
  await page.getByText("Homepage", { exact: true }).click();
  await page.waitForSelector("fieldset");
  const frame = page.frameLocator('iframe[title="Page preview"]');
  const head = frame.locator('[data-copy="home.heading1"]').first();
  await head.waitFor();
  await page.waitForTimeout(900);
  await snap(page, "editor");
  await page
    .getByLabel("Headline", { exact: true })
    .first()
    .fill("Studio update");
  await frame.getByText("Studio update", { exact: true }).first().waitFor();
  await click("Undo");
  await frame
    .getByText("Test heading & <b>title</b>", { exact: true })
    .first()
    .waitFor();
  await click("Redo");
  await click("Sections");
  await click("+ Callout");
  await page
    .getByLabel("Button label", { exact: true })
    .fill("Schedule a call");
  await frame.getByText("Schedule a call ↗").first().waitFor();
  await click("Duplicate");
  await click("Move up");
  await click("Hide");
  await click("Phone");
  await page.waitForTimeout(450);
  await snap(page, "sections");
  await click("SEO");
  await click("History");
  await click("Content");
  await click("Desktop");
  await head.click();
  await page.waitForSelector('[data-inspect="heading1"] input:focus');
  assert.equal(
    await page
      .getByLabel("Headline", { exact: true })
      .first()
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await click("Save draft");
  await page.getByText("Draft saved.").waitFor();
  await page.setViewportSize({ width: 390, height: 844 });

  await snap(page, "mobileEditor");
  await click("Preview");
  await click("Phone");
  await page.waitForTimeout(750);
  await snap(page, "mobileCanvas");
  await click("Editor");
  await click("← Pages");
  await page.goto(host + "/cms");
  await click("+ New page");
  await page.getByLabel("URL · /pages/").fill("studio-sample");
  await click("Create draft");
  await page.getByLabel("Title", { exact: true }).fill("A new page");
  await page
    .getByLabel("Description", { exact: true })
    .fill("Document summary");
  await click("Sections");
  await page.getByLabel("Text", { exact: true }).fill("First draft text");
  await click("+ Metric");
  await click("Preview");
  await frame.getByText("First draft text").waitFor();
  await click("Editor");
  await click("Save draft");
  await page.getByText("Draft saved.").waitFor();
  await click("Publish");
  await click("Publish now");
  await page.getByText("Published successfully.").waitFor();
  assert.ok(
    (await (await send("/pages/studio-sample", "", "")).text()).includes(
      "First draft text",
    ),
  );
  await click("← Pages");
  console.log(
    "Preview, click-to-edit, undo, redo, section controls, phone and custom drafts passed",
  );

  await click("Overview");
  await page.waitForSelector("table");
  await snap(page, "mobile");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.setViewportSize({ width: 1300, height: 900 });
  for (const path of [
    "/",
    "/ghostwriting-for-linkedin",
    "/podcast-distribution",
  ]) {
    await page.goto(host + path, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".measurement-prompt");
    assert.ok(
      (await page.locator("h1").first().innerText())
        .toLowerCase()
        .includes("test heading"),
    );
    if (path === "/ghostwriting-for-linkedin")
      await page.getByText("Demo metric").waitFor();
    const schema = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    assert.ok(
      schema
        .map((s) => JSON.parse(s))
        .some(
          (s) =>
            s["@graph"]?.find((it) => it["@type"] === "FAQPage")?.mainEntity[0]
              .name === "Is <this> safe?",
        ),
    );
  }
  assert.deepEqual(errors, []);
  for (let n = 0; n < 6; n++) {
    const r = await secure("book", { proof: "mock-fail" });
    if (n === 5) assert.equal(r.status, 429);
  }
  console.log(
    "Access identity, audience, expiry, host, Turnstile and request limits passed",
  );
  await call("logout", {});
  assert.equal((await send("/api/admin/index")).status, 401);
  await db.exec("DELETE FROM studio_auth");
  const fresh = await send("/api/admin/request", {});
  const browserCookie = fresh.headers.get("set-cookie").split(";")[0];
  for (let i = 0; i < 5; i++)
    assert.equal(
      (await send("/api/admin/verify", { code: "00000000" }, browserCookie))
        .status,
      401,
    );
  assert.equal(
    (await send("/api/admin/verify", { code }, browserCookie)).status,
    401,
  );
  console.log("Five-attempt lockout and sign-out passed");
  console.log(
    "Responsive dashboard, draft editor, FAQ schema, hydration and sign-out passed",
  );
} finally {
  await browser?.close();
  await mf.dispose();
}
