# Podcast distribution — local handoff

This is the complete local implementation of `/podcast-distribution`, based on the supplied `build-brief.md` and `copy.md`. Nothing has been pushed or published. See [the current booking and measurement plan](../search-and-measurement.md).

## Run and review

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3100
```

Open `http://127.0.0.1:3100/podcast-distribution`. For editing, use `npm.cmd run dev -- --port 3100` instead.

## How it fits the existing website

- Next.js 16 App Router, React 19, TypeScript, existing Manrope and plain CSS. No UI kit, animation library, runtime dependency, or package-lock change was added.
- `app/podcast-distribution/page.tsx`: complete page copy, section order, proof, founder wall, case studies, receipt, guarantees, process, fit, FAQ and repeated CTAs.
- `app/podcast-distribution/podcast-distribution.css`: route-scoped styles; desktop/mobile layouts, reduced motion and accessible focus states.
- `components/podcast-distribution/`: media slots, social links, application, tracking, mobile CTA and confirmation bridge.
- `lib/podcast-distribution/config.ts`: capacity, verified social links, founder cards and private integration configuration.
- `lib/podcast-distribution/application.ts`: shared validation and server-side qualification rules.
- `app/api/podcast-distribution/apply/route.ts`: two-stage validated server-to-server lead handoff. No email is sent by this endpoint.
- `/podcast-distribution/apply`: the application; `/podcast-distribution/thank-you`: post-booking next steps.
- Existing header and footer have optional `applicationHref` props. Existing callers render as before. This page's header has only the logo and application CTA. Footer booking CTAs also lead to this application; footer section links lead to the original homepage.
- `proxy.ts` now allows this route and its children instead of redirecting them home. Normal Next.js trailing-slash canonicalization preserves query strings. The existing sitemap includes the public landing page; application and thank-you pages are noindex.

The repository contains a normal Next.js build and R2 media-upload scripts, but no checked-in Cloudflare Pages/Workers deployment adapter, Wrangler config, CI deployment workflow, or hosting-project configuration. The new route uses the same runtime as the existing `/booking` and API routes. No hosting migration, DNS change, account setting, or invented Cloudflare deployment configuration was introduced. A local production build is verified; a hosted Cloudflare preview is still pending the later deployment stage.

## What Iqrar needs to paste

1. Copy `env.example` here to `.env.local` in the repository root, then populate:
   - `GHL_WEBHOOK_URL`: a private HighLevel inbound workflow webhook that accepts JSON POSTs. This must be the webhook endpoint, not the URL of a rendered HTML form.
   - `NEXT_PUBLIC_META_PIXEL_ID`: numeric Meta Pixel ID, if used.
   - `NEXT_PUBLIC_LINKEDIN_PARTNER_ID`: numeric Insight Tag partner ID, if used.
   - `NEXT_PUBLIC_LINKEDIN_VIEW_CONTENT_ID`, `NEXT_PUBLIC_LINKEDIN_LEAD_ID`, `NEXT_PUBLIC_LINKEDIN_QUALIFIED_ID`, `NEXT_PUBLIC_LINKEDIN_SCHEDULE_ID`: the corresponding numeric LinkedIn conversion IDs, if used. A partner ID alone does not define these conversion events.
2. Edit `SPOTS_LEFT` in `lib/podcast-distribution/config.ts` to the real remaining capacity (0 is supported). It starts as `null`, hiding the count. `CAPACITY_MONTH` starts as the supplied `January`. Both are hand-maintained; nothing counts down.
3. Add missing **verified** social links to `socialProfiles` in that config. Never replace missing links with guesses or a generic homepage.
4. Supply the media listed below. Rebuild after adding files. Public tracking IDs are bundled at build time, so rebuild after changing them too.

### HighLevel workflow wiring

The application makes two requests with the same `applicationId` and email:

- `stage=contact`: immediately create/update the contact with `name`, `email`, `socialUrl`, `offer=podcast`, `utm`, `referrer`, `landingPage`, and tags `podcast`, `application-started`.
- `stage=qualification`: update that same contact with `product`, `offerPrice`, `episodes`, `revenue`, `readiness`, `qualified`, `newsletterConsent`, and tags `podcast` plus either `qualified` or `nurture`.

Map these fields in the inbound workflow, upsert by email/application ID, and apply the supplied tags. `X-Idempotency-Key` is sent as `applicationId:stage`; the workflow should deduplicate repeat deliveries using that key or the same application ID and stage. The site cannot create workflows or custom fields without account credentials. A successful webhook response is only an acknowledgement; verify the actual CRM record when the URL is supplied.

Qualified means offer price $1,000+, 2+ podcast episodes per month, monthly revenue $10K+, and readiness `Yes` or `In the next 3 months`. These rules run on the server. The LinkedIn-follower/ghostwriting question is intentionally absent. All applicants proceed to the 30-minute calendar. A newsletter subscription should only be created when `newsletterConsent=true`; otherwise keep the nurture tag for follow-up without enrolling in a newsletter.

