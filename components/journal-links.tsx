/**
 * Contextual links from a landing page into the journal.
 *
 * The articles already link out to the offers, but nothing linked back, so
 * the cluster was one-directional: link equity flowed to the money pages and
 * the articles sat at the edge of the site. Linking both ways is what makes
 * search engines read these pages as one topic rather than a handful of
 * unrelated URLs, and it gives a reader who is not ready to buy somewhere to
 * go that is not the back button.
 *
 * Rendered outside <main> on purpose: verify-ghostwriting.mjs asserts that
 * every main > section carries exactly one apply CTA, and this band carries
 * none.
 */

type Topic = "podcast" | "ghostwriting";

const articles: Record<Topic, { href: string; title: string; blurb: string }[]> = {
  podcast: [
    {
      href: "/journal/why-podcast-clips-get-no-views",
      title: "Why your podcast clips get no views",
      blurb: "Four specific causes, and how to fix them without spending more.",
    },
    {
      href: "/journal/turn-a-podcast-into-short-clips",
      title: "How to turn one episode into clips that get watched",
      blurb: "Cutting for hooks rather than highlights.",
    },
    {
      href: "/journal/how-much-does-podcast-editing-cost",
      title: "How much does podcast editing cost?",
      blurb: "Editing and clipping are different jobs. Which one you need.",
    },
  ],
  ghostwriting: [
    {
      href: "/journal/what-a-linkedin-ghostwriter-costs",
      title: "What a LinkedIn ghostwriter actually costs",
      blurb: "What drives the price, and what we charge.",
    },
    {
      href: "/journal/what-should-a-founder-post-on-linkedin",
      title: "What should a founder actually post on LinkedIn?",
      blurb: "Four post shapes that work, and what to avoid.",
    },
    {
      href: "/journal/how-to-get-clients-from-linkedin",
      title: "How to actually get clients from LinkedIn",
      blurb: "Positioning, proof, and the step most founders skip.",
    },
  ],
};

export function JournalLinks({ topic }: { topic: Topic }) {
  const list = articles[topic];
  if (!list?.length) return null;

  return (
    <section className="pd-reading pd-light" aria-labelledby="pd-reading-title">
      <div className="pd-container">
        <p className="pd-eyebrow">Before you decide</p>
        <h2 id="pd-reading-title">
          Worth reading <em>first</em>
        </h2>
        <ul className="pd-reading-list">
          {list.map((a) => (
            <li key={a.href}>
              <a href={a.href} data-insight={`reading-${a.href.split("/").pop()}`}>
                <span className="pd-reading-title">{a.title}</span>
                <span className="pd-reading-blurb">{a.blurb}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
