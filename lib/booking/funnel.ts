import {
  parseContact,
  parseQualification as podcastAnswers,
  isQualified as podcastFit,
} from "@/lib/podcast-distribution/application";
import {
  parseQualification as writingAnswers,
  isQualified as writingFit,
} from "@/lib/ghostwriting-for-linkedin/application";

export type Offer = "podcast" | "ghostwriting";
export const serviceNames = {
  podcast: "Podcast distribution",
  ghostwriting: "LinkedIn ghostwriting",
};

export function parseApplication(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const contact = parseContact(input);
  if (
    !contact ||
    typeof input.applicationId !== "string" ||
    !/^[a-zA-Z0-9-]{16,80}$/.test(input.applicationId)
  )
    return null;
  const base = {
    ...contact,
    applicationId: input.applicationId,
    newsletterConsent: input.newsletterConsent === true,
  };
  if (input.offer === "podcast") {
    const answers = podcastAnswers(input);
    return (
      answers && {
        ...base,
        ...answers,
        offer: "podcast" as const,
        qualified: podcastFit(answers),
      }
    );
  }
  if (input.offer === "ghostwriting") {
    const answers = writingAnswers(input);
    return (
      answers && {
        ...base,
        ...answers,
        offer: "ghostwriting" as const,
        qualified: writingFit(answers),
      }
    );
  }
  return null;
}

export type Application = NonNullable<ReturnType<typeof parseApplication>>;

export function hostSummary(app: Application, privateDetails = true) {
  return [
    "Service: " + serviceNames[app.offer],
    ...(app.socialUrl ? ["Profile: " + app.socialUrl] : []),
    "Offer: " + app.product,
    "Price: " + app.offerPrice,
    app.offer === "podcast"
      ? "Episodes per month: " + app.episodes
      : "LinkedIn followers: " + app.followers,
    "Monthly revenue: " + app.revenue,
    "Start this month: " + app.readiness,
    ...(privateDetails
      ? ["Fit: " + (app.qualified ? "Qualified" : "Follow up")]
      : []),
    "Newsletter opt-in: " + (app.newsletterConsent ? "Yes" : "No"),
  ].join("\n");
}

const key = "cinemora-booking-application";
export function openBooking(offer: Offer, receipt: string) {
  if (!receipt) throw Error("Missing secure handoff");
  sessionStorage.setItem(
    key,
    JSON.stringify({ offer, receipt, expires: Date.now() + 3600000 }),
  );
  location.assign("/booking#" + offer);
}
export function readApplication(): { offer: Offer; receipt: string } | null {
  if (typeof window === "undefined" || location.pathname !== "/booking")
    return null;
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!stored?.receipt || stored.expires <= Date.now()) {
      sessionStorage.removeItem(key);
      return null;
    }
    return location.hash === "#" + stored.offer &&
      ["podcast", "ghostwriting"].includes(stored.offer)
      ? { offer: stored.offer, receipt: stored.receipt }
      : null;
  } catch {
    return null;
  }
}
export function finishBooking(app: { offer: Offer }) {
  const podcast = app.offer === "podcast";
  try {
    sessionStorage.removeItem(key);
    sessionStorage.setItem(
      podcast ? "pd-booking-confirmed" : "gw-booking-confirmed",
      crypto.randomUUID(),
    );
  } catch {}
  location.replace(
    podcast
      ? "/podcast-distribution/thank-you"
      : "/ghostwriting-for-linkedin/thank-you",
  );
}
