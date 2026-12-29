"use client";

import { useContent } from "../managed";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

/** How long the thumbnail is held before the hero video starts itself. */
const AUTOPLAY_DELAY_MS = 4500;

const clock = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
};

export function VideoPlayer({ src, available, label, portrait = false, poster, captions, fallback, autoplay = false, priority = false }: { fallback?: { href: string; metric: string; detail: string; action: string }; src: string; available: boolean; label: string; portrait?: boolean; poster: string; captions?: string; priority?: boolean; autoplay?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [at, setAt] = useState(0);
  const [length, setLength] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const originalFile=src.split("/").pop();
  const cms=useContent(src.includes("ghostwriting")?"ghost":"podcast");
  if (src.endsWith("/vsl.mp4") && cms.video) {src=cms.video;available=true;captions=undefined;}
  const ready = available && !failed;
  const start = useCallback(() => setPlaying(true), []);

  // Hold the thumbnail, then start on its own — but only once the frame is on
  // screen, so a video further down the page never plays to nobody.
  useEffect(() => {
    if (!autoplay || !ready || playing) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = frame.current;
    if (!el) return;
    let timer: number | undefined;
    const watcher = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && timer === undefined) timer = window.setTimeout(start, AUTOPLAY_DELAY_MS);
      }
    }, { threshold: 0.4 });
    watcher.observe(el);
    return () => { watcher.disconnect(); if (timer !== undefined) window.clearTimeout(timer); };
  }, [autoplay, ready, playing, start]);

  // React does not reliably reflect `muted` onto the element, so set it here.
  useEffect(() => { if (video.current) video.current.muted = muted; }, [muted, playing]);

  // Autoplay is only allowed while muted; if the browser still refuses, fall
  // back to the thumbnail and its play button rather than showing a dead frame.
  useEffect(() => {
    if (!playing) return;
    const el = video.current;
    if (!el) return;
    el.muted = muted;
    el.play()?.catch(() => setPlaying(false));
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  // Drive the seek line from the element, so it stays right however playback
  // was changed — including by the keyboard or by the video ending.
  useEffect(() => {
    const el = video.current;
    if (!el || !playing) return;
    const tick = () => { if (!dragging.current) setAt(el.currentTime); };
    const size = () => setLength(Number.isFinite(el.duration) ? el.duration : 0);
    const state = () => setPaused(el.paused);
    el.addEventListener("timeupdate", tick);
    el.addEventListener("durationchange", size);
    el.addEventListener("play", state);
    el.addEventListener("pause", state);
    el.addEventListener("ended", state);
    size(); state(); tick();
    return () => {
      el.removeEventListener("timeupdate", tick);
      el.removeEventListener("durationchange", size);
      el.removeEventListener("play", state);
      el.removeEventListener("pause", state);
      el.removeEventListener("ended", state);
    };
  }, [playing]);

  const toggle = useCallback(() => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play()?.catch(() => {}); else el.pause();
  }, []);

  const seek = useCallback((clientX: number) => {
    const track = bar.current, el = video.current;
    if (!track || !el || !Number.isFinite(el.duration) || !el.duration) return;
    const box = track.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    el.currentTime = ratio * el.duration;
    setAt(el.currentTime);
  }, []);

  const nudge = useCallback((by: number) => {
    const el = video.current;
    if (!el || !Number.isFinite(el.duration)) return;
    el.currentTime = Math.min(el.duration, Math.max(0, el.currentTime + by));
    setAt(el.currentTime);
  }, []);

  if (!ready) return fallback ? <a className="pd-video pd-results-link" href={fallback.href}>
    <span className="pd-video-poster" aria-hidden="true" />
    <span className="pd-video-content">
      <span>{fallback.detail}</span>
      <strong>{fallback.metric}</strong>
      <span className="pd-results-action">{fallback.action} <span aria-hidden="true">↓</span></span>
    </span>
  </a> : null;

  const file = originalFile;
  const image = /\.(webp|jpe?g|png|avif)$/i.test(poster);
  // With autoplay the element is mounted up front so metadata is ready when the
  // hold ends; elsewhere it is mounted on click, exactly as before.
  const mounted = playing || autoplay;
  const span = length || 0;

  return <div className={`pd-video ${portrait ? "pd-video-portrait" : ""} ${playing ? "is-playing" : ""}`} ref={frame}>
    {mounted && <video ref={video} data-video={file} src={src} poster={poster} autoPlay={false} muted playsInline preload={autoplay ? "metadata" : "none"} onClick={playing ? toggle : undefined} onError={() => setFailed(true)} aria-label={label}>
      {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
    </video>}
    {playing ? <>
      <div className="pd-video-tools">
        <button className="pd-tool" type="button" onClick={toggle} data-insight={`playback-${file}`} aria-label={paused ? `Play ${label}` : `Pause ${label}`}>{paused ? <PlayIcon /> : <PauseIcon />}</button>
        <button className="pd-tool pd-mute" type="button" onClick={() => setMuted(m => !m)} data-insight={`sound-${file}`} aria-pressed={muted} aria-label={muted ? `Unmute ${label}` : `Mute ${label}`}>
          {muted ? <MutedIcon /> : <SoundIcon />}<span>{muted ? "Unmute" : "Mute"}</span>
        </button>
      </div>
      {/* A plain line: drag it, click it, or use the arrow keys to move. */}
      <div className="pd-scrub" ref={bar} role="slider" tabIndex={0}
        aria-label={`Seek ${label}`} aria-valuemin={0} aria-valuemax={Math.max(1, Math.round(span))} aria-valuenow={Math.round(at)} aria-valuetext={`${clock(at)} of ${clock(span)}`}
        onPointerDown={e => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); seek(e.clientX); }}
        onPointerMove={e => { if (dragging.current) seek(e.clientX); }}
        onPointerUp={e => { dragging.current = false; e.currentTarget.releasePointerCapture(e.pointerId); }}
        onPointerCancel={() => { dragging.current = false; }}
        onKeyDown={e => {
          if (e.key === "ArrowLeft") { nudge(e.shiftKey ? -10 : -5); e.preventDefault(); }
          else if (e.key === "ArrowRight") { nudge(e.shiftKey ? 10 : 5); e.preventDefault(); }
          else if (e.key === "Home") { nudge(-Infinity); e.preventDefault(); }
          else if (e.key === "End") { nudge(Infinity); e.preventDefault(); }
          else if (e.key === " " || e.key === "Enter") { toggle(); e.preventDefault(); }
        }}>
        <span className="pd-scrub-track"><span className="pd-scrub-fill" style={{ width: `${span ? (at / span) * 100 : 0}%` }} /></span>
      </div>
    </> : <>
      {/* CSS artwork reserves the media area while the thumbnail loads. */}
      <div className="pd-video-poster" aria-hidden="true" />
      {image && <Image className="pd-video-still" src={poster} alt="" aria-hidden fill sizes="(max-width: 760px) 100vw, 720px" priority={priority} />}
      <div className="pd-video-content">
        <button className="pd-play" data-video={file} type="button" onClick={start} aria-label={`Play ${label}`}><PlayIcon /></button>
        <span className="pd-video-label">{label}</span>
      </div>
    </>}
  </div>;
}

export function PlayIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m9 5 11 7-11 7z" /></svg>; }
function PauseIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.2v14H7zm6.8 0H17v14h-3.2z" /></svg>; }
function MutedIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11 5 6.5 9H3v6h3.5L11 19zm4.5 3.5 1.5 1.5 1.5-1.5 1 1L18 10l1.5 1.5-1 1L17 11l-1.5 1.5-1-1L16 10l-1.5-1.5z" /><path fill="currentColor" d="m14.5 8.8 5.7 5.7-1 1-5.7-5.7z" /></svg>; }
function SoundIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11 5 6.5 9H3v6h3.5L11 19zm3.2 2.4a6 6 0 0 1 0 9.2l-1-1.2a4.5 4.5 0 0 0 0-6.8zm2.3-2.6a9 9 0 0 1 0 14.4l-1-1.2a7.5 7.5 0 0 0 0-12z" /></svg>; }
