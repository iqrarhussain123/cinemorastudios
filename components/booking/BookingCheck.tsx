"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";

type Challenge = {
  render: (element: HTMLElement, props: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
const sitekey = "0x4AAAAAAHFZMKgOdGgDKucI";
export function BookingCheck({ onToken }: { onToken: (v: string) => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const [ready, loaded] = useState(false),
    [failed, fail] = useState(false),
    [tries, retry] = useState(0);
  useEffect(() => {
    const widget = (window as Window & { turnstile?: Challenge }).turnstile;
    if (!holder.current || !widget || !ready) return;
    let active = true;
    const error = () => {
      if (active) {
        onToken("");
        fail(true);
      }
      return true;
    };
    const id = widget.render(holder.current, {
      sitekey,
      action: "booking",
      theme: "dark",
      size: holder.current.clientWidth < 310 ? "compact" : "flexible",
      callback: (token: string) => {
        if (active) {
          onToken(token);
          fail(false);
        }
      },
      "expired-callback": () => {
        if (active) onToken("");
      },
      "error-callback": error,
      "timeout-callback": error,
      "refresh-expired": "auto",
    });
    return () => {
      active = false;
      widget.remove(id);
    };
  }, [onToken, ready, tries]);
  return (
    <div>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => loaded(true)}
        onError={() => fail(true)}
        strategy="afterInteractive"
      />
      <div ref={holder} />
      {failed && (
        <p role="status">
          We couldn’t complete the security check.{" "}
          <button
            type="button"
            onClick={() => {
              if (!ready) {
                location.reload();
                return;
              }
              fail(false);
              retry((t) => t + 1);
            }}
          >
            Try again
          </button>
        </p>
      )}
    </div>
  );
}
