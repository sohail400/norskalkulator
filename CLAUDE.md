# norskalkulator.com – Next.js (migrated from WordPress)

Static Next.js site (`output: 'export'`) replacing the WordPress site at https://norskalkulator.com/, deployed to Cloudflare from GitHub. The full plan is in `MIGRATION_PLAN.md`; audit findings and agreed decisions are in `audit/REPORT.md` (section 6).

## Non-negotiable SEO rules
SEO preservation is the highest priority. The site already ranks in Google and earns AdSense revenue.

1. **All 272 posts in `post-sitemap.xml` stay completely unchanged**: URL, title, description, headings, text, schema, calculator code and every internal link (even links that currently lead to redirects). No content edits, no link fixes, no rewording.
2. **URL structure never changes.** Flat `/<slug>/` with a trailing slash (e.g. `/tabelltrekk-kalkulator/`). Categories at `/kategori/<slug>/`, pagination at `/kategori/<slug>/page/<n>/`, author at `/author/<slug>/`.
3. **Copy, never re-create.** Head tags (title, description, robots, canonical, OG/Twitter) and JSON-LD are copied verbatim from the WordPress snapshot. Never hand-write or "improve" them.
4. **Robots and sitemaps replicate today's live output per URL.** 8 main categories are `index` and in `category-sitemap.xml`; `/kategori/blog/` and `/kategori/dato-og-tid/` are `noindex`; author pages are `noindex`. Do not change this.
5. **Redirects:** every URL that redirects on WordPress keeps the same redirect (tag URLs `/kategori/<tag>/` → homepage, missing pages → homepage as listed in audit data, no-slash → slash). Only genuinely unknown URLs get the real 404 page. No new redirects without approval.
6. **Calculators:** the original Custom HTML (HTML/CSS/JS) is output byte-for-byte. Never edit, reformat, minify or "fix" calculator code. Golden tests compare outputs with the live site. Only exception, approved by the owner: `&#038;` → `&` inside `<script>` of the 9 calculators in `SCRIPT_AMP_FIX` (scripts/export-content.mjs, audit/REPORT.md §11).
7. **AdSense/tracking:** same publisher `ca-pub-2643830947802944` (Auto Ads + Google consent message), Google tag `GT-PJWL4FBM`, Ahrefs analytics, `ads.txt` byte-for-byte.
8. **Never deploy to the production domain or change DNS.** Those steps are the site owner's (see `DEPLOY.md`). Cloudflare Workers (static assets, `wrangler.jsonc`) builds `main` automatically to the `*.workers.dev` staging address, which sends `X-Robots-Tag: noindex` (public/_headers). After launch a push to `main` goes live, so verify before pushing.

The only approved differences from WordPress: a real 404 page for unknown URLs, uppercase page URLs → 301 lowercase, AdSense script loaded once instead of twice, the 9-calculator `&#038;` fix (rule 6), no contact form on `/kontakt-oss/` (REPORT §12), no comment form under posts (REPORT §13). Side effect, no code change: 2 calculators that LiteSpeed's JS minifier breaks on WordPress work on the new site.

## How the site is built
- `scripts/crawl.mjs`: saves raw HTML of every live page to `baseline/html/` (the "before" snapshot).
- `scripts/export-wp.mjs`: exports posts/pages/categories/tags/media via the REST API to `baseline/wp/`.
- `scripts/export-content.mjs`: writes `content/posts/*.json` and `content/pages/*.json`. Article markup comes from the snapshot; the body comes verbatim from the API's `content.rendered`, followed by plugin blocks that only appear on the live page (Simple Author Box, Rank Math rich snippet). It checks that each page's visible text matches the live page.
- `scripts/extract-layout.mjs`: header/footer markup to `content/site/layout.json` (identical on all pages).
- `scripts/extract-theme.mjs`: each page's exact WordPress CSS (block CSS differs per page) to `public/css/<hash>.css` + `content/site/css.json`; postbuild links it.
- `scripts/export-archives.mjs`: categories, pagination and author pages from the snapshot to `content/archives/`.
- `scripts/fetch-assets.mjs`: images/theme JS into `public/` at the same paths as WordPress.
- `scripts/build-static.mjs`: robots.txt, ads.txt, sitemaps, feed (byte-for-byte) and `_redirects` into `public/`.
- `scripts/postbuild.mjs`: runs after `next build`; writes each page's exact WordPress `<body>` tag and menu highlight into `out/`.
- `scripts/compare.mjs`: compares every URL with the snapshot (run with the preview server on). Must show 0 differences.
- `scripts/check-staging.mjs`: checks a deployed host (code byte-for-byte, no-slash 301s, noindex only on staging, files).
- `components/RawHtml.jsx`: renders WordPress HTML without wrappers and without React touching the inner HTML, so calculator `<script>`s run exactly as on WordPress.

## Commands
- `npm run build`: static export to `out/` (+ postbuild)
- `node scripts/serve.mjs 3000`: preview `out/` like Cloudflare (slash redirects, 404 status)
- Re-crawl/re-export: `node scripts/crawl.mjs && node scripts/export-wp.mjs && node scripts/extract-layout.mjs && node scripts/export-content.mjs && node scripts/export-archives.mjs && node scripts/fetch-assets.mjs && node scripts/build-static.mjs`
- Verify: `npm run build`, then `node scripts/serve.mjs 3000`, `node scripts/compare.mjs`, `node tests/calculators.mjs check` and `node tests/tracking.mjs` (tracking test blocks all hits/ad requests: never remove that)

## Conventions
- JavaScript only (no TypeScript). React components in `components/`, build-time data access in `lib/`.
- `baseline/html`, `baseline/wp`, `baseline/gsc` are git-ignored (large/private); re-create them with the scripts.
