import { offers, promoDeadline, PROMO } from "@/lib/offers";
import "./offer-paths.css";

/**
 * The main page's route into the two productised offers.
 *
 * Built as editorial rows rather than a card grid, to match the hierarchy the
 * landing pages use: a left rail carrying the numeral and label, an oversized
 * headline, then the proof numbers given real weight.
 *
 * Deliberately a server component: it is the highest-value internal link on the
 * site, so it ships in the HTML rather than waiting on hydration.
 */
export function OfferPaths() {
  const deadline = promoDeadline();

  return (
    <section className="offer-paths" id="offers" aria-labelledby="offer-paths-title">
      <div className="section-inner">
        <header className="offer-paths-head">
          <div className="offer-paths-head-left">
            <p className="offer-paths-eyebrow">
              <span className="offer-paths-dot" aria-hidden="true" />
              {deadline ? `${PROMO.label} until ${deadline}` : "Productised offers"}
            </p>
            <h2 id="offer-paths-title">
              Two ways in. <em>Both start free.</em>
            </h2>
          </div>
          <p className="offer-paths-lead">
            Each one is a single channel, done properly: fixed price, fixed deliverables, and the
            work in front of you before you pay for any of it. They are the way in. When one channel
            stops being enough, you move up into the full system.
          </p>
        </header>

        <div className="offer-paths-rows">
          {offers.map((offer, index) => (
            <article className="offer-row" key={offer.slug}>
              <div className="offer-row-rail">
                <span className="offer-row-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="offer-row-label">{offer.eyebrow}</p>
              </div>

              <div className="offer-row-body">
                <h3>{offer.title}</h3>
                <p className="offer-row-summary">{offer.summary}</p>

                <div className="offer-row-proof">
                  {offer.proof.map((item) => (
                    <div key={item.figure}>
                      <strong>{item.figure}</strong>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="offer-row-foot">
                  <a
                    className="offer-row-cta"
                    href={offer.href}
                    data-insight={`offer-path-${offer.slug}`}
                  >
                    <span>{offer.cta}</span>
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d="M5 12h13M13 6l6 6-6 6" />
                    </svg>
                  </a>

                  <p className="offer-row-price">
                    <strong>{offer.promoPrice ?? offer.price}</strong>
                    {offer.promoPrice && <s>{offer.price}</s>}
                    {offer.promoNote && <em>{offer.promoNote}</em>}
                    <span>{offer.freeTrial}</span>
                    {/* Secondary on purpose: the free trial is the way in, so
                        checkout is for someone who has already decided. */}
                    {offer.checkoutUrl && (
                      <a
                        className="offer-row-buy"
                        href={offer.checkoutUrl}
                        data-insight={`offer-checkout-${offer.slug}`}
                      >
                        Skip the trial and start now
                      </a>
                    )}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* The ladder, stated once: these two lead into the retainers below. */}
        <p className="offer-paths-step">
          Running more than one channel, or want the strategy and pipeline handled too?
          <a href="#pricing" data-insight="offer-paths-to-retainers">
            <span>See the full Content System</span>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12 5v13M6 13l6 6 6-6" />
            </svg>
          </a>
        </p>
      </div>
    </section>
  );
}
