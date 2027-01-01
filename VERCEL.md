# Vercel setup

Use Next.js, repository root, Node 24 and the default build command. The production URL is https://bettercallsim.co.uk (Vercel preview/deployment host: https://better-call-sahota.vercel.app).

No database, migration, scheduled cleanup or Calendly integration is required. PDF reports are generated locally in the visitor's browser. Calculator answers and the optional name are not posted to the server. The PDF is not emailed or archived.

Enquiries are sent directly through Resend. Configure RESEND_API_KEY, REPORT_FROM_EMAIL (a verified sender), and ENQUIRY_TO_EMAIL (Sim's inbox). NEXT_PUBLIC_SITE_URL must be the canonical public URL. Secrets must never use the NEXT_PUBLIC_ prefix.

Sim schedules reviews and agent introductions manually after receiving a request. Set `NEXT_PUBLIC_REVIEW_RESPONSE_TIME` to approved wording such as “within two working days” if you can consistently meet that timeframe. Enquiry emails include any qualification answers, first and latest campaign labels, optional referral source and separate email marketing permission.

Email success means provider acceptance, not guaranteed inbox delivery. Failure or missing configuration returns an error and does not claim the enquiry was saved. No lead database is kept. Resend idempotency keys reduce duplicate delivery during its supported retry window; there is no durable retry queue. Per-instance throttling is best-effort and resets on cold starts; configure platform rate limits for stronger abuse protection.

Historical database migrations and Sites packaging metadata are retained only as history. They are not used by this application. Mailbox retention and final business disclosures still need confirmation.

In Vercel, open the project that serves `bettercallsim.co.uk`, select Analytics and enable Web Analytics before deploying. After deployment, select Production in that dashboard and verify that a page view arrives. The website measures page views only, removes URL queries and fragments, and lets visitors switch off analytics from the Cookies & Analytics page.

Production exposes `https://bettercallsim.co.uk/sitemap.xml` and allows search indexing. Vercel previews remain excluded. Use a verified Google Search Console property for `bettercallsim.co.uk` to submit the sitemap and inspect indexing and Search performance. For URL-prefix property verification by HTML tag, set the tag's content value in the production `GOOGLE_SITE_VERIFICATION` variable and redeploy. Use `GOOGLE_SITE_VERIFICATION_ADDITIONAL` to publish a second tag while retaining the first owner's verification.

Google Analytics uses the Better Call Sim web stream (G-75QSEDY16N). The Google tag loads only after analytics-cookie consent on the two production HTTPS origins. Local and preview hosts are excluded. The browser tests serve the local build under a simulated production origin and intercept the Google tag and submissions. Keep Enhanced Measurement disabled in GA4 to avoid duplicate events. The app sends a sanitised page_view for initial loads and client navigation, plus generate_lead only after the email provider accepts a request. Keep generate_lead as the single key event for that action. Advertising consent stays denied.

## Sharing a review link

Use the clean path `https://bettercallsim.co.uk/book-review`. Old links ending in `/book` or the known copy-and-paste characters redirect permanently to the form and retain query parameters. Paste URLs as plain text and keep icons separate from the URL.

For a tagged social link, use `https://bettercallsim.co.uk/book-review?utm_source=facebook&utm_medium=social&utm_campaign=review&utm_content=post`. Change the source and placement for each channel. The supported public labels are listed in `campaignLabels` in `lib/google-analytics.ts`. Never put client data into tags. The Google configuration receives only recognised labels from the landing page. It ignores unknown and repeated fields, and requires a recognised source. The app strips URL queries and fragments from measured page URLs. The enquiry form separately retains its existing first and latest campaign fields.

After release, check the three legacy paths and the clean address on the public host, including a tagged link. Verify the campaign in GA4 and check the first and latest campaign labels on the next genuine enquiry. Confirm that the old paths stop producing new “Page not found” rows.
