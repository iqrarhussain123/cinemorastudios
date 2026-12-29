"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// Frame the original captures without repeating the chart or showing the unfinished loading panel.
type Capture = { file: string; width: number; height: number; x: number; y: number; panelHeight: number; title: string; alt: string };
const captures: Capture[] = [
  { file: "performance", width: 557, height: 763, x: 1, y: 2, panelHeight: 487, title: "Reach and impressions", alt: "121,312 impressions from December 2025 to December 2026, up 64% over the prior 365 days." },
  { file: "engagement", width: 566, height: 1237, x: 3, y: 768, panelHeight: 465, title: "Engagement", alt: "143 interactions including 111 comments, 12 saves, 8 reactions, 6 reposts and 6 sends. Another 10 interactions came from links." },
  { file: "locations", width: 561, height: 744, x: 6, y: 2, panelHeight: 728, title: "Top locations", alt: "London led at 7%, followed by New York at 6% and San Francisco at 4%." },
  { file: "company-size", width: 564, height: 681, x: 0, y: 3, panelHeight: 665, title: "Company size", alt: "Companies with 2–10, 11–50 and 10,001 or more employees each accounted for 14% of the audience." },
];

function Panel({ capture }: { capture: Capture }) {
  const { file, width, height, x, y, panelHeight, alt } = capture;
  return <span className="gw-panel" style={{ aspectRatio: "554 / " + panelHeight }}>
    <Image src={"/assets/ghostwriting-for-linkedin/analytics/" + file + ".png"} alt={alt} width={width} height={height} unoptimized
      style={{ width: width / 554 * 100 + "%", left: -x / 554 * 100 + "%", top: -y / panelHeight * 100 + "%" }} />
  </span>;
}

export function AnalyticsGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Capture | null>(null);
  return <>
    <div className="gw-analytics-grid">
      {captures.map(capture => <button type="button" className="gw-analytics-shot" key={capture.file} aria-haspopup="dialog"
        onClick={() => { setActive(capture); dialog.current?.showModal(); }}>
        <span className="gw-shot-title">{capture.title}<span className="pd-sr">View full analytics</span>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7" /></svg>
        </span>
        <Panel capture={capture} />
      </button>)}
    </div>
    <dialog className="gw-analytics-dialog" aria-label={active?.title ?? "LinkedIn analytics"} ref={dialog} onClose={() => setActive(null)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="gw-shot-title">{active?.title}<button type="button" aria-label="Close analytics" onClick={() => dialog.current?.close()}>×</button></div>
      {active && <Panel capture={active} />}
      {active?.file === "performance" && <Panel capture={{ ...active, y: 503, panelHeight: 260, alt: "67,023 members reached. 18% of impressions came from our network and 82% from outside it." }} />}
    </dialog>
  </>;
}
