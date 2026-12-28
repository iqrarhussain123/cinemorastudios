# Codex task: build cinemorastudios.agency/ghostwriting-for-linkedin

Attach `ghostwriting-for-linkedin-copy.md` with this prompt. Run this in its own Codex session. Do not build or change any other landing page in this session.

---

## Step 0: read the repo before you write anything

This page is built in **React**, inside the existing Cinemora website repo on GitHub. Before writing code:
1. Work out the stack: the framework (Vite, Next.js, CRA or another), the router, the styling approach (Tailwind, CSS modules, styled-components or plain CSS), the animation library, and how the site builds and deploys to Cloudflare.
2. Find the existing theme tokens, fonts, header, footer, buttons, cards and section wrappers. Reuse them. Write the page as React components in the repo's existing conventions (file layout, naming, TypeScript or JavaScript, lint rules). Don't add a second styling system or UI kit.
3. Only add a dependency if the repo has nothing that does the job, and list each one in the summary.
4. If the repo isn't React, stop and say so in the summary rather than forcing React into it.

## What you are building and why

You are adding one new landing page to the existing Cinemora Studios website: **the LinkedIn ghostwriting page**, at the exact path **/ghostwriting-for-linkedin**.

Cinemora Studios is a premium personal brand studio for founders, coaches and CEOs. It is never positioned as an "editing agency". This page has one job: get founders who know they should be posting on LinkedIn to apply for a free 7-day trial, then book a 15-minute call where we convert them to the $1,500 a month founding plan (20 posts a month in their voice). The founding price ends after 5 clients, then goes to $1,800. That deadline is real and is the main reason to act now.

Traffic will arrive cold, from cold emails, LinkedIn DMs, comments and later ads, by direct link to **cinemorastudios.agency/ghostwriting-for-linkedin**. So the page has to work on its own: someone who has never heard of Cinemora should understand the offer, trust it and apply within 2 minutes.

How the page sells, in order. Keep this logic intact; it's why the sections are in this order:
1. **Qualify in line one**, so the right buyer feels "this is for me" and the wrong one leaves.
2. **Promise the outcome** in the headline, with time and effort removed.
3. **Prove it** straight away with real names and numbers.
4. **Name the pain**, then show **the mechanism**: why our way works when AI tools and freelancers don't.
5. **Stack the value**, so the price looks small next to it.
6. **Remove the risk** with the free first step and the guarantees.
7. **Real scarcity:** a limited number of spots, edited by hand, never faked.
8. **One action everywhere:** the CTA "Start my free 7-day trial". It always opens the application, never a plain contact form.

## Copy

The attached `ghostwriting-for-linkedin-copy.md` is the only source of copy. Use it word for word, in the section order it gives (1 to 13). Rules:
- Bold section labels like "**2. Hero**" and lines starting "Builder note" are instructions to you, not page text.
- Text in [square brackets] is a placeholder still being collected. Render it as a visible, clearly marked placeholder in development, and list every one in the final summary. Never invent names, numbers, quotes or logos to fill one.
- **No video yet.** The videos are being produced separately. Build a `VideoPlaceholder` component everywhere a video goes: the hero VSL (16:9), testimonial videos and founder reels (9:16). It shows a branded poster: the dark green background, a soft play icon, the label "Video coming soon" in development only, and the right aspect ratio, so the layout won't shift later. Make it take a `src` prop, so once `/assets/ghostwriting-for-linkedin/vsl.mp4` exists, dropping the file in swaps the placeholder for a real player with no code change. In production with no file, show the poster with the headline under it, never a broken player.
- Never show a podcast, studio or media brand name or logo, except where the copy itself names it.

## Look and feel: the UI bar

The bar is the heavy, direct-response pages we studied: MediaScaling, Everything Done For You, The Media Engine, Hook Point, Builderz, Lumina Clippers, Bridgeight and Acquisition.com. What they share, and what this page must do:
- **One long page, one action.** Reuse the site header, but on this page show only the logo and the CTA button, with no nav links away. Keep the site footer. Every section ends in the same CTA, "Start my free 7-day trial".
- **Above the fold:** qualifier line, outcome headline, subheadline, video, CTA and a one-line risk reversal under the button, all visible on a laptop without scrolling.
- **Proof before pitch:** real names, faces and numbers straight after the hero, then again after every claim.
- **Big numbers and short lines.** Headlines of 8 words or fewer where the copy allows, with numbers set large in a heavier weight.
- **Alternating section rhythm:** dark green, then a lighter cream or sage section, so a long page never feels like one block.
- **Value stack as a receipt:** each line with its value, the total struck through, the real price landing last and largest.

