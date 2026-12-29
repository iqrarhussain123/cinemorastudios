import { Sections, Copy, Questions } from "@/components/managed";
import { ServiceSchema } from "@/components/service-schema";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { OfferCrosslink } from "@/components/offer-crosslink";
import { JournalLinks } from "@/components/journal-links";
import { ScrollCounter } from "@/components/scroll-counter";
import { ReelCard } from "@/components/podcast-distribution/reel-card";
import { founderReels } from "@/lib/podcast-distribution/reels";
import { AnalyticsGallery } from "@/components/ghostwriting-for-linkedin/analytics-gallery";
import { VideoPlaceholder } from "@/components/ghostwriting-for-linkedin/media";
import { CTA, SectionEnd } from "@/components/ghostwriting-for-linkedin/ui";
import { PageBehavior } from "@/components/ghostwriting-for-linkedin/page-behavior";
import { GhostwritingTracking } from "@/components/ghostwriting-for-linkedin/tracking";
import { APPLICATION_PATH, LANDING_PATH, CTA_LABEL, SPOTS_LEFT, subheadline, comparison, valueStack, faq } from "@/lib/ghostwriting-for-linkedin/config";

// Media is checked per request, so adding a file replaces its poster automatically.
export const dynamic = "force-dynamic";
const title = "LinkedIn Ghostwriting for Founders | Cinemora Studios";
const description = "Build your personal brand with 20 LinkedIn posts a month, written in your voice from weekly founder interviews. Try Cinemora’s ghostwriting service free for 7 days.";
const path = "/ghostwriting-for-linkedin";
const image = "/assets/ghostwriting-for-linkedin/social-card.png";
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: path },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 } },
  openGraph: { title, description, url: path, type: "website", siteName: "Cinemora Studios", images: [{ url: image, width: 1200, height: 630, alt: "LinkedIn ghostwriting for founders" }] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

function Number({ value }: { value: string }) {
  const leading = value.split(",")[0];
  return <><span aria-hidden="true"><ScrollCounter value={leading} />{value.slice(leading.length)}</span><span className="pd-sr">{value}</span></>;
}

export default function GhostwritingPage() {
  return <>
    <ServiceSchema name="LinkedIn ghostwriting for founders" description={description} path={path} price={1800} faq={faq} />
    <div className="pd-topbar gw-topbar" data-gw-section="1"><Copy page="ghost" field="announcement">The first 5 founders lock in $1,500/month. Then it’s $1,800.</Copy>{SPOTS_LEFT !== null && <> {SPOTS_LEFT} of 5 spots left.</>}</div>
    <SiteHeader applicationHref={APPLICATION_PATH} applicationLabel={CTA_LABEL} landingHref={LANDING_PATH} />
    <main id="main-content" className="pd-main">
      <section className="gw-hero pd-dark" id="gw-hero" aria-labelledby="gw-title" data-gw-section="2">
        <div className="pd-container gw-hero-inner">
          <p className="pd-eyebrow"><span className="pd-status-dot" aria-hidden="true" /><Copy page="ghost" field="part_title_1">LINKEDIN GHOSTWRITING FOR FOUNDERS, COACHES AND CEOs</Copy></p>
          <h1 id="gw-title"><Copy page="ghost" field="heading1">30 minutes a week.</Copy> <em><Copy page="ghost" field="heading2">20 LinkedIn posts a month</Copy></em> <Copy page="ghost" field="heading3">in your voice. Written to book calls, not collect likes.</Copy></h1>
          <p className="gw-hero-copy"><Copy page="ghost" field="intro">{subheadline}</Copy></p>
          <div className="gw-hero-video"><VideoPlaceholder src="/assets/ghostwriting-for-linkedin/vsl.mp4" label="Watch: how 30 minutes becomes a month of posts (2 min)" /></div>
          <CTA />
          <p className="gw-risk"><Copy page="ghost" field="part_title_2">If it doesn’t sound like you, we rewrite it. No card to apply.</Copy></p>
        </div>
      </section>
      <Sections page="ghost" zone="intro"/>

      <section className="gw-proof-strip pd-light" aria-label="LinkedIn results" data-gw-section="3">
        <div className="pd-container">
          <div className="gw-proof-numbers">
            <div><strong><Number value="121,000" /><span>+</span></strong><p><Copy page="ghost" field="part_proof-strip_1">impressions in 12 months, up 64%</Copy></p></div>
            <div><strong><Number value="67,000" /></strong><p><Copy page="ghost" field="part_proof-strip_2">LinkedIn members reached</Copy></p></div>
            <div className="gw-audiences"><span>Top audiences:</span><strong>London,<br /><Copy page="ghost" field="part_proof-strip_3">New York,</Copy><br /><Copy page="ghost" field="part_proof-strip_4">San Francisco</Copy></strong></div>
          </div>
          <p className="gw-proof-caption"><Copy page="ghost" field="part_proof-strip_5">We built our own LinkedIn this way first. Now we do it for founders.</Copy></p>
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-cream" aria-labelledby="gw-problem-title" data-gw-section="4">
        <div className="pd-container gw-editorial gw-reveal"><h2 id="gw-problem-title"><Copy page="ghost" field="part_problem_1">Your buyers are on LinkedIn every day.</Copy> <em><Copy page="ghost" field="part_problem_2">You aren’t.</Copy></em></h2><div className="gw-prose"><p><Copy page="ghost" field="part_problem_3">You know you should post. You’ve got the stories, the opinions and the client wins. But every time you sit down to write, it’s 90 minutes for one post that 40 people see.</Copy></p><p><Copy page="ghost" field="part_problem_4">So you hire a ghostwriter. They send you posts that sound like a robot wrote them, and you spend more time fixing them than writing your own. Or you try AI, and it sounds like everyone else’s AI.</Copy></p><p><Copy page="ghost" field="part_problem_5">Meanwhile, a competitor with half your experience posts every day, and your buyers think they’re the expert.</Copy></p></div></div>
        <SectionEnd />
      </section>

      <section className="pd-section pd-dark" aria-labelledby="gw-system-title" data-gw-section="5">
        <div className="pd-container">
          <div className="pd-section-heading gw-reveal"><h2 id="gw-system-title"><Copy page="ghost" field="part_system_1">The 30-Minute</Copy> <em><Copy page="ghost" field="part_system_2">Voice System</Copy></em></h2><p><Copy page="ghost" field="part_system_3">Our LinkedIn post writing starts with a question you answered for a buyer this week. What made them hesitate? What changed their mind? Those details give us the story, the opening line and a reason for the next buyer to reply.</Copy></p></div>
          <div className="gw-system-cards">
            <article className="gw-reveal"><span aria-hidden="true">01</span><h3><Copy page="ghost" field="part_system_4">Talk for 30 minutes a week.</Copy></h3><p><Copy page="ghost" field="part_system_5">One call. We ask the questions that pull out your stories, opinions and client wins.</Copy></p></article>
            <article className="gw-reveal"><span aria-hidden="true">02</span><h3><Copy page="ghost" field="part_system_6">We write 5 posts a week.</Copy></h3><p><Copy page="ghost" field="part_system_7">In your voice, with your words and your opinions. Each one is built to start a conversation with a buyer.</Copy></p></article>
            <article className="gw-reveal"><span aria-hidden="true">03</span><h3><Copy page="ghost" field="part_system_8">You approve in 10 minutes.</Copy></h3><p><Copy page="ghost" field="part_system_9">Read, tweak if you want, approve. We post on schedule.</Copy></p></article>
          </div>
          <div className="pd-table-wrap gw-comparison gw-reveal"><table><caption className="pd-sr">Typical ghostwriter or AI compared with Cinemora</caption><thead><tr><th scope="col">Typical ghostwriter or AI</th><th scope="col">Cinemora</th></tr></thead><tbody>{comparison.map(([other, ours]) => <tr key={other}><td>{other}</td><td><span aria-hidden="true">✓</span>{ours}</td></tr>)}</tbody></table></div>
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-light gw-proof" id="linkedin-results" aria-labelledby="gw-proof-title" data-gw-section="6">
        <div className="pd-container">
          <div className="pd-section-heading gw-reveal"><h2 id="gw-proof-title"><Copy page="ghost" field="part_proof_1">We don’t just write about LinkedIn.</Copy> <em><Copy page="ghost" field="part_proof_2">We grew our own.</Copy></em></h2><p><Copy page="ghost" field="part_proof_3">We tested the system on our founder’s LinkedIn account first. In 12 months, his posts reached 67,023 people and earned 121,312 impressions, up 64% from the previous year. One post passed 80,000 impressions on its own. Across all posts, 82% of impressions came from outside his network.</Copy></p></div>
          <AnalyticsGallery />
          <div className="gw-reel-heading"><h3><Copy page="ghost" field="part_proof_4">Founders featured in our reels</Copy></h3></div>
          <div className="gw-founder-reels">
            {founderReels.filter(({ slug }) => ["adam-neumann", "sean-klitzner", "felix-rieseberg"].includes(slug)).map(founder => <ReelCard key={founder.slug} {...founder} />)}
          </div>
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-cream" aria-labelledby="gw-value-title" data-gw-section="7">
        <div className="pd-container gw-receipt-wrap">
          <div className="pd-section-heading gw-reveal"><h2 id="gw-value-title"><Copy page="ghost" field="part_value_1">Everything you get for</Copy> <em><Copy page="ghost" field="part_value_2">$1,500 a month</Copy></em></h2></div>
          <div className="gw-receipt gw-reveal"><table><caption className="pd-sr">Monthly ghostwriting deliverables and value</caption><thead><tr><th scope="col">What you get</th><th scope="col">What it does for you</th><th scope="col">Value</th></tr></thead><tbody>{valueStack.map(([item, benefit, value]) => <tr key={item}><th scope="row">{item}</th><td>{benefit}</td><td>{value}</td></tr>)}</tbody><tfoot><tr><th scope="row" colSpan={2}>Total value</th><td><s>$4,000</s></td></tr><tr className="gw-receipt-price"><th scope="row" colSpan={2}>Founding-client price</th><td><strong>$1,500</strong><span>a month</span></td></tr></tfoot></table></div>
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-dark gw-price-section" aria-label="Founding-client price" data-gw-section="8"><div className="pd-container gw-price"><p><strong>$1,500</strong> <Copy page="ghost" field="part_section_1">a month for the first 5 founders. Then $1,800. Month to month. Lock in the founding rate for as long as you stay.</Copy></p><SectionEnd /></div></section>

      <section className="pd-section pd-sage" aria-labelledby="gw-guarantee-title" data-gw-section="9"><div className="pd-container"><div className="pd-section-heading gw-reveal"><h2 id="gw-guarantee-title"><Copy page="ghost" field="part_guarantee_1">Two promises,</Copy> <em><Copy page="ghost" field="part_guarantee_2">in writing</Copy></em></h2></div><div className="gw-promises"><article className="gw-reveal"><span className="gw-promise-mark" aria-hidden="true">↺</span><h3><Copy page="ghost" field="part_guarantee_3">Sounds Like You, or We Rewrite It.</Copy></h3><p><Copy page="ghost" field="part_guarantee_4">In your first month, every post sounds like you. If one doesn’t, we rewrite it until it does, free.</Copy></p></article><article className="gw-reveal"><span className="gw-promise-mark" aria-hidden="true">2×</span><h3><Copy page="ghost" field="part_guarantee_5">The 90-Day Double.</Copy></h3><p><Copy page="ghost" field="part_guarantee_6">Post what we write at least 4 times a week for 90 days. If your monthly impressions haven’t at least doubled from where you started, we write your next month free.</Copy></p></article></div><SectionEnd /></div></section>

      <section className="pd-section pd-light" aria-label="How it works" data-gw-section="10"><div className="pd-container"><ol className="gw-steps"><li className="gw-reveal"><span aria-hidden="true">01</span><div><h2><Copy page="ghost" field="part_section_2">Apply (2 minutes).</Copy></h2><p><Copy page="ghost" field="part_section_3">Tell us who you sell to and choose a call time with Iqrar.</Copy></p></div></li><li className="gw-reveal"><span aria-hidden="true">02</span><div><h2><Copy page="ghost" field="part_section_4">Your first 30-minute call.</Copy></h2><p><Copy page="ghost" field="part_section_5">We learn your voice, your stories and your offer.</Copy></p></div></li><li className="gw-reveal"><span aria-hidden="true">03</span><div><h2><Copy page="ghost" field="part_section_6">7 days of posts, free.</Copy></h2><p><Copy page="ghost" field="part_section_7">We write your first week. If you like it, you keep going at the founding rate.</Copy></p></div></li></ol><SectionEnd /></div></section>

      <section className="pd-section pd-cream" aria-label="Is this for you?" data-gw-section="11"><div className="pd-container"><div className="gw-fit-grid"><article className="gw-reveal"><span aria-hidden="true">✓</span><h2><Copy page="ghost" field="part_section_8">This is for you if:</Copy></h2><p><Copy page="ghost" field="part_section_9">you’re a founder, coach, consultant or CEO, you sell a service or offer worth $2,000 or more, you have 500 or more LinkedIn followers, and you can give us 30 minutes a week.</Copy></p></article><article className="gw-reveal"><span aria-hidden="true">−</span><h2><Copy page="ghost" field="part_section_10">This is not for you if:</Copy></h2><p><Copy page="ghost" field="part_section_11">you want to go viral without selling anything, you won’t do a weekly call, or you want posts written by AI for $200 a month.</Copy></p></article></div><SectionEnd /></div></section>

      <Sections page="ghost" zone="faq"/>
      <section id="faq" className="pd-section pd-light" aria-labelledby="gw-faq-title" data-gw-section="12"><div className="pd-container gw-faq"><h2 id="gw-faq-title">LinkedIn ghostwriting <em>FAQs</em></h2><Questions page="ghost" items={faq} /><p className="pd-related-service">Already record a show? See how we <a href="/podcast-distribution">turn podcast episodes into social clips</a>.</p><SectionEnd /></div></section>

      <section className="pd-section pd-dark gw-final" aria-labelledby="gw-final-title" data-gw-section="13"><div className="pd-container"><h2 id="gw-final-title"><Copy page="ghost" field="part_final_1">Your buyers are scrolling LinkedIn right now.</Copy> <em><Copy page="ghost" field="part_final_2">Make sure they see you.</Copy></em></h2><SectionEnd /><p><Copy page="ghost" field="part_final_3">P.S. The $1,500 rate is only for the first 5 founders. When they’re gone, it’s $1,800, and the founding rate never comes back.</Copy></p></div></section>
    <Sections page="ghost" zone="end"/>
    </main>
    {/* Outside main: a cross-promotion, and every section inside main keeps
        exactly one apply CTA. */}
    <JournalLinks topic="ghostwriting" />
    <OfferCrosslink from="ghostwriting-for-linkedin" />
    <SiteFooter applicationHref={APPLICATION_PATH} applicationLabel={CTA_LABEL} />
    <PageBehavior /><GhostwritingTracking view />
  </>;
}
