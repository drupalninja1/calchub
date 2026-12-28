# CalculatorLinks local release audit

<!-- inventory -->
**146 canonical routes** including 133 calculators (Finance 75, Health 28, Math 15, Everyday 15), 1 real estate directory, 5 main directories including home, 6 information pages and 1 HTML sitemap. The homepage alias and 404 are separate.
<!-- end inventory -->

The production bundle was tested on a local static server. Nothing was deployed. The current preview remains noindex. See [the complete route list with titles and descriptions](SEO-ROUTES.md) and [launch instructions](DEPLOYMENT.md).

## Previous local audit and evidence

- npm test passed 264 tests. New regression tests exercise payment precision, loan costs and payoff, rent, affordability, refinance, BMI, energy estimates, grades, statistics, dates, conversions and empty fields.
- npm run check:build verified HTML responses and internal links, route reachability, unique titles, H1s and descriptions, canonicals, robots, sitemap, social metadata, schema references and image attributes. JSON parsing and local assertions do not establish rich result eligibility.
- npm run check:browser ran isolated headless Chrome. The mobile pass exercised direct routes and calculator reloads, 177 detailed modes and instant results. The 768 and 1440 px checks measured document overflow and verified navigation on each page. No browser errors were reported. This does not substitute for visual review on physical devices or assistive technology testing.
- A one-off probe exercised 3,512 numerical input variations across modes. No returned headline or row contained NaN, Infinity or undefined. Rejected inputs were skipped by that probe. Independent reference answers have not been verified for every combination.
- The entry script is about 91 KB gzip. The calculator engines remain lazy-loaded. The update caches number formatters and search strings, avoids serializing all field values into schedule keys, and hides outdated schedules when editing. Worked comparisons run on sample data and add computation. No measured speed improvement or real-user LCP, INP or CLS score is claimed.

## Changes

- Loan calculations include first-month extra principal only up to payoff. Refinance flags a simple break-even outside the joint payment window. Affordability uses whole monthly periods. Near-zero annuity rates use log1p and expm1 to reduce cancellation.
- Numeric and calendar validation covers blank fields, invalid choices, overflow, impossible dates and out-of-range numbers. Short tools now reject invalid grade tokens, zero denominators, invalid sample counts and nonphysical dimensions. Lists no longer turn outer separators into zeros or silently discard malformed observations. Updated conversion precision, negative odd roots, GCF signs and undefined percentage ratios.
- Added 30 calculation methods and original second FAQs to instant tools. Detailed examples now expose sample breakdowns and compare one changed input when a valid, different result exists. The US mortgage, rent, affordability, refinance, 2026 federal income tax, BMI and energy examples include specific arithmetic. Current law, rates and clinical suitability still require review. US dollar sample costs are illustrations.
- Calculator modes now support arrow keys, Home and End. Added error focus, table captions, larger controls, long-label wrapping, financial and health limits, privacy contact and corrections guidance. Existing layout, branding, themes, navigation and tool routes remain intact. No ads or analytics were added.
- WebPage, AboutPage and ContactPage data connect to the site and applicable calculator. No rating or FAQ markup was added. The configured origin takes precedence over preview addresses. A local simulation with temporary configuration verified the public URLs and sitemap without publishing. Real policy and privacy details were not simulated as launch approval.

## Launch blockers and untested items

1. Verify domain ownership, DNS, HTTPS and the info@calculatorlinks.com mailbox. Choose the canonical host and redirect alternatives. Confirm the operator name.
2. Complete src/site-config.json with the real origin, host, privacy URL, hosting log retention and mailbox retention. Review all policy pages against actual operations before setting policiesReviewed true and demo false. The existing preview intentionally fails npm run check:launch until these steps are complete.
3. Run npm test, npm run build:release and npm run check:browser. Upload only dist via your own deployment. Check live HTTPS redirects, the 404 status, robots.txt and sitemap.xml. Submit the sitemap in Search Console after verifying ownership.
4. Live DNS, production crawl and indexing, external links and live currency requests, Lighthouse, screen readers, cross-browser testing, professional financial, medical and legal review, and Google AdSense review remain unverified. Review consent and disclosure needs before enabling any ads. Approval is not guaranteed.

