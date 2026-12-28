# Codex task: add the real client footage to both landing pages

Run this **after** both pages are built: `/podcast-distribution` and `/ghostwriting-for-linkedin`. Attach the folder `C:\Users\Iqrar Hussain\Downloads\Landing Page Videos` (12 videos) and Iqrar's LinkedIn analytics screenshots. One Codex session can do both pages, because this task only changes footage.

---

## Your task

Both landing pages are built with `VideoPlaceholder` components and neutral placeholder images. Replace them with the real client footage below. **Leave the hero VSL as a placeholder on both pages.** The VSLs are still being produced and will be dropped in later as `/assets/<page>/vsl.mp4`. Don't change the copy, section order, form, routing or styling, except where a section needs a small layout change to fit real video.

## Step 1: prepare the files for the web

The originals are too heavy for a landing page (two of them are 4K and over 100 MB). Never ship them as they are. For each file:
1. Copy it into the repo's asset folder under a clean name (table below). Use `/assets/shared/reels/` if both pages use the clip.
2. Encode a web version: 720x1280, H.264 MP4, AAC audio, `-movflags +faststart`, about 1.5–2.5 Mbps, under about 6 MB each. Add a WebM (VP9) version too if the repo already serves WebM.
3. Make a **preview loop**: the clip's best 4–6 seconds, muted, 540x960, under 1 MB. This is what autoplays in the card.
4. Make a **poster**: a sharp JPG/WebP of the face at its best moment, 540x960, under 80 KB.
5. Don't commit the originals. If the repo uses Git LFS or an external host for media, follow that pattern instead.

Check every suggested moment yourself by pulling frames with ffmpeg. The times are approximate.

| Clean name | Original file | Name and one-line title shown on the card | Preview loop (approx.) | Poster (approx.) |
| --- | --- | --- | --- | --- |
| `adam-neumann` | Adam Neumann, co-founder of WeWork and Flow.mp4 | Adam Neumann, co-founder of WeWork and Flow | 10–15s | 12s |
| `sean-klitzner` | Did This Creative For Sean Klitzner ….mp4 | Sean Klitzner, co-creator of Beast Games | 33–38s | 4s |
| `felix-rieseberg` | Felix Rieseberg at SiliconValleygirlpodacst.mp4 | Felix Rieseberg, builds Claude Cowork at Anthropic | 0–5s | 8s |
| `john-stankey` | AT&T CEO John Stankey at semafor.mp4 | John Stankey, CEO of AT&T | 14–19s | 16s |
| `bryan-leach` | notanotherceo with Bryan Leach .mp4 | Bryan Leach, founder and CEO of Ibotta | 5–10s | 12s |
| `seth-sternberg` | notanotherceo with Seth Sternberg.mp4 | Seth Sternberg, co-founder and CEO of Honor | 1–6s | 2s |
| `david-clark` | VenCap CIO David Clark at 20vchq.mp4 | David Clark, CIO of VenCap | 0–5s | 10s |
| `anjney-midha` | Anjney Midha at 20vchq.mp4 | Anjney Midha, general partner at Andreessen Horowitz (a16z) | 0–5s | 10s |
| `imran-younis` | Let me start with the truth ….mp4 | Imran Younis, co-founder of Zendor, Dubai | 15–20s | 17s |
| `tim-advice` | biggest advice by tiim.mp4 (4K) | Tim Frey | 8–12s | 9s |
| `tim-coach-reaction` | tim's wife reacting.mp4 (4K) | From Tim Frey's account | 0–5s | 26s |
| `alycia-chapman` | for Alycia Champan.mp4 | Alycia Chapman, founder of a podcast strategy and production company | 0–5s | 15s |

## Step 2: the reel card component

