"use client";

import {usePathname} from "next/navigation";
import Script from "next/script";
import { useEffect, useSyncExternalStore } from "react";
import { consent, onChoice } from "@/lib/insights/client";

type TrackingEvent = "ViewContent" | "Lead" | "CompleteRegistration" | "Schedule";
type Tracker = ((...args: unknown[]) => void) & { queue?: unknown[][]; loaded?: boolean; version?: string; callMethod?: (...args: unknown[]) => void };
declare global {
  interface Window {
    fbq?: Tracker;
    _fbq?: Tracker;
    lintrk?: Tracker;
    _linkedin_partner_id?: string;
    _linkedin_data_partner_ids?: string[];
    dataLayer?: Record<string, unknown>[];
  }
}

const pixel = process.env.NEXT_PUBLIC_GHOSTWRITING_META_PIXEL_ID ?? "";
const partner = process.env.NEXT_PUBLIC_GHOSTWRITING_LINKEDIN_PARTNER_ID ?? "";
const conversions: Record<TrackingEvent, string | undefined> = {
  ViewContent: process.env.NEXT_PUBLIC_GHOSTWRITING_LINKEDIN_VIEW_CONTENT_ID,
  Lead: process.env.NEXT_PUBLIC_GHOSTWRITING_LINKEDIN_LEAD_ID,
  CompleteRegistration: process.env.NEXT_PUBLIC_GHOSTWRITING_LINKEDIN_QUALIFIED_ID,
  Schedule: process.env.NEXT_PUBLIC_GHOSTWRITING_LINKEDIN_SCHEDULE_ID,
};

function prepareTrackers() {
  if (/^\d+$/.test(pixel) && !window.fbq) {
    const fbq: Tracker = function (...args) { if (fbq.callMethod) fbq.callMethod(...args); else fbq.queue?.push(args); };
    fbq.queue = []; fbq.loaded = true; fbq.version = "2.0";
    window.fbq = window._fbq = fbq;
    fbq("init", pixel);
  }
  if (/^\d+$/.test(partner) && !window.lintrk) {
    const lintrk: Tracker = (...args) => { lintrk.queue?.push(args); };
    lintrk.queue = []; window.lintrk = lintrk;
    window._linkedin_partner_id = partner;
    window._linkedin_data_partner_ids = [...(window._linkedin_data_partner_ids ?? []), partner];
  }
}

export function trackGhostwriting(event: TrackingEvent) {
  if (!consent()) return;
  prepareTrackers();
  // No personal data is sent to analytics. Also works as a tag-manager hook.
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, offer: "ghostwriting" });
  window.fbq?.("track", event, { content_name: "LinkedIn ghostwriting", content_category: "ghostwriting" });
  if (conversions[event] && /^\d+$/.test(conversions[event]!)) window.lintrk?.("track", { conversion_id: Number(conversions[event]) });
}

export function GhostwritingTracking({ view = false }: { view?: boolean }) {
  const path = usePathname();
  const enabled = useSyncExternalStore(onChoice, consent, () => false) && !path.endsWith("/apply");
  useEffect(() => {
    if (!enabled) return;
    prepareTrackers();
    if (view) trackGhostwriting("ViewContent");
  }, [view, enabled]);
  if (!enabled) return null;
  return <>
    {/^\d+$/.test(pixel) && <Script id="gw-meta" src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />}
    {/^\d+$/.test(partner) && <Script id="gw-linkedin" src="https://snap.licdn.com/li.lms-analytics/insight.min.js" strategy="afterInteractive" />}
  </>;
}
