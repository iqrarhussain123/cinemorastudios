import { Sections, Copy } from "@/components/managed";
import { HeroSection } from "@/components/hero-section";
import { FaqSection } from "@/components/faq-section";
import { ProofLedger } from "@/components/proof-ledger";
import { LazyVideo } from "@/components/lazy-video";
import { videoUrl } from "@/lib/media";
import { LoadableImage } from "@/components/loadable-image";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TestimonialsSection } from "@/components/testimonials-section";
import { ProjectShowcase, WorkCarousel } from "@/components/work-showcase";
import { OfferSection } from "@/components/offer-section";
import { OfferPaths } from "@/components/offer-paths";
import { OfferPrompt } from "@/components/offer-prompt";
import { offers } from "@/lib/offers";
import { bookingConfig } from "@/lib/booking/config";

const homeSchema = { "@context": "https://schema.org", "@graph": [
    {
      "@type": "Service",
      "@id": "https://www.cinemorastudios.agency/#services",
      name: "Brand Growth, Content, Web Development and AI Systems",
      provider: { "@id": "https://www.cinemorastudios.agency/#business" },
      areaServed: "Worldwide",
      serviceType: [
        "Personal Branding",
        "Content Strategy",
        "Video Production",
        "Web Development",
        "AI Automation",
      ],
      // The two productised offers, so each landing page is discoverable from
      // the home page's structured data as well as its links.
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Productised offers",
        itemListElement: offers.map((offer) => ({
          "@type": "Offer",
          url: `https://www.cinemorastudios.agency${offer.href}`,
          priceCurrency: "USD",
          price: offer.schema.price,
          itemOffered: {
            "@type": "Service",
            name: offer.schema.name,
            description: offer.schema.description,
            url: `https://www.cinemorastudios.agency${offer.href}`,
            provider: { "@id": "https://www.cinemorastudios.agency/#business" },
          },
        })),
      },
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.cinemorastudios.agency/#faqs",
      mainEntity: [
        {
          "@type": "Question",
          name: "Who will actually be working on our project?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Cinemora leads strategy and creative direction directly, with selected specialists supporting production, design, and delivery when the project scope needs it.",
          },
        },
        {
          "@type": "Question",
          name: "How do you communicate and manage work?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We use clear milestones, regular check-ins, and one shared communication channel so decisions, feedback, and progress stay visible.",
          },
        },
        {
          "@type": "Question",
          name: "What do you need to start working together?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "A clear goal, access to relevant brand materials, and an initial discovery conversation are enough to shape the first plan.",
          },
        },
        {
          "@type": "Question",
          name: "What happens after launch?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We can support refinement, optimization, and ongoing creative work after the first launch or campaign goes live.",
          },
        },
        {
          "@type": "Question",
          name: "Can you handle branding, design and development?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Engagements can cover strategy, branding, design, content, and implementation as one connected process.",
          },
        },
        {
          "@type": "Question",
          name: "What is the project investment?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Investment depends on scope, timeline, and support level. We provide a clear proposal before work begins.",
          },
        },
      ],
    },
  ] };

export default function Home() {
  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema).replace(/</g, "\\u003c") }} />
      <SiteHeader />

      <div className="hero-overlap-stack">
        <div className="hero-scroll-stage">
          <HeroSection />
        </div>

        <section className="video-section" id="work">
          <div className="video-heading-band">
            <div className="video-heading-inner">
              <h2><Copy page="home" field="part_work_1">See how attention becomes demand.</Copy></h2>
            </div>
          </div>
          <div className="section-inner">
            <div className="vsl-video-frame">
              <LazyVideo
                className="vsl-video"
                autoPlay
                loop
                muteOnExit
                muted
                playsInline
                preload="metadata"
                src={videoUrl("vsl/vsl-video.mp4")}
                toggleMuteOnClick
              />
            </div>
          </div>
        </section>
      </div>

      <Sections page="home" zone="intro"/>
      <OfferPaths />

      <div className="selected-work-stack-scope">
        <ProofLedger />
        <WorkCarousel />
      </div>
      <TestimonialsSection />
      <ProjectShowcase />
      <OfferSection />

      <section className="conversion-cta" aria-labelledby="conversion-title">
        <div className="section-inner conversion-cta-inner">
          <p className="eyebrow"><Copy page="home" field="part_conversion_1">Ready for the next stage?</Copy></p>
          <h2 id="conversion-title">
            Views don&rsquo;t pay bills.
            <span> Community does.</span>
          </h2>
          <div className="conversion-cta-action">
            <p><Copy page="home" field="part_conversion_2">We build the positioning, content, and systems that turn passive reach into community, and community into demand.</Copy></p>
            <a className="conversion-button" href="/booking">
              <span>Book a growth strategy call</span>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      <Sections page="home" zone="faq"/>
      <FaqSection />

      <section className="about-section" id="contact">
        <div className="section-inner about-inner">
          <div className="about-copy">
            <p className="about-eyebrow"><Copy page="home" field="part_contact_1">Founder-Led Growth Studio</Copy></p>
            <h2>
              The <em>mind</em> <Copy page="home" field="part_contact_2">behind Cinemora.</Copy>
            </h2>
            <p className="about-lead">
              <Copy page="home" field="part_contact_3">Iqrar designs growth systems for founders, expert-led businesses,
              and real estate brands, connecting positioning, content, digital
              products, and AI operations so visibility becomes qualified
              pipeline.</Copy>
            </p>
            <p>
              <Copy page="home" field="part_contact_4">Every engagement connects strategy to execution. The result is a
              brand that looks credible, communicates clearly, and has the
              infrastructure to turn attention into measurable commercial
              outcomes.</Copy>
            </p>

            <div className="about-pillars" aria-label="Cinemora approach">
              <span>Positioning</span>
              <span>Content Systems</span>
              <span>AI Operations</span>
            </div>

            <a className="about-book-button" href="/booking">
              <span>Book a strategy call</span>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </a>
          </div>

          <div className="about-image-placeholder">
            <div className="about-image-frame">
              <LoadableImage
                alt="Iqrar Hussain, founder of Cinemora Studios"
                className="about-image"
                fill
                sizes="(max-width: 760px) 100vw, 44rem"
                src="/logo.jpg"
              />
            </div>
            <div className="about-image-caption">
              <div>
                <span>Founder &amp; Creative Director</span>
                <strong><Copy page="home" field="part_contact_5">Iqrar Hussain</Copy></strong>
              </div>
              <a
                className="about-linkedin-link"
                aria-label="View Iqrar Hussain on LinkedIn"
                href="https://www.linkedin.com/in/cinemorastudios"
                rel="noreferrer"
                target="_blank"
              >
                <span className="linkedin-mark" aria-hidden="true">in</span>
                <span>LinkedIn</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="team-section booking-widget-section" aria-labelledby="booking-widget-title">
        <div className="section-inner">
          <div className="team-heading">
            <p className="eyebrow"><Copy page="home" field="part_booking-widget_1">Book a Call</Copy></p>
            <h2 id="booking-widget-title"><Copy page="home" field="part_booking-widget_2">Find a time that works.</Copy></h2>
            <p>
              <Copy page="home" field="part_booking-widget_3">Pick a slot for a focused growth strategy call and we will map
              the clearest path from visibility to qualified demand.</Copy>
            </p>
          </div>

          <div className="homepage-booking-widget">
            <BookingWidget config={bookingConfig} />
          </div>
        </div>
      </section>

      <Sections page="home" zone="end"/>
      <OfferPrompt />
      <SiteFooter />
    </main>
  );
}





