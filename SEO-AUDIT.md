# CalculatorLinks SEO verification

<!-- inventory -->
**146 canonical routes** including 133 calculators (Finance 75, Health 28, Math 15, Everyday 15), 1 real estate directory, 5 main directories including home, 6 information pages and 1 HTML sitemap. The homepage alias and 404 are separate.
<!-- end inventory -->

[Canonical paths, titles and descriptions](SEO-ROUTES.md) are extracted from the initial HTML by `npm run check:build`. The inventory comes from `src/routes.js`. Vite builds the assets and React prerenders the calculator, directory, information and sitemap pages.

## Checks

- Each category card uses the introduction from the corresponding tool guide. The build verifier matches the rendered link and description to the destination and checks uniqueness across the catalog.
- The HTTP pass checks the sitemap, robots file, title, description, canonical, heading, social preview, JSON-LD relationships, links, input labels, examples, formulas and FAQs. The compatibility URL `/calculators.html` shares the homepage canonical. The 404 has noindex and is excluded from the sitemap.
- The Chrome pass exercises forms, modes, mobile navigation and overflow on three viewport widths. See [local audit](LOCAL-AUDIT.md) for test coverage and limits.
- `npm run check:production` rehearses the public configuration on a reserved example host in a temporary folder. It does not change the real config or publish anything.

## Launch

The preview is intentionally noindex. Follow [deployment instructions](DEPLOYMENT.md). Recheck live responses, redirects, crawling, policy disclosures and Search Console once the site is connected. Local validation cannot establish indexing, rich results or AdSense eligibility.
