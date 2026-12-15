// Tabelltrekk 2026 and 2027: tax withholding for one table, one pay period and one gross amount. Pure functions, no page code.
// A line-by-line port of Skatteetaten's open withholding routine (github.com/Skatteetaten/trekktabell):
//   2026 = package trekkrutine2026 (commit 581eae9), 2027 = package trekkrutine2027 (commit f61c496, rates after the budget agreement 2 Dec 2026).
// The page's calculator script is built from this file (components/ToolPage.jsx), so there is only one copy of the maths.
// Tested: tests/tabelltrekk.mjs compares every table, period and step with Skatteetaten's own Java code and published tables.
// NEW TAX YEAR: add the year to YEARS (rates from Konstanter.java) and, if Skatteetaten changed the method, to beregn().

const p = (d) => d / 100; // same as Konstanter.prosent() in the 2027 routine: keeps the floating-point results identical

export const YEARS = {
  2026: {
    personfradrag: 114540, personfradragFinnmark: 159540,
    trinn: [[226100, 1.7], [318300, 4], [725050, 13.7], [980100, 16.8], [1467200, 17.8]],
    kommune: 13.75, felles: 8.25, fellesFinnmark: 4.75,
    trygdeFri: 99650, trygdeOpptrapping: 25, trygdeLav: 5.1, trygdeavgift: 7.6,
    minstefradrag: 40.48, minstefradragMaks: 84216, minstefradragSjo: 46, minstefradragSjoMaks: 95700,
    standardfradrag: 10, standardfradragMaks: 40000, sjomannsfradrag: 30, sjomannsfradragMaks: 86300,
  },
  2027: {
    personfradrag: 121155, personfradragFinnmark: 166155,
    trinn: [[235150, 1.7], [331050, 4], [754050, 13.7], [1019300, 16.9], [1525900, 17.9]],
    alminnelig: 22, alminneligTiltakssone: 18.5,
    trygdeFri: 99650, trygdeOpptrapping: 25, trygdeLav: 5.1, trygdeavgift: 7.5,
    minstefradrag: 40.48, minstefradragMaks: 87604, minstefradragSjo: 46, minstefradragSjoMaks: 99550,
    standardfradrag: 10, standardfradragMaks: 40000, sjomannsfradrag: 30, sjomannsfradragMaks: 88600,
  },
};

/** 2026 rates in the shape the page text uses. */
export const RATES = { year: 2026, ...YEARS[2026] };

/** Pay periods: [key, label, rounding step of the base, highest base in the official tables, gross periods per year (for yearly figures) or 0]. */
export const PERIODER = [
  ['1_MAANED', '1 måned', 100, 200000, 12],
  ['14_DAGER', '14 dager', 50, 100000, 26],
  ['1_UKE', '1 uke', 20, 50000, 52],
  ['4_DAGER', '4 dager', 20, 40000, 0],
  ['3_DAGER', '3 dager', 20, 30000, 0],
  ['2_DAGER', '2 dager', 20, 20000, 0],
  ['1_DAG', '1 dag', 20, 10000, 0],
];
const periode = (k) => PERIODER.find((x) => x[0] === k) || PERIODER[0];

// 2026 routine, enum Periode: inntektsPeriode, trekkPeriode, the same two for tables with standardfradrag
const P2026 = {
  '1_MAANED': [12.12, 10.5, 12, 10.5],
  '14_DAGER': [26.26, 23, 26, 23],
  '1_UKE': [52.52, 46, 52, 46],
  '4_DAGER': [60.60, (60 * 46) / 52, 91, (91 * 10.5) / 12],
  '3_DAGER': [80.80, (80 * 46) / 52, 122, (122 * 10.5) / 12],
  '2_DAGER': [121.20, (120 * 46) / 52, 183, (183 * 10.5) / 12],
  '1_DAG': [242.40, (240 * 46) / 52, 365, (365 * 10.5) / 12],
};
// 2027 routine, TrekkperiodeBeregner (rounded to 3 decimals, as listed in its Readme): [tilAarsloennFaktor, antallPerioder]
const P2027 = {
  vanlig: { '1_MAANED': [12.144, 10.5], '14_DAGER': [26.312, 22.75], '1_UKE': [52.624, 45.5], '4_DAGER': [65.78, 56.875], '3_DAGER': [87.707, 75.833], '2_DAGER': [131.56, 113.75], '1_DAG': [263.12, 227.5] },
  tolv: { '1_MAANED': [12, 12], '14_DAGER': [26, 26], '1_UKE': [52, 52], '4_DAGER': [65, 65], '3_DAGER': [86.667, 86.667], '2_DAGER': [130, 130], '1_DAG': [260, 260] },
  fri: { '1_MAANED': [12, 10.5], '14_DAGER': [26, 22.75], '1_UKE': [52, 45.5], '4_DAGER': [65, 56.875], '3_DAGER': [86.667, 75.833], '2_DAGER': [130, 113.75], '1_DAG': [260, 227.5] },
};

