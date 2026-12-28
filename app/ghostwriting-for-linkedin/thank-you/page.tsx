import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VideoPlaceholder } from "@/components/ghostwriting-for-linkedin/media";
import { GhostwritingBookingConfirmation } from "@/components/ghostwriting-for-linkedin/booking-confirmation";
import { APPLICATION_PATH, LANDING_PATH, CTA_LABEL, CONTACT_EMAIL } from "@/lib/ghostwriting-for-linkedin/config";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your Cinemora Call Is Booked", alternates: { canonical: `${LANDING_PATH}/thank-you` }, robots: { index: false, follow: false } };
export default function ThankYouPage() {
  return <><SiteHeader applicationHref={APPLICATION_PATH} applicationLabel={CTA_LABEL} landingHref={LANDING_PATH} /><main id="main-content" className="pd-main pd-thank-you pd-dark"><div className="pd-container"><span className="pd-thank-you-mark" aria-hidden="true">✓</span><h1>You’re booked. Here’s what happens next.</h1><ol><li>Check your email for the calendar invite.</li><li>Reply with links to 2 or 3 posts or talks you’re proud of, so we hear your voice before the call.</li></ol><VideoPlaceholder src="/assets/ghostwriting-for-linkedin/case-study.mp4" label="How we grew our LinkedIn audience" /><a className="pd-text-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></div></main><SiteFooter applicationHref={APPLICATION_PATH} applicationLabel={CTA_LABEL} /><GhostwritingBookingConfirmation /></>;
}
