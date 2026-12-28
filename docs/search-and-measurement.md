# Cinemora search and conversion plan

## What people are looking for

I compared worldwide Google Web Search interest over the past 12 months on December 27, 2026. Google Trends scales each comparison separately. These figures describe relative interest within a set. A rounded zero can mean too little data to measure.

| [Founder content comparison](https://trends.google.com/trends/explore?date=today%2012-m&q=LinkedIn%20ghostwriting,LinkedIn%20ghostwriter,personal%20branding,podcast%20clips,podcast%20editing&hl=en) | Average index |
| --- | ---: |
| Personal branding | 29 |
| Podcast editing | 4 |
| Podcast clips | 2 |
| LinkedIn ghostwriting | 1 |
| LinkedIn ghostwriter | 0 |

| [Podcast comparison](https://trends.google.com/trends/explore?date=today%2012-m&q=podcast%20editing,podcast%20clips,podcast%20repurposing,podcast%20marketing,podcast%20distribution&hl=en) | Average index |
| --- | ---: |
| Podcast marketing | 46 |
| Podcast distribution | 17 |
| Podcast editing | 14 |
| Podcast clips | 7 |
| Podcast repurposing | 1 |

Google Trends also showed rising related queries for podcast marketing services and agencies. The narrower LinkedIn-only comparison was rate-limited. The first comparison and Google’s US-English suggestions were available. Suggestions identify language people use, without proving sales intent or monthly volume.

### LinkedIn ghostwriting

Target founders looking to hire a writer. Google’s suggestions included [LinkedIn ghostwriting for founders and services](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=linkedin%20ghostwriting), [ghostwriter cost](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=linkedin%20ghostwriter) and [LinkedIn personal branding strategy and agency](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=linkedin%20personal%20branding). Job seekers and people buying courses have a different goal.

Pricing and service pages from [Founder Feed](https://founderfeed.co/pricing/) and [Haamu](https://www.haamu.io/linkedin-ghostwriting-agency) help illustrate what a buyer can compare. Cinemora’s page explains interview time, writing samples through a trial, publishing, profile work and fees. The strongest next addition would be an approved example pairing a short interview excerpt with the post that came from it. Distinguish the founder’s own analytics from client results.

### Podcast marketing

Target people who already record interviews and want [social clips](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=podcast%20clips) or [a repurposing agency](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=podcast%20repurposing). Podcast distribution searches also surfaced publishing platforms. The page now distinguishes editing and social distribution from hosting and RSS syndication. [Reformat Studio](https://reformatstudio.com/) and [ClippedMe](https://clippedme.com/) are relevant examples of service positioning. Use the actual reel library, turnaround, sample offer and pricing to demonstrate value. Avoid unsupported rankings and promises of viral performance.

## Indexing

The public service URLs redirected to the homepage during this check. Publish the two pages and their internal links together. Confirm the final addresses return 200 with self-referencing canonicals, visible questions, one matching FAQ graph and no robots block through the live CDN. The [sitemap](https://www.cinemorastudios.agency/sitemap.xml) should list six canonical pages. In the verified Google Search Console property, submit the sitemap and inspect both service URLs. Request indexing once for each URL and monitor coverage. [Google explains that recrawling can take time](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Sitemap inclusion cannot guarantee indexing or rank.

Google recommends [useful original content and crawlable structure for AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). [OpenAI’s crawler guide](https://developers.openai.com/api/docs/bots) distinguishes OAI-SearchBot from GPTBot. Keep search crawlers able to access the actual pages. Review any CDN rules separately. The short llms.txt file is an extra directory. It is optional. The FAQ data matches what visitors can read.

## Booking and measurement setup

Both applications lead to the existing 30-minute Google Meet calendar. The same-tab handoff keeps answers out of URLs and stops accepting the draft after an hour. The optional CRM webhooks still receive the two stages and fit tags when configured. Missing CRM access means unfinished applications may be lost. The confirmed appointment sends a private host email with the answers and Meet link. CRM availability and delivery of reminder emails are separate from booking confirmation.

During development the live availability endpoint returned HTTP 502. The local calendar credentials returned HTTP 401. Restore the Google Calendar connection and Gmail sending authorization in the host environment before sending traffic. Use the existing OAuth setup in scripts/get-refresh-token.ts privately and keep all Google secrets out of source control. Check GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, optional GMAIL_REFRESH_TOKEN and ALERT_EMAIL. Confirm availability and host delivery after reauthorization. The simulated tests create no appointments.

For production, open the [private dashboard](https://www.cinemorastudios.agency/admin). Cloudflare D1 retains aggregate reports for 90 days. Visits, approximate country, language, device, campaign, click and video reports depend on analytics consent. Browser activity can be blocked or spoofed. Booking counts come from confirmed calendar creation. Cloudflare Access and a studio session are required for reports. The public analytics endpoint accepts writes only.

Only consenting visits appear. Metrics include page and control placement, video clicks, starts, milestones, completions, scroll depth, active page time, booking steps and errors. Muted looping previews are excluded from starts. A click can repeat. Counts of controls observed at least half visible are approximate. The last internal booking or application button is attributed within the current visit. Direct arrivals and some in-app browsers may lose referral information. Never put personal information in [campaign tags](https://support.google.com/analytics/answer/10917952?hl=en).

### Campaign links for after publication

- [Instagram bio to ghostwriting](https://www.cinemorastudios.agency/ghostwriting-for-linkedin?utm_source=instagram&utm_medium=organic_social&utm_campaign=founder_posts&utm_content=bio)
- [Instagram story to podcast reels](https://www.cinemorastudios.agency/podcast-distribution?utm_source=instagram&utm_medium=organic_social&utm_campaign=podcast_reels&utm_content=story)
- [LinkedIn profile to ghostwriting](https://www.cinemorastudios.agency/ghostwriting-for-linkedin?utm_source=linkedin&utm_medium=organic_social&utm_campaign=founder_posts&utm_content=featured)

### First decisions to make with data

1. Compare search queries and impressions in Search Console with organic visits and bookings by landing page. Review each service separately after 28 days.
2. Compare CTA clicks against appearances and confirmed bookings. A popular button with few bookings may promise something different from the next screen.
3. Compare reel clicks, starts and 25% watch milestones. Investigate loading problems when clicks exceed starts. Test one opening line at a time when most viewers leave early.
4. Compare contacts, applications, time selections and confirmations. Inspect calendar errors before changing the offer. Compare mobile and desktop separately.
5. Compare two tagged creatives with the same audience and offer. Use the booking rate as the main outcome. Record the dates, what changed and sample size. A handful of bookings is weak evidence.

## Caching

Public offer assets may reuse a cached copy for one day and revalidate in the background. Version a media URL when replacing an asset that needs immediate visibility. Keep calendar availability, application responses, contact details and the report out of shared caches. [HTTP caching guidance](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) covers the difference between public assets and personalized responses.
