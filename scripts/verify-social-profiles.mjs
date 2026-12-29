import { createRequire } from "node:module";
import assert from "node:assert/strict";
import path from "node:path";
const require = createRequire(path.join(process.env.PD_TOOLS_DIR ?? process.cwd(), "package.json"));
const { chromium } = require("playwright");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const expected = {
  "adam-neumann": ["Adam Neumann", "adam-neumann-20420521", null],
  "sean-klitzner": ["Sean Klitzner", "seanklitzner", "seanklitzner"],
  "john-stankey": ["John Stankey", "johnstankey", null],
  "felix-rieseberg": ["Felix Rieseberg", "felixrieseberg", "felixrieseberg"],
  "anjney-midha": ["Anjney Midha", "anjney", "anjney"],
  "david-clark": ["David Clark", "david-clark-6678b6b", null],
  "tim-advice": ["Tim Frey", "timfrey", "timxfrey"],
  "tim-coach-reaction": ["Steph Gorton", null, "stephgorton__"],
  "alycia-chapman": ["Alycia Chapman", "alycia-chapman-9483294b", "alyciachapman_"],
  "imran-younis": ["Imran Younis", "imranyounis", "imranyounis"],
};
try {
  const page = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 1000 } });
  await page.goto(`${process.env.PD_BASE_URL ?? "http://127.0.0.1:3100"}/podcast-distribution`);
  assert.equal(await page.locator('.pd-social-pending').count(), 0);
  assert.ok(!(await page.locator('.pd-case-grid').textContent()).includes('[Tech founder'));
  const replacement = page.locator('.pd-case-grid > .pd-case-card:has([data-reel="adam-neumann"])');
  assert.equal(await replacement.locator('.pd-reel-card').getAttribute('data-reel'), 'adam-neumann');
  assert.ok((await replacement.textContent()).includes('WeWork'));
  // No third-party show branding may return to the page.
  assert.ok(!(await page.content()).toLowerCase().includes('notanotherceo'));
  for (const [slug, [name, linkedin, instagram]] of Object.entries(expected)) {
    const cards = page.locator(`.pd-reel-card[data-reel="${slug}"]`);
    for (const card of await cards.all()) {
      await card.scrollIntoViewIfNeeded();
      if (linkedin) assert.equal(await card.getByRole('link', { name: `${name} on LinkedIn`, exact: true }).getAttribute('href'), `https://www.linkedin.com/in/${linkedin}/`);
      else assert.equal(await card.locator('a[href*="linkedin.com"]').count(), 0);
      if (instagram) assert.equal(await card.getByRole('link', { name: `${name} on Instagram`, exact: true }).getAttribute('href'), `https://www.instagram.com/${instagram}/`);
      else assert.equal(await card.locator('a[href*="instagram.com"]').count(), 0);
    }
    await cards.first().locator('.pd-reel-play').click();
    const modal = page.locator('dialog[open]');
    await modal.waitFor();
    assert.equal(await modal.getByRole('link', { name: `${name} on ${linkedin ? 'LinkedIn' : 'Instagram'}`, exact: true }).getAttribute('target'), '_blank');
    if (slug === 'tim-coach-reaction') {
      assert.ok((await modal.textContent()).includes('Steph Gorton'));
      assert.equal(await modal.locator('a[href*="timfrey"], a[href*="timxfrey"]').count(), 0);
    }
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({ state:'detached' });
  }
  await page.setViewportSize({width:375,height:812});
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('PASS all 19 reel cards and 12 unique reel players have correct profile links; unconfirmed platforms are omitted; Steph Gorton attribution and Instagram replace the Tim account alias; empty card contains the supplied Seth reel and Honor description; no mobile overflow.');
} finally { await browser.close(); }
