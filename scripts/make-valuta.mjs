// Saves the newest Norges Bank exchange rates to data/valuta.json: the snapshot /valuta-kalkulator/ shows before the
// browser has fetched today's rates, and the figures in the page text. Run: node scripts/make-valuta.mjs
import fs from 'fs';
import path from 'path';
import { API, lesNorgesBank } from '../lib/valuta.js';

const res = await fetch(API);
if (!res.ok) throw new Error(`Norges Bank: HTTP ${res.status}`);
const data = lesNorgesBank(await res.json());
const n = Object.keys(data.kurser).length;
if (n < 20 || !data.kurser.USD || !data.kurser.EUR) throw new Error(`Norges Bank: only ${n} currencies`);
const file = path.join(process.cwd(), 'data/valuta.json');
fs.writeFileSync(file, `${JSON.stringify(data, null, 1)}\n`);
console.log(`valuta: ${n} currencies, ${data.dato}, USD ${data.kurser.USD.kurs}, EUR ${data.kurser.EUR.kurs}`);
