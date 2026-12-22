// Barnehagepris for /barnehage-pris-kalkulator/ (new page, owner's request 2026-12-22): used by the page text
// (data/pages/barnehage-pris-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// Sources (checked 2026-12-22):
//  - udir.no/regelverk-og-tilsyn/barnehage/foreldrebetaling (changed 18.12.2026): makspris 1 200 kr a month from
//    1 August 2025, 700 kr in the least central municipalities (SSB sentralitet 5 and 6), free in the tiltakssone in
//    Finnmark and Nord-Troms; 1 000 / 500 kr from 1 August 2027; gratis kjernetid income limit 692 465 kr from
//    1 August 2026 and 718 780 kr from 1 August 2027; matpenger may come on top.
//  - Forskrift om foreldrebetaling i barnehager (Lovdata): §§ 3a–3c and merknader: at most 6 % of household income
//    per child; søskenmoderasjon at least 30 % for child 2 and 100 % from child 3 (child 2 = second eldest in
//    barnehage), deducted after the 6 % reduction; gratis kjernetid 20 hours a week from August the year the child
//    turns 2, when income is lower than the limit.
//  - udir's regneeksempel (xlsx): year = 11 months (6 % × income ÷ 11); with kjernetid a full place costs 25/45.
// New prices: PERIODER.

export const PERIODER = [
  { id: '2026', navn: 'Nå (til og med juli 2027)', makspris: { vanlig: 1200, distrikt: 700, sone: 0 }, grense: 692465 },
  { id: '2027', navn: 'Fra 1. august 2027', makspris: { vanlig: 1000, distrikt: 500, sone: 0 }, grense: 718780 },
];
export const KOMMUNER = [
  { id: 'vanlig', navn: 'De fleste kommuner' },
  { id: 'distrikt', navn: 'Minst sentrale kommuner (SSB sentralitet 5 og 6)' },
  { id: 'sone', navn: 'Tiltakssonen i Finnmark og Nord-Troms' },
];
export const ANDEL_INNTEKT = 0.06;
export const MND = 11; // months paid in a year
export const SOESKEN = [1, 0.7, 0]; // eldest, second, third and later
export const KJERNETID = 25 / 45; // share still paid for a full place with 20 free hours

export const periode = (id) => PERIODER.find((p) => p.id === id) || PERIODER[0];

/**
 * barn: eldest first, each { kjernetid: true if 2–5 years old }. inntekt: household's yearly taxable income.
 * kost: matpenger per child per month. Returns monthly amounts per child and totals.
 */
export function beregn({ periodeId = '2026', kommune = 'vanlig', inntekt, barn, kost = 0 }) {
  const p = periode(periodeId);
  const maks = p.makspris[kommune] ?? p.makspris.vanlig;
  const tak = inntekt >= 0 ? (inntekt * ANDEL_INNTEKT) / MND : Infinity;
  const grunn = Math.min(maks, tak);
  const lavInntekt = inntekt >= 0 && inntekt < p.grense;
  const rader = barn.map((b, i) => {
    const soesken = SOESKEN[Math.min(i, 2)];
    const kjerne = !!b.kjernetid && lavInntekt;
    const pris = grunn * soesken * (kjerne ? KJERNETID : 1);
    return { nr: i + 1, soesken, kjerne, pris };
  });
  const oppholdMnd = rader.reduce((s, r) => s + Math.round(r.pris), 0);
  const kostMnd = Math.max(0, kost || 0) * barn.length;
  return { maks, redusert: tak < maks, lavInntekt, grense: p.grense, rader, oppholdMnd, kostMnd, mnd: oppholdMnd + kostMnd, aar: (oppholdMnd + kostMnd) * MND };
}
