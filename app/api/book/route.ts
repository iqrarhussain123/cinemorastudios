import { NextRequest, NextResponse } from "next/server";
import { createBookingEvent } from "@/lib/booking/google/calendar";
import { sendBookingNotificationEmail } from "@/lib/booking/alert";

import { hostSummary, parseApplication } from "@/lib/booking/funnel";
import { readSource } from "@/lib/booking/source-cookie";
import { manualSources, platform, platformLabel } from "@/lib/booking/source";
import { parseTraffic } from "@/lib/insights/schema";

interface BookRequestBody {
  startISO?: string;
  name?: string;
  email?: string;
  notes?: string;
  application?: unknown;
  traffic?: unknown;
  manualSource?: unknown;
  attendeeTimezone?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  let body: BookRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid booking." }, { status: 400 });
  const { startISO, name, email, notes, attendeeTimezone } = body;
  if (typeof startISO !== "string" || typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim() || (notes != null && typeof notes !== "string") || (attendeeTimezone != null && typeof attendeeTimezone !== "string")) {
    return NextResponse.json({ error: "startISO, name, and email are required." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || /[\r\n]/.test(name + email)) {
    return NextResponse.json({ error: "That doesn't look like a valid email address." }, { status: 400 });
  }
  if (name.trim().length > 100 || email.trim().length > 254 || (notes?.length ?? 0) > 2000) {
    return NextResponse.json({ error: "One or more fields are too long." }, { status: 400 });
  }

  const application = body.application == null ? null : parseApplication(body.application);
  if (body.application != null && !application) return NextResponse.json({ error: "Please check your application and try again." }, { status: 400 });
  const traffic = req.headers.get("sec-gpc") === "1" ? null : parseTraffic(body.traffic);
  // A null traffic value is an explicit opt-out. Otherwise the signed visit
  // wins even if a client omits or changes its campaign fields.
  const detected = body.traffic === null ? null : readSource(req) ?? platform(traffic?.source);
  const manual = typeof body.manualSource === "string" && manualSources.includes(body.manualSource)
    ? body.manualSource : null;
  const source = detected ? platformLabel(detected) : manual;
  // These fields belong only in the host email, never the shared invitation.
  const preparation = [
    application && hostSummary(application),
    source && "Found us via: " + source + (detected ? " (detected)" : " (self-reported)"),
    traffic && ["First source: " + traffic.first, "Booking source: " + (detected || traffic.source), "Entry page: " + traffic.entry, traffic.medium && "Medium: " + traffic.medium, traffic.campaign && "Campaign: " + traffic.campaign, traffic.content && "Creative: " + traffic.content].filter(Boolean).join("\n"),
  ].filter(Boolean).join("\n\n");

  try {
    const result = await createBookingEvent({
      startISO,
      attendeeName: name.trim(),
      attendeeEmail: email.trim(),
      notes: notes?.trim(),
    });

    const notificationPayload = {
      eventId: result.eventId,
      attendeeName: name.trim(),
      attendeeEmail: email.trim(),
      startISO,
      meetLink: result.meetLink,
      notes: notes?.trim(),
      attendeeTimezone,
      preparation,
    };

    // Finish delivery before the request ends.
    try {
      await sendBookingNotificationEmail(notificationPayload);
    } catch {
      console.error("Booking notification email failed");
    }

    return NextResponse.json({ meetLink: result.meetLink, eventId: result.eventId });
  } catch (err) {
    const message = err instanceof Error && /^That (time|slot)/.test(err.message) ? "That time is no longer available. Choose another slot." : "Could not confirm this time. Please try again.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}

