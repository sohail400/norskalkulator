# Norskalkulator.com: WordPress → Next.js Migration Plan

**Goal:** Move norskalkulator.com from WordPress (Hostinger) to Next.js (Cloudflare) without losing Google rankings, organic traffic, indexed pages or AdSense revenue.

**Guiding rule:** The new site must look identical to Google. Same URLs, same titles, same headings, same content, same schema, same calculator results. Only the technology underneath changes. Improvements (fixing duplicates, rewriting content, converting calculators) come **after** rankings have been stable for 4–8 weeks.

**Estimated duration:** 3–4 weeks to launch, plus 4–8 weeks of monitoring. This is deliberately slower than the fastest possible path, because SEO safety comes first.

---

## What we already know about the site (verified 2026-12-12)

| Item | Finding |
|---|---|
| Sitemaps (Rank Math) | `sitemap_index.xml` → `post-sitemap.xml` (~272), `page-sitemap.xml` (11), `category-sitemap.xml` (8). About 291 URLs in total |
| Content split | ~249 calculators (mostly posts, plus `/gjeldskalkulator/` and `/hundear-kalkulator/` as pages), ~25 blog articles, 8 categories, 9 info/legal/hub pages + homepage |
| URL format | Flat root slugs with trailing slash: `/lonnskalkulator/`. Categories at `/kategori/<slug>/` with pagination (`/kategori/okonomi/` has 4 pages) |
| Calculators | Code lives in WordPress Custom HTML blocks: plain JavaScript in a self-contained wrapper function (IIFE), `getElementById` + `addEventListener`, inline `<style>` scoped to a unique prefix, no jQuery, no CDN libraries (checked on 6 calculators) |
| Shared blocks | "Related calculators" cards (`.rk-*` CSS) appear in posts |
| Theme / SEO plugin | GeneratePress, Rank Math. Breadcrumbs visible: `Home » Økonomi » <title>` |
| robots.txt | Disallows `/wp-admin/`, allows `admin-ajax.php`, points to `sitemap_index.xml` |
| ads.txt | Exists, one Google `pub-` line |
| Other live URLs | `/feed/` (RSS), `/author/` (renders a landing page, not an author archive), `/author/<your-author-slug>/` |
| Data access | WordPress REST API works publicly (`/wp-json/wp/v2/posts`, `/pages`). Rank Math's headless head endpoint is **off** (404), so head metadata must come from crawling the live HTML |
| Not yet verified | AdSense Auto Ads vs manual ad units, GA4/GTM, cookie consent tool (CMP), JSON-LD schema types, image paths. These are checked in Phase 1 |

---

## Phase 0: Preparation and safety net (Day 1)

**What:**
1. Export a baseline from **Google Search Console** (last 3 and 16 months): Pages report (indexed vs not indexed), top 100 pages by clicks, top queries, and every URL that gets impressions.
2. Export a baseline from **AdSense**: revenue, page RPM and impressions by page (or by URL channel), for the last 30 and 90 days.
3. Take a full **WordPress backup** on Hostinger (files + database) and download it.
4. Note down the **current DNS records** at your domain registrar/Hostinger: A, CNAME, MX (email!), TXT (Google verification, SPF, DKIM).
5. Create an empty private **GitHub repository** (for example `norskalkulator-next`).
6. Create a **Cloudflare account** (free plan is enough to start).
7. Agree on a **content freeze**: no new posts or edits in WordPress from the final export until launch. Or note every change, so we can re-export.

**Why:** You need "before" numbers to prove the migration didn't hurt anything, and a way back if something goes wrong. GSC also shows URLs that Google knows about but that aren't in your sitemap. Those must keep working too.

**Tools:** Google Search Console, AdSense, Hostinger panel, GitHub, Cloudflare.

**Claude Code:** Nothing to build yet. Creates a `baseline/` folder and turns your GSC CSV exports into `baseline/gsc-urls.txt` (the list of every URL Google knows).

**How you verify:** You have the CSV exports, a downloaded backup, a screenshot/list of DNS records, and an empty GitHub repo.

---

## Phase 1: Full website audit and snapshot (Days 2–4)

