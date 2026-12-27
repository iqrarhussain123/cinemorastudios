"use client";

import { useEffect, useState } from "react";
import { offers, promoDeadline, PROMO } from "@/lib/offers";
import "./offer-prompt.css";

const STORAGE_KEY = "cinemora-offer-prompt";
/** Fraction of the page scrolled before the prompt is offered. */
const TRIGGER_AT = 0.45;

/**
 * A scroll-triggered slide-in pointing at the two offers.
 *
 * Scroll rather than on-load or exit-intent: a prompt shown before the visitor
 * has read anything gets dismissed reflexively, and the vendor benchmarks put
 * scroll triggers ahead of exit intent. It appears once, stays dismissed, and
 * never blocks the page — no overlay, no focus trap.
 */
export function OfferPrompt() {
  const [shown, setShown] = useState(false);
  const [closing, setClosing] = useState(false);
  const deadline = promoDeadline();

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) return;
    } catch {
      /* storage blocked — fall through and simply show it this visit */
    }

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      if (window.scrollY / scrollable >= TRIGGER_AT) {
        setShown(true);
        window.removeEventListener("scroll", onScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dismiss = () => {
    setClosing(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* nothing to remember it with; it will show again next visit */
    }
    window.setTimeout(() => setShown(false), 220);
  };

  if (!shown) return null;

  return (
    <aside
      className={`offer-prompt ${closing ? "is-closing" : ""}`}
      aria-label="Current offers"
      data-private
    >
      <button className="offer-prompt-close" type="button" onClick={dismiss} aria-label="Dismiss offers">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <p className="offer-prompt-eyebrow">
        <span className="offer-prompt-dot" aria-hidden="true" />
        {deadline ? `${PROMO.label} until ${deadline}` : "Productised offers"}
      </p>

      <p className="offer-prompt-title">
        Two offers. <em>Both start free.</em>
      </p>

      <ol className="offer-prompt-list">
        {offers.map((offer, index) => (
          <li key={offer.slug}>
            <a href={offer.href} data-insight={`offer-prompt-${offer.slug}`} onClick={dismiss}>
              <span className="offer-prompt-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="offer-prompt-body">
                <span className="offer-prompt-name">{offer.eyebrow}</span>
                <span className="offer-prompt-line">
                  <span className="offer-prompt-price">{deadline ? offer.promoPrice : offer.price}</span>
                  <span className="offer-prompt-trial">{offer.freeTrial}</span>
                </span>
              </span>
              <svg className="offer-prompt-arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
}
