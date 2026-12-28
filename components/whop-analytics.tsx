"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { consent, onChoice } from "@/lib/insights/client";

const SCOPE = "biz_G214rMEe7vuRQb";
const ORIGIN = "https://t.whop.tw";

type WhopQueue = {
  q: unknown[];
  t: number;
  s: string[];
  o: string;
  track: (...args: unknown[]) => void;
  setScope: (...args: unknown[]) => void;
  scope: (...args: unknown[]) => { track: (...args: unknown[]) => void };
};

declare global {
  interface Window { whop?: WhopQueue }
}

/**
 * Whop's loader, installed only once the visitor has pressed "Allow analytics".
 *
 * Whop's instructions put the snippet in <head> on every page, which would
 * load it for everyone before they have chosen. This keeps the same queue
 * shape they replay against, but injects it on consent instead — which is
 * also what their note asks for. `consent()` returns false under Global
 * Privacy Control, so a GPC browser never loads it at all.
 *
 * A script cannot be unloaded, so if consent is later withdrawn we stop
 * sending events rather than pretending we can remove it.
 */
function install() {
  if (window.whop) return;
  const queue: WhopQueue = {
    q: [],
    t: Date.now(),
    s: [],
    o: ORIGIN,
    track(...args) { queue.q.push([Date.now(), ...args]); },
    setScope(...args) {
      queue.s = args.filter((value): value is string => typeof value === "string");
      queue.q.push([Date.now(), "setScope", ...queue.s]);
    },
    scope(...names) {
      return { track: (...args: unknown[]) => queue.q.push([Date.now(), ...args, { __scope: names }]) };
    },
  };
  window.whop = queue;

  const script = document.createElement("script");
  script.async = true;
  script.src = `${ORIGIN}/s.js`;
  document.head.appendChild(script);
}

export function WhopAnalytics() {
  const path = usePathname();
  const allowed = useSyncExternalStore(onChoice, consent, () => undefined);

  useEffect(() => {
    if (allowed !== true || path==="/booking" || path.endsWith("/apply") || path==="/") return;
    // The studio preview renders the site inside the editor; keep it out.
    if (document.getElementById("studio-preview")) return;

    install();
    window.whop?.setScope(SCOPE);
    // Client-side navigation does not reload the page, so count each route.
    window.whop?.track("page");
  }, [allowed, path]);

  return null;
}
