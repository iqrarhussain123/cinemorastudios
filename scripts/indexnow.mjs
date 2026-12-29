// Tell IndexNow-participating search engines that URLs have changed.
//
// IndexNow needs no account and no login: ownership is proved by serving a
// key file from the site root, which is why the key below is a public file in
// public/ rather than a secret. Run this after publishing or editing pages so
// Bing (and therefore ChatGPT's web search, which reads Bing's index) sees
// them without waiting to be crawled.
//
//   node scripts/indexnow.mjs                      submit every sitemap URL
//   node scripts/indexnow.mjs /journal/some-slug   submit only these paths
import { readdirSync, readFileSync } from "node:fs";

const HOST = "www.cinemorastudios.agency";
const ORIGIN = `https://${HOST}`;

// The key is whichever 8-128 character key file sits in public/. Reading it
// rather than hardcoding it means rotating the key is just replacing the file.
const keyFiles = readdirSync("public").filter(f => /^[a-f0-9]{8,128}\.txt$/.test(f));
if (keyFiles.length !== 1) throw new Error(`Expected exactly one IndexNow key file in public/, found ${keyFiles.length}`);
const key = keyFiles[0].replace(/\.txt$/, "");
const onDisk = readFileSync(`public/${keyFiles[0]}`, "utf8").trim();
if (onDisk !== key) throw new Error("Key file contents do not match its filename; IndexNow will reject the batch");

// A key file that is not actually being served makes every submission fail
// validation silently, so check it before sending anything.
const live = await fetch(`${ORIGIN}/${keyFiles[0]}`);
if (!live.ok) throw new Error(`Key file is not live (HTTP ${live.status}). Deploy before submitting.`);
if ((await live.text()).trim() !== key) throw new Error("Live key file does not match the local one. Deploy before submitting.");

let urlList;
if (process.argv.length > 2) {
  urlList = process.argv.slice(2).map(p => (p.startsWith("http") ? p : ORIGIN + (p.startsWith("/") ? p : "/" + p)));
} else {
  const xml = await (await fetch(`${ORIGIN}/sitemap.xml`)).text();
  urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
}
if (!urlList.length) throw new Error("No URLs to submit");

// Engines reject the whole batch if any URL is off-host, and submitting a page
// robots.txt disallows wastes the quota on something that will not be indexed.
const foreign = urlList.filter(u => u !== ORIGIN && !u.startsWith(ORIGIN + "/"));
if (foreign.length) throw new Error("Off-host URLs: " + foreign.join(", "));
const blocked = urlList.filter(u => /\/(api\/|insights|admin|cms)/.test(u));
if (blocked.length) throw new Error("robots.txt disallows: " + blocked.join(", "));

console.log(`Submitting ${urlList.length} URL(s) to IndexNow as ${HOST}`);
const r = await fetch("https://www.bing.com/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key, keyLocation: `${ORIGIN}/${keyFiles[0]}`, urlList }),
});
const note = { 200: "accepted, key validated", 202: "accepted, key validation pending", 400: "bad request", 403: "key not valid for this host", 422: "URL/host mismatch", 429: "rate limited, retry later" }[r.status] || "unexpected status";
console.log(`HTTP ${r.status} - ${note}`);
if (r.status !== 200 && r.status !== 202) { console.error(await r.text()); process.exit(1); }
