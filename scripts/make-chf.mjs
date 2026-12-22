// Saves Norges Bank's CHF/NOK rates to data/chf.json: the newest daily rate (shown before the browser has fetched
// today's rate), the last 12 monthly averages and the yearly averages since 2015 (page text). Run:
// node scripts/make-chf.mjs
import fs from 'fs';
import path from 'path';
import { API_DAG, API_MND, API_AAR, lesSerie, dagskurs } from '../lib/chf.js';

const hent = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`Norges Bank: HTTP ${r.status}`); return lesSerie(await r.json()); };
const dag = dagskurs(await hent(API_DAG));
const maaned = await hent(API_MND);
const aar = await hent(API_AAR);
if (!(dag.kurs > 0) || maaned.length < 12 || aar.length < 10) throw new Error('Norges Bank: too little data');
const data = { ...dag, maaned, aar };
fs.writeFileSync(path.join(process.cwd(), 'data/chf.json'), `${JSON.stringify(data, null, 1)}\n`);
console.log(`chf: ${dag.dato} ${dag.kurs}, months ${maaned[0][0]}–${maaned.at(-1)[0]}, years ${aar[0][0]}–${aar.at(-1)[0]}`);
