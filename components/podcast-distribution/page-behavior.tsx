"use client";

import { useEffect, useState } from "react";
import { APPLICATION_PATH } from "@/lib/podcast-distribution/config";

export function PageBehavior() {
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("pd-hero");
    const observer = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom < 0));
    if (hero) observer.observe(hero);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveals = document.querySelectorAll(".pd-reveal");
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("pd-visible"); revealObserver.unobserve(entry.target); } }), { threshold: 0.08 });
    if (!reduce) reveals.forEach(el => { el.classList.add("pd-will-reveal"); revealObserver.observe(el); });
    return () => { observer.disconnect(); revealObserver.disconnect(); };
  }, []);
  return <div className={`pd-mobile-cta ${pastHero ? "pd-mobile-cta-visible" : ""}`} inert={!pastHero} aria-hidden={!pastHero}><a className="pd-button" href={APPLICATION_PATH}>Get my 5 free reels <span aria-hidden="true">↗</span></a></div>;
}
