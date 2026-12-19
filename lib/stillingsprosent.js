// Stillingsprosent for /stillingsprosent-kalkulator/. Inlined into the page script by components/ToolPage.jsx.
// Sources, checked 2026-12-19:
// - Arbeidsmiljøloven § 10-4: alminnelig arbeidstid høyst 40 t/uke, 38 t (skift/turnus, ledd 4), 36 t (helkontinuerlig, ledd 5).
// - SFS 2213 (KS, 1.1.2026–31.12.2027), vedlegg 1: årsrammer for undervisning i 60/45-minutters enheter.
// - Opplæringslova § 14-1: minst 38 skoleveker.
// NEW AGREEMENT: update ARSRAMMER (and the year in the page text) when SFS 2213 changes.

export const FULLTID = [
  { id: '37.5', t: 37.5, navn: '37,5 timer (vanlig full stilling)' },
  { id: '40', t: 40, navn: '40 timer (lovens maksimum)' },
  { id: '38', t: 38, navn: '38 timer (skift og turnus)' },
  { id: '36', t: 36, navn: '36 timer (helkontinuerlig skift)' },
];

export const UKER = 38; // skoleveker (opplæringslova § 14-1)

export const ARSRAMMER = [
  { id: 'barn', kort: 'Barnetrinnet', gruppe: 'Grunnskole', navn: 'Barnetrinnet, alle fag', t60: 741, t45: 988 },
  { id: 'us-norsk', kort: 'Ungdomstrinnet, norsk', gruppe: 'Grunnskole', navn: 'Ungdomstrinnet: norsk (og samisk/tegnspråk førstespråk, fordypning)', t60: 606, t45: 808 },
  { id: 'us-engelsk', kort: 'Ungdomstrinnet, engelsk/mat og helse', gruppe: 'Grunnskole', navn: 'Ungdomstrinnet: engelsk, engelsk fordypning, mat og helse', t60: 635, t45: 847 },
  { id: 'us-ovrige', kort: 'Ungdomstrinnet, øvrige fag', gruppe: 'Grunnskole', navn: 'Ungdomstrinnet: øvrige fag og valgfag', t60: 664, t45: 885 },
  { id: 'us-kh', kort: 'Ungdomstrinnet, K&H/kroppsøving', gruppe: 'Grunnskole', navn: 'Ungdomstrinnet: kunst og håndverk, kroppsøving', t60: 711, t45: 948 },
  { id: 'vgs-642', kort: 'Vgs, årsramme 642', gruppe: 'Videregående', navn: 'Felles programfag Vg1: restaurant og mat, bygg, håndverk/design, frisør, naturbruk', t60: 642, t45: 856 },
  { id: 'vgs-635', kort: 'Vgs, årsramme 635', gruppe: 'Videregående', navn: 'Kroppsøving, felles programfag Vg2–Vg3 på flere yrkesfag (bl.a. TIP, bygg)', t60: 635, t45: 847 },
  { id: 'vgs-607', kort: 'Vgs, årsramme 607,5', gruppe: 'Videregående', navn: 'Felles programfag helse og oppvekst, elektro Vg1, naturbruk Vg3', t60: 607.5, t45: 810 },
  { id: 'vgs-583', kort: 'Vgs, årsramme 583,5', gruppe: 'Videregående', navn: 'Felles programfag elektro Vg2–Vg3, salg/service/reiseliv Vg1, IM Vg1, MDD Vg1', t60: 583.5, t45: 778 },
  { id: 'vgs-569', kort: 'Vgs, årsramme 569', gruppe: 'Videregående', navn: 'Religion og etikk Vg3', t60: 569, t45: 759 },
  { id: 'vgs-554', kort: 'Vgs, årsramme 554', gruppe: 'Videregående', navn: 'Samfunnsfag, naturfag, historie, geografi, fremmedspråk Vg1', t60: 554, t45: 739 },
  { id: 'vgs-525', kort: 'Vgs, årsramme 525', gruppe: 'Videregående', navn: 'Norsk yrkesfag Vg1–Vg2, engelsk og matematikk Vg1, mange valgfrie programfag', t60: 525, t45: 700 },
  { id: 'vgs-496', kort: 'Vgs, årsramme 496', gruppe: 'Videregående', navn: 'Norsk Vg1 studieforberedende, matematikk og realfag Vg2–Vg3, fremmedspråk Vg2–Vg3', t60: 496, t45: 661 },
  { id: 'vgs-466', kort: 'Vgs, årsramme 466,5', gruppe: 'Videregående', navn: 'Norsk Vg2–Vg3 studieforberedende, norsk påbygg, samisk Vg2–Vg3', t60: 466.5, t45: 622 },
];

const pos = (v) => Math.max(0, Number(v) || 0);

/** Vanlig stilling. kjent: 'timer' (timer per uke er gitt) eller 'prosent'. arslonn = årslønn ved 100 % (valgfri). */
export function beregn({ kjent = 'timer', timer = 0, prosent = 0, fulltid = 37.5, arslonn = 0 } = {}) {
  const ft = pos(fulltid) || 37.5;
  const t = kjent === 'timer' ? pos(timer) : (pos(prosent) / 100) * ft;
  const p = kjent === 'timer' ? (t / ft) * 100 : pos(prosent);
  const l = pos(arslonn);
  return {
    fulltid: ft, timer: t, prosent: p,
    perDag: t / 5, perMnd: (t * 52) / 12, perAar: t * 52,
    arslonn: l > 0 ? (l * p) / 100 : null,
    mndLonn: l > 0 ? (l * p) / 100 / 12 : null,
  };
}

/** Lærer. rader: [{ id, timer }], enhet: 'uke45' (undervisningstimer à 45 min per uke) eller 'aar60' (årsrammetimer à 60 min per år). */
export function beregnLaerer({ rader = [], enhet = 'uke45', uker = UKER } = {}) {
  const u = pos(uker) || UKER;
  const linjer = rader
    .map((r) => ({ r, a: ARSRAMMER.find((x) => x.id === r.id) }))
    .filter((x) => x.a && pos(x.r.timer) > 0)
    .map(({ r, a }) => {
      const timer = pos(r.timer);
      const andel = enhet === 'aar60' ? timer / a.t60 : (timer * u) / a.t45;
      return { id: a.id, navn: a.navn, kort: a.kort, timer, t60: a.t60, t45: a.t45, fullUke: a.t45 / u, prosent: andel * 100 };
    });
  return { linjer, uker: u, enhet, prosent: linjer.reduce((s, l) => s + l.prosent, 0) };
}
