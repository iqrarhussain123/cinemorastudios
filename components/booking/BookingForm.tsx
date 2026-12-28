"use client";

import { BookingCheck } from "./BookingCheck";
import { privateForm } from "@/lib/booking/private-form";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

import {
  readApplication,
  finishBooking,
  serviceNames,
} from "@/lib/booking/funnel";
import { manualSources, platformLabel } from "@/lib/booking/source";
import {
  bookingSource,
  onBookingSource,
  bookingTraffic,
  bookingContext,
  record,
} from "@/lib/insights/client";

function formatFull(iso: string, timezone: string): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date(iso));
}

function buildNotes(
  revenue: string,
  challenge: string,
  service: string,
  userNotes: string,
): string {
  const lines = [
    `Monthly revenue: ${revenue}`,
    `Biggest challenge: ${challenge}`,
    `Service interest: ${service}`,
  ];
  if (userNotes.trim()) lines.push(`\nNotes: ${userNotes.trim()}`);
  return lines.join("\n");
}

const REVENUE_OPTIONS = [
  "Pre-revenue",
  "$1K – $5K / mo",
  "$5K – $20K / mo",
  "$20K – $50K / mo",
  "$50K+ / mo",
];

const CHALLENGE_OPTIONS = [
  "Not enough content or visibility",
  "Content isn't converting to leads",
  "Need a website or digital product",
  "Want to automate outreach or ops",
  "Scaling but systems aren't keeping up",
  "Other",
];

const SERVICE_OPTIONS = [
  "Personal Brand Management",
  "AI Custom Solutions",
  "Web Development",
  "Video Production & Editing",
  "Not sure yet, need a strategy call",
];

const inputCls =
  "mt-1 w-full rounded-lg border border-line-hairline bg-surface-card px-3 py-2 text-sm text-ink-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30";

const labelCls = "text-xs font-medium text-ink-secondary";

