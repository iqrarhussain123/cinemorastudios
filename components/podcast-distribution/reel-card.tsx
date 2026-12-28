"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useContent } from "../managed";
import { SocialLinks } from "./social-links";

// One shared pool across founder, client and offer sections. Only three preview
// sources may be attached; a full-screen player suspends the entire pool.
const visible = new Set<HTMLVideoElement>();
let suspended = false;
function reconcile() {
  let count = 0;
  for (const video of visible) {
    if (!suspended && count++ < 3) {
      if (!video.getAttribute("src")) video.src = video.dataset.preview!;
      void video.play().catch(() => {});
    } else release(video);
  }
}
function release(video: HTMLVideoElement) { video.pause(); if (video.getAttribute("src")) { video.removeAttribute("src"); video.load(); } }

export function ReelCard({ slug, name, title, client = false, compact = false }: { slug: string; name: string; title: string; client?: boolean; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [showProfiles, setShowProfiles] = useState(false);
  const preview = useRef<HTMLVideoElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const fullPlayer = useRef<HTMLVideoElement>(null);
  const openReel = (event: MouseEvent<HTMLButtonElement>) => { trigger.current = event.currentTarget; setOpen(true); };
  const base = `/assets/shared/reels/${slug}`;
  const profileName = name;
  const overrides = useContent("reels");
  const replacement=overrides[slug];
  useEffect(() => {
    const node = preview.current;
    if (!node) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !node.poster) node.poster = node.dataset.poster!;
      if (entry.isIntersecting && !motion.matches) visible.add(node);
      else { visible.delete(node); release(node); }
      reconcile();
    }, { threshold: 0.25 });
    const update = () => { if (motion.matches) { visible.delete(node); release(node); reconcile(); } else { observer.unobserve(node); observer.observe(node); } };
    const profileObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShowProfiles(true); profileObserver.disconnect(); }
    }, { rootMargin: "200px" });
    // Observe outside content-visibility's skipped descendants so anchor jumps
    // and keyboard navigation still mount the profiles for the visible section.
    profileObserver.observe(node.closest(".pd-section") ?? node.closest(".pd-reel-card")!);
    observer.observe(node); motion.addEventListener("change", update);
    return () => { observer.disconnect(); profileObserver.disconnect(); motion.removeEventListener("change", update); visible.delete(node); release(node); reconcile(); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const modal = dialog.current;
    const opener = trigger.current;
    const player = fullPlayer.current;
    suspended = true; reconcile(); modal?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { player?.pause(); player?.removeAttribute("src"); player?.load(); modal?.close(); suspended = false; reconcile(); document.body.style.overflow = previous; opener?.focus(); };
  }, [open]);
  return <article data-reel={slug} className={`pd-reel-card ${compact ? "pd-reel-compact" : ""}`}>
    <button className="pd-reel-trigger" type="button" onClick={openReel} aria-label={`Play ${name}: ${title}`}>
      <video ref={preview} data-preview={replacement || `${base}-preview.mp4`} data-poster={`${base}-poster.webp`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
    </button>
    <div className="pd-reel-caption">
      {!compact && !client && <small>Reel we produced featuring</small>}
      <div className="pd-reel-name-row"><h3>{name}</h3><button className="pd-reel-play" type="button" onClick={openReel} aria-label={`Play reel featuring ${name}`}><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m8 5 11 7-11 7z" /></svg></button></div>
      {!compact && title && <p>{title}</p>}
      <div className="pd-reel-profiles">{showProfiles && <SocialLinks name={profileName} />}</div>
    </div>
    {open && <dialog ref={dialog} className="pd-reel-dialog" aria-label={`${name} reel`} onCancel={event => { event.preventDefault(); setOpen(false); }} onClick={event => { if (event.target === event.currentTarget) setOpen(false); }}>
      <div className="pd-reel-dialog-shell">
        <div className="pd-reel-stage"><video data-video={slug} ref={fullPlayer} src={replacement || `${base}.mp4`} poster={`${base}-poster.webp`} controls autoPlay playsInline preload="none" aria-label={`${name}: ${title}`} /></div>
        <div className="pd-reel-dialog-info">
          <div className="pd-reel-dialog-top"><span>Cinemora Studios</span><button className="pd-reel-close" type="button" aria-label="Close video" onClick={() => setOpen(false)}><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></button></div>
          <div className="pd-reel-dialog-details">{!client && <small>Reel we produced featuring</small>}<h2>{name}</h2>{title && <p>{title}</p>}<SocialLinks name={profileName} /></div>
        </div>
      </div>
    </dialog>}
  </article>;
}
