// Render the share card using the site's actual loaded Manrope font.
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(path.join(process.env.PD_TOOLS_DIR ?? process.cwd(), "package.json"));
const { chromium } = require("playwright");
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${process.env.PD_BASE_URL ?? "http://127.0.0.1:3100"}/ghostwriting-for-linkedin`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const card = document.createElement("div");
    card.id = "gw-og-card";
    card.style.cssText = "position:fixed;z-index:999999;inset:0;width:1200px;height:630px;overflow:hidden;padding:70px 80px;background:#092e2b;color:#f7f3e7;font-family:var(--font-manrope),Arial,sans-serif";
    card.innerHTML = `<div style="font-size:26px;margin-bottom:65px">Cinemora Studios</div><div style="font-size:65px;letter-spacing:-4px;line-height:1.1">30 minutes a week.<br/><span style="color:#bed0b6">20 LinkedIn posts a month.</span></div><div style="font-size:28px;margin-top:32px">In your voice. Written to book calls.</div><div style="font-size:20px;margin-top:54px;color:#bed0b6">cinemorastudios.agency/ghostwriting-for-linkedin</div>`;
    document.body.append(card);
  });
  await page.locator("#gw-og-card").screenshot({ path: "public/assets/ghostwriting-for-linkedin/social-card.png" });
} finally { await browser.close(); }
