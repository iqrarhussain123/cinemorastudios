import { execFileSync, spawn } from "node:child_process";
import { readdir, mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const input = "Landing Page Videos";
const output = "public/assets/shared/reels";
const specs = [
  ["adam-neumann", "Adam Neumann", 10, 12], ["sean-klitzner", "Did This Creative", 33, 4],
  ["felix-rieseberg", "Felix Rieseberg", 0, 8], ["john-stankey", "AT&T", 14, 16],
  ["bryan-leach", "notanotherceo with Bryan", 5, 12], ["seth-sternberg", "notanotherceo with Seth", 1, 2],
  ["david-clark", "VenCap", 0, 10], ["anjney-midha", "Anjney Midha", 0, 10],
  ["imran-younis", "Let me start", 15, 17], ["tim-advice", "biggest advice", 8, 9],
  ["tim-coach-reaction", "tim's wife", 8, 35], ["alycia-chapman", "for Alycia", 0, 15],
];
await mkdir(output, { recursive: true });
const files = await readdir(input);
const manifest = [];
for (const [slug, prefix, previewStart, posterTime] of specs) {
  const original = files.find(name => name.includes(prefix));
  if (!original) throw new Error(`Missing ${slug}`);
  const source = path.resolve(input, original);
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", source], { encoding: "utf8", windowsHide: true }));
  const duration = Number(probe.format.duration);
  const png = execFileSync("ffmpeg", ["-v", "error", "-ss", String(posterTime), "-i", source, "-frames:v", "1", "-vf", "scale=540:960:force_original_aspect_ratio=increase,crop=540:960", "-f", "image2pipe", "-vcodec", "png", "-"], { maxBuffer: 10000000, windowsHide: true });
  await sharp(png).webp({ quality: 78 }).toFile(`${output}/${slug}-poster.webp`);
  const targetBytes = Math.min(5500000, Number(probe.format.size) * 0.78);
  manifest.push({ slug, original, duration, originalBytes: Number(probe.format.size), targetBytes, previewStart, posterTime, videoKbps: Math.min(2000, Math.floor(targetBytes * 8 / duration / 1000) - 100) });
}
const tiles = await Promise.all(manifest.map(async (item, index) => ({ input: await sharp(`${output}/${item.slug}-poster.webp`).resize(135, 240).extend({ bottom: 30, background: "#092e2b" }).composite([{ input: Buffer.from(`<svg width="135" height="30"><text x="5" y="19" fill="white" font-size="11">${item.slug}</text></svg>`), top: 240, left: 0 }]).toBuffer(), left: (index % 4) * 135, top: Math.floor(index / 4) * 270 })));
await sharp({ create: { width: 540, height: 810, channels: 3, background: "#092e2b" } }).composite(tiles).png().toFile("docs/podcast-distribution/footage-frame-review.png");
await writeFile("docs/podcast-distribution/footage-manifest.json", JSON.stringify(manifest, null, 2));
if (process.argv.includes("--frames-only")) process.exit(0);
function run(args) { return new Promise((resolve, reject) => { const child = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { windowsHide: true }); let error = ""; child.stderr.on("data", chunk => error += chunk); child.on("error", reject); child.on("exit", code => code === 0 ? resolve() : reject(new Error(error))); }); }
async function encode(item) {
  const source = path.resolve(input, item.original);
  const full = `${output}/${item.slug}.mp4`;
  const preview = `${output}/${item.slug}-preview.mp4`;
  const existing = await stat(full).catch(() => null);
  if (!existing || existing.size > item.targetBytes * 1.03) await run(["-i", source, "-map", "0:v:0", "-map", "0:a:0?", "-vf", "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30", "-c:v", "libx264", "-preset", "fast", "-threads", "2", "-b:v", `${item.videoKbps}k`, "-maxrate", `${item.videoKbps}k`, "-bufsize", `${item.videoKbps * 2}k`, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "80k", "-movflags", "+faststart", full]);
  await run(["-ss", String(item.previewStart), "-i", source, "-t", "5", "-an", "-vf", "scale=540:960:force_original_aspect_ratio=increase,crop=540:960,fps=24", "-c:v", "libx264", "-preset", "fast", "-threads", "2", "-crf", "29", "-maxrate", "900k", "-bufsize", "1800k", "-pix_fmt", "yuv420p", "-movflags", "+faststart", preview]);
  item.fullBytes = (await stat(full)).size;
  item.previewBytes = (await stat(preview)).size;
  item.posterBytes = (await stat(`${output}/${item.slug}-poster.webp`)).size;
  if (item.fullBytes > 6000000 || item.previewBytes > 1000000 || item.posterBytes > 80000) throw new Error(`Size budget exceeded: ${item.slug}`);
  console.log(`${item.slug}: full ${(item.fullBytes / 1000000).toFixed(2)} MB, preview ${Math.round(item.previewBytes / 1000)} KB, poster ${Math.round(item.posterBytes / 1000)} KB`);
}
let next = 0;
await Promise.all([0, 1].map(async () => { while (next < manifest.length) await encode(manifest[next++]); }));
await writeFile("docs/podcast-distribution/footage-manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
