// Spreading-area maths for /spredeareal-kalkulator/: used by the page text (data/pages/spredeareal-kalkulator.js) and,
// with `export` stripped, by the calculator in the browser (components/ToolPage.jsx), so text and calculator agree.
// Source: forskrift om lagring og bruk av gjødsel mv. (gjødselbrukforskriften), FOR-2025-01-29-115, as amended
// 15.5.2026 and 6.10.2026 (Lovdata, checked 2026-12-19): § 20 fosforgrenser, overgangsbestemmelse nr. 4 (3,5 kg P/daa
// til utgangen av 2027), § 20 sjette ledd (innmarksbeite 2 kg P/daa) and vedlegg 1 (normtall kg P per dyr og år).

/** Vedlegg 1: kg fosfor per individ/årsdyr (fjørfe: per individ, g P omregnet til kg). */
export const DYR = [
  { id: 'melkeku', navn: 'Melkeku', p: 15, gruppe: 'storfe' },
  { id: 'ammeku', navn: 'Ammeku', p: 8, gruppe: 'storfe' },
  { id: 'ungdyr', navn: 'Ungdyr storfe', p: 5, gruppe: 'storfe' },
  { id: 'sau', navn: 'Sau', p: 2, gruppe: 'smafe' },
  { id: 'geit', navn: 'Geit', p: 2, gruppe: 'smafe' },
  { id: 'hestOver3', navn: 'Hest over 3 år', p: 7.5, gruppe: 'hest' },
  { id: 'hestUnder3', navn: 'Hest under 3 år', p: 5, gruppe: 'hest' },
  { id: 'avlsgris', navn: 'Avlsgris (inkl. smågris til 30 kg)', p: 8.1, gruppe: 'gris' },
  { id: 'satellitt', navn: 'Avlsgris, satellitt i purkering', p: 14.3, gruppe: 'gris' },
  { id: 'nav', navn: 'Avlsgris, nav i purkering', p: 2.4, gruppe: 'gris' },
  { id: 'unggris', navn: 'Unggris til avl (30 kg til bedekning)', p: 0.53, gruppe: 'gris' },
  { id: 'slaktegris', navn: 'Slaktegris (per gris, 30 kg til slakt)', p: 0.37, gruppe: 'gris' },
  { id: 'verpehons', navn: 'Verpehøne', p: 0.12, gruppe: 'fjorfe' },
  { id: 'avlsfjorfe', navn: 'Avlsdyr av høns, ender, kalkun og gjess', p: 0.25, gruppe: 'fjorfe' },
  { id: 'livkylling', navn: 'Livkylling', p: 0.014, gruppe: 'fjorfe' },
  { id: 'kyllingRask', navn: 'Slaktekylling, rasktvoksende', p: 0.0086, gruppe: 'fjorfe' },
  { id: 'kyllingSakte', navn: 'Slaktekylling, saktevoksende', p: 0.0116, gruppe: 'fjorfe' },
  { id: 'andGass', navn: 'And og gås for slakt', p: 0.025, gruppe: 'fjorfe' },
  { id: 'kalkun', navn: 'Kalkun for slakt', p: 0.106, gruppe: 'fjorfe' },
  { id: 'andre', navn: 'Hjort, esel, lama og alpakka', p: 2, gruppe: 'andre' },
];

export const OMRADER = { andre: 'Alle fylker unntatt Rogaland, Troms og Finnmark', rogaland: 'Rogaland', tromsFinnmark: 'Troms og Finnmark' };

/** Periods with their limits in kg P per dekar and year on fulldyrket and overflatedyrket jord. */
export const PERIODER = [
  { id: '2026', navn: '2026–2027', grense: { andre: 3.5, rogaland: 3.5, tromsFinnmark: 3.5 } }, // overgangsbestemmelse nr. 4
  { id: '2028', navn: '2028–2029', grense: { andre: 2.8, rogaland: 3.1, tromsFinnmark: 2.5 } }, // § 20 tredje ledd
  { id: '2030', navn: '2030–2032', grense: { andre: 2.5, rogaland: 3.0, tromsFinnmark: 2.5 } },
  { id: '2033', navn: '2033 og senere', grense: { andre: 2.3, rogaland: 2.7, tromsFinnmark: 2.5 } },
];

export const BEITE = 2; // § 20 sjette ledd: kg P/daa/år på innmarksbeite godkjent for spredning
export const TERSKEL = 75; // § 20 siste ledd: gjelder den som produserer, mottar eller sprer mer enn 75 kg P i året

export function grense(periode, omrade) {
  const p = PERIODER.find((x) => x.id === periode) || PERIODER[0];
  return p.grense[omrade] ?? p.grense.andre;
}

/**
 * Vedlegg 1, melkeku: 15 kg P at middelavdrått 7–9,5 tonn. Above 9,5 tonn the amount is adjusted with (x : 7,7)^(2/3);
 * below 7 tonn it may be adjusted the same way. Returns kg P per cow.
 */
export function melkekuP(avdratt) {
  const x = Number(avdratt);
  if (!x || (x >= 7 && x <= 9.5)) return 15;
  return 15 * Math.pow(x / 7.7, 2 / 3);
}

/**
 * dyr: { [id]: antall }, avdratt: tonn per melkeku (0 = 7–9,5 tonn), annen/levert: kg P fra annen gjødsel og levert
 * bort, areal: daa fulldyrket + overflatedyrket, beite: daa godkjent innmarksbeite.
 */
export function beregn({ dyr = {}, avdratt = 0, annen = 0, levert = 0, areal = 0, beite = 0, periode = '2026', omrade = 'andre' } = {}) {
  const linjer = DYR.filter((d) => Number(dyr[d.id]) > 0).map((d) => {
    const perDyr = d.id === 'melkeku' ? melkekuP(avdratt) : d.p;
    return { id: d.id, navn: d.navn, antall: Number(dyr[d.id]), perDyr, kg: Number(dyr[d.id]) * perDyr };
  });
  const husdyr = linjer.reduce((s, l) => s + l.kg, 0);
  const fosfor = Math.max(0, husdyr + Math.max(0, annen) - Math.max(0, levert));
  const g = grense(periode, omrade);
  const beiteKap = Math.max(0, beite) * BEITE;
  const kapasitet = Math.max(0, areal) * g + beiteKap;
  const behov = fosfor / g; // daa fulldyrket uten innmarksbeite
  const paaBeite = Math.min(fosfor, beiteKap);
  const behovMedBeite = (fosfor - paaBeite) / g; // daa fulldyrket når beitet brukes fullt ut
  const mangler = Math.max(0, behovMedBeite - Math.max(0, areal));
  const perDaa = areal > 0 ? (fosfor - paaBeite) / areal : null;
  return {
    linjer, husdyr, fosfor, grense: g, beiteKap, kapasitet, behov, behovMedBeite, mangler,
    ledig: Math.max(0, areal - behovMedBeite), perDaa, ok: fosfor <= kapasitet + 1e-9,
    underTerskel: husdyr + Math.max(0, annen) <= TERSKEL,
    perioder: PERIODER.map((p) => ({ navn: p.navn, grense: p.grense[omrade] ?? p.grense.andre, behov: (fosfor - paaBeite) / (p.grense[omrade] ?? p.grense.andre) })),
  };
}
