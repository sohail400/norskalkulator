# Action plan: norskalkulator.com (2026-12-14)

## Done in this round (on branch `speed-gb6cku`, not live until approved)
| Commit | Change | Verify |
|---|---|---|
| d06d9ce | Alt text for 6 images, 4 empty links hidden, image on 8 Article schemas | Rich Results Test on `/gjeldskalkulator/`: Article without the "missing image" warning |
| 2c02a84 | 24 new meta descriptions | `site:norskalkulator.com/bokstavregning-oppgaver` snippet no longer shows code (Google refreshes in 1–4 weeks) |
| 5336b3b | HSTS, nosniff, referrer policy | `curl -sI https://norskalkulator.com/` shows the three headers |

## Quick wins (needs your OK)
1. **Titles for 63 pages (M1).** Owner decision. I suggest one page group at a time (e.g. the 10 shortest first). Compare clicks in Search Console after 4 weeks before doing the rest.
   Pages: /internrente-kalkulator/, /kost-og-losji-kalkulator/, /teoriproeven-kalkulator/, /fortynningskalkulator/, /skalakalkulator/, /gjaerkalkulator/, /sylindervolumkalkulator/, /tilfeldig-tall-generator/, /timraknare/, /faktorisering-algebra/, /ligninger-med-to-ukjente/, /bokstavregning-oppgaver/, /ja-og-nei-generator/, /hastighetskalkulator/, /kinesisk-stjernetegn-ar-kalkulator/, /skilsmisse-kalkulator/, /roeykeslutt-kalkulator/, /knop-til-km-t/, /pace-kalkulator-loping/, /energimerking-kalkulator/, /km-t-kalkulator/, /bh-kalkulator/, /afp-kalkulator/, /pris-nytt-tak-kalkulator/, /zakat-kalkulator/, /rammelans-kalkulator/, /egenkapital-kalkulator/, /sovn-kalkulator/, /pytagoras-kalkulator/, /ladetid-elbil-kalkulator/, /jeg-regner-selv/, /malingskalkulator/, /solcelle-kalkulator/, /elbillading-kalkulator/, /diett-kalkulator/, /bsu-kalkulator/, /ordteller/, /kalorikalkulator/, /innpress-felg-kalkulator/, /leasing-kalkulator/, /alderskalkulator/, /leiepris-kalkulator/, /pizza-kalkulator/, /taco-kalkulator/, /rabattkalkulator/, /bmi-kalkulator-barn/, /kilometer-kalkulator/, /husleiekalkulator/, /hoeyrentekonto-kalkulator/, /svangerskap-kalkulator/, /arbetstidskalkylator/, /kpi-kalkulator/, /hva-er-kpi/, /kontakt-oss/, /om-oss/, the legal pages and 3 categories.
2. **LinkedIn link to https (L3).** One change in the author box. It is part of the post text, so it needs your OK.

## Strategic (weeks 2–8)
| Item | Effort | Leading indicator |
|---|---|---|
| `/kpi-kalkulator/` in Norwegian with NOK (M3) | Medium | Impressions for "kpi kalkulator" |
| Text for the 11 thin pages (M4) | Medium | Indexed pages stay at about 300; impressions per page |
| Fill `/kategori/maltid/` or merge it into another category (needs a redirect: your decision) | Low | – |

## 30-day recheck
- Search Console → Pages: about 300 indexed, no "Duplicate without canonical" or new 404s.
- Search Console → Performance: clicks and CTR on the 24 pages with new descriptions.
- Rerun the page checks: description issues 0, image alt issues 0.
