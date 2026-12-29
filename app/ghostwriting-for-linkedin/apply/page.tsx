import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ApplicationForm } from "@/components/ghostwriting-for-linkedin/application-form";
import { APPLICATION_PATH, LANDING_PATH, CTA_LABEL } from "@/lib/ghostwriting-for-linkedin/config";
export const metadata: Metadata = { title: "Start Your Free 7-Day LinkedIn Ghostwriting Trial", description: "See if you qualify for 20 LinkedIn posts a month in your voice. Apply for the free 7-day trial.", alternates: { canonical: APPLICATION_PATH }, robots: { index: false, follow: false } };
export default function ApplyPage() {
  return <><SiteHeader applicationHref="#main-content" applicationLabel={CTA_LABEL} landingHref={LANDING_PATH} /><main id="main-content" className="pd-main pd-application-page"><div className="pd-container pd-application-layout"><aside><p className="pd-eyebrow">The 30-Minute Voice System</p><h2>30 minutes a week.<br /><em>20 LinkedIn posts a month.</em></h2><p>If it doesn’t sound like you, we rewrite it. No card to apply.</p><div className="pd-application-offer"><strong>$1,500</strong><p>a month for the first 5 founders.<br />Then $1,800. Month to month.</p></div></aside><ApplicationForm /></div></main><SiteFooter applicationHref={APPLICATION_PATH} applicationLabel={CTA_LABEL} /></>;
}
