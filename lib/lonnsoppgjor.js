// Wage settlement (lønnsoppgjør). Used by data/pages/lonnsoppgjor-kalkulator.js (page text) and, with `export`
// stripped, inlined into the page's calculator script (components/ToolPage.jsx). Sources, checked 2026-12-20:
// - NHO, "Lønnsoppgjøret 2026: Enighet i frontfaget" (published 12.04.2026): ramme 4,4 %; overheng 1,3 pp for
//   industriarbeidere (1,6 for industrifunksjonærer); tarifftillegg 1,9 pp for industriarbeidere in NHO; TBU expects
//   KPI growth of 3,2 % in 2026.
// - NHO, "Vurderinger rundt rammen fra mellomoppgjøret 2025" (31.03.2025): 4,4 %, overheng 1,6 pp (arbeidere),
//   tarifftillegg 1,3 pp, the rest is estimated glidning, "verken skal være et gulv eller tak".
// - Norsk Industri, rammebetraktning 2024: 5,2 %, overheng 1,6 pp for industriarbeidere.
// New settlement: add a row to RAMMER (newest first) and update KPI_ANSLAG.

// [year, ramme %, settlement, overheng pp for industriarbeidere, tarifftillegg pp for industriarbeidere or null]
export const RAMMER = [
  [2026, 4.4, 'Hovedoppgjør', 1.3, 1.9],
  [2025, 4.4, 'Mellomoppgjør', 1.6, 1.3],
  [2024, 5.2, 'Hovedoppgjør', 1.6, null],
];

export const KPI_ANSLAG = { aar: 2026, kpi: 3.2 }; // TBU's estimate, quoted by NHO
export const TIMER_PER_AAR = 1950; // 37,5 hours a week × 52 weeks: used only to turn kroner per hour into a yearly sum

// Returns the new salary. inn: { lonn, per: 'aar'|'mnd', type: 'prosent'|'kr'|'time', verdi, virk (0–11), utbet
// (0–11, month the raise is first paid), kpi (%) }
export function beregn(inn) {
  const aarslonn = inn.per === 'mnd' ? inn.lonn * 12 : inn.lonn;
  let okning;
  if (inn.type === 'kr') okning = inn.verdi;
  else if (inn.type === 'time') okning = inn.verdi * TIMER_PER_AAR;
  else okning = aarslonn * inn.verdi / 100;
  const ny = aarslonn + okning;
  const prosent = aarslonn > 0 ? okning / aarslonn * 100 : 0;
  const okningMnd = okning / 12;
  const mndEtter = Math.max(0, inn.utbet - inn.virk); // months between virkningsdato and the first payout
  const etterbetaling = okningMnd * mndEtter;
  const iAar = aarslonn + okningMnd * (12 - inn.virk); // pay earned this calendar year
  const real = ((1 + prosent / 100) / (1 + inn.kpi / 100) - 1) * 100;
  return { aarslonn, okning, ny, prosent, okningMnd, nyMnd: ny / 12, gammelMnd: aarslonn / 12, mndEtter, etterbetaling, iAar, real, realKr: ny / (1 + inn.kpi / 100) - aarslonn };
}
