# norskalkulator.com – Next.js (migrated from WordPress)

Static Next.js site (`output: 'export'`) replacing the WordPress site at https://norskalkulator.com/, deployed to Cloudflare from GitHub. The full plan is in `MIGRATION_PLAN.md`; audit findings and agreed decisions are in `audit/REPORT.md` (section 6).

## Non-negotiable SEO rules
SEO preservation is the highest priority. The site already ranks in Google and earns AdSense revenue.

1. **All 272 posts in `post-sitemap.xml` stay completely unchanged**: URL, title, description, headings, text, schema, calculator code and every internal link (even links that currently lead to redirects). No content edits, no link fixes, no rewording. **Exception, requested by the owner 2026-12-14:** pages listed in `data/pages/index.js` (now only `/tabelltrekk-kalkulator/`), see "Pages with a data file".
2. **URL structure never changes.** Flat `/<slug>/` with a trailing slash (e.g. `/tabelltrekk-kalkulator/`). Categories at `/kategori/<slug>/`, pagination at `/kategori/<slug>/page/<n>/`, author at `/author/<slug>/`.
3. **Copy, never re-create** (except through the SEO layer below). Head tags (title, description, robots, canonical, OG/Twitter) and JSON-LD are copied verbatim from the WordPress snapshot. Never hand-write or "improve" them.
4. **Robots and sitemaps replicate today's live output per URL.** 8 main categories are `index` and in `category-sitemap.xml`; `/kategori/blog/` and `/kategori/dato-og-tid/` are `noindex`; author pages are `noindex`. Do not change this.
5. **Redirects:** every URL that redirects on WordPress keeps the same redirect (tag URLs `/kategori/<tag>/` → homepage, missing pages → homepage as listed in audit data, no-slash → slash). Only genuinely unknown URLs get the real 404 page. No new redirects without approval.
6. **Calculators:** the original Custom HTML and JS are output byte-for-byte. Their CSS gets the colours, fonts and corners of the design at build time (`lib/skin.js`, owner's request). Never edit, reformat, minify or "fix" calculator code. Golden tests compare outputs with the live site. Only exception, approved by the owner: `&#038;` → `&` inside `<script>` of the 9 calculators in `SCRIPT_AMP_FIX` (scripts/export-content.mjs, audit/REPORT.md §11).
7. **AdSense/tracking:** same publisher `ca-pub-2643830947802944` (Auto Ads + Google consent message), Google tag `GT-PJWL4FBM`, Ahrefs analytics, `ads.txt` byte-for-byte. The three libraries are added one after another once the page has loaded (`components/SiteScripts.jsx`, REPORT §22); the ids, keys and settings are the same as on WordPress.
8. **Never deploy to the production domain or change DNS.** Those steps are the site owner's (see `DEPLOY.md`). Cloudflare Workers (static assets, `wrangler.jsonc`) builds `main` automatically to the `*.workers.dev` staging address, which sends `X-Robots-Tag: noindex` (public/_headers). After launch a push to `main` goes live, so verify before pushing.

The only approved differences from WordPress: a real 404 page for unknown URLs, uppercase page URLs → 301 lowercase, AdSense script loaded once instead of twice, the 9-calculator `&#038;` fix (rule 6), no contact form on `/kontakt-oss/` (REPORT §12), no comment form under posts (REPORT §13). Side effect, no code change: 2 calculators that LiteSpeed's JS minifier breaks on WordPress work on the new site.

## Technical SEO layer (audit/REPORT.md §18)
The owner asked for technical SEO fixes after launch. `content/` stays the verbatim WordPress copy; `scripts/seo-layer.mjs` (called by postbuild) adds the fixes to the built HTML at exact positions. Never edit `content/posts` etc. for this; use:
- `content/site/seo-overrides.mjs`: new titles/descriptions. Delete a line to go back to the WordPress text.
- `content/site/calculator-fixes.json` also holds the /h-bjelke-kalkulator/ fix (2026-12-16, owner): HEB section data from ArcelorMittal's EN 10365 table (weight was HEA, HEB 320–400 stiffness too high), deflection unit 1e3→1e4, Beregning tab picks the smallest HEB that passes. Its iOS look (light only; dark mode removed at the owner's request) is in fixes.css under `.postid-2466`.
- `/taxi-pris-kalkulator/` (owner 2026-12-17, calculator-fixes.json): popular airport routes (distance/time from OpenStreetMap routing, OSRM), optional travel time (estimated at 40 km/t), day and evening prices side by side, short note under the result; Oslo Taxi and Bergen Taxi rates from their price lists (checked 17.12.2026; Trøndertaxi option removed, no readable tariff), Bergen bomavgift 10 kr; section "Satser, formel og kilder" (page-tweaks) with Konkurransetilsynet's maximum prices from 1.12.2026. Re-check the rates once a year. CSS in fixes.css under `#tpCalcWrap`.
- **Calculator buttons (owner rule, 2026-12-19):** every calculator we update must have three buttons: Beregn (calculate), Nullstill (clear) and Last ned PDF (download the result). Reusable PDF helper: `data/snippets/nk-pdf.js` (inline it into the calculator via calculator-fixes; first used on /downlights-kalkulator/ with a Del resultat share link too). WordPress calculator code often uses CRLF line endings: multi-line calculator-fixes anchors must use `\r\n`.
- `content/site/page-tweaks.json` (2026-12-16, /matteregner/): per page `before`/`replace`/`remove` (selectors in main), extra SoftwareApplication fields, `faq` (`{at, qa}`: replaces the old Rank Math FAQ block with these questions and makes them the only FAQ schema; /downlights-kalkulator/ 2026-12-19), `modified` (visible date + schema dates after a real content change).
- `/skattekalkulator-pensjonist/` (owner 2026-12-20, after a GSC review): the 2026 pensioner tax deduction raised by the Storting from 1.1.2026 (Innst. 459 L (2025–2026); Skatteetaten: max 39 100 kr, 19,1 % from 294 200 kr, 6 % from 437 100 kr) in calculator-fixes; page-tweaks: exact example table, worked example, rates 2022–2026 table (Skatteetaten), corrected FAQ and `faqSchema` (FAQ schema = these Q&As, markup kept). Calculator rebuilt 2026-12-20 (calculator-fixes replaces the whole widget): iOS look, Per år/Per måned, months with pension (Skatteetaten: max fradrag and thresholds × months/12), rows add up to the rounded total, Beregn/Nullstill/Last ned PDF (nkPdf). Update every new tax year.
- **Internal links (owner 2026-12-21):** `scripts/seo-layer.mjs` removes the WordPress tag links (`span.tags-links`) and points every internal link that would hit a 301 at its final page (from `public/_redirects`); links whose redirect goes to the homepage need a target in `content/site/link-fixes.json`, or the build fails. The redirects themselves stay.
- `content/site/labels.json`, `faq-fixes.json`, `fixes.css`, `phone-layout.json`, `page-fixes.json` (generated by `scripts/make-page-fixes.mjs`), `images.json` (generated by `scripts/make-images.mjs`).
- `scripts/audit.mjs` runs after every build and **fails it on any error**. Accepted cases with a reason: `content/site/audit-exceptions.json`.

