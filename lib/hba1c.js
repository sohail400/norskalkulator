// HbA1c for /hba1c-kalkulator/ (new page, owner's request 2026-12-22): used by the page text
// (data/pages/hba1c-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// Sources (checked 2026-12-22):
//  - ngsp.org/ifccngsp.asp: master equation NGSP % = 0.09148 × IFCC (mmol/mol) + 2.152.
//  - ngsp.org/A1ceAG.asp: ADAG study, eAG (mg/dL) = 28.7 × HbA1c % − 46.7 (1 mmol/L glucose = 18.016 mg/dL);
//    NGSP's table covers HbA1c 5–12 %.
//  - Helsedirektoratet, nasjonal faglig retningslinje for diabetes: diabetes at HbA1c ≥48 mmol/mol (confirmed in a
//    new sample); high risk of type 2 at 42–47; treatment target for most about 53, about 48 or 53–64 for some.

export const DIABETES = 48; // mmol/mol
export const HOY_RISIKO = 42; // mmol/mol
export const MAAL = 53; // mmol/mol, treatment target for most people with type 2
export const A = 0.09148, B = 2.152;
export const EAG_MIN = 5, EAG_MAKS = 12; // HbA1c % covered by NGSP's eAG table
const MGDL = 18.016;

export const tilProsent = (mmol) => A * mmol + B;
export const tilMmol = (prosent) => (prosent - B) / A;
export const snittGlukose = (prosent) => (28.7 * prosent - 46.7) / MGDL; // mmol/L
export const fraGlukose = (mmolL) => (mmolL * MGDL + 46.7) / 28.7; // HbA1c %

/** Allowed input per mode. */
export const GRENSER = { mmol: [20, 195], prosent: [4, 20], glukose: [4, 25] };

/** Which of Helsedirektoratet's ranges a result in mmol/mol (whole number, as labs report it) falls in. */
export function omraade(mmol) {
  const m = Math.round(mmol);
  if (m >= DIABETES) return { id: 'diabetes', navn: `Diabetesområdet (${DIABETES} og mer)` };
  if (m >= HOY_RISIKO) return { id: 'risiko', navn: `Høy risiko (${HOY_RISIKO}–${DIABETES - 1})` };
  return { id: 'under', navn: `Under risikogrensen (under ${HOY_RISIKO})` };
}

/** type: 'mmol' | 'prosent' | 'glukose'. Returns null when the value is outside GRENSER. */
export function beregn(type, verdi) {
  const g = GRENSER[type];
  if (!g || !(verdi >= g[0] && verdi <= g[1])) return null;
  const prosent = type === 'mmol' ? tilProsent(verdi) : type === 'prosent' ? verdi : fraGlukose(verdi);
  const mmol = type === 'mmol' ? verdi : tilMmol(prosent);
  const glukose = type === 'glukose' ? verdi : snittGlukose(prosent);
  const p1 = Math.round(prosent * 10) / 10;
  return { mmol, prosent, glukose, omraade: omraade(mmol), usikker: p1 < EAG_MIN || p1 > EAG_MAKS };
}
