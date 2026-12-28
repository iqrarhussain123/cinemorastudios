import Image from "next/image";
import { RollingText } from "@/components/rolling-link";

import { questions } from "@/lib/home-faq";
import { Questions } from "./managed";
export function FaqSection() {
  return (
    <section className="faq-section" aria-labelledby="faq-title">
      <div className="section-inner faq-inner">
        <div className="faq-media-column">
          <div className="faq-image-placeholder">
            <Image
              alt="Cinemora logo"
              className="faq-brand-mark"
              height={180}
              src="/apple-touch-icon.png"
              width={180}
            />
          </div>
          <a className="rolling-trigger" href="/booking" aria-label="Book a call with Cinemora">
            <RollingText label="Book a call with Cinemora" />
          </a>
        </div>

        <div className="faq-content">
          <p className="eyebrow">FAQs</p>
          <h2 id="faq-title">
            <span>What you need to know</span>
            <span>before working with us.</span>
          </h2>

          <Questions page="home" items={questions.map(q=>[q.question,q.answer])} />
        </div>
      </div>
    </section>
  );
}
