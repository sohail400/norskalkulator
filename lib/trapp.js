// Stair maths for /trappekalkulator/: used by the page text (data/pages/trappekalkulator.js) and, with `export`
// stripped, by the calculator in the browser (components/ToolPage.jsx), so text and calculator cannot disagree.
// Rules from DiBK's guidance to TEK17 § 12-14 and § 12-15 (checked 2026-12-15). All lengths in millimetres.

export const KRAV = {
  formel: 620, // 2 × opptrinn + inntrinn, preakseptert ytelse (DiBK, § 12-14)
  formelTol: 20, // ± 20 mm, so 600–640 mm
  inntrinnMin: 250, // § 12-14 (1) d: inntrinn i ganglinjen minimum 0,25 m
  reposOver: 3300, // § 12-14 (1) e: repos ved høydeforskjeller på mer enn 3,3 m
  hoandloperMin: 800, // § 12-14 (1) b: minst én håndløper med overkant 0,8–0,9 m
  hoandloperMaks: 900,
  rekkverk: 900, // § 12-15 (2): rekkverk i trapper minimum 0,9 m
  apning: 100, // § 12-15 (5): åpninger maksimum 0,10 m
  // § 12-14 (1) h and (2) a: fri bredde and fri høyde for trapper med rette løp
  bruk: {
    bolig: { navn: 'Inne i en bolig (boenhet)', bredde: 800, hoyde: 2000 },
    annen: { navn: 'Annen trapp', bredde: 900, hoyde: 2100 },
    felles: { navn: 'Hovedtrapp for flere boliger', bredde: 1100, hoyde: 2100 },
  },
  svingtBredde: 100, // § 12-14 (1) i: trapper uten rette løp minimum 0,10 m bredere
};

export const TYPER = { rett: 'Rett trapp', l: 'L-trapp (90°) med repos', u: 'U-trapp (180°) med repos' };

/** Highest opptrinn that can meet the stair formula with the minimum inntrinn: 2o + 250 ≤ 640. */
export const OPPTRINN_MAKS = (KRAV.formel + KRAV.formelTol - KRAV.inntrinnMin) / 2; // 195
/** Highest opptrinn that gives exactly 620 mm with the minimum inntrinn. */
export const OPPTRINN_620 = (KRAV.formel - KRAV.inntrinnMin) / 2; // 185

/** Fewest opptrinn for a height when the stair follows the formula exactly (620 mm) and inntrinn ≥ 250 mm. */
export function farrestTrinn(hoyde) {
  return Math.max(2, Math.ceil(hoyde / OPPTRINN_620 - 1e-9));
}

/**
 * Number of opptrinn to suggest. Without a length: the shortest stair that follows the formula (620 mm, inntrinn ≥ 250).
 * With an available length: the count whose inntrinn (length ÷ number of inntrinn) brings the formula closest to 620 mm
 * while inntrinn ≥ 250; null if no count fits.
 */
export function foreslaa(hoyde, { lengde = 0, flush = false } = {}) {
  if (!(lengde > 0)) return farrestTrinn(hoyde);
  let best = null;
  for (let n = 2; n <= 60; n++) {
    const t = flush ? n : n - 1;
    const o = hoyde / n;
    const i = lengde / t;
    const sum = 2 * o + i;
    if (i < KRAV.inntrinnMin || Math.abs(sum - KRAV.formel) > KRAV.formelTol) continue;
    if (!best || Math.abs(sum - KRAV.formel) < Math.abs(best.sum - KRAV.formel)) best = { n, sum };
  }
  return best ? best.n : null;
}

/**
 * Calculates a stair.
 * hoyde: floor to floor (finished floors); antall: number of opptrinn; type: rett | l | u;
 * modus: 'standard' (inntrinn = opptrinn − 1, the top step is the floor above) or 'flush' (as many inntrinn as opptrinn);
 * inntrinn / lengde: optional, otherwise inntrinn = 620 − 2 × opptrinn; bredde: width of the flight;
 * forRepos: opptrinn in the first flight (L/U), otherwise split evenly; bruk: key of KRAV.bruk.
 */
export function beregn({ hoyde, antall, type = 'rett', modus = 'standard', inntrinn = 0, lengde = 0, bredde = 900, forRepos = 0, bruk = 'bolig' }) {
  const n = Math.max(2, Math.round(antall));
  const o = hoyde / n;
  const svingt = type !== 'rett';
  let n1 = n;
  let n2 = 0;
  if (svingt) {
    n1 = forRepos >= 1 && forRepos <= n - 1 ? Math.round(forRepos) : Math.round(n / 2);
    n1 = Math.max(1, Math.min(n - 1, n1));
    n2 = n - n1;
  }
  // the first flight ends on the repos (no inntrinn there); the last ends on the floor above unless 'flush'
  const t1 = svingt ? n1 - 1 : modus === 'flush' ? n : n - 1;
  const t2 = svingt ? (modus === 'flush' ? n2 : n2 - 1) : 0;
  const tTot = t1 + t2;
  let i;
  let kilde;
  if (!svingt && lengde > 0 && tTot > 0) { i = lengde / tTot; kilde = 'lengde'; }
  else if (inntrinn > 0) { i = inntrinn; kilde = 'inntrinn'; }
  else { i = KRAV.formel - 2 * o; kilde = 'formel'; }
  i = Math.max(i, 1);
  const L1 = i * t1;
  const L2 = i * t2;
  const sum = 2 * o + i;
  const vinkel = (Math.atan(o / i) * 180) / Math.PI;
  const vange = Math.hypot(n1 * o, L1) + (svingt ? Math.hypot(n2 * o, L2) : 0);
  const repos = svingt ? { dybde: bredde, bredde: type === 'u' ? 2 * bredde : bredde } : null;
  const fotavtrykk = type === 'l' ? [L1 + bredde, bredde + L2] : type === 'u' ? [Math.max(L1, L2) + bredde, 2 * bredde] : [L1, bredde];
  const krav = KRAV.bruk[bruk] || KRAV.bruk.bolig;
  const hoydeLop = Math.max(n1, n2) * o; // height climbed in one flight without a repos

  const sjekk = [
    { id: 'formel', ok: Math.abs(sum - KRAV.formel) <= KRAV.formelTol + 1e-9, krav: 'Trappeformel 620 ± 20 mm' },
    { id: 'inntrinn', ok: i >= KRAV.inntrinnMin - 1e-9, krav: 'Inntrinn minst 250 mm' },
    { id: 'repos', ok: hoydeLop <= KRAV.reposOver + 1e-9, krav: 'Repos når høyden er over 3,3 m' },
    { id: 'bredde', ok: bredde >= krav.bredde - 1e-9, krav: `Fri bredde minst ${krav.bredde} mm` },
  ];
  return { hoyde, n, o, i, kilde, type, modus, n1, n2, t1, t2, tTot, L1, L2, lengde: L1 + L2, sum, vinkel, vange, repos, fotavtrykk, bredde, bruk, krav, hoydeLop, sjekk, ok: sjekk.every((s) => s.ok) };
}

/** Alternatives around a suggestion: n − 1 … n + 2 opptrinn with the same settings. */
export function alternativer(input, fra, antall = 4) {
  const out = [];
  for (let n = Math.max(2, fra); n < Math.max(2, fra) + antall; n++) out.push(beregn({ ...input, antall: n }));
  return out;
}
