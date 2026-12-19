// Builds public/data/matvarer.json for /kalorier-i-mat-kalkulator/ from Matvaretabellen's open API (CC BY 4.0,
// "Matvaretabellen 2026. Mattilsynet. www.matvaretabellen.no"). The data is updated each January:
//   curl -o foods.json https://www.matvaretabellen.no/api/nb/foods.json
//   curl -o groups.json https://www.matvaretabellen.no/api/nb/food-groups.json
//   node scripts/make-matvarer.mjs foods.json groups.json 2026
// Values are per 100 g edible part; portions are Matvaretabellen's own portion weights in grams.
import fs from 'node:fs';

const [foodsFile, groupsFile, year] = process.argv.slice(2);
if (!foodsFile || !groupsFile || !year) { console.error('usage: node scripts/make-matvarer.mjs foods.json groups.json <year>'); process.exit(1); }
const foods = JSON.parse(fs.readFileSync(foodsFile, 'utf8')).foods;
const groups = JSON.parse(fs.readFileSync(groupsFile, 'utf8')).foodGroups;

// top-level group ("1" for "1.2.3") so the list stays short
const top = {};
for (const g of groups) if (!g.parentId && !String(g.foodGroupId).includes('.')) top[g.foodGroupId] = g.name;
const NUT = ['Protein', 'Fett', 'Karbo', 'Fiber', 'Mono+Di', 'NaCl'];
const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);

const out = foods
  .filter((f) => f.calories && typeof f.calories.quantity === 'number')
  .map((f) => {
    const n = Object.fromEntries((f.constituents || []).filter((c) => typeof c.quantity === 'number').map((c) => [c.nutrientId, c.quantity]));
    const por = (f.portions || []).filter((p) => p.unit === 'g' && p.quantity > 0).map((p) => `${p.portionName}:${r1(p.quantity)}`).join(';');
    const gid = String(f.foodGroupId || '').split('.')[0];
    const kw = (f.searchKeywords || []).join(' ');
    return [f.foodName, gid, Math.round(f.calories.quantity), ...NUT.map((k) => r1(n[k])), por, kw];
  })
  .sort((a, b) => a[0].localeCompare(b[0], 'nb'));

const data = { kilde: `Matvaretabellen ${year}. Mattilsynet. www.matvaretabellen.no`, lisens: 'CC BY 4.0', felt: ['navn', 'gruppe', 'kcal', 'protein', 'fett', 'karbo', 'fiber', 'sukkerarter', 'salt', 'porsjoner', 'sokeord'], grupper: top, matvarer: out };
fs.writeFileSync('public/data/matvarer.json', JSON.stringify(data));
console.log(`${out.length} foods, ${Object.keys(top).length} groups, ${fs.statSync('public/data/matvarer.json').size} bytes`);
