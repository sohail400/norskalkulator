// Stair maths (lib/trapp.js) against hand-worked values and the rules in DiBK's guidance to TEK17 § 12-14.
//   node tests/trapp.mjs
import { beregn, foreslaa, farrestTrinn, alternativer, KRAV, OPPTRINN_MAKS, OPPTRINN_620 } from '../lib/trapp.js';

let bad = 0;
const ok = (name, cond, info = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : ' ' + info}`); if (!cond) bad++; };
const near = (a, b) => Math.abs(a - b) < 0.05;

// DiBK's numbers
ok('formula 620 ± 20, inntrinn 250, repos over 3.3 m', KRAV.formel === 620 && KRAV.formelTol === 20 && KRAV.inntrinnMin === 250 && KRAV.reposOver === 3300);
ok('widths 0.8 / 0.9 / 1.1 m, headroom 2.0 / 2.1 m', KRAV.bruk.bolig.bredde === 800 && KRAV.bruk.annen.bredde === 900 && KRAV.bruk.felles.bredde === 1100 && KRAV.bruk.bolig.hoyde === 2000 && KRAV.bruk.annen.hoyde === 2100);
ok('rekkverk 0.9 m, håndløper 0.8–0.9 m, openings 0.10 m', KRAV.rekkverk === 900 && KRAV.hoandloperMin === 800 && KRAV.hoandloperMaks === 900 && KRAV.apning === 100);
ok('highest opptrinn 195 (640) and 185 (620) mm', OPPTRINN_MAKS === 195 && OPPTRINN_620 === 185);

// worked example: 2 700 mm ÷ 15 = 180, 620 − 360 = 260, 14 × 260 = 3 640, arctan(180/260) = 34.7°
const r = beregn({ hoyde: 2700, antall: 15 });
ok('2 700 mm, 15 opptrinn: 180 / 260 / 620 / 14 / 3 640 / 34.7°', r.o === 180 && r.i === 260 && r.sum === 620 && r.tTot === 14 && r.lengde === 3640 && near(r.vinkel, 34.70) && r.ok);
ok('vange = √(2700² + 3640²)', near(r.vange, Math.hypot(2700, 3640)));
const r14 = beregn({ hoyde: 2700, antall: 14 });
ok('14 opptrinn: inntrinn 234.3 < 250 fails', near(r14.i, 234.29) && !r14.sjekk.find((s) => s.id === 'inntrinn').ok && !r14.ok);
ok('flush: 15 inntrinn', beregn({ hoyde: 2700, antall: 15, modus: 'flush' }).tTot === 15);

// fewest steps: ceil(h / 185)
for (const [h, n] of [[2400, 13], [2500, 14], [2700, 15], [2775, 15], [2776, 16], [3000, 17], [3200, 18]]) ok(`fewest steps ${h} mm = ${n}`, farrestTrinn(h) === n && beregn({ hoyde: h, antall: n }).ok && !beregn({ hoyde: h, antall: n - 1 }).sjekk[1].ok);

// available length
const s = foreslaa(2700, { lengde: 3500 });
const rs = beregn({ hoyde: 2700, antall: s, lengde: 3500 });
ok('3 500 mm length: 15 steps, inntrinn 250, sum 610', s === 15 && rs.i === 250 && rs.sum === 610 && rs.ok);
ok('length too short: no suggestion', foreslaa(2700, { lengde: 2000 }) === null);
for (let h = 1000; h <= 3300; h += 50) for (const L of [2500, 3000, 3500, 4000, 5000]) { const n = foreslaa(h, { lengde: L }); if (n !== null && !beregn({ hoyde: h, antall: n, lengde: L }).ok) ok(`suggestion ${h}/${L} meets the rules`, false, n); }

// repos
ok('3 400 mm straight: repos required', !beregn({ hoyde: 3400, antall: 19 }).sjekk.find((x) => x.id === 'repos').ok);
const u = beregn({ hoyde: 3600, antall: 20, type: 'u' });
ok('3 600 mm U-trapp: 10 + 10, both flights under 3.3 m', u.n1 === 10 && u.n2 === 10 && u.sjekk.find((x) => x.id === 'repos').ok);

// L-trapp: 15 → 8 + 7, inntrinn 7 + 6, repos = width, footprint
const l = beregn({ hoyde: 2700, antall: 15, type: 'l', bredde: 900 });
ok('L-trapp 2 700 mm: 8 + 7, 1 820 + 1 560 mm, repos 900 × 900, footprint 2 720 × 2 460', l.n1 === 8 && l.n2 === 7 && l.L1 === 1820 && l.L2 === 1560 && l.repos.dybde === 900 && l.repos.bredde === 900 && l.fotavtrykk.join() === '2720,2460');
ok('U-trapp repos 900 × 1 800', beregn({ hoyde: 2700, antall: 15, type: 'u', bredde: 900 }).repos.bredde === 1800);
ok('L-trapp: steps before repos', beregn({ hoyde: 2700, antall: 15, type: 'l', forRepos: 5 }).n1 === 5);

// width
ok('bolig 800 ok, fellestrapp 1 000 fails', beregn({ hoyde: 2700, antall: 15, bredde: 800 }).sjekk[3].ok && !beregn({ hoyde: 2700, antall: 15, bredde: 1000, bruk: 'felles' }).sjekk[3].ok);
ok('alternatives: 4 rows from n', alternativer({ hoyde: 2700 }, 14).map((a) => a.n).join() === '14,15,16,17');

console.log(bad ? `${bad} FAILED` : 'all ok');
process.exitCode = bad ? 1 : 0;
