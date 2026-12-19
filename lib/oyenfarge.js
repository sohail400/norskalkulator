// Øyenfarge kalkulator for /oyenfarge-kalkulator/. Inlined into the page script by components/ToolPage.jsx.
// The classic two-gene model (The Tech Interactive / Stanford, "Ask a Geneticist"): BEY2 (B brown, b) and GEY (G green, b).
// Brown if at least one B; otherwise green if at least one G; otherwise blue. Assumptions, stated on the page: every
// allele is equally common (50/50) when nothing is known, the two genes are inherited independently. Real eye colour
// involves many more genes (MedlinePlus), so the result is an estimate, not a forecast.

export const FARGER = ['brun', 'gronn', 'bla'];
export const NAVN = { brun: 'Brune', gronn: 'Grønne', bla: 'Blå' };

// genotype key: number of B alleles (0–2) and number of G alleles (0–2), e.g. '12'
const HW = [0.25, 0.5, 0.25];
export function farge(b, g) { return b > 0 ? 'brun' : g > 0 ? 'gronn' : 'bla'; }

/** genotype distribution of a person nobody knows anything about */
export function prior() {
  const d = {};
  for (let b = 0; b < 3; b++) for (let g = 0; g < 3; g++) d[`${b}${g}`] = HW[b] * HW[g];
  return d;
}

/** keep only genotypes that give the colour f ('ukjent' keeps all); null if none is possible */
export function betinget(d, f) {
  if (!f || f === 'ukjent') return d;
  const o = {};
  let s = 0;
  for (const k in d) if (farge(+k[0], +k[1]) === f) { o[k] = d[k]; s += d[k]; }
  if (!(s > 0)) return null;
  for (const k in o) o[k] /= s;
  return o;
}

// probability that a parent with k copies passes the allele on, then the child's copies (0–2)
const barnAntall = (k1, k2) => { const p = k1 / 2, q = k2 / 2; return [(1 - p) * (1 - q), p * (1 - q) + q * (1 - p), p * q]; };

/** genotype distribution of a child of two people with distributions d1 and d2 */
export function barn(d1, d2) {
  const o = {};
  for (const k in prior()) o[k] = 0;
  for (const a in d1) for (const c in d2) {
    const w = d1[a] * d2[c];
    if (!w) continue;
    const bb = barnAntall(+a[0], +c[0]), gg = barnAntall(+a[1], +c[1]);
    for (let b = 0; b < 3; b++) for (let g = 0; g < 3; g++) o[`${b}${g}`] += w * bb[b] * gg[g];
  }
  return o;
}

/** colour probabilities { brun, gronn, bla } of a genotype distribution */
export function fargefordeling(d) {
  const o = { brun: 0, gronn: 0, bla: 0 };
  for (const k in d) o[farge(+k[0], +k[1])] += d[k];
  return o;
}

/** one parent: own colour and (optional) the colours of their mother and father */
function forelder(f, mor, far) {
  let fra = prior();
  let umulig = false;
  const m = betinget(prior(), mor), fa = betinget(prior(), far);
  if (m && fa && ((mor && mor !== 'ukjent') || (far && far !== 'ukjent'))) fra = barn(m, fa);
  let d = betinget(fra, f);
  if (!d) { umulig = true; d = betinget(prior(), f); } // impossible in this model: ignore the grandparents
  return { d, umulig };
}

/**
 * input: { mor, far, morMor, morFar, farMor, farFar } with 'brun' | 'gronn' | 'bla' ('ukjent' for unknown grandparents)
 * returns { p: { brun, gronn, bla }, mest, umulig: [names of parents whose grandparents were ignored] }
 */
export function beregn(inp) {
  const a = forelder(inp.mor, inp.morMor, inp.morFar);
  const b = forelder(inp.far, inp.farMor, inp.farFar);
  const p = fargefordeling(barn(a.d, b.d));
  const mest = FARGER.reduce((x, y) => (p[y] > p[x] + 1e-9 ? y : x), 'brun');
  return { p, mest, umulig: [a.umulig ? 'mor' : null, b.umulig ? 'far' : null].filter(Boolean) };
}
