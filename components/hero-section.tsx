"use client";

import { useContent, Copy } from "./managed";
import Image from "next/image";
import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import { RollingText } from "@/components/rolling-link";
import { imageUrl } from "@/lib/media";

const heroSlides = [
  imageUrl("hero/slides/iqrar-studios.png"),
  imageUrl("hero/slides/slide3.png"),
  imageUrl("hero/slides/slide4.png"),
  imageUrl("hero/slides/slide5.png"),
  imageUrl("hero/slides/slide7.png"),
  imageUrl("hero/slides/slide8.png"),
];

const showcaseBrands = [
  {
    name: "Nasdaq",
    logo: "/images/logos/nasdaq.png",
    url: "https://www.nasdaq.com/",
  },
  {
    name: "Ray White",
    logo: "/images/logos/ray-white-new.png",
    url: "https://www.raywhite.com/",
  },
  {
    name: "S Five Real Estate",
    logo: "/images/logos/S FIVE REAL ESTATE.png",
  },
  {
    name: "Success School",
    logo: "/images/logos/Success School.png",
    url: "https://www.successschool.io/home",
  },
  {
    name: "Zendor Properties",
    logo: "/images/logos/zendorproperties_logo.png",
    url: "https://www.zendorproperties.ae/",
  },
  {
    name: "ThriveWorks360",
    url: "https://thriveworks360.com/home",
  },
];

export function HeroSection() {
  const data = useContent("home");
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;

    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frameId = 0;

    const updateParallax = () => {
      frameId = 0;
      const bounds = hero.getBoundingClientRect();

      if (bounds.bottom < 0 || bounds.top > window.innerHeight) {
        return;
      }

      const shift = Math.max(-35, Math.min(95, -bounds.top * 0.13));
      hero.style.setProperty("--hero-shift", `${shift}px`);
    };

    const queueParallaxUpdate = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", queueParallaxUpdate, { passive: true });
    window.addEventListener("resize", queueParallaxUpdate);

    return () => {
      window.removeEventListener("scroll", queueParallaxUpdate);
      window.removeEventListener("resize", queueParallaxUpdate);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  const carouselBrands = [...showcaseBrands, ...showcaseBrands];

  return (
    <section
      className="hero hero-reference"
      id="top"
      aria-labelledby="hero-title"
      ref={heroRef}
    >
      <div
        className="hero-slideshow"
        aria-hidden="true"
        style={{ "--hero-slide-duration": `${heroSlides.length * 4}s` } as CSSProperties}
      >
        {heroSlides.map((slide, index) => (
          <Image
            className="hero-slide"
            src={slide}
            alt={`Cinemora Studios creative production showcase ${index + 1}`}
            fill
            sizes="100vw"
            style={{ "--slide-index": index } as CSSProperties}
            priority={index === 0}
            loading={index === 0 ? "eager" : "lazy"}
            key={slide}
          />
        ))}
      </div>

      <div className="hero-reference-layout">
        <div className="hero-reference-title">
          <div className="hero-proof" aria-label="Cinemora delivery model">
            <span className="hero-proof-avatars" aria-hidden="true">
              <span><Image src="/images/clients/Tim Frey.png" alt="Tim Frey, Cinemora Studios client" width={36} height={36} /></span>
              <span><Image src="/images/clients/Jan De Weerd.jpg" alt="Jan De Weerd, Cinemora Studios client" width={36} height={36} /></span>
              <span><Image src="/images/clients/Alycia.jpg" alt="Alycia Chapman, Cinemora Studios client" width={36} height={36} /></span>
              <span><Image src="/images/clients/Skylar-Alexis.jpg" alt="Skyler Alexis, Cinemora Studios client" width={36} height={36} /></span>
            </span>
            <span className="hero-proof-stars"><Copy page="home" field="badge">Founder-led</Copy></span>
            <strong><Copy page="home" field="promise">Global delivery</Copy></strong>
            <small><Copy page="home" field="tagline">strategy through execution</Copy></small>
          </div>

          <h1 className="hero-statement" id="hero-title">
            <span><Copy page="home" field="heading1">VISIBILITY</Copy></span>
            <span><Copy page="home" field="heading2">THAT SELLS.</Copy></span>
          </h1>

          <div className="hero-project-actions">
            <a className="hero-project-link hero-project-link-primary rolling-trigger" href="/booking" aria-label={data.primary || "Start Your Brand"}>
              <RollingText label={data.primary || "Start Your Brand"} />
            </a>
            <a className="hero-project-link hero-project-link-secondary rolling-trigger" href="#case-studies" aria-label={data.secondary || "See selected work"}>
              <RollingText label={data.secondary || "See the Work"} />
            </a>
          </div>
        </div>

        <div className="hero-reference-copy">
          <p>
            <span className="hero-copy-line"><Copy page="home" field="intro1">Brand, content, web, and AI systems</Copy></span>
            <span className="hero-copy-line"><Copy page="home" field="intro2">built to turn attention into demand.</Copy></span>
          </p>
          <div className="brand-showcase" aria-label="Brands showcase">
            <div className="brand-carousel">
              <div className="brand-track">
                {carouselBrands.map((brand, index) => (
                  <a
                    className="showcase-brand"
                    aria-hidden={index >= showcaseBrands.length}
                    aria-label={`Visit ${brand.name}`}
                    href={brand.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={index >= showcaseBrands.length ? -1 : 0}
                    key={`${brand.name}-${index}`}
                  >
                    {brand.logo ? (
                      <Image src={brand.logo} alt={`${brand.name} brand logo`} width={300} height={300} />
                    ) : (
                      <strong>{brand.name}</strong>
                    )}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
