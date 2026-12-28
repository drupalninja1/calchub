# Publishing CalculatorLinks

<!-- inventory -->
**146 canonical routes** including 133 calculators (Finance 75, Health 28, Math 15, Everyday 15), 1 real estate directory, 5 main directories including home, 6 information pages and 1 HTML sitemap. The homepage alias and 404 are separate.
<!-- end inventory -->

The local demo is prepared for deployment, but it must not be submitted to AdSense with demo identity details. Approval is Google's decision; this project does not guarantee eligibility or approval.

## Configuration

Use [the example configuration](src/site-config.production.example.json) as a field checklist. Only [site-config.json](src/site-config.json) is loaded. Do not put secrets in these files. Fill the empty origin and replace every angle-bracket placeholder with confirmed public information. The origin is a bare HTTPS URL. The policy date uses YYYY-MM-DD. Log and contact retention must describe actual practice. Verify the mailbox can receive mail.

Keep demo true and policiesReviewed false until the domain, ownership, provider details and policies have been verified. During preview, leave origin empty for the GitHub project path. No domain or hosting subscription is configured by these commands.

## Before uploading

1. Buy the domain and choose HTTPS hosting. No purchase is needed for local preview.
2. Edit `src/site-config.json`: replace owner, email, origin (for example your actual https domain), hostingProvider, hostingPrivacyUrl, logRetention and contactRetention. Use real service details, not promises you cannot fulfill.
3. Read the About, Contact, Privacy, Terms, Disclaimer and Editorial Policy pages. Review the financial/health assumptions and obtain specialist review where appropriate. Confirm operator, email and hosting details before setting publicDetailsConfirmed to true. Set `policiesReviewed` to true only after review, and `demo` to false.
4. Run `npm test`, `npm run build:release`. The release command deliberately refuses demo identity/domain settings. `npm run build` continues to work for demo previews.
5. Upload **the contents of dist**, including assets and all HTML files, to the website root. The release generates all canonical HTML pages, a compatibility page, a 404 page, assets, robots.txt and sitemap.xml. The preview uses noindex and a test sitemap at the GitHub Pages base. Never submit it.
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

The GitHub Pages workflow runs tests and build:release on main pushes or manual runs. Only a passing release can upload dist. Demo or incomplete configurations block publication. Select GitHub Actions as the Pages source.

The default preview URL is https://drupalninja1.github.io/calchub/. Run `npm run build`, `npm run check:build` and `npm run preview` and open http://127.0.0.1:4173/calchub/. Local development uses /. For the custom domain, set `origin` in `src/site-config.json` to the confirmed HTTPS origin only when the domain is connected and HTTPS works. This value takes precedence over the preview URL. Complete the privacy and review settings above and run `npm run build:release`. Every workflow build requires confirmed production settings. The project robots.txt cannot control the github.io host root.

## Release from the project directory

Use the following commands in PowerShell after completing the real configuration.

```powershell
Set-Location 'C:\wamp64\www\calchub'
npm.cmd ci
npm.cmd test
npm.cmd run check:launch
npm.cmd run build:release
npm.cmd run check:browser
npm.cmd run preview
```

Stop if any command fails. Verify the preview and stop it with Ctrl+C. For GitHub Pages, configure the custom domain and DNS, ensure HTTPS works, review your changes in GitHub Desktop, commit and push main yourself. The existing workflow builds and publishes dist. For other static hosts, upload the contents of dist. Recheck the public homepage, a direct calculator URL, sitemap.xml and robots.txt.
