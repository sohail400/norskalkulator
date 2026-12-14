# Phase 1 Audit Report: norskalkulator.com

Crawled and exported on 2026-12-12. All numbers come from the scripts in `scripts/`, run against the live site.

**Files produced**
| File | Contents |
|---|---|
| `baseline/html/` | Raw HTML of all 321 live pages (the "before" snapshot for later comparison) |
| `baseline/files/` | `robots.txt`, `ads.txt`, RSS feed, all 4 sitemap files, exactly as served |
| `baseline/wp/` | REST API export: 272 posts, 11 pages, 10 categories, 755 tags, 53 media items |
| `baseline/crawl.json` | Every URL crawled, with status code, redirect target and where it was found |
| `audit/urls.csv` | Master URL inventory (opens in Excel) |
| `audit/seo.json` | Per page: title, description, canonical, robots, OG/Twitter, H1–H3, breadcrumbs, JSON-LD, links, images, ads, tracking |
| `audit/calculators.csv` / `.json` | Per calculator: code size, complexity, technical flags |

---

## 1. URL inventory

| Type | Count | Indexable | In sitemap |
|---|---|---|---|
| Calculator pages (posts + 2 pages) | 248 | yes | yes |
| Blog articles | 26 (one of them, `hvor-mange-uker-er-det-til-jul`, has a countdown widget) | yes | yes |
| Info / legal / hub pages | 8 | yes | yes |
| Homepage | 1 | yes | yes |
| Categories in sitemap | 8 | yes | yes |
| Categories **not** in sitemap: `/kategori/blog/`, `/kategori/dato-og-tid/` | 2 | **noindex** | no |
| Category pagination (`/kategori/okonomi/page/2/` etc.) | 9 | yes | no |
| Homepage pagination `/page/2/` | 1 | canonical → `/` | no |
| Author archive + pagination (`/author/<slug>/`, pages 1–14) | 14 | **noindex** | no |
| **Total live pages (HTTP 200)** | **321** | | 291 |

Plus system files: `robots.txt`, `ads.txt`, `/feed/`, `sitemap_index.xml` and its 3 child sitemaps. All 272 posts in the API are in the sitemap; nothing is missing.

**Still needed from you (Phase 0):** a Google Search Console export of every URL with impressions. It may list old URLs that are no longer linked anywhere, and those must keep working too.

### Current URL behavior (must be reproduced)
| Request | WordPress today |
|---|---|
| `http://norskalkulator.com/` | 301 → `https://norskalkulator.com/` |
| `https://www.norskalkulator.com/` | 301 → `https://norskalkulator.com/` |
| `/lonnskalkulator` (no slash) | 301 → `/lonnskalkulator/` |
| `/LONNSKALKULATOR/` (uppercase) | 200 (same page, canonical points to lowercase) |
| **Any URL that doesn't exist** | **301 → homepage** (catch-all redirect, no real 404 page) |
| `/favicon.ico` | 404 |

---

## 2. ⚠️ Problems found on the current site

These exist **today on WordPress**. They are not caused by the migration, but the migration must decide how to handle each one.

### 2.1 712 broken tag links (all posts)
Every post shows "Stikkord" (tag) links at the bottom, e.g. `/kategori/tabelltrekk-kalkulator/`. WordPress uses the same `/kategori/` base for tags and categories, so **none of the 755 tag pages work**. They all redirect to the homepage. Google sees ~712 internal links leading to redirects, which it usually treats as "soft 404s".

### 2.2 Missing pages redirect to the homepage
Every URL that doesn't exist returns a 301 to the homepage instead of a 404. Google treats this as a soft 404, so it doesn't harm you much, but it hides real broken links.

### 2.3 8 broken links inside content
These links point to pages that don't exist (they redirect to the homepage):
| Broken link | Found on |
|---|---|
| `/forsinkelsesrente/` | `/eiendomsskatt-kalkulator/` |
| `/snoelast-kalkulator/` | `/taxi-pris-kalkulator/` |
| `/refinansiere-boliglan-kalkulator/` | `/kjoepe-ut-ektefelle-av-bolig-kalkulator/` |
| `/promillekalkulator-2026-alkoholniva-kalkulator/` | `/solcelle-kalkulator/` |
| `/tv-avstand-kalkulator/` | `/tv-storrelse-kalkulator/` |
| `/ansettelseskostnad-kalkulator/` | `/lonnskalkulator/` |
| `/hva-er-inflasjon-hvordan-beregnes-inflasjon-i-norge/` | `/eksempel-pa-prisokning-i-norge-ar-for-ar/` |
| `/geometrikalkylatorer-area-kalkylator/` | homepage |

Plus the footer link **"Blogg" → `/category/blog/`**, which also redirects to the homepage (the real URL is `/kategori/blog/`).

### 2.4 Cookie consent: ✅ set up (checked 2026-12-12)
Norway is in the EEA, where Google requires a certified consent tool (CMP) for ads. The tool doesn't appear in the HTML source, but loading `/lonnskalkulator/` in a real browser showed that **Google's own consent tool (AdSense → Privacy & messaging) is active** for `ca-pub-2643830947802944`:
- requests to `fundingchoicesmessages.google.com/i/ca-pub-2643830947802944`
- the `googlefcPresent` frame and the IAB TCF consent API (`window.__tcfapi`) are present
- Auto Ads inserted 11 ad units on the page

It is loaded **by the AdSense script itself**, so the new site keeps it automatically as long as the AdSense script loads the same way. The consent banner itself didn't appear, because the test browser was outside the EEA (Google only shows it to EEA/UK/Swiss visitors). **To verify at launch:** open the site from a Norwegian IP (or a VPN set to Norway) and confirm the consent banner appears before ads.

### 2.5 Minor
- **AdSense script is loaded twice** on every page: once directly, and once by the Google Site Kit plugin (`&host=ca-host-pub-…`). Harmless, but the new site should load it once.
- **2 H1s** on 10 pages (e.g. `/trappekalkulator/`, `/kpi-kalkulator/`, `/om-oss/`, category pages). Keep as-is at launch.
- **The author archive URL and the footer show your email address** (`/author/<email-based-slug>/` and a `mailto:` link).

