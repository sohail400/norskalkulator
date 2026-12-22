// Pensjonsalder for /pensjonsalder-kalkulator/ (new page, owner's request 2026-12-22): used by the page text
// (data/pages/pensjonsalder-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// Sources (checked 2026-12-22):
//  - folketrygdloven § 20-2 (Lovdata): alderspensjon tidligst fra fylte 62 år; før 67 år må vilkårene i § 20-15
//    (høy nok opptjening) være oppfylt. § 22-12: en månedlig ytelse utbetales fra og med måneden etter den
//    måneden vilkårene er oppfylt.
//  - nav.no/alderspensjon: alderspensjon fra og med måneden etter at du fyller 67 år; fra 62 år med høy nok
//    opptjening; øvre grense 75 år for å øke pensjonsopptjeningen.
//  - nav.no/pensjonsalder (published 11.12.2026): Regjeringen's proposal (høring to 17.02.2027, bill planned spring
//    2027, from 2029): 1967-kullet +3 months (nedre grense 62 år og 3 måneder), each later kull ca. 1–2 months more.
//    Not adopted: shown as a proposal only, with numbers for 1967 alone.
//  - arbeidsmiljøloven § 15-13 a (Lovdata, in force 1.1.2026): arbeidsforholdet kan bringes til opphør ved 72 år.
// When the Storting adopts new limits: replace FORSLAG with the adopted table and update the page text.

export const NEDRE = 62; // tidligste uttak (with høy nok opptjening)
export const NORMAL = 67; // rett til alderspensjon for alle
export const STILLINGSVERN = 72; // arbeidsmiljøloven § 15-13 a
export const OPPTJENING_TIL = 75; // øvre grense for å øke pensjonsopptjeningen (Nav)
export const FORSLAG = { fra: 1967, maaneder: 3, horingsfrist: '17. februar 2027', ikraft: 2029 }; // proposal only

export const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];

const dagerI = (aar, mnd) => new Date(Date.UTC(aar, mnd + 1, 0)).getUTCDate();

/** The date someone born {d, m (0–11), y} reaches the given age (years + months); 29 February → 28 February. */
export function fyller(fodt, aar, mnd = 0) {
  const idx = fodt.y * 12 + fodt.m + aar * 12 + mnd;
  const y = Math.floor(idx / 12), m = idx % 12;
  return { d: Math.min(fodt.d, dagerI(y, m)), m, y };
}

/** First month with pension: the month after the month the age is reached (folketrygdloven § 22-12). */
export function uttak(fodt, aar, mnd = 0) {
  const f = fyller(fodt, aar, mnd);
  const idx = f.y * 12 + f.m + 1;
  return { d: 1, m: idx % 12, y: Math.floor(idx / 12) };
}

const tall = (x) => x.y * 10000 + x.m * 100 + x.d;

/** Whole years and months from a to b (b after a); null if b is not after a. */
export function mellom(a, b) {
  if (tall(b) <= tall(a)) return null;
  let mnd = (b.y - a.y) * 12 + (b.m - a.m);
  if (b.d < a.d) mnd -= 1;
  return { aar: Math.floor(mnd / 12), mnd: mnd % 12 };
}

export const dato = (x) => `${x.d}. ${MND[x.m]} ${x.y}`;
export const maaned = (x) => `${MND[x.m]} ${x.y}`;

/** All the dates for one birth date; idag = {d, m, y}. */
export function beregn(fodt, idag) {
  const r = {
    alder: mellom(fodt, idag) || { aar: 0, mnd: 0 },
    fyller62: fyller(fodt, NEDRE), uttak62: uttak(fodt, NEDRE),
    fyller67: fyller(fodt, NORMAL), uttak67: uttak(fodt, NORMAL),
    fyller72: fyller(fodt, STILLINGSVERN), fyller75: fyller(fodt, OPPTJENING_TIL),
  };
  r.til62 = mellom(idag, r.uttak62);
  r.til67 = mellom(idag, r.uttak67);
  r.forslag = fodt.y === FORSLAG.fra ? { uttakNedre: uttak(fodt, NEDRE, FORSLAG.maaneder), uttakNormert: uttak(fodt, NORMAL, FORSLAG.maaneder) } : null;
  r.forslagSenere = fodt.y > FORSLAG.fra;
  return r;
}
