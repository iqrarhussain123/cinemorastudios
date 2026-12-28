import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)(
  "../../podcast-verification-tools/node_modules/playwright",
);
const origin = "https://www.cinemorastudios.agency";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-quic", "--disable-gpu"],
});
mkdirSync("public/assets/studio", { recursive: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1368, height: 810 },
    deviceScaleFactor: 0.6,
    reducedMotion: "reduce",
  });
  await page.route("**/*", async (r) => {
    const req = r.request();
    if (
      req.method() !== "GET" ||
      (req.url().includes("/api/") &&
        !req.url().includes("/api/availability")) ||
      req.resourceType() === "media"
    )
      return r.abort();
    if (
      !req.url().startsWith(origin + "/") &&
      !req.url().startsWith("https://media.cinemorastudios.agency/")
    )
      return r.abort();
    try {
      await r.fulfill({
        response: await r.fetch({ maxRetries: 3, timeout: 13000 }),
      });
    } catch {
      await r.abort();
    }
  });
  for (const [id, url] of [
    ["home", "/"],
    ["podcast", "/podcast-distribution"],
    ["ghost", "/ghostwriting-for-linkedin"],
    ["booking", "/booking"],
  ]) {
    await page.goto(origin + url, { waitUntil: "domcontentloaded" });
    if (id === "home")
      await page.getByText("No thanks", { exact: true }).click();
    await page.waitForSelector("h1");
    await page.evaluate(() => document.fonts.ready);
    if (id === "booking")
      await page.locator('[data-insight="choose-time"]').first().waitFor();
    else await page.waitForTimeout(1900);
    await page.screenshot({
      path: "public/assets/studio/" + id + ".jpg",
      quality: 85,
    });
    console.log(id);
  }
} finally {
  await browser.close();
}