// Special tables (enum Tabellnummer): type, trygdeavgift (hoy/lav/ingen), trekk in 12 months
const SPESIAL = {
  7300: ['standard', 'hoy', false], 7350: ['standard', 'hoy', true], 7500: ['standard', 'ingen', true], 7550: ['standard', 'ingen', false], 7700: ['standard', 'lav', true],
  6300: ['finnmark', 'hoy', false], 6350: ['finnmark', 'hoy', true], 6500: ['finnmark', 'ingen', true], 6550: ['finnmark', 'ingen', false], 6700: ['finnmark', 'lav', true],
  100: ['sjo', 'ingen', true], 101: ['sjo', 'hoy', true],
  7150: ['spesial', 'hoy', true], 7160: ['spesial', 'ingen', true], 7170: ['spesial', 'ingen', false],
};

/** What a table number means. 8000-serien: fradrag, 9000-serien: tillegg (negative fradrag). Old 7100-tables: estimated as table 8000. */
export function tabell(nr) {
  nr = Number(nr);
  if (SPESIAL[nr]) { const [type, trygd, tolv] = SPESIAL[nr]; return { type, fradrag: 0, trygd, tolv, maneder: tolv ? 12 : 10.5 }; }
  if (nr >= 9010 && nr <= 9400) return { type: 'vanlig', fradrag: -(nr - 9000) * 1000, trygd: 'hoy', tolv: false, maneder: 10.5 };
  if (nr >= 8000 && nr <= 8400) return { type: 'vanlig', fradrag: (nr - 8000) * 1000, trygd: 'hoy', tolv: false, maneder: 10.5 };
  return { type: 'vanlig', fradrag: 0, trygd: 'hoy', tolv: false, maneder: 10.5, utgatt: true };
}

/** Every table the routine knows, with a short Norwegian label, grouped for the calculator's list. */
export const TABELLER = [
  ...Array.from({ length: 41 }, (_, i) => [8000 + i * 10, 'Fradragstabell', `${((i * 10000)).toLocaleString('nb-NO')} kr fradrag`]),
  ...Array.from({ length: 40 }, (_, i) => [9010 + i * 10, 'Tilleggstabell', `${(((i + 1) * 10000)).toLocaleString('nb-NO')} kr tillegg`]),
  [7150, 'Spesialtabell', 'trygdeavgift, trekk i 12 mnd'], [7160, 'Spesialtabell', 'uten trygdeavgift, 12 mnd'], [7170, 'Spesialtabell', 'uten trygdeavgift, 10,5 mnd'],
  [7300, 'Petroleum', 'trygdeavgift, 10,5 mnd'], [7350, 'Petroleum', 'trygdeavgift, 12 mnd'], [7500, 'Petroleum', 'uten trygdeavgift, 12 mnd'], [7550, 'Petroleum', 'uten trygdeavgift, 10,5 mnd'], [7700, 'Petroleum', 'lav trygdeavgift, 12 mnd'],
  [6300, 'Petroleum Finnmark', 'trygdeavgift, 10,5 mnd'], [6350, 'Petroleum Finnmark', 'trygdeavgift, 12 mnd'], [6500, 'Petroleum Finnmark', 'uten trygdeavgift, 12 mnd'], [6550, 'Petroleum Finnmark', 'uten trygdeavgift, 10,5 mnd'], [6700, 'Petroleum Finnmark', 'lav trygdeavgift, 12 mnd'],
  [100, 'Sjømann', 'uten trygdeavgift'], [101, 'Sjømann', 'med trygdeavgift'],
  ...Array.from({ length: 20 }, (_, i) => [7100 + i, 'Utgått (2020–2024)', 'regnes som 8000']),
];

function trinnskattFor(inntekt, trinn, deler) {
  // the routine sums the finished steps and the current one, then rounds once
  let sum = 0;
  for (let i = 0; i < trinn.length; i++) {
    const [fra, sats] = trinn[i];
    if (inntekt < fra) break;
    const til = trinn[i + 1] ? trinn[i + 1][0] : Infinity;
    sum += deler ? ((Math.min(inntekt, til) - fra) * sats) / 100 : (Math.min(inntekt, til) - fra) * p(sats); // 2026: (x * 1.7) / 100, 2027: x * 0.017, as in each routine
    if (inntekt < til) break;
  }
  return Math.round(sum);
}

/** Trinnskatt for a yearly income (2026 rates unless another year is given). */
export function trinnskatt(inntekt, aar = 2026) { return trinnskattFor(inntekt, YEARS[aar].trinn, aar === 2026); }

/** Trygdeavgift on wages for a yearly income (2026 rates unless another year is given). */
export function trygdeavgift(inntekt, aar = 2026) {
  const r = YEARS[aar];
  if (inntekt < r.trygdeFri) return 0;
  if (aar === 2026) {
    const grense = Math.round((r.trygdeFri * r.trygdeOpptrapping) / (r.trygdeOpptrapping - r.trygdeavgift));
    return inntekt > grense ? Math.round(inntekt * r.trygdeavgift / 100) : Math.round((inntekt - r.trygdeFri) * r.trygdeOpptrapping / 100);
  }
  return Math.round(Math.min(inntekt * p(r.trygdeavgift), Math.max(inntekt - r.trygdeFri, 0) * p(r.trygdeOpptrapping)));
}