## Pages with a data file (audit/REPORT.md §20)
`/tabelltrekk-kalkulator/` was rewritten at the owner's request. Content: `data/pages/tabelltrekk-kalkulator.js`; template: `components/ToolPage.jsx`; maths: `lib/tabelltrekk.js` (the page's script is built from it); calculator markup/CSS/page code: `data/calculators/`. Old address variants redirect to it through `content/site/redirect-overrides.json`.
- Amounts in the text are calculated, never typed. Change `updated` only when the content really changes (it is the sitemap date).
- Tests: `node tests/tabelltrekk.mjs` (maths = Skatteetaten's official tables), `node tests/tabelltrekk-page.mjs --external` (built page, preview server on).
- **New tax year:** update `RATES`, `tests/golden/trekktabell-<year>.json` and the year in the texts.
- `/trappekalkulator/` was rewritten the same way (owner, 2026-12-15, after the November 2026 core update): content `data/pages/trappekalkulator.js`, maths `lib/trapp.js`, calculator `data/calculators/trapp.*`. Rules come from DiBK's guidance to TEK17 § 12-14/12-15 only. Tests: `node tests/trapp.mjs`, `node tests/trapp-page.mjs --external`.
- `/kalorier-i-mat-kalkulator/` (new, owner 2026-12-19): food data `public/data/matvarer.json` from Matvaretabellen (Mattilsynet, CC BY 4.0, attribution required), built by `node scripts/make-matvarer.mjs foods.json groups.json <year>` from the API files (matvaretabellen.no/api). The page fetches the JSON only when the visitor searches. New version each year: re-run the script and update the year in `data/pages/kalorier-i-mat-kalkulator.js` and `kalorier.html`.
- `/gram-til-dl/` (new, owner 2026-12-20): weights per dl/spiseskje are Matvaretabellen's own portion weights (`lib/gramdl.js`, from public/data/matvarer.json; CC BY 4.0, keep the attribution). Re-check them when matvarer.json is rebuilt.
- `/lonnsoppgjor-kalkulator/` (new, owner 2026-12-20): `lib/lonnsoppgjor.js` RAMMER (NHO/Norsk Industri rammebetraktninger) and KPI_ANSLAG (TBU); add a row after each spring's frontfag settlement.
- `/dollar-til-nok-kalkulator/` (new, owner 2026-12-20): `lib/dollar.js`, snapshot `data/dollar.json` (daily rate, 12 monthly and yearly averages from 2015, Norges Bank) inlined as NK_DATA; the browser fetches today's rate. Refresh with `node scripts/make-dollar.mjs` (each January for the new yearly average), then build.
- `/valuta-kalkulator/` (new, owner 2026-12-19): rates from Norges Bank's open API (`lib/valuta.js`). The browser fetches today's rates after load (Norges Bank allows CORS from our origin); until then it uses the snapshot `data/valuta.json`, inlined as `NK_DATA` via `calculator.data` (components/ToolPage.jsx). The page text quotes the snapshot with its date. Refresh now and then: `node scripts/make-valuta.mjs`, then build.

## Category pillar pages (owner approved 2026-12-14)
`/kategori/okonomi/` page 1 is a pillar page: content `data/pages/kategori-okonomi.js` (registered in `categoryPages`), template `components/CategoryPillar.jsx` (H1, intro, jump links, popular tools, all tools by `group` from data/tools.js, guide text, FAQ, sources, related categories; schema CollectionPage + ItemList + FAQPage + BreadcrumbList). Figures in the text come from the listed Norwegian sources (Arbeidstilsynet, Nav, SSB); refresh them when G (1 May) or KPI changes and update `updated`. Since 2026-12-15 also: "Hva vil du regne ut?" (`tasks`), "Se også" cross-category links per group (`also`, optional in CategoryPillar), sections on valuta, barnebidrag/samlivsbrudd and tips, 11 FAQs; dagpenger/sykepenger figures (62,4 %, 6 G = 819 294 kr) from nav.no.
- Økonomi = 61 tools in 8 groups (dollar-til-nok-kalkulator added 2026-12-20 in Valuta, lonnsoppgjor-kalkulator added 2026-12-20 in Lønn, barnetrygd-kalkulator added 2026-12-20 in Familie, iban-kalkulator added 2026-12-20 in Valuta, valuta-kalkulator added 2026-12-19 in Valuta, yrkesskade-erstatning-kalkulator added 2026-12-19 in Forsikring, stillingsprosent-kalkulator 2026-12-19 in Lønn; 51 + sykepenger and kpi-kalkulator from Lån og kreditt, barnebidrag from Hus og hjem, 2026-12-14). Moved out (category only, URLs unchanged): mva, toll, formuesverdi → skatt; lanekalkulator-2026 → lan-kreditt; nettleie, norgespris → hus-hjem; taxi-pris → bil-motor.
- `/kategori/skatt/` is a pillar page too (`data/pages/kategori-skatt.js`, 23 tools in 6 groups (sosiale-kostnader moved in from Lån og kreditt), figures from Skatteetaten's 2026 rates: trinnskatt, trygdeavgift, minstefradrag, formuesskatt; refresh each new tax year). No merges or moves there; `momskalkylator` (Swedish) is hidden.
- `/kategori/lan-kreditt/` pillar: `data/pages/kategori-lan-kreditt.js`, 16 tools in 5 groups; lending rules from utlånsforskriften (Lovdata). svangerskap-kalkulator moved to helse-kropp.
- `/kategori/hus-hjem/` pillar: `data/pages/kategori-hus-hjem.js`, 38 tools in 7 groups (betong-kalkulator added 2026-12-20 in materialer; sources Skatteetaten dokumentavgift, Enova). drivstoffkalkulator moved to bil-motor; `/kategori/hus-hjem/page/2/` 301 → page 1 (retired-pages.json).
- `hidden: true` in data/tools.js (the two Swedish pages): live and in the sitemap, but not in category lists, menus, search or related tools.
- **Merged pages:** `content/site/retired-pages.json` (approved 301s): `/hoyrentekonto-kalkulator/` → `/hoeyrentekonto-kalkulator/`, `/lonnsutvikling-kalkulator/` → `/loennsutvikling-kalkulator/`, `/kpi-kalkulator-inflasjonskalkulator-for-norge/` → `/prisindeks-kalkulator/`, `/kategori/okonomi/page/2–4/` → `/kategori/okonomi/`. They are not built, leave the sitemaps (postbuild) and 301 in `public/_redirects` (build-static.mjs adds them; baseline/ here lacks wp/tags.json, so the 12 lines were added to `_redirects` by hand in the same order the script uses).

## Design "Search-first" (audit/REPORT.md §21)
Replaces the WordPress theme on every page. **No page addresses were added or changed; do not add any.**
- Tokens and base styles: `app/globals.css` (Tailwind v4, prefix `tw:`, utilities are `!important`). Base rules for articles use `:where(.entry-content)` so a calculator's own CSS always wins.
- Data: `data/tools.js` (249 tools; `node scripts/make-tools.mjs` adds new posts and keeps edits), `data/categories.js`, `data/site.js` (header, footer, homepage text). Menus, homepage, category cards, related tools, llms.txt and `public/search-index.json` (`scripts/build-search.mjs`, before every build) come from these; the audit fails if they do not match the pages.
- Components: `components/` (Header, MegaMenu, SearchBox, HomePage, CategoryPage, Cards, Footer …), `components/layouts/ToolLayout.jsx`. The full A–Å list is the homepage section `/#alle-kalkulatorer`, not a page.
- Menus and search run on one small plain script, `components/client/ui.js` → `/assets/ui-<hash>.js`. Pages carry no React code in the browser: keep it so (speed, and React would disturb the calculators).
- `lib/article.js` cuts a WordPress article into header/intro/content without rewriting it.
- Not used on pages any more: `public/css/`, `content/site/css.json`, `content/site/layout.json`.

## Speed (audit/REPORT.md §22)
- No web font since 2026-12-15 (iOS look, owner): the system font stack is in `--font-inter` (`app/globals.css`, the name is kept because `lib/skin.js` uses it). Do not add a web font back; if ever, never preload it (it delayed the first text on phones from 0.8 to 3.0 s).
- Black and off-white "Mac app" theme (owner 2026-12-16, replaces the blue/navy): page #f5f4f0, ink and buttons #141414, soft fills #ecebe6, lines #e6e4dd, muted text #6b6a65; logo text all black. No blue anywhere (also in lib/skin.js, data/calculators/*.css, fixes.css). Homepage: "Nytt" badge → /metodikk/, big H1, search, black/grey buttons, facts, and a Mac window (traffic-light bar, category sidebar on desktop) holding Populære kalkulatorer.
- `/metodikk/` (owner-approved new URL, 2026-12-16): `data/pages/metodikk.js` with `info: true` (no calculator, no category: AboutPage schema, no Kilde pill); linked from the footer, mobile menu and homepage.
- iOS look (owner 2026-12-15): page is the off-white above, the article is a white 16 px card, cards without borders, `viewport-fit=cover` with safe-area padding. No blur, no dark mode, no bottom bar (owner). Overrides of Tailwind classes go in `@layer theme` with !important (end of globals.css).
- The photo at the top of an article has `fetchpriority="high"` and is never lazy; its `sizes` follows the column width (`scripts/seo-layer.mjs`).
- Judge speed with PageSpeed Insights, not a local Lighthouse: on the owner's computer the blocking time is many times too high.

## How the site is built
- `scripts/crawl.mjs`: saves raw HTML of every live page to `baseline/html/` (the "before" snapshot).
- `scripts/export-wp.mjs`: exports posts/pages/categories/tags/media via the REST API to `baseline/wp/`.
- `scripts/export-content.mjs`: writes `content/posts/*.json` and `content/pages/*.json`. Article markup comes from the snapshot; the body comes verbatim from the API's `content.rendered`, followed by plugin blocks that only appear on the live page (Simple Author Box, Rank Math rich snippet). It checks that each page's visible text matches the live page.
- `scripts/extract-layout.mjs`: header/footer markup to `content/site/layout.json` (identical on all pages).
- `scripts/extract-theme.mjs`: each page's exact WordPress CSS (block CSS differs per page) to `public/css/<hash>.css` + `content/site/css.json`; postbuild links it.
- `scripts/export-archives.mjs`: categories, pagination and author pages from the snapshot to `content/archives/`.
- `scripts/fetch-assets.mjs`: images/theme JS into `public/` at the same paths as WordPress.
- `scripts/build-static.mjs`: robots.txt, ads.txt, sitemaps, feed (byte-for-byte) and `_redirects` into `public/`.
- `scripts/postbuild.mjs`: runs after `next build`; writes each page's exact WordPress `<body>` tag and the design's CSS into `out/`.
- `scripts/compare.mjs`: compares every URL with the snapshot (run with the preview server on). Must show 0 differences. Homepage and lists: only title, meta, text of the category and that no linked page is lost.
- `scripts/check-staging.mjs`: checks a deployed host (code byte-for-byte, no-slash 301s, noindex only on staging, files).
- `components/RawHtml.jsx`: renders WordPress HTML without wrappers and without React touching the inner HTML, so calculator `<script>`s run exactly as on WordPress.

## Commands
- `npm run build`: static export to `out/` (+ postbuild)
- `node scripts/serve.mjs 3000`: preview `out/` like Cloudflare (slash redirects, 404 status)
- Re-crawl/re-export: `node scripts/crawl.mjs && node scripts/export-wp.mjs && node scripts/extract-layout.mjs && node scripts/export-content.mjs && node scripts/export-archives.mjs && node scripts/fetch-assets.mjs && node scripts/build-static.mjs`
- Keyboard, menus, search and width check (preview server on): `node tests/ui.mjs`
- Phone and accessibility check (with the preview server on): `node tests/mobile-a11y.mjs`
- Verify: `npm run build`, then `node scripts/serve.mjs 3000`, `node scripts/compare.mjs`, `node tests/calculators.mjs check` and `node tests/tracking.mjs` (tracking test blocks all hits/ad requests: never remove that)

## Conventions
- JavaScript only (no TypeScript). React components in `components/`, build-time data access in `lib/`.
- `baseline/html`, `baseline/wp`, `baseline/gsc` are git-ignored (large/private); re-create them with the scripts.
