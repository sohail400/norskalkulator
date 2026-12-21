// Kontantstøtte for /kontantstotte-kalkulator/ (new page, owner's request 2026-12-21): used by the page text
// (data/pages/kontantstotte-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// Sources (checked 2026-12-21):
//  - nav.no/kontantstotte: 7 500 kr per month per child (satser from 1 August 2018); 80/60/40/20 % with agreed
//    barnehage time ≤8, 9–16, 17–24, 25–32 hours a week, nothing from 33 hours; from the month the child turns
//    13 months to the month it turns 19 months, at most 7 months; delt fast bosted: may be split 50/50;
//    up to 3 months back from the month you apply; «Det blir ikke trukket skatt».
//  - kontantstøtteloven §§ 7–8 (Lovdata): the same percentages; paid from the calendar month after the right
//    begins up to the calendar month before it ends (so full-time barnehage from August → last month July).
// New rate: FULL (fixed by the Storting).

export const FULL = 7500;
export const SATS_FRA = '1. august 2018';
export const TRINN = [ // agreed hours per week in barnehage → share of full kontantstøtte
  { id: 'ingen', navn: 'Ingen barnehageplass', maks: 0, andel: 100 },
  { id: '8', navn: 'Til og med 8 timer', maks: 8, andel: 80 },
  { id: '16', navn: '9–16 timer', maks: 16, andel: 60 },
  { id: '24', navn: '17–24 timer', maks: 24, andel: 40 },
  { id: '32', navn: '25–32 timer', maks: 32, andel: 20 },
  { id: '33', navn: '33 timer eller mer', maks: Infinity, andel: 0 },
];
export const FRA_MND = 13; // month of age the support starts
export const TIL_MND = 19; // last month of age
export const MAKS_MND = TIL_MND - FRA_MND + 1; // 7

export const trinn = (id) => TRINN.find((t) => t.id === id) || TRINN[0];

/** Per month for one child. */
export function perMnd(timerId, delt = false) {
  return Math.round(FULL * trinn(timerId).andel / 100 / (delt ? 2 : 1));
}

/**
 * fodt / start: month numbers (year × 12 + month 0–11). start = first month of a full-time barnehage place (optional).
 * Returns the months with kontantstøtte and the total.
 */
export function beregn({ fodt, timer = 'ingen', delt = false, start = null }) {
  const forste = fodt + FRA_MND;
  let siste = fodt + TIL_MND;
  if (start != null && start - 1 < siste) siste = start - 1;
  const belop = perMnd(timer, delt);
  const maaneder = [];
  if (belop > 0) for (let m = forste; m <= siste; m++) maaneder.push(m);
  return { andel: trinn(timer).andel, perMnd: belop, forste, siste: maaneder.length ? siste : null, maaneder, antall: maaneder.length, total: belop * maaneder.length };
}
