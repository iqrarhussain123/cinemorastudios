# Cinemora Studio

Open the [website CMS](https://www.cinemorastudios.agency/cms) or the [analytics dashboard](https://www.cinemorastudios.agency/admin) and sign in through Cloudflare. Select **Email me a code** and enter it in the same browser within five minutes. A code can be used once, with up to five attempts. Requesting a new code replaces the previous one. The studio session expires after two hours. Cloudflare Access has a separate four-hour limit. Sign out after use on a shared computer. To revoke all sessions immediately, clear the studio_auth table in D1. The Studio routes never include customer names, email addresses or calendar details in their reports.

## Read reports

Select a date range, then narrow the report with a source, campaign, country, browser language, device or page. Entry page follows traffic through the booking journey. Event page filters to activity on that page only. Select a metric to change the trend. Column headings sort the tables. Export CSV downloads the matching daily aggregate rows.

Counts use UTC. Visits are consented sessions, including changes of campaign. A returning browser may have several visits. The booking count starts at successful website calendar creation. Browser confirmation events are discarded at ingestion in production to avoid counting the same booking twice. Previously collected counts are unchanged. Cancellations and appointments added directly in Google Calendar do not change these counts. Signed visit source takes priority for bookings. No analytics consent means an unattributed total without referral or form fields. A direct visit with consent is separate from an unattributed booking. Click rate uses appearances and may exceed 100% after repeated clicks. Starts include autoplay and exclude reel previews. Playback milestones use watched ranges. An end event is not a guarantee the viewer watched every second.

## Make your first edit

1. Open **Pages** and choose a page. The gallery uses saved cover images. The editor loads the page itself.
2. Click editable text in the preview, or use **Find text on this page** in the Content panel. Try editing a headline. Switch between Desktop, Tablet and Phone to check the wrapping. On a phone, use **Preview** and **Editor** to switch views.
3. On the homepage and both offers, open **Sections** and choose where the new content will sit. Drag the handle or use the arrow buttons to reorder added sections. You can hide a section, duplicate it, change its colors and alignment or add an entrance animation. The original site layout stays in place. On a new page or article you can arrange the entire body this way.
4. Check the **SEO** tab, save your draft and select **Publish** to review it against the live version. Only **Publish now** puts it online. Use **History** to review older versions or download a copy. Unsaved edits stay in this tab until you save. Undo and redo work within the editing session.
5. For a new campaign, use **New page**, choose a blank page or a starter layout, and pick a short address. Review the sample wording and any figures before publishing.

## Publish content

- Pages includes the homepage, selected outcomes, the two landing pages, booking panel and shared reels. Edit the supported fields, including FAQ rows, testimonials, page metadata and hero videos. Structural layouts, form validation, booking times, prices inside structured service markup and integrations stay in the source code.
- Save draft leaves the live version unchanged. Save & preview opens a private snapshot in a new tab. The editor warns before publishing. Use the version history to load a prior version, then publish it. Saving from another tab requires reopening the newer version. Restore original returns a built-in page to the current defaults.
- New pages use /pages/your-slug. Articles use /journal/your-slug and appear at /journal. Slugs stay fixed after creation. Add and reorder paragraphs, headings, quotes, links, images and videos. Published URLs are added to sitemap.xml. Unpublish removes the live route while retaining the history. Add links to custom pages where needed.
- Media stores JPG, PNG, WebP, MP4 and WebM files up to 50 MB each in R2. Use compressed files. Every uploaded file has a public URL even when attached to a draft. Keep confidential material out of the library. Saved versions protect referenced uploads from deletion. A reel override replaces both the preview and full playback source. Original files remain available. 
- Draft and version records stay in D1 until intentionally removed. The latest 100 revisions are shown. Analytics uses the existing rolling 90-day reporting period.

## Deployment and tests

Apply cloudflare/studio.sql to the existing INSIGHTS D1 database before first deployment. The tables are additive. Preserve all Worker secrets and the ASSETS, INSIGHTS and MEDIA bindings. See cloudflare-deployment.md. The static build includes scripts/cloudflare-studio.mjs. Run the site and Worker builds together after changes.

The verification script uses Node 24, Miniflare 4 installed under .cloudflare/studio-test and the existing sibling podcast-verification-tools Playwright installation. Run node scripts/verify-studio.mjs after both builds. It creates disposable local D1 and R2 stores. Outbound Google traffic is mocked. All test data stays local.
