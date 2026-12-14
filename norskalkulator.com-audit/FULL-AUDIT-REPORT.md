# SEO audit: norskalkulator.com (2026-12-14)

## Verdict
**SEO Health Score: 84 → 88 / 100** after this round of fixes. The migration from WordPress to Next.js is clean:
- All 291 sitemap pages return 200, each with a self-referencing canonical, a description and one H1.
- No internal link leads to a 404.
- Every old WordPress address keeps its redirect.

The biggest real problem was meta descriptions: on 13 pages the description was a line of calculator JavaScript. That is now fixed. What remains is mostly content work: short titles, a few thin pages, and one calculator that is in English with Saudi riyal (SAR) amounts.

## Coverage and limits
| Item | Status |
|---|---|
| Live pages checked | 291 / 291 sitemap URLs (fetched from the live site) |
| Internal links checked | 1,020 unique addresses, all requested live |
| Old WordPress URL patterns | 31 patterns tested live |
| Page checks (plugin `page_checks.py`, offline) | 291 pages |
| JSON-LD | all blocks on 291 pages parsed and checked |
| Plugin network tools (crawler, sitemap discovery, PageSpeed, render) | **Not run.** They refuse the cloud session's network proxy. Pages were fetched with curl instead |
| Core Web Vitals | From the owner's PageSpeed Insights runs (all 100, mobile); no field data (CrUX) was available |
| Search Console, GA4, backlinks, keyword volumes | Not available in this session |

## Score breakdown (weighted)
| Category | Weight | Before | After |
|---|---|---|---|
| Technical SEO | 22 % | 90 | 95 |
| Content quality | 23 % | 80 | 80 |
| On-page SEO | 20 % | 72 | 82 |
| Schema | 10 % | 88 | 92 |
| Performance (CWV) | 10 % | 98 | 98 |
| AI search readiness | 10 % | 88 | 88 |
| Images | 5 % | 86 | 92 |
| **Total** | | **84** | **88** |

## Migration check (WordPress → Next.js)
| Check | Result |
|---|---|
| http → https, www → apex, no slash → slash, UPPERCASE → lowercase | 301 to the right page |
| Old tag URLs `/kategori/<tag>/` (755), old sitemaps, `/author/`, `/category/blog/` | 301 → homepage, as on WordPress |
| Unknown addresses | real 404 page |
| 404 that were also 404 on WordPress | `/favicon.ico`, `/comments/feed/`, `/wp-json/`, `/category/…`, `/tag/…`. No action needed |
| Canonical | self on all 291 indexable pages |
| Broken internal links (404) | **0** |
| Internal links that redirect | 714: 706 "Stikkord" tag links and 8 old links inside post text. Both kept by the owner's decision (the posts stay unchanged) |
| robots.txt and sitemap_index.xml | identical to WordPress; 291 URLs, no duplicates, no noindex page in the sitemaps |

## Issues and fixes

### Critical
None.

### High
| # | Issue | URLs | Fix | Status |
|---|---|---|---|---|
| H1 | Meta description is calculator code, 2–5 words, or another tool's text | 24 pages, e.g. `/bokstavregning-oppgaver/` (`var currentTask = null;`), `/knop-til-km-t/`, `/pizza-kalkulator/`, `/taco-kalkulator/`, `/malingskalkulator/`, `/afp-kalkulator/`, `/zakat-kalkulator/`, `/kpi-kalkulator/`, `/informasjonskapsler/` (182 characters) | New descriptions in `content/site/seo-overrides.mjs`, each checked against what the page does | **Fixed** (commit 2c02a84) |

### Medium
| # | Issue | URLs | Fix | Status |
|---|---|---|---|---|
| M1 | Titles under 25 characters (`Ordteller`, `BSU kalkulator`, `Gjærkalkulator`) or written in lower case (`sjekke hvor mange uker er det til jul`) | 63 pages, listed in `ACTION-PLAN.md` | New titles in `seo-overrides.mjs` | **Not changed: needs your OK.** These pages already rank, and a new title can move a ranking either way |
| M2 | Article schema without `image` (not eligible for Article rich results) | 8 pages: `/`, `/kontakt-oss/`, `/gjeldskalkulator/`, `/hundear-kalkulator/` and the 4 legal pages | The SEO layer adds the page's share image | **Fixed** (d06d9ce) |
| M3 | `/kpi-kalkulator/` is an English "Cost Per Interaction" calculator with amounts in SAR (Saudi riyal) on a Norwegian site | `/kpi-kalkulator/` | Rewrite the calculator in Norwegian with NOK, or point it at the consumer price index (the KPI most Norwegians search for). The description is now honest about what the page does | Open (content) |
| M4 | Thin pages (under 200 words) | `/kategori/maltid/` (30), `/kontakt-oss/` (58), `/midje-hofte-ratio-kalkulator/`, `/gjaerkalkulator/`, `/kpi-kalkulator/`, `/internrente-kalkulator/`, `/vind-temperatur-kalkulator/` and 4 more | Add a short explanation and examples under the calculator | Open (content) |
| M5 | No security headers (HSTS, nosniff, referrer policy) | all addresses | `public/_headers` | **Fixed** (5336b3b) |

### Low
| # | Issue | URLs | Fix | Status |
|---|---|---|---|---|
| L1 | Uploaded images with empty `alt` | 6: `/trappekalkulator/`, `/tommermannskledning-kalkulator/`, `/kpi-kalkulator-inflasjonskalkulator-for-norge/`, `/foreldrepenger-kalkulator/`, `/eksempel-pa-prisokning-i-norge-ar-for-ar/`, `/om-oss/` | `content/site/alt-text.json` | **Fixed** (d06d9ce) |
| L2 | Empty links (no text) | 4 on `/forsinkelsesrente-kalkulator/` | Hidden from screen readers and the keyboard | **Fixed** (d06d9ce) |
| L3 | Author box links to `http://www.linkedin.com/…` | every post | Change the LinkedIn address to https in the author box. It is part of the post text, so it was left as is | Open |
| L4 | `/favicon.ico` 404 (it was 404 on WordPress too) | `/favicon.ico` | Optional: add a favicon.ico file. Google uses the `<link rel="icon">`, which works | Open |
| L5 | `/timraknare/` and `/arbetstidskalkylator/` are in Swedish | 2 pages | Fine if they target Swedish searches | Info |

## What already works
- PageSpeed mobile 100 on the pages tested by the owner; layout shift 0 on all pages.
- Schema: no parse errors; WebSite, WebPage, BreadcrumbList (290), FAQPage (180, only questions visible on the page), SoftwareApplication (149), no self-made ratings.
- `llms.txt` is present; GPTBot, ClaudeBot, PerplexityBot and Google-Extended are allowed.
- `lang="nb-NO"` and one H1 on every page (the "2 H1" hits are inside HTML comments).
- Phone layout: no sideways scroll, tap targets at least 44 px, no iPhone zoom on fields.