**Brand tokens**, from the live cinemorastudios.agency. Use the repo's own tokens if they exist; these are the values to match:
- Deep green `#092E2B` (main dark background), green `#0F3834` (panels, cards, primary buttons), near-black `#111111`.
- Cream `#F7F3E7` and `#F3F0DE` (headlines on dark, light section backgrounds).
- Sage `#BED0B6` and `#DFE8D3`, light sage `#E6EDDF` and `#EEF3E9` (accents, highlights, light sections).
- Font: **Manrope** only. Display headlines weight 400 with very tight tracking (the site's hero uses about -0.065em), numbers 600, body 400 at 17–18px with 1.6 line height.
- Buttons as on the site: a filled green primary and an outline secondary, rounded the way the site's buttons are.

**Craft:**
- Generous whitespace: about 120px between sections on desktop and 72px on mobile. Max content width around 1200px, and 680px for long text.
- Subtle motion only, respecting `prefers-reduced-motion`: fade and rise on scroll, numbers counting up, a soft hover lift on cards. No parallax gimmicks, no confetti, no fake live popups.
- Real hierarchy: one H1, H2 per section, and no section with more than one primary button.
- Mobile first. Most clicks come from phones via email and LinkedIn. At 375px the headline, video and CTA sit within the first two screens, with no horizontal scroll and tap targets of at least 44px. Add a sticky bottom CTA bar on mobile once the hero has scrolled away.
- Accessible: colour contrast AA or better, alt text on every image, labelled form fields, and keyboard-usable modal, accordion and video.

## Components the copy needs

- Sticky top bar with the spots line. The spots number comes from one config value (`SPOTS_LEFT`) that Iqrar can edit in one place. It never counts down by itself.
- Comparison table, value stack table (total struck through, then the real price in bold), FAQ accordion, and for-you / not-for-you blocks side by side on desktop.
- Client cards with photo, name, title, before → after numbers and quote, plus LinkedIn and Instagram icons (LinkedIn first) that open the client's real profile in a new tab. Data and links are in the copy file.
- A video testimonial grid: 3 columns on desktop, 1 on mobile, lazy-loaded, tap to play, muted by default.
- A proof block showing Iqrar's own LinkedIn analytics: the screenshots go in `/assets/ghostwriting-for-linkedin/analytics/`, with the numbers from the copy file counting up beside them.
Put assets under `/assets/ghostwriting-for-linkedin/` (photos, reels, testimonials, poster). Use neutral placeholders for anything missing.

## The application funnel

Every CTA opens a 2-step application. It can be a modal or an /apply step under this page, whichever fits the codebase:
1. **Step 1:** name, email and LinkedIn or Instagram URL. Send this to GoHighLevel straight away, so the lead is saved even if they drop off.
2. **Step 2:** the qualifying questions in the copy file's "Application form" section, for this page only.
3. **Routing**, using the rules in the copy file:
   - Qualified: show the GoHighLevel booking calendar for a 15-minute call.
   - Not qualified: show the short thank-you message and tag the lead "nurture". No calendar.
4. **After booking:** a "You're booked" page with the thank-you copy from the file.

Send a hidden field `offer=ghostwriting` and pass any UTM parameters and the referrer through to GoHighLevel. Read the GHL webhook/form URL and calendar embed URL from config (`GHL_WEBHOOK_URL`, `GHL_CALENDAR_URL`). If you don't have their values, leave them empty, make the form fail gracefully with a mailto link to iqrar@cinemorastudios.agency, and say so in the summary.

Tracking: add placeholders for the Meta Pixel and the LinkedIn Insight Tag, firing `ViewContent` on load, `Lead` on step 1, `CompleteRegistration` on qualified step 2 and `Schedule` on booking.

## The URL must work from any link

- The page must load on a direct visit, on a refresh and from a link in an email, at exactly `/ghostwriting-for-linkedin`. Make it work with and without a trailing slash, and keep query strings (for example `?utm_source=email`) intact.
- Work out how this repo builds and deploys. Code is on GitHub and the site is served through Cloudflare. Make whatever in-repo routing or config changes that setup needs so this path is served correctly. Don't ask Iqrar to configure routing by hand.
- Don't touch DNS, the domain registrar (Hostinger) or Cloudflare account settings outside the repo. Don't change existing pages, global styles or another landing page. If something shared truly has to change, keep the change minimal and list it.
- Set this page's title, meta description and Open Graph tags from its headline and subheadline. Add the page to the sitemap, if the site has one.

## Done means

- It is built as React components in the repo's own conventions, with no second styling system.
- Every video spot shows the branded placeholder with no layout shift, and a dropped-in `vsl.mp4` replaces it with no code change.
- `/ghostwriting-for-linkedin` runs locally and in a preview build, matches the copy file section by section, and has no horizontal scroll at 375px.
- Every CTA opens the 2-step form. A test submission reaches the configured GHL endpoint, or fails gracefully if none is set. Qualified answers show the calendar and unqualified ones don't.
- Lighthouse mobile: performance 90+, accessibility 95+.
- Finish with a short summary: files added or changed, how the route is served, every placeholder still on the page, and exactly what Iqrar has to paste (the GHL URLs, pixel IDs, the spots number) and where.
