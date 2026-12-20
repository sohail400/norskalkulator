// Points for admission to Norwegian higher education (Samordna opptak). Used by data/pages/karakterpoeng-kalkulator.js
// (page text) and, with `export` stripped, inlined into the page's calculator script (components/ToolPage.jsx).
// Sources, checked 2026-12-20:
// - Opptaksforskrifta (FOR-2025-09-11-1850, in force 1.1.2027) § 5-1: karakterpoeng = average of number grades with
//   two decimals × 10; § 5-7 realfag (0,25 per 140-hour programfag, R2/Fysikk 2 0,5, max 2) and samisk førstespråk
//   (1 point); § 5-8 military/civil service 1 point. § 7-1: until 1.1.2028 the førstegangsvitnemål quota is ≤ 21 years
//   and 50 %, and tilleggspoeng follow FOR-2017-01-06-13 §§ 7-8 to 7-11.
// - FOR-2017-01-06-13 § 7-8 (realfag/framandspråk 0,5, R2/Fysikk 2/framandspråk III 1,0, naturbruk 0,5, max 4),
//   § 7-9 (kjønnspoeng up to 2), § 7-10 (alder: 2 per year from the year you turn 20, max 8), § 7-11 (higher
//   education/fagskule/folkehøgskule/service 2, 30 credits 1, max 2).
// - samordnaopptak.no (realfagspoeng, språkpoeng, alderspoeng, opptakskvoter, "Nye regler fra 2027"): max 1,5 points for
//   the same or overlapping subjects (e.g. S1 + S2 + R2 = 1,5) and for the same language; 2028: quota ≤ 23 years, 65 %.

// Realfag in Kunnskapsløftet: [id, name, points 2027, overlap group]
export const REALFAG = [
  ['s1', 'Matematikk S1', 0.5, 'mat'], ['s2', 'Matematikk S2', 0.5, 'mat'], ['r1', 'Matematikk R1', 0.5, 'mat'], ['r2', 'Matematikk R2', 1, 'mat'],
  ['fy1', 'Fysikk 1', 0.5, 'fy'], ['fy2', 'Fysikk 2', 1, 'fy'],
  ['kj1', 'Kjemi 1', 0.5, 'kj'], ['kj2', 'Kjemi 2', 0.5, 'kj'],
  ['bi1', 'Biologi 1', 0.5, 'bi'], ['bi2', 'Biologi 2', 0.5, 'bi'],
  ['geo1', 'Geofag 1', 0.5, 'geo'], ['geo2', 'Geofag 2', 0.5, 'geo'],
  ['it1', 'Informasjonsteknologi 1', 0.5, 'it'], ['it2', 'Informasjonsteknologi 2', 0.5, 'it'],
  ['tof1', 'Teknologi og forskningslære 1', 0.5, 'tof'], ['tof2', 'Teknologi og forskningslære 2', 0.5, 'tof'],
  ['nat', 'Vg3 naturbruk (studieforberedende)', 0.5, 'nat'],
];
export const SAMME_FAG_MAKS = 1.5; // same or overlapping subjects, and the same language

// Foreign language as programfag (also Greek/Latin I-II): points per language, 2027
export const SPRAK = {
  ingen: { navn: 'Ingen', p: 0 },
  n1: { navn: 'Nivå I', p: 0.5 },
  n2: { navn: 'Nivå II', p: 0.5 },
  n12: { navn: 'Nivå I og II', p: 1 },
  n3: { navn: 'Nivå III', p: 1 },
  n23: { navn: 'Nivå II og III', p: 1.5 },
};

export const REGLER = {
  2027: { aar: 2027, fgvAlder: 21, fgvAndel: 50, realfagMaks: 4, faktor: 1, sprak: true, naturbruk: true, kjonn: true, alder: true, tilleggMaks: 2, militaer: 2, utdanning: true, samisk: 0 },
  2028: { aar: 2028, fgvAlder: 23, fgvAndel: 65, realfagMaks: 2, faktor: 0.5, sprak: false, naturbruk: false, kjonn: false, alder: false, tilleggMaks: 1, militaer: 1, utdanning: false, samisk: 1 },
};
export const ALDER = { fra: 20, perAar: 2, maks: 8 };
export const UTDANNING = { ingen: 0, s30: 1, s60: 2 }; // høyere utdanning or fagskole: 30–59 / 60+ credits

const r2 = (x) => Math.round(x * 100 + 1e-9) / 100;

// Average from counts of each grade: { 6: n, 5: n, ... }
export function snitt(antall) {
  let n = 0, sum = 0;
  for (const k of [6, 5, 4, 3, 2]) { const a = Math.max(0, Math.floor(Number(antall[k]) || 0)); n += a; sum += a * k; }
  return n ? { snitt: r2(sum / n), n, sum } : { snitt: 0, n: 0, sum: 0 };
}

export function alderspoeng(fodt, aar) {
  const a = aar - fodt;
  return a < ALDER.fra ? 0 : Math.min(ALDER.maks, (a - ALDER.fra + 1) * ALDER.perAar);
}

// inn: { aar, snitt, fag: [ids], sprak1, sprak2, kjonn (0-2), fodt, forstegang (bool), folkehogskole, militaer,
//        utdanning ('ingen'|'s30'|'s60'), samisk }
export function beregn(inn) {
  const R = REGLER[inn.aar] || REGLER[2027];
  const karakterpoeng = r2(Math.min(6, Math.max(0, Number(inn.snitt) || 0)) * 10);
  const valgt = new Set(inn.fag || []);
  const grupper = {};
  for (const [id, , p, gr] of REALFAG) {
    if (!valgt.has(id) || (gr === 'nat' && !R.naturbruk)) continue;
    grupper[gr] = (grupper[gr] || 0) + p * R.faktor;
  }
  let realfag = 0;
  for (const gr in grupper) realfag += Math.min(SAMME_FAG_MAKS * R.faktor, grupper[gr]);
  let sprak = 0;
  if (R.sprak) for (const s of [inn.sprak1, inn.sprak2]) sprak += (SPRAK[s] || SPRAK.ingen).p;
  const realfagSprak = r2(Math.min(R.realfagMaks, realfag + sprak));
  const realfagAvkortet = r2(realfag + sprak) > realfagSprak;
  const kjonn = R.kjonn ? Math.min(2, Math.max(0, Number(inn.kjonn) || 0)) : 0;
  const samisk = inn.samisk ? R.samisk : 0;
  const skolepoeng = r2(karakterpoeng + realfagSprak + kjonn + samisk);

  const alder = R.alder && inn.fodt ? alderspoeng(inn.fodt, R.aar) : 0;
  let tillegg = 0;
  if (inn.militaer) tillegg += R.militaer;
  if (R.utdanning) {
    if (inn.folkehogskole) tillegg += 2;
    tillegg += UTDANNING[inn.utdanning] || 0;
  }
  const tilleggspoeng = Math.min(R.tilleggMaks, tillegg);
  const konkurransepoeng = r2(skolepoeng + alder + tilleggspoeng);

  const alderAar = inn.fodt ? R.aar - inn.fodt : null;
  const fgv = !!inn.forstegang && alderAar !== null && alderAar <= R.fgvAlder;
  return { regler: R, karakterpoeng, realfag: r2(Math.min(realfag, R.realfagMaks)), sprak: r2(sprak), realfagSprak, realfagAvkortet, kjonn, samisk, skolepoeng, alder, tilleggspoeng, tilleggAvkortet: tillegg > R.tilleggMaks, konkurransepoeng, alderAar, fgv };
}
