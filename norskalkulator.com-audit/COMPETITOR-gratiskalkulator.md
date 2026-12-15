# Competitor analysis: gratiskalkulator.no vs norskalkulator.com (2026-12-15)

## Sources and limits
| Data | Source | Note |
|---|---|---|
| Their structure, text, schema, links | All 300 URLs in their `sitemap.xml`, fetched 2026-12-15 (all 200) | Parsed with the same script for both sites |
| My structure | This repo's build (`out/`), the same HTML as live | 290 URLs from my sitemaps |
| Keywords, positions, traffic | DataForSEO (via CalmSEO), Google Norway, top 250 keywords per site by estimated traffic | Estimates, not Search Console. "–" for me = not in my top 250 (may rank lower) |
| Search volume | Google Ads data (DataForSEO), Norway | Monthly average |
| Backlinks | DataForSEO backlink index | |
| Speed | Same browser, same phone throttling (Moto G4, 4× CPU, slow 4G), ads/analytics blocked on both | PageSpeed API quota was used up, so not Google's scores |

## 1. Headline numbers
| | gratiskalkulator.no | norskalkulator.com |
|---|---|---|
| Keywords in Google top 100 | **4 720** | 2 169 |
| Keywords in top 3 | **681** | 23 |
| Keywords in top 10 | **1 977** | 167 |
| Estimated monthly organic visits | **≈ 21 600** | ≈ 2 400 |
| Calculator pages | 272 | ≈ 250 |
| Median words per calculator page | 1 040 | 1 108 |
| Pages under 500 words | **0** (min 470) | 66 |
| Pages with FAQ | **272 / 272** | 190 / 276 |
| SoftwareApplication schema | **272 / 272** | 139 / 276 |
| Real (non-spam) referring domains | 7 | ≈ 130 (after disavow) |
| Throttled mobile LCP, tabelltrekk page | 1 112 ms | **512 ms** |
| Page weight / JavaScript | 563 KB / 437 KB, 60 requests | **96 KB / 18 KB, 6 requests** |

**Conclusion:** they get ~9× my traffic with the same number of tools, similar text length and *no* real backlinks. They win on **page structure, consistency, trust signals and topic coverage**, not on links or speed.

