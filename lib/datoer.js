// Date maths for /hvilken-uke-er-det/ and /helligdager/. Pure functions on local calendar dates (no time zones):
// the page text uses them at build time and the calculators in the browser, so text and calculator always agree.
// Week numbers follow ISO 8601, as in Norway: weeks start on Monday, week 1 is the week with the year's first Thursday.

/** A calendar date as a Date at noon (avoids daylight-saving edge cases). */
export function dato(y, m, d) { return new Date(y, m - 1, d, 12); }
export function leggTil(date, dager) { const d = new Date(date); d.setDate(d.getDate() + dager); return d; }
/** Days from a to b (whole days). */
export function dagerMellom(a, b) { return Math.round((dato(b.getFullYear(), b.getMonth() + 1, b.getDate()) - dato(a.getFullYear(), a.getMonth() + 1, a.getDate())) / 864e5); }
/** Monday = 1 … Sunday = 7 */
export function ukedagNr(date) { return ((date.getDay() + 6) % 7) + 1; }

/** ISO week: { uke, aar } (the week's year can differ from the date's year around New Year). */
export function isoUke(date) {
  const torsdag = leggTil(date, 4 - ukedagNr(date));
  const aar = torsdag.getFullYear();
  return { uke: 1 + Math.floor(dagerMellom(dato(aar, 1, 1), torsdag) / 7), aar };
}

/** Monday of ISO week `uke` in year `aar`. */
export function ukeStart(aar, uke) {
  const jan4 = dato(aar, 1, 4);
  return leggTil(jan4, (uke - 1) * 7 - (ukedagNr(jan4) - 1));
}

/** 52 or 53 */
export function ukerIAar(aar) { return isoUke(dato(aar, 12, 28)).uke; }

/** Easter Sunday (Gregorian calendar, the Meeus/Jones/Butcher algorithm). */
export function paaskedag(aar) {
  const a = aar % 19, b = Math.floor(aar / 100), c = aar % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mnd = Math.floor((h + l - 7 * m + 114) / 31), dag = ((h + l - 7 * m + 114) % 31) + 1;
  return dato(aar, mnd, dag);
}

/** Norway's public holidays (helligdagsloven § 2 and the law on 1 and 17 May), in date order. Sundays are not listed. */
export function helligdager(aar) {
  const p = paaskedag(aar);
  return [
    { navn: '1. nyttårsdag', dato: dato(aar, 1, 1) },
    { navn: 'Skjærtorsdag', dato: leggTil(p, -3) },
    { navn: 'Langfredag', dato: leggTil(p, -2) },
    { navn: '1. påskedag', dato: p },
    { navn: '2. påskedag', dato: leggTil(p, 1) },
    { navn: 'Offentlig høytidsdag (1. mai)', dato: dato(aar, 5, 1) },
    { navn: 'Grunnlovsdag (17. mai)', dato: dato(aar, 5, 17) },
    { navn: 'Kristi himmelfartsdag', dato: leggTil(p, 39) },
    { navn: '1. pinsedag', dato: leggTil(p, 49) },
    { navn: '2. pinsedag', dato: leggTil(p, 50) },
    { navn: '1. juledag', dato: dato(aar, 12, 25) },
    { navn: '2. juledag', dato: dato(aar, 12, 26) },
  ].sort((x, y) => x.dato - y.dato);
}

/** Holidays that fall on Monday–Friday (days off for most people who work weekdays). */
export function helligdagerPaaHverdager(aar) { return helligdager(aar).filter((h) => ukedagNr(h.dato) <= 5); }

/** Number of different weekdays (Monday–Friday) that are holidays. Two holidays can share a date (17 May and 2. pinsedag in 2027). */
export function friHverdager(aar) { return new Set(helligdagerPaaHverdager(aar).map((h) => +h.dato)).size; }

/** "Inneklemte dager": a weekday between a holiday and a weekend (or between two holidays). */
export function inneklemteDager(aar) {
  const fri = new Set(helligdager(aar).map((h) => dagerMellom(dato(aar, 1, 1), h.dato)));
  const erFri = (d) => ukedagNr(d) >= 6 || fri.has(dagerMellom(dato(aar, 1, 1), d));
  const ut = [];
  for (let d = dato(aar, 1, 1); d.getFullYear() === aar; d = leggTil(d, 1)) {
    if (!erFri(d) && erFri(leggTil(d, -1)) && erFri(leggTil(d, 1))) ut.push(d);
  }
  return ut;
}

/** Weekdays (Monday–Friday) that are not public holidays: working days in a normal work week. */
export function arbeidsdager(aar) {
  let n = 0;
  for (let d = dato(aar, 1, 1); d.getFullYear() === aar; d = leggTil(d, 1)) if (ukedagNr(d) <= 5) n++;
  return n - friHverdager(aar);
}

const UKEDAG = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag'];
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
export function ukedag(date) { return UKEDAG[ukedagNr(date) - 1]; }
/** "5. april" / "5. april 2026" */
export function datoTekst(date, medAar = false) { return `${date.getDate()}. ${MND[date.getMonth()]}${medAar ? ` ${date.getFullYear()}` : ''}`; }
/** "05.04.2026" */
export function datoKort(date) { return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`; }
