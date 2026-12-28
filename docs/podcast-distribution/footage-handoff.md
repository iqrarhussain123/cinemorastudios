# Podcast footage handoff

All 12 provided originals remain untouched and are ignored by Git. Web files are in `public/assets/shared/reels/`. No media has been uploaded or pushed. Each full file is H.264/AAC, 720×1280, with faststart; previews are silent 540×960 loops. Original total: 456.7 MB; full web versions: 47.1 MB (90% smaller).

| Clip | Full MP4 | Preview MP4 | Poster WebP |
|---|---:|---:|---:|
| adam-neumann | 2.72 MB | 265 KB | 19 KB |
| sean-klitzner | 5.27 MB | 338 KB | 15 KB |
| felix-rieseberg | 4.38 MB | 181 KB | 33 KB |
| john-stankey | 5.37 MB | 245 KB | 22 KB |
| bryan-leach | 3.11 MB | 297 KB | 23 KB |
| seth-sternberg | 3.01 MB | 303 KB | 19 KB |
| david-clark | 3.86 MB | 144 KB | 23 KB |
| anjney-midha | 4.62 MB | 306 KB | 30 KB |
| imran-younis | 2.60 MB | 302 KB | 20 KB |
| tim-advice | 4.80 MB | 251 KB | 21 KB |
| tim-coach-reaction | 5.16 MB | 271 KB | 40 KB |
| alycia-chapman | 2.21 MB | 240 KB | 19 KB |

Founder wall: Adam, Sean, Bryan, John, Felix, Anjney, Seth, David, in that order. Two equal desktop/tablet columns form four complete pairs; the horizontal mobile swipe row remains. Case-study cards form three equal pairs: Tim + Steph Gorton; Seth + Alycia; Imran + Sean. Each outer card contains one reel; no card spans both columns or leaves an orphan. Narrow mobile screens use one readable column. The five-free-reels visual uses Imran, Seth, Felix, Bryan, Adam.

Tim reaction poster was changed from the suggested 26s (a title slide) to 35s (face visible); its preview uses 8–13s. Other supplied poster and preview timings were inspected in `footage-frame-review.png`. Full video content and audio remain intact. All card previews now use the complete source frame with object-fit: contain, centered positioning and no transforms, per Iqrar’s latest request. The opaque bottom mask and all per-clip zoom/crop rules have been removed. Play buttons sit beside names. Full playback preserves the original edit in a larger responsive dialog with a desktop details panel and a mobile stacked layout. Names and view counts embedded in clips are never restated as Cinemora results.

Encoding targets the smaller of 5.5 MB and 78% of the source size, capped at 2 Mbps. For long clips and already-efficient sources, the requested 1.5–2.5 Mbps would exceed the size budget or increase the original file size, so their bitrate is lower. Every resulting full MP4 is smaller than its source and under 6 MB.

No WebM was added: the current website uses MP4. No video library or runtime dependency was added. Native video, IntersectionObserver and a shared three-preview pool manage playback. Reduced-motion visitors see posters; full playback opens in a native modal with sound, controls, Escape/backdrop/close support and focus return. Preview sources detach off screen; opening a full player suspends previews.

Remaining: hero VSL, all three actual video testimonials (these reels are not testimonials), the thank-you case-study video, written client quotes, Imran before/after/retention metrics, capacity count, and GHL/tracking configuration listed in README.md. Ghostwriting is explicitly deferred by Iqrar and was not created or changed. Generated files are ready for the existing R2 media workflow when deployment is authorized; the local preview serves them locally.

The five-reel offer row is now driven by normal downward page scrolling. It pins while the track advances to the last card, then releases to normal page flow. There is no horizontal scrollbar or wheel-event interception. Reduced-motion and short-screen visitors get a static grid. Keyboard focus brings off-screen cards into view. Founder, client and offer cards have been widened, as has the opened player. Full-frame checks cover all 18 card instances and all 12 unique full videos.

The former unspecified tech-founder card is now a complete Seth Sternberg/Honor reel card using supplied footage. All 19 reel instances and their opened players have platform-labeled social links: LinkedIn for 11 named people, Instagram for seven matched accounts. The reaction reel's person was identified by Iqrar as Steph Gorton: visible naming, description and Instagram now refer to Steph, with no Tim links. Its existing `tim-coach-reaction` asset slug is retained to avoid re-encoding or duplicating files. No unconfirmed LinkedIn is supplied for Steph. See social-profile-audit.md for the exact profile registry and source evidence.

The stationary proof portraits include all 12 named people, in the original order. Latest revision replaces the blurry reel crops with sharper professional/public portraits and compresses all avatars as 384px quality-92 WebP. Display size is deliberately small: 56px desktop/44px mobile; two equal rows of six below 641px. Each portrait is a keyboard-accessible new-tab link to that person's confirmed Instagram, or LinkedIn for the five with no confirmed Instagram. The original overlap is preserved. Total image size: 274,884 bytes. The caption distinguishes clients and creators featured in the work. Sources, crops and byte sizes are recorded in portrait-sources.json.
