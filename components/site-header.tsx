"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { RollingText } from "@/components/rolling-link";
import { imageUrl } from "@/lib/media";
import { promoDeadline, PROMO } from "@/lib/offers";

// Everything but "Book a Call" lives in the side panel; the two productised
// offers sit near the top so they carry a site-wide link into each page.
const navigation = [
  { href: "#top", label: "Home" },
  { href: "/podcast-distribution", label: "Podcast Reels" },
  { href: "/ghostwriting-for-linkedin", label: "LinkedIn Posts" },
  { href: "#case-studies", label: "Case Studies" },
  { href: "/journal", label: "Journal" },
  { href: "#services", label: "Services" },
  { href: "/booking", label: "Book a Call" },
];

export function SiteHeader({ applicationHref, applicationLabel = "Get my 5 free reels", landingHref = "/podcast-distribution" }: { applicationHref?: string; applicationLabel?: string; landingHref?: string } = {}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId = 0;
    const updateHeader = () => {
      frameId = 0;
      setIsPastHero(window.scrollY > window.innerHeight * 0.82);
    };
    const queueUpdate = () => {
      if (!frameId) frameId = window.requestAnimationFrame(updateHeader);
    };

    updateHeader();
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    return () => {
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", queueUpdate);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target as Node;
      // The panel now sits outside the header, so both count as "inside".
      if (headerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }

      setIsMenuOpen(false);
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    // The panel covers the viewport height; let it own the scroll while open.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  // Doubles as the panel's status strip, so the promotion is visible from
  // every page without a second place to edit.
  const deadline = promoDeadline();
  const menuStatus = deadline ? `${PROMO.label} — until ${deadline}` : null;

  if (applicationHref) {
    return (
      <header className="site-header pd-header">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <div className="site-header-inner">
          <a className="brand" href={landingHref} aria-label="Cinemora Studios">
            <Image className="brand-mark" src="/apple-touch-icon.png" alt="" width={36} height={36} priority />
            <span className="brand-copy"><strong>Cinemora Studios</strong><small>We Turn Attention into Clients</small></span>
          </a>
          <a className="pd-button pd-button-small" href={applicationHref}>{applicationLabel} <span aria-hidden="true">↗</span></a>
        </div>
      </header>
    );
  }

  return (
    <>
    <header className={`site-header ${isPastHero ? "is-past-hero" : ""}`} ref={headerRef}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-header-inner">
        <a className="brand" href="#top" aria-label="Cinemora Studios home">
          <Image
            className="brand-mark"
            src={imageUrl("branding/cinemora-logo.png")}
            alt="Cinemora Studios"
            width={300}
            height={300}
            priority
          />
          <span className="brand-copy">
            <strong>Cinemora Studios</strong>
            <small>We Turn Attention into Clients</small>
          </span>
        </a>

        <a className="header-contact-link rolling-trigger" href="/booking" aria-label="Book a strategy call">
          <RollingText label="Book a Call" />
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          <svg className="menu-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
          <span>Menu</span>
        </button>

      </div>
    </header>

      {/* Outside <header>: the header is transformed for its hide-on-scroll,
          and a transformed ancestor makes position:fixed resolve against it
          rather than the viewport, which collapsed the panel.
          A div with the navigation role, not a <nav>, because the header's own
          `nav` rules carry entrance animations meant for the old inline bar.
          `inert` keeps the closed panel out of the tab order. */}
      <div
        className={`mobile-menu ${isMenuOpen ? "is-open" : ""}`}
        id="mobile-menu"
        ref={panelRef}
        role="navigation"
        aria-label="Main navigation"
        inert={!isMenuOpen}
      >
          <div className="menu-panel-top">
            <span className="menu-panel-mark">Cinemora Studios</span>
            <button className="menu-close" type="button" onClick={() => setIsMenuOpen(false)}>
              <span aria-hidden="true">—</span> Close
            </button>
          </div>

          {menuStatus && (
            <p className="menu-status">
              <span className="menu-status-bars" aria-hidden="true" />
              {menuStatus}
            </p>
          )}

          <ol className="menu-list">
            {navigation.map((item, index) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setIsMenuOpen(false)}>
                  <span className="menu-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <span className="menu-label">{item.label}</span>
                </a>
              </li>
            ))}
          </ol>

        <div className="menu-foot">
          <a href="mailto:iqrar@cinemorastudios.agency">iqrar@cinemorastudios.agency</a>
          <small>We Turn Attention into Clients</small>
        </div>
      </div>
    </>
  );
}
