// The two productised offers, and the promotion running against them.
//
// Everything on the main page that points at the landing pages reads from here:
// the offers section, the slide-in prompt, the nav and the home page's schema.
// To change or end the promotion, edit PROMO below — nothing else needs touching.

export const PROMO = {
  /**
   * Last day of a time-limited promotion, inclusive. Null switches it off
   * everywhere.
   *
   * Off until there is a real one to announce. A date-limited promotion was
   * previously shown with prices that had not been agreed; the reduced rate on
   * ghostwriting is a founding-client rate, not a deadline, and the podcast
   * offer has no reduced rate at all.
   */
  endsOn: null as string | null,
  label: "Launch pricing",
};

/** Formatted deadline ("30 April"), or null when the promo is off or past. */
export function promoDeadline(now: Date = new Date()): string | null {
  if (!PROMO.endsOn) return null;
  const end = new Date(`${PROMO.endsOn}T23:59:59Z`);
  if (Number.isNaN(end.getTime()) || end.getTime() < now.getTime()) return null;
  return end.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
}

export type Offer = {
  slug: string;
  href: string;
  eyebrow: string;
  title: string;
  summary: string;
  proof: { figure: string; label: string }[];
  price: string;
  /** A reduced rate where one genuinely exists, with the condition that earns it. */
  promoPrice?: string;
  promoNote?: string;
  freeTrial: string;
  /** Descriptive anchor text — generic "Learn more" links are weaker for SEO. */
  cta: string;
  /** Whop checkout. Only set where the price clears the account's $2,500 card cap. */
  checkoutUrl?: string;
  schema: { name: string; description: string; price: number };
};

export const offers: Offer[] = [
  {
    slug: "podcast-distribution",
    href: "/podcast-distribution",
    eyebrow: "Podcast marketing",
    title: "One episode. 40 hook-first reels.",
    summary:
      "You record once. Every month you get 40 hook-first reels for Instagram, TikTok, YouTube Shorts and LinkedIn, made to turn listeners into booked calls — back in 24 hours.",
    proof: [
      { figure: "220,000", label: "short-form views from one show" },
      { figure: "17,300", label: "followers for a podcast company" },
    ],
    price: "$2,000/mo",
    // No reduced rate: the podcast offer has never had one.
    freeTrial: "Send one episode, get 5 reels back tomorrow",
    cta: "See how one episode becomes 40 reels",
    checkoutUrl: "https://whop.com/checkout/plan_VZRCJ7p6Ndeo1",
    schema: {
      name: "Podcast marketing and short-form video editing",
      description:
        "Turn one podcast episode into 40 captioned, hook-first reels a month for Instagram, TikTok, YouTube Shorts and LinkedIn, delivered in 24 hours.",
      price: 2000,
    },
  },
  {
    slug: "ghostwriting-for-linkedin",
    href: "/ghostwriting-for-linkedin",
    eyebrow: "LinkedIn ghostwriting",
    title: "30 minutes a week. 20 LinkedIn posts a month.",
    summary:
      "You talk, we write. Every week we turn one 30-minute call into posts that sound like you on your best day, so buyers find you before they find your competitors.",
    proof: [
      { figure: "121,000+", label: "impressions in 12 months, up 64%" },
      { figure: "67,000", label: "LinkedIn members reached" },
    ],
    price: "$1,800/mo",
    // The founding rate already announced on the landing page: the first five
    // founders keep $1,500 for as long as they stay. Not time-limited.
    promoPrice: "$1,500/mo",
    promoNote: "for the first 5 founders",
    freeTrial: "First 7 days free",
    cta: "See how 30 minutes becomes 20 posts",
    checkoutUrl: "https://whop.com/checkout/plan_12ccOsxj2xnjo",
    schema: {
      name: "LinkedIn ghostwriting for founders",
      description:
        "Twenty LinkedIn posts a month written in your voice from one 30-minute call a week, with a profile rewrite, content plan and monthly lead reporting.",
      price: 1800,
    },
  },
];