**What:**
1. **Build the URL inventory:** all sitemap URLs + GSC URLs + category pagination pages + `/feed/`, `/author/...`, `/ads.txt`, `/robots.txt`, all sitemap files. One master list: `audit/urls.csv` with type (calculator / article / page / category / system).
2. **Crawl and save every live page as raw HTML** (`baseline/html/<slug>.html`). This is the "source of truth" that the new site is compared against.
3. **Pull structured data from the REST API:** `/wp-json/wp/v2/posts`, `/pages`, `/categories` (all pages of results, `per_page=100`). This gives title, slug, rendered content, dates, categories, featured image.
4. **Parse each saved page's `<head>` and body** into `audit/seo.json`:
   - `<title>`, meta description, canonical, meta robots, Open Graph, Twitter tags
   - JSON-LD schema blocks (stored exactly as-is)
   - H1 and every H2/H3, in order
   - breadcrumb trail
   - all internal links (href + anchor text)
   - all images (src, alt, width, height)
5. **Calculator inventory** (`audit/calculators.csv`): for each calculator, size of HTML/CSS/JS, and flags for anything unusual: `DOMContentLoaded` or `window.onload`, jQuery, external scripts, inline `onclick`, `document.write`, global variables, `localStorage`, external fetch calls. Most will have no flags. Flagged ones get manual attention.
6. **AdSense and tracking audit:** find the `adsbygoogle.js` script and `ca-pub-` ID, whether ads are **Auto Ads**, **manual `<ins class="adsbygoogle">` units**, or both, and where manual units sit (in content, sidebar, after calculator). Also identify GA4/GTM IDs, Search Console verification tags, and the cookie consent tool (CMP).
7. **Global layout audit:** header menu, footer links, sidebar, homepage sections, category page layout, "related calculators" blocks.

**Why:** You can't preserve what you haven't measured. The saved HTML snapshots let us automatically compare every detail of all ~300 pages later, instead of checking by eye.

**Tools:** Node.js scripts (`fetch` + `cheerio` for HTML parsing), WordPress REST API, Claude Code.

**Claude Code:** Writes and runs `scripts/crawl.mjs`, `scripts/export-wp.mjs`, `scripts/parse-seo.mjs`, `scripts/audit-calculators.mjs`. Produces an audit report: `audit/REPORT.md` with counts, flagged calculators, AdSense setup, unknown/odd URLs.

**How you verify:** Read `audit/REPORT.md`. Check that the URL count matches your expectation (~291 + extras), that the AdSense setup it describes matches what you configured, and that the list of flagged calculators is short.

---

## Phase 2: Architecture and project setup (Days 4–6)

### Recommended architecture

- **Next.js (App Router), JavaScript (`.js`/`.jsx`), static export** (`output: 'export'`).
  Every page is pre-built to plain HTML at build time. That gives full server-rendered HTML for Google, the fastest possible load times, and very simple, cheap hosting on Cloudflare (static files, no server to break).
- **`trailingSlash: true`** so every URL ends with `/` exactly like today.
- **Content as data files**, not a database. The export script writes one JSON file per page into `content/`. Next.js reads them at build time.
- **Internal links stay plain `<a href>` links** (full page loads, like WordPress). This keeps AdSense Auto Ads and analytics behaving exactly as they do now. Client-side navigation can confuse Auto Ads.

### Folder structure

```
app/
  layout.jsx                    ← <html lang="nb-NO">, header, footer, AdSense/analytics/CMP scripts
  page.jsx                      ← homepage (/)
  [slug]/page.jsx               ← ALL posts and pages (calculators, articles, info pages)
  kategori/[cat]/page.jsx       ← /kategori/okonomi/
  kategori/[cat]/page/[n]/page.jsx  ← /kategori/okonomi/page/2/
  author/page.jsx               ← /author/ (keeps its current content)
components/
  Header.jsx  Footer.jsx  Breadcrumbs.jsx
  ArticleBody.jsx               ← renders the exported article HTML
  LegacyCalculator.jsx          ← runs the original calculator code unchanged
  RelatedCalculators.jsx
  AdSlot.jsx                    ← only if manual ad units exist
  JsonLd.jsx                    ← outputs the original schema blocks
  SeoHead (via generateMetadata)
content/
  posts/<slug>.json             ← title, seo, h1, bodyHtml, calculator {html, css, js}, breadcrumbs, category, dates
  pages/<slug>.json
  categories/<slug>.json
lib/
  content.js                    ← loads JSON, lists slugs for generateStaticParams
scripts/                        ← crawl, export, sitemap, feed, compare (from Phase 1 and later)
public/
  ads.txt  robots.txt  favicon etc.
  wp-content/uploads/...        ← images at their original paths
```

