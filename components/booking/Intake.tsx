"use client";

import { privateForm } from "@/lib/booking/private-form";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  episodes,
  offerPrices,
  readiness,
  revenues,
  profileLink,
} from "@/lib/podcast-distribution/application";
import { followers } from "@/lib/ghostwriting-for-linkedin/application";
import {
  openBooking,
  parseApplication,
  type Offer,
} from "@/lib/booking/funnel";
import { record, crmAttribution } from "@/lib/insights/client";
import "./intake.css";
const subscribe = () => () => {};
const ready = () => true;
const building = () => false;

export function Intake({
  offer,
  track,
  email,
}: {
  offer: Offer;
  track: (event: "Lead" | "CompleteRegistration") => void;
  email: string;
}) {
  const podcast = offer === "podcast";
  const live = useSyncExternalStore(subscribe, ready, building);
  const [details, showDetails] = useState(false);
  const [contact, setContact] = useState({
    name: "",
    email: "",
    socialUrl: "",
  });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [news, subscribeNews] = useState(false);
  const [busy, work] = useState(false);
  const [offline, fallback] = useState(false);
  const [errors, warn] = useState<Record<string, string>>({});
  const [touched, blur] = useState(false);
  const id = useRef(""),
    attempt = useRef(""),
    lead = useRef(false),
    heading = useRef<HTMLHeadingElement>(null),
    started = useRef(false);
  const link = profileLink(contact.socialUrl);
  const questions: [string, string, readonly string[]][] = [
    ["offerPrice", "What does your offer usually cost?", offerPrices],
    podcast
      ? ["episodes", "How many episodes do you record each month?", episodes]
      : ["followers", "How many LinkedIn followers do you have?", followers],
    ["revenue", "Monthly business revenue", revenues],
    ["readiness", "Would you like to get started this month?", readiness],
  ];
  useEffect(() => {
    if (started.current) heading.current?.focus();
  }, [details]);
  function clear(key: string) {
    warn((old) => ({ ...old, [key]: "", form: "" }));
    fallback(false);
  }
  const message = (key: string) =>
    errors[key] ? (
      <small id={key + "-error"} role="alert">
        {errors[key]}
      </small>
    ) : null;
  const a11y = (key: string) => ({
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? key + "-error" : undefined,
  });
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const fields = new FormData(form);
    const next: Record<string, string> = {};
    const input = details
      ? contact
      : {
          name: String(fields.get("name") || "").trim(),
          email: String(fields.get("email") || "").trim(),
          socialUrl: String(fields.get("socialUrl") || "").trim(),
        };
    if (!details) {
      if (!input.name) next.name = "What should Iqrar call you?";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email))
        next.email =
          "Enter an email like you@company.com so we can send your invitation.";
      setContact(input);
    } else {
      if (!answers.product?.trim())
        next.product = "A sentence about your business is enough.";
      for (const [name] of questions)
        if (!answers[name]) next[name] = "Choose the closest option.";
    }
    warn(next);
    const first = Object.keys(next)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement)?.focus();
      return;
    }
    const clean = { ...input, socialUrl: profileLink(input.socialUrl) || "" };
    const stage = details ? "qualification" : "contact";
    work(true);
    fallback(false);
    try {
      id.current ||= crypto.randomUUID();
      const payload = {
        ...clean,
        ...(details ? answers : {}),
        stage,
        offer,
        applicationId: id.current,
        newsletterConsent: news,
      };
      // One attempt per stage, held across retries and cleared once the stage
      // is accepted, so a lost response does not file the application twice.
      attempt.current ||= crypto.randomUUID();
      const { ok, data: result } = await privateForm(
        "apply",
        {
          ...payload,
          attribution: crmAttribution(),
          website: fields.get("website"),
        },
        attempt.current,
      );
      if (!ok || !result.accepted) {
        warn({
          form: result.error || "Please check your details and try again.",
        });
        return;
      }
      attempt.current = "";
      if (!details) {
        if (result.saved && !lead.current) {
          track("Lead");
          lead.current = true;
        }
        record("contact", offer);
        started.current = true;
        setContact(clean);
        showDetails(true);
      } else {
        const app = parseApplication(payload);
        if (!app) {
          warn({ form: "Check the answers above and try again." });
          return;
        }
        if (result.qualified) track("CompleteRegistration");
        record("application", offer);
        openBooking(app.offer, result.receipt);
      }
    } catch {
      fallback(true);
    } finally {
      work(false);
    }
  }
  return (
    <div className="pd-application-card intake">
      <div className="intake-host">
        <Image src="/logo.jpg" height={44} width={44} alt="" />
        <div>
          <strong>Iqrar Hussain</strong>
          <span>30 min · Google Meet</span>
        </div>
        <span className="intake-step">Step {details ? 2 : 1} of 2</span>
      </div>
      <div
        className="pd-application-progress"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={2}
        aria-valuenow={details ? 2 : 1}
        aria-label="Call details"
      >
        <span className="pd-progress-active" />
        <span className={details ? "pd-progress-active" : ""} />
      </div>
      <h1 ref={heading} tabIndex={-1}>
        {details
          ? podcast
            ? "Tell me about your podcast"
            : "Tell me about your business"
          : "Let’s plan your call"}
      </h1>
      <p className="pd-form-intro">
        {details
          ? "A few details will help Iqrar prepare. You’ll choose a time next."
          : "Share your details, then choose a time that works for you. We’ll email your Google Meet link once you book."}
      </p>
      <form
        noValidate
        action="/api/submit"
        method="post"
        onSubmit={submit}
        aria-busy={busy}
      >
        <fieldset className="pd-form-fields" disabled={!live || busy}>
          <label className="pd-honeypot" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          {!details ? (
            <>
              {(["name", "email"] as const).map((key) => (
                <div className="pd-field" key={key}>
                  <label htmlFor={"contact-" + key}>
                    {key === "name" ? "Your name" : "Email address"}
                  </label>
                  <input
                    id={"contact-" + key}
                    name={key}
                    type={key === "email" ? "email" : "text"}
                    required
                    autoComplete={key}
                    maxLength={key === "name" ? 100 : 254}
                    {...a11y(key)}
                    value={contact[key]}
                    onChange={(e) => {
                      clear(key);
                      setContact({ ...contact, [key]: e.target.value });
                    }}
                  />
                  {message(key)}
                </div>
              ))}
              <div className="pd-field">
                <label htmlFor="profile">
                  LinkedIn or Instagram <span>Optional</span>
                </label>
                <input
                  id="profile"
                  name="socialUrl"
                  type="text"
                  autoComplete="off"
                  inputMode="url"
                  spellCheck={false}
                  autoCapitalize="none"
                  aria-describedby="profile-help"
                  maxLength={500}
                  placeholder="linkedin.com/in/your-name or @instagram"
                  value={contact.socialUrl}
                  onBlur={() => blur(true)}
                  onChange={(e) => {
                    clear("socialUrl");
                    setContact({ ...contact, socialUrl: e.target.value });
                  }}
                />
                <small id="profile-help" aria-live="polite">
                  {touched && link === null
                    ? "We’ll skip this link. You can use a LinkedIn profile or an Instagram @handle instead."
                    : "Share a profile if you’d like Iqrar to review your content before the call."}
                </small>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                className="pd-back"
                onClick={() => {
                  showDetails(false);
                  warn({});
                  fallback(false);
                }}
              >
                ← Edit contact details
              </button>
              <div className="pd-field">
                <label htmlFor="product">
                  What do you sell and who buys it?
                </label>
                <textarea
                  id="product"
                  name="product"
                  rows={2}
                  required
                  maxLength={1000}
                  {...a11y("product")}
                  value={answers.product || ""}
                  onChange={(e) => {
                    clear("product");
                    setAnswers({ ...answers, product: e.target.value });
                  }}
                />
                {message("product")}
              </div>
              {questions.map(([key, label, opts]) => (
                <div className="pd-field" key={key}>
                  <label htmlFor={"q-" + key}>{label}</label>
                  <select
                    id={"q-" + key}
                    required
                    {...a11y(key)}
                    name={key}
                    value={answers[key] || ""}
                    onChange={(e) => {
                      clear(key);
                      setAnswers({ ...answers, [key]: e.target.value });
                    }}
                  >
                    <option value="" disabled>
                      Select an option
                    </option>
                    {opts.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                    {key === "revenue" && (
                      <option>Prefer to discuss on the call</option>
                    )}
                  </select>
                  {message(key)}
                </div>
              ))}
              <label className="pd-checkbox">
                <input
                  type="checkbox"
                  checked={news}
                  onChange={(e) => subscribeNews(e.target.checked)}
                />
                <span>
                  Send me occasional {podcast ? "podcast" : "LinkedIn"} and
                  content tips by email. (Optional)
                </span>
              </label>
            </>
          )}
          {errors.form && <p role="alert">{errors.form}</p>}
          {offline && (
            <p className="intake-retry" role="status">
              Your answers are still here. Try again or{" "}
              <a href="/booking">choose a time directly</a>.
            </p>
          )}
          <button
            type="submit"
            data-insight={details ? "choose-call-time" : "continue"}
            className="pd-button pd-button-full"
            disabled={busy}
          >
            {busy ? "One moment…" : details ? "Choose a time" : "Continue"}
            <span aria-hidden="true">→</span>
          </button>
          <p className="pd-form-privacy">
            No payment required.{" "}
            <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
              Privacy policy
            </a>
          </p>
        </fieldset>
        <noscript>
          <p>
            Please <a href={"mailto:" + email}>email Iqrar</a> to apply.
          </p>
        </noscript>
      </form>
    </div>
  );
}
