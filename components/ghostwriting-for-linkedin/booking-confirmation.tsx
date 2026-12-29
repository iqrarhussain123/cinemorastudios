"use client";

import { useEffect } from "react";
import { trackGhostwriting } from "./tracking";

export function GhostwritingBookingConfirmation() {
  useEffect(() => {
    if (window.parent !== window) return;
    try {
      const id = sessionStorage.getItem("gw-booking-confirmed");
      if (id && sessionStorage.getItem("gw-schedule-tracked") !== id) {
        trackGhostwriting("Schedule");
        sessionStorage.setItem("gw-schedule-tracked", id);
        sessionStorage.removeItem("gw-booking-confirmed");
      }
    } catch { /* Direct visits or disabled storage never produce a fake Schedule event. */ }
  }, []);
  return null;
}
