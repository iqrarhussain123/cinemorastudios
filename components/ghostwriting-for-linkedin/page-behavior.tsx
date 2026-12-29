"use client";
import { useEffect, useState } from "react";
import { CTA } from "./ui";

export function PageBehavior() {
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("gw-hero");
    const observer = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom < 0));
    if (hero) observer.observe(hero);
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("gw-visible"); revealObserver.unobserve(entry.target); } }), { threshold: 0.08 });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.querySelectorAll(".gw-reveal").forEach(node => { node.classList.add("gw-will-reveal"); revealObserver.observe(node); });
    return () => { observer.disconnect(); revealObserver.disconnect(); };
  }, []);
  return <div className={`pd-mobile-cta ${pastHero ? "pd-mobile-cta-visible" : ""}`} inert={!pastHero} aria-hidden={!pastHero}><CTA /></div>;
}
