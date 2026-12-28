# Cloudflare deployment

The live site is served by the Cloudflare Worker `cinemora-studios-web`.
Both `www.cinemorastudios.agency/*` and `cinemorastudios.agency/*` route to it.
The apex redirects permanently to www. The two proxied website A records use
192.0.2.1 because the Worker serves the site without an origin.
Mail records and the existing media subdomain remain unchanged.

Cloudflare is the only deployment target. The site was previously on Vercel;
that migration is finished and Vercel is no longer a fallback. See Rollback.

## Build

Run these from the site checkout.

```powershell
node scripts/cloudflare-site.mjs
node scripts/cloudflare-worker.mjs
```

The static export is in `.cloudflare/site/out`. The API bundle is
`.cloudflare/worker.mjs`. Neither directory belongs in Git.
Static builds include both landing pages and the compressed reel files.

## Deploy with the connected Cloudflare tools

1. Run `node scripts/cloudflare-assets.mjs manifest` to generate the manifest.
2. Create an assets upload session for this Worker using the Cloudflare API.
3. Save the session response temporarily as
   `%LOCALAPPDATA%/CinemoraStudio/CloudflareMigration/assets-session.json`.
4. Set CLOUDFLARE_ACCOUNT_ID and run `node scripts/cloudflare-assets.mjs`.
   The script removes the session file and returns a short-lived completion JWT.
5. Upload the bundled module with a multipart PUT to the Worker's scripts endpoint.
   Set main_module to worker.js, compatibility_date to 2026-05-01, and
   compatibility_flags to [nodejs_compat].
   Set assets.jwt to the completion JWT and assets.config to
   {html_handling: auto-trailing-slash, run_worker_first: true, not_found_handling: 404-page}.
6. Bind ASSETS as assets and INSIGHTS as the existing D1 database
   cinemora-web-insights. Bind MEDIA as r2_bucket with bucket_name
   cinemora-studios-cms-media. Preserve secret_text bindings with keep_bindings.

   `keep_bindings` only carries over the binding types it names. With
   `["secret_text"]` every non-secret binding must be declared explicitly in
   the same PUT, or it is dropped silently and the deploy still reports 200.
   The MEDIA binding was nearly lost this way. **Read the Worker's current
   bindings immediately before every deploy** and declare anything new:

   ```powershell
   # GET /accounts/<id>/workers/scripts/cinemora-studios-web/settings
   ```

   The expected set is eight: ASSETS, INSIGHTS, MEDIA and the five secrets.
   Confirm all eight again after the PUT.
7. Never commit or log OAuth credentials, refresh tokens, upload JWTs,
   or the private report key. Save Google credentials only as Worker secrets.

The required secrets are GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
GOOGLE_REFRESH_TOKEN, INSIGHTS_REPORT_TOKEN and BOOKING_SOURCE_SECRET.
The booking source key signs the referral cookie. Keep it private and preserve
it between deployments. Rotating it invalidates existing source cookies. Google uses the primary
calendar. The existing host email default is iqrarworksatcinemora@gmail.com.
Gmail sending was authorized. Tests did not send mail or create meetings.
The optional CRM webhooks remain unset, so application details are passed
to the booking page and included in the private host email on booking.

## Validation

```powershell
$env:CHECK_SITE="https://www.cinemorastudios.agency"
node scripts/verify-cloudflare.mjs
node scripts/verify-site-funnels.mjs
node scripts/verify-booking-source.mjs
```

Booking source verification covers a tagged LinkedIn arrival, a conflicting link,
Instagram referral detection and consent withdrawal. It blocks real bookings.

The funnel verification mocks the final booking, availability and measurement
requests. It checks the forms, referral attribution, reel playback,
confirmation pages and FAQ schema without creating real meetings.
Real availability and the protected D1 report were also checked separately.
The report uses 90-day aggregated counts. The machine API requires the private report key. Studio users authenticate with an email code.

## Credentials and their limits

Deploys run on a wrangler OAuth token. Two things about it have cost time:

- It expires about an hour after issue. A deploy that starts with a stale
  token fails on the assets-upload session with HTTP 401 and uploads nothing,
  so the Worker is untouched. Run `npx wrangler whoami` to refresh, then start
  the sequence again from the manifest step.
- It has no DNS permission. Reading or writing zone DNS records returns 403,
  and wrangler has no `dns` command. DNS changes, including verification TXT
  records, need the Cloudflare dashboard or a separate token with
  Zone:DNS:Edit on cinemorastudios.agency.

## Rollback

Rollback means redeploying the Worker, not leaving Cloudflare.

Worker versions are retained in the Cloudflare dashboard under
Workers & Pages → cinemora-studios-web → Deployments. Roll back by promoting a
previous version there. Bindings and secrets travel with the Worker, so a
rollback does not touch D1, R2 or the stored secrets.

If the site has to come down entirely, remove the two Worker routes
(`www.cinemorastudios.agency/*` and `cinemorastudios.agency/*`); the domain
then serves nothing rather than falling through to another host.

`cloudflare-dns-rollback.json` holds the pre-migration DNS records, which point
at Vercel (`76.76.21.21`, `cname.vercel-dns.com`). It is kept as a historical
record of what the zone looked like before the migration. **Do not restore it
expecting a working site** — it only resolves to something useful while a
Vercel deployment still exists for this project, which is no longer guaranteed.

Keep the Worker secrets, D1 database and R2 bucket intact unless intentionally
retired.

## Vercel

The old Vercel project (`cinemorastudiosofficial`) may still be connected to the
GitHub repository. If so it builds on every push and emails on failure. Those
builds fail because the API routes read secrets that now live only as Worker
secrets, and Vercel has no copy of them. The failures are expected and do not
affect the live site.

Disconnect the Git integration on that project to stop the builds and the
notifications. If the project is deleted, nothing in this repository depends on
it — but update this section and the note above so nobody treats the DNS
rollback file as a live fallback.
