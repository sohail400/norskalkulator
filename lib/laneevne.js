// Låneevne (how much can I borrow) for https://norskalkulator.com/laneevne-kalkulator/ (owner's request 2026-12-21).
// Pure functions; the page's calculator script is built from this file (components/ToolPage.jsx).
// Rules: utlånsforskriften (FOR-2020-12-09-2648, last changed FOR-2024-12-04-2925 from 31.12.2024), Lovdata, read 2026-12-21:
//   § 5 betjeningsevne: renteøkning 3 prosentpoeng, minst 7 % rente; § 6 gjeld høyst 5 × årsinntekt; § 7 lån høyst 90 % av boligverdien.
// Living costs: SIFOs referansebudsjett for forbruksutgifter 2026 (OsloMet, SIFO-rapport 9-2026, Excel «Referansebudsjettet_2026_Norsk»).
// Tax: Skatteetaten 2026 (minstefradrag lønn 46 %, maks 95 700 kr; personfradrag 114 540 kr; 22 %; trygdeavgift 7,6 %; trinnskatt).
// NEW YEAR: update SIFO (new Excel), SKATT and, if changed, REGLER; then the texts in data/pages/laneevne-kalkulator.js.

export const REGLER = { stress: 3, minRente: 7, gjeldsgrad: 5, belaning: 90 };

export const SIFO = {
  aar: 2026,
  // One adult 25–50 years, kr per month: average of woman and man (mat 4 280/4 760, klær 1 090/1 119,80, pleie 1 020/820), lek og mediebruk 1 080, reise 20–66 år 1 019.
  voksen: { mat: 4520, klaer: 1104.9, pleie: 920, lek: 1080, reise: 1019 },
  // Children, one age per group: 3 år, 8 år, 15 år (15: average of girl and boy).
  barn: {
    b0: { navn: '0–5 år', alder: 3, mat: 2180, klaer: 900, pleie: 370, lek: 810, reise: 0 },
    b6: { navn: '6–12 år', alder: 8, mat: 3190, klaer: 1010, pleie: 270, lek: 1260, reise: 338 },
    b13: { navn: '13–17 år', alder: 15, mat: 4380, klaer: 1020, pleie: 570, lek: 1690, reise: 338 },
  },
  // Household costs by number of persons 1–7: andre dagligvarer, husholdningsartikler, møbler, mediebruk og fritid.
  hus: {
    dagligvarer: [400, 450, 630, 760, 940, 1050, 1120],
    husholdning: [590, 640, 725, 920, 995, 1075, 1145],
    mobler: [550, 680, 870, 990, 1210, 1430, 1630],
    medier: [2570, 2620, 2760, 2850, 2880, 2910, 2910],
  },
  bil: { bensin: [3375, 5104.77], el: [2245, 3085] }, // 1–4 persons, 5–7 persons
};

export const SKATT = {
  aar: 2026, minstefradrag: 0.46, minstefradragMaks: 95700, personfradrag: 114540, alminnelig: 0.22,
  trygdeavgift: 0.076, trygdeFri: 99650, trygdeOpptrapping: 0.25,
  trinn: [[226100, 0.017], [318300, 0.04], [725050, 0.137], [980100, 0.168], [1467200, 0.178]],
};

const sum = (o) => Object.keys(o).reduce((s, k) => (typeof o[k] === 'number' && k !== 'alder' ? s + o[k] : s), 0);

/** Income tax for one person with wage income `y` (kr per year). */
export function skatt(y) {
  if (!(y > 0)) return 0;
  const s = SKATT;
  const alm = Math.max(y - Math.min(y * s.minstefradrag, s.minstefradragMaks) - s.personfradrag, 0);
  const trygd = y <= s.trygdeFri ? 0 : Math.min(y * s.trygdeavgift, (y - s.trygdeFri) * s.trygdeOpptrapping);
  let trinn = 0;
  s.trinn.forEach(([fra, sats], i) => { const til = i + 1 < s.trinn.length ? s.trinn[i + 1][0] : Infinity; if (y > fra) trinn += (Math.min(y, til) - fra) * sats; });
  return alm * s.alminnelig + trygd + trinn;
}

/** SIFO living costs per month for `voksne` adults, children per group { b0, b6, b13 } and car 'ingen' | 'el' | 'bensin'. */
export function livsopphold(voksne, barn = {}, bil = 'ingen') {
  const n = voksne + (barn.b0 || 0) + (barn.b6 || 0) + (barn.b13 || 0);
  const i = Math.min(Math.max(n, 1), 7) - 1;
  const person = voksne * sum(SIFO.voksen) + ['b0', 'b6', 'b13'].reduce((s, k) => s + (barn[k] || 0) * sum(SIFO.barn[k]), 0);
  const hus = SIFO.hus.dagligvarer[i] + SIFO.hus.husholdning[i] + SIFO.hus.mobler[i] + SIFO.hus.medier[i];
  const bilKost = bil === 'ingen' ? 0 : SIFO.bil[bil][n <= 4 ? 0 : 1];
  return { person, hus, bil: bilKost, total: person + hus + bilKost, personer: n };
}

/** Monthly payment on an annuity loan. */
export function terminbelop(lan, rentePst, aar) {
  const r = rentePst / 100 / 12, n = aar * 12;
  if (!(lan > 0)) return 0;
  return r === 0 ? lan / n : (lan * r) / (1 - Math.pow(1 + r, -n));
}

/**
 * Inputs: inntekter [kr per year per applicant], egenkapital, annenGjeld (balance), annenGjeldMnd (monthly payment now),
 * boutgifter (kr per month), barn { b0, b6, b13 }, bil, rente (%), aar (years).
 */
export function beregn({ inntekter, egenkapital = 0, annenGjeld = 0, annenGjeldMnd = 0, boutgifter = 0, barn = {}, bil = 'ingen', rente = 5, aar = 30 }) {
  const inntekt = inntekter.reduce((s, y) => s + (y > 0 ? y : 0), 0);
  const skattAar = inntekter.reduce((s, y) => s + skatt(y), 0);
  const nettoMnd = (inntekt - skattAar) / 12;
  const liv = livsopphold(inntekter.length, barn, bil);
  const stressRente = Math.max(rente + REGLER.stress, REGLER.minRente);
  const stressAnnen = (annenGjeld * REGLER.stress) / 100 / 12; // § 5: the rate rise applies to all debt
  const rom = nettoMnd - liv.total - boutgifter - annenGjeldMnd - stressAnnen;
  const perKrone = terminbelop(1, stressRente, aar);
  const gjeld = Math.max(REGLER.gjeldsgrad * inntekt - annenGjeld, 0);
  const ek = Math.max(egenkapital, 0) * (REGLER.belaning / (100 - REGLER.belaning));
  const betjening = Math.max(rom, 0) / perKrone;
  const grenser = { gjeld, egenkapital: ek, betjening };
  const begrenses = Object.keys(grenser).reduce((a, k) => (grenser[k] < grenser[a] ? k : a), 'gjeld');
  const lan = Math.max(Math.floor(grenser[begrenses] / 1000) * 1000, 0);
  return {
    inntekt, skattAar, nettoMnd, liv, rom, stressRente, grenser, begrenses, lan,
    boligpris: lan + Math.max(egenkapital, 0),
    terminMnd: terminbelop(lan, rente, aar),
    terminStress: terminbelop(lan, stressRente, aar),
    belaning: lan + egenkapital > 0 ? (lan / (lan + Math.max(egenkapital, 0))) * 100 : 0,
  };
}
