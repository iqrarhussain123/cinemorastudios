import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VideoPlaceholder } from "@/components/podcast-distribution/media";
import { BookingConfirmation } from "@/components/podcast-distribution/booking-confirmation";
import { APPLICATION_PATH, PODCAST_EMAIL } from "@/lib/podcast-distribution/config";

export const metadata: Metadata = { title: "Your Cinemora Call Is Booked", alternates: { canonical: "/podcast-distribution/thank-you" }, robots: { index: false, follow: false } };

export default function ThankYouPage() {
  return <><SiteHeader applicationHref={APPLICATION_PATH} /><main id="main-content" className="pd-main pd-thank-you pd-dark"><div className="pd-container"><span className="pd-thank-you-mark" aria-hidden="true">✓</span><h1>You’re booked. Here’s what happens next.</h1><ol><li>Check your email for the calendar invite.</li><li>Reply to the email with a link to one episode, and your 5 free reels will be ready before our call.</li></ol><VideoPlaceholder src="/assets/podcast-distribution/case-study.mp4" label="How we turned a podcast into short reels" /><a className="pd-text-link" href={`mailto:${PODCAST_EMAIL}`}>{PODCAST_EMAIL}</a></div></main><SiteFooter applicationHref={APPLICATION_PATH} /><BookingConfirmation /></>;
}
