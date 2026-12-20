// Daily protein need. Used by data/pages/protein-kalkulator.js (page text) and, with `export` stripped, inlined into the
// page's calculator script (components/ToolPage.jsx). Sources, checked 2026-12-20:
// - Nordic Nutrition Recommendations 2023 (NNR2023, Nordic Council of Ministers), Box 8, Table 11 and the protein
//   chapter: adults RI 0,83 g/kg/d, 10–20 E%; older adults (>70 y) 1,2–1,5 g/kg; children RI by age; pregnancy RI
//   + 1/9/28 g/d by trimester; lactation RI + 13 g/d (0–6 months) / + 19 g/d (over 6 months)
// - Olympiatoppen, Faktaark 8 "Fakta om protein og idrett": mosjonist 0,8–1,0; utholdenhet 1,2–1,6; styrke-/kraftidretter
//   1,2–1,8; unge utøvere i vekst 2,0 g/kg/d

export const RI_VOKSEN = 0.83;
export const ELDRE = { fra: 71, min: 1.2, max: 1.5 }; // NNR2023: older adults (>70 years)
export const E_PST = [10, 20];

export const AKTIVITET = {
  vanlig: { navn: 'Lite eller ingen trening', min: RI_VOKSEN, max: null, kilde: 'NNR2023' },
  mosjon: { navn: 'Mosjonist', min: 0.8, max: 1.0, kilde: 'Olympiatoppen' },
  utholdenhet: { navn: 'Utholdenhetstrening', min: 1.2, max: 1.6, kilde: 'Olympiatoppen' },
  styrke: { navn: 'Styrketrening', min: 1.2, max: 1.8, kilde: 'Olympiatoppen' },
};
export const UNG_UTOVER = 2.0; // Olympiatoppen: young athletes still growing

// NNR2023 Table 11, RI g/kg/d: [from age, girls, boys]
export const RI_BARN = [[1, 1.05, 1.05], [4, 0.86, 0.86], [7, 0.91, 0.91], [11, 0.88, 0.9], [15, 0.84, 0.87]];

export const TILLEGG = {
  nei: { navn: 'Nei', g: 0 },
  t1: { navn: 'Gravid, 1. trimester', g: 1 },
  t2: { navn: 'Gravid, 2. trimester', g: 9 },
  t3: { navn: 'Gravid, 3. trimester', g: 28 },
  a1: { navn: 'Ammer, 0–6 måneder', g: 13 },
  a2: { navn: 'Ammer, over 6 måneder', g: 19 },
};

export function riBarn(alder, kjonn) {
  let ri = null;
  for (const [fra, jente, gutt] of RI_BARN) if (alder >= fra) ri = kjonn === 'mann' ? gutt : jente;
  return ri;
}

/** g/kg range for a person: { min, max (null = "at least"), grunnlag, kilde }. */
export function gPerKg({ alder = 30, kjonn = 'kvinne', aktivitet = 'vanlig' }) {
  const a = AKTIVITET[aktivitet] || AKTIVITET.vanlig;
  const trener = aktivitet === 'utholdenhet' || aktivitet === 'styrke';
  if (alder < 18) {
    if (trener && alder >= 11) return { min: UNG_UTOVER, max: UNG_UTOVER, grunnlag: 'Unge utøvere i vekst', kilde: 'Olympiatoppen' };
    return { min: riBarn(alder, kjonn), max: null, grunnlag: `Anbefalt inntak for barn og unge (${alder} år)`, kilde: 'NNR2023' };
  }
  if (alder >= ELDRE.fra && !trener) return { min: ELDRE.min, max: ELDRE.max, grunnlag: 'Eldre over 70 år', kilde: 'NNR2023' };
  return { min: a.min, max: a.max, grunnlag: a.navn, kilde: a.kilde };
}

/**
 * vekt kg, alder år, kjonn 'kvinne' | 'mann', aktivitet (AKTIVITET), tilstand (TILLEGG), maltider (meals per day),
 * kcal: optional daily energy intake, for the 10–20 E% range.
 */
export function beregn({ vekt = 0, alder = 30, kjonn = 'kvinne', aktivitet = 'vanlig', tilstand = 'nei', maltider = 4, kcal = 0 }) {
  const v = Math.max(0, Number(vekt) || 0);
  const r = gPerKg({ alder, kjonn, aktivitet });
  const tillegg = kjonn === 'kvinne' ? (TILLEGG[tilstand] || TILLEGG.nei).g : 0;
  const min = v * r.min + tillegg;
  const max = r.max === null ? null : v * r.max + tillegg;
  const n = Math.max(1, Math.round(Number(maltider) || 1));
  const e = kcal > 0 ? { min: kcal * E_PST[0] / 100 / 4, max: kcal * E_PST[1] / 100 / 4, andel: [min * 4 / kcal * 100, (max ?? min) * 4 / kcal * 100] } : null;
  return { ...r, gkgMin: r.min, gkgMax: r.max, tillegg, min, max, perMaltid: [min / n, (max ?? min) / n], maltider: n, e };
}