**Why:** One dynamic route + reusable components means 280 pages share the same template, so a fix in one place applies everywhere. Static export is the lowest-risk option for SEO: what Google downloads is complete HTML, identical every time.

**Tools:** Node.js 20+, Next.js (latest stable), Git, GitHub, Claude Code.

**Claude Code:** Creates the project (`create-next-app` without TypeScript), sets up the structure above, commits to GitHub. Adds a `CLAUDE.md` in the repo containing the SEO rules from this plan, so every future Claude Code session follows them.

**How you verify:** The repo exists on GitHub; `npm run build` succeeds; `npm run dev` shows a basic page.

---

## Phase 3: Content migration (Days 6–9)

**What:**
1. **Export script** writes one JSON file per post/page with:
   - `seo`: title tag, meta description, canonical, robots, OG/Twitter, JSON-LD (all copied **exactly** from the crawled live HTML)
   - `h1`, `bodyHtml` (article content exactly as WordPress renders it), `breadcrumbs`, `category`, `datePublished`, `dateModified`
   - `calculator`: `{ html, css, js }` split out of the Custom HTML block (see Phase 4)
2. **Images:** download everything under `/wp-content/uploads/` and serve it from `public/wp-content/uploads/` at **the same URLs**. Image search rankings and any external links to images keep working.
3. **Internal links:** keep every link and anchor text exactly as is. Links to `https://norskalkulator.com/...` stay absolute or are made relative. Either way they point to the same URLs.
4. **Templates:** rebuild the header, footer, menu, breadcrumbs, sidebar, homepage and category pages in React, matching the current GeneratePress layout and HTML structure (headings, order of sections).
5. **Metadata:** each page's `generateMetadata()` outputs the exported title, description, canonical, robots and OG tags. `JsonLd.jsx` prints the original schema blocks unchanged.
6. **System files, with the same names Google already knows:**
   - `sitemap_index.xml`, `post-sitemap.xml`, `page-sitemap.xml`, `category-sitemap.xml`, generated at build time with the same URLs and `lastmod` dates
   - `robots.txt` (same rules; the `/wp-admin/` lines can stay, they do no harm)
   - `ads.txt` (copied byte for byte)
   - `/feed/` (RSS, generated at build time)
   - `/author/` and `/author/<slug>/` (kept as they are now)

**Why:** Titles, descriptions, headings, schema and links are what Google uses to rank each page. Copying them exactly (not re-creating them by hand) is the main protection against ranking loss.

**Tools:** Node.js scripts, `cheerio`, Next.js `generateMetadata` and `generateStaticParams`.

**Claude Code:** Writes `scripts/export-content.mjs`, `scripts/download-images.mjs`, `scripts/build-sitemaps.mjs`, `scripts/build-feed.mjs`; builds the components and templates.

**How you verify:** Open 10 random pages locally side by side with the live site: same title in the browser tab, same headings, same text, same images, same links. (The automated full check comes in Phase 7.)

---

## Phase 4: Calculator migration (Days 8–12)

Two stages. **Only Stage A happens before launch.**

### Stage A: Run the original code unchanged (before launch)

`LegacyCalculator.jsx` is one reusable React component used by all ~249 calculators:
- It renders the calculator's original HTML in the server-built page (so Google sees the inputs, labels and text exactly as today).
- It adds the calculator's original `<style>` block.
- After the page loads, it runs the calculator's original JavaScript **exactly as written**, character for character. The formulas are never touched or retyped.
- A small compatibility layer handles calculators flagged in the Phase 1 audit, for example code that waits for `DOMContentLoaded` (which has already happened by the time React runs it).
- The shared "related calculators" cards become a `RelatedCalculators.jsx` component with the same HTML and links.

**Why:** Copying code mechanically means calculations cannot change. Rewriting 249 calculators by hand before launch would be slow and could introduce errors in tax or loan results.

### Golden tests: proof that results didn't change

