import { Sections, Copy, Questions } from "@/components/managed";
import { ServiceSchema } from "@/components/service-schema";
import type { Metadata } from "next";
import { ScrollReelRow } from "@/components/podcast-distribution/scroll-reel-row";
import { ReelCard } from "@/components/podcast-distribution/reel-card";
import { founderReels } from "@/lib/podcast-distribution/reels";
import Image from "next/image";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { OfferCrosslink } from "@/components/offer-crosslink";
import { JournalLinks } from "@/components/journal-links";
import { ScrollCounter } from "@/components/scroll-counter";
import { VideoPlaceholder, hasPodcastMedia } from "@/components/podcast-distribution/media";
import { SocialLinks } from "@/components/podcast-distribution/social-links";
import { PageBehavior } from "@/components/podcast-distribution/page-behavior";
import { PodcastTracking } from "@/components/podcast-distribution/tracking";
import { APPLICATION_PATH, CAPACITY_MONTH, SPOTS_LEFT, subheadline, proofPeople, socialProfiles } from "@/lib/podcast-distribution/config";

const title = "Podcast Marketing & Clip Editing Services | Cinemora Studios";
const description = "Turn interviews into 40 captioned podcast clips a month for LinkedIn, Instagram, TikTok and YouTube Shorts. Try 5 free reels from one episode within 24 hours.";
const path = "/podcast-distribution";
const image = "/assets/podcast-distribution/social-card.png";
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: path },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 } },
  openGraph: { title, description, url: path, type: "website", siteName: "Cinemora Studios", images: [{ url: image, width: 1200, height: 630, alt: "Podcast marketing and short-form video editing" }] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

function CTA({ className = "" }: { className?: string }) {
  return <a className={`pd-button ${className}`} href={APPLICATION_PATH}><Copy page="podcast" field="button">Get my 5 free reels</Copy> <span aria-hidden="true">↗</span></a>;
}
function SectionEnd() { return <div className="pd-section-action"><CTA /></div>; }
function ResultNumber({ value }: { value: string }) {
  // Keep the existing visual counter; expose a stable number to screen readers.
  return <span className="pd-result-number"><span aria-hidden="true"><ScrollCounter value={value} /></span><span className="pd-sr">{value}</span></span>;
}

const comparison = [
  ["Picks moments by keywords", "A senior producer picks for the hook"],
  ["Generic captions", "Captions styled to your brand"],
  ["You chase the deadline", "24-hour delivery, guaranteed in writing"],
  ["You figure out what to post", "A posting plan comes with every batch"],
  ["You pay and hope", "5 free reels before you pay anything"],
];
const valueStack = [
  ["40 finished reels", "Five to ten posts a week from every episode you already recorded", "$3,200"],
  ["A hook rewrite on every clip", "The first second stops strangers, not just fans", "$600"],
  ["Captions styled to your brand", "Clips work with the sound off, where most people watch", "$400"],
  ["Platform versions for Reels, TikTok, Shorts and LinkedIn", "One episode shows up everywhere, sized right", "$400"],
  ["A posting plan with titles and post captions", "You copy, paste and post. No thinking", "$300"],
  ["Monthly performance review", "We cut more of what works and stop what doesn’t", "$300"],
  ["24-hour delivery", "Clips go out while the episode is still fresh", "Included"],
];
import { faq } from "@/lib/podcast-distribution/faq";
export default function PodcastDistributionPage() {
  const testimonials = [{ slug: "alycia-chapman", name: "Alycia Chapman" }, { slug: "imran-younis", name: "Imran Younis" }]
    .filter(({ slug }) => hasPodcastMedia("/assets/podcast-distribution/testimonials/" + slug + ".mp4"));
  return <>
    <ServiceSchema name="Podcast marketing and short-form video editing" description={description} path={path} price={2000} faq={faq} />
    <div className="pd-topbar"><Copy page="podcast" field="announcement">We take 5 new podcast clients a month.</Copy>{SPOTS_LEFT !== null && <> {CAPACITY_MONTH} has {SPOTS_LEFT} {SPOTS_LEFT === 1 ? "spot" : "spots"} left.</>}</div>
    <SiteHeader applicationHref={APPLICATION_PATH} />
    <main id="main-content" className="pd-main">
      <section className="pd-hero pd-dark" id="pd-hero" aria-labelledby="pd-title">
        <div className="pd-container pd-hero-inner">
          <p className="pd-eyebrow"><span className="pd-status-dot" aria-hidden="true" /><Copy page="podcast" field="part_title_1">PODCAST MARKETING FOR FOUNDERS, COACHES AND CEOs</Copy></p>
          <h1 id="pd-title"><span><Copy page="podcast" field="heading1">Your podcast already has</Copy> <em><Copy page="podcast" field="heading2">40 viral clips</Copy></em> <Copy page="podcast" field="heading3">in it.</Copy></span> <Copy page="podcast" field="heading4">We cut them, caption them and hand them</Copy> <strong><Copy page="podcast" field="heading5">back in</Copy> <span className="pd-no-wrap"><Copy page="podcast" field="heading6">24 hours.</Copy></span></strong></h1>
          <p className="pd-hero-copy"><Copy page="podcast" field="intro">{subheadline}</Copy></p>
          <div className="pd-hero-media"><VideoPlaceholder src="/assets/podcast-distribution/vsl.mp4" label="Watch: 1 episode becomes 40 clips (2 min)" priority /></div>
          <CTA />
          <p className="pd-risk"><Copy page="podcast" field="part_title_2">Two minutes to apply. Choose a call time next. No card required.</Copy></p>
        </div>
      </section>
      <Sections page="podcast" zone="intro"/>

      <section className="pd-proof pd-light" aria-label="Client results">
        <div className="pd-container">
          <div className="pd-proof-numbers pd-reveal">
            <div><strong><ResultNumber value="17,300" /></strong><p><Copy page="podcast" field="part_proof_1">followers for a podcast company</Copy></p></div>
            <div><strong><ResultNumber value="40" /></strong><p><Copy page="podcast" field="part_proof_2">hook-first reels from one episode, every month</Copy></p></div>
            <div><strong><ResultNumber value="24" /></strong><p><Copy page="podcast" field="part_proof_3">hours from your episode to finished clips</Copy></p></div>
          </div>
          <div className="pd-trusted">
            <p><Copy page="podcast" field="part_proof_4">Clients and creators featured in our work</Copy></p>
            <ul className="pd-client-portraits" aria-label="Clients and people featured in Cinemora reels">
              {proofPeople.map(client => {
                const profile = socialProfiles[client.name];
                const platform = profile.instagram ? "Instagram" : "LinkedIn";
                return <li key={client.slug}>
                  <a href={profile.instagram ?? profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${client.name} on ${platform} (opens in a new tab)`} title={`${client.name} · ${platform}`}>
                    <Image src={`/assets/podcast-distribution/avatars/${client.slug}.webp?v=2`} alt={client.name} width={384} height={384} sizes="(max-width: 640px) 44px, 56px" unoptimized />
                  </a>
                </li>;
              })}
            </ul>
          </div>
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-light pd-founders" aria-labelledby="pd-founders-title">
        <div className="pd-container">
          <div className="pd-section-heading pd-reveal"><h2 id="pd-founders-title"><Copy page="podcast" field="part_founders_1">The founders and operators</Copy> <em><Copy page="podcast" field="part_founders_2">in our reels</Copy></em></h2><p><Copy page="podcast" field="part_founders_3">See how we turn one idea from a longer conversation into a short video that stands on its own.</Copy></p></div>
          <div className="pd-founder-grid">
            {founderReels.map(founder => <ReelCard key={founder.slug} {...founder} />)}
          </div>
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-dark pd-problem" aria-labelledby="pd-problem-title">
        <div className="pd-container pd-split pd-reveal">
          <h2 id="pd-problem-title"><Copy page="podcast" field="part_problem_1">You spend</Copy> <em>3 hours</em> <Copy page="podcast" field="part_problem_2">on an episode. Then it dies in a podcast app.</Copy></h2>
          <div className="pd-prose"><p><Copy page="podcast" field="part_problem_3">Most podcasts get listened to by the people who already know you. The people who don’t know you yet are scrolling Reels, Shorts and TikTok, and that’s where your episode never shows up.</Copy></p><p><Copy page="podcast" field="part_problem_4">So you try clips. An AI tool spits out 20 random cuts with bad captions. Or a freelancer sends 4 clips a week later, after three reminders. Either way, you are now the editor, the project manager and the one chasing deadlines.</Copy></p><p className="pd-prose-strong"><Copy page="podcast" field="part_problem_5">You didn’t start a podcast to manage video editors. You started it to get clients.</Copy></p><CTA /></div>
        </div>
      </section>

      <section className="pd-section pd-sage" aria-labelledby="pd-engine-title">
        <div className="pd-container">
          <div className="pd-section-heading pd-reveal"><h2 id="pd-engine-title">The <em>24-Hour</em> <Copy page="podcast" field="part_engine_1">Clip Engine</Copy></h2><p><Copy page="podcast" field="part_engine_2">Our podcast repurposing team finds the moment a listener would send to a friend. We open with that moment, add enough context to make it clear, then cut a version for each channel.</Copy></p></div>
          <div className="pd-grid-three pd-mechanism">
            <article className="pd-card pd-reveal"><span className="pd-step-number" aria-hidden="true">01</span><h3><Copy page="podcast" field="part_engine_3">Hook first.</Copy></h3><p><Copy page="podcast" field="part_engine_4">A senior producer watches the whole episode and picks the moments that work for someone who has never heard of you. No AI picking.</Copy></p></article>
            <article className="pd-card pd-reveal"><span className="pd-step-number" aria-hidden="true">02</span><h3><Copy page="podcast" field="part_engine_5">Built to be watched with the sound off.</Copy></h3><p><Copy page="podcast" field="part_engine_6">Bold captions, tight cuts, a hook in the first second, and a reason to follow at the end.</Copy></p></article>
            <article className="pd-card pd-reveal"><span className="pd-step-number" aria-hidden="true">03</span><h3><Copy page="podcast" field="part_engine_7">Back in 24 hours.</Copy></h3><p><Copy page="podcast" field="part_engine_8">Your first reels land the day after you send the episode. The rest of the month’s 40 follow on a posting schedule.</Copy></p></article>
          </div>
          <div className="pd-table-wrap pd-reveal"><table className="pd-comparison"><caption className="pd-sr">AI clip tools and freelancers compared with Cinemora</caption><thead><tr><th scope="col">AI clip tools and freelancers</th><th scope="col">Cinemora</th></tr></thead><tbody>{comparison.map(([before, after]) => <tr key={before}><td><span aria-hidden="true" className="pd-cross">−</span>{before}</td><td><span aria-hidden="true" className="pd-check">✓</span>{after}</td></tr>)}</tbody></table></div>
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-cream" aria-labelledby="pd-stories-title" id="case-studies">
        <div className="pd-container">
          <div className="pd-section-heading pd-reveal"><h2 id="pd-stories-title"><Copy page="podcast" field="part_stories_1">Founders who stopped</Copy> <em><Copy page="podcast" field="part_stories_2">posting into the void</Copy></em></h2></div>
          <div className="pd-case-grid">
            <article className="pd-case-card pd-reveal"><div className="pd-case-footage"><ReelCard slug="tim-advice" name="Tim Frey" title="Founder of Success School" client /></div><div className="pd-case-body"><h3><Copy page="podcast" field="part_stories_3">Tim Frey</Copy></h3><p className="pd-handle"><Copy page="podcast" field="part_stories_4">@timxfrey</Copy></p><SocialLinks name="Tim Frey" /><p className="pd-case-metric"><Copy page="podcast" field="part_stories_5">40 videos delivered in 2 weeks.</Copy></p><p><Copy page="podcast" field="part_stories_6">Tim’s Instagram grew from</Copy> <strong><Copy page="podcast" field="part_stories_7">5,000 to 15,400 followers</Copy></strong><Copy page="podcast" field="part_stories_8">. The campaign also used those videos in Meta ads.</Copy></p></div></article>
            <article className="pd-case-card pd-reveal"><div className="pd-case-footage"><ReelCard slug="tim-coach-reaction" name="Steph Gorton" title="Business coach and entrepreneur" client /></div><div className="pd-case-body"><h3><Copy page="podcast" field="part_stories_9">Steph Gorton</Copy></h3><p className="pd-handle"><Copy page="podcast" field="part_stories_10">@stephgorton__</Copy></p><SocialLinks name="Steph Gorton" /><p><Copy page="podcast" field="part_stories_11">Steph Gorton helps entrepreneurs grow their businesses through Success School. We edited this reel to share her perspective on business growth.</Copy></p></div></article>
            <article className="pd-case-card pd-reveal"><div className="pd-case-footage"><ReelCard slug="seth-sternberg" name="Seth Sternberg" title="Co-founder and CEO of Honor" /></div><div className="pd-case-body"><h3><Copy page="podcast" field="part_stories_12">Seth Sternberg</Copy></h3><p className="pd-case-metric"><Copy page="podcast" field="part_stories_13">Co-founder and CEO of Honor.</Copy></p><SocialLinks name="Seth Sternberg" /><p><Copy page="podcast" field="part_stories_14">We produced this short-form reel featuring Seth Sternberg, turning a long-form interview into a focused, captioned video.</Copy></p></div></article>
            <article className="pd-case-card pd-reveal"><div className="pd-case-footage"><ReelCard slug="alycia-chapman" name="Alycia Chapman" title="Founder of a podcast strategy and production company" client /></div><div className="pd-case-body"><h3><Copy page="podcast" field="part_stories_15">Alycia Chapman</Copy></h3><p className="pd-handle"><Copy page="podcast" field="part_stories_16">@alyciachapman_</Copy></p><SocialLinks name="Alycia Chapman" /><p className="pd-case-metric"><Copy page="podcast" field="part_stories_17">9 months of content for her podcast strategy and production company.</Copy></p><p><Copy page="podcast" field="part_stories_18">Alycia’s Instagram reached</Copy> <strong><Copy page="podcast" field="part_stories_19">17,300 followers</Copy></strong>.</p><blockquote>“Cinemora became an extension of my podcast studio.”</blockquote></div></article>
            <article className="pd-case-card pd-reveal"><div className="pd-case-footage"><ReelCard slug="imran-younis" name="Imran Younis" title="Co-founder of Zendor Properties, Dubai" client /></div><div className="pd-case-body"><h3><Copy page="podcast" field="part_stories_20">Imran Younis</Copy></h3><p className="pd-handle"><Copy page="podcast" field="part_stories_21">@imranyounis</Copy></p><SocialLinks name="Imran Younis" /><p className="pd-case-metric"><Copy page="podcast" field="part_stories_22">A 29-second reel for LinkedIn and Instagram.</Copy></p><p><Copy page="podcast" field="part_stories_23">We turned Imran’s long-form interview into a captioned reel about investing beyond the UK. The closing animation shows how an investor could split a property portfolio between the UK and Dubai.</Copy></p></div></article>
            <article className="pd-case-card pd-reveal"><div className="pd-case-footage"><ReelCard slug="sean-klitzner" name="Sean Klitzner" title="Co-creator of Beast Games" client /></div><div className="pd-case-body"><h3><Copy page="podcast" field="part_stories_24">Sean Klitzner</Copy></h3><SocialLinks name="Sean Klitzner" /><p className="pd-case-metric"><Copy page="podcast" field="part_stories_25">A one-minute reel featuring the co-creator of Beast Games.</Copy></p><p><Copy page="podcast" field="part_stories_26">We edited Sean’s interview into a vertical clip that viewers can watch without seeing the full episode.</Copy></p></div></article>
          </div>
          {testimonials.length > 0 && <div className="pd-grid-three pd-testimonial-grid">
            {testimonials.map(client => <article className="pd-testimonial pd-reveal" key={client.slug}><VideoPlaceholder src={`/assets/podcast-distribution/testimonials/${client.slug}.mp4`} label={client.name} portrait /><div><h3>{client.name}</h3><SocialLinks name={client.name} /></div></article>)}
          </div>}
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-dark" aria-labelledby="pd-value-title">
        <div className="pd-container pd-receipt-container">
          <div className="pd-section-heading pd-reveal"><h2 id="pd-value-title"><Copy page="podcast" field="part_value_1">Everything you get for</Copy> <em><Copy page="podcast" field="part_value_2">$2,000 a month</Copy></em></h2></div>
          <div className="pd-receipt pd-reveal"><table><caption className="pd-sr">Monthly deliverables and their individual values</caption><thead><tr><th scope="col">What you get</th><th scope="col">What it does for you</th><th scope="col">Value</th></tr></thead><tbody>{valueStack.map(([item, benefit, value]) => <tr key={item}><th scope="row">{item}</th><td>{benefit}</td><td>{value}</td></tr>)}</tbody><tfoot><tr><th scope="row" colSpan={2}>Total value</th><td><s>$5,200</s></td></tr><tr className="pd-receipt-price"><th scope="row" colSpan={2}>Your price</th><td>$2,000 <small>a month</small></td></tr></tfoot></table></div>
          <SectionEnd />
        </div>
      </section>

      <section className="pd-section pd-sage pd-price-section" aria-labelledby="pd-price-title"><div className="pd-container pd-reveal"><h2 id="pd-price-title"><span>$2,000</span> <Copy page="podcast" field="part_price_1">a month.</Copy></h2><p><Copy page="podcast" field="part_price_2">Month to month. Start with 5 free reels and only pay if you want the rest.</Copy></p><ScrollReelRow>{["imran-younis", "seth-sternberg", "felix-rieseberg", "bryan-leach", "adam-neumann"].map(slug => { const reel = founderReels.find(item => item.slug === slug); return <ReelCard key={slug} slug={slug} name={reel?.name ?? "Imran Younis"} title={reel?.title ?? "Co-founder of Zendor, Dubai"} compact />; })}</ScrollReelRow><SectionEnd /></div></section>

      <section className="pd-section pd-cream" aria-labelledby="pd-promises-title"><div className="pd-container">
        <div className="pd-section-heading pd-reveal"><h2 id="pd-promises-title"><Copy page="podcast" field="part_promises_1">Two promises,</Copy> <em><Copy page="podcast" field="part_promises_2">in writing</Copy></em></h2></div>
        <div className="pd-grid-two pd-promises">
          <article className="pd-card pd-reveal"><span className="pd-promise-symbol" aria-hidden="true">24<span>h</span></span><h3><Copy page="podcast" field="part_promises_3">The 24-Hour Promise.</Copy></h3><p><Copy page="podcast" field="part_promises_4">Your first reels land within 24 hours of every episode you send. If we’re ever late, you get 5 extra reels free, and we keep doing it every time we miss.</Copy></p></article>
          <article className="pd-card pd-reveal"><span className="pd-promise-symbol" aria-hidden="true">5<span>free</span></span><h3><Copy page="podcast" field="part_promises_5">The Free First Episode.</Copy></h3><p><Copy page="podcast" field="part_promises_6">Send us one episode. We send back 5 finished reels. If you don’t like them, you owe nothing and you keep the reels.</Copy></p></article>
        </div><SectionEnd />
      </div></section>

      <section className="pd-section pd-dark" aria-labelledby="pd-process-title"><div className="pd-container"><h2 id="pd-process-title" className="pd-sr"><Copy page="podcast" field="part_process_1">How it works</Copy></h2><div className="pd-grid-three pd-process">
        <article className="pd-reveal"><span aria-hidden="true">01</span><h3><Copy page="podcast" field="part_process_2">Apply (2 minutes).</Copy></h3><p><Copy page="podcast" field="part_process_3">Tell us about your show and book a 30-minute call with Iqrar.</Copy></p></article>
        <article className="pd-reveal"><span aria-hidden="true">02</span><h3><Copy page="podcast" field="part_process_4">Send one episode (5 minutes).</Copy></h3><p><Copy page="podcast" field="part_process_5">A Dropbox or Google Drive link is enough.</Copy></p></article>
        <article className="pd-reveal"><span aria-hidden="true">03</span><h3><Copy page="podcast" field="part_process_6">Get 5 reels in 24 hours (0 minutes).</Copy></h3><p><Copy page="podcast" field="part_process_7">Post them. If you like what happens, we start your 40 a month.</Copy></p></article>
      </div><SectionEnd /></div></section>

      <section className="pd-section pd-light" aria-label="Who this is for"><div className="pd-container"><div className="pd-grid-two pd-fit">
        <article className="pd-card pd-reveal"><span className="pd-fit-symbol" aria-hidden="true">↗</span><h2><Copy page="podcast" field="part_section_1">This is for you if:</Copy></h2><p><Copy page="podcast" field="part_section_2">you host a podcast or do regular interviews, you record at least 2 episodes a month, you sell a coaching, consulting or service offer, and you want clips that bring in clients, not just likes.</Copy></p></article>
        <article className="pd-card pd-fit-other pd-reveal"><span className="pd-fit-symbol" aria-hidden="true">−</span><h2><Copy page="podcast" field="part_section_3">This is not for you if:</Copy></h2><p><Copy page="podcast" field="part_section_4">you don’t have a podcast yet, you want one clip edited once, or you need the cheapest editor you can find.</Copy></p></article>
      </div><SectionEnd /></div></section>

      <Sections page="podcast" zone="faq"/>
      <section id="faq" className="pd-section pd-cream pd-faq" aria-labelledby="pd-faq-title"><div className="pd-container pd-reveal"><h2 id="pd-faq-title">Podcast editing <em>FAQs</em></h2><Questions page="podcast" items={faq} /><p className="pd-related-service">Want to share your ideas in writing? Explore <a href="/ghostwriting-for-linkedin">LinkedIn ghostwriting for founders</a>.</p><SectionEnd /></div></section>

      <section className="pd-section pd-dark pd-final" aria-labelledby="pd-final-title"><div className="pd-container pd-reveal"><h2 id="pd-final-title"><Copy page="podcast" field="part_final_1">Your next episode is already recorded.</Copy> <em><Copy page="podcast" field="part_final_2">Let’s make it work.</Copy></em></h2><CTA /><p><Copy page="podcast" field="part_final_3">P.S. We only take 5 new podcast clients a month, because every show gets its own senior producer. If this month is full, you go on the list for next month.</Copy></p></div></section>
    <Sections page="podcast" zone="end"/>
    </main>
    {/* Outside main: a cross-promotion, and every section inside main keeps
        exactly one apply CTA. */}
    <JournalLinks topic="podcast" />
    <OfferCrosslink from="podcast-distribution" />
    <SiteFooter applicationHref={APPLICATION_PATH} />
    <PageBehavior /><PodcastTracking view />
  </>;
}
