// Arbeidsgiveravgift for https://norskalkulator.com/arbeidsgiveravgift-kalkulator/ (owner's request 2026-12-21).
// Pure functions; the page's calculator script is built from this file (components/ToolPage.jsx). The municipality
// list (data/aga-soner.json) is passed in by the page code as NK_DATA.
// Sources, read 2026-12-21:
//   Skatteetaten, satser arbeidsgiveravgift 2026: sone I 14,1 %, Ia 14,1 % (10,6 % up to the fribeløp of 850 000 kr per
//   foretak), II 10,6 %, III 6,4 %, IV 5,1 %, IVa 7,9 %, V 0 %; landbruk og fiske: Ia 10,6 %, IVa 5,1 %.
//   Skatteetaten, avgiftsgrunnlaget: lønn incl. feriepenger, and tilskudd til tjenestepensjonsordninger.
//   Ferieloven § 10: 10,2 %, +2,3 prosentpoeng over 60 år (the extra part only up to 6 G); G = 136 549 kr from 1.5.2026 (Nav).
// NEW YEAR: rates and fribeløp from Skatteetaten, a new data/aga-soner.json from their xlsx, G after 1 May.

export const AAR = 2026;
export const FRIBELOP = 850000;
export const G = 136549;
export const SONER = [
  { id: '1', navn: 'Sone I', sats: 14.1, landbruk: 14.1 },
  { id: '1a', navn: 'Sone Ia', sats: 14.1, landbruk: 10.6, redusert: 10.6 }, // 10,6 % until the saving reaches the fribeløp
  { id: '2', navn: 'Sone II', sats: 10.6, landbruk: 10.6 },
  { id: '3', navn: 'Sone III', sats: 6.4, landbruk: 6.4 },
  { id: '4', navn: 'Sone IV', sats: 5.1, landbruk: 5.1 },
  { id: '4a', navn: 'Sone IVa', sats: 7.9, landbruk: 5.1 },
  { id: '5', navn: 'Sone V', sats: 0, landbruk: 0 },
];
export const FERIE = { vanlig: 10.2, femUker: 12, over60: 2.3 };

export const sone = (id) => SONER.find((s) => s.id === String(id)) || SONER[0];

/** Arbeidsgiveravgift on `grunnlag` (kr) in zone `id`. `brukt` = fribeløp already used this year (zone Ia only). */
export function avgift(grunnlag, id, { landbruk = false, brukt = 0 } = {}) {
  const s = sone(id);
  if (!(grunnlag > 0)) return { avgift: 0, sats: landbruk ? s.landbruk : s.sats, fribelop: 0 };
  if (s.redusert && !landbruk) {
    const igjen = Math.max(FRIBELOP - brukt, 0);
    const spart = Math.min(grunnlag * (s.sats - s.redusert) / 100, igjen); // saving compared with the full rate
    const a = grunnlag * s.sats / 100 - spart;
    return { avgift: a, sats: (a / grunnlag) * 100, fribelop: spart };
  }
  const sats = landbruk ? s.landbruk : s.sats;
  return { avgift: grunnlag * sats / 100, sats, fribelop: 0 };
}

/**
 * Employer cost for a yearly wage.
 * Inputs: lonn (kr per year, without feriepenger), ferie ('vanlig' | 'femUker' | 'ingen'), over60 (bool),
 * pensjon (% of wage), sone id, landbruk, brukt (fribeløp used, zone Ia).
 */
export function beregn({ lonn, ferie = 'vanlig', over60 = false, pensjon = 2, sone: id = '1', landbruk = false, brukt = 0 }) {
  const ferieSats = ferie === 'ingen' ? 0 : FERIE[ferie] || FERIE.vanlig;
  let feriepenger = lonn * ferieSats / 100;
  if (over60 && ferie !== 'ingen') feriepenger += Math.min(lonn, 6 * G) * FERIE.over60 / 100;
  const pensjonKr = lonn * (pensjon > 0 ? pensjon : 0) / 100;
  const grunnlag = lonn + feriepenger + pensjonKr;
  const a = avgift(grunnlag, id, { landbruk, brukt });
  const total = grunnlag + a.avgift;
  return { lonn, feriepenger, pensjon: pensjonKr, grunnlag, avgift: a.avgift, sats: a.sats, fribelop: a.fribelop, total, paaslag: lonn > 0 ? (total / lonn - 1) * 100 : 0, perMnd: a.avgift / 12, totalMnd: total / 12 };
}
