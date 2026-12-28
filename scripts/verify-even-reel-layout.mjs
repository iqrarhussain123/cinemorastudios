import { createRequire } from "node:module";
import assert from "node:assert/strict";
import path from "node:path";
const require = createRequire(path.join(process.env.PD_TOOLS_DIR ?? process.cwd(), "package.json"));
const { chromium } = require("playwright");
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto(`${process.env.PD_BASE_URL ?? "http://127.0.0.1:3100"}/podcast-distribution`);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 375, 640, 768, 1023, 1024, 1440, 1920]) {
    await page.setViewportSize({width,height:1000});
    await page.locator('.pd-client-portraits').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll('.pd-client-portraits img')].every(image => image.complete && image.naturalWidth === 384));
    assert.equal(await page.locator('.pd-client-portraits a[target="_blank"][rel="noopener noreferrer"]').count(),12);
    assert.equal(await page.locator('.pd-client-portraits a[href^="https://www.instagram.com/"]').count(),7);
    assert.equal(await page.locator('.pd-client-portraits a[href^="https://www.linkedin.com/in/"]').count(),5);
    const faces = await page.locator('.pd-client-portraits > li').evaluateAll(items => items.map(item => { const r=item.getBoundingClientRect(); return {x:r.x,y:Math.round(r.y),width:r.width,height:r.height}; }));
    assert.equal(faces.length,12);
    const rows = [...new Set(faces.map(face => face.y))];
    assert.equal(rows.length, width <= 640 ? 2 : 1, `portrait rows at ${width}px`);
    for (const row of rows) assert.equal(faces.filter(face => face.y === row).length, width <= 640 ? 6 : 12);
    assert.ok(faces.every(face => face.x >= 0 && face.x + face.width <= width && face.width === face.height));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth));
    if (process.env.PD_REVIEW_DIR && [375,1440].includes(width)) await page.locator('.pd-trusted').screenshot({path:path.join(process.env.PD_REVIEW_DIR,`expanded-portraits-${width}.png`)});
  }
  const expected = ['tim-advice','tim-coach-reaction','seth-sternberg','alycia-chapman','imran-younis','sean-klitzner'];
  assert.deepEqual(await page.locator('.pd-case-grid .pd-reel-card').evaluateAll(cards => cards.map(card => card.dataset.reel)), expected);
  for (const width of [768, 1024, 1440, 1920]) {
    await page.setViewportSize({width,height:1000});
    await page.locator('.pd-case-grid').scrollIntoViewIfNeeded();
    const rectangles = await page.locator('.pd-case-grid > .pd-case-card').evaluateAll(cards => cards.map(card => {const r=card.getBoundingClientRect();const v=card.querySelector('video').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,videoTop:v.top,videoWidth:v.width,videoHeight:v.height};}));
    assert.equal(rectangles.length,6);
    for(let i=0;i<6;i+=2) {
      assert.ok(Math.abs(rectangles[i].y-rectangles[i+1].y)<2);
      assert.ok(Math.abs(rectangles[i].width-rectangles[i+1].width)<2);
      assert.ok(Math.abs(rectangles[i].height-rectangles[i+1].height)<2);
      assert.ok(Math.abs(rectangles[i].videoTop-rectangles[i+1].videoTop)<2);
      assert.ok(Math.abs(rectangles[i].videoWidth-rectangles[i+1].videoWidth)<2);
      assert.ok(rectangles[i+1].x>rectangles[i].x);
    }
    assert.equal(await page.locator('.pd-founder-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length),2);
  }
  await page.setViewportSize({width:375,height:812});
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth));
  console.log('PASS all 12 sharp 384px portraits load, link to matched Instagram/LinkedIn profiles, and form one small desktop row or two balanced mobile rows without overflow; six case-study reels remain paired.');
} finally { await browser.close(); }
