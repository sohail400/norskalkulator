// Midjemål (waist circumference) for /midjemal-kalkulator/. Inlined into the page script by components/ToolPage.jsx.
// Limits, checked 2026-12-19:
// - Helsedirektoratet and FHI: over 88 cm (kvinner) / over 102 cm (menn) = bukfedme.
// - NHI (nhi.no, "Hva er en sunn vekt?"): over 80 cm (kvinner) / over 94 cm (menn) = bør ikke gå opp mer i vekt.
// - NICE NG246: midje-høyde-ratio 0,5–0,59 økt, 0,6 eller mer høy (voksne med KMI under 35).

export const GRENSER = {
  kvinne: { okt: 80, hoy: 88 },
  mann: { okt: 94, hoy: 102 },
};

export const NIVAER = [
  { id: 'lav', navn: 'Lav risiko', tekst: 'Midjemålet er ikke over grensen for økt risiko.' },
  { id: 'okt', navn: 'Økt risiko', tekst: 'Midjemålet er over grensen der du helst ikke bør gå opp mer i vekt.' },
  { id: 'hoy', navn: 'Høy risiko (bukfedme)', tekst: 'Midjemålet er over grensen for bukfedme.' },
];

export const RATIO = [
  { id: 'lav', fra: 0, navn: 'Sunt nivå' },
  { id: 'okt', fra: 0.5, navn: 'Økt risiko' },
  { id: 'hoy', fra: 0.6, navn: 'Høy risiko' },
];

export function niva(midje, kjonn = 'kvinne') {
  const g = GRENSER[kjonn] || GRENSER.kvinne;
  if (midje > g.hoy) return NIVAER[2];
  if (midje > g.okt) return NIVAER[1];
  return NIVAER[0];
}

export function ratioNiva(r) {
  return r >= 0.6 ? RATIO[2] : r >= 0.5 ? RATIO[1] : RATIO[0];
}

/** midje og hoyde i cm (hoyde valgfri). */
export function beregn({ kjonn = 'kvinne', midje = 0, hoyde = 0 } = {}) {
  const g = GRENSER[kjonn] || GRENSER.kvinne;
  const m = Math.max(0, Number(midje) || 0);
  const h = Math.max(0, Number(hoyde) || 0);
  const n = niva(m, kjonn);
  const ratio = m > 0 && h > 0 ? m / h : null;
  return {
    kjonn, midje: m, hoyde: h, grenser: g, niva: n,
    tilOkt: g.okt - m, // cm til grensen for økt risiko (negativ = over)
    tilHoy: g.hoy - m,
    ratio, ratioNiva: ratio === null ? null : ratioNiva(ratio),
    maksHalv: h > 0 ? h / 2 : null, // midjemål ved ratio 0,5
  };
}
