// Used-car value model for /broom-bruktbilkalkulator/ (rewritten at the owner's request 2026-12-21): used by the page
// text (data/pages/broom-bruktbilkalkulator.js) and, with `export` stripped, by the calculator in the browser.
// It is a model, not market data: the page says so. Starting point is the car's own list price as new (the old
// calculator used one fixed price per fuel type). The age curves are the old calculator's; the km and condition
// factors are our stated assumptions. Average driving: SSB, Kjørelengder 2025 (11 350 km per personbil per year).

export const AAR = 2026;
export const SNITT_KM = 11350; // SSB, gjennomsnittlig kjørelengde for personbiler 2025
export const MIN_VERDI = 15000;

// Share of the list price left after n whole years (the old calculator's curves); linear between years.
export const KURVE = {
  vanlig: [1.00, 0.82, 0.72, 0.65, 0.59, 0.54, 0.50, 0.46, 0.43, 0.40, 0.37, 0.34, 0.31, 0.29, 0.27, 0.25],
  el: [1.00, 0.80, 0.68, 0.60, 0.53, 0.47, 0.42, 0.38, 0.34, 0.31, 0.28, 0.25, 0.23, 0.21, 0.19, 0.18],
};
export const DRIVSTOFF = [
  { id: 'el', navn: 'Elbil', kurve: 'el' },
  { id: 'bensin', navn: 'Bensin', kurve: 'vanlig' },
  { id: 'diesel', navn: 'Diesel', kurve: 'vanlig' },
  { id: 'ladbar', navn: 'Ladbar hybrid', kurve: 'vanlig' },
  { id: 'hybrid', navn: 'Hybrid', kurve: 'vanlig' },
];
export const STAND = [
  { id: 1, navn: 'Dårlig', faktor: 0.75, tekst: 'Skader, rust eller kjente feil' },
  { id: 2, navn: 'Under middels', faktor: 0.88, tekst: 'Synlig slitasje, noe må fikses' },
  { id: 3, navn: 'Normal', faktor: 1.00, tekst: 'Vanlig slitasje for alderen' },
  { id: 4, navn: 'God', faktor: 1.05, tekst: 'Pen, full servicehistorikk' },
  { id: 5, navn: 'Svært god', faktor: 1.10, tekst: 'Som ny, alt dokumentert' },
];
export const KM_PER_10K = 0.02; // 2 % per 10 000 km over or under the average for the age
export const KM_MIN = 0.70, KM_MAKS = 1.10;
export const FORHANDLER = 1.15; // a dealer's asking price: the old calculator's +15 %
export const SPENN = 0.10; // the range shown: ± 10 %

export const rund = (v) => Math.round(v / 1000) * 1000;

/** Age in years on `dato`: the car counts as registered 1 July of its model year; never below 0. */
export function alder(arsmodell, dato = new Date()) {
  const reg = new Date(arsmodell, 6, 1);
  return Math.max(0, (dato - reg) / (365.25 * 864e5));
}

/** Share of the list price left after `ar` years for the fuel type. */
export function andel(ar, drivstoff) {
  const k = KURVE[(DRIVSTOFF.find((d) => d.id === drivstoff) || DRIVSTOFF[1]).kurve];
  const i = Math.min(Math.floor(ar), k.length - 1);
  return i < k.length - 1 ? k[i] + (ar - i) * (k[i + 1] - k[i]) : k[i];
}

/** km factor: 2 % less per 10 000 km above the average for the age, 2 % more per 10 000 km below; 0,70–1,10. */
export function kmFaktor(km, ar) {
  const forventet = SNITT_KM * ar;
  return Math.min(KM_MAKS, Math.max(KM_MIN, 1 - ((km - forventet) / 10000) * KM_PER_10K));
}

/** km and condition together move the value at most 10 % up; never below MIN_VERDI or above the list price. */
const verdi = (listepris, a, kf, sf) => Math.min(listepris, Math.max(MIN_VERDI, listepris * a * Math.min(KM_MAKS, kf * sf)));

/**
 * Estimated value. listepris = price as new in kr; arsmodell; drivstoff id; km; stand 1–5; dato (Date) optional.
 * Returns privat (private sale), forhandler (dealer price), lav/hoy (privat ± 10 %), the factors and a 3-year outlook.
 */
export function beregn({ listepris, arsmodell, drivstoff = 'bensin', km = 0, stand = 3, dato }) {
  const ar = alder(arsmodell, dato);
  const a = andel(ar, drivstoff);
  const kf = kmFaktor(km, ar);
  const sf = (STAND.find((s) => s.id === +stand) || STAND[2]).faktor;
  const raa = verdi(listepris, a, kf, sf);
  const kmAr = ar >= 1 ? km / ar : SNITT_KM;
  const om = (n) => {
    const a2 = andel(ar + n, drivstoff), kf2 = kmFaktor(km + kmAr * n, ar + n);
    return rund(verdi(listepris, a2, kf2, sf));
  };
  const privat = rund(raa);
  const frem = [1, 2, 3].map((n) => ({ n, verdi: om(n) }));
  return {
    alder: ar, andel: a, kmFaktor: kf, standFaktor: sf, forventetKm: Math.round(SNITT_KM * ar),
    privat, forhandler: rund(Math.min(listepris, raa * FORHANDLER)), lav: rund(raa * (1 - SPENN)), hoy: rund(raa * (1 + SPENN)),
    verditap: listepris - privat, verditapAar: Math.max(0, privat - frem[0].verdi), frem,
  };
}
