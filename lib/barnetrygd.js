// Child benefit (barnetrygd). Used by data/pages/barnetrygd-kalkulator.js (page text) and, with `export` stripped,
// inlined into the page's calculator script (components/ToolPage.jsx). Sources, checked 2026-12-20:
// - nav.no/barnetrygd: from 1.2.2026 ordinær barnetrygd 2 012 kr per child per month (0–18), Finnmark- og
//   Svalbardtillegg 512 kr per child; paid from the month after birth to the month before the child turns 18;
//   shared (delt fast bosted) barnetrygd is split equally, the Finnmark/Svalbard supplement too; history table.
// - nav.no/utvidet-barnetrygd: 2 572 kr per month (1 286 kr when shared), only one per parent whatever the number of
//   children; småbarnstillegg 712 kr per month for single parents with a child 0–3 years and full overgangsstønad.
// - Stortinget, Innst. 2 S (2026–2027): the government proposes barnetrygd of 2 012 kr per month in 2027.
// Barnetrygd is tax-free.

export const SATS = {
  fra: '2026-02-01',
  ordinar: 2012,
  finnmark: 512,
  utvidet: 2572,
  smabarn: 712,
};

// Ordinary barnetrygd per month, from nav.no: [from, to, under 6, over 6]
export const HISTORIKK = [
  ['1. februar 2026', null, 2012, 2012],
  ['1. oktober 2025', '31. januar 2026', 1968, 1968],
  ['1. mai 2025', '30. september 2025', 1968, 1968],
  ['1. september 2024', '30. april 2025', 1766, 1766],
  ['1. januar 2024', '31. august 2024', 1766, 1510],
  ['1. juli 2023', '31. desember 2023', 1766, 1310],
  ['1. mars 2023', '30. juni 2023', 1723, 1083],
  ['1. januar 2022', '28. februar 2023', 1676, 1054],
  ['1. september 2021', '31. desember 2021', 1654, 1054],
  ['1. september 2020', '31. august 2021', 1354, 1054],
  ['1. mars 2019', '31. august 2020', 1054, 1054],
];

const mnd = (aar, m) => aar * 12 + m; // m: 0–11

// Months of barnetrygd left for a child born in (aar, m), counted from the month `naa` (inclusive): payment runs from
// the month after birth to the month before the 18th birthday.
export function maanederIgjen(fodtAar, fodtMnd, naa) {
  const forste = mnd(fodtAar, fodtMnd) + 1;
  const siste = mnd(fodtAar + 18, fodtMnd) - 1;
  const fra = Math.max(forste, naa);
  return Math.max(0, siste - fra + 1);
}

// Age in whole years in month `naa`
export function alderAar(fodtAar, fodtMnd, naa) {
  return Math.floor((naa - mnd(fodtAar, fodtMnd)) / 12);
}

// inn: { barn: [{ aar, mnd, delt }], naa (months since year 0), finnmark, alene, smabarnOk (full overgangsstønad) }
export function beregn(inn) {
  const naa = inn.naa;
  const barn = (inn.barn || []).map((b) => {
    const igjen = maanederIgjen(b.aar, b.mnd, naa);
    const aktiv = mnd(b.aar, b.mnd) < naa && igjen > 0; // gets barnetrygd this month
    const andel = b.delt ? 0.5 : 1;
    const perMnd = aktiv ? (SATS.ordinar + (inn.finnmark ? SATS.finnmark : 0)) * andel : 0;
    return { ...b, igjen, aktiv, alder: alderAar(b.aar, b.mnd, naa), perMnd, totalt: igjen * (SATS.ordinar + (inn.finnmark ? SATS.finnmark : 0)) * andel };
  });
  const aktive = barn.filter((b) => b.aktiv);
  const ordinar = aktive.reduce((s, b) => s + SATS.ordinar * (b.delt ? 0.5 : 1), 0);
  const finnmark = inn.finnmark ? aktive.reduce((s, b) => s + SATS.finnmark * (b.delt ? 0.5 : 1), 0) : 0;
  // One utvidet barnetrygd per parent; halved when all the children live with you on shared residence
  const utvidetDelt = aktive.length > 0 && aktive.every((b) => b.delt);
  const utvidet = inn.alene && aktive.length ? (utvidetDelt ? SATS.utvidet / 2 : SATS.utvidet) : 0;
  const smaabarn = aktive.some((b) => b.alder < 3);
  const smabarnstillegg = inn.alene && inn.smabarnOk && smaabarn ? SATS.smabarn : 0;
  const perMnd = ordinar + finnmark + utvidet + smabarnstillegg;
  return {
    barn, antallAktive: aktive.length, ordinar, finnmark, utvidet, utvidetDelt, smabarnstillegg, smaabarn, perMnd, perAar: perMnd * 12,
    totaltOrdinar: barn.reduce((s, b) => s + b.totalt, 0),
  };
}
