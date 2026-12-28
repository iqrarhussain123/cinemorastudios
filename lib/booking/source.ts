import { slug } from "../insights/schema";

// Only map known platforms. Never display arbitrary URL parameters in the form.
const labels = {
  instagram: "Instagram", linkedin: "LinkedIn", youtube: "YouTube",
  facebook: "Facebook", tiktok: "TikTok", x: "X (Twitter)", threads: "Threads",
  pinterest: "Pinterest", reddit: "Reddit", google: "Google", bing: "Bing",
  whatsapp: "WhatsApp", email: "Email", newsletter: "Newsletter",
} as const;
export type Platform = keyof typeof labels;
export const manualSources = [
  "Instagram", "LinkedIn", "YouTube", "Referral / Word of mouth", "Google Search",
  "Cold outreach", "Facebook", "TikTok", "X (Twitter)", "WhatsApp", "Email", "Other",
];

const aliases = new Map<string, Platform>([
  ["ig","instagram"], ["insta","instagram"], ["li","linkedin"], ["lnkd-in","linkedin"],
  ["linked-in","linkedin"], ["yt","youtube"], ["youtu-be","youtube"], ["fb","facebook"],
  ["twitter","x"], ["t-co","x"], ["wa","whatsapp"], ["google-search","google"],
  ...Object.keys(labels).map(key => [key+"-com",key as Platform] as [string,Platform]),
]);

export function platform(value: unknown): Platform | null {
  if (typeof value !== "string") return null;
  const key = slug(value);
  if (Object.hasOwn(labels, key)) return key as Platform;
  return aliases.get(key) ?? null;
}

export function platformLabel(source: Platform) {
  return labels[source];
}

export function utmSource(params: URLSearchParams) {
  for (const [name,value] of params) {
    if (name.toLowerCase() === "utm_source" && slug(value)) return slug(value);
  }
  return "";
}