The optional CRM receives both steps when configured. Both paths continue to the existing booking page. The Google Calendar response triggers the confirmation page and the private host notification. See [the setup guide](../search-and-measurement.md).

## Footage and remaining media

The supplied footage update is complete for the podcast page. See `footage-handoff.md` for every generated file size and placement, and `footage-manifest.json` for exact encoding details. Twelve full videos, twelve silent loops and twelve posters are in `public/assets/shared/reels/`. Eight founder cards, six case-study cards (including Steph Gorton), and five offer cards use the shared `ReelCard` component. The stationary proof portraits remain separate.

The originals are preserved and Git-ignored. No external hosting upload has occurred. Web versions are prepared for the existing R2 workflow at the later deployment stage. The ghostwriting page is explicitly deferred.

Still missing under `public/assets/podcast-distribution/`: `vsl.mp4`, `testimonials/tim-frey.mp4`, `testimonials/alycia-chapman.mp4`, `testimonials/imran-younis.mp4`, and `case-study.mp4`. Matching optional `.vtt` caption files can be supplied. Rebuild after adding them. Reels have deliberately not been presented as testimonials. The hero and booking confirmation link to the case studies until their videos exist. Video testimonials appear only when their files are present.

The trusted-row avatars were downloaded/reused and compressed to 192px WebP. `portrait-sources.json` records their origin. `social-card.png` is the Manrope sharing card.

## Results and launch dependencies

- Remaining monthly capacity is optional.
- The stationary overlapping portrait row includes all 12 named people, including Steph Gorton, in the original order. Every face opens its confirmed Instagram, with LinkedIn as the fallback for five people. Latest requested size: 56px desktop/44px mobile, with two rows of six below 641px. Blurry reel-frame crops were replaced with named professional/public portraits, encoded as 384px WebP at quality 92 (274,884 bytes total). The caption says “Clients and creators featured in our work.” See `portrait-sources.json` for sources, crops and compression sizes; `scripts/prepare-podcast-portraits.mjs` reproduces the assets.
- The unspecified tech-founder placeholder now carries the Adam Neumann reel, his WeWork and Flow title and a factual production description. No result numbers or quote were invented. The slot previously held a Seth Sternberg clip; it was withdrawn with the Bryan Leach clip because both carried another show's burned-in logo.
- Tim Frey and Alycia Chapman have direct excerpts from the existing site testimonials in components/testimonials-section.tsx. Imran Younis’s card describes the 29-second edit and its animated UK and Dubai portfolio graphic. No views or retention figures were supplied.
- Social profiles are populated for all 12 named people: LinkedIn for 11, Instagram for seven matched accounts. The five unconfirmed Instagram accounts remain omitted. Steph Gorton's card and player link to her confirmed Instagram; no matching LinkedIn was found. See social-profile-audit.md for links and evidence.
- Founder-wall media is now complete: eight real reels with posters. Founder appearances use “Reel we produced featuring”; only the four named clients are treated as clients.
- Three video testimonials, hero VSL and thank-you case-study video/link.
- Google Calendar and Gmail authorization. Optional CRM webhook and mapping.
- Optional Meta Pixel, LinkedIn partner ID and four LinkedIn conversion IDs.
- Email merge-field replacements for first name and appointment date/time/timezone.
- Confirm the supplied results, permission to use quotes/portraits, line-item single-item prices supporting the $5,200 total, and written delivery guarantee before publication. These claims came from the supplied copy; they were not independently verified or invented.

Social buttons are labeled LinkedIn/Instagram and shown only when a researched link exists; no placeholder icons or guessed destinations remain. Missing photos show neutral initials, not invented photos.

## Verification

```powershell
npx.cmd tsx --test tests/podcast-application.test.ts
npx.cmd eslint app/podcast-distribution app/api/podcast-distribution components/podcast-distribution lib/podcast-distribution tests/podcast-application.test.ts scripts/verify-podcast-distribution.mjs scripts/podcast-social-card.mjs components/site-header.tsx components/site-footer.tsx proxy.ts app/sitemap.ts
npm.cmd run build
```

`scripts/verify-podcast-distribution.mjs` runs responsive, route, application, analytics and WCAG A/AA browser checks. It uses controlled mocks for webhook/calendar success so no real contact or appointment is created. Optional review tooling is installed outside this repository, not as a site dependency:

```powershell
npm.cmd install --prefix ../podcast-verification-tools --no-package-lock playwright @axe-core/playwright lighthouse
$env:PD_TOOLS_DIR = 'E:\Cinemora Website\podcast-verification-tools'
$env:PD_REVIEW_DIR = 'E:\Cinemora Website\podcast-review'
node scripts/verify-podcast-distribution.mjs
```

The repository-wide lint command also checks existing files and currently reports pre-existing errors in `app/privacy-policy/page.tsx`, `app/terms-of-service/page.tsx`, `components/booking/TimeSlotList.tsx`, and `components/offer-section.tsx`, with existing unused-variable warnings in `components/lazy-video.tsx` and `scripts/upload-to-r2.mjs`. Those unrelated files were left as requested. See `verification.md` for final results.
