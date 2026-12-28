"use client";

import { useEffect } from "react";
import { trackPodcast } from "./tracking";

export function BookingConfirmation() {
  useEffect(() => {
    if (window.parent !== window) return;
    try {
      const id = sessionStorage.getItem("pd-booking-confirmed");
      if (id && sessionStorage.getItem("pd-schedule-tracked") !== id) {
        trackPodcast("Schedule");
        sessionStorage.setItem("pd-schedule-tracked", id);
        sessionStorage.removeItem("pd-booking-confirmed");
      }
    } catch { /* Direct visits or disabled storage never produce a fake Schedule event. */ }
  }, []);
  return null;
}
