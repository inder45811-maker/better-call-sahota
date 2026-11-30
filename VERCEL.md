# Vercel setup

Use Next.js, repository root, Node 24 and the default build command. The production URL is https://bettercallsim.co.uk (Vercel preview/deployment host: https://better-call-sahota.vercel.app).

No database, migration, scheduled cleanup or Calendly integration is required. PDF reports are generated locally in the visitor's browser. Calculator answers and the optional name are not posted to the server. The PDF is not emailed or archived.

Enquiries are sent directly through Resend. Configure RESEND_API_KEY, REPORT_FROM_EMAIL (a verified sender), and ENQUIRY_TO_EMAIL (Sim's inbox). NEXT_PUBLIC_SITE_URL must be the canonical public URL. Secrets must never use the NEXT_PUBLIC_ prefix.

Sim schedules reviews and agent introductions manually after receiving a request. Set `NEXT_PUBLIC_REVIEW_RESPONSE_TIME` to approved wording such as “within two working days” if you can consistently meet that timeframe. Enquiry emails include any qualification answers, first and latest campaign labels, optional referral source and separate email marketing permission.

Email success means provider acceptance, not guaranteed inbox delivery. Failure or missing configuration returns an error and does not claim the enquiry was saved. No lead database is kept. Resend idempotency keys reduce duplicate delivery during its supported retry window; there is no durable retry queue. Per-instance throttling is best-effort and resets on cold starts; configure platform rate limits for stronger abuse protection.

Historical database migrations and Sites packaging metadata are retained only as history. They are not used by this application. Mailbox retention and final business disclosures still need confirmation.

In Vercel, open the project that serves `bettercallsim.co.uk`, select Analytics and enable Web Analytics before deploying. After deployment, select Production in that dashboard and verify that a page view arrives. The website measures page views only, removes URL queries and fragments, and lets visitors switch off analytics from the Cookies & Analytics page.

Production exposes `https://bettercallsim.co.uk/sitemap.xml` and allows search indexing. Vercel previews remain excluded. Use a verified Google Search Console property for `bettercallsim.co.uk` to submit the sitemap and inspect indexing and Search performance. For URL-prefix property verification by HTML tag, set the tag's content value in the production `GOOGLE_SITE_VERIFICATION` variable and redeploy. Use `GOOGLE_SITE_VERIFICATION_ADDITIONAL` to publish a second tag while retaining the first owner's verification.

Google Analytics is connected to the existing Better Call Sim web stream (G-75QSEDY16N). The Google tag loads only after analytics-cookie consent. Keep Enhanced Measurement disabled in GA4: the app sends sanitized page_view events for initial loads and client navigation, plus generate_lead only after confirmed enquiry delivery. Mark generate_lead as a key event. No form contents, identifiers, calculator figures, URL queries or fragments are sent. Advertising consent stays denied. Google collection is limited to the canonical domains; localhost is supported for intercepted browser tests and Vercel preview hosts are excluded.
