# Publishing CalculatorLink

The local demo is prepared for deployment, but it must not be submitted to AdSense with demo identity details. Approval is Google's decision; this project does not guarantee eligibility or approval.

## Before uploading

1. Buy the domain and choose HTTPS hosting. No purchase is needed for local preview.
2. Edit `src/site-config.json`: replace owner, email, origin (for example your actual https domain), hostingProvider, hostingPrivacyUrl, logRetention and contactRetention. Use real service details, not promises you cannot fulfill.
3. Read the About, Contact, Privacy, Terms, Disclaimer and Editorial Policy pages. Review the financial/health assumptions and obtain specialist review where appropriate. Set `policiesReviewed` to true only after review, and `demo` to false.
4. Run `npm test`, `npm run build:release`. The release command deliberately refuses demo identity/domain settings. `npm run build` continues to work for demo previews.
5. Upload **the contents of dist**, including assets and all HTML files, to the website root. The release generates 146 canonical HTML pages, a compatibility page, a 404 page, assets, robots.txt and sitemap.xml. The preview uses noindex and a test sitemap at the GitHub Pages base. Never submit it.
6. Serve files directly. Return 404.html with status 404 for missing paths and avoid a homepage fallback. Use one HTTPS hostname. Serve / as the full calculator directory and /financial-calculator.html as the financial directory. The old /calculators.html canonical points to /. Keep .html extensions and enable gzip or Brotli. Cache hashed assets long term and revalidate HTML after deployment.
7. Open direct calculator links and reload them, check phone layouts, perform calculations, follow Contact email, and verify HTTPS and 404 behavior. Verify robots.txt allows crawling and sitemap.xml contains your real domain. You may submit the sitemap in Search Console for discovery; this does not guarantee indexing or AdSense approval.

## Advertising later

This build deliberately has no advertising or analytics scripts. The privacy policy accurately states that ads are inactive. Do not add fake publisher IDs or ads.txt entries.

When your real AdSense account is ready, follow its verification instructions, update the advertising/privacy disclosure to describe the actual services, and configure applicable consent controls before serving ads. For applicable European traffic use Google's certified CMP requirements; a decorative cookie banner is not a substitute. Generate ads.txt from the actual authorized publisher details when instructed. Keep ads clearly separate from Calculate/Reset buttons and results. Check the live site again before requesting review.

Official references:
- https://support.google.com/adsense/answer/7584263
- https://support.google.com/publisherpolicies/answer/10437794
- https://support.google.com/adsense/answer/13554116

## Content and review scope

All detailed calculation modes have a reproducible worked example, visible input values, a result, formula, scope explanation and contextual guidance. The examples are derived from the actual implementation, so they stay consistent when formulas change. This is not an independent accuracy audit or a claim of professional review. Legal pages are draft operational disclosures until real identity, hosting, email and publication review are completed.

## GitHub Pages preview

The workflow in `.github/workflows/pages.yml` builds for `https://drupalninja1.github.io/calchub/` on pushes to main and manual runs. Select GitHub Actions under Settings → Pages → Source. Use only one Pages deployment workflow. It publishes dist, excluding source files and local references. The existing demo flag keeps indexing disabled.

The default production URL is https://drupalninja1.github.io/calchub/. Run `npm run build`, `npm run check:build` and `npm run preview` and open http://127.0.0.1:4173/calchub/. Local development uses /. For the custom domain, set `origin` in `src/site-config.json` to `https://calculatorlink.net` only when the domain is connected and HTTPS works. This value takes precedence over the preview URL. Complete the privacy and review settings above and run `npm run build:release`. The workflow checks launch settings automatically when demo is false. The project robots.txt cannot control the github.io host root.