Build one `ReelCard` component (or extend the existing card) and use it everywhere:
- 9:16, rounded corners like the site's cards, a soft shadow, and the poster shown first.
- **Preview:** the muted preview loop autoplays only while the card is on screen (IntersectionObserver), with `playsinline`, and pauses off screen. With `prefers-reduced-motion` turned on, show the poster only.
- **Tap or click:** opens a lightbox that plays the full web version with sound and native controls. Esc, the close button and a tap outside close it, and focus returns to the card.
- **Below the card:** name in cream, one-line title in sage, Manrope. For clients, add LinkedIn and Instagram icons (LinkedIn first) linking to their profiles, as in the copy files.
- **Labels:** founder-wall cards say "Reel we produced featuring". Only Sean Klitzner, Tim Frey, Alycia Chapman and Imran Younis can be labelled as clients.
- **Performance:** lazy-load everything below the fold (`preload="none"` and a poster), and never load more than 3 videos at once. Lighthouse mobile must stay at 90+ for performance and 95+ for accessibility.
- **Third-party branding:** some reels have show logos burned into a corner (Semafor/PwC, Silicon Valley Girl, Not Another CEO, amp). In the cards, use `object-fit: cover` with a slight scale (about 1.1) and an offset `object-position` so the logo is cropped out. Never write a show, podcast or studio name in page text.

## Step 3: where the footage goes

### /podcast-distribution

| Section | Footage |
| --- | --- |
| Hero VSL | **Keep the placeholder.** Don't touch it. |
| Founder wall (right under the proof strip) | 8 cards in this order: Adam Neumann, Sean Klitzner, Bryan Leach, John Stankey, Felix Rieseberg, Anjney Midha, Seth Sternberg, David Clark. That's 4 columns on desktop, 2 on tablet, and a horizontal swipe row on mobile with the next card peeking in. |
| Client results / case study cards | Tim Frey card: `tim-advice`, then `tim-coach-reaction` as a second reel in the card. Alycia Chapman card: `alycia-chapman`. Imran Younis card: `imran-younis`. Sean Klitzner card: `sean-klitzner`. |
| Video testimonial grid | No client testimonial videos yet. Keep the placeholders and list them as missing. Don't fill this grid with the reels above, because those reels aren't testimonials. |
| "5 free reels" offer section | A row of 5 small muted preview loops (Imran, Seth, Felix, Bryan, Adam) as a visual for "5 finished reels from one episode". |

### /ghostwriting-for-linkedin

| Section | Footage |
| --- | --- |
| Hero VSL | **Keep the placeholder.** |
| LinkedIn analytics proof block | Iqrar's analytics screenshots, in `/assets/ghostwriting-for-linkedin/analytics/`. Show them in rounded frames with soft shadows, with the numbers from the copy file counting up beside them: 121,000+ impressions (up 64%), 67,000 members reached, 82% out-of-network, one post over 80,000, top cities London, New York and San Francisco. Blur other people's names and messages. |
| Iqrar's profile | Open https://www.linkedin.com/in/cinemorastudios/ (Iqrar Hussain's personal profile, about 1,080 followers) and capture the profile header and profile photo. Show the header above the analytics as "Our own LinkedIn", with the photo and "Iqrar Hussain, Founder, Cinemora Studios" beside the founder's note or guarantee section. If LinkedIn shows a sign-in wall, don't try to get around it. Leave a placeholder and ask Iqrar for the screenshots in your summary. |
| Client proof | Imran Younis card with `imran-younis` (his long-form talk turned into personal-brand content), and the Tim Frey and Alycia Chapman cards with their reels. |
| Founder wall | Not on this page, unless the copy file has one. Don't add sections. |

## Rules

- No new copy. Names and titles come from the table above and the copy files.
- Never show the view counts inside a client's reel as Cinemora's results. For example, Alycia's reel shows her own client's views.
- Reuse the repo's existing components and styling. Don't add a video library if a native `<video>` element does the job.
- Don't touch the hero VSL slots, the form, the GoHighLevel set-up or the routes.

## Done means

- Every placeholder on both pages is replaced, except the two hero VSLs, the testimonial grid, and anything blocked by LinkedIn's sign-in wall.
- No layout shift when videos load, and no horizontal scroll at 375px.
- Lighthouse mobile is still 90+ for performance and 95+ for accessibility on both pages.
- Your summary lists: the files added and their sizes, which clip is in which section, and every placeholder still left.
