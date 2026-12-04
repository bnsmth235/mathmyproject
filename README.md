# Math My Project

Free material calculators for construction, landscaping, and DIY projects.
Astro builds static HTML and each calculator runs in the browser.

## Development

Use Node from `.nvmrc` and run `npm ci` followed by `npm run dev`.
Run `npm run check`, `npm run lint`, `npm run format:check`, and `npm test`
for local validation. Run `npm run build` to generate `dist/`.
Install Chromium with `npx playwright install chromium` and run
`npm run test:e2e` against the built site.

## Deployment

In Cloudflare **Workers & Pages**, connect the GitHub repository to Workers
Builds with these settings.

| Setting                           | Value                                             |
| --------------------------------- | ------------------------------------------------- |
| GitHub repository                 | `bnsmth235/mathmyproject`                         |
| Worker name                       | `math-my-project`                                 |
| Production branch                 | `main`                                            |
| Root directory                    | Repository root (leave blank)                     |
| Build command                     | `npm run build`                                   |
| Deploy command                    | `npx wrangler deploy`                             |
| Dependency installation           | Automatic (leave `SKIP_DEPENDENCY_INSTALL` unset) |
| Required app variables or secrets | None                                              |

Workers Builds uses the npm lockfile and the Node version in `.nvmrc`.
Astro generates `dist/`, which Wrangler serves as static assets. Set the
canonical hostname in `astro.config.mjs` using the `site` option. The
production value is `https://mathmyproject.com`. Use `npx wrangler dev`
after building to check static asset routing locally. GitHub Actions runs
verification checks. Cloudflare Workers Builds handles deployment.

Attach `mathmyproject.com` as a custom domain after configuring its Cloudflare
DNS zone. Enforce HTTPS and redirect `www` to the apex while preserving the
path and query. After a production smoke test, disable the temporary production
`workers.dev` hostname. Use Workers deployment history to roll back if needed.
Verify the Search Console domain property with a DNS TXT record and submit
`/sitemap-index.xml`.

## Adding a calculator

The directory includes Cubic Yard, Gravel, Concrete Slab, Square Footage,
Mulch, Soil, Board Foot, Concrete Cost, Paver Base, and Fence Post.

Register the slug, description, category, and search terms in
`src/calculators/directory.ts`. Add a title, formula, worked example, practical
guidance, and related links in `src/calculators/content.ts`. Update the directory
cards and homepage groupings. Add pure calculation functions with unit tests,
reuse shared measurement fields and styles, and wire the form into the static
calculator page. Astro generates the canonical routes and XML sitemap.

## AdSense and privacy

Set these optional build variables, then rebuild and deploy.

| Variable               | Value                                                                |
| ---------------------- | -------------------------------------------------------------------- |
| `SITE_CONTACT_EMAIL`   | A monitored mailbox published on About and Privacy                   |
| `ADSENSE_PUBLISHER_ID` | Your Google-provided `pub-` ID                                       |
| `ADSENSE_VERIFY`       | `true` to publish the Google AdSense verification meta tag           |
| `ADSENSE_LIVE`         | Defaults to off. Set to `true` only after approval and consent setup |
| `ADSENSE_SLOT_ID`      | Numeric ID of a responsive display ad unit                           |

A Publisher ID generates the Google seller line in root `/ads.txt`. Without
one, the file is empty. Compare the generated line with your AdSense account
instructions and verify the public HTTPS URL returns 200 and plain text after
deployment. Verification uses Google's supported meta tag while advertising is
disabled. Live manual delivery is limited to the production apex and one
placement in calculator explanatory content. Shared input URLs skip ad loading.

### Site owner checklist

1. Set and verify the monitored contact mailbox. Deploy and check HTTPS,
   About, Privacy, calculator pages, `robots.txt`, and the sitemap.
2. Sign in to [AdSense](https://adsense.google.com/), add
   `mathmyproject.com`, and deploy the exact account publisher ID and
   verification tag. Verify the site and public `/ads.txt`.
3. Request review and wait for the site to show **Ready**.
4. In Google's [Privacy & messaging](https://support.google.com/adsense/answer/10924669),
   publish the European regulations message for the EEA, UK, and Switzerland
   using Google's certified CMP with TCF. Configure the applicable
   [US state messages](https://support.google.com/adsense/answer/10960771),
   opt-outs, restricted processing and Global Privacy Control handling.
   Set the privacy policy URL to `https://mathmyproject.com/privacy/`.
   Confirm that the policy matches the selected ad partners and practices.
5. Create a responsive display unit, set its slot ID, and leave Auto ads
   off in the AdSense account. To use Auto ads later, review Google's account
   placement preview and exclusions, exclude calculator controls, and disable
   overlays such as anchors and vignettes before activation.
6. After approval and consent setup, enable live ads and deploy. Use the
   account's message preview tools to verify regional choices, consent
   revocation, and US opt-out links. Check mobile and desktop for unobstructed
   inputs and results and acceptable layout shift. Avoid clicking your own ads.

Disable advertising by removing `ADSENSE_LIVE` or setting it to `false`
and redeploying. This preserves verification and the seller line while the
publisher ID stays configured.