## 2. Website structure
- **URLs:** `/<category>/<slug>` (e.g. `/skatt/tabelltrekk-kalkulator`), no trailing slash. Categories at `/kategori/<slug>`. Mine is flat `/<slug>/`. *Do not copy:* changing my URLs would lose rankings; flat URLs are not a ranking factor.
- **12 categories:** økonomi 75, lån-kreditt 33, diverse 27, skatt 25, hus-hjem 25, tall-matte 17, bil-motor 16, **pensjon 15**, helse-kropp 14, **sparing 12**, **familie 7**, **valuta 6**. I have no separate pension, family, savings or currency hubs.
- **Category pages are full hub pages.** `/kategori/tall-matte` has H2 groups (Regning og prosent, Mål og enheter …), an H3 + description per tool, a "most used" block and a category FAQ. It ranks **#2–3 for "matteregner" (33 100/month)** — above my real matteregner page (#6–7).
- **Internal linking on every tool page:** "Les også" (guides), "Neste steg" (next calculator in the user's task) and "Flere i <kategori>". Median 13 links in main content (mine: 20, so link count is not my gap — link *structure* is).
- **Homepage:** 3 351 words, 320 links, sections "Populære", "Kategoriene", "Alle kalkulatorer", "Savner du en kalkulator?".
- **Articles:** only 6 (`/artikler/…`, e.g. beste-hoyrentekonto, kron-vs-nordnet-vs-saxo) — affiliate content. Plus `/vervekoder/` referral pages and `/go/`, `/til/` affiliate redirects (blocked in robots).

## 3. Keyword strategy
Their top pages by estimated traffic (top 250 keywords):

| Their page | Est. visits | Main keywords (volume, their pos → my pos) |
|---|---|---|
| /kategori/tall-matte | 4 398 | matteregner (33 100, **2 → 6**) |
| /skatt/skatt-kalkulator | 2 469 | skattekalkulator (18 100, **3 → 20**), skattekalkulator 2026 (4 400, 3 → 32), skattekalkulator 2025 (3 600, 4 → –), lønn etter skatt (480, 3 → –) |
| /skatt/tabelltrekk-kalkulator | 2 257 | tabelltrekk (6 600, **2 → 18**), tabelltrekk kalkulator (6 600, 2 → 7) |
| /bil-motor/dekk-kalkulator | 669 | dekk kalkulator (1 900, 2 → 7), rulleomkrets kalkulator (1 000, 2 → 15) |
| /diverse/dato-kalkulator | 628 | "hvor mange dager er det til 1 desember" (1 600, 2 → –), dager mellom datoer (480), telle dager (480) |
| /tall-matte/lengde-kalkulator | 527 | fot til meter (1 000, 2 → 13), 10 tommer i cm (320) |
| /okonomi/feriepenger-kalkulator | 469 | feriepenger kalkulator (2 400, **1–2 → –**) |
| /diverse/alder-kalkulator | 394 | alderskalkulator (590, **1 → –**) |
| /okonomi/kpi-kalkulator | 375 | kpi kalkulator (5 400, 4 → 9), konsumprisindeks kalkulator (2 400, 5 → 13) |
| /bil-motor/drivstoff-kalkulator | 356 | drivstoffkalkulator (1 000, 2 → 12) |

**Pattern:** one strong main keyword per page + year modifier ("2026") + the *question* form ("hvor mye får man i feriepenger", "hvor mange dager er det til 17 mai"). Titles are `<Keyword> 2026 – <benefit>` and never stuffed.

**Where I win today (top 3, they are not):** trappekalkulator / trappeformel (1 000 + 590 + 260), hvor mye maling trenger jeg (390), taco kalkulator (260), kmi kalkulator barn (260), hva er netto (260), prisvekst kalkulator (210), skjermingsfradrag 2026 (170), ipe-bjelke, bordkledning, kubikk til tonn. **Building/DIY is my niche.**

## 4. Content strategy (their calculator template)
Every page has the same outline, e.g. `/skatt/tabelltrekk-kalkulator`:
1. H1 + calculator at the top
2. **"Sist kontrollert 10. desember 2026"** + **"Kort svar:"** a one-sentence answer with a real number ("Tabell 8000 trekker 12 244 kr av 45 000 kr i måneden")
3. Satser 2026 → Regneeksempler → Slik regner kalkulatoren → Slik bruker du resultatet
4. **Ofte stilte spørsmål** (FAQPage schema on all 272)
5. Neste steg → Flere i <kategori>
6. Sources linked: skatteetaten.no, norges-bank.no (and the calculation code on github.com)

Trust pages: `/metodikk` (where rates come from, how formulas are checked, how often updated, how the site earns money) and `/om-oss`.

My pages are often *longer* (skattekalkulator 2 208 vs 1 722 words, formuesskatt 2 214 vs 747) but **less consistent**: no "Kort svar", no visible "checked on" date (except tabelltrekk), FAQ missing on 86 pages, SoftwareApplication schema missing on 137, and many titles stuffed ("Bostøtte Kalkulator 2026 Beregn Bostøtte Gratis", "Mva Kalkulator Regn Ut Mva Gratis (Oppdatert 2026)").

## 5. Topical authority
They cover whole life situations as clusters; I have single tools:
- **Pensjon (15):** pensjonsalder, pensjonsopptjening, OTP/tjenestepensjon, IPS, fripolise, omstillingsstønad, garantipensjon, uførepensjon … I have AFP, alderspensjon, minstepensjon, IPS, uføre.
- **Familie (7):** barnetrygd, kontantstøtte, barnehage, SFO, barnepass/foreldrefradrag, barnepensjon, skilsmisse. I have foreldrepenger, barnebidrag, skilsmisse only.
- **Lån (33):** boliglån, låneevne, forbrukslån, kredittkort, effektiv rente, nedbetalingsplan … I have ~18 loan tools but not the two biggest searches (boliglånskalkulator, hvor mye kan jeg låne).
- **Valuta (6):** valuta, dollar, euro, pund, SEK, CHF. I have euro, pund, SEK.

## 6. Backlinks
| | gratiskalkulator.no | norskalkulator.com |
|---|---|---|
| Domain rank (DataForSEO, 0–100) | 8 | **24** |
| Referring domains | 133 (93 main) | 123 (111 main) |
| Real links | **7**: finansavisen.no forum, foreldreportalen.no, forum.kvinneguiden.no, zyciewnorwegii.pl, dagenspenger.no (dofollow), arenum.no (dofollow), llm.dataforseo.com | Product Hunt, dev.to, Yahoo, BetaList, launch directories … |
| Spam | 86 of 93 domains are spam networks (seo-cartel-*.xyz, bhs-links-*.xyz, seo-anomaly-*.xyz) | disavowed 2026-12-15 |

Their real links come from **Norwegian forums where people answer questions with a calculator link** (finance forum, parenting forum, Kvinneguiden) and a Polish site for Poles in Norway. Link-gap search (sites linking to them and kalkulator.no but not me) found nothing of value.

## 7. Technical SEO
| | gratiskalkulator.no | norskalkulator.com |
|---|---|---|
| Stack | Next.js on Vercel, client JS app (437 KB JS) | Static HTML on Cloudflare, 18 KB JS |
| Throttled mobile FCP/LCP (tabelltrekk) | 1 112 / 1 112 ms | **364 / 512 ms** |
| Homepage LCP | 1 404 ms | **364 ms** |
| CLS | 0 | 0–0.003 |
| HTTPS, HSTS, nosniff | yes (HSTS preload) | yes |
| robots / AI bots | allow search + AI search bots, block Bytespider, CCBot, cohere | allow all |
| llms.txt | yes | yes |
| Schema per tool | SoftwareApplication + BreadcrumbList + FAQPage (all) | mixed, see §1 |
| Ads | none (no ads.txt); earns from affiliate links | AdSense |

**I am clearly faster and lighter.** Their advantage is only schema consistency.

## 8. Content gaps (calculators I don't have), with Norwegian search volume
| Topic | Volume/month | Their position | Note |
|---|---|---|---|
| hvilken uke er det (ukenummer) | 60 500 | 8 ("hvilken uke er vi i") | Simple page, huge volume |
| gangetabell | 49 500 | – | Interactive table + practice |
| boliglånskalkulator | 27 100 | has page | Banks dominate; still worth it |
| helligdager 2026 | 12 100 | has page | Seasonal, evergreen yearly |
| barnetrygd 2026 | 8 100 | 8 | Nav rates |
| dollar til nok | 5 400 | has page | Needs a daily rate source |
| hvor mye kan jeg låne | 4 400 | has page | Låneevne (5× income rule) |
| gram til dl | 2 400 | has page | Baking table |
| dagens dato / morsekode | 1 600 / 1 600 | has pages | Quick wins |
| forbrukslån kalkulator | 1 300 | has page | |
| kontantstøtte 2026 | 1 300 | **2** | Nav rates |
| reiseregning | 1 000 | has page | Combine diett + km |
| boligverdi kalkulator | 880 | has page | |
| barnepensjon / studiepoeng | 590 / 590 | has pages | |
| barnehage pris / SFO pris | 480 / 480 | has pages | Family cluster |
| omstillingsstønad / betong | 390 / 320 | has pages | Betong fits my DIY niche |

*Valutakalkulator (246 000)* is dominated by banks and Google's own converter; not a realistic first target.

**Existing pages that need work, not new pages** (high volume, I'm on page 2–4): skattekalkulator (18 100, #20), tabelltrekk (6 600, #18 – the rewrite on 2026-12-14 should move it), inflasjonskalkulator (4 400, #17), omregistreringsavgift (3 600, #17), bostøtte kalkulator (2 400, #17), renters rente (2 400, #22), barnebidrag (2 400, #29), konsumprisindeks kalkulator (2 400, #13), kvadratrot (1 600, #18), romerske tall (1 300, #18), skatt på pensjon (1 300, #12), uføretrygd kalkulator (1 300, #30), foreldrepenger (1 000, #16), lånekassen kalkulator (1 000, #20), minstepensjon (9 900, not in my top 250).

**Keyword split on my side (KPI):** "kpi kalkulator" → /prisindeks-kalkulator/, "inflasjonskalkulator" → /kpi-kalkulator-inflasjonskalkulator-for-norge/, "indeksregulering" → /indeksregulerings-kalkulator/, "kroneverdi kalkulator" → the homepage. Four pages compete for one topic; they have one KPI page + one inflation page.

## 9. Their strengths and weaknesses
**Strengths**
1. One template on all 272 pages: "Kort svar" with a number, examples, FAQ, sources, "Sist kontrollert" date.
2. Full schema on every page (SoftwareApplication + FAQPage + BreadcrumbList).
3. Category hubs that rank on their own (tall-matte for "matteregner").
4. Clusters for life situations (pension, family, loans, currency).
5. Clean `Keyword 2026 – benefit` titles.
6. Transparency page `/metodikk`.

**Weaknesses**
1. Heavy JavaScript (437 KB per page): slower on phones.
2. Almost no real backlinks (7) and 86 spam domains pointing at them.
3. No DIY/building niche (trapp, maling, kledning, bjelker, tak) — where I rank #1.
4. Thin article/guide section (6 affiliate articles).
5. Same template everywhere can read as mass-produced; little personal expertise.

## 10. Where norskalkulator.com can win
1. **Speed** is already better; keep it (no heavy JS, no font preload).
2. **Backlinks:** domain rank 24 vs 8 — I have the stronger link base; their ranking lead comes from page quality, which is fixable.
3. **DIY/building cluster** is mine; extend it (betong, terrasse, gjerde, grus, isolasjon) with "hvor mye trenger jeg" questions.
4. **Real author** (Sohail Shaikh, Person schema, author box) vs their anonymous site: add "checked by" + date per page.

## 11. Prioritised action plan
Items marked **(OK needed)** change existing post text, which the site rules allow only with the owner's approval. Existing URLs never change; new tools get new flat `/<slug>/` addresses.

### Weeks 1–2: quick wins on existing pages
| # | Task | Pages | Why (evidence) | How |
|---|---|---|---|---|
| 1 | Add SoftwareApplication schema to the 137 tools without it | all tools | They have it on 272/272 | SEO layer, no text change |
| 2 | Add FAQ (with FAQPage schema) to the 86 tools without one **(OK needed)** | e.g. barnebidrag, skattekalkulator-pensjonist, matteregner | They have FAQ on all pages | `content/site/extra-text.json` (same method as 2026-12-14) |
| 3 | "Kort svar" line with a calculated number + "Sist kontrollert <dato>" under the H1 on the 15 page-2 money pages **(OK needed)** | skattekalkulator, inflasjon, bostøtte, renters-rente, barnebidrag, omregistreringsavgift, uføretrygd, minstepensjon, foreldrepenger, lånekasse, skatt pensjonist, KPI, formuesskatt, dagpenger, feriepenger | Their template; answers the query in the first lines | SEO layer insert, numbers calculated by the page's own formula |
| 4 | Clean the stuffed titles ("… Beregn X Gratis", "(Oppdatert 2026)") to `Keyword 2026 – benefit` | ~40 pages | Their titles rank top 3 with this pattern | `seo-overrides.mjs` |
| 5 | One KPI page per intent: /prisindeks-kalkulator/ = "kpi kalkulator", /kpi-kalkulator-inflasjons…/ = "inflasjonskalkulator"; the others link to them with those anchors | 5 KPI pages | 4 of my pages compete for one topic | Titles and links via SEO layer, no redirects |

### Weeks 2–6: rewrite the money pages (like tabelltrekk) **(OK needed)**
| # | Page | Target keyword (volume, my pos → theirs) |
|---|---|---|
| 6 | /skattekalkulator/ | skattekalkulator (18 100, 20 → 3) |
| 7 | /minstepensjon-kalkulator/ | minstepensjon (9 900, – → 12) |
| 8 | /kpi-kalkulator-inflasjonskalkulator-for-norge/ | inflasjonskalkulator (4 400, 17 → 4) |
| 9 | /omregistreringsavgift-kalkulator/ | omregistreringsavgift (3 600, 17 → –) |
| 10 | /bostoette-kalkulator/, /barnebidrag-kalkulator/, /renters-rente-kalkulator/ | 2 400 each (17 / 29 / 22 → 3–4) |
Measure /tabelltrekk-kalkulator/ (rewritten 2026-12-14) after 4 weeks first: if it moves from #18 to the top 5, the method is proven.

### Weeks 3–8: new calculators (new URLs, ordered by volume ÷ effort)
| # | New page | Volume | Effort |
|---|---|---|---|
| 11 | Hvilken uke er det / ukenummer | 60 500 | Low |
| 12 | Gangetabell (table + practice) | 49 500 | Low |
| 13 | Helligdager 2026 / røde dager | 12 100 | Low |
| 14 | Barnetrygd 2026 + kontantstøtte 2026 | 8 100 + 1 300 | Low |
| 15 | Hvor mye kan jeg låne (låneevne) + boliglånskalkulator | 4 400 + 27 100 | Medium |
| 16 | Gram til dl, dagens dato, morsekode | 2 400 + 1 600 + 1 600 | Low |
| 17 | Dollar til NOK (with a daily rate source) | 5 400 | Medium |
| 18 | Family cluster: barnehage pris, SFO pris, barnepensjon | 480 + 480 + 590 | Low |
| 19 | DIY cluster: betongkalkulator (+ grus, isolasjon) | 320+ | Low, my niche |

### Ongoing: hubs, trust, links
| # | Task | Evidence |
|---|---|---|
| 20 | Turn category pages into hubs: grouped H2s, one-line per tool, category FAQ **(OK needed for categories with WordPress text)** | Their /kategori/tall-matte ranks #2 for matteregner (33 100) |
| 21 | New hubs as *sections* of existing category pages (pension, family, currency), no new category URLs | They have 15 pension + 7 family tools |
| 22 | `/metodikk/`-style page: sources, update routine, who checks | Their trust page; supports YMYL tax/pension pages |
| 23 | Links: answer questions on Norwegian forums (Kvinneguiden, Finansavisen forum, foreldreportalen) with the matching calculator, as the owner, honestly | That is where all their real links come from |
| 24 | Monthly: re-run this comparison (rank data + tool list) | |

### How to measure
- Search Console, 28 days vs previous: clicks on the 15 money pages; positions for skattekalkulator, tabelltrekk, inflasjonskalkulator, minstepensjon.
- Keywords in top 10: 167 today (DataForSEO) → target 500 in 3 months.
- Recheck date: 2027-01-15.
