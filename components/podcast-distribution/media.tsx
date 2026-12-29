import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { VideoPlayer } from "./video-player";

const root = "/assets/podcast-distribution/";
export function hasPodcastMedia(src: string) {
  return src.startsWith(root) && !src.includes("..") && existsSync(path.join(process.cwd(), "public", src));
}

const results = { href: "/podcast-distribution#case-studies", metric: "6 featured reels", detail: "From our podcast editing portfolio", action: "Watch the reels" };

export function VideoPlaceholder({ src, label, portrait = false, priority = false }: { src: string; label: string; portrait?: boolean; priority?: boolean }) {
  const captions = src.replace(/\.mp4$/, ".vtt");
  // A frame lifted from the video itself, when one has been generated; the
  // drawn placeholder is the fallback.
  const still = src.replace(/\.mp4$/, "-poster.webp");
  const poster = hasPodcastMedia(still) ? still : `${root}poster${portrait ? "-portrait" : ""}.svg`;
  const hero = src.endsWith("/vsl.mp4");
  return <VideoPlayer fallback={portrait ? undefined : results} src={src} available={hasPodcastMedia(src)} label={label} portrait={portrait} priority={priority || hero} poster={poster} autoplay={hero} captions={hasPodcastMedia(captions) ? captions : undefined} />;
}

export function Portrait({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const src = ["webp", "jpg", "png"].map(ext => `${root}photos/${slug}.${ext}`).find(hasPodcastMedia) ?? `${root}photos/${slug}.jpg`;
  return hasPodcastMedia(src) ? <Image className={`pd-portrait ${className}`} src={src} alt={name} width={540} height={720} sizes="(max-width: 640px) 85vw, 25vw" /> : <div className={`pd-portrait pd-portrait-placeholder ${className}`} role="img" aria-label={`Photo placeholder for ${name}`}><span aria-hidden="true">{name.replace(/\[.*\]/, "").split(" ").filter(Boolean).map(part => part[0]).slice(0, 2).join("") || "+"}</span>{process.env.NODE_ENV !== "production" && <small>Photo placeholder</small>}</div>;
}