---

## 3. SEO metadata (Rank Math)

| Item | Finding | Migration action |
|---|---|---|
| `<html lang>` | `nb-NO` on all pages | Copy |
| Title, meta description | Present on all pages | Copy exactly from `audit/seo.json` |
| Canonical | Self-referencing on 299 pages; `/page/2/` → `/`; none on the 17 noindex pages | Copy exactly |
| Meta robots | `follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large` on 299 pages (1 page has `max-snippet:1`); `follow, noindex` on 17 (author pages, blog/dato-og-tid categories) | Copy exactly |
| Open Graph / Twitter | Present; 26 distinct `og:image`s | Copy exactly |
| Breadcrumbs | Rank Math breadcrumb on 272 posts (`Home » Category » Title`) | Rebuild the same HTML in `Breadcrumbs.jsx` |
| hreflang | None | None |
| JSON-LD schema | Every page has schema. Types used: `BreadcrumbList` (all), `SoftwareApplication` (~140 calculators), `FAQPage` (~180), `WebSite`, `Person`/`Organization`, `WebPage`, `BlogPosting` (10 articles), `ImageObject`, `CollectionPage` (categories), `ProfilePage` (author) | Copy each page's JSON-LD **unchanged**, byte for byte |

---

## 4. AdSense and tracking

| Item | Finding |
|---|---|
| AdSense publisher | `ca-pub-2643830947802944`, on all 321 pages |
| Ad type | **Auto Ads only.** No manual `<ins class="adsbygoogle">` units on any page |
| ads.txt | 1 line, Google DIRECT. Saved byte for byte |
| Google tag | `GT-PJWL4FBM` (added by Google Site Kit; it connects Analytics/Ads) |
| GA4 `G-…` / GTM | Not found directly. They run through the `GT-` tag above |
| Consent tool (CMP) | Google Privacy & messaging (Funding Choices, IAB TCF), loaded by the AdSense script (see 2.4) |

**What this means for the migration:** because you use Auto Ads only, migrating ads is simple. Load the AdSense script once with the same publisher ID and load the `GT-PJWL4FBM` Google tag; Auto Ads places the ads itself. No ad slots need rebuilding. The `AdSlot.jsx` component from the plan isn't needed.

---

## 5. Calculators

**250 pages contain embedded calculator code:** 248 calculators, the Christmas countdown article and the homepage (which has its own small widget). Total: **about 42,000 lines of JavaScript.** That confirms the plan: the original code must be copied mechanically, not rewritten.

| Size | Count |
|---|---|
| Low (≤100 lines JS) | 56 |
| Medium (100–250 lines) | 156 |
| High (>250 lines, max 671) | 38 |

Median calculator: 151 lines. **119 calculators have no special flags at all.**

### Technical flags (what the new calculator runner must support)
| Flag | Count | Meaning | Handling |
|---|---|---|---|
| Top-level code (no wrapper function) | 80 | Variables and functions are global | Run each script as a normal page script (not inside a React function), so globals work as today |
| Inline handlers (`onclick=` etc.) | 21 | HTML calls global functions directly | Same as above: needs the functions to be global |
| `DOMContentLoaded` | 25 | Waits for page load | Works if the script is part of the page HTML (see below) |
| `window.onload` | 4 | Waits for full load | Same |
| Copy to clipboard | 39 | `navigator.clipboard` | Works unchanged (HTTPS) |
| Timers (`setInterval`) | 9 | Live countdowns/clocks | Works unchanged |
| External libraries | 9 | Chart.js 4.4.x (cdnjs/jsDelivr), jsPDF 2.5.1, Google Charts | Keep the same library versions; self-host them to remove the CDN dependency |
| Chart drawing | 8 | Chart.js / Google Charts | Covered by the libraries above |
| Base64-hidden code (`eval(atob(...))`) | 6 | `bytte-kledning`, `snitt-kalkulator-ungdomsskolen`, `prisindeks`, `airbnb-skatt`, `aksjegevinst-skatt`, `takvinkel` | Works as-is; can be decoded to readable code (same logic) |
| Print button | 5 | `window.print()` | Works unchanged |
| External API | 1 | `bitcoin-kalkulator-nok` fetches live rates from Coinbase | Works unchanged (public API) |
| `localStorage` | 1 | `matteregner` saves history | Works unchanged (same domain) |
| jQuery | 0 | (34 calculators define their own small `$` helper; none use jQuery) | Nothing needed |

### Recommended technique (to validate in Phase 4)
Output each calculator's original HTML, `<style>` and `<script>` **directly in the pre-built HTML page**, inside a reusable `<LegacyCalculator>` React component. The browser runs the scripts while loading the page, exactly as it does on WordPress today. That means `DOMContentLoaded`, `window.onload`, global functions and `onclick` handlers all keep working without changing a single character of calculator code.

### Layout
- GeneratePress, **no sidebar** (`no-sidebar` layout), menu floats right.
- **Main menu** (7 links): Økonomi, Hus & Hjem, Skatt, Matematikk, bil motor, Lån & Kreditt, Helse kropp (all `/kategori/...`).
- **Footer**: 23 popular calculators, 7 categories, 6 legal/info pages, "Blogg" link, social links (LinkedIn, X, Buy Me a Coffee, DEV), email, "Built with GeneratePress".
- **Post meta**: date + author at the top; categories and tags at the bottom.
- **Related calculators** blocks (`.rk-*` CSS) inside post content (98 cards on `/lonnskalkulator/` alone). They are part of the content HTML, so they migrate automatically.
- **Homepage**: about 5,100 words, 268 links: hero, Christmas countdown, popular calculators, one section per category, "why trust us", FAQ.
- **CSS**: ~53 KB of CSS inlined in the `<head>` by the LiteSpeed Cache plugin; no external stylesheets.
- **Images**: only **~30 unique images** in use (logo, profile photo, ~25 article images), lazy-loaded by LiteSpeed. All are under `/wp-content/uploads/` → keep at the same URLs.

