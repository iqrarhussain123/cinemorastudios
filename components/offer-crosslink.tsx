import { offers } from "@/lib/offers";

/**
 * A single contextual link from one landing page to the other.
 *
 * Both pages otherwise only meet in the footer, which leaves each one a near
 * dead end. A related-offer link with descriptive anchor text carries more
 * weight than a footer entry, for readers and for crawlers.
 */
export function OfferCrosslink({ from }: { from: "podcast-distribution" | "ghostwriting-for-linkedin" }) {
  const other = offers.find((offer) => offer.slug !== from);
  if (!other) return null;

  const lead =
    from === "podcast-distribution"
      ? "Posting on LinkedIn as well?"
      : "Running a podcast as well?";

  return (
    <section className="pd-crosslink pd-light" aria-labelledby="pd-crosslink-title">
      <div className="pd-container pd-crosslink-inner">
        <div>
          <p className="pd-eyebrow">The other offer</p>
          <h2 id="pd-crosslink-title">
            {lead} <em>{other.title}</em>
          </h2>
        </div>
        <a className="pd-crosslink-cta" href={other.href} data-insight={`crosslink-${other.slug}`}>
          <span>{other.cta}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
    </section>
  );
}