/**
 * Withholding for table `nr` on the gross amount `grunnlag` paid for one pay period.
 * Options: aar (2026 or 2027), periode (a key of PERIODER, default 1_MAANED).
 * Returns every step, so the page text can show the same numbers as the calculator.
 */
export function beregn(nr, grunnlag, { aar = 2026, periode: pk = '1_MAANED' } = {}) {
  const t = tabell(nr);
  const r = YEARS[aar] || YEARS[2026];
  const [, , avrunding] = periode(pk);
  const brutto = Math.max(0, Math.floor(grunnlag));
  const avrundet = Math.floor(brutto / avrunding) * avrunding + avrunding / 2; // middle of the table's step
  const standard = t.type === 'standard' || t.type === 'sjo' || t.type === 'finnmark';
  const sjo = t.type === 'sjo';
  const finnmark = t.type === 'finnmark';
  const personfradrag = finnmark ? r.personfradragFinnmark : r.personfradrag;

  let arsinntekt, maneder, minstefradrag, standardfradrag, sjofradrag, alminnelig, skattAlminnelig, trinn, trygd;
  if (aar === 2026) {
    const f = P2026[periode(pk)[0]];
    const tabellVanlig = t.type === 'vanlig';
    arsinntekt = Math.round(avrundet * (tabellVanlig ? f[0] : f[2]));
    maneder = tabellVanlig ? f[1] : t.tolv ? f[2] : f[3];
    minstefradrag = Math.min(Math.round((arsinntekt * (sjo ? r.minstefradragSjo : r.minstefradrag)) / 100), sjo ? r.minstefradragSjoMaks : r.minstefradragMaks, arsinntekt);
    standardfradrag = standard ? Math.min(Math.round((arsinntekt * r.standardfradrag) / 100), r.standardfradragMaks) : 0;
    sjofradrag = sjo ? Math.min(Math.round((arsinntekt * r.sjomannsfradrag) / 100), r.sjomannsfradragMaks) : 0;
    alminnelig = arsinntekt - minstefradrag - t.fradrag - standardfradrag - sjofradrag - personfradrag;
    skattAlminnelig = (alminnelig > 0 ? Math.round(alminnelig * r.kommune / 100) : 0)
      + (alminnelig < 0 ? 0 : Math.round(alminnelig * (finnmark ? r.fellesFinnmark : r.felles) / 100));
    trinn = trinnskattFor(arsinntekt, r.trinn, true);
    trygd = arsinntekt < r.trygdeFri || t.trygd === 'ingen' ? 0 : (() => {
      const sats = t.trygd === 'lav' ? r.trygdeLav : r.trygdeavgift;
      const grense = Math.round((r.trygdeFri * r.trygdeOpptrapping) / (r.trygdeOpptrapping - sats));
      return arsinntekt > grense ? Math.round(arsinntekt * sats / 100) : Math.round((arsinntekt - r.trygdeFri) * r.trygdeOpptrapping / 100);
    })();
  } else {
    const f = P2027[t.type === 'vanlig' ? 'vanlig' : t.tolv ? 'tolv' : 'fri'][periode(pk)[0]];
    arsinntekt = Math.round(avrundet * f[0]);
    maneder = f[1];
    minstefradrag = Math.min(Math.round(arsinntekt * p(sjo ? r.minstefradragSjo : r.minstefradrag)), sjo ? r.minstefradragSjoMaks : r.minstefradragMaks);
    standardfradrag = standard ? Math.min(Math.round(arsinntekt * p(r.standardfradrag)), r.standardfradragMaks) : 0;
    sjofradrag = sjo ? Math.min(Math.round(arsinntekt * p(r.sjomannsfradrag)), r.sjomannsfradragMaks) : 0;
    alminnelig = Math.max(arsinntekt - (minstefradrag + t.fradrag + standardfradrag + sjofradrag + personfradrag), 0);
    skattAlminnelig = Math.round(alminnelig * p(finnmark ? r.alminneligTiltakssone : r.alminnelig));
    trinn = trinnskattFor(arsinntekt, r.trinn, false);
    const sats = t.trygd === 'hoy' ? p(r.trygdeavgift) : t.trygd === 'lav' ? p(r.trygdeLav) : 0;
    trygd = arsinntekt < r.trygdeFri ? 0 : Math.round(Math.min(arsinntekt * sats, Math.max(arsinntekt - r.trygdeFri, 0) * p(r.trygdeOpptrapping)));
  }
  const arsskatt = skattAlminnelig + trinn + trygd;
  const trekk = Math.min(brutto, sjo ? Math.floor(arsskatt / maneder) : Math.round(arsskatt / maneder));
  return {
    brutto, grunnlag: avrundet, arsinntekt, minstefradrag, fradrag: t.fradrag, alminnelig: Math.max(0, alminnelig),
    skattAlminnelig, trinnskatt: trinn, trygdeavgift: trygd, arsskatt, maneder, trekk, netto: brutto - trekk,
  };
}
