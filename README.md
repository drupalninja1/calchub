# CalculatorLinks

<!-- inventory -->
**146 canonical routes** including 133 calculators (Finance 75, Health 28, Math 15, Everyday 15), 1 real estate directory, 5 main directories including home, 6 information pages and 1 HTML sitemap. The homepage alias and 404 are separate.
<!-- end inventory -->

A React and Vite directory of financial, health, math and everyday tools.

Financial pages have individual URLs, controlled inputs, Calculate/Reset actions, result breakdowns, formulas, related calculators, and detailed schedules with yearly grouping and CSV export where applicable. The layout adapts to mobile screens and the theme toggle.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production

```sh
npm run build
npm run preview
```

Deploy the generated `dist` contents to a static host after completing `DEPLOYMENT.md`. Financial, health and policy URLs are generated as real HTML files. Configure unknown paths to return `404.html` with HTTP 404, rather than a catch-all homepage rewrite.

## Verification

```sh
npm test
npm run build
npm run check:build
npm run check:browser
npm run check:production
```

Tests cover every financial mode's default result, the financial catalog, reference payment examples, zero-interest loans, principal reconciliation, extra payments, compound growth, IRR/NPV, 2026 IRS brackets, RMD factors, discounts, and input validation.

## Structure

- `src/App.jsx`: Directory, search, categories, browser navigation and legacy hash aliases.
- `src/finance/catalog.json`: Financial tool identifiers and names.
- `src/finance/math.js`: Pure amortization, growth, root-solving, and cash-flow calculations.
- `src/finance/loans.js`, `investments.js`, `retirement.js`, `everyday.js`, `property.js`: Calculator-specific fields, modes, methods and assumptions.
- `src/finance/FinancialCalculator.jsx`: Shared React detail-page renderer, input validation, schedules and CSV downloads.
- `src/calculators.js`: Original nonfinancial calculator formulas. Legacy result HTML is sanitized with DOMPurify; new financial results are rendered as React text.
- `src/styles.css`: Original responsive styling and the theme toggle.
- `src/main.jsx`: React entry point.

## Reference coverage and model boundaries

The sitemap and all 75 linked financial pages were inspected on 2026-11-30. `inspect_reference.py` can refresh the local, git-ignored research copies. The app contains independently written implementations and explanatory text, not copied site code or articles.

The catalog is complete, but this is not exact feature parity with every advanced option on Calculator.net. In particular:

- Mortgage insurance is entered manually and not automatically cancelled; scheduled extra payments use period numbers rather than calendar dates. Housing-cost escalations are not modelled.
- Tax tools use verified **2026** federal brackets and standard deductions. They do not implement a full tax return, refundable credits, AMT, NIIT, self-employment returns, every phase-out, or 2025 tax calculations. The paycheck model allocates annual taxes rather than reproducing W-4 payroll withholding.
- Retirement projections use entered contribution limits and constant returns. Social Security compares user-supplied benefit estimates rather than calculating benefits from earnings histories. RMD uses the Uniform Lifetime Table, with a manual factor mode for other situations.
- Inflation supports assumed rates and entered CPI observations; historical CPI is not bundled. Currency conversion offers dated Frankfurter reference rates with manual entry when a pair or network is unavailable. The initial 1:1 rate is illustrative.
- Depreciation uses full years; partial-year conventions and MACRS are not included. Property investment and rent/buy comparisons are pre-tax projections.
- Fees and tax assumptions appear on relevant detail pages. All amounts retain full numerical precision internally and are rounded for display.

Primary tax sources: [IRS 2026 thresholds](https://www.irs.gov/irb/2025-45_IRB), [IRS Publication 590-B](https://www.irs.gov/publications/p590b). Catalog source: [Calculator.net financial sitemap](https://www.calculator.net/sitemap.html).

Original HTML and Markdown files remain as reference. Check the current tests for model boundaries.

## Fitness and health calculators

The `/fitness-and-health-calculator.html` directory contains all 28 tools listed on the reference category page, with 56 calculation/unit modes. Each has a direct `.html` route, explanations, validation, reset, related tools, and appropriate result tables. The shared 1340px layout, header, footer, and search include this category.

These are independent implementations, not exact copies of every advanced reference option. Adult body and energy equations are generally limited to adults 20+, while adult GFR supports 18+. GFR uses race-free 2021 CKD-EPI equations; Army screening includes the July 2026 waist-to-height method and a labeled historical tape formula. Macro tools convert a user-selected calorie split; pregnancy gain shows full-term CDC ranges rather than a prescribed weekly curve. Cycle dates are estimates, and BAC never provides driving clearance.

Health tests cover all default modes, unit equivalence, BMI boundaries, leap-year pregnancy dating, IVF/ultrasound agreement, macro totals, and pace rounding. Run `npm test` and `npm run build`.

## Publication preparation

About, Contact, Privacy, Terms, Disclaimer and Editorial Policy pages are linked in the footer. Detailed calculators include reproducible sample calculations and contextual FAQs. `npm run build` now generates complete initial HTML for all canonical routes, not just an empty SPA shell. The demo disables search indexing. See [DEPLOYMENT.md](DEPLOYMENT.md) for required production identity, policy review, hosting configuration and future AdSense setup. `npm run build:release` validates those settings before building. AdSense approval is not guaranteed.


## SEO verification

Build to refresh the route counts, then run the verification commands above. See [SEO verification](SEO-AUDIT.md) and [the page inventory](SEO-ROUTES.md).
