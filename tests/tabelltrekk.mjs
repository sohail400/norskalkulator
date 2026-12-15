// Checks lib/tabelltrekk.js (no browser, no server needed):  node tests/tabelltrekk.mjs
//   1. against Skatteetaten's official trekktabeller for 2026, every 100-kroner step of 16 tables
//   2. against the original WordPress calculator code
//   3. against Skatteetaten's own routine for 2026 and 2027, all tables and pay periods
import fs from 'node:fs';
import * as cheerio from 'cheerio';
import { beregn, tabell } from '../lib/tabelltrekk.js';

let failed = 0;
const fail = (m) => { if (failed++ < 20) console.log('FAIL', m); };

const off = JSON.parse(fs.readFileSync('tests/golden/trekktabell-2026.json', 'utf8')).tables;
let n = 0;
const diffs = {};
for (const [nr, t] of Object.entries(off)) {
  const pairs = t.pairs || t.trekk.map((v, i) => [t.from + i * 100, v]);
  for (const [lonn, trekk] of pairs) { n++; const r = beregn(nr, lonn).trekk; if (r !== trekk) { (diffs[nr] ??= []).push([lonn, trekk, r]); fail(`tabell ${nr}, ${lonn} kr: Skatteetaten ${trekk}, our ${r}`); } }
}
for (const [k, d] of Object.entries(diffs)) console.log(`tabell ${k}: ${d.length} steps differ, largest ${Math.max(...d.map((x) => Math.abs(x[1] - x[2])))} kr`);
console.log(`official tables: ${n} amounts checked in ${Object.keys(off).length} tables`);

// the original calculator's own function, cut out of the verbatim WordPress copy
const $ = cheerio.load(JSON.parse(fs.readFileSync('content/posts/tabelltrekk-kalkulator.json', 'utf8')).articleHtml);
const code = $('script').filter((_, s) => $(s).html().includes('function computeTrekk')).html();
const original = new Function(code.slice(code.indexOf('var PERSONFRADRAG'), code.indexOf('// DOM elements')) + ';return computeTrekk;')();
let m = 0;
for (const nr of [...Array.from({ length: 41 }, (_, i) => 8000 + i * 10), ...Array.from({ length: 40 }, (_, i) => 9010 + i * 10), 7150, 7160, 7170, 100, 101, 7100, 7119])
  for (let lonn = 0; lonn <= 200000; lonn += 730) {
    const t = tabell(nr); m++;
    const a = original({ type: t.type, tabellFradrag: t.fradrag, trygdeavgift: t.trygd !== 'ingen', trekk12: t.maneder === 12, brutto: lonn }).trekk;
    if (a !== beregn(nr, lonn).trekk) fail(`tabell ${nr}, ${lonn} kr: original ${a}, lib ${beregn(nr, lonn).trekk}`);
  }
console.log(`original calculator: ${m} amounts checked`);
// 3. Skatteetaten's own Java routine (2026 and 2027, every table and pay period, every 20th step): tests/golden/trekkrutine-2026-2027.json
const rut = JSON.parse(fs.readFileSync('tests/golden/trekkrutine-2026-2027.json', 'utf8')).years;
let k = 0;
for (const [aar, tables] of Object.entries(rut)) for (const [nr, per] of Object.entries(tables)) for (const [periode, [step, ...v]] of Object.entries(per))
  v.forEach((trekk, i) => { k++; const r = beregn(nr, i * step, { aar: Number(aar), periode }).trekk; if (r !== trekk) fail(`${aar} tabell ${nr} ${periode}, ${i * step} kr: Skatteetaten ${trekk}, our ${r}`); });
console.log(`Skatteetaten's routine 2026 + 2027: ${k} amounts checked in ${Object.keys(rut[2026]).length} tables × 7 periods`);
console.log(failed ? `${failed} FAILED` : 'all equal');
process.exitCode = failed ? 1 : 0;