## Guidance consulted

[Google Publisher Policies](https://support.google.com/publisherpolicies/answer/10502938?hl=en) · [Structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) · [CFPB mortgage payments](https://www.consumerfinance.gov/ask-cfpb/how-does-paying-down-a-mortgage-work-en-1943/) · [IRS bulletin 2025-45](https://www.irs.gov/irb/2025-45_IRB) · [CDC BMI](https://www.cdc.gov/BMI/about/index.html) · [Mifflin et al.](https://pubmed.ncbi.nlm.nih.gov/2305711/)

## Files changed or added

- [.github/workflows/pages.yml](.github/workflows/pages.yml)
- [DEPLOYMENT.md](DEPLOYMENT.md)
- [LOCAL-AUDIT.md](LOCAL-AUDIT.md)
- [SEO-ROUTES.md](SEO-ROUTES.md)
- [scripts/check-browser.mjs](scripts/check-browser.mjs)
- [scripts/check-build.mjs](scripts/check-build.mjs)
- [src/App.jsx](src/App.jsx)
- [src/CalculatorLearning.jsx](src/CalculatorLearning.jsx)
- [src/InfoPage.jsx](src/InfoPage.jsx)
- [src/LegacyCalculator.jsx](src/LegacyCalculator.jsx)
- [src/audit.test.js](src/audit.test.js)
- [src/base.js](src/base.js)
- [src/calculators.js](src/calculators.js)
- [src/finance/FinancialCalculator.jsx](src/finance/FinancialCalculator.jsx)
- [src/finance/loans.js](src/finance/loans.js)
- [src/finance/math.js](src/finance/math.js)
- [src/finance/property.js](src/finance/property.js)
- [src/finance/schema.js](src/finance/schema.js)
- [src/learning.js](src/learning.js)
- [src/legacy-examples.js](src/legacy-examples.js)
- [src/seo.js](src/seo.js)
- [src/site-pages.js](src/site-pages.js)
- [src/styles.css](src/styles.css)

## Finance calculator pages

- [Mortgage Calculator](dist/mortgage-calculator.html) — /mortgage-calculator.html
- [Loan Calculator](dist/loan-calculator.html) — /loan-calculator.html
- [Auto Loan Calculator](dist/auto-loan-calculator.html) — /auto-loan-calculator.html
- [Interest Calculator](dist/interest-calculator.html) — /interest-calculator.html
- [Payment Calculator](dist/payment-calculator.html) — /payment-calculator.html
- [Retirement Calculator](dist/retirement-calculator.html) — /retirement-calculator.html
- [Amortization Calculator](dist/amortization-calculator.html) — /amortization-calculator.html
- [Investment Calculator](dist/investment-calculator.html) — /investment-calculator.html
- [Currency Calculator](dist/currency-calculator.html) — /currency-calculator.html
- [Inflation Calculator](dist/inflation-calculator.html) — /inflation-calculator.html
- [Finance Calculator](dist/finance-calculator.html) — /finance-calculator.html
- [Mortgage Payoff Calculator](dist/mortgage-payoff-calculator.html) — /mortgage-payoff-calculator.html
- [Income Tax Calculator](dist/tax-calculator.html) — /tax-calculator.html
- [Compound Interest Calculator](dist/compound-interest-calculator.html) — /compound-interest-calculator.html
- [Salary Calculator](dist/salary-calculator.html) — /salary-calculator.html
- [401K Calculator](dist/401k-calculator.html) — /401k-calculator.html
- [Interest Rate Calculator](dist/interest-rate-calculator.html) — /interest-rate-calculator.html
- [Sales Tax Calculator](dist/sales-tax-calculator.html) — /sales-tax-calculator.html
- [House Affordability Calculator](dist/house-affordability-calculator.html) — /house-affordability-calculator.html
- [Savings Calculator](dist/savings-calculator.html) — /savings-calculator.html
- [Rent Calculator](dist/rent-calculator.html) — /rent-calculator.html
- [Marriage Tax Calculator](dist/marriage-calculator.html) — /marriage-calculator.html
- [Estate Tax Calculator](dist/estate-tax-calculator.html) — /estate-tax-calculator.html
- [Pension Calculator](dist/pension-calculator.html) — /pension-calculator.html
- [Social Security Calculator](dist/social-security-calculator.html) — /social-security-calculator.html
- [Annuity Calculator](dist/annuity-calculator.html) — /annuity-calculator.html
- [Annuity Payout Calculator](dist/annuity-payout-calculator.html) — /annuity-payout-calculator.html
- [Credit Card Calculator](dist/credit-card-calculator.html) — /credit-card-calculator.html
- [Credit Cards Payoff Calculator](dist/credit-card-payoff-calculator.html) — /credit-card-payoff-calculator.html
- [Debt Payoff Calculator](dist/debt-payoff-calculator.html) — /debt-payoff-calculator.html
- [Debt Consolidation Calculator](dist/debt-consolidation-calculator.html) — /debt-consolidation-calculator.html
- [Repayment Calculator](dist/repayment-calculator.html) — /repayment-calculator.html
- [Student Loan Calculator](dist/student-loan-calculator.html) — /student-loan-calculator.html
- [College Cost Calculator](dist/college-cost-calculator.html) — /college-cost-calculator.html
- [Simple Interest Calculator](dist/simple-interest-calculator.html) — /simple-interest-calculator.html
- [CD Calculator](dist/cd-calculator.html) — /cd-calculator.html
- [Bond Calculator](dist/bond-calculator.html) — /bond-calculator.html
- [Mutual Fund Calculator](dist/mutual-fund-calculator.html) — /mutual-fund-calculator.html
- [Roth IRA Calculator](dist/roth-ira-calculator.html) — /roth-ira-calculator.html
- [IRA Calculator](dist/ira-calculator.html) — /ira-calculator.html
- [RMD Calculator](dist/rmd-calculator.html) — /rmd-calculator.html
- [VAT Calculator](dist/vat-calculator.html) — /vat-calculator.html
- [Cash Back or Low Interest Calculator](dist/cash-back-or-low-interest-calculator.html) — /cash-back-or-low-interest-calculator.html
- [Auto Lease Calculator](dist/auto-lease-calculator.html) — /auto-lease-calculator.html
- [Depreciation Calculator](dist/depreciation-calculator.html) — /depreciation-calculator.html
- [Average Return Calculator](dist/average-return-calculator.html) — /average-return-calculator.html
- [Margin Calculator](dist/margin-calculator.html) — /margin-calculator.html
- [Discount Calculator](dist/discount-calculator.html) — /discount-calculator.html
- [Business Loan Calculator](dist/business-loan-calculator.html) — /business-loan-calculator.html
- [Debt-to-Income Ratio Calculator](dist/debt-ratio-calculator.html) — /debt-ratio-calculator.html
- [Take-Home-Paycheck Calculator](dist/take-home-pay-calculator.html) — /take-home-pay-calculator.html
- [Personal Loan Calculator](dist/personal-loan-calculator.html) — /personal-loan-calculator.html
- [Boat Loan Calculator](dist/boat-loan-calculator.html) — /boat-loan-calculator.html
- [Lease Calculator](dist/lease-calculator.html) — /lease-calculator.html
- [Refinance Calculator](dist/refinance-calculator.html) — /refinance-calculator.html
- [Budget Calculator](dist/budget-calculator.html) — /budget-calculator.html
- [Rental Property Calculator](dist/rental-property-calculator.html) — /rental-property-calculator.html
- [IRR Calculator](dist/irr-calculator.html) — /irr-calculator.html
- [ROI Calculator](dist/roi-calculator.html) — /roi-calculator.html
- [APR Calculator](dist/apr-calculator.html) — /apr-calculator.html
- [FHA Loan Calculator](dist/fha-loan-calculator.html) — /fha-loan-calculator.html
- [VA Mortgage Calculator](dist/va-mortgage-calculator.html) — /va-mortgage-calculator.html
- [Home Equity Loan Calculator](dist/home-equity-loan-calculator.html) — /home-equity-loan-calculator.html
- [HELOC Calculator](dist/heloc-calculator.html) — /heloc-calculator.html
- [Down Payment Calculator](dist/down-payment-calculator.html) — /down-payment-calculator.html
- [Rent vs. Buy Calculator](dist/rent-vs-buy-calculator.html) — /rent-vs-buy-calculator.html
- [Payback Period Calculator](dist/payback-period-calculator.html) — /payback-period-calculator.html
- [Present Value Calculator](dist/present-value-calculator.html) — /present-value-calculator.html
- [Future Value Calculator](dist/future-value-calculator.html) — /future-value-calculator.html
- [Commission Calculator](dist/commission-calculator.html) — /commission-calculator.html
- [Mortgage Calculator UK](dist/mortgage-calculator-uk.html) — /mortgage-calculator-uk.html
- [Canadian Mortgage Calculator](dist/canadian-mortgage-calculator.html) — /canadian-mortgage-calculator.html
- [Mortgage Amortization Calculator](dist/mortgage-amortization-calculator.html) — /mortgage-amortization-calculator.html
- [Percent Off Calculator](dist/percent-off-calculator.html) — /percent-off-calculator.html
- [Sales Tax & Tip Calculator](dist/sales-tax-tip-calculator.html) — /sales-tax-tip-calculator.html

## Health calculator pages

- [BMI Calculator](dist/bmi-calculator.html) — /bmi-calculator.html
- [Calorie Calculator](dist/calorie-calculator.html) — /calorie-calculator.html
- [Body Fat Calculator](dist/body-fat-calculator.html) — /body-fat-calculator.html
- [BMR Calculator](dist/bmr-calculator.html) — /bmr-calculator.html
- [Ideal Weight Calculator](dist/ideal-weight-calculator.html) — /ideal-weight-calculator.html
- [Pace Calculator](dist/pace-calculator.html) — /pace-calculator.html
- [Army Body Fat Calculator](dist/army-body-fat-calculator.html) — /army-body-fat-calculator.html
- [Lean Body Mass Calculator](dist/lean-body-mass-calculator.html) — /lean-body-mass-calculator.html
- [Healthy Weight Calculator](dist/healthy-weight-calculator.html) — /healthy-weight-calculator.html
- [Calories Burned Calculator](dist/calories-burned-calculator.html) — /calories-burned-calculator.html
- [One Rep Max Calculator](dist/one-rep-max-calculator.html) — /one-rep-max-calculator.html
- [Target Heart Rate Calculator](dist/target-heart-rate-calculator.html) — /target-heart-rate-calculator.html
- [Pregnancy Calculator](dist/pregnancy-calculator.html) — /pregnancy-calculator.html
- [Pregnancy Weight Gain Calculator](dist/pregnancy-weight-gain-calculator.html) — /pregnancy-weight-gain-calculator.html
- [Pregnancy Conception Calculator](dist/pregnancy-conception-calculator.html) — /pregnancy-conception-calculator.html
- [Due Date Calculator](dist/due-date-calculator.html) — /due-date-calculator.html
- [Ovulation Calculator](dist/ovulation-calculator.html) — /ovulation-calculator.html
- [Conception Calculator](dist/conception-calculator.html) — /conception-calculator.html
- [Period Calculator](dist/period-calculator.html) — /period-calculator.html
- [Macro Calculator](dist/macro-calculator.html) — /macro-calculator.html
- [Carbohydrate Calculator](dist/carbohydrate-calculator.html) — /carbohydrate-calculator.html
- [Protein Calculator](dist/protein-calculator.html) — /protein-calculator.html
- [Fat Intake Calculator](dist/fat-intake-calculator.html) — /fat-intake-calculator.html
- [TDEE Calculator](dist/tdee-calculator.html) — /tdee-calculator.html
- [GFR Calculator](dist/gfr-calculator.html) — /gfr-calculator.html
- [Body Type Calculator](dist/body-type-calculator.html) — /body-type-calculator.html
- [Body Surface Area Calculator](dist/body-surface-area-calculator.html) — /body-surface-area-calculator.html
- [BAC Calculator](dist/bac-calculator.html) — /bac-calculator.html

## Math calculator pages

- [Percentage Calculator](dist/percentage-calculator.html) — /percentage-calculator.html
- [Standard Deviation Calculator](dist/standard-deviation-calculator.html) — /standard-deviation-calculator.html
- [Fraction Calculator](dist/fraction-calculator.html) — /fraction-calculator.html
- [Quadratic Formula Calculator](dist/quadratic-formula-calculator.html) — /quadratic-formula-calculator.html
- [Pythagorean Theorem Calculator](dist/pythagorean-theorem-calculator.html) — /pythagorean-theorem-calculator.html
- [Circle Calculator](dist/circle-calculator.html) — /circle-calculator.html
- [LCM & GCF Calculator](dist/lcm-gcf-calculator.html) — /lcm-gcf-calculator.html
- [Prime Factorization Calculator](dist/prime-factorization-calculator.html) — /prime-factorization-calculator.html
- [Mean, Median, Mode, Range Calculator](dist/mean-median-mode-range-calculator.html) — /mean-median-mode-range-calculator.html
- [Permutation & Combination Calculator](dist/permutation-combination-calculator.html) — /permutation-combination-calculator.html
- [Exponent, Root & Log Calculator](dist/exponent-root-log-calculator.html) — /exponent-root-log-calculator.html
- [Binary, Hex & Octal Calculator](dist/binary-hex-octal-calculator.html) — /binary-hex-octal-calculator.html
- [Roman Numerals Calculator](dist/roman-numerals-calculator.html) — /roman-numerals-calculator.html
- [Slope & Distance Calculator](dist/slope-distance-calculator.html) — /slope-distance-calculator.html
- [Random Number Generator](dist/random-number-generator.html) — /random-number-generator.html

## Everyday calculator pages

- [Age Calculator](dist/age-calculator.html) — /age-calculator.html
- [Unit Converter](dist/unit-converter.html) — /unit-converter.html
- [Password Generator](dist/password-generator.html) — /password-generator.html
- [Sleep Calculator](dist/sleep-calculator.html) — /sleep-calculator.html
- [Days Between Dates Calculator](dist/days-between-dates-calculator.html) — /days-between-dates-calculator.html
- [Day of the Week Calculator](dist/day-of-the-week-calculator.html) — /day-of-the-week-calculator.html
- [GPA Calculator](dist/gpa-calculator.html) — /gpa-calculator.html
- [Final Grade Needed Calculator](dist/final-grade-calculator.html) — /final-grade-calculator.html
- [Fuel Cost Calculator](dist/fuel-cost-calculator.html) — /fuel-cost-calculator.html
- [Ohm’s Law Calculator](dist/ohms-law-calculator.html) — /ohms-law-calculator.html
- [Electricity Cost Calculator](dist/electricity-cost-calculator.html) — /electricity-cost-calculator.html
- [Concrete Calculator](dist/concrete-calculator.html) — /concrete-calculator.html
- [Wind Chill Calculator](dist/wind-chill-calculator.html) — /wind-chill-calculator.html
- [Dew Point Calculator](dist/dew-point-calculator.html) — /dew-point-calculator.html
- [Base64 & URL Encoder](dist/base64-url-encoder.html) — /base64-url-encoder.html