---

## 5b. Search Console baseline (export received 2026-12-12)

**Period:** last 28 days (2026-11-12 → 2026-12-09), web search. Raw files are in `baseline/gsc/`; merged result in `audit/gsc-urls.csv`.

| Metric | Value |
|---|---|
| Clicks | 973 |
| Impressions | 145,141 |
| Countries | Norway = 949 clicks (97.5%) |
| Devices | Mobile 553 clicks, Desktop 405, Tablet 15 |
| Pages with impressions | 286 |

**Top 10 pages by clicks (these get extra manual testing before and after launch):**
| # | Page | Clicks | Impressions | Avg. position |
|---|---|---|---|---|
| 1 | `/tabelltrekk-kalkulator/` | 175 | 12,563 | 9.5 |
| 2 | `/h-bjelke-kalkulator/` | 109 | 885 | 5.5 |
| 3 | `/matteregner/` | 107 | 19,100 | 3.8 |
| 4 | `/trappekalkulator/` | 50 | 1,925 | 36.8 |
| 5 | `/taxi-pris-kalkulator/` | 42 | 2,627 | 8.5 |
| 6 | `/bilforsikring-kalkulator-uten-fodselsnummer/` | 36 | 1,158 | 22.2 |
| 7 | `/downlights-kalkulator/` | 30 | 637 | 9.0 |
| 8 | `/kubikk-til-tonn-kalkulator/` | 26 | 1,341 | 9.7 |
| 9 | `/ipe-bjelke-kalkulator/` | 25 | 460 | 6.7 |
| 10 | `/klarna-delbetaling-kalkulator/` | 24 | 724 | 7.1 |

**Every URL Google showed is accounted for:**
| WordPress behavior today | Count | Migration |
|---|---|---|
| Live page (HTTP 200), already in the snapshot | 280 | Rebuilt identically |
| No trailing slash → 301 to the slash version (`/tabelltrekk-kalkulator`, `/ukekalkulator`, `/volum-kalkulator`) | 3 | Same 301 (Next.js `trailingSlash: true`) |
| 301 → homepage (`/kategori/hus-hjem/page/3/`, `/duggpunktskalkulator/`, `/tabellkk-kalkulator/`) | 3 | Same 301 → homepage, added to the preserved-redirect list (decision 2) |

**No missing pages:** Google hasn't shown any URL that the crawl didn't find or that the migration would lose. 12 sitemap URLs had no impressions in these 28 days (mostly new posts from December, `/om-oss/`, and 2 categories). They are migrated like all others.

> **Optional, recommended:** this export covers only 28 days. A **16-month** "Pages" export (Search Console → Performance → Date: Last 16 months → Export) would catch old URLs Google still remembers but hasn't shown recently. The same script (`scripts/merge-gsc.mjs`) processes it in seconds.

---

## 6. Migration decisions (agreed 2026-12-12)

**Tool posts rule (2026-12-12):** all 272 posts in `post-sitemap.xml` stay **completely unchanged**: same URL (e.g. `https://norskalkulator.com/tabelltrekk-kalkulator/`), same flat `/<slug>/` structure with trailing slash, same title, description, headings, content, schema, calculator code and **every internal link exactly as it is**, including links that currently lead to redirects. No URL structure changes of any kind. (Verified: the live `post-sitemap.xml` and the saved baseline list the same 272 URLs.)

**Overriding rule:** SEO preservation is the highest priority. The Next.js site replicates the WordPress output URL by URL. No URL changes, redirects or SEO changes beyond the ones listed here.

