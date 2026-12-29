"use client";
import { consent } from "@/lib/insights/client";

import { useEffect, useRef } from "react";
import "./offer-section.css";

export function OfferSection() {
  const sectionRef = useRef<HTMLElement>(null);

  // Local reveal observer scoped to this section
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const elements = Array.from(root.querySelectorAll<HTMLElement>(".offer-reveal"));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    elements.forEach((el, i) => {
      el.classList.add("reveal-on-scroll");
      el.style.setProperty("--reveal-delay", `${Math.min(i % 5, 4) * 70}ms`);
    });

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // LemonSqueezy script injection (once)
  useEffect(() => {
    if (document.getElementById("lemon-js")) return;
    const script = document.createElement("script");
    script.id = "lemon-js";
    script.src = "https://assets.lemonsqueezy.com/lemon.js";
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  const track = (label: string, ctaType: "checkout" | "booking" | "general" = "general") => {
    if (typeof window !== "undefined" && consent()) {
      const metrics = window as Window & {
        posthog?: { capture: (name:string, props:object) => void };
        plausible?: (name:string, options:object) => void;
        gtag?: (command:string, name:string, options:object) => void;
      };
      metrics.posthog?.capture("offer_cta_clicked", { label, cta_type: ctaType });
      metrics.plausible?.("Offer CTA Click", { props: { label } });
      metrics.gtag?.("event", "offer_cta_clicked", { label, cta_type: ctaType });
    }
  };

  return (
    <section className="offer-section" id="pricing" aria-labelledby="offer-title" ref={sectionRef}>

      {/* ── 2. ROI proof ── */}
      <div className="offer-roi">
        <div className="section-inner offer-roi-inner">
          <div className="offer-roi-math offer-reveal">
            <p className="eyebrow offer-eyebrow-light">Proof of Work</p>
            <div className="offer-roi-number" aria-label="121,000 plus LinkedIn impressions in 12 months">
              <span className="offer-roi-digit">121,000</span>
              <span className="offer-roi-x">+</span>
            </div>
            <p className="offer-roi-label">LinkedIn impressions in 12 months</p>
            <p className="offer-roi-sub">On our founder&rsquo;s own account, up 64% year on year. We built our audience before we started selling the service, and you can go and check it.</p>
          </div>

          <div className="offer-roi-stats">
            <div className="offer-stat-tile offer-reveal">
              <strong>40 reels a month</strong>
              <span>From one episode you have already recorded, cut and captioned for Instagram, TikTok, YouTube Shorts and LinkedIn, back in 24 hours.</span>
            </div>
            <div className="offer-stat-tile offer-reveal">
              <strong>67,000 members reached</strong>
              <span>Buyers in London, New York and San Francisco, from posts written the same way we write them for clients.</span>
            </div>
            <div className="offer-stat-tile offer-reveal">
              <strong>17,300 followers</strong>
              <span>For a podcast company, grown from short-form cut out of episodes they had already recorded.</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. Offer tracks — tab-based ── */}
      <div className="offer-tracks">
        <div className="section-inner">
          <div className="offer-tracks-intro offer-reveal">
            <p className="eyebrow">Offer architecture</p>
            <h2>The Content System.</h2>
            <p className="offer-tracks-sub">
              The two offers above each run one channel properly. These run the whole thing &mdash;
              content, distribution, strategy and pipeline &mdash; as one system, and every tier is
              sold on the result rather than a list of tasks.
            </p>
          </div>

          {/* Three retainer tiers, sold on the result rather than a task list. */}
          <div className="tier-grid offer-reveal">
            {/* Entry */}
            <article className="tier-card" aria-label="Foundation plan">
              <div className="tier-card-header">
                <span className="tier-badge">Entry</span>
                <h3>Foundation</h3>
                <div className="tier-price">
                  <strong>$2,500</strong>
                  <span className="tier-per">/mo</span>
                </div>
                <p className="tier-pitch">Consistent, branded content presence across 1&ndash;2 platforms. No missed weeks. Posts that sound like you, not a VA.</p>
              </div>
              <ul className="tier-features">
                <li>8&ndash;12 short-form videos a month</li>
                <li>Content strategy and calendar</li>
                <li>Caption and hook writing</li>
                <li>Platform distribution across 1&ndash;2 channels</li>
                <li>Monthly performance report</li>
              </ul>
              {/* Foundation is the only tier under the account's $2,500 card
                  cap, so it is the only one that can check out directly. */}
              <div className="tier-actions">
                <a
                  className="conversion-button tier-cta"
                  href="https://whop.com/checkout/plan_XZTXkNTmkZd5s"
                  data-insight="foundation-checkout" onClick={() => track("foundation-checkout", "checkout")}
                >
                  <span>Start now</span>
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                </a>
                <a className="tier-secondary" href="/booking" data-insight="foundation-call" onClick={() => track("foundation-call", "booking")}>
                  Book a call first
                </a>
              </div>
            </article>

            {/* Core */}
            <article className="tier-card tier-card-featured" aria-label="Growth Engine plan">
              <div className="tier-card-header">
                <span className="tier-badge tier-badge-featured">Most Popular</span>
                <h3>Growth Engine</h3>
                <div className="tier-price">
                  <strong>$5,000</strong>
                  <span className="tier-per">/mo</span>
                </div>
                <p className="tier-pitch">An audience that knows you, trusts you and converts. Content working as an organic pipeline, not just views.</p>
              </div>
              <ul className="tier-features">
                <li>16&ndash;20 short-form videos a month</li>
                <li>2&ndash;4 long-form YouTube videos a month</li>
                <li>Full social media management</li>
                <li>Ongoing personal brand strategy</li>
                <li>LinkedIn ghostwriting, 8&ndash;12 posts</li>
                <li>Content repurposing engine</li>
                <li>Ad creative, 2&ndash;4 pieces</li>
                <li>Weekly strategy call, async-first</li>
              </ul>
              <div className="tier-actions">
                <a
                  className="conversion-button tier-cta"
                  href="/booking"
                  data-insight="growth-engine-call" onClick={() => track("growth-engine-call", "booking")}
                >
                  <span>Book a call</span>
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                </a>
              </div>
            </article>

            {/* Premium */}
            <article className="tier-card" aria-label="Category Leader plan">
              <div className="tier-card-header">
                <span className="tier-badge">Premium</span>
                <h3>Category Leader</h3>
                <div className="tier-price">
                  <strong>$10,000</strong>
                  <span className="tier-per">/mo</span>
                </div>
                <p className="tier-pitch">You become the definitive authority in your category. Inbound client flow, and the brand does the selling before you get on a call.</p>
              </div>
              <ul className="tier-features">
                <li>Everything in Growth Engine</li>
                <li>Full Meta ad campaign management</li>
                <li>VSL scripting, editing and strategy</li>
                <li>Community building system</li>
                <li>AI SEO, so you get cited by ChatGPT and Perplexity</li>
                <li>Newsletter strategy and execution</li>
                <li>Monthly strategic inflection call</li>
                <li>5% rev-share on attributable revenue</li>
              </ul>
              <div className="tier-actions">
                <a
                  className="conversion-button tier-cta"
                  href="/booking"
                  data-insight="category-leader-call" onClick={() => track("category-leader-call", "booking")}
                >
                  <span>Book a call</span>
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                </a>
              </div>
            </article>
          </div>

          {/* Standalone, one-time project rather than a retainer. */}
          <div className="tier-addon offer-reveal">
            <div className="tier-addon-head">
              <p className="tier-addon-label">Standalone add-on</p>
              <h3>VSL Build</h3>
              <div className="tier-addon-price"><strong>$3,500</strong><span>one-time project</span></div>
            </div>
            <ul className="tier-addon-items">
              <li>Full VSL strategy, hook through story, offer and CTA</li>
              <li>Script writing built for conversion</li>
              <li>Video editing with motion graphics</li>
              <li>Split-test version with two hooks</li>
              <li>Landing page copy brief</li>
            </ul>
            <a
              className="tier-addon-cta"
              href="/booking"
              data-insight="vsl-build-call" onClick={() => track("vsl-build-call", "booking")}
            >
              <span>Book a call</span>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            </a>
          </div>
        </div>
      </div>

    </section>
  );
}
