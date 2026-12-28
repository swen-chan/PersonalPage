# Swen Chan — Personal Page

A bilingual personal profile and selected-work page for Swen Chan, published with GitHub Pages.

The page is designed for three audiences:

- teams hiring for product, technology, or marketing roles;
- founders and collaborators evaluating 0-to-1 product work;
- developer ecosystem and education partners.

## Content Structure

- Hero: positioning, remote and international availability, and contact links
- Selected Work: Trader Trainer, Xiangji, FunDeSci, Puff, and Deal Agent
- Product communications: a separate bilingual portfolio of product launches, developer guides, outreach, AI editing and independent writing
- Developer education: a five-minute Hermes demo guide, bilingual course materials, a local Ethereum fee exercise, and two short teaching stories
- Experience: Xiangji founder & full-stack delivery, FunDeSci technical leadership, ecosystem & education, Swen View (independent writing since 2020), and hospital finance leadership (3 years)
- Contact

The source resume is not copied into this repository because it contains private contact information.

## Files

- `index.html`: semantic English content, metadata, and page structure for the default route
- `zh/index.html`: semantic Simplified Chinese content and metadata for the `/zh/` route
- `communications/index.html` and `zh/communications/index.html`: standalone static case studies with shared styles, illustration and icons in `communications/`
- `developer-education/index.html` and `zh/developer-education/index.html`: static lessons with shared styling, illustration and progressive enhancements in `developer-education/`
- `app.js`: shared bilingual content, links, route-aware language rendering, and project-stage interaction
- `styles.css`: visual system, hover expansion, and responsive layouts
- `assets/puff/`: the real Puff poster and deferred desktop preview video used by the project stage
- `assets/social/`: the 1200 × 630 Open Graph source artwork and generated PNG
- `scripts/check-seo.mjs`: local metadata, structured-data, sitemap, asset, and project-link consistency checks
- `admin/`: private analytics dashboard UI, excluded from public navigation and the sitemap
- `analytics.js`, `analytics-links.json` and `analytics-config.js`: public tracker, allowed link labels and API address
- `backend/`: Node server, authenticated reporting API, and DuckDB aggregate store
- `favicon.svg`: site icon
- `sitemap.xml`: canonical URL discovery for direct submission to webmaster tools
- `robots.txt`: site-wide crawler rules and sitemap location
- `CNAME`: GitHub Pages custom domain for `swenchan.me`
- `.nojekyll`: direct static-file publishing on GitHub Pages

## Content Editing Rule

Homepage content is intentionally kept in static HTML and shared JavaScript:

- `index.html` contains meaningful English content for search engines, link readers, and no-JavaScript environments.
- `zh/index.html` contains meaningful Simplified Chinese content for the same audiences.
- `app.js` contains the authoritative bilingual data used after JavaScript loads on either route.

When changing English copy, update `index.html` and `app.js`. When changing Chinese
copy, update `zh/index.html` and `app.js`. Run the SEO check to verify that the two
routes, metadata, language links, and local assets remain consistent.

Edit the English and Chinese HTML files for Communications and Developer
Education directly. They share the site's visual tokens, scroll naturally and
do not load the homepage script. Both links in Selected Work sit outside the
project controls rebuilt by JavaScript.