| # | Topic | Decision |
|---|---|---|
| 1 | **Tag links and tag URLs** | ✅ Keep the current behavior during migration. The "Stikkord" links stay in every post exactly as now, and every tag URL (`/kategori/<tag>/`, all 755 tags) keeps its **301 → homepage**. No tag pages are created |
| 2 | **Unknown URLs** | ✅ Show a proper 404 page (real HTTP 404 status) only for URLs that are genuinely unknown. **Every URL that redirects today keeps exactly the same redirect**: the 755 tag URLs, the 8 broken link targets, `/category/blog/`, `/author/`, `/sitemap.xml`, `/wp-sitemap.xml`, `/post_tag-sitemap.xml`, plus any URL in the Search Console export that currently redirects. The redirect list is generated from the crawl data and the GSC export, not typed by hand |
| 3 | **8 broken content links + "Blogg" footer link** | ✅ **Not changed (revised 2026-12-12).** All internal links stay exactly as they are, in posts and in the footer. The old targets keep their current 301 → homepage (decision 2), so visitors and Google see the same behavior as today. Fixing them is optional and can be done in WordPress or after launch (section 6.1 keeps the proposed targets for reference) |
| 4 | **Uppercase URLs** | ✅ Redirect uppercase variants of **page** URLs to their lowercase equivalent (301), e.g. `/LONNSKALKULATOR/` → `/lonnskalkulator/`. The lowercase URL (already the canonical today) does not change. **Not applied to `/wp-content/uploads/`**, because image file names are case-sensitive and some contain capitals (e.g. `Trappekalkulator.jpg`) |
| 5 | **AdSense and cookie consent** | ✅ Verified: Google Privacy & messaging is active (section 2.4). The new site loads the AdSense script with the same publisher ID, `ads.txt` byte for byte, and the `GT-PJWL4FBM` Google tag. Auto Ads and the consent banner come with that script, so nothing else is needed. The script is loaded once instead of twice (the second copy only adds Site Kit's attribution parameter). The consent banner gets checked from a Norwegian IP at launch |
| 6 | **Author pages** | ✅ Keep all author URLs (`/author/<slug>/` and pages 2–14) and their content, robots (`follow, noindex`) and canonical behavior unchanged. `/author/` keeps its 301 → homepage |
| 7 | **Robots meta, canonicals, sitemaps** | ✅ Replicate exactly what WordPress outputs **per URL** today, copied from the saved snapshots: robots meta, canonical, and the 4 sitemap files with the same URLs and names. ⚠️ **Needs your confirmation:** see section 6.2 |

### 6.1 Proposed link fixes: NOT applied in the migration (reference only, decision 3)
| Broken link | Occurrences | New target (existing page) | Why this target |
|---|---|---|---|
| `/forsinkelsesrente/` | 2 (on `/eiendomsskatt-kalkulator/`) | `/forsinkelsesrente-kalkulator/` | "Forsinkelsesrente Kalkulator", same topic as the link text "Regn ut forsinkelsesrente" |
| `/snoelast-kalkulator/` | 6 (related-calculator cards) | `/snoelastkalkulator/` | The card text says "Snølast Kalkulator"; the real page has the slug without a hyphen |
| `/refinansiere-boliglan-kalkulator/` | 15 (related-calculator cards) | `/refinansiere-kalkulator/` | "Refinansierekalkulator", same calculator |
| `/promillekalkulator-2026-alkoholniva-kalkulator/` | 5 (related-calculator cards) | `/promille-kalkulator/` | "Promille kalkulator", same calculator |
| `/tv-avstand-kalkulator/` | 1 (on `/tv-storrelse-kalkulator/`) | **Remove the link, keep the text** | No TV distance calculator exists. The only related page is the page the link sits on |
| `/ansettelseskostnad-kalkulator/` | 1 (on `/lonnskalkulator/`) | `/sosiale-kostnader-kalkulator/` | Link text "total kostnad for arbeidsgiver per ansatt"; this is the Norwegian employer-cost calculator. (The Swedish `/anstallningskostnad-kalkylator/` also exists) |
| `/hva-er-inflasjon-hvordan-beregnes-inflasjon-i-norge/` | 2 | `/hva-er-inflasjon-hvordan-beregnes/` | Same article: "Hva er Inflasjon Hvordan beregnes inflasjon i Norge?" |
| `/geometrikalkylatorer-area-kalkylator/` | 2 (homepage, `/page/2/`) | `/areal-kalkulator/` | The card says "Geometrikalkulator Areal" |
| `/category/blog/` (footer "Blogg") | every page | `/kategori/blog/` | The real blog category URL (it stays `noindex`, as today) |

> Not part of the migration. If you ever fix them, do it in WordPress before the final export (or in the new site after launch); the migration copies whatever the live site shows.

### 6.2 ⚠️ Robots/noindex: your description doesn't match the live site
You said category and tag pages are set to NOINDEX. **Re-checked live on 2026-12-12 (cache bypassed):**

| URL group | What WordPress outputs today | In sitemap |
|---|---|---|
| 8 main categories (`okonomi`, `skatt`, `lan-kreditt`, `hus-hjem`, `matematikk`, `bil-motor`, `helse-kropp`, `maltid`) | **`follow, index, max-snippet:-1, …`** + self canonical | **Yes** (`category-sitemap.xml`, 8 URLs) |
| Category pagination (`/kategori/okonomi/page/2/` etc., 9 pages) | **`index`** + self canonical | No |
| `/kategori/blog/`, `/kategori/dato-og-tid/` (+ `/kategori/blog/page/2/`) | `follow, noindex`, no canonical | No |
| Tag URLs (`/kategori/<tag>/`) | No page; **301 → homepage** (so noindex doesn't apply) | No (`post_tag-sitemap.xml` redirects) |

So "noindex all categories" is **not** what WordPress currently outputs: 8 categories are indexable and listed in the sitemap. Possible reasons: the Rank Math setting was changed but individual categories override it, or the change hasn't been saved/published.

✅ **Resolved (2026-12-12): keep exactly as live today**, in line with the "no changes" rule.

**What the migration will do:** copy what WordPress outputs today, exactly as in the table (8 categories `index` and in the sitemap). Switching them to `noindex` during the migration would remove currently indexable pages from Google. That's exactly the kind of change the migration should avoid. If you really want them noindexed, it should be done **in WordPress first**, as its own change. I would then re-crawl, and the new site would copy the new output.

---

## 7. Pre-launch verification rule
Before launch, **every URL in the inventory** (321 live pages + every redirecting URL + every URL from the GSC export) is requested from both WordPress and the new site and compared automatically: status code, redirect target, title, description, canonical, robots, H1–H3, JSON-LD, breadcrumbs, internal links, images, text and calculator results. The only allowed differences are the ones approved in section 6 (decisions 2, 4 and 5: real 404 for unknown URLs, uppercase → lowercase redirects, AdSense script loaded once). Posts, links and content must match 100%. Launch only when the report shows zero unexplained differences.

## 8. Next steps
1. ✅ Search Console export (28 days) received and merged (section 5b). **Still open (you):** AdSense baseline (revenue, page RPM, impressions for the last 30/90 days), WordPress backup, DNS record list. Optional: 16-month Search Console Pages export.
2. **Then Phase 2:** create the Next.js project and GitHub repository, with the folder structure from the plan.

---

## 9. Phase 2 results (2026-12-12)

**Project set up:** Next.js 16.5.1 + React 19.3.1, JavaScript only, static export (`output: 'export'`, `trailingSlash: true`). Folder structure as in the plan; rules for future work in `CLAUDE.md`.

**Calculator approach verified on `/tabelltrekk-kalkulator/`** (the #1 page in Search Console):
- The original Custom HTML body is written into the built page **byte-for-byte** (checked automatically).
- 15 input combinations (3 tax-table categories × 5 salaries) give **identical results** on the new page and the live site.
- No console errors; the page looks the same as the live one.
- Head tags match: same title, description, robots, canonical, 22 OG/Twitter tags, 2 JSON-LD blocks, `lang="nb-NO"`, exact WordPress `<body>` tag.
- Header and footer markup is **identical on all 321 saved pages**, so one shared component serves them all.

**New findings (not visible in the Phase 1 audit):**
| Finding | Impact | Handling |
|---|---|---|
| **Ahrefs Web Analytics** script on every page | Tracking | Kept (same key) |
| **Simple Author Box** plugin adds the author box to 271 posts, on the live page only (not in the API content) | Content | Copied from the live page, exactly |
| **Rank Math rich snippet box** ("Application Category / Editor's Rating") on 2 posts, live page only | Content | Copied from the live page, exactly |
| LiteSpeed minifies whitespace between tags | None (browsers display the same) | Comparisons ignore whitespace |
| **Contact form** (Contact Form 7) on `/kontakt-oss/` sends messages through WordPress | Will stop working on a static site | ⚠️ Needs a decision in Phase 3 (e.g. a small Cloudflare function that emails you, or a form service) |
| **Comment form** under every post (WordPress comments) | Will stop working on a static site | ⚠️ Needs a decision in Phase 3 (keep the form visible but disabled, or remove it) |
| Current menu item is highlighted per page (e.g. "Skatt") | Visual only | Re-create in Phase 3 |
| Site Kit "content events" (reading-time events sent to Google Analytics) | Analytics detail | Not yet copied; decide in Phase 5 |
| Next.js repeats each page's HTML in its internal data, so pages are ~2× larger (173 KB for tabelltrekk) | Performance | Phase 6: the site has no React interactivity, so this data can be removed safely |

---

## 10. Phase 3 results (2026-12-12)

**Everything is converted:** 272 posts, 10 pages + homepage, 34 archive pages (10 categories with pagination, author pages, `/page/2/`), all generated as static HTML at the same URLs.

**Automatic comparison against the WordPress snapshot** (`scripts/compare.mjs`, result in `audit/compare.json`):
| Check | Result |
|---|---|
| Pages (every live HTML page): status, `<body>` tag, title, description, robots, canonical, prev/next, all OG/Twitter/article tags, JSON-LD, H1–H6, visible text of content and sidebar, every link and image in the content, number of scripts in the content, menu highlight, header and footer text | **317 / 317 identical** |
| Redirects (every 301 WordPress gives today) end at the same destination | **726 / 726** |
| `robots.txt`, `ads.txt`, `sitemap_index.xml`, post/page/category sitemaps, `/feed/` | **7 / 7 byte-identical** |
| Unknown URL | Real 404 page (approved change) |

**What was added in this phase**
- Each page's own menu highlight (e.g. "Skatt" on tax calculators), body classes and sidebar (9 info pages), copied from the live page.
- GeneratePress scripts (mobile menu, dropdown, back-to-top), favicons: checked in the browser, they work.
- 269 images and files at the same `/wp-content/uploads/...` paths, including every size in the media library.
- `_redirects`: 1,541 rules (772 URLs × with/without slash), all to the homepage as on WordPress: 755 tag URLs, the 8 broken content-link targets, `/author/`, `/category/blog/`, old sitemap URLs and the 3 URLs from Search Console. A safety check refuses to redirect any live page. Cloudflare's limit is 2,000 static rules.

**Fixed along the way**
- `/euro-til-kroner-kalkulator/` contains an unclosed tag, so the browser nests the post footer (categories/tags/next-previous links) inside the content. The export now keeps that footer; the page renders exactly like WordPress.
- The homepage FAQ schema is inside the content; it is no longer duplicated into `<head>` on `/page/2/`.

**Small differences, by design**
- A tag URL redirects straight to `/` in one step; WordPress takes two steps (→ `https://norskalkulator.com` → `/`). Same destination.
- `/feed/` is served from `feed/index.html` with an RSS content type set in `_headers`; this must be confirmed on the Cloudflare staging site (Phase 6).

**Still open**
| Item | When |
|---|---|
| ⚠️ **Contact form** on `/kontakt-oss/` (Contact Form 7): the form is shown, but sending won't work on a static site | Your decision needed |
| ⚠️ **Comment form** under posts: shown, but posting won't work on a static site | Your decision needed |
| Uppercase → lowercase redirects; http/www → https non-www | Cloudflare settings, Phase 6 |
| Site Kit content events | Phase 5 |
| Calculator golden tests for all 248 calculators | Phase 4 |

---

## 11. Phase 4: calculator fixes and findings (2026-12-12)

**Approved fix (owner, 2026-12-12): 9 calculators broken on WordPress by `&#038;`**
WordPress saved `&&` and `&` inside these calculators' JavaScript as `&#038;`, which is a syntax error, so the script stops running on the live site. The fix replaces `&#038;` with `&`, **only inside `<script>` code**, applied by `scripts/export-content.mjs` (list `SCRIPT_AMP_FIX`). 33 replacements in total. Checked: no other byte in these pages changed; all scripts now parse, and e.g. alderskalkulator calculates correctly.

| Calculator | Replacements |
|---|---|
| alderskalkulator | 6 |
| biologisk-alder-kalkulator | 2 |
| energimerking-kalkulator | 1 |
| folt-temperatur-kalkulator | 2 |
| hastighetskalkulator | 4 |
| kaffekalkulator | 4 |
| klarna-delbetaling-kalkulator | 1 |
| ned-i-vekt-kalkulator | 7 |
| solcelle-kalkulator | 6 |

**Work on the new site without any change: 2 calculators broken only on the live site**
LiteSpeed Cache's JavaScript minifier breaks the code of `refinansiere-kalkulator` and `skattefradragskalkulator` (syntax error, calculator does nothing). The new site uses the original code, so they work. These will show as "different" in the calculator comparison: different because they work.

**Also fixed (approved 2026-12-12): homepage Christmas countdown** share-to-X link had `&#038;text=` in its script, so the shared post had no text. Same one-character-entity fix (slug `hjem` in `SCRIPT_AMP_FIX`).

**Not changed, identical on both sites**
- `anstallningskostnad-kalkylator`: Google Charts error (`arrayToDataTable` undefined) on both sites; identical, not caused by the migration.

**Layout fix: per-page CSS**
WordPress loads block CSS (lists, tables, images, groups, separators) only on pages that use those blocks, and GeneratePress's inline CSS differs for the 9 pages with a sidebar (content 70% wide instead of 100%). The new site used one shared stylesheet from one page, so the sidebar pages were laid out too wide (content 911 px instead of 829 px). Now every page gets exactly the CSS its WordPress version has, in the same order (`scripts/extract-theme.mjs`; 23 distinct CSS files for 317 pages). Verified on `/gjeldskalkulator/`: same widths as live, to the pixel.

**Code snippets check:** no unrendered shortcodes in any content, no page-specific snippet scripts in head/footer, no calculator calls WordPress (`admin-ajax.php`/`/wp-json/`); only the contact form and comment forms do.

### Calculator golden test results (tests/calculators.mjs, 2026-12-12)
Each of the 250 pages with calculator code is loaded in Chrome on the live site and on the new site under identical conditions (clock frozen, random numbers seeded, Bitcoin price API answered with a fixed price, ads blocked). The test records the calculator's text and field values on load and after 2 sets of inputs.

| Result | Calculators |
|---|---|
| Identical on live and new | **212** |
| Different because they now work: the 9 fixed calculators + the 2 that LiteSpeed breaks on live | 11. All run with **0 errors** on the new site (1 error each on live) |
| Different because of test timing (which button/tab the test clicked); equal in a repeat run | 22 |
| Different between runs **on the same site** (random generators, test timing): tilfeldig-tall-generator, bokstavregning-oppgaver, zakat, renters-rente, pund-til-nok | 5 |
| ufoeretrygd-kalkulator: test clicked checkboxes inconsistently | 1 |

Manual checks (same inputs on both sites): ufoeretrygd-kalkulator **451 977 kr** on both; renters-rente-kalkulator **1 354 547 kr** on both; alderskalkulator correct on new site (no result on live).
**Conclusion: no calculator behaves differently because of the migration.** The live recording is kept in `tests/golden/live.json` for future regression checks (`node tests/calculators.mjs check`).

After the CSS change and fixes, the full URL comparison still shows **317/317 pages, 726/726 redirects, 7/7 files** identical.

---

## 12. Contact form decision (2026-12-12)
**Owner decision: no contact form on the new site.** The Contact Form 7 block (name, email, subject, message, send button) is removed from `/kontakt-oss/` by `scripts/export-content.mjs`. Everything else on the page stays unchanged: title, URL, intro text, the "Kontakt oss" and "Kontaktinformasjon" headings, and the email address. The URL comparison ignores only that block; all 317 pages still match.

---

## 13. Comment form decision (2026-12-12)
**Owner decision: no comment form on the new site.** No post has any comments (checked on all 272: the comment area holds only the "Legg igjen en kommentar" form), so the whole comment area is left out of every post by `scripts/export-content.mjs`. The export stops with an error if a post ever has real comments, so existing comments can never be dropped by accident. Everything above it (article, author box, categories/tags, next/previous links) is unchanged. The URL comparison ignores only the comment area; all 317 pages still match.

---

## 14. Phase 5: AdSense and tracking (2026-12-12)

**Site Kit content events added.** Site Kit sends extra Google Analytics events from every page: `read_article`, `outbound_link_click`, `contact_link_click`, `pagination_click`. The new site now has the same script (byte-identical copy, same path) and each page's own settings (post ID, word count, reading time), copied from WordPress. So Analytics reports continue without a gap.

**Browser comparison** (`tests/tracking.mjs`; 4 page types: calculator, homepage, category, info page). Every request that would count as a visit or an ad impression was recorded and **blocked** on both sites, so testing added nothing to Analytics and caused no invalid AdSense traffic.

| Check | Live | New |
|---|---|---|
| Google tag config | `GT-PJWL4FBM` | same |
| Analytics property receiving hits | `G-0FE38DS47C` | same |
| Events | page_view, scroll | same |
| Page title in Analytics | e.g. "Tabelltrekk kalkulator måned 2026 Nettolønn, Tabell 8000–8230" | same |
| Site Kit content-events settings | per page | same |
| Ahrefs key | `nAeS7/tk2+JC97jgYCEwFQ` | same |
| AdSense library and ad request | loads, requests ads | same |
| AdSense `<script>` tags | 2 (theme + Site Kit `host=` copy) | 1 (approved) |
| `ads.txt` | | byte-identical |

**What cannot be tested before launch**
- **Ads actually showing:** AdSense serves Auto Ads only on domains approved in your AdSense account (norskalkulator.com), not on localhost or a staging address. Check on launch day: ads visible on a few pages, and AdSense reports impressions within hours.
- **Consent banner (EEA/Norway):** Google shows it based on the visitor's IP location, through the AdSense script on the approved domain. Already verified on the live site (Phase 1). Check on launch day from Norway: the banner appears on first visit.
- **`read_article` event:** only fires after real reading time; same script and settings as live.

**Not copied (WordPress-only):** Contact Form 7 event tracking (form removed), comment-reply script (form removed), LiteSpeed lazy-load, WordPress i18n scripts, speculation rules.

---

## 15. Phases 6–7: Cloudflare staging verified (2026-12-13)

Staging: Cloudflare Workers (static assets), built from GitHub `main`, `X-Robots-Tag: noindex` on every page.

| Check on staging | Result |
|---|---|
| `scripts/compare.mjs`: pages / redirects / files | 317/317, 726/726, 7/7 |
| `scripts/check-staging.mjs`: content and calculator code byte-for-byte | 317/317 |
| URLs without trailing slash → 301 | 317/317 (explicit rules in `_redirects`, because Cloudflare's own redirect is a 307) |
| Images, CSS, JS files identical | 289/289 |
| `tests/tracking.mjs` (Google tag, Analytics events, Site Kit, Ahrefs, AdSense library) | no differences on 4 page types |
| `tests/calculators.mjs`: all 250 calculators, live vs staging | **239 identical, 10 differ because they work only on the new site, 1 console-only difference** |

**Calculator test rewritten.** The first version (section 11) clicked through Playwright and was not repeatable: about 28 calculators varied between runs. It now fills fields and clicks directly in the page in a fixed order, with fixed time and fixed random numbers. These results replace the table in section 11.
- The 10 that differ all throw a JavaScript error on the live site and none on the new one: hastighetskalkulator, ned-i-vekt, klarna-delbetaling, energimerking, kaffekalkulator, solcelle, folt-temperatur, alderskalkulator (`&#038;` fix), refinansiere, skattefradragskalkulator (broken by LiteSpeed on live). The ninth `&#038;` calculator, biologisk-alder, shows the same text for the generic inputs because it is a step-by-step test.
- `anstallningskostnad-kalkylator`: same results. Its Google Charts code logs an error when the chart library loads late; seen on the live site too in earlier runs.
- Limits: 2 generic input sets per calculator, not every possible combination. The calculator code itself is byte-identical (except the approved fix), which covers the rest.

**Can only be checked on the real domain:** ads showing, consent banner, uppercase/www/http redirects, and that `noindex` is absent.

---

## 16. Missed head tags found before launch (2026-12-13)
A check of every kind of `<head>` tag found three that the earlier comparison did not look at:
- **Google Search Console and Bing verification tags** (homepage and `/page/2/`): were missing, now copied. Without them, Search Console/Bing access could have been lost after launch.
- **Main RSS feed link** (all pages): was missing, now copied.

`compare.mjs` now fails if WordPress has any kind of head tag that the new site lacks, apart from a fixed list of WordPress-only ones: oEmbed, REST API, RSD, pingback, shortlink, generator, preload.

**Not carried over (WordPress-only, none appear in the Search Console export):** comment, category, post and author feeds (`/<slug>/feed/`, `/comments/feed/`; now 404) and short links (`/?p=<id>`; show the homepage instead of redirecting to the post).

**DNS:** no DNSSEC (DS) record, no CAA, MX or TXT records found, so changing nameservers is safe. Records: A and AAAA for the main name, CNAME `www`, A `ftp` (212.85.28.155).

---

## 17. Launch (Phase 8, 2026-12-13)
`norskalkulator.com` and `www` connected to the Cloudflare Worker by the owner; the site was offline for a few minutes between deleting the old DNS records and adding the domain.

| Check on the live domain | Result |
|---|---|
| `compare.mjs` pages / redirects / files | 317/317, 725/726, 7/7 |
| `check-staging.mjs` content, no-slash 301s, no `noindex`, assets | 317/317, 317/317, 317/317, 289/289 |
| www and http → https without www | correct, same steps as WordPress |

The one redirect: `/kategori/husleieloven-%c2%a7-4-3/`. The Cloudflare uppercase rule looped on percent-codes (rule corrected by the owner), and `_redirects` needs percent-codes in capitals (`%C2%A7`; fixed in `build-static.mjs`).

Open: Cloudflare Web Analytics script still injected (owner to disable); PageSpeed not measured. SEO audit: `audit/SEO-AUDIT-2026-12-13.md`.

## 18. Technical SEO layer (2026-12-14, branch `seo-technical`)
Requested by the owner after launch. URLs, article text, calculator code and the WordPress copies in `content/` are unchanged; everything is added at build time by `scripts/seo-layer.mjs`.

| Area | Before | After |
|---|---|---|
| Titles of 60+ characters | 51 | 0 (`content/site/seo-overrides.mjs`) |
| Descriptions missing / 155+ characters | 30 / 71 (two held the whole page text, one held CSS code) | 0 |
| Duplicate titles (category page 2, 3, 4) | 4 groups | 0 |
| Share image (Open Graph) | missing on 291 pages | all pages, 1200 px |
| Pages with two H1s | 10 | 0 (second one is H2, same look) |
| WebPage schema named as the H1, URL as canonical | missing on 268 pages | all pages |
| FAQ schema not word for word as on the page | 32 questions | 0 |
| Duplicate breadcrumb/FAQ schema | 4 pages | 0 |
| Article schema | missing on blog posts | on all blog posts |
| Self-made star rating (`/lonnskalkulator/`) | in schema and visible | removed |
| Browser JavaScript from Next.js | about 570 KB per page (unpacked) | 0 (pages are plain HTML) |
| Images without size, over http, not WebP | 317 pages | 0 |
| Fields without a label | 624 | 0 |
| Sideways scroll at 375 px | 12 pages | 0 |
| Low contrast, including invisible button text on 10 calculators | all pages | 0 |
| Tap targets under 44 px | all pages | 0 (not counted: sliders; on/off switches may be 20 px high) |
| Links to a comment form that does not exist | 34 list pages | removed |
| llms.txt, "Sist oppdatert" label | no | yes |

Kept on purpose: noindex pages and sitemaps as on WordPress (robots.txt points to `sitemap_index.xml`; `/sitemap.xml` redirects there), links that go through redirects, `/page/2/` (a copy of the homepage) with its canonical to `/`. Accepted cases with reasons: `content/site/audit-exceptions.json`.

Checks: `scripts/audit.mjs` runs after every build and fails it on any error. `tests/mobile-a11y.mjs` (real browser, by hand) covers scroll, tap size, contrast and layout shift.

## 19. PageSpeed follow-up (2026-12-14)
Owner's PageSpeed run on the homepage after §18: mobile 94 (FCP 1.1 s, LCP 1.1 s, TBT 290 ms, CLS 0.008).
- **Changed:** each page's CSS is inside the HTML (`#nk-css`, postbuild step 6) instead of a separate blocking file. Local test with slow phone settings, median of 5: first paint 1.44 s → 0.93 s. Files under `/wp-content/` are cached for a year.
- **Not ours:** forced reflow, unused and legacy JavaScript and most of the blocking time come from the Google tag and AdSense scripts.
- **Tried, not used:** `content-visibility` on off-screen sections: no clear gain, and it could change where Auto Ads appear.

## 20. /tabelltrekk-kalkulator/ rewritten (2026-12-14)
Requested by the owner; the only page whose text differs from WordPress. URL unchanged.

Errors found in the WordPress text: an AI note ("har jeg ikke bekreftet"), an English "Pro Tip", trygdeavgift 7,8 % and 7,6 % on the same page, top trinnskatt 17,6 % (correct 17,8 %), tabell 8000 explained as prosenttrekk, 8220 called the highest table (8400 is), a link whose address was a sentence, words without æ/ø/å, no amounts.

- Maths moved unchanged to `lib/tabelltrekk.js`; equal to Skatteetaten's 2026 tables for 30 597 amounts in 16 tables and to the original calculator for 24 112.
- New text, 2 examples, table of 78 amounts, 5 FAQs, official sources, 6 related cards (was 14), no tag links (they only redirected).
- Schema: WebPage + FAQPage, BreadcrumbList, WebApplication without rating.
- 7 old address variants redirect to the page (6 went to the homepage, `/feed/` gave 404). `/?p=1489` cannot be redirected with static files and shows the homepage.
- Skatteetaten has published the 2027 tables: rates and texts need an update for January.

## 21. New design "Search-first" (2026-12-14, branch `search-first`)
Requested by the owner, with the wish that no WordPress look remains on the homepage or tool pages. URLs, titles, descriptions, article text, links, scripts and results are unchanged.

- New: homepage, header with category menu, search (249 tools), category/author lists, footer, tool page layout (breadcrumb, date, "På denne siden", related tools), 404.
- The WordPress theme CSS is gone. The calculators' own CSS is translated to the design at build time (`lib/skin.js`); warning and scale colours stay. Colours that a calculator sets from its script (charts, some highlights) stay as they were.
- Homepage: new H1 "Hva vil du beregne?", the long lists are replaced by the A–Å section; 3 links to dead addresses that only redirected to the homepage are gone. Category H1s use the names in `data/categories.js`.
- Only `/tabelltrekk-kalkulator/` has the result panel with PDF/share/copy; the other calculators keep their own fields and results.

| Check | Result |
|---|---|
| Pages / redirects / files against WordPress | 317/317, 726/726, 7/7 |
| Calculators against the WordPress recording | 237 identical (letter case ignored); 10 known "work only on the new site" (§14); `lonnskalkulator` (rating removed, §18); tabelltrekk and the homepage by design |
| Calculator scripts | byte for byte |
| Tracking and ads | same; the homepage now also sends GA's "scroll" in the test, because it is shorter |
| Phone (291 pages): sideways scroll, tap size, contrast, layout shift | 0 findings |
| Width 768/1024/1440, keyboard, menus, search (`tests/ui.mjs`) | all ok |
| Size of a page, compressed | homepage 20 KB, median 24 KB |
| Lighthouse | not run; check with PageSpeed |

### After launch (2026-12-14)
- An Auto Ad inside the sticky header stayed on the screen: now only `.nk-bar` sticks, and it stops sticking if an ad lands inside it.
- PageSpeed mobile on `/tabelltrekk-kalkulator/`: 92 (FCP and LCP 2.7 s). Cause: Chrome holds the first paint until a preloaded font has arrived. Font preload removed; local test on a slow phone line: FCP 3.0 → 0.8 s, LCP 3.0 → 1.4 s, no extra layout shift. **Never preload the font again.**
- Cache lifetimes, legacy and unused JavaScript in PageSpeed come from Google's and Ahrefs' scripts.

## 22. Speed on every page type (2026-12-14, branch `speed`, not live yet)
PageSpeed Insights, mobile, on the live site **before** this change:

| Page | Performance | LCP | CLS | TBT |
|---|---|---|---|---|
| `/` | 100 | 0.9 s | 0.027 | 10 ms |
| `/kategori/skatt/` | 100 (accessibility 98) | 0.9 s | 0.013 | 10 ms |
| `/tommermannskledning-kalkulator/` | 99 (best practices 81, ad scripts) | 0.9 s | 0.001 | 120 ms |
| `/tabelltrekk-kalkulator/` | 100 | 0.9 s | 0.014 | 10 ms |
| `/foreldrepenger-i-norge/` (post with photo) | 90 (best practices 96, ad script) | 3.5 s | 0 | 70 ms |

Changes (no URL, text or calculator code changed):
- Photo at the top of 21 posts: loaded first instead of lazily, and at the width of the column.
- Google tag, AdSense and Ahrefs start after the page has loaded, one after another. Same ids, keys and settings.
- Stand-in fonts per weight with the width of Inter, and room kept for the results of `/taco-kalkulator/` and `/folt-temperatur-kalkulator/`. Before: 5 pages could shift more than 0.1 on a phone with a late font (`tests/layout-shift.mjs`).
- Headings that skip a level get `aria-level`; the logo's label matches its visible text.
- Breadcrumb stays on one line (the last step is cut with "…"), and `/km-t-kalkulator/` keeps room for a third row of unit buttons on phones. These were the last two causes of a shift when the font arrives.

Checked on this build (cloud, Chromium 1243, preview server; 2026-12-14):

| Check | Result |
|---|---|
| `tests/layout-shift.mjs`, 291 pages × phone and desktop, font 700 ms late | over 0.1: 5 → **0**; over 0.05: 8 → 3 (calculators' own result boxes) |
| `tests/tracking.mjs` (all hits blocked) | no differences; AdSense script once |
| `tests/ui.mjs` | ok, except `/toll-kalkulator/` scrolls sideways 54 px at 768 px: the same on the live build, calculator code |
| `tests/mobile-a11y.mjs` | 0 tap, contrast or CLS findings; 1 overflow (`/loepekalkulator/`) that does not repeat at 360–390 px on either build |
| `tests/tabelltrekk.mjs`, `tests/tabelltrekk-page.mjs --external` | all equal / all ok |
| `tests/calculators.mjs check` | 233/250 equal to the WordPress record, the same 17 as the live build (charts, dates); results identical to the live build 250/250 |
| `scripts/compare.mjs` | not run: `baseline/html` is only on the owner's computer and the domain now serves this site. Instead every page of this build was compared with the live build (commit 5cd6c76): title, meta, canonical, JSON-LD, text, links and calculator scripts identical on 321 pages; only difference is the loader of the three libraries |
