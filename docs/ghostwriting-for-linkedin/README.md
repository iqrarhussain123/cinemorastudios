# LinkedIn ghostwriting page handoff

Local production preview: http://127.0.0.1:3100/ghostwriting-for-linkedin

## Build and routing

Built in the existing Next.js 16 App Router, React 19 and TypeScript application. Manrope, shared green/cream/sage tokens, buttons, section wrappers, header/footer, video player and number counter are reused. Styling is handwritten CSS, matching the existing site. No dependencies were added.

The supplied copy is retained in `copy.md`; builder instructions are retained separately in `build-brief.md`. The landing page follows sections 1–13. No new results, client quotes, follower counts, logos or scarcity numbers were invented. The 90-Day Double is included exactly as supplied. The marketing description targets $2,000+ offers; the application deliberately implements the copy's explicit $1,000+ qualification rule.

The actual repository has Git metadata and multiple routes, contrary to the older PROJECT_CONTEXT.md description. It has no checked-in Cloudflare Workers/Pages adapter, Wrangler file, static-export setting or deploy workflow. It builds as a Next server application with API routes. `proxy.ts` now allows `/ghostwriting-for-linkedin` and its children; Next serves the page on direct requests and refreshes, handles trailing slashes, and preserves query strings. Sitemap and canonical/Open Graph/Twitter metadata include the exact route. No DNS, registrar or Cloudflare account settings were changed, and no remote deployment was performed. Deploy this with the existing Next-server-compatible hosting workflow behind Cloudflare, not as a static folder export.

## Files

- `app/ghostwriting-for-linkedin/`: landing page, scoped stylesheet, layout, application and thank-you routes.
- `components/ghostwriting-for-linkedin/`: CTA/UI helpers, media slots, two-step application, sticky mobile CTA/reveal behavior, tracking, booking confirmation.
- `lib/ghostwriting-for-linkedin/`: offer configuration and follower-based server qualification. Existing contact and attribution parsers are reused without modification.
- `app/api/ghostwriting-for-linkedin/apply/route.ts`: independent two-stage webhook endpoint. Server enforces `offer=ghostwriting`, stages, option validation, same-origin submission and idempotency keys. Qualification is recalculated on the server; every valid application leads to booking.
- `public/assets/ghostwriting-for-linkedin/`: sharing card, branded poster, four original LinkedIn analytics screenshots and supporting assets.
- `tests/ghostwriting-application.test.ts`, `scripts/verify-ghostwriting.mjs`, `scripts/ghostwriting-social-card.mjs`: server checks, browser verification and share-card preparation.
- `docs/ghostwriting-for-linkedin/`: supplied briefs, configuration example, media handoff and confirmation email.

Shared changes are limited to optional header CTA label/landing-link props, an optional footer CTA label, the route allowlist and sitemap. Defaults preserve the podcast offer. The previously requested podcast portrait work was also completed: 12 profiles link to their confirmed Instagram or LinkedIn, with smaller 56px desktop/44px mobile circles, original ordering/overlap, and sharper 384px WebP photographs.

## Paste these settings

1. In `lib/ghostwriting-for-linkedin/config.ts`, set `SPOTS_LEFT` to the real number remaining out of five. It is currently `null`, which hides the count. No automatic countdown runs.
2. Copy the settings in `configuration.env.example` into the hosting environment or local `.env.local`. Leave unavailable fields blank. Server settings are isolated from the podcast funnel:
   - `GHOSTWRITING_GHL_WEBHOOK_URL`: the HTTPS GHL incoming-webhook/form integration URL. Exported by the offer config as `GHL_WEBHOOK_URL`.
   - `NEXT_PUBLIC_GHOSTWRITING_META_PIXEL_ID`: Meta Pixel ID.
   - `NEXT_PUBLIC_GHOSTWRITING_LINKEDIN_PARTNER_ID`: LinkedIn Insight partner ID.
   - Four `NEXT_PUBLIC_GHOSTWRITING_LINKEDIN_*_ID` conversion IDs for ViewContent, Lead, qualified registration and Schedule.
3. In GHL, map the contact, qualification, `offer`, `stage`, application ID, attribution and tags. CRM delivery is optional. Qualified tags are `ghostwriting`, `qualified`; others get `ghostwriting`, `nurture`. Only add someone to marketing newsletters when their optional `newsletterConsent` is true.
4. The website uses the existing 30-minute Google Meet calendar for every valid application. See [the setup guide](../search-and-measurement.md) for authorization, analytics and launch checks.

## Results and remaining assets

- The results section shows four expandable LinkedIn captures and three shared founder reels featuring Adam Neumann, Sean Klitzner and Felix Rieseberg. The clips are editing examples.
- Hero and booking confirmation links open the results section until the two videos are available.
- First ghostwriting-specific client before/after impressions and written quotes remain to be supplied. They are not fabricated or presented as existing proof. Replace the interim client-content proof when three ghostwriting results are available, as instructed in the copy.
- Confirmation email's `[First name]` and `[day, time, their time zone]` merge fields need mapping in GHL.
- Optional webhook, Google authorization, tracking IDs and actual founding-spots count listed above.

Asset filenames and drop-in instructions are in `media-handoff.md`. The copy's per-deliverable dollar values and proof claims are supplied business claims; confirm the line-item values before publication as requested in the brief. No extra podcast/studio/media logos were introduced.

## Verification

- Production build and TypeScript passed.
- Changed-file ESLint passed; existing unrelated repository lint issues are unchanged.
- All six server tests passed across both offers, including 81 follower/price/revenue/readiness combinations and forced server-side offer tagging.
- Production browser checks passed: all 13 sections in order, one H1, all CTAs, metadata, direct/trailing-slash/refresh routes with UTMs, no overflow at 320–1920px, complete laptop hero at 1366×768, mobile hero CTA within two screens, two-step booking handoff, isolated attribution, confirmed-only Schedule and no duplicate booking event on refresh.
- Automated WCAG A/AA checks: zero violations on mobile/desktop landing, missing-webhook fallback and qualifying form.
- Lighthouse mobile production: **performance 96, accessibility 100**, LCP 2.7s, total blocking time 20ms, CLS 0. This measures the supplied placeholder media and empty third-party tracking IDs; rerun after final media/integrations are added.
- Podcast portrait/link/even-pair checks and all 19 existing reel-card/player social checks passed after the shared header/footer changes.

Review files: `E:/Cinemora Website/podcast-review/ghostwriting-desktop.png`, `ghostwriting-mobile.png`, `ghostwriting-browser-report.json`, `ghostwriting-lighthouse-mobile.report.html` and `.report.json`.

Reproduce with `npm.cmd run build`, `npx.cmd tsx --test tests/ghostwriting-application.test.ts tests/podcast-application.test.ts`, and `node scripts/verify-ghostwriting.mjs` after setting `PD_TOOLS_DIR` to the external review tooling folder. The local production preview is running on port 3100. No GitHub push, public publication, real contact submission, booking or email send was performed.
