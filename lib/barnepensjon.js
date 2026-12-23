// Barnepensjon for /barnepensjon-kalkulator/ (new page, owner's request 2026-12-23): used by the page text
// (data/pages/barnepensjon-kalkulator.js) and, with `export` stripped, by the calculator in the browser.
// Rules for deaths handled under the rules from 1.1.2024 (checked 2026-12-23):
//  - folketrygdloven §§ 18-4/18-5 (Lovdata): until 20; one parent dead 1 G a year per child, both dead (or the only
//    legal parent) 2,25 G per child; reduced in proportion when trygdetid is under 40 years.
//  - § 18-7: falls away to the extent the child gets uføretrygd.
//  - nav.no/barnepensjon: paid to and including the month the child turns 20; G amounts from 1.5.2026.
//  - nav.no/skattetrekk: fixed 17 % forskuddstrekk. The final tax can differ.
//  - nav.no/grunnbelopet: G = 136 549 kr from 1 May 2026. New G each 1 May.

export const G = 136549;
export const ALDER_GRENSE = 20;
export const TRYGDETID_FULL = 40;
export const TREKK = 0.17;
export const FAKTOR = { en: 1, begge: 2.25 };

/**
 * foreldre: 'en' | 'begge'. trygdetid: years (longest of the dead parents). barn: number of children.
 * fodtAar/fodtMnd and aar/mnd (today's month, 1–12) give the months left; ufore: uføretrygd per month.
 */
export function beregn({ foreldre = 'en', trygdetid = TRYGDETID_FULL, barn = 1, ufore = 0, fodtAar, fodtMnd, aar, mnd }) {
  const andel = Math.max(0, Math.min(TRYGDETID_FULL, trygdetid)) / TRYGDETID_FULL;
  const aarBelop = FAKTOR[foreldre] * G * andel;
  const perBarn = Math.max(0, Math.round(aarBelop / 12) - Math.max(0, ufore || 0));
  const trekk = Math.round(perBarn * TREKK);
  let alder = null;
  let igjen = null;
  let slutt = null;
  if (fodtAar && fodtMnd && aar && mnd) {
    const mndGammel = (aar - fodtAar) * 12 + (mnd - fodtMnd);
    alder = Math.floor(mndGammel / 12);
    slutt = { aar: fodtAar + ALDER_GRENSE, mnd: fodtMnd };
    igjen = Math.max(0, (slutt.aar - aar) * 12 + (slutt.mnd - mnd)); // months after this one
  }
  return { andel, aarBelop: Math.round(aarBelop), perBarn, trekk, netto: perBarn - trekk, alle: perBarn * barn, alder, igjen, slutt, sum: igjen === null ? null : perBarn * igjen };
}
