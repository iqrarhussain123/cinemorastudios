"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { testimonials as builtIn, type Testimonial } from "@/lib/testimonials";
import { useContent } from "./managed";
const resultPattern = /(\$?\d[\d,]*(?:\.\d+)?(?:K)?(?:%|\+)?)/gi;
const resultTokenPattern = /^\$?\d[\d,]*(?:\.\d+)?(?:K)?(?:%|\+)?$/i;

function emphasizeResults(quote: string) {
  return quote.split(resultPattern).map((part, index) =>
    resultTokenPattern.test(part) ? (
      <strong className="testimonial-result" key={`${part}-${index}`}>
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

export function TestimonialsSection() {
  const testimonials = useContent("home").testimonials as Testimonial[] | undefined ?? builtIn;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [isPaused, testimonials.length]);

  const testimonial = testimonials[activeIndex % testimonials.length];
  return (
    <section data-field="testimonials" className="testimonials-section" aria-labelledby="testimonials-title">
      <div className="section-inner testimonials-inner">
        <div className="testimonials-heading">
          <p className="eyebrow">Client Feedback</p>
          <h2 id="testimonials-title">What Clients Say</h2>
        </div>

        <div
          className="testimonial-card"
          aria-live="polite"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
        >
          <div className="testimonial-slides">
                <article className="testimonial-slide testimonial-slide-active" key={testimonial.name}>
                  <div>
                    <div className="testimonial-copy">
                      <span className="quote-mark" aria-hidden="true">
                        &ldquo;
                      </span>
                      <blockquote>{emphasizeResults(testimonial.quote)}</blockquote>
                    </div>

                    <div className="testimonial-controls" aria-label="Testimonial progress">
                      <div className="testimonial-position" aria-label={`Testimonial ${activeIndex + 1} of ${testimonials.length}`}>
                        <strong>{String(activeIndex + 1).padStart(2, "0")}</strong>
                        <span aria-hidden="true" />
                        <small>{String(testimonials.length).padStart(2, "0")}</small>
                      </div>
                    </div>
                  </div>

                  <div className="testimonial-person-card">
                    <div className={`testimonial-image-placeholder${testimonial.brandText ? " testimonial-image-placeholder-brand" : ""}${testimonial.imageVariant === "wordmark" ? " testimonial-image-placeholder-wordmark" : ""}`}>
                      {testimonial.imageSrc ? (
                        <Image
                          className={`testimonial-client-image${testimonial.imageVariant === "logo" ? " testimonial-client-logo" : ""}${testimonial.imageVariant === "logoLight" ? " testimonial-client-logo-light" : ""}${testimonial.imageVariant === "brandFill" ? " testimonial-client-brand-fill" : ""}`}
                          src={testimonial.imageSrc}
                          alt={testimonial.imageAlt ?? testimonial.name}
                          fill
                          sizes="(max-width: 760px) 58vw, 420px"
                        />
                      ) : testimonial.brandText ? (
                        <strong className={`testimonial-brand-text${testimonial.imageVariant === "wordmark" ? " testimonial-brand-wordmark" : ""}`}>
                          {testimonial.brandText.split("\n").map((line) => (
                            <span key={line}>{line}</span>
                          ))}
                        </strong>
                      ) : (
                        <span>Client Image</span>
                      )}
                    </div>
                    <div className="testimonial-author">
                      <strong>{testimonial.name}</strong>
                      <span>{testimonial.role}</span>
                      <small>{testimonial.description}</small>
                      {(testimonial.websiteUrl || testimonial.linkedInUrl) && (
                        <div className="testimonial-links" aria-label={`${testimonial.name} links`}>
                          {testimonial.websiteUrl && <a href={testimonial.websiteUrl} target="_blank" rel="noopener noreferrer">Website</a>}
                          {testimonial.linkedInUrl && <a href={testimonial.linkedInUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
          </div>
        </div>
      </div>
    </section>
  );
}
