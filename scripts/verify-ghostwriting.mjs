import {fixture} from "./form-fixture.mjs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
const require = createRequire(path.join(process.env.PD_TOOLS_DIR ?? process.cwd(), "package.json"));
const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;
const base = process.env.GW_BASE_URL ?? "http://127.0.0.1:3100";
const output = process.env.PD_REVIEW_DIR ?? "E:/Cinemora Website/podcast-review";
const landing = "/ghostwriting-for-linkedin";

const browser = await chromium.launch({ channel: "chrome", headless: true });
const report = { responsive: [], accessibility: [], requests: [], pageErrors: [] };
await mkdir(output, { recursive: true });
try {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', error => report.pageErrors.push(error.message));
  await page.goto(`${base}${landing}/?utm_source=email&utm_campaign=founding`);
  await page.getByRole('button',{name:'No thanks'}).click();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(new URL(page.url()).searchParams.get('utm_source'), 'email');
  await page.reload();
  assert.equal(await page.locator('h1').count(), 1);
  assert.deepEqual(await page.locator('[data-gw-section]').evaluateAll(nodes => nodes.map(node => Number(node.dataset.gwSection))), Array.from({length:13},(_,index)=>index+1));
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://www.cinemorastudios.agency/ghostwriting-for-linkedin');
  assert.ok((await page.title()).startsWith('LinkedIn Ghostwriting for Founders'));
  assert.equal(await page.locator('.gw-faq details').count(), 10);
  assert.equal(await page.locator('#linkedin-results .gw-analytics-shot').count(), 4);
  assert.equal(await page.locator('.gw-founder-reels .pd-reel-trigger video').count(), 3);
  assert.equal(await page.locator('.pd-placeholder,.pd-dev-placeholder').count(), 0);
  assert.doesNotMatch(await page.locator('.gw-scope').innerText(), /\[[^\]]+\]/);
  assert.equal(await page.locator('.gw-receipt s').innerText(), '$4,000');
  assert.ok(!(await page.locator('main').textContent()).includes('Builder note'));
  assert.equal(await page.locator('#faq a[href="/podcast-distribution"]').count(),1);
  const ctas = page.locator('a.pd-button');
  assert.ok(await ctas.count() >= 14);
  for (const link of await ctas.all()) {
    assert.equal(await link.getAttribute('href'), `${landing}/apply`);
    assert.ok((await link.innerText()).includes('Start my free 7-day trial'));
  }
  for (const section of await page.locator('main > section').all()) assert.equal(await section.locator('a.pd-button').count(), 1);
  for (const width of [320,375,390,640,768,1024,1366,1440,1920]) {
    await page.setViewportSize({width,height:width < 700 ? 812 : 900});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}px`);
    report.responsive.push({width,overflow:false});
  }
  await page.setViewportSize({width:1366,height:768});
  await page.evaluate(() => scrollTo(0,0));
  const risk = await page.locator('.gw-risk').boundingBox();
  assert.ok(risk.y + risk.height <= 768, 'hero and risk reversal should fit on a laptop');
  await page.screenshot({path:path.join(output,'ghostwriting-desktop.png')});
  await page.setViewportSize({width:375,height:812});
  await page.evaluate(() => scrollTo(0,0));
  const heroCTA = await page.locator('.gw-hero .pd-button').boundingBox();
  assert.ok(heroCTA.y + heroCTA.height <= 1624);
  await page.screenshot({path:path.join(output,'ghostwriting-mobile.png')});
  await page.locator('.gw-hero .pd-button').scrollIntoViewIfNeeded();
  await page.locator('.gw-hero .pd-button').click();
  assert.equal(new URL(page.url()).pathname, `${landing}/apply`);
  const fillContact = async () => {
    await page.getByLabel('Your name', {exact:true}).fill('Test Founder');
    await page.getByLabel('Email address', {exact:true}).fill('founder@example.test');
    await page.locator('[name="socialUrl"]').fill('https://www.linkedin.com/in/test-founder');
  };
  await fixture(page);
  await fillContact();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.locator("select[name=followers]").waitFor();
  assert.equal(await page.locator("select[name=episodes]").count(),0);
  let axe = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  report.accessibility.push({screen:"qualifying-form",violations:axe.violations});assert.equal(axe.violations.length,0);
  // See verify-site-funnels.mjs for both complete booking flows.
  for(const width of [375,1440]){
    await page.setViewportSize({width,height:900});await page.goto(`${base}${landing}`);
    await page.locator('.gw-faq summary').first().click();
    assert.ok(await page.locator('.gw-faq details').first().getAttribute('open') !== null);
    axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    report.accessibility.push({screen:`landing-${width}`,violations:axe.violations});assert.equal(axe.violations.length,0);
  }
  assert.deepEqual(report.pageErrors,[]);
  console.log('PASS 13 sections, copy/metadata, responsive laptop/mobile hero, no overflow, all CTAs, qualification questions, and zero automated accessibility violations.');
} finally {
  await writeFile(path.join(output,'ghostwriting-browser-report.json'),JSON.stringify(report,null,2));
  await browser.close();
}