For every calculator, a Playwright test script:
1. Opens the **live WordPress page**, fills in 2–5 sets of realistic inputs (e.g. salary 450 000, 650 000, 1 200 000), and records every output → saved as `tests/fixtures/<slug>.json`.
2. Opens the **new Next.js page**, fills in the same inputs, and checks that every output is identical.

These fixtures are recorded **before launch**, while WordPress is still live, and are kept forever as a safety net.

### Stage B: Convert to proper React components (after launch, optional)

Once rankings are stable (4–8 weeks after launch), the most important calculators (tax, salary, loans) can be rewritten as real React components, one at a time. Each conversion must pass the same golden tests before it is deployed. Simple calculators can share a config-driven `<FormulaCalculator>` component. There is no rush: Stage A works fine permanently.

**Tools:** React, Playwright, Claude Code.

**Claude Code:** Builds `LegacyCalculator.jsx`, writes `scripts/record-fixtures.mjs` (records outputs from the live site) and `tests/calculators.spec.js` (compares new against recorded), runs all of them, fixes failures.

**How you verify:** The test report shows all ~249 calculators passing. You try 5 calculators yourself on desktop and mobile, including tabelltrekk and a loan calculator.

---

## Phase 5: AdSense, analytics and consent (Days 11–13)

**What:**
1. Load the AdSense script in `layout.jsx` with the **same `ca-pub-` ID**, in the same way WordPress does now.
2. **Auto Ads:** works automatically once the script is present, because pages are full page loads (plain `<a>` links). Your Auto Ads settings live in your AdSense account, not on the site, so they carry over.
3. **Manual ad units (if Phase 1 finds any):** an `AdSlot.jsx` component with the same `data-ad-slot` IDs, placed in the same positions (e.g. after the calculator, mid-article). Reserve space with a fixed minimum height so ads don't make the page jump (good for Core Web Vitals).
4. **ads.txt:** identical file at `/ads.txt`.
5. **Cookie consent (CMP):** Norway is in the EEA, so Google requires a certified consent tool for personalized ads. Keep the same CMP you use now (or Google's own Privacy & messaging tool) and load it before the ad script.
6. **Analytics:** same GA4/GTM IDs; Search Console verification meta tag (if used) copied over.

**Why:** Same domain + same publisher ID + same ads.txt = no new AdSense approval needed, and ads keep serving from the first minute after launch.

**Tools:** AdSense account, Next.js `<Script>` component, the existing CMP.

**Claude Code:** Adds the scripts and `AdSlot.jsx`, matching the placements found in the audit.

**How you verify:** Note: AdSense will **not show real ads on the staging address** (it only serves on approved domains), so on staging you check that the script loads without errors and ad containers sit in the right places. Real ad serving is verified in the first hour after launch (Phase 9).

---

## Phase 6: Performance and mobile (Days 12–14)

**What:**
- Static HTML pages served from Cloudflare's edge network (fast in Norway).
- Images: keep original URLs, add `width`/`height`, `loading="lazy"` below the fold. (Converting images to new formats/URLs can come later; not worth the URL risk now.)
- Fonts: self-host or use system fonts, no layout shift.
- Only the calculator's own JavaScript runs on each page. No heavy framework code beyond what Next.js needs.
- Ad slots with reserved height to prevent layout shift (CLS).
- Responsive layout matching the current mobile design.

**Why:** Core Web Vitals are a ranking signal. The new site should be **at least as fast** as WordPress, ideally much faster, but never slower.

**Tools:** Lighthouse, PageSpeed Insights, Chrome DevTools mobile emulation.

**Claude Code:** Runs Lighthouse on the 20 most-visited pages (from your GSC export) against both old and new sites and records the comparison in `audit/performance.md`.

**How you verify:** Every tested page scores equal or better than WordPress on Performance, and LCP/CLS/INP are in the green.

---

## Phase 7: Testing on a private staging site (Days 13–18)

### Staging setup
- Deploy to a Cloudflare address like `norskalkulator-next.<account>.workers.dev`.
- **Protect staging from Google:** add the header `X-Robots-Tag: noindex, nofollow` on the staging address only, and ideally put it behind Cloudflare Access (a login). Otherwise Google might index a duplicate copy of your site.
- Canonical tags on staging still point to `https://norskalkulator.com/...` (as they will in production).

### Automated comparison (`scripts/compare.mjs`): every URL, old against new

| Check | Must match |
|---|---|
| HTTP status | 200 on every URL in the inventory (no 404s, no unexpected redirects) |
| `<title>` | identical |
| Meta description | identical |
| Canonical | identical |
| Meta robots | identical |
| H1, H2, H3 list | identical text and order |
| JSON-LD schema | identical (parsed and compared) |
| Breadcrumbs | identical |
| Internal links | same set of URLs and anchor texts |
| Images | same src and alt |
| Visible text | ≥ 99% identical (allows tiny whitespace differences) |
| Calculator outputs | golden tests pass |
| `lang` attribute | `nb-NO` |

### Manual checklist (you)
- [ ] Homepage, 3 category pages, category page 2, 10 calculators, 3 articles, all legal pages look right on desktop
- [ ] The same on a real phone
- [ ] Menu, footer and breadcrumb links all work
- [ ] `/sitemap_index.xml` and its 3 child sitemaps open and list the same URLs as today
- [ ] `/robots.txt`, `/ads.txt`, `/feed/` correct
- [ ] A made-up URL shows a proper 404 page (with real 404 status)
- [ ] Google's Rich Results Test on 3 pages (paste the staging HTML) shows the same schema as the live site
- [ ] Cookie banner appears and works

**Claude Code:** Writes and runs `scripts/compare.mjs`, produces `audit/compare-report.md` with every difference, and fixes them until the report is clean (or each remaining difference is explained and approved by you).

**How you verify:** The comparison report shows 0 unexplained differences and all calculator tests pass. **Launch only after this.**

---

## Phase 8: Hosting setup on Cloudflare (can start in parallel from Day 5)

### Step 1: Move DNS to Cloudflare first, with no visible change
1. Add `norskalkulator.com` to Cloudflare. It scans and imports your existing DNS records.
2. **Compare carefully** with your Phase 0 list, especially **MX/email**, TXT (SPF, DKIM, Google verification) records.
3. Keep the A/CNAME records **pointing to Hostinger**, so the site is still WordPress.
4. Change the nameservers at your domain registrar to the two Cloudflare nameservers.
5. Set SSL/TLS mode to **Full (strict)** so HTTPS keeps working with Hostinger's certificate.

Result: visitors still see WordPress on Hostinger, but DNS is now managed in Cloudflare. Do this **at least a week before launch**, so any DNS issue is fixed long before the real switch.

### Step 2: Deploy the Next.js site to Cloudflare from GitHub
- Connect the GitHub repo to **Cloudflare Workers (static assets) or Cloudflare Pages** with automatic builds:
  - build command: `npm run build`, output folder: `out`
- Every push to `main` builds and deploys to the staging address. Every pull request gets its own preview link.
- `_headers` file: security headers + `X-Robots-Tag: noindex` for the staging hostname only.
- `_redirects` file: kept **empty** at launch unless Phase 1 found URLs that genuinely need a redirect.

### Step 3 (launch day): attach the domain
Attaching `norskalkulator.com` and `www.norskalkulator.com` to the Cloudflare project switches traffic from Hostinger to the new site within minutes. **Rollback** is equally fast: detach the domain and restore the old A record → WordPress serves again.

**Why:** Splitting DNS migration from site launch means there is never a day where two big things change at once. If something breaks, you know exactly which step caused it.

**Tools:** Cloudflare dashboard, domain registrar, GitHub.

**Claude Code:** Writes the Cloudflare config (`wrangler.toml` or Pages settings), `_headers`, `_redirects`; documents exact dashboard steps for you. **You** do the dashboard clicks and nameserver change (they involve your accounts).

**How you verify:** After Step 1, the site and email still work for a few days with no change. After Step 2, the staging URL shows the new site and is marked `noindex`.

---

## Phase 9: Launch and monitoring (launch day + 8 weeks)

### Before launch day
- [ ] Phase 7 comparison report clean, calculator tests green
- [ ] Content freeze in WordPress; run the export once more so content is 100% current; rebuild; re-run comparison
- [ ] Hostinger WordPress stays **fully running** (it's the rollback)
- [ ] Choose a quiet time: e.g. a Tuesday or Wednesday early morning Norwegian time (not weekends, not month-end when salary/tax calculators peak)

### Launch steps
1. Attach the domain in Cloudflare (Phase 8, Step 3). Make sure the staging `noindex` header does **not** apply to the production domain.
2. Purge Cloudflare cache.
3. Run `scripts/compare.mjs` against the **live domain** (old snapshots vs new live site). Expect a clean report.
4. Check by hand: homepage, 5 top calculators, `/sitemap_index.xml`, `/robots.txt`, `/ads.txt`, HTTPS padlock, `www` → non-`www` behaving as before.
5. **AdSense:** within the first hour, open a few pages in a normal browser (not logged into AdSense, adblock off): ads appear. Check the AdSense dashboard for impressions coming in over the next few hours.
6. **Google Search Console:**
   - Sitemaps: re-submit `sitemap_index.xml` (same URL as before; this just tells Google to recrawl).
   - URL Inspection → "Test live URL" on the top 10 pages → "Request indexing".
   - Do **not** use the Change of Address tool (the domain isn't changing).

### Monitoring
| When | Check |
|---|---|
| Daily, week 1 | GSC: Pages report (new 404s or "not indexed" spikes), Crawl stats, Core Web Vitals; AdSense: revenue and page RPM vs baseline; Cloudflare analytics: 404 requests |
| Weekly, weeks 2–8 | GSC clicks/impressions/average position vs the Phase 0 baseline, top 100 pages compared one by one |
| Any new 404 in logs | If it was a real URL with traffic, add a 301 to the closest matching page |

**What's normal:** small ranking fluctuations for 1–3 weeks while Google recrawls. Because URLs and content are identical, a large or lasting drop would point to a specific problem (missing page, wrong canonical, noindex left on), which the checks above will catch.

**Rollback rule:** if there's a serious problem you can't fix within a few hours (site broken, ads not serving, many pages failing), switch DNS back to Hostinger, fix it calmly on staging, and relaunch. Keep Hostinger and the WordPress install for **at least 60 days** after launch.

---

## After launch: improvements (only once rankings are stable, 4–8 weeks)

These were found during the analysis. Each is a **separate, deliberate change**, never part of the migration itself:
1. **Near-duplicate pages:** `hoyrentekonto-kalkulator` / `hoeyrentekonto-kalkulator`, `lonnsutvikling-kalkulator` / `loennsutvikling-kalkulator`, four KPI calculators. Use GSC data to choose which to keep, then 301 the others.
2. **Footer link** to `/category/blog/` while categories live at `/kategori/`. Point it to the correct URL.
3. **Content accuracy:** tabelltrekk page states the social security rate as both 7.8% and 7.6%. Verify 2026 figures against Skatteetaten.
4. **Mismatched titles:** `/lonnskalkulator/` is described on the homepage as a net-salary-after-tax calculator but is a gross salary converter.
5. **Mixed languages:** English "Pro Tip" paragraph on tabelltrekk; Swedish-language pages (`timraknare`, `momskalkylator` etc.).
6. **Author URL:** the author archive slug is generated from your email address. Consider replacing it with a name-based slug (with a 301).
7. **Calculator Stage B:** convert top calculators to native React components (Phase 4).
8. **Publishing workflow:** decide how you add new calculators going forward: Claude Code writes a new `content/posts/<slug>.json` + pushes to GitHub → Cloudflare deploys automatically.

---

## Summary timeline

| Phase | Days |
|---|---|
| 0. Preparation and safety net | 1 |
| 1. Audit and snapshot | 2–4 |
| 2. Architecture and setup | 4–6 |
| 3. Content migration | 6–9 |
| 4. Calculator migration (Stage A + golden tests) | 8–12 |
| 5. AdSense, analytics, consent | 11–13 |
| 6. Performance | 12–14 |
| 7. Staging and testing | 13–18 |
| 8. Cloudflare hosting (DNS move from day 5) | parallel |
| 9. Launch | ~day 19–21, then 8 weeks monitoring |

## How to run this with Claude Code

Start each phase as its own request, for example:
> "Do Phase 1 of MIGRATION_PLAN.md. Don't start Phase 2."

After each phase, review the report it produces before moving on. Claude Code should never deploy to the production domain or change DNS; those steps are yours.
