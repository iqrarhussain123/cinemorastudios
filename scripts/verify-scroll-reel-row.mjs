import { createRequire } from "node:module";
import assert from "node:assert/strict";
import path from "node:path";
const require = createRequire(path.join(process.env.PD_TOOLS_DIR ?? process.cwd(), "package.json"));
const { chromium } = require("playwright");
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${process.env.PD_BASE_URL ?? "http://127.0.0.1:3100"}/podcast-distribution`);
    await page.locator(".pd-scroll-reels").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const geometry = await page.locator(".pd-scroll-reels").evaluate(root => ({ top: scrollY + root.getBoundingClientRect().top, travel: root.querySelector(".pd-scroll-reels-track").scrollWidth - root.querySelector(".pd-scroll-reels-viewport").clientWidth }));
    assert.ok(geometry.travel > 0);
    for (const progress of [0, .5, 1]) {
      await page.evaluate(({ top, travel, progress }) => scrollTo(0, top - 48 + travel * progress), { ...geometry, progress });
      await page.waitForTimeout(100);
      const state = await page.locator(".pd-scroll-reels-track").evaluate(row => ({ x: new DOMMatrixReadOnly(getComputedStyle(row).transform).m41, viewportOverflow: getComputedStyle(row.parentElement).overflowX, pageWidth: document.documentElement.scrollWidth, viewport: innerWidth }));
      assert.ok(Math.abs(state.x + geometry.travel * progress) < 3, JSON.stringify({ width, progress, state, geometry }));
      assert.equal(state.viewportOverflow, "hidden");
      assert.ok(state.pageWidth <= state.viewport);
    }
    const finalCard = page.locator(".pd-scroll-reels-track > .pd-reel-card").last();
    const last = await finalCard.boundingBox();
    assert.ok(last.x >= -1 && last.x + last.width <= width + 1);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.locator(".pd-scroll-reels-track").evaluate(row => getComputedStyle(row).transform), "none");
  console.log("PASS vertical scroll drives row start/middle/end, final card fully visible, no horizontal scrollbar or page overflow at desktop/mobile widths, reduced motion uses a static grid.");
} finally { await browser.close(); }
