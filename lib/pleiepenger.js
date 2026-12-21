// Pleiepenger for /pleiepenger-kalkulator/ (new page, owner's request 2026-12-21): used by the page text
// (data/pages/pleiepenger-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// Sources (checked 2026-12-21):
//  - folketrygdloven (Lovdata): § 9-15 pleiepenger follow the sykepenger rules from the trygd, 100 % also for
//    selvstendig næringsdrivende, up to 6 G; § 8-10 grunnlag at most 6 G, per day 1/260 of the yearly grunnlag;
//    § 8-11 paid for weekdays only; § 9-3 grunnlag at least 50 % of G, not from age 70; § 9-11 graded down to
//    20 %; § 9-13 livets sluttfase: up to 60 days per patient; § 9-17 feriepenger to arbeidstakere: 10,2 % of
//    the first 12 weeks in an opptjeningsår.
//  - nav.no/pleiepenger-barn, nav.no/pleiepenger-sluttfase: the same, with 6 G = 819 294 kr.
//  - nav.no/grunnbelopet: G = 136 549 kr from 1 May 2026.
// New G each 1 May: G and G_FRA.

export const G = 136549;
export const G_FRA = '1. mai 2026';
export const TAK = 6 * G; // 819 294
export const MINSTE = G / 2; // 68 274,50 (Nav writes 68 275)
export const DAGER_AAR = 260;
export const MIN_GRAD = 20;
export const SLUTTFASE_DAGER = 60;
export const FERIE_SATS = 10.2;
export const FERIE_UKER = 12;

const helt = (v) => Math.round(v);

/**
 * inntekt: yearly income (kr), grad: % pleiepenger (20–100), dager: weekdays in the period (optional),
 * sluttfase: livets sluttfase (max 60 days), arbeidstaker: gets feriepenger.
 */
export function beregn({ inntekt, grad = 100, dager = 0, sluttfase = false, arbeidstaker = true }) {
  const grunnlag = Math.min(inntekt, TAK);
  const underMinste = inntekt < MINSTE;
  const forLavGrad = grad < MIN_GRAD;
  const ok = !underMinste && !forLavGrad && grad <= 100;
  const dagsats = ok ? helt(grunnlag / DAGER_AAR * grad / 100) : 0;
  const maks = sluttfase ? SLUTTFASE_DAGER : Infinity;
  const brukteDager = Math.min(dager, maks);
  const periode = dagsats * brukteDager;
  const feriepenger = arbeidstaker ? helt(dagsats * Math.min(brukteDager, FERIE_UKER * 5) * FERIE_SATS / 100) : 0;
  return {
    grunnlag, overTak: inntekt > TAK, underMinste, forLavGrad, ok,
    dagsats, perUke: dagsats * 5, perMnd: helt(dagsats * DAGER_AAR / 12), perAar: dagsats * DAGER_AAR,
    dager: brukteDager, kuttet: dager > maks, periode, feriepenger,
  };
}

/** Weekdays (Mon–Fri) from date a to date b, both included. Dates as 'YYYY-MM-DD'. */
export function hverdager(a, b) {
  const d0 = new Date(a + 'T12:00:00Z'), d1 = new Date(b + 'T12:00:00Z');
  if (!(d1 >= d0)) return 0;
  let n = 0;
  for (let d = new Date(d0); d <= d1; d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(); if (w !== 0 && w !== 6) n++; }
  return n;
}
