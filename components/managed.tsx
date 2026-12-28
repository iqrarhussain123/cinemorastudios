"use client";
import { blocksHTML, type Block } from "@/lib/blocks";
import "@/lib/blocks.css";
import { createElement, useSyncExternalStore } from "react";
import { faqMarkup } from "@/lib/managed";
import type { Testimonial } from "@/lib/testimonials";
type Content = Record<string, string> & {
  testimonials?: Testimonial[];
  faq?: [string, string][];
};
const empty: Content = {};
const subscriptions = new Set<() => void>();
function subscribe(fn: () => void) {
  if (!document.getElementById("studio-preview") || window.parent === window)
    return () => {};
  if (!subscriptions.size) window.addEventListener("message", applyChanges);
  subscriptions.add(fn);
  return () => {
    subscriptions.delete(fn);
    if (!subscriptions.size)
      window.removeEventListener("message", applyChanges);
  };
}
function applyChanges(event: MessageEvent) {
  if (
    event.origin !== location.origin ||
    event.source !== window.parent ||
    event.data?.kind !== "studio-draft"
  )
    return;
  const { page, content } = event.data;
  if (page !== new URLSearchParams(location.search).get("studioPreview"))
    return;
  snapshot = { ...current(), [page]: content };
  subscriptions.forEach((fn) => fn());
}
let snapshot: Record<string, Content> | undefined;
function current() {
  if (!snapshot)
    snapshot = JSON.parse(
      document.getElementById("studio-content")?.textContent || "{}",
    ) as Record<string, Content>;
  return snapshot;
}
export function useContent(page: string) {
  return useSyncExternalStore(
    subscribe,
    () => current()[page] || empty,
    () => empty,
  );
}
export function Copy({
  page,
  field,
  children,
}: {
  page: string;
  field: string;
  children: string;
}) {
  const value = useContent(page)[field] || children;
  return createElement(
    "cm-copy",
    { "data-copy": page + "." + field, suppressHydrationWarning: true },
    value,
  );
}
export function Questions({
  page,
  items,
}: {
  page: string;
  items: ReadonlyArray<readonly [string, string]>;
}) {
  const list = useContent(page).faq ?? items;
  return (
    <div
      className={page === "home" ? "faq-list" : "pd-faq-list"}
      data-questions={page}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: faqMarkup(page, list) }}
    />
  );
}

export function Sections({ page, zone }: { page: string; zone: string }) {
  const data = useContent(page);
  const list =
    (data.placement || "faq") === zone
      ? (data.blocks as unknown as Block[])
      : undefined;
  return (
    <div
      data-zone={zone}
      style={{ display: "contents" }}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: list ? blocksHTML(list) : "" }}
    />
  );
}
