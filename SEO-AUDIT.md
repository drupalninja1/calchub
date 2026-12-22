# CalculatorLink technical SEO audit

[All 145 canonical paths, titles and descriptions](SEO-ROUTES.md) were read from generated HTML. The project has 133 calculators, one property directory, five category directories and six information pages. All calculators is the homepage. The financial directory lives at /financial-calculator.html. The compatibility file /calculators.html points its canonical to / and stays outside the sitemap. Old hash bookmarks and category queries resolve in React. Internal links use ordinary HTML anchors.

## Findings and changes

- The original build skipped the short hash tools, reused the finance directory and had competing document title updates. A shared catalog and route list now drive directory links, head tags, structured data and sitemap generation.
- React server rendering runs during the Vite build. The resulting HTML contains the page title, description, canonical, robots directive, social tags, visible headings, forms, explanatory text and crawlable links. This finite catalog needs no per-request rendering server. React hydrates those pages and lazy-loads calculation engines by family. Old bookmarks and stale date-dependent defaults use a fresh local render. Legacy results are calculated after load with HTML sanitization. Their guides and examples remain available without JavaScript. Passwords and random outputs are never generated for static HTML.
- Introductions, practical instructions, feature summaries, worked examples, FAQs and related links cover each working tool. The real-estate directory links to calculators instead of claiming a calculation. Shared formulas remain where mathematically appropriate. Several tools address similar questions. Monitor which pages Google selects as canonical after launch.
- JSON-LD includes WebSite and Organization, plus BreadcrumbList for catalog entries and WebApplication for calculators. No invented reviews or ratings. Visible FAQs omit FAQPage because [Google retired FAQ rich results](https://developers.google.com/search/updates).
- No photographic content or in-page raster LCP image was present. Decorative SVGs have explicit dimensions and accessible hiding. The shared 1200 by 630 social preview has descriptive alt metadata. It is outside the page layout. No below-fold image needed conversion or lazy loading.
- Entry JavaScript fell from 433,455 bytes to about 296,760 bytes (89.82 kB gzip). CSS is 4.41 kB gzip. Calculator chunks add to the transfer on detail pages. Example rendering is memoized during input edits. Existing grid, colors and form controls are retained. Missing category headings and guidance use existing styles.

## Verification performed

- npm test passed 256 of 256 tests. npm run build generated 145 canonical pages plus the compatibility file and 404.
- npm run check:build served and checked all 145 routes over HTTP without following redirects. It checked 4,889 internal links, reachability, one H1 per route, distinct headings, titles, descriptions and main text, canonical and social tags, robots, image dimensions, parsed JSON-LD fields and relationships, sitemap membership and 404 handling. The content check detects exact duplicates and flags short tool text. It cannot predict Google's quality or similarity decisions.
- The same build and HTTP checks passed in an isolated copy with public metadata enabled at https://calchub.test. XML parsing confirmed 145 entries in both builds. Public robots.txt allowed crawling and advertised the sitemap. This was a temporary test, not a deployment or policy approval.
- Headless Chrome tested all 145 pages in 360px frames, including menu interactions, default calculator results, horizontal overflow and a math route navigation and back check. Zero errors were reported. This is a smoke test, not exhaustive input coverage.
- Local checks validate schema structure and selected properties. No Google testing service, live Search Console inspection, field Core Web Vitals, or ranking measurement was performed.

## Before publishing

Keep demo builds private. Demo pages intentionally carry noindex,follow. The local sitemap uses loopback URLs for rehearsal and is not advertised in demo robots.txt. Follow [deployment instructions](DEPLOYMENT.md) after selecting a domain, hosting provider, real contact and retention details. Review policies, dates and financial and health assumptions. Run npm run build:release to enforce launch checks, generate public URLs and audit the result. Only upload that release. Verify live status codes, HTTPS redirects, compression, caching and canonical host, then submit the public sitemap and monitor indexing and LCP, INP and CLS.

## Files created

- SEO-AUDIT.md, SEO-ROUTES.md, vite.config.js
- public/calculatorlink-calculators.png
- scripts/check-browser.mjs
- src/catalog.js, src/routes.js, src/seo.js, src/crawl.js
- src/guides.js, src/legacy-examples.js, src/LegacyCalculator.jsx, src/ToolLink.jsx

## Files modified

- README.md, DEPLOYMENT.md, index.html, package.json
- scripts/prerender.mjs, scripts/check-build.mjs
- src/App.jsx, src/main.jsx, src/prerender.jsx, src/SiteLayout.jsx, src/styles.css
- src/CalculatorLearning.jsx, src/learning.js, src/site-pages.js, src/site-config.json
- src/finance/FinancialCalculator.jsx, src/finance/loans.js (removed a redundant duplicate rate key)

Generated dist output includes index.html for /, one HTML file per other listed path, calculators.html, 404.html, robots.txt, sitemap.xml, calculatorlink-calculators.png and hashed CSS and JavaScript in assets/. The workspace had no Git repository. This inventory covers the source edits and generated outputs from this task.
