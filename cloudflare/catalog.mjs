import additional from "../lib/page-copy.json";
import { types, motions, tones } from "../lib/blocks";
import { outcomes } from "../lib/outcomes";
import { questions } from "../lib/home-faq";
import { testimonials } from "../lib/testimonials";
import { faq as pf } from "../lib/podcast-distribution/faq";
import { subheadline as pi } from "../lib/podcast-distribution/config";
import {
  faq as gf,
  subheadline as gi,
  CTA_LABEL,
} from "../lib/ghostwriting-for-linkedin/config";
import { bookingConfig as booking } from "../lib/booking/config";
export const paths = {
  growth: "/",
  home: "/",
  podcast: "/podcast-distribution",
  ghost: "/ghostwriting-for-linkedin",
  booking: "/booking",
  reels: "/podcast-distribution",
};
export const pages = {
  home: {
    ...additional.home,
    blocks: [],
    placement: "faq",
    video: "",
    heading1: "VISIBILITY",
    heading2: "THAT SELLS.",
    intro1: "Brand, content, web, and AI systems",
    intro2: "built to turn attention into demand.",
    primary: "Start Your Brand",
    secondary: "See the Work",
    badge: "Founder-led",
    promise: "Global delivery",
    tagline: "strategy through execution",
    seoTitle: "Cinemora Studios | Brand, Content, Web & AI Growth Systems",
    description:
      "Cinemora Studios is a founder-led growth studio building authority, demand, and qualified pipeline through brand strategy, content, web products, and AI systems.",
    faq: questions.map((q) => [q.question, q.answer]),
    testimonials,
  },
  podcast: {
    ...additional.podcast,
    blocks: [],
    placement: "faq",
    announcement: "We take 5 new podcast clients a month.",
    heading1: "Your podcast already has",
    heading2: "40 viral clips",
    heading3: "in it.",
    heading4: "We cut them, caption them and hand them",
    heading5: "back in",
    heading6: "24 hours.",
    intro: pi,
    button: "Get my 5 free reels",
    video: "",
    seoTitle: "Podcast Marketing & Clip Editing Services | Cinemora Studios",
    description:
      "Turn interviews into 40 captioned podcast clips a month for LinkedIn, Instagram, TikTok and YouTube Shorts. Try 5 free reels from one episode within 24 hours.",
    faq: pf,
  },
  ghost: {
    ...additional.ghost,
    blocks: [],
    placement: "faq",
    announcement:
      "The first 5 founders lock in $1,500/month. Then it’s $1,800.",
    heading1: "30 minutes a week.",
    heading2: "20 LinkedIn posts a month",
    heading3: "in your voice. Written to book calls, not collect likes.",
    intro: gi,
    button: CTA_LABEL,
    video: "",
    seoTitle: "LinkedIn Ghostwriting for Founders | Cinemora Studios",
    description:
      "Build your personal brand with 20 LinkedIn posts a month, written in your voice from weekly founder interviews. Try Cinemora’s ghostwriting service free for 7 days.",
    faq: gf,
  },
  booking: {
    heading1: booking.meetingTitle,
    intro: booking.meetingDescription,
    prompt: "Find a time that works for you",
    hint: "Choose a date, then pick a time. All times are local to you.",
    quote: booking.testimonials[0].quote,
    author: booking.testimonials[0].author,
    seoTitle: "Book a growth strategy call | Cinemora Studios",
    description: booking.meetingDescription,
  },
  growth: {
    badge: "Selected outcomes",
    heading1: "Attention is the input.",
    heading2: "Revenue is the output.",
    intro:
      "Three engagements, three numbers. Each one is a result we can walk you through on a call — not a rounded-up total.",
    ...Object.fromEntries(
      outcomes.flatMap((entry, i) =>
        Object.entries(entry).map(([k, v]) => [k + (i + 1), v]),
      ),
    ),
    button: "Talk through how we would do it for you",
  },
  reels: Object.fromEntries(
    "adam-neumann alycia-chapman anjney-midha bryan-leach david-clark felix-rieseberg imran-younis john-stankey sean-klitzner seth-sternberg tim-advice tim-coach-reaction"
      .split(" ")
      .map((k) => [k, ""]),
  ),
};
export const dynamicDoc = (id) =>
  typeof id === "string" &&
  /^(journal|pages)\/[a-z0-9][a-z0-9-]{0,62}$/.test(id);
