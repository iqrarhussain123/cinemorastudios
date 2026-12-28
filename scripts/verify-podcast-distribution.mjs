import {fixture} from "./form-fixture.mjs";
// Optional browser verification; tooling lives outside the production dependency tree.
// PD_TOOLS_DIR points at an npm folder containing playwright and @axe-core/playwright.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(path.join(process.env.PD_TOOLS_DIR ?? process.cwd(), "package.json"));
const { chromium } = require("playwright");
const { default: AxeBuilder } = require("@axe-core/playwright");
const base = process.env.PD_BASE_URL ?? "http://127.0.0.1:3100";
const output = process.env.PD_REVIEW_DIR ?? path.join(process.cwd(), ".next", "podcast-review");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const report = { checks: [], accessibility: [], screenshots: [] };
let activePage;
const check = (name) => { report.checks.push(name); console.log(`PASS ${name}`); };

async function audit(page, name) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const violations = result.violations.map(v => ({ id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }));
  report.accessibility.push({ name, violations });
  console.log(`AXE ${name}: ${violations.length} violations`);
}
async function screenshot(page, name, fullPage = false) {
  const expanded = fullPage ? await page.addStyleTag({ content: ".pd-section,.site-footer{content-visibility:visible!important}.pd-will-reveal,.reveal-on-scroll{opacity:1!important;filter:none!important;translate:none!important;transform:none!important;scale:1!important}" }) : null;
  await page.screenshot({ path: path.join(output, name), fullPage, animations: "disabled" });
  if (expanded) await expanded.evaluate(element => element.remove());
  report.screenshots.push(name);
}
async function fillContact(page) {
  await page.getByLabel("Your name", { exact: true }).fill("Test Founder");
  await page.getByLabel("Email address", { exact: true }).fill("founder@example.test");
  await page.locator('[name="socialUrl"]').fill("https://www.linkedin.com/in/test-founder");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  activePage = page;
  const errors = [];
  const videoRequests = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => { if (/assets\/podcast-distribution\/.*\.mp4/.test(request.url())) videoRequests.push(request.url()); });
  if (!process.env.PD_FLOW_ONLY) {
  const direct = await page.goto(`${base}/podcast-distribution?utm_source=email&utm_campaign=january`);
  assert.equal(direct.status(), 200);
  await page.getByRole("button",{name:"No thanks"}).click();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal(await page.locator(".pd-founder-grid > .pd-reel-card").count(), 8);
  assert.equal(await page.locator(".pd-case-card").count(), 6);
  assert.equal(await page.locator(".pd-client-portraits img").count(), 12);
  assert.equal(await page.locator(".pd-trusted .pd-socials").count(), 0);
  assert.equal(await page.locator(".pd-faq details").count(), 10);
  assert.equal(await page.locator(".pd-dev-placeholder,.pd-placeholder").count(), 0);
  assert.doesNotMatch(await page.locator(".pd-scope").innerText(), /\[[^\]]+\]/);
  assert.equal(await page.locator(".pd-video video").count(), 0);
  assert.equal(await page.locator("a.pd-button").count(), 15);
  assert.ok((await page.locator("a.pd-button").evaluateAll(links => links.every(link => link.getAttribute("href") === "/podcast-distribution/apply"))));
  check("direct route, supplied section structure, one H1, every CTA opens application, safe production media posters");
  const heroButton = await page.locator(".pd-hero .pd-button").boundingBox();
  report.heroButtonBottom = heroButton.y + heroButton.height;
  check(`laptop hero CTA ends at ${Math.round(report.heroButtonBottom)}px in a 768px viewport`);
  await screenshot(page, "desktop-first-fold.png");
  await audit(page, "desktop landing");
  await page.locator(".pd-founder-grid .pd-reel-trigger").first().click();
  await page.locator("dialog[open]").waitFor();
  assert.equal(await page.locator("dialog video").evaluate(video => video.muted), false);
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({state:"detached"});
  assert.ok(await page.locator(".pd-founder-grid .pd-reel-trigger").first().evaluate(button => button === document.activeElement));
  check("real full reel opens with sound, Escape closes it, focus returns to card");
  await page.locator(".pd-trusted").screenshot({ path: path.join(output, "trusted-client-portraits.png"), animations: "disabled" });
  await page.reload();
  assert.ok(page.url().includes("utm_source=email"));
  const slash = await page.goto(`${base}/podcast-distribution/?utm_source=linkedin`);
  assert.equal(slash.status(), 200);
  assert.ok(page.url().includes("utm_source=linkedin"));
  check("refresh and trailing slash preserve query parameters");
  for (const width of [320, 375, 390, 640, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 812 });
    const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    assert.ok(dimensions.document <= dimensions.viewport, `horizontal overflow at ${width}: ${JSON.stringify(dimensions)}`);
  }
  check("no horizontal scrolling at 320, 375, 390, 640, 768, 1024, 1440px");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${base}/podcast-distribution`);
  await page.evaluate(() => document.fonts.ready);
  await screenshot(page, "mobile-first-fold.png");
  const mobileButton = await page.locator(".pd-hero .pd-button").boundingBox();
  assert.ok(mobileButton.y + mobileButton.height < 1624);
  await page.locator(".pd-mechanism").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  assert.ok(await page.locator(".pd-mobile-cta").evaluate(el => !el.inert && el.classList.contains("pd-mobile-cta-visible")));
  await screenshot(page, "mobile-sticky-cta.png");
  await page.locator(".pd-faq details").first().locator("summary").focus();
  await page.keyboard.press("Enter");
  assert.ok(await page.locator(".pd-faq details").first().evaluate(el => el.open));
  check("mobile hero CTA within two screens, sticky CTA after hero, keyboard FAQ");
  await audit(page, "mobile landing");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/podcast-distribution`);
  await screenshot(page, "desktop-full-page.png", true);
  assert.equal(videoRequests.length, 0);
  assert.deepEqual(errors, []);
  check("no missing video requests or browser exceptions");

  }
  // Full booking and attribution checks for both offers live in verify-site-funnels.mjs.
  await fixture(page);
  await page.goto(base+"/podcast-distribution/apply");
  if (process.env.PD_FLOW_ONLY) await page.getByRole("button",{name:"No thanks"}).click();
  await fillContact(page);
  await page.locator("select[name=episodes]").waitFor();
  await audit(page,"episode questions");
  const autoplayContext = await browser.newContext({viewport:{width:1440,height:1000}});
  const autoplayPage = await autoplayContext.newPage();
  await autoplayPage.goto(`${base}/podcast-distribution`);
  await autoplayPage.locator(".pd-founder-grid").scrollIntoViewIfNeeded();
  await autoplayPage.waitForTimeout(1000);
  const active = await autoplayPage.locator(".pd-reel-trigger video").evaluateAll(videos => videos.filter(video => video.getAttribute("src")).length);
  assert.ok(active > 0 && active <= 3);
  await autoplayPage.locator(".pd-founder-grid .pd-reel-trigger").first().click();
  await autoplayPage.locator("dialog[open]").waitFor();
  assert.equal(await autoplayPage.locator(".pd-reel-trigger video[src]").count(),0);
  await autoplayPage.keyboard.press("Escape");
  await autoplayContext.close();
  check("at most three lazy preview sources; lightbox suspends all previews");
  await context.close();
} catch (error) {
  if (activePage && !activePage.isClosed()) {
    console.log("FAILED flow URL", activePage.url());
    console.log("FAILED frame URLs", activePage.frames().map(frame => frame.url()));
    await activePage.screenshot({ path: path.join(output, "failure.png"), fullPage: true }).catch(() => {});
    await writeFile(path.join(output, "failure.html"), await activePage.content());
  }
  throw error;
} finally {
  await writeFile(path.join(output, "browser-report.json"), JSON.stringify(report, null, 2));
  await browser.close();
}
assert.ok(report.accessibility.every(result => result.violations.length === 0), "Accessibility issues: see browser-report.json");
if (!process.env.PD_FLOW_ONLY) assert.ok(report.heroButtonBottom <= 768, "Laptop CTA is below the fold");
