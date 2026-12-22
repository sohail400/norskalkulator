// SFO-pris for /sfo-pris-kalkulator/ (new page, owner's request 2026-12-22): used by the page text
// (data/pages/sfo-pris-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// There is no national max price: each municipality sets its own, so the visitor enters the prices.
// National rules (checked 2026-12-22):
//  - opplæringslova § 4-5 (Lovdata, from 1.8.2026): 12 hours free SFO a week for 1.–3. trinn; SFO for 1.–4. trinn
//    and for pupils with special needs 1.–7. trinn (free on 5.–7., forskrift § 2-3).
//  - opplæringsforskrifta § 2-2/2-4: food may be charged; 1.–4. trinn: at most 6 % of household income per pupil.
//  - udir.no veileder om moderasjonsordninger i SFO: the 6 % reduction first, then the free hours are deducted.
// The value of the free hours = price without them minus the municipality's price for 1.–3. trinn.

export const ANDEL_INNTEKT = 0.06;
export const GRATIS_TIMER = 12;
export const EKSEMPEL = { full: 3500, pris13: 1800 }; // example prices only, not any municipality's

/**
 * full: monthly price for the place without free hours; pris13: the same place on 1.–3. trinn.
 * barn: each { trinn: '13' | '4' }. inntekt: household's yearly income (< 0 = unknown). mnd: months paid a year.
 * soesken: the municipality's sibling discount in percent, given to all but the most expensive child.
 */
export function beregn({ full, pris13, barn, inntekt, mnd = 11, soesken = 0, kost = 0 }) {
  const tak = inntekt >= 0 ? (inntekt * ANDEL_INNTEKT) / mnd : Infinity;
  const gratis = Math.max(0, full - pris13);
  const rader = barn.map((b, i) => {
    const redusert = Math.min(full, tak);
    const pris = b.trinn === '4' ? redusert : Math.max(0, redusert - gratis);
    return { nr: i + 1, trinn: b.trinn, redusert: tak < full, pris, rabatt: 0 };
  });
  const dyrest = rader.reduce((m, r) => (r.pris > m.pris ? r : m), rader[0]);
  const pst = Math.max(0, Math.min(100, soesken || 0));
  rader.forEach((r) => { if (r !== dyrest && pst) { r.rabatt = pst; r.pris *= 1 - pst / 100; } });
  const oppholdMnd = rader.reduce((s, r) => s + Math.round(r.pris), 0);
  const kostMnd = Math.max(0, kost || 0) * barn.length;
  return { tak, gratis, redusert: tak < full, rader, oppholdMnd, kostMnd, mnd: oppholdMnd + kostMnd, aar: (oppholdMnd + kostMnd) * mnd };
}
