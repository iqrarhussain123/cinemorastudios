// Update manually. A null count hides the availability message.
export const SPOTS_LEFT: number | null = null;
export const CAPACITY_MONTH = "January";
export const APPLICATION_PATH = "/podcast-distribution/apply";
export const trustedClients = [
  { name: "Tim Frey", slug: "tim-frey" },
  { name: "Alycia Chapman", slug: "alycia-chapman" },
  { name: "Imran Younis", slug: "imran-younis" },
  { name: "Sean Klitzner", slug: "sean-klitzner" },
] as const;
export const proofPeople = [
  ...trustedClients,
  { name: "Steph Gorton", slug: "steph-gorton" },
  { name: "Adam Neumann", slug: "adam-neumann" },
  { name: "Bryan Leach", slug: "bryan-leach" },
  { name: "John Stankey", slug: "john-stankey" },
  { name: "Felix Rieseberg", slug: "felix-rieseberg" },
  { name: "Anjney Midha", slug: "anjney-midha" },
  { name: "Seth Sternberg", slug: "seth-sternberg" },
  { name: "David Clark", slug: "david-clark" },
] as const;
export const PODCAST_EMAIL = "iqrar@cinemorastudios.agency";
export const GHL_WEBHOOK_URL = process.env.GHL_WEBHOOK_URL ?? "";

// Public profiles matched during the social-profile audit. Missing platforms
// are deliberately omitted rather than linked to same-name/unconfirmed accounts.
export const socialProfiles: Record<string, { linkedin?: string; instagram?: string }> = {
  "Adam Neumann": { linkedin: "https://www.linkedin.com/in/adam-neumann-20420521/" },
  "Sean Klitzner": { linkedin: "https://www.linkedin.com/in/seanklitzner/", instagram: "https://www.instagram.com/seanklitzner/" },
  "Bryan Leach": { linkedin: "https://www.linkedin.com/in/bwleach/" },
  "John Stankey": { linkedin: "https://www.linkedin.com/in/johnstankey/" },
  "Felix Rieseberg": { linkedin: "https://www.linkedin.com/in/felixrieseberg/", instagram: "https://www.instagram.com/felixrieseberg/" },
  "Anjney Midha": { linkedin: "https://www.linkedin.com/in/anjney/", instagram: "https://www.instagram.com/anjney/" },
  "Seth Sternberg": { linkedin: "https://www.linkedin.com/in/sethjs/" },
  "David Clark": { linkedin: "https://www.linkedin.com/in/david-clark-6678b6b/" },
  "Tim Frey": { linkedin: "https://www.linkedin.com/in/timfrey/", instagram: "https://www.instagram.com/timxfrey/" },
  "Steph Gorton": { instagram: "https://www.instagram.com/stephgorton__/" },
  "Alycia Chapman": { linkedin: "https://www.linkedin.com/in/alycia-chapman-9483294b/", instagram: "https://www.instagram.com/alyciachapman_/" },
  "Imran Younis": { linkedin: "https://www.linkedin.com/in/imranyounis/", instagram: "https://www.instagram.com/imranyounis/" },
};

export const founders = [
  { name: "Sean Klitzner", title: "Co-creator of Beast Games", slug: "sean-klitzner", reel: "https://www.instagram.com/p/DgKzX_iN7jl/" },
  { name: "Adam Neumann", title: "Founder of WeWork and Flow", slug: "adam-neumann", reel: "https://www.instagram.com/p/Dg8KBMLorrw/" },
  { name: "Bryan Leach", title: "CEO and founder of Ibotta", slug: "bryan-leach", reel: "https://www.instagram.com/p/DhGeCohR3fn/" },
  { name: "John Stankey", title: "CEO of AT&T", slug: "john-stankey", reel: "https://www.instagram.com/p/DhN4f9HhGRT/" },
  { name: "Felix Rieseberg", title: "Builder of Claude Cowork at Anthropic", slug: "felix-rieseberg", reel: "https://www.instagram.com/p/DesIV9qJIy3/" },
  { name: "Anjney Midha", title: "General partner at Andreessen Horowitz (a16z)", slug: "anjney-midha", reel: "https://www.instagram.com/p/DgKzX_iN7jl/" },
] as const;

export const headline = "Your podcast already has 40 viral clips in it. We cut them, caption them and hand them back in 24 hours.";
export const subheadline = "You record once. Every month you get 40 hook-first reels for Instagram, TikTok, YouTube Shorts and LinkedIn, made to turn listeners into booked calls. Try it free: send one episode, get 5 finished reels back tomorrow.";
