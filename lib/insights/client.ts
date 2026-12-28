import { measuredPage, slug, parseTraffic, type Traffic, type Metric, type Kind } from "./schema";

import { platform, utmSource, type Platform } from "../booking/source";

const preference = "cinemora-measurement-v2";
const sourceKey = "cinemora-source";
const visitKey = "cinemora-visit";
let cta = "";
const ctaKey = "cinemora-last-cta";
const day = 86400000;
let choice: boolean | null = null;
let traffic: Traffic | null = null;
let batch: Metric[] = [];
let timer: number | undefined;
const privacySignal = () => typeof navigator !== "undefined" && Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl);
export function consent() {
  if (typeof window === "undefined") return null;
  if (privacySignal()) return false;
  if (choice !== null) return choice;
  try {
    const stored = JSON.parse(localStorage.getItem(preference) ?? "null");
    if (stored?.until > Date.now() && typeof stored.allow === "boolean") return stored.allow as boolean;
  } catch { /* Storage may be disabled. */ }
  return null;
}
export function choose(allow: boolean) {
  choice = allow && !privacySignal();
  try {
    localStorage.setItem(preference, JSON.stringify({allow:choice, until:Date.now()+180*day}));
  } catch { /* Keep the choice for this page. */ }
  if (!choice) {
    clearTraffic();
    void syncBookingSource(null, false);
  }
  window.dispatchEvent(new Event("measurement-change"));
}
export function clearTraffic() {
  batch = [];
  traffic = null;
  updateBookingSource(null);
  cta = "";
  try { sessionStorage.removeItem(ctaKey); sessionStorage.removeItem(visitKey); localStorage.removeItem(sourceKey); } catch {}
}
export function onChoice(fn: () => void) {
  function sync(e: StorageEvent) {
    if (e.key !== preference && e.key !== null) return;
    choice = null;
    if (!consent()) clearTraffic();
    fn();
  }
  window.addEventListener("measurement-change", fn);
  window.addEventListener("storage", sync);
  return () => { window.removeEventListener("measurement-change", fn); window.removeEventListener("storage", sync); };
}
function referral() {
  if (!document.referrer) return "";
  try {
    const host = new URL(document.referrer).hostname;
    if (host === location.hostname || /(^|\.)cinemorastudios\.agency$/.test(host)) return "";
    for (const domain of ["instagram","facebook","linkedin","youtube","tiktok","pinterest","reddit","bing","twitter","x","threads","google"]) {
      if (host.endsWith("."+domain+".com") || host === domain+".com" || (domain==="google" && /(^|\.)google\.[a-z.]+$/.test(host))) return domain;
    }
    return ({"t.co":"x","lnkd.in":"linkedin","youtu.be":"youtube","l.instagram.com":"instagram"} as Record<string,string>)[host] || "referral";
  } catch { return ""; }
}
export function startVisit(page:string) {
  if (!consent() || !measuredPage(page)) return;
  const now = Date.now();
  let prior = null, first = null;
  try {
    prior = JSON.parse(sessionStorage.getItem(visitKey) ?? "null");
    first = JSON.parse(localStorage.getItem(sourceKey) ?? "null");
  } catch {}
  const params = new URLSearchParams(location.search);
  const tagged = utmSource(params);
  const referrer = referral();
  const source = tagged || referrer || "direct";
  const campaign = slug(params.get("utm_campaign"));
  const content = slug(params.get("utm_content"));
  const medium = slug(params.get("utm_medium")) || (source==="direct" ? "" : "referral");
  const previous = prior?.until > now && parseTraffic(prior.data);
  const sameVisit = previous && (source === "direct" || (source===previous.source && campaign===previous.campaign && content===previous.content && medium===previous.medium));
  const firstSource = first?.until > now && slug(first.source);
  traffic = sameVisit ? previous : { first:firstSource || source, source,medium,campaign,content,entry:page,visitor:firstSource?"returning":"new" };
  try {
    if (!firstSource) localStorage.setItem(sourceKey, JSON.stringify({source,until:now+30*day}));
    sessionStorage.setItem(visitKey, JSON.stringify({data:traffic,until:now+1800000}));
  } catch {}
  cta = "";
  try {
    if (sameVisit) cta = slug(sessionStorage.getItem(ctaKey));
    else sessionStorage.removeItem(ctaKey);
  } catch {}
  if (!sameVisit) record("visit");
  void syncBookingSource(platform(tagged) ?? platform(referrer) ?? platform(traffic.source), true);
}
// The form can already be open when a visitor grants or withdraws consent.
let detected: Platform | null = null;
let revision = 0;
const sourceListeners = new Set<() => void>();
export function onBookingSource(listener: () => void) {
  sourceListeners.add(listener);
  return () => { sourceListeners.delete(listener); };
}
export function bookingSource() { return consent() ? detected : null; }
function updateBookingSource(next: Platform | null) {
  detected = next;
  sourceListeners.forEach(listener => listener());
}

async function syncBookingSource(source: Platform | null, allow: boolean) {
  const current = ++revision;
  if (allow) updateBookingSource(detected ?? source);
  try {
    const response = await fetch("/api/booking-source", {
      method: "POST", headers: {"Content-Type":"application/json"},
      credentials: "same-origin", keepalive: true,
      body: JSON.stringify({allow,source}),
    });
    if (!response.ok) return;
    const result = await response.json();
    if (current === revision && consent()) updateBookingSource(platform(result.source));
  } catch { /* The booking form remains usable if the request fails. */ }
}

export function rememberCTA(section: string, action: string) {
  if (!traffic || !consent()) return;
  cta = slug((location.pathname.slice(1) || "home") + "-" + section + "-" + action);
  try {sessionStorage.setItem(ctaKey,cta)} catch {}
}
export function bookingContext(){return {page:location.pathname,cta, device:innerWidth<641?"mobile":innerWidth<1024?"tablet":"desktop"}}
export function bookingTraffic() { return consent() ? traffic : null; }
export function crmAttribution() {
  const t = bookingTraffic();
  return t ? {utm:{utm_source:t.source,utm_medium:t.medium,utm_campaign:t.campaign,utm_content:t.content},referrer:t.first,landingPage:t.entry} : undefined;
}
export function flush() {
  window.clearTimeout(timer);
  timer = undefined;
  if (!batch.length || !consent()) { batch=[]; return; }
  const body = JSON.stringify(batch.splice(0));
  void fetch("/api/insights",{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",keepalive:true,headers:{"Content-Type":"application/json"},body}).catch(()=>{});
}
export function record(kind:Kind,item="",section="") {
  if (!traffic || !consent() || !measuredPage(location.pathname)) return;
  batch.push({...traffic,cta,page:location.pathname,kind,device:innerWidth<641?"mobile":innerWidth<1024?"tablet":"desktop",section:slug(section),item:slug(item)});
  if (batch.length>=20 || kind==="booking" || kind==="application") flush();
  else timer ??= window.setTimeout(flush,1500);
}
