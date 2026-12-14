// One-time generator for data/tools.js (already run; the file is now edited by hand). Adds tools that are missing.
// Titles and descriptions come from the cards on the old WordPress homepage; keywords are the WordPress tags.
import fs from 'node:fs';
import * as cheerio from 'cheerio';
const read = (d) => fs.readdirSync(`content/${d}`).map((f) => JSON.parse(fs.readFileSync(`content/${d}/${f}`, 'utf8')));
const t = (s) => String(s || '').replace(/[\s ​]+/g, ' ').trim();
const home = cheerio.load(read('pages').find((p) => p.path === '/').articleHtml);
const cards = {};
home('.nk_tool_card').each((_, a) => { const s = new URL(a.attribs.href.trim()).pathname.split('/')[1]; cards[s] ||= { title: t(home(a).find('.nk_card_title').text()), description: t(home(a).find('.nk_card_desc').text()) }; });
const POPULAR = { skattekalkulator: 'Lønn etter skatt', 'tabelltrekk-kalkulator': 'Tabelltrekk', feriepengekalkulator: 'Feriepenger', 'lanekalkulator-2026': 'Boliglån', 'formuesskatt-kalkulator': 'Formuesskatt', drivstoffkalkulator: 'Drivstoff', 'bmi-kalkulator': 'BMI', 'prosentkalkulator-enkel-prosentregning-pa-nett': 'Prosent' };
const ICON = { drivstoffkalkulator: 'car', skattekalkulator: 'coin', 'lanekalkulator-2026': 'loan' };
// not on the old homepage: name and one line, written from the page itself
const MANUAL = {
  'alkohol-amming-kalkulator': ['Alkohol og Amming Kalkulator', 'Se hvor lenge alkohol er i morsmelken'],
  'anstallningskostnad-kalkylator': ['Anställningskostnad Kalkylator', 'Räkna ut vad en anställd kostar'],
  boligpriskalkulator: ['Boligpriskalkulator', 'Beregn boligprisveksten i Norge'],
  'bsu-kalkulator': ['BSU Kalkulator', 'Beregn sparing og skattefradrag med BSU'],
  fortynningskalkulator: ['Fortynningskalkulator', 'Beregn blandingsforhold ved fortynning'],
  'hvilken-dag-i-aret-er-det-i-dag': ['Hvilken Dag i Året er det i Dag', 'Finn dagens nummer i året'],
  'innpress-felg-kalkulator': ['Innpress Felg Kalkulator', 'Sammenlign innpress og bredde på felger'],
  'internrente-kalkulator': ['Internrente Kalkulator', 'Beregn internrenten for en investering'],
  kaffekalkulator: ['Kaffekalkulator', 'Finn riktig mengde kaffe og vann'],
  'kinesisk-stjernetegn-ar-kalkulator': ['Kinesisk Stjernetegn År Kalkulator', 'Finn det kinesiske stjernetegnet ditt'],
  'km-t-kalkulator': ['Km/t Kalkulator', 'Beregn fart i kilometer i timen'],
  'kost-og-losji-kalkulator': ['Kost og Losji Kalkulator', 'Beregn kostnader til kost og losji'],
  'kpi-kalkulator': ['KPI Kalkulator', 'Juster beløp med konsumprisindeksen'],
  loepekalkulator: ['Løpekalkulator', 'Beregn tid, fart og distanse for løping'],
  'lonnsutvikling-kalkulator': ['Lønnsutvikling Kalkulator', 'Se hvordan lønnen utvikler seg'],
  'mensen-kalkulator': ['Mensen Kalkulator', 'Beregn når neste mensen kommer'],
  'midje-hofte-ratio-kalkulator': ['Midje-hofte-ratio Kalkulator', 'Beregn forholdet mellom midje og hofte'],
  momskalkylator: ['Momskalkylator', 'Räkna ut moms inkl. och exkl.'],
  ordteller: ['Ordteller', 'Tell ord og tegn i en tekst'],
  'pizza-kalkulator': ['Pizza Kalkulator', 'Beregn hvor mye pizza du trenger'],
  'psi-til-bar': ['Psi til Bar', 'Konverter psi til bar'],
  'refinansiere-kalkulator': ['Refinansierekalkulator', 'Se hva du kan spare på å refinansiere'],
  'sykepenger-kalkulator': ['Sykepenger Kalkulator', 'Beregn sykepenger ut fra inntekten'],
  'hundear-kalkulator': ['Hundeår Kalkulator', 'Regn om hundens alder til menneskeår'],
  'taco-kalkulator': ['Taco Kalkulator', 'Beregn mengder til tacomiddagen'],
};
const file = 'data/tools.js';
const old = fs.existsSync(file) ? (await import('../data/tools.js')).tools : [];
const have = new Set(old.map((x) => x.slug));
const add = [];
for (const e of [...read('posts'), ...read('pages').filter((p) => ['gjeldskalkulator', 'hundear-kalkulator'].includes(p.slug))]) {
  if (have.has(e.slug)) continue;
  const $ = cheerio.load(e.articleHtml);
  const category = ((e.breadcrumbsHtml || '').match(/\/kategori\/([^/"]+)\//) || [])[1] || { gjeldskalkulator: 'okonomi', 'hundear-kalkulator': 'matematikk' }[e.slug];
  if (category === 'blog') continue;
  const c = cards[e.slug] || (MANUAL[e.slug] && { title: MANUAL[e.slug][0], description: MANUAL[e.slug][1] });
  if (!c) { console.error('no title for', e.slug); process.exitCode = 1; continue; }
  const keywords = [...new Set([POPULAR[e.slug], ...$('.tags-links a').map((_, a) => t($(a).text()).toLowerCase()).get()].filter(Boolean).map((k) => k.toLowerCase()))];
  add.push({ slug: e.slug, title: c.title, category, description: c.description, keywords, popular: e.slug in POPULAR, ...(POPULAR[e.slug] ? { short: POPULAR[e.slug] } : {}), ...(ICON[e.slug] ? { icon: ICON[e.slug] } : {}) });
}
const order = Object.keys(POPULAR);
const all = [...old, ...add].sort((a, b) => a.title.localeCompare(b.title, 'nb'));
const q = (v) => JSON.stringify(v).replace(/^"(.*)"$/s, (_, s) => `'${s.replace(/\\"/g, '"').replace(/'/g, "\\'")}'`);
const row = (x) => `  { slug: ${q(x.slug)}, title: ${q(x.title)}, category: ${q(x.category)}, description: ${q(x.description)}, keywords: [${x.keywords.map(q).join(', ')}], popular: ${x.popular}${x.short ? `, short: ${q(x.short)}` : ''}${x.icon ? `, icon: ${q(x.icon)}` : ''} },`;
fs.writeFileSync(file, `// Every calculator on the site, A–Å. Single source of truth for the homepage, menus, category pages, related
// tools, the A–Å page and the search (public/search-index.json). scripts/audit.mjs checks it against the sitemap.
// Optional: short = label on chips/popular cards, icon = another icon than the category's.
export const tools = [\n${all.map(row).join('\n')}\n];\n\n// Order of the "Populære kalkulatorer" cards and, for the first ones, the chips under the search box.\nexport const popularOrder = [${order.map(q).join(', ')}];\n`);
console.log(`${all.length} tools (${add.length} new)`);
