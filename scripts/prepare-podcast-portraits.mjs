import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const directory = "public/assets/podcast-distribution";
const sources = [
  { name: "Tim Frey", slug: "tim-frey", local: `${directory}/photos/tim-frey.png`, source: "Existing Cinemora repository client photograph" },
  { name: "Alycia Chapman", slug: "alycia-chapman", local: `${directory}/photos/alycia-chapman.jpg`, source: "Existing Cinemora repository client photograph" },
  { name: "Imran Younis", slug: "imran-younis", url: "https://tedxpalmjumeirah.com/assets/imran-younis-C6V74yeI.jpg", source: "https://tedxpalmjumeirah.com/founding-circle/" },
  { name: "Sean Klitzner", slug: "sean-klitzner", url: "https://metadata-static.plex.tv/7/people/709416598f94e95b0ef3746fa7959da8.jpg", source: "https://watch.plex.tv/person/sean-klitzner" },
  { name: "Steph Gorton", slug: "steph-gorton", featured: true, url: "https://startsuccessschool.com/wp-content/uploads/success-school-advisory/images/success-school-founders-tim-and-steph-frey-v2.webp", crop: { left: 450, top: 150, width: 420, height: 490 }, source: "https://stephgorton.com/" },
  { name: "Adam Neumann", slug: "adam-neumann", featured: true, url: "https://upload.wikimedia.org/wikipedia/commons/b/b1/Mr._Adam_Neumann%2C_Founder_WeWork_%28Start_Up_India_Participant%29_call_on_the_Prime_Minister%2C_Shri_Narendra_Modi%2C_in_New_Delhi_on_January_15%2C_2016_-_cropped.jpg", source: "https://en.wikipedia.org/wiki/Adam_Neumann" },
  { name: "Bryan Leach", slug: "bryan-leach", featured: true, url: "https://images.ctfassets.net/zgieqvh3kubv/6sESRKpEWTtl4aLxA4LcKk/ec7d5a55dcd88157e5c0e08f8abd825e/SLT-Bryan.png", source: "https://ibotta.com/work-with-us/team" },
  { name: "John Stankey", slug: "john-stankey", featured: true, url: "https://investors.att.com/~/media/Images/A/ATT-IR-V2/content-images/board/john-stankey-2026-bio.jpg", source: "https://investors.att.com/corporate-governance/leadership/john-stankey-bio" },
  { name: "Felix Rieseberg", slug: "felix-rieseberg", featured: true, url: "https://avatars.githubusercontent.com/u/1426799?v=4&s=800", source: "https://github.com/felixrieseberg" },
  { name: "Anjney Midha", slug: "anjney-midha", featured: true, url: "https://d1lamhf6l6yk6d.cloudfront.net/uploads/2023/07/Anjney-Midha-1.png", source: "https://a16z.com/author/anjney-midha/" },
  { name: "Seth Sternberg", slug: "seth-sternberg", featured: true, url: "https://media.bizj.us/view/img/10910811/sethsternbergceo.jpg", source: "https://www.bizjournals.com/sanfrancisco/news/2018/08/30/honor-home-care-elder-care.html" },
  { name: "David Clark", slug: "david-clark", featured: true, url: "https://www.vencap.com/wp-content/uploads/2025/04/David_clarke-1536x1024.jpg", source: "https://www.vencap.com/the-team/" },
];
await mkdir(`${directory}/avatars`, { recursive: true });
const manifestPath = path.join("docs/podcast-distribution", "portrait-sources.json");
const featuredOnly = process.argv.includes("--featured-only");
const manifest = featuredOnly ? JSON.parse(await readFile(manifestPath, "utf8")) : [];
for (const person of sources.filter(person => !featuredOnly || person.featured)) {
  let original;
  if (person.url) {
    const response = await fetch(person.url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Could not download ${person.name}: ${response.status}`);
    original = Buffer.from(await response.arrayBuffer());
    // Supply the other existing portrait slots with a compressed local copy too.
    if (!person.featured) await sharp(original).rotate().resize(480, 600, { fit: "cover", position: "attention", withoutEnlargement: true }).webp({ quality: 88 }).toFile(`${directory}/photos/${person.slug}.webp`);
  } else original = await readFile(person.local);
  let portrait = sharp(original).rotate();
  if (person.crop) portrait = portrait.extract(person.crop);
  const avatar = await portrait.flatten({ background: "#eef3e9" }).resize(384, 384, { fit: "cover", position: person.crop ? "centre" : "attention" }).webp({ quality: 92, effort: 6 }).toBuffer();
  const target = `${directory}/avatars/${person.slug}.webp`;
  await writeFile(target, avatar);
  const item = { name: person.name, source: person.source, originalUrl: person.url ?? person.local, ...(person.crop ? { crop: person.crop } : {}), localAvatar: target, originalBytes: original.length, avatarBytes: avatar.length, dimensions: "384 × 384", format: "WebP" };
  const previous = manifest.findIndex(entry => entry.name === person.name);
  if (previous !== -1) manifest.splice(previous, 1);
  manifest.push(item);
  console.log(`${person.name}: ${original.length} → ${avatar.length} bytes`);
}
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
