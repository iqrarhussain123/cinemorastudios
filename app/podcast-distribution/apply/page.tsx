import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ApplicationForm } from "@/components/podcast-distribution/application-form";
import { APPLICATION_PATH } from "@/lib/podcast-distribution/config";

export const metadata: Metadata = {
  title: "Apply for 5 Free Podcast Reels",
  description: "Tell us about your podcast. Apply for 5 free reels from one episode, back in 24 hours.",
  alternates: { canonical: APPLICATION_PATH },
  robots: { index: false, follow: false },
};

export default function ApplyPage() {
  return <><SiteHeader applicationHref="#main-content" /><main id="main-content" className="pd-main pd-application-page"><div className="pd-container pd-application-layout"><aside><p className="pd-eyebrow">The 24-Hour Clip Engine</p><h2>One episode.<br /><em>5 free reels.</em></h2><p>Tell us about your show, then book a 30-minute call. No card required.</p><div className="pd-application-offer"><strong>40</strong><p>hook-first reels a month<br />$2,000 a month. Month to month.</p></div></aside><ApplicationForm /></div></main><SiteFooter applicationHref={APPLICATION_PATH} /></>;
}
