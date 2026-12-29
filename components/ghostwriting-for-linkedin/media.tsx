import { existsSync } from "node:fs";
import path from "node:path";
import { VideoPlayer } from "@/components/podcast-distribution/video-player";
const root = "/assets/ghostwriting-for-linkedin/";
function exists(src: string) { return src.startsWith(root) && !src.includes("..") && existsSync(path.join(process.cwd(), "public", src)); }
const results = { href: "/ghostwriting-for-linkedin#linkedin-results", metric: "121,312 impressions", detail: "A year on our founder’s LinkedIn account", action: "Explore the results" };

export function VideoPlaceholder({ src, label, portrait = false }: { src: string; label: string; portrait?: boolean }) {
  const captions = src.replace(/\.mp4$/, ".vtt");
  // A frame lifted from the video itself, when one has been generated; the
  // drawn placeholder is the fallback.
  const still = src.replace(/\.mp4$/, "-poster.webp");
  const poster = exists(still) ? still : `${root}poster.svg`;
  const hero = src.endsWith("/vsl.mp4");
  return <VideoPlayer fallback={portrait ? undefined : results} src={src} available={exists(src)} label={label} portrait={portrait} poster={poster} autoplay={hero} priority={hero} captions={exists(captions) ? captions : undefined} />;
}
