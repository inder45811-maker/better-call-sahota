# Search readiness

Updated 2 December 2026. Better Call Sim retains its UK-wide positioning. No public office, street address, reviews or new qualifications have been assumed.

## Implemented

- Server-rendered, individually described canonical pages, with a catalogue-driven sitemap and structured data matching the visible content.
- Clearer search titles across the 20 service pages. Wills, LPAs, trusts and inheritance-tax pages include practical preparation guides, related reading and separately dated substantive updates.
- Six prominent homepage links to individual services, alongside the existing three service hubs, guides and calculator.
- A 1200 × 630 branded social preview, Open Graph image metadata and large-image Twitter cards.
- A production-domain fallback for canonical URLs. Explicit NEXT_PUBLIC_SITE_URL still supports development and testing.
- A public Search Console verification token for the owner's signed-in account, preserving existing environment-provided verification tokens.
- Existing consent-based analytics, enquiry delivery and calculators are unchanged.

## Production and previews

Production is indexable when site.preview is false and VERCEL_ENV is not preview. Vercel previews remain noindex. The sitemap and robots rules follow the same policy. Private API routes are excluded. Robots directives do not provide access control.

Search Console verification, sitemap submission and URL inspection require the deployed tag. A published verification tag alone does not mean verification succeeded, a sitemap was accepted or any page was indexed. Record the observed results after deployment.

## Measurement and next work

Use Search Console to assess impressions, search queries, indexed pages and click-through rates. Use consented analytics to assess engaged visits and successful enquiries. The initial small visitor sample is not enough to judge which service converts best.

Next priorities are to verify Google Business Profile eligibility and the real service-area details, obtain genuine customer reviews with permission, publish specific first-hand educational material, and earn relevant links from real professional relationships. Do not fabricate offices or clone near-identical town pages. Do not equate adding keywords with a ranking improvement.

Keep legal and financial guidance under review. Existing illustrative scenarios are not evidence of actual client outcomes. Review dated tax assumptions before expanding them into new campaigns. Source links are educational reading, not an endorsement of this business.

## Validation

The existing workflow runs TypeScript checks, unit tests, a production build and browser tests. Search checks cover every canonical page, unique titles/descriptions, structured data, sitemap coverage, redirects, missing pages, key service links and the actual PNG dimensions of the social preview. Browser layout checks cover desktop and mobile.

References: [Google SEO guidance](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [making a will](https://www.gov.uk/make-will), [LPAs](https://www.gov.uk/power-of-attorney), [trusts](https://www.gov.uk/trusts-taxes), [passing on a home](https://www.gov.uk/inheritance-tax/passing-on-home).
