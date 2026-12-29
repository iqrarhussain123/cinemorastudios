import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";
const require = createRequire(path.join(process.env.PD_TOOLS_DIR ?? process.cwd(), "package.json"));
const { chromium } = require("playwright");
const base = process.env.PD_BASE_URL ?? "http://127.0.0.1:3100";
const output = process.env.PD_REVIEW_DIR ?? ".next/podcast-review";
await mkdir(output, { recursive: true });
const manifest = JSON.parse(await readFile("docs/podcast-distribution/footage-manifest.json", "utf8"));
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
  await page.goto(`${base}/podcast-distribution`);
  for (const width of [320, 375, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    const frames = await page.locator(".pd-reel-trigger video").evaluateAll(videos => videos.map(video => {
      const style = getComputedStyle(video);
      return { fit: style.objectFit, position: style.objectPosition, transform: style.transform, clip: style.clipPath };
    }));
    assert.equal(frames.length, 19);
    frames.forEach(frame => assert.deepEqual(frame, { fit: "contain", position: "50% 50%", transform: "none", clip: "none" }));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  const first = page.locator(".pd-founder-grid > .pd-reel-card").first();
  await first.scrollIntoViewIfNeeded();
  assert.ok((await first.boundingBox()).width > 430);
  await page.screenshot({ path: path.join(output, "reels-complete-frames-desktop.png"), animations: "disabled" });
  for (const item of manifest) {
    const card = page.locator(`.pd-reel-card[data-reel="${item.slug}"]`).first();
    await card.locator(".pd-reel-play").click();
    const player = page.locator("dialog[open] .pd-reel-stage video");
    await player.waitFor();
    await page.waitForFunction(() => document.querySelector("dialog[open] video")?.readyState >= 1);
    const frame = await player.evaluate(video => ({ width: video.videoWidth, height: video.videoHeight, fit: getComputedStyle(video).objectFit, transform: getComputedStyle(video).transform, clip: getComputedStyle(video).clipPath }));
    assert.deepEqual(frame, { width: 720, height: 1280, fit: "contain", transform: "none", clip: "none" });
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "detached" });
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await first.locator(".pd-reel-play").click();
  await page.locator("dialog[open]").waitFor();
  await page.screenshot({ path: path.join(output, "reel-complete-frame-mobile.png"), animations: "disabled" });
  await page.getByRole("button", { name: "Close video", exact: true }).click();
  console.log("PASS all 19 card previews at five viewport widths: contain, centered, no zoom or clipping; all 12 opened videos: full 720x1280 frames; wider desktop cards; no horizontal page overflow.");
} finally { await browser.close(); }
