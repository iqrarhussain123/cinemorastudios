const MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_URL ?? "https://media.cinemorastudios.agency";

export function mediaUrl(path: string): string {
  return `${MEDIA_BASE}/${path.replace(/^\//, "")}`;
}

export function videoUrl(path: string): string {
  return mediaUrl(`videos/${path.replace(/^videos\//, "")}`);
}

export function imageUrl(path: string): string {
  return mediaUrl(`images/${path.replace(/^images\//, "")}`);
}
