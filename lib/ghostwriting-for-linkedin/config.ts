// Update manually. A null count hides the availability message.
export const SPOTS_LEFT: number | null = null;
export const LANDING_PATH = "/ghostwriting-for-linkedin";
export const APPLICATION_PATH = `${LANDING_PATH}/apply`;
export const CTA_LABEL = "Start my free 7-day trial";
export const CONTACT_EMAIL = "iqrar@cinemorastudios.agency";
// Separate settings keep this offer independent from the podcast funnel.
export const GHL_WEBHOOK_URL = process.env.GHOSTWRITING_GHL_WEBHOOK_URL ?? "";
export const headline = "30 minutes a week. 20 LinkedIn posts a month in your voice. Written to book calls, not collect likes.";
export const subheadline = "You talk, we write. Every week we turn one 30-minute call into posts that sound like you on your best day, so buyers find you before they find your competitors. Try it free for 7 days.";
export const comparison = [
  ["You fill out a long questionnaire", "You talk for 30 minutes a week"],
  ["Posts sound like a template", "Posts sound like you, or we rewrite them"],
  ["Writes for likes", "Writes for booked calls"],
  ["You figure out what’s working", "Monthly report on what got you leads"],
  ["Pay first, hope later", "7-day free trial"],
] as const;
export const valueStack = [
  ["20 posts a month, written in your voice", "You show up 5 days a week without writing a word", "$2,000"],
  ["A weekly 30-minute voice call", "Your real stories and opinions, not generic advice", "$600"],
  ["LinkedIn profile rewrite", "Headline, About and featured section that turn visitors into calls", "$500"],
  ["A content plan built around your offer", "Every post moves a buyer one step closer to booking", "$400"],
  ["Hook and format testing", "We double down on what gets you leads", "$300"],
  ["Monthly lead report", "You see exactly which posts started conversations", "$200"],
] as const;
export const faq = [
  [
    "What does a LinkedIn ghostwriter do for a founder?",
    "You talk through a decision, a customer question or a lesson from the week. We turn those details into five LinkedIn posts, send you drafts and publish only what you approve."
  ],
  [
    "How much does LinkedIn ghostwriting cost at Cinemora?",
    "The first five founders pay $1,500 a month for as long as they stay. The standard rate is $1,800 a month. Both include 20 posts, a profile rewrite, a content plan and monthly reporting. Your first seven days are free."
  ],
  [
    "How do you make the posts sound like me?",
    "We start with a 30-minute conversation each week. We listen for the words you use with buyers and the advice you disagree with. If a draft misses your voice during the first month, we rewrite it at no charge."
  ],
  [
    "What does LinkedIn personal branding include beyond writing posts?",
    "We rewrite your headline and About section around who you help and what you do. We use the Featured section to show proof, such as a case study or a talk, and give interested buyers a clear way to reach you."
  ],
  [
    "Can you turn podcast interviews into LinkedIn posts?",
    "Yes. Send an episode and tell us which part matters to your buyers. A conversation about losing a deal might become a post about the warning sign you missed, followed by a second post on what you ask prospects now."
  ],
  [
    "How much time do I need each week?",
    "Plan on 30 minutes to talk and about 10 minutes to review the drafts. We handle scheduling once you approve."
  ],
  [
    "Do you use AI to write the posts?",
    "We use AI to help with research. A human writer drafts and edits your posts from your own stories, examples and opinions."
  ],
  [
    "How do you measure whether LinkedIn posts bring in business?",
    "We review which posts led to replies, buyer conversations and calls you can trace back to LinkedIn. Your monthly report also covers impressions, so you can compare reach with the conversations that followed."
  ],
  [
    "How should I choose a LinkedIn ghostwriting agency?",
    "Ask to see what a writer can do with one of your stories. Check whether the draft keeps your point of view, sounds natural when you read it aloud and gives your ideal buyer a reason to reply. You can try that with our free first week."
  ],
  [
    "Can I cancel after the trial?",
    "You decide whether to continue after the free week. The paid service runs month to month, with 30 days’ notice to cancel."
  ]
] as const;
