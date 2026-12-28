"use client";
import { useEffect, useRef, type ReactNode } from "react";

export function ScrollReelRow({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const region = root.current!, pinned = sticky.current!, view = viewport.current!, row = track.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const short = matchMedia("(max-height: 560px)");
    let travel = 0, frame = 0;
    const update = () => {
      frame = 0;
      if (view.scrollLeft) view.scrollLeft = 0;
      const offset = Math.max(0, Math.min(travel, 48 - region.getBoundingClientRect().top));
      row.style.transform = `translate3d(${-offset}px,0,0)`;
    };
    const measure = () => {
      const width = Math.min(view.clientWidth * .94, Math.max(140, (innerHeight - 200) * 9 / 16), 360);
      region.style.setProperty("--scroll-reel-width", `${width}px`);
      const staticLayout = motion.matches || short.matches;
      travel = staticLayout ? 0 : Math.max(0, row.scrollWidth - view.clientWidth);
      region.style.height = travel ? `${pinned.offsetHeight + travel}px` : "auto";
      update();
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    const focus = (event: FocusEvent) => {
      if (!travel || !(event.target instanceof HTMLElement)) return;
      const card = event.target.closest<HTMLElement>(".pd-reel-card");
      if (!card) return;
      if (view.scrollLeft) view.scrollLeft = 0;
      const bounds = card.getBoundingClientRect(), windowBounds = view.getBoundingClientRect();
      if (bounds.left >= windowBounds.left && bounds.right <= windowBounds.right) return;
      const distance = Math.min(travel, Math.max(0, card.offsetLeft + card.offsetWidth / 2 - view.clientWidth / 2));
      scrollTo({ top: scrollY + region.getBoundingClientRect().top - 48 + distance, behavior: "instant" });
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(view); observer.observe(row);
    measure();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", measure);
    motion.addEventListener("change", measure); short.addEventListener("change", measure);
    row.addEventListener("focusin", focus);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", measure); motion.removeEventListener("change", measure); short.removeEventListener("change", measure); row.removeEventListener("focusin", focus); };
  }, []);
  return <div className="pd-scroll-reels" ref={root}>
    <div className="pd-scroll-reels-sticky" ref={sticky}>
      <div className="pd-scroll-reels-viewport" ref={viewport}>
        <div className="pd-five-reels pd-scroll-reels-track" ref={track}>{children}</div>
      </div>
    </div>
  </div>;
}
