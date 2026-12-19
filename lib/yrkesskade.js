// Standardised compensation for occupational injury (/yrkesskade-erstatning-kalkulator/): used by the page text
// (data/pages/yrkesskade-erstatning-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// Source: forskrift om standardisert erstatning etter lov om yrkesskadeforsikring (FOR-1990-12-21-1027) and the
// amendment FOR-2026-11-27-2507 (in force 1.7.2027, for settlements not fully concluded by then). Lovdata, checked
// 2026-12-19. G from nav.no (grunnbeløpet), checked 2026-12-19.

/** Folketrygdens grunnbeløp from 1 May each year (nav.no). */
export const G_HISTORIKK = { 2020: 101351, 2021: 106399, 2022: 111477, 2023: 118620, 2024: 124028, 2025: 130160, 2026: 136549 };
export const G = G_HISTORIKK[2026];

/** § 3-2 note: the income basis is measured against G on 1 January of the income year (= G from 1 May the year before). */
export function gJanuar(aar) { return G_HISTORIKK[aar - 1] ?? null; }

export const SATSER = {
  na: {
    navn: 'Gjeldende satser',
    // § 3-2: [inntekt til og med x G, grunnerstatning i G]
    inntekt: [[7, 22], [8, 24], [9, 26], [10, 28], [Infinity, 30]],
    // § 4-1: [medisinsk invaliditet fra %, grunnerstatning i G]; gruppe 9 = betydelig større enn 100 %
    men: [[15, 0.75], [25, 1], [35, 1.5], [45, 2], [55, 2.5], [65, 3], [75, 3.75], [85, 4.5]],
    menOver100: 5.5,
    // § 2-2: [alder under, ganger årlige utgifter]
    utgifter: [[35, 21], [50, 19], [60, 16], [70, 14], [Infinity, 8]],
    ektefelle: { utenBarn: 15, medBarn: 15 },
    barn: [6.5, 6, 6, 5.5, 5, 5, 4.5, 4, 4, 3.5, 3.5, 3, 2.5, 2.5, 2, 2, 1.5, 1.5, 1, 1],
  },
  ny: {
    navn: 'Nye satser fra 1. juli 2027',
    inntekt: [[7, 28], [8, 31], [9, 33], [10, 35.5], [Infinity, 38.5]],
    men: [[15, 1.3], [25, 1.8], [35, 2.7], [45, 3.6], [55, 4.5], [65, 5.4], [75, 6.7], [85, 8.0]],
    menOver100: 9.8,
    utgifter: [[35, 41], [50, 32], [60, 23], [70, 18], [Infinity, 9]],
    ektefelle: { utenBarn: 16.5, medBarn: 21.5 },
    barn: [8.2, 7.5, 7.5, 6.7, 6.1, 6.1, 5.3, 4.7, 4.7, 4.0, 4.0, 3.4, 2.8, 2.8, 2.2, 2.2, 1.5, 1.5, 1, 1],
  },
};

/** § 3-3: per cent of grunnerstatningen at 100 % ervervsmessig uførhet, by age at settlement. */
export function alderInntekt(alder) {
  const a = Math.floor(alder);
  if (a >= 45 && a <= 46) return 100;
  if (a > 46) return Math.max(10, 100 - 5 * (a - 46));
  if (a >= 35) return 100 + 3.5 * (45 - a);
  return 100 + 2.5 * (35 - a) + 35;
}

/** § 4-2: per cent of grunnerstatningen for ménerstatning, by age when the injury was established. */
export function alderMen(alder) {
  const a = Math.floor(alder);
  if (a >= 45 && a <= 46) return 100;
  if (a > 46) return Math.max(50, 100 - 2 * (a - 46));
  return 100 + 2 * (45 - a);
}

/** § 3-2: grunnerstatning in G for an income basis measured in G. */
export function inntektFaktor(satser, inntektG) {
  return satser.inntekt.find(([tom]) => inntektG <= tom + 1e-9)[1];
}

/** § 4-1: grunnerstatning in G and group number (1–9) for medisinsk invaliditet; 0 G under 15 %. */
export function menFaktor(satser, invaliditet, over100 = false) {
  if (over100) return { g: satser.menOver100, gruppe: 9 };
  let r = { g: 0, gruppe: 0 };
  satser.men.forEach(([fra, g], i) => { if (invaliditet >= fra) r = { g, gruppe: i + 1 }; });
  return r;
}

/** § 2-2: multiplier for average future yearly expenses, by age at settlement. */
export function utgiftFaktor(satser, alder) {
  return satser.utgifter.find(([under]) => alder < under)[1];
}

/**
 * inntekt: pensjonsgivende inntekt (kr) in inntektsaar; ufore: ervervsmessig uføregrad (%); invaliditet: medisinsk
 * invaliditet (%); alder: age at settlement; alderSkade: age when the injury was established; utgifter: future yearly
 * expenses (kr); g: G at settlement.
 */
export function beregn({ satser = 'na', g = G, inntekt = 0, inntektsaar = 2025, ufore = 0, invaliditet = 0, over100 = false, alder = 45, alderSkade = null, utgifter = 0 } = {}) {
  const s = SATSER[satser] || SATSER.na;
  const gJan = gJanuar(inntektsaar) || g;
  const inntektG = inntekt / gJan;
  const grunnG = inntektFaktor(s, inntektG);
  const aI = alderInntekt(alder);
  const uf = Math.min(100, Math.max(0, ufore));
  const inntektTap = uf > 0 && inntekt > 0 ? grunnG * g * (aI / 100) * (uf / 100) : 0;
  const m = menFaktor(s, invaliditet, over100);
  const aM = alderMen(alderSkade ?? alder);
  const men = m.g * g * (aM / 100);
  const uF = utgiftFaktor(s, alder);
  const utg = Math.max(0, utgifter) * uF;
  return {
    satser: s.navn, g, gJan, inntektG, grunnG, alderInntekt: aI, ufore: uf, inntektTap,
    menG: m.g, menGruppe: m.gruppe, alderMen: aM, men,
    utgiftFaktor: uF, utgifter: utg,
    sum: inntektTap + men + utg,
  };
}
