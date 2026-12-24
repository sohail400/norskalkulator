// Data for the two home price calculators (owner 2026-12-24), from Statistics Norway's open API.
//  data/boligindeks.json: table 07221 (price index for existing dwellings, 2015=100), yearly average of the
//    quarters, per region and dwelling type; table 08184 (consumer price index, 2015=100) per year.
//  data/boligm2.json: table 14545 (average price per m² BRA-i, freehold dwellings) per county and municipality.
// New year (February): change LAST, run `node scripts/make-boligdata.mjs`, check the printed lines, build.
import fs from 'node:fs';

const FIRST = 1992;
const LAST = 2025;
const get = async (table, query) => {
  const r = await fetch(`https://data.ssb.no/api/v0/no/table/${table}`, { method: 'POST', body: JSON.stringify({ query, response: { format: 'json-stat2' } }) });
  if (!r.ok) throw new Error(`SSB ${table}: ${r.status}`);
  const d = await r.json();
  const codes = d.id.map((k) => Object.keys(d.dimension[k].category.index).sort((a, b) => d.dimension[k].category.index[a] - d.dimension[k].category.index[b]));
  const at = (sel) => d.value[d.id.reduce((n, k, i) => n * d.size[i] + codes[i].indexOf(sel[k]), 0)];
  return { d, codes, at, labels: (k) => d.dimension[k].category.label };
};
const all = (code) => ({ code, selection: { filter: 'all', values: ['*'] } });
const item = (code, ...values) => ({ code, selection: { filter: 'item', values } });
const years = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);

const idx = await get('07221', [all('Region'), all('Boligtype'), item('ContentsCode', 'Boligindeks'), item('Tid', ...years.flatMap((y) => [1, 2, 3, 4].map((q) => `${y}K${q}`)))]);
const index = {};
for (const region of idx.codes[0]) {
  index[region] = {};
  for (const type of idx.codes[1]) {
    index[region][type] = years.map((y) => {
      const q = [1, 2, 3, 4].map((n) => idx.at({ Region: region, Boligtype: type, ContentsCode: 'Boligindeks', Tid: `${y}K${n}` }));
      return q.some((v) => v == null) ? null : Math.round((q.reduce((a, b) => a + b) / 4) * 10) / 10;
    });
  }
}
const cpi = await get('08184', [item('ContentsCode', 'KpiAar'), item('Tid', ...years.map(String))]);
const regions = Object.entries(idx.labels('Region')).sort((a, b) => a[0].localeCompare(b[0] === 'TOTAL' ? '000' : b[0])).map(([code, name]) => [code, name]);
regions.sort((a, b) => (a[0] === 'TOTAL' ? -1 : b[0] === 'TOTAL' ? 1 : a[0].localeCompare(b[0])));
fs.writeFileSync('data/boligindeks.json', JSON.stringify({ first: FIRST, last: LAST, regions, index, kpi: years.map((y) => cpi.at({ ContentsCode: 'KpiAar', Tid: String(y) })) }));

const m2 = await get('14545', [all('Region'), all('Boligtype'), item('ContentsCode', 'KvPris'), item('Tid', String(LAST))]);
const names = m2.labels('Region');
const omr = {};
for (const code of m2.codes[0]) {
  const p = ['01', '02', '03'].map((t) => m2.at({ Region: code, Boligtype: t, ContentsCode: 'KvPris', Tid: String(LAST) }) || null);
  if (p.some(Boolean)) omr[code] = [names[code].replace(/ \(-?\d{4}.*\)$/, '').split(' - ')[0], ...p];
}
fs.writeFileSync('data/boligm2.json', JSON.stringify({ aar: LAST, omr }));
console.log('index 2015/2024/2025 hele landet', [2015, 2024, 2025].map((y) => index.TOTAL['00'][y - FIRST]));
console.log('m2 areas', Object.keys(omr).length, ['0', '0301', '4601', '5001', '1103', '31'].map((c) => omr[c]));
