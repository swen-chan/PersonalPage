# Swen Chan — Personal Page

A bilingual personal profile and selected-work page for Swen Chan, published with GitHub Pages.

The page is designed for three audiences:

- teams hiring for product, technology, or marketing roles;
- founders and collaborators evaluating 0-to-1 product work;
- developer ecosystem and education partners.

## Content Structure

- Hero: positioning, remote and international availability, and contact links
- Selected Work: Trader Trainer, Xiangji, FunDeSci, Puff, and Deal Agent
- Product communications: a separate bilingual portfolio of product launches, developer guides, outreach, AI editing and financial writing
- Experience: Xiangji founder & full-stack delivery, FunDeSci technical leadership, ecosystem & education, independent finance & macro media (7 years), and hospital finance leadership (3 years)
- Contact

The source resume is not copied into this repository because it contains private contact information.

## Files

- `index.html`: semantic English content, metadata, and page structure for the default route
- `zh/index.html`: semantic Simplified Chinese content and metadata for the `/zh/` route
- `communications/index.html` and `zh/communications/index.html`: standalone static case studies with shared styles, illustration and icons in `communications/`
- `app.js`: shared bilingual content, links, route-aware language rendering, and project-stage interaction
- `styles.css`: visual system, hover expansion, and responsive layouts
- `assets/puff/`: the real Puff poster and deferred desktop preview video used by the project stage
- `assets/social/`: the 1200 × 630 Open Graph source artwork and generated PNG
- `scripts/check-seo.mjs`: local metadata, structured-data, sitemap, asset, and project-link consistency checks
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

Edit both communications pages directly in HTML. They share the site's visual
tokens but use natural scrolling and do not load the homepage script. The link
in Selected Work sits outside the project controls rebuilt by JavaScript.

The home and communications pages share the Trader Trainer screenshot. The two
learning maps are captures of the [English](https://aiweb3.school/en/) and
[Chinese](https://aiweb3.school/) curriculum pages. The project marks come from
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

## SEO Verification

Run the dependency-free regression check before publishing:

```bash
node scripts/check-seo.mjs
```

The check validates both language pairs, reciprocal `hreflang`, canonical and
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