const str = (s, max = 2000) =>
  typeof s === "string" && s.length <= max && !!s.trim();
const url = (s) =>
  str(s, 800) &&
  !/[\\\s\x00-\x1f]/.test(s) &&
  (/^\/(?!\/)/.test(s) || (/^https:\/\//.test(s) && URL.canParse(s)));
const asset = (s, video = false) =>
  typeof s === "string" &&
  (/^\/media\/[a-f0-9-]{36}\.(mp4|webm|webp|jpg|png)$/.test(s) ||
    /^\/(?:images|assets)\/[^?#\\]+$/.test(s)) &&
  !s.includes("..") &&
  (video ? /\.(mp4|webm)$/i : /\.(jpg|jpeg|png|webp)$/i).test(s);
const list = (arr, check) =>
  Array.isArray(arr) && arr.length > 0 && arr.length <= 60 && arr.every(check);

function validBlock(b) {
  if (!b || !types.includes(b.type) || !str(b.text, 8000)) return false;
  if (
    (b.tone !== undefined && !tones.includes(b.tone)) ||
    (b.motion !== undefined && !motions.includes(b.motion))
  )
    return false;
  if (b.align !== undefined && !["left", "center"].includes(b.align))
    return false;
  if (b.hidden !== undefined && typeof b.hidden !== "boolean") return false;
  if (
    b.caption !== undefined &&
    (typeof b.caption !== "string" || b.caption.length > 3000)
  )
    return false;
  if (["callout", "faq", "metric"].includes(b.type) && !str(b.caption, 3000))
    return false;
  if (["button", "callout"].includes(b.type))
    return str(b.text, 100) && url(b.url);
  if (["image", "video"].includes(b.type))
    return asset(b.url, b.type === "video") && str(b.text, 300);
  return true;
}
export function valid(id, v) {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;

  if (dynamicDoc(id))
    return (
      str(v.title, 180) &&
      str(v.description, 500) &&
      list(v.blocks, validBlock) &&
      v.blocks.some((b) => !b.hidden)
    );
  if (
    !Object.hasOwn(pages, id) ||
    Object.keys(v).some((k) => !Object.hasOwn(pages[id], k))
  )
    return false;
  return Object.keys(pages[id]).every((k) => {
    const value = v[k];
    if (k === "blocks")
      return (
        Array.isArray(value) && (value.length === 0 || list(value, validBlock))
      );
    if (k === "placement") return ["faq", "intro", "end"].includes(value);
    if (k === "faq")
      return list(
        value,
        (r) =>
          Array.isArray(r) &&
          r.length === 2 &&
          str(r[0], 300) &&
          str(r[1], 3000),
      );
    if (k === "testimonials")
      return list(
        value,
        (t) =>
          t &&
          str(t.name, 120) &&
          str(t.quote) &&
          str(t.role, 200) &&
          typeof t.description === "string" &&
          (!t.imageSrc || asset(t.imageSrc)) &&
          (!t.imageAlt || str(t.imageAlt, 300)) &&
          (!t.brandText || str(t.brandText, 120)) &&
          (!t.imageVariant ||
            ["photo", "logo", "logoLight", "brandFill", "wordmark"].includes(
              t.imageVariant,
            )) &&
          [t.websiteUrl, t.linkedInUrl].every((u) => !u || url(u)),
      );
    if (k === "video" || id === "reels")
      return value === "" || asset(value, true);
    return str(value, k === "seoTitle" ? 180 : 1200);
  });
}
