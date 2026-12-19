// Costs of importing a used car (personbil, avgiftsgruppe a) to Norway: merverdiavgift to Tolletaten, engangsavgift and
// vrakpantavgift to Skatteetaten. Used by data/pages/bilimport-kalkulator.js (page text) and, with `export` stripped,
// inlined into the page's calculator script (components/ToolPage.jsx). Sources, checked 2026-12-19:
// - Stortingsvedtak om engangsavgift for 2026 (FOR-2025-12-18-2755) §§ 2, 3 a, 5 and for 2027 (FOR-2026-12-14-2946) §§ 2, 3, 9
// - bruksfradrag: forskrift om engangsavgift § 3-3 (2026) = særavgiftsforskriften § 22-1-10 (2027), same table
// - CO2 rules: forskrift om engangsavgift § 3-1 / særavgiftsforskriften: NEDC x 1,24; unknown CO2 = egenvekt / 10
// - mva: toll.no "Bilimport": 25 % of tollverdi (price + freight + insurance to the border); electric cars only on the
//   part above the limit in merverdiavgiftsloven § 6-8 (300 000 kr in 2026; 150 000 kr from 1.1.2027, Prop. 1 LS
//   (2026–2027), approved by ESA)
// New year: add the year's rates to SATSER (and check the bruksfradrag table).

export const SATSER = {
  2026: { vekt: 12.71, fossilVekt: 260, co2: [[100, 800], [150, 1600], [225, 3200], [Infinity, 5000]], vrakpant: 2400, elGrense: 300000 },
  2027: { vekt: 13.05, fossilVekt: 267, co2: [[100, 822], [150, 1643], [225, 3286], [Infinity, 5135]], vrakpant: 2400, elGrense: 150000 },
};
export const MVA = 0.25;
export const NEDC_FAKTOR = 1.24;
export const WLTP_FRA = '2018-09-01'; // unknown test cycle: WLTP if first registered abroad on or after this date

// [age over N months, percent]; 20 years or older = 100 %
export const BRUKSFRADRAG = [
  [1, 2], [2, 4], [3, 6], [4, 8], [5, 10], [6, 12], [7, 14], [8, 15], [9, 16], [10, 17], [11, 18],
  [12, 19], [14, 20], [16, 21], [18, 22], [20, 23], [22, 24], [24, 26], [30, 30], [36, 33], [42, 37], [48, 40],
  [54, 44], [60, 50], [66, 54], [72, 58], [78, 62], [84, 66], [90, 70], [96, 74], [102, 78], [108, 82],
  [120, 90], [132, 91], [144, 92], [156, 93], [168, 94], [180, 95], [192, 96], [216, 98],
];

export function satserFor(aar) {
  const aarene = Object.keys(SATSER).map(Number);
  const brukt = Math.min(Math.max(aar, Math.min(...aarene)), Math.max(...aarene));
  return { aar: brukt, ...SATSER[brukt] };
}

const dato = (iso) => { const [y, m, d] = String(iso).split('-').map(Number); return { y, m, d }; };
const gyldig = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''));
const tall = (x) => (x.y * 12 + x.m) * 31 + x.d;
// date + n months, the day clamped to the month's last day
function pluss(x, n) {
  const mnd = x.y * 12 + (x.m - 1) + n, y = Math.floor(mnd / 12), m = mnd % 12 + 1;
  const siste = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { y, m, d: Math.min(x.d, siste) };
}

/** Bruksfradrag in percent for a car first registered `forste` (abroad) and registered in Norway `reg` (ISO dates). */
export function bruksfradrag(forste, reg) {
  if (!gyldig(forste) || !gyldig(reg)) return 0;
  const a = dato(forste), b = dato(reg);
  if (tall(b) <= tall(a)) return 0;
  if (b.y - a.y >= 20) return 100; // 20 years on 1 January of the year 20 years after first registration
  let pst = 0;
  for (const [mnd, p] of BRUKSFRADRAG) if (tall(b) > tall(pluss(a, mnd))) pst = p;
  return pst;
}

/** Age as "x år og y måneder" (whole months). */
export function alder(forste, reg) {
  if (!gyldig(forste) || !gyldig(reg)) return null;
  const a = dato(forste), b = dato(reg);
  let mnd = (b.y - a.y) * 12 + (b.m - a.m) - (b.d < a.d ? 1 : 0);
  return Math.max(0, mnd);
}

/** CO2 part, progressive: the first 100 g/km at the first rate, the next 50 at the second, and so on. */
export function co2Avgift(co2, trinn) {
  let rest = Math.max(0, co2), fra = 0, sum = 0;
  for (const [til, sats] of trinn) {
    const g = Math.min(rest, til - fra);
    if (g <= 0) break;
    sum += g * sats; rest -= g; fra = til;
  }
  return sum;
}

/** CO2 value used: metode 'wltp' | 'nedc' | 'vetikke' (test cycle unknown) | 'ukjent' (no CO2 value). */
export function co2Brukt({ co2, metode, egenvekt, forste }) {
  if (metode === 'ukjent') return { verdi: egenvekt / 10, regel: 'egenvekt / 10' };
  let m = metode;
  if (m === 'vetikke') m = gyldig(forste) && forste < WLTP_FRA ? 'nedc' : 'wltp';
  return m === 'nedc' ? { verdi: co2 * NEDC_FAKTOR, regel: 'NEDC x 1,24' } : { verdi: co2, regel: 'WLTP' };
}

/**
 * pris: purchase price in NOK; frakt: freight + insurance to the Norwegian border (NOK); drivstoff: 'fossil' | 'el';
 * egenvekt kg; co2 g/km; metode see co2Brukt; forste / reg: ISO dates; andre: other costs (NOK), not taxed here.
 */
export function beregn({ pris = 0, frakt = 0, drivstoff = 'fossil', egenvekt = 0, co2 = 0, metode = 'wltp', forste, reg, andre = 0 }) {
  const s = satserFor(gyldig(reg) ? dato(reg).y : new Date().getFullYear());
  const el = drivstoff === 'el';
  const tollverdi = Math.max(0, pris) + Math.max(0, frakt);
  const mvaGrunnlag = el ? Math.max(0, tollverdi - s.elGrense) : tollverdi;
  const mva = mvaGrunnlag * MVA;
  const vekt = Math.max(0, egenvekt - 500) * s.vekt;
  const fossilVekt = el ? 0 : Math.max(0, egenvekt - 1200) * s.fossilVekt;
  const c = el ? { verdi: 0, regel: '' } : co2Brukt({ co2, metode, egenvekt, forste });
  const co2Del = el ? 0 : co2Avgift(c.verdi, s.co2);
  const brutto = vekt + fossilVekt + co2Del;
  const fradragPst = bruksfradrag(forste, reg);
  const fradrag = brutto * fradragPst / 100;
  const engangsavgift = Math.round(brutto - fradrag);
  const avgifter = Math.round(mva) + engangsavgift + s.vrakpant;
  return {
    aar: s.aar, satser: s, el, tollverdi, mvaGrunnlag, mva: Math.round(mva), vekt, fossilVekt, co2: c.verdi, co2Regel: c.regel,
    co2Del, brutto, fradragPst, fradrag, engangsavgift, vrakpant: s.vrakpant, avgifter, andre: Math.max(0, andre),
    total: Math.round(tollverdi + avgifter + Math.max(0, andre)), alderMnd: alder(forste, reg),
  };
}
