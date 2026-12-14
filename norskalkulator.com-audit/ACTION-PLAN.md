# Action plan: norskalkulator.com (2026-12-14)

## Done in this round (on branch `speed-gb6cku`, not live until approved)
| Commit | Change | Verify |
|---|---|---|
| d06d9ce | Alt text for 6 images, 4 empty links hidden, image on 8 Article schemas | Rich Results Test on `/gjeldskalkulator/`: Article without the "missing image" warning |
| 2c02a84 | 24 new meta descriptions | `site:norskalkulator.com/bokstavregning-oppgaver` snippet no longer shows code (Google refreshes in 1–4 weeks) |
| 5336b3b | HSTS, nosniff, referrer policy | `curl -sI https://norskalkulator.com/` shows the three headers |
| e4fbf32 | New titles for the 63 pages with short or lower-case titles (M1), 13 more descriptions | Search Console: CTR on these pages after 4 weeks |
| 10966f2 | LinkedIn over https in the author box, footer and schema (L3) | No `http://www.linkedin` in the page source |
| 9df1151 | `/kpi-kalkulator/` in Norwegian with kroner, explanation and example (M3) | 1 200 000 and 48 000 give 25,00 kr; impressions for "kpi kalkulator" |
| (this commit) | Explanatory text on 7 thin calculators, `/kontakt-oss/`, `/kategori/bil-motor/` and `/kategori/maltid/` (M4), from `content/site/extra-text.json` | Impressions per page in Search Console |

## 30-day recheck
- Search Console → Pages: about 300 indexed, no "Duplicate without canonical" or new 404s.
- Search Console → Performance: clicks and CTR on the 24 pages with new descriptions.
- Rerun the page checks: description issues 0, image alt issues 0.
