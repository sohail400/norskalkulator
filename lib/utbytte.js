// Dividend tax for /utbytteskatt-kalkulator/ (new page, owner's request 2026-12-21): used by the page text
// (data/pages/utbytteskatt-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// Sources (checked 2026-12-21), Skatteetaten:
//  - factor for upward adjustment of owner income: 1,72 for 2026 (22 % × 1,72 = 37,84 %)
//  - skjermingsrente for personlige aksjonærer: 3,6 % for 2025, 3,9 % for 2024, 3,2 % for 2023 (the 2026 rate comes in January 2027)
//  - årets skjerming = (inngangsverdi + ubenyttet skjerming) × skjermingsrente, for shares owned 31.12; it and unused
//    skjerming from earlier years reduce the taxable dividend; what is left carries forward on the same shares
//  - fritaksmetoden: 3 % of the dividend is taxed at 22 % (0,66 %); 90 % or more ownership: konsern, no tax
//  - ASK: dividends are not taxed when paid, only on withdrawal; foreign withholding tax: kreditfradrag
// New year: AAR, OPPJUSTERING and the newest SKJERMINGSRENTE.

export const AAR = 2026;
export const SATS = 22; // alminnelig inntekt
export const OPPJUSTERING = 1.72;
export const EFFEKTIV = Math.round(SATS * OPPJUSTERING * 100) / 100; // 37,84
export const SKJERMINGSRENTE = { 2025: 3.6, 2024: 3.9, 2023: 3.2, 2022: 1.7 };
export const SISTE_RENTE_AAR = 2025;
export const FRITAK_ANDEL = 3; // % of the dividend taxed under fritaksmetoden
export const KONSERN_GRENSE = 90; // % ownership

const rund = (v) => Math.round(v);

/**
 * Dividend tax for a person.
 * utbytte, inngang (what the shares cost), ubenyttet (unused skjerming from earlier years), rente (% skjermingsrente),
 * kildeskatt (% withheld abroad, 0 for Norwegian shares), ask (shares on an aksjesparekonto).
 */
export function person({ utbytte, inngang = 0, ubenyttet = 0, rente = SKJERMINGSRENTE[SISTE_RENTE_AAR], kildeskatt = 0, ask = false }) {
  const skjerming = Math.max(0, (inngang + ubenyttet) * rente / 100);
  const tilgjengelig = skjerming + ubenyttet;
  if (ask) return { utbytte, skjerming: rund(skjerming), tilgjengelig: rund(tilgjengelig), fradrag: 0, skattepliktig: 0, oppjustert: 0, norskSkatt: 0, kilde: 0, kredit: 0, skatt: 0, netto: utbytte, effektiv: 0, nesteUbenyttet: ubenyttet, ask: true };
  const fradrag = Math.min(utbytte, tilgjengelig);
  const skattepliktig = utbytte - fradrag;
  const oppjustert = skattepliktig * OPPJUSTERING;
  const norskSkatt = rund(oppjustert * SATS / 100);
  const kilde = rund(utbytte * kildeskatt / 100);
  const kredit = Math.min(kilde, norskSkatt); // credit for foreign tax, at most the Norwegian tax on the dividend
  const skatt = norskSkatt - kredit + kilde;
  const nesteUbenyttet = rund(tilgjengelig - fradrag); // carried forward on the same shares
  return { utbytte, skjerming: rund(skjerming), tilgjengelig: rund(tilgjengelig), fradrag: rund(fradrag), skattepliktig: rund(skattepliktig), oppjustert: rund(oppjustert), norskSkatt, kilde, kredit, skatt, netto: utbytte - skatt, effektiv: utbytte > 0 ? skatt / utbytte * 100 : 0, nesteUbenyttet, ask: false };
}

/** Dividend tax for an aksjeselskap (fritaksmetoden). konsern = owns 90 % or more of the paying company. */
export function selskap({ utbytte, konsern = false }) {
  const skattepliktig = konsern ? 0 : utbytte * FRITAK_ANDEL / 100;
  const skatt = rund(skattepliktig * SATS / 100);
  return { utbytte, skattepliktig: rund(skattepliktig), skatt, netto: utbytte - skatt, effektiv: utbytte > 0 ? skatt / utbytte * 100 : 0 };
}