The home and communications pages share the Trader Trainer screenshot.
Communications shows the [English](https://aiweb3.school/en/) or
[Chinese](https://aiweb3.school/) AI × Web3 School homepage. Developer Education
shows the matching learning map. The project marks come from
[AI × Web3 School](https://aiweb3.school/favicon-vector.svg),
[Virtuals](https://www.virtuals.io/v2/logo.svg) and
[Hermes Agent](https://hermesagent.com/docs/img/logo.png).

Do not add unverified project results, metrics, role titles, dates, or credentials. Prefer a shorter verified statement over a broader unsupported one.

The Puff media in `assets/puff/` comes from the public Puff prototype linked from the Puff project card. The video source is attached only after desktop hover so it does not block the initial page load.

## Local Preview

From this directory, run:

```bash
python3 -m http.server 8080
```

Then open:

- `http://localhost:8080/`
- `http://localhost:8080/zh/`
- `http://localhost:8080/communications/`
- `http://localhost:8080/zh/communications/`
- `http://localhost:8080/developer-education/`
- `http://localhost:8080/zh/developer-education/`

Use this static preview for Developer Education. Try both starting points in
`#hermes`, copy the exercise and switch languages at `#fee-lab`. The three caps
give 0.000462 ETH, 0.000441 ETH and no inclusion in the current block. Disable
JavaScript to check the two paths, selectable exercise text and comparison table.
The lesson needs no keys, wallet, backend or analytics.

## Private analytics

Use Node 22.14 or newer for the dashboard. The Python preview above serves static files only.
Run these commands from the repository root.

```bash
npm ci --ignore-scripts
npm test
npm start
```

Open [the dashboard](http://127.0.0.1:8080/admin/) and use the temporary password printed in the terminal.
Visit [the local site](http://127.0.0.1:8080/zh/) in another tab and refresh the dashboard to see activity.
Local counts persist in `~/.local/state/swenchan/dev/analytics.duckdb`. The temporary password and sessions
expire on restart. Set `ANALYTICS_ADMIN_PASSWORD` in the server environment to use a stable password.
Use `PORT` to change the port and bypass proxies for `localhost`, `127.0.0.1` and `::1`.

Only the home and communications pages in both languages report to the same site.
Developer Education and the admin page never load the tracker.
A visit is scoped to a tab with a 30-minute inactivity window. Only the last active time is kept in session
storage. Without storage, a new page starts a new visit. There is no cross-tab visitor identifier or unique
person count. Frontmost visible time is sent in increments every 15 seconds, on navigation and on hide.
Page time includes stationary reading. Reports estimate average visit length from total visible time divided
by visit starts in the period. A long visit across midnight can affect adjacent periods.

Sections and expanded projects qualify after 2 seconds at half the height of the shorter of the viewport or
element. Each document counts an impression and a project outbound action at most once per project per
Shanghai day. Choosing a project or using its external link also qualifies it. The link ranking counts all
clicks. Hover and automatic rotation do not count as selections. Use `?preview=1` or `?mode=preview` to
exclude a page load. GPC and DNT opt-outs are respected. The service stores counts and durations grouped by
Shanghai day, page, language and predefined metric. Only views and visits keep hourly totals. It does not
save request addresses, raw URLs, user agents or visitor histories. The collector is public and counts are
best effort. Network loss, filters and automated traffic can affect them.

### Production analytics

The GitHub Pages build serves the public site and the [admin UI](https://swenchan.me/admin/).
Only the exact production origin enables the CloudBase API in `analytics-config.js`. The local Node server
serves its own config pointing to its own DuckDB instance. Previews and forks stay disconnected.

The `swen-stats` event function uses the CloudBase NoSQL collection `swen_site_metrics` with ADMINONLY
permissions. The gateway forwards the path under `/api/swen-stats`. The function uses runtime credentials
and requires `SITE_ENV_ID` and `SITE_ADMIN_HASH` (the SHA-256 hex digest of a random 192-bit password).
Keep the random password outside the web root. Deploy only the allowlisted function package generated by
`node scripts/package-analytics.mjs` in `.local/functions/swen-stats`. Preserve the existing function
environment on updates. Never publish credentials or grant browser clients database access.

Production uses an eight-hour bearer session held only in page memory. Refreshing the page requires a new
login. Use the dashboard refresh button to fetch the latest results. Logout revokes the server-side digest.
The collector and reports use separate daily documents for the production and verification scopes.
An isolated browser test with the user-agent marker `Swen-SiteCheck/1.0` exercises the same protected
report and collection paths without adding visits to the public site's figures. Check anonymous 401 responses,
the authenticated report before and after a page visit, and logout. An HTTP 204 alone does not prove a write.

## SEO Verification

Run the dependency-free regression check before publishing:

```bash
node scripts/check-seo.mjs
```

The check validates all three language pairs, reciprocal `hreflang`, canonical and
social metadata, the shared `Person` on `ProfilePage` and `CollectionPage`, local
assets, the Open Graph image, the custom domain, the sitemap URLs, and contact
and project links in static HTML and bilingual app data.

The custom domain serves [robots.txt](https://swenchan.me/robots.txt) at the
site root. It allows crawling and points to the bilingual
[sitemap](https://swenchan.me/sitemap.xml).

## Deployment

GitHub Pages is configured to publish the `main` branch from the repository root:

- [English](https://swenchan.me/)
- [简体中文](https://swenchan.me/zh/)

Before publishing:

1. Verify English and Chinese content.
2. Check desktop and mobile layouts.
3. Test every external link.
4. Confirm `robots.txt`, `sitemap.xml`, canonical URL, and structured data.
5. Review the Git diff before committing and pushing.
