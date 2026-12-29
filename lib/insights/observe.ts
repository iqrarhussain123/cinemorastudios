import { record, flush, startVisit, rememberCTA } from "./client";
import { slug, type Kind } from "./schema";

const controls = "a[href],button,summary,[role=button],input[type=submit],input[type=checkbox],select";
function area(el: Element) {
  const parent = el.closest("[data-section],section,header,footer,.pd-mobile-cta,.pd-application-card,.booking-page");
  return parent?.getAttribute("data-section") || parent?.id || parent?.getAttribute("aria-labelledby") || parent?.getAttribute("aria-label") || parent?.classList[0] || "page";
}
function mediaId(el: Element) {
  const reel = el.closest("[data-reel]")?.getAttribute("data-reel");
  const video = el instanceof HTMLVideoElement ? el : el.parentElement?.querySelector("video");
  return reel || el.getAttribute("data-video") || video?.dataset.video || video?.getAttribute("aria-label") || video?.currentSrc.split("?")[0].split("/").pop() || "video";
}
function label(el: Element) {
  const named = el.getAttribute("data-insight");
  if (named) return named;
  const reel = el.closest("[data-reel]")?.getAttribute("data-reel");
  if (el.matches(".pd-reel-trigger,.pd-reel-play")) return "play-" + reel;
  if (el.matches(".video-mute-toggle")) return "sound-" + mediaId(el);
  if (el instanceof HTMLSelectElement || el instanceof HTMLInputElement) return el.name || (el.type==="checkbox"?"newsletter":el.type);
  if (el.matches("summary")) return "faq-" + (Array.from(document.querySelectorAll("summary")).indexOf(el)+1);
  if (el.closest(".booking-page,.booking-widget-section")) {
    if (el.matches("a[href^='https://meet.google.com']")) return "join-meet";
    if (el.closest("form")) return "booking-back";
    if (el.closest(".themed-scroll")) return "booking-option";
    return el.getAttribute("aria-label") || "calendar-control";
  }
  if (el.matches("a[href^='mailto:']")) return "email";
  if (el.matches("a[href^='tel:']")) return "phone";
  if (el.closest("form") && el.matches("button[type=submit]")) return "continue";
  const text = el.getAttribute("aria-label") || el.querySelector("[data-label]")?.getAttribute("data-label") || el.textContent;
  return slug(text) || el.classList[0] || el.tagName;
}

export function observeSite(page:string) {
  startVisit(page);
  record("view");
  const controller = new AbortController();
  const options = {capture:true,signal:controller.signal};
  const seen = new WeakSet<Element>();
  const visibility = new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if (entry.intersectionRatio<0.5 || seen.has(entry.target) || entry.target.closest("[inert],[aria-hidden=true],[data-private]")) continue;
      seen.add(entry.target);
      record("visible",label(entry.target),area(entry.target));
      visibility.unobserve(entry.target);
    }
  },{threshold:0.5});
  const watch = (el:Element) => {
    if (el.matches(controls) && !seen.has(el) && !el.closest("[data-private]")) visibility.observe(el);
  };
  document.querySelectorAll(controls).forEach(watch);
  const observer = new MutationObserver(changes=>{
    for(const change of changes) for(const node of change.addedNodes) {
      if (node instanceof Element) {watch(node);node.querySelectorAll(controls).forEach(watch);}
    }
  });
  observer.observe(document.body,{childList:true,subtree:true});
  const playback = new WeakMap<HTMLVideoElement,Set<Kind>>();
  function videoEvent(video: HTMLVideoElement,kind:Kind) {
    const sent = playback.get(video) ?? new Set<Kind>();
    if (sent.has(kind)) return;
    sent.add(kind); playback.set(video,sent);
    record(kind,mediaId(video),area(video));
  }
  document.addEventListener("click",e=>{
    if (!(e.target instanceof Element) || e.target.closest("[data-private]")) return;
    const el = e.target.closest(controls);
    if (el instanceof HTMLAnchorElement && el.origin === location.origin && (el.pathname.endsWith("/apply") || el.pathname === "/booking")) rememberCTA(area(el), label(el));
    if (el) record("click",label(el),area(el));
    if (el?.matches("a[href]")) flush();
    if (el?.matches(".pd-reel-trigger,.pd-reel-play,.pd-play,.video-mute-toggle") || e.target instanceof HTMLVideoElement) {
      if(e.target instanceof HTMLVideoElement && e.target.dataset.preview && !el) return;
      const node = el || e.target;
      record("video_click",mediaId(node),area(node));
      const video = node instanceof HTMLVideoElement ? node : node.parentElement?.querySelector("video");
      if (video && !video.controls && !video.paused && !video.dataset.preview) videoEvent(video,"video_start");
    }
  },options);
  function media(event:Event) {
    const v=event.target;
    if (!(v instanceof HTMLVideoElement) || v.dataset.preview || v.closest("[data-private]")) return;
    if (event.type==="volumechange" && !v.muted && v.volume>0) {
      record("unmute",mediaId(v),area(v));
      if (!v.paused) videoEvent(v,"video_start");
    }
    if (event.type==="playing" && (v.controls || v.hasAttribute("data-video"))) videoEvent(v,"video_start");
    if (!playback.get(v)?.has("video_start")) return;
    if (event.type==="ended") videoEvent(v,"video_end");
    if (event.type==="timeupdate" && v.duration>0 && !v.seeking) {
      let watched=0;
      for(let i=0;i<v.played.length;i++) watched+=v.played.end(i)-v.played.start(i);
      for (const n of [25,50,75] as const) if (watched/v.duration>=n/100) videoEvent(v,("video_"+n) as "video_25"|"video_50"|"video_75");
      if(v.loop && watched/v.duration>=0.98) videoEvent(v,"video_end");
    }
  }
  for (const name of ["playing","volumechange","ended","timeupdate"]) document.addEventListener(name,media,options);
  let depth=0,seconds=0;
  window.addEventListener("scroll",()=>{
    const pct=(scrollY+innerHeight)/document.documentElement.scrollHeight*100;
    for(const n of [25,50,75,95]) if (pct>=n && n>depth) {record("scroll",String(n));depth=n;}
  },{signal:controller.signal,passive:true});
  const clock=window.setInterval(()=>{
    if (!document.hidden && [15,30,60,120].includes(++seconds)) record("engaged",String(seconds));
  },1000);
  document.addEventListener("visibilitychange",()=>{if (document.hidden) flush();},options);
  window.addEventListener("pagehide",flush,options);
  return ()=>{ controller.abort();observer.disconnect();visibility.disconnect();clearInterval(clock);flush(); };
}
