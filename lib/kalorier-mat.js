// Kalorier i mat for /kalorier-i-mat-kalkulator/. Inlined into the page script by components/ToolPage.jsx.
// Food data: public/data/matvarer.json, built by scripts/make-matvarer.mjs from Matvaretabellen (Mattilsynet, CC BY 4.0).
// Values are per 100 g edible part. Energy factors (kcal per g) from Mattilsynet's definitions of nutrients.

export const FAKTOR = { fett: 9, protein: 4, karbo: 4, fiber: 2 };
export const FELT = ['protein', 'fett', 'karbo', 'fiber', 'sukker', 'salt'];

/** row from matvarer.json -> food object */
export function matvare(r) {
  return {
    navn: r[0], gruppe: r[1], kcal: r[2],
    protein: r[3] || 0, fett: r[4] || 0, karbo: r[5] || 0, fiber: r[6] || 0, sukker: r[7] || 0, salt: r[8] || 0,
    porsjoner: (r[9] || '').split(';').filter(Boolean).map((p) => { const i = p.lastIndexOf(':'); return { navn: p.slice(0, i), g: Number(p.slice(i + 1)) }; }),
    sok: (r[0] + ' ' + (r[10] || '')).toLowerCase(),
  };
}

/** nutrients for gram g of food m */
export function forMengde(m, g) {
  const f = Math.max(0, Number(g) || 0) / 100;
  const o = { gram: Math.max(0, Number(g) || 0), kcal: m.kcal * f };
  FELT.forEach((k) => { o[k] = m[k] * f; });
  return o;
}

/** sum of linjer [{ m, g }] with energy percent (E%) from the energy factors */
export function sum(linjer) {
  const t = { gram: 0, kcal: 0 };
  FELT.forEach((k) => { t[k] = 0; });
  linjer.forEach((l) => { const v = forMengde(l.m, l.g); t.gram += v.gram; t.kcal += v.kcal; FELT.forEach((k) => { t[k] += v[k]; }); });
  const e = { fett: t.fett * FAKTOR.fett, protein: t.protein * FAKTOR.protein, karbo: t.karbo * FAKTOR.karbo, fiber: t.fiber * FAKTOR.fiber };
  const tot = e.fett + e.protein + e.karbo + e.fiber;
  t.ep = tot > 0 ? { fett: (e.fett / tot) * 100, protein: (e.protein / tot) * 100, karbo: (e.karbo / tot) * 100, fiber: (e.fiber / tot) * 100 } : null;
  return t;
}

const norm = (s) => s.toLowerCase().normalize('NFC');

/** best matches for the query q among foods (array of matvare) */
export function sokMat(alle, q, n = 8) {
  const ord = norm(q).split(/[\s,]+/).filter(Boolean);
  if (!ord.length) return [];
  const treff = [];
  for (const m of alle) {
    if (!ord.every((w) => m.sok.includes(w))) continue;
    const navn = norm(m.navn);
    const del = navn.split(',');
    let s = 0;
    if (del[0].trim() === ord[0]) s += 6; // "Eple, ..." for "eple"
    if (navn.startsWith(ord[0])) s += 4;
    if (new RegExp('(^|[\\s,(])' + ord[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(navn)) s += 2;
    if (navn.includes('uspesifisert')) s += 1.5;
    if (/(^|, )(rå|kokt)($|,)/.test(navn)) s += 1;
    s -= del.length * 0.3 + navn.length / 100;
    treff.push([s, m]);
  }
  return treff.sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);
}
