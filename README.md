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

Optional environment variables: `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, `ADSENSE_PUBLISHER_ID` (format `ca-pub-` followed by 16 digits). They enable ownership verification; an AdSense ID also creates ads.txt. They do not activate ads. Confirm domain eligibility and approval, update the privacy notice and configure required consent before adding any ad script. Do not commit account secrets.

## Limitations

Phrase comparison covers only pasted reference sources; no web search or institutional database. The result is not a plagiarism verdict. Browser-native AI requires a supported device and browser and may download a local model. The always-available fallback is rule-based, not AI. Readability uses approximate English syllable counts. Review generated text and citations. Do not use this tool to conceal misconduct.

## Tests

`npm test` checks rewrite behavior, Unicode and exact-source matching, statistics, generated page metadata and indexing safeguards. Browser and live hosting tests are separate.

## Search discovery

The production build includes an IndexNow ownership file. After publishing changed public pages, notify participating search engines using the IndexNow protocol. Do not repeatedly submit unchanged URLs. Google Search Console and Bing Webmaster Tools ownership verification use the existing environment variables. An approved AdSense account and consent setup are required before enabling ads.

Text files are read locally. Optional selected-phrase Google search is initiated only by the visitor; it does not automatically scan online sources.