export function BookingForm({
  slotISO,
  timezone,
  onBack,
}: {
  slotISO: string;
  timezone: string;
  onBack: () => void;
}) {
  const [application] = useState(readApplication);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [restored, ready] = useState(!application);
  const [retry, again] = useState(0);
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!application) return;
    let current = true;
    privateForm("restore", application)
      .then(({ ok, data }) => {
        if (!current) return;
        if (!ok || data.offer !== application.offer) throw Error();
        setName(data.name);
        setEmail(data.email);
        ready(true);
      })
      .catch(() => {
        if (current) fail(true);
      });
    return () => {
      current = false;
    };
  }, [application, retry]);
  const [revenue, setRevenue] = useState("");
  const [challenge, setChallenge] = useState("");
  const [service, setService] = useState("");
  const [source, setSource] = useState("");
  const detected = useSyncExternalStore(
    onBookingSource,
    bookingSource,
    () => null,
  );
  const sourceLabel = detected ? platformLabel(detected) : "";
  const [userNotes, setUserNotes] = useState("");
  const [proof, setProof] = useState(""),
    [cycle, reset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const attempt = useRef("");
  const [error, setError] = useState<string | null>(null);
  const [meetLink, setMeetLink] = useState<string | null | undefined>(
    undefined,
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!proof || submitting) return;
    setSubmitting(true);
    setError(null);
    // Held across retries of the same booking so a lost response does not
    // create a second meeting; cleared once one is confirmed, so a genuinely
    // new booking is never mistaken for a replay.
    attempt.current ||= crypto.randomUUID();
    try {
      const notes = application
        ? userNotes.trim()
        : buildNotes(revenue, challenge, service, userNotes);
      const { ok, data } = await privateForm("book", {
        proof,
        startISO: slotISO,
        name,
        email,
        notes,
        attendeeTimezone: timezone,
        ...application,
        traffic: bookingTraffic(),
        context: bookingTraffic() ? bookingContext() : null,
        manualSource: !application && !bookingSource() ? source : undefined,
      }, attempt.current);
      if (!ok) {
        record("booking_error", application?.offer ?? "direct");
        setError(data.error ?? "Could not create the booking.");
        return;
      }
      if (!data.confirmed) throw new Error("Missing confirmation");
      attempt.current = "";
      record("booking", application?.offer ?? "direct");
      setMeetLink(data.meetLink ?? null);
      if (application) finishBooking(application);
    } catch {
      record("booking_error", application?.offer ?? "direct");
      setError("Could not reach the server — please try again.");
    } finally {
      setProof("");
      reset((n) => n + 1);
      setSubmitting(false);
    }
  }

  if (!restored)
    return failed ? (
      <div role="status">
        We couldn’t retrieve your details.{" "}
        <button
          type="button"
          className="underline"
          onClick={() => {
            fail(false);
            again((n) => n + 1);
          }}
        >
          Retry
        </button>{" "}
        or{" "}
        <a className="underline" href="/booking">
          book directly
        </a>
        .
      </div>
    ) : (
      <p role="status">Loading your details…</p>
    );
  if (meetLink !== undefined) {
    return (
      <div className="booking-confirmation">
        <div className="text-sm font-semibold text-ink-primary">
          You&rsquo;re booked!
        </div>
        <p className="text-sm text-ink-secondary">
          {formatFull(slotISO, timezone)}
        </p>
        {meetLink ? (
          <a
            href={meetLink}
            target="_blank"
            rel="noreferrer"
            className="mt-2 rounded-lg bg-accent px-4 py-2.5 text-center text-sm font-medium text-accent-ink hover:opacity-90"
          >
            Join Google Meet
          </a>
        ) : (
          <p className="text-sm text-ink-muted">
            A calendar invite is on its way to your email.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="booking-form">
      <button
        type="button"
        onClick={onBack}
        className="mb-1 self-start text-xs text-ink-muted hover:text-ink-secondary"
      >
        ‹ Back
      </button>

      <p className="text-sm font-medium text-ink-primary">
        {formatFull(slotISO, timezone)}
      </p>

      {application && (
        <p className="rounded-lg bg-surface-hover p-3 text-sm text-ink-primary">
          <strong>{serviceNames[application.offer]}</strong>
          <br />
          Your answers will go to Iqrar with this booking. Check your details
          and confirm below.
          {sourceLabel && (
            <span className="booking-detected-source">
              Found us via {sourceLabel}
            </span>
          )}
        </p>
      )}
      <label className={labelCls}>
        Name
        <input
          required
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
        />
      </label>

      <label className={labelCls}>
        Email
        <input
          required
          type="email"
          autoComplete="email"
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
      </label>

      {!application && (
        <div className="mt-1 border-t border-line-hairline pt-3">
          <p className="mb-2.5 text-xs font-semibold text-ink-secondary">
            A few quick questions so we come prepared
          </p>

          <div className="flex flex-col gap-3">
            <label className={labelCls}>
              What&rsquo;s your current monthly revenue?
              <select
                required
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
                className={inputCls}
              >
                <option value="" disabled>
                  Select…
                </option>
                {REVENUE_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelCls}>
              What&rsquo;s your biggest growth challenge right now?
              <select
                required
                value={challenge}
                onChange={(e) => setChallenge(e.target.value)}
                className={inputCls}
              >
                <option value="" disabled>
                  Select…
                </option>
                {CHALLENGE_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelCls}>
              Which service are you most interested in?
              <select
                required
                value={service}
                onChange={(e) => setService(e.target.value)}
                className={inputCls}
              >
                <option value="" disabled>
                  Select…
                </option>
                {SERVICE_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelCls}>
              How did you find us?{" "}
              <span className="font-normal opacity-60">
                {detected ? "(auto-filled)" : "(optional)"}
              </span>
              <select
                disabled={!!detected}
                value={sourceLabel || source}
                onChange={(e) => setSource(e.target.value)}
                className={inputCls}
              >
                <option value="">Select…</option>
                {(detected ? [sourceLabel] : manualSources).map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
      <label className={labelCls}>
        Anything else you&rsquo;d like us to know?{" "}
        <span className="font-normal opacity-60">(optional)</span>
        <textarea
          maxLength={application ? 2000 : 1500}
          value={userNotes}
          onChange={(e) => setUserNotes(e.target.value)}
          rows={2}
          className={`${inputCls} resize-none`}
        />
      </label>

      <BookingCheck key={cycle} onToken={setProof} />
      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        type="submit"
        data-insight="confirm-booking"
        disabled={submitting || !proof}
        className="mt-1 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90 disabled:opacity-60"
      >
        {submitting ? "Booking…" : "Confirm booking"}
      </button>
    </form>
  );
}
