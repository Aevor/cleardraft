# ClearDraft

Free writing tools by Aevor. Four tools: a transparent local wording editor with optional browser-native AI, multi-source phrase comparison, a word counter, and an estimated English readability checker. No login, paid API or database.

## Develop

```sh
npm test
npm run build
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080. Serve via HTTP or HTTPS rather than opening individual files. No npm dependencies required.

## Deploy

Static host: build command `npm test && npm run build`, publish directory `dist`. Set `SITE_URL` to the real HTTPS origin if the host does not supply `RENDER_EXTERNAL_URL`. Without an origin the build is intentionally noindex. Do not submit preview URLs for indexing.

Optional environment variables: `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, `ADSENSE_PUBLISHER_ID` (format `ca-pub-` followed by 16 digits). They enable ownership verification; a valid AdSense ID also creates ads.txt in production. No ad script is loaded by default. The separate environment variable `ADSENSE_CODE_ENABLED=true` adds the official AdSense tag only on the homepage and writing guide. Keep it off for review until consent settings are configured in Google Privacy & messaging. Keep Auto ads off while testing the consent message; turn on only after the site is approved and applicable consent/privacy requirements are met. Never place ad code on draft-entry or result pages. No ad units or paid campaigns are configured. Do not commit account secrets.

## Limitations

Phrase comparison covers only pasted reference sources; no web search or institutional database. The result is not a plagiarism verdict. Browser-native AI requires a supported device and browser and may download a local model. The always-available fallback is rule-based, not AI. Readability uses approximate English syllable counts. Review generated text and citations. Do not use this tool to conceal misconduct.

## Tests

`npm test` checks rewrite behavior, Unicode and exact-source matching, statistics, generated page metadata and indexing safeguards. Browser and live hosting tests are separate.

## Search discovery

The production build includes an IndexNow ownership file. After publishing changed public pages, notify participating search engines using the IndexNow protocol. Do not repeatedly submit unchanged URLs. Google Search Console and Bing Webmaster Tools ownership verification use the existing environment variables. An approved AdSense account and consent setup are required before enabling ads.

Text files are read locally. Optional selected-phrase Google search is initiated only by the visitor; it does not automatically scan online sources.

## AdSense review and launch checklist

1. Add the site in AdSense. Verify using the production meta tag or ads.txt and request review. Keep Auto ads disabled.
2. In Privacy & messaging, configure Google's certified European regulations message with Consent, Do not consent and Manage options. Set the dedicated privacy policy URL to `/privacy/`, publish the message and ensure a consent revocation control is enabled. Configure the US state regulations message and opt-out where applicable. Confirm any additional legal requirements with the site owner.
3. Enable `ADSENSE_CODE_ENABLED=true` for the production deployment with Auto ads still off; test consent display, refusal and revocation using Google's preview/debug tools and eligible-region testing. Confirm no advertising code on the tool or policy pages.
4. Only after approval and consent checks, enable appropriate in-page Auto ads if desired. Exclude tool, privacy, terms, contact and error pages. Do not click your own ads or solicit clicks. Monitor Policy Center and ads.txt status.

Privacy policy: `/privacy/`. Terms: `/terms/`. Contact: `/about/`. Use a dedicated business contact address when available; do not post personal information in public issues. Account approval, consent publication and payments setup are outside the build and must be confirmed in AdSense.

## SEO maintenance (v0.4.0)

Eleven canonical, crawlable pages. The homepage publishes WebSite and truthful Organization structured data; interior pages publish matching visible breadcrumbs and BreadcrumbList data. The sitemap is generated from real page paths. Its current lastmod date reflects the shared navigation, structured data and content updates on 2026-12-11; maintain actual significant modification dates when editing pages in later releases. Do not fake daily freshness or generate duplicate keyword pages. New words-to-minutes calculator supports custom reading or speaking speeds, and the similarity score guide explains measured overlap. Keep consent/ad settings and ownership tokens unchanged when making SEO updates. After a successful deployment, submit changed URLs once to IndexNow and monitor Search Console's Pages and Performance reports. No paid links, fake reviews, or mass-generated doorway pages.
