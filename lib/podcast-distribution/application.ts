export const offerPrices = ["Under $1,000", "$1,000–$5,000", "$5,000+"] as const;
export const episodes = ["0–1", "2–4", "5+"] as const;
export const revenues = ["Under $10K", "$10K–$50K", "$50K+"] as const;
export const readiness = ["Yes", "In the next 3 months", "Just looking"] as const;

export type Contact = { name: string; email: string; socialUrl: string };
export type Qualification = { product: string; offerPrice: string; episodes: string; revenue: string; readiness: string };
export type Attribution = { utm: Record<string, string>; referrer: string; landingPage: string };

export function isQualified(answers: Qualification): boolean {
  return offerPrices.slice(1).includes(answers.offerPrice as typeof offerPrices[1]) &&
    episodes.slice(1).includes(answers.episodes as typeof episodes[1]) &&
    revenues.slice(1).includes(answers.revenue as typeof revenues[1]) &&
    readiness.slice(0, 2).includes(answers.readiness as typeof readiness[0]);
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Return an empty string for an omitted profile and null for an unrecognized value.
export function profileLink(raw:unknown) {
  if (raw == null || raw === "") return "";
  if (typeof raw !== "string" || raw.length > 500) return null;
  const value=raw.trim();
  if(!value)return "";
  if(/^@[a-z0-9._]{1,30}$/i.test(value))return "https://www.instagram.com/"+value.slice(1)+"/";
  if(/[\s\\]/.test(value))return null;
  try {
    const url=new URL(/^https?:/i.test(value)?value:"https://"+value);
    const host=url.hostname.replace(/^(www|m)\./,"");
    if(url.protocol!=="https:"||url.username||url.password||url.port)return null;
    if (host==="linkedin.com") {
      if(!/^\/(in|company|school)\/[^/]+\/?$/i.test(url.pathname))return null;
    } else if(host==="instagram.com") {
      if(!/^\/[a-z0-9._]{1,30}\/?$/i.test(url.pathname)||/^\/(p|reel|reels|explore|stories|accounts)\/?$/i.test(url.pathname))return null;
    } else return null;
    return "https://"+url.hostname+url.pathname;
  } catch { return null; }
}

export function parseContact(input: Record<string, unknown>): Contact | null {
  const name = text(input.name, 120);
  const email = text(input.email, 254).toLowerCase();
  const socialUrl = profileLink(input.socialUrl);
  if (!name || /[\r\n]/.test(name) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || socialUrl===null) return null;
  return { name, email, socialUrl };
}

export function parseQualification(input: Record<string, unknown>): Qualification | null {
  const answers = { product: text(input.product, 1000), offerPrice: text(input.offerPrice, 60), episodes: text(input.episodes, 60), revenue: text(input.revenue, 60), readiness: text(input.readiness, 60) };
  if (!answers.product || !offerPrices.some(v => v === answers.offerPrice) || !episodes.some(v => v === answers.episodes) || answers.revenue !== "Prefer to discuss on the call" && !revenues.some(v => v === answers.revenue) || !readiness.some(v => v === answers.readiness)) return null;
  return answers;
}

export function parseAttribution(value: unknown): Attribution {
  const input = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const utm: Record<string, string> = {};
  if (input.utm && typeof input.utm === "object") {
    for (const [key, val] of Object.entries(input.utm)) {
      if (/^utm_[a-z_]{1,40}$/.test(key)) utm[key] = text(val, 500);
    }
  }
  return { utm, referrer: text(input.referrer, 2000), landingPage: text(input.landingPage, 2000) };
}
