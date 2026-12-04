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

## Calculator requests

Set `SITE_CONTACT_EMAIL` in Workers Builds to enable the public calculator
request form. It opens a draft in the visitor's email app for them to send.
Use a monitored address with spam filtering. The site has no form submission
endpoint.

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

| Variable               | Value                                                      |
| ---------------------- | ---------------------------------------------------------- |
| `SITE_CONTACT_EMAIL`   | A monitored mailbox published on About and Privacy         |
| `ADSENSE_PUBLISHER_ID` | Override the default publisher ID `pub-1023248945910368`   |
| `ADSENSE_VERIFY`       | `true` to publish the Google AdSense verification meta tag |
| `ADSENSE_LIVE`         | Set to `false` to omit the AdSense script                  |
| `ADSENSE_SLOT_ID`      | Numeric ID of a responsive display ad unit                 |

The shared page head includes the AdSense script for the configured publisher.
The same publisher ID generates the seller line in `/ads.txt`. Optional manual
ad placement is limited to calculator explanatory content on the production
domain and is skipped on shared input URLs.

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
5. Enable Auto ads for the site under Ads in the AdSense account. Review the
   placement preview. For desktop ads on both sides, open Overlay formats,
   enable Side rail ads, and set Advanced settings > Side rail ad position to
   Left and right. Apply the settings to the site. Set a slot ID only if you
   also want a manual display unit.
6. Use the account's message preview tools to verify regional choices, consent
   revocation, and US opt-out links. Check mobile and desktop for unobstructed
   inputs and results and acceptable layout shift. Avoid clicking your own ads.

Disable the AdSense script by setting `ADSENSE_LIVE` to `false` and redeploying.
The verification and seller entries are configured independently.
