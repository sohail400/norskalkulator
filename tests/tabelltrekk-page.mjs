// Checks the built page /tabelltrekk-kalkulator/ (run `npm run build` first; start the preview server for the browser part):
//   node scripts/serve.mjs 3000   then   node tests/tabelltrekk-page.mjs [--external]
// --external also opens the official sources and checks that they still say what the page says.
import fs from 'node:fs';
import * as cheerio from 'cheerio';
import page from '../data/pages/tabelltrekk-kalkulator.js';
import { dataPages } from '../data/pages/index.js';
import { beregn, RATES } from '../lib/tabelltrekk.js';

const URL_ = `https://norskalkulator.com/${page.slug}/`;
const html = fs.readFileSync(`out/${page.slug}/index.html`, 'utf8');
const $ = cheerio.load(html);
const squash = (s) => String(s).replace(/[\s\u00a0]+/g, ' ').trim();
let bad = 0;
const ok = (name, cond, info = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : ' ' + info}`); if (!cond) bad++; };

// ---- head
ok('one H1 with the keyword', $('h1').length === 1 && /tabelltrekk kalkulator/i.test($('h1').text()) && squash($('h1').text()) === page.h1);
ok('title < 60, keyword first', $('title').text() === page.title && page.title.length < 60 && /^tabelltrekk kalkulator/i.test(page.title), page.title.length);
ok('description < 155', $('meta[name=description]').attr('content') === page.description && page.description.length < 155, page.description.length);
ok('canonical', $('link[rel=canonical]').length === 1 && $('link[rel=canonical]').attr('href') === URL_);
for (const k of ['og:title', 'og:description', 'og:url', 'og:image']) ok(k, !!$(`meta[property="${k}"]`).attr('content'));
for (const k of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) ok(k, !!$(`meta[name="${k}"]`).attr('content'));
const words = page.shortAnswer.split(/\s+/).length;
ok('short answer 35–80 words, shown under the H1', words >= 35 && words <= 80 && squash($('.nk-short').text()) === squash(`Kort svar: ${page.shortAnswer}`), words);

// ---- headings
const main = $('main').clone(); main.find('script,style').remove();
const heads = main.find('h1,h2,h3').map((_, e) => squash($(e).text()).toLowerCase()).get();
ok('each heading used once', new Set(heads).size === heads.length);
ok('visible date', /Sist oppdatert: ?\d\d\.\d\d\.\d{4}/.test(squash($('.entry-header').text())));

// ---- every number in the text has a known source
const text = squash(main.find('.entry-content').clone().find('.tax-calculator, .saboxplugin-wrap').remove().end().text());
const official = JSON.parse(fs.readFileSync('tests/golden/trekktabell-2026.json', 'utf8')).tables;
const trekk = (t, lonn) => official[t].trekk[(lonn - official[t].from) / 100];
for (const [t, l] of [[8000, 40000], [8100, 40000], [9100, 40000], [8100, 55000], [8000, 55000]]) {
  ok(`tabell ${t}, ${l} kr = Skatteetaten (${trekk(t, l)})`, beregn(t, l).trekk === trekk(t, l) && text.includes(trekk(t, l).toLocaleString('nb-NO').replace(/\s/g, ' ') + ' kr'));
}
const rows = main.find('.nk-table').first().find('tbody tr').map((_, r) => [$(r).find('th,td').map((_, c) => Number($(c).text().replace(/\D/g, ''))).get()]).get();
let cells = 0, off = 0;
for (const [t, fradrag, ...v] of rows) { if (fradrag !== (t - 8000) * 1000) bad++; v.forEach((x, i) => { const l = [40000, 50000, 60000][i]; cells++; if (x !== beregn(t, l).trekk) ok(`table ${t}/${l}`, false, x); if (official[t]) { off++; if (x !== trekk(t, l)) ok(`table ${t}/${l} official`, false, x); } }); }
ok(`table: ${cells} amounts, ${off} also in the stored official tables`, cells === rows.length * 3 && rows.length === 41);
// fixed facts (not calculated): value → where it comes from
const FACTS = ['2026', '2027', '2025', '2020', '2024', '7100', '7110', '7150', '7160', '7170', '7300', '7700', '6300', '6700', '0100', '0101', '7109', '7111', '7112', '7113', '7114', '8070', '9010', '9400', '9100', '8000', '8050', '8100', '8400', '10,5', '12', '12,12', '46', '50', '100', '1', '2'];
const e1 = beregn(8000, 40000), e2 = beregn(8100, 55000), e3 = beregn(8000, 55000), n9 = beregn(9100, 40000), n8 = beregn(8100, 40000);
const d1 = beregn(8000, 50000);
const k1 = beregn(8000, 45000), t8070 = [40000, 50000, 60000].map((l) => beregn(8070, l).trekk); // Polish/English lines and the tabell 8070 FAQ
const calc = [e1, e2, e3, n9, n8, d1, k1].flatMap((x) => Object.values(x)).map(Math.abs).concat([40050, 10000, 50000, 100000, 114540, 95700, 84216, e1.trekk - beregn(8010, 40000).trekk, d1.trekk / 2, 50000 - d1.trekk / 2, ...RATES.trinn.flat(), 45000, 40000, 60000, 70000, 90000, 110000, 120000, 130000, 140000, ...t8070]);
const prose = squash(main.find('.entry-content').clone().find('.tax-calculator, .saboxplugin-wrap, .nk-table, .nk-related').remove().end().find('li,p,h2,h3').append(' ').end().text()).replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
const unknown = [...new Set(prose.match(/\d+(?:,\d+)?/g))].filter((x) => !FACTS.includes(x) && !calc.includes(Number(x)) && !['22', '7,6', '40,48', '1,7', '17,8'].includes(x));
ok('every number in the text is calculated or a listed fact', !unknown.length, unknown.join(' '));

// ---- FAQ + schema
const graph = $('script[type="application/ld+json"]').map((_, s) => JSON.parse($(s).html())).get().flatMap((d) => d['@graph'] || [d]);
const type = (t) => graph.filter((n) => [].concat(n['@type']).includes(t));
const wp = type('WebPage')[0], app = type('WebApplication')[0], crumb = type('BreadcrumbList')[0], faq = type('FAQPage')[0];
ok('one WebPage, WebApplication, BreadcrumbList, FAQPage', ['WebPage', 'WebApplication', 'BreadcrumbList', 'FAQPage'].every((t) => type(t).length === 1));
ok('WebPage name = H1, url = canonical, description = meta', wp.name === squash($('h1').text()) && wp.url === URL_ && wp.description === page.description);
ok('no ratings, no HowTo', !/aggregateRating|"review"|HowTo/i.test(JSON.stringify(graph)));
ok('breadcrumb = visible', crumb.itemListElement.map((i) => i.item.name).join('›') === squash($('.nk-crumbs').text()));
ok('4–12 FAQs, word for word', faq.mainEntity.length >= 4 && faq.mainEntity.length <= 12 && faq.mainEntity.every((q, i) => squash(q.name) === squash($('.nk-faq h3').eq(i).text()) && squash(q.acceptedAnswer.text) === squash($('.nk-faq p').eq(i).text())) && $('.nk-faq').length === faq.mainEntity.length);
const norm = (s) => squash(s).toLowerCase().replace(/[^\p{L}\d]/gu, '');
const mine = new Set(page.faqs.map((f) => norm(f.q)));
const dup = [];
for (const d of fs.readdirSync('out')) { const f = `out/${d}/index.html`; if (d === page.slug || !fs.existsSync(f)) continue; const $o = cheerio.load(fs.readFileSync(f, 'utf8')); $o('main h2, main h3, main h4, main summary, main button, main strong').each((_, e) => { if (mine.has(norm($o(e).text()))) dup.push(d); }); }
ok('FAQ questions not used on other pages', !dup.length, dup.join(' '));

// ---- links
const links = main.find('a[href]').map((_, a) => $(a).attr('href')).get();
const internal = links.filter((l) => l.startsWith('https://norskalkulator.com'));
ok(`internal links are real pages (${new Set(internal).size})`, internal.every((l) => fs.existsSync(`out${new URL(l).pathname}/index.html`)), internal.filter((l) => !fs.existsSync(`out${new URL(l).pathname}/index.html`)).join(' '));
const inText = page.sections.flatMap((s) => [s.html, ...(s.sub || []).map((x) => x.html)]).join('').match(/href="https:\/\/norskalkulator\.com[^"]+/g);
ok('2–6 internal links in the text', inText.length >= 2 && inText.length <= 6, inText.length);
ok('6 related cards', $('.nk-related-tools a').length === 6);
if (process.argv.includes('--external')) {
  const get = async (u) => { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } }); const c = cheerio.load(await r.text()); c('script,style').remove(); return [r.status, squash(c('body').text())]; };
  const [s1, t1] = await get(page.sources[0].url); ok('source 1 supports the text', s1 === 200 && ['én fast arbeidsgiver', 'flere arbeidsgivere', 'store variasjoner i inntekten', 'bare én utbetaler trekker skatt etter tabellen', 'krysse av for at du ønsker prosenttrekk'].every((x) => t1.includes(x)));
  const [s2, t2] = await get(page.sources[1].url); ok('source 2 supports the text', s2 === 200 && ['8000 0 10,5', '8100 100 000 10,5', '8400 400 000 10,5', '9100 100 000 10,5'].every((x) => t2.includes(x)));
  const [s3, t3] = await get('https://www.skatteetaten.no/rettskilder/type/uttalelser/uttalelser/forskuddsutskrivingen-2026/'); ok('12 % lower minstefradrag, 40,48 %, 84 216 kr, 31 May rule', s3 === 200 && ['reduseres satsene med 12 prosent', '40,48 prosent', '84 216', 'Endres skattekortet etter utgangen av mai'].every((x) => t3.includes(x)));
}

// ---- sitemap
const sm = fs.readFileSync('out/post-sitemap.xml', 'utf8').match(new RegExp(`${URL_}</loc>\\s*<lastmod>([^<]+)`));
ok('sitemap date = updated', sm && +new Date(sm[1]) === +new Date(page.updated));
ok('page uses the data file', dataPages[page.slug] === page);

// ---- the calculator in a real browser: what it shows = lib = official
const { chromium } = await import('playwright-core');
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, isMobile: true });
await ctx.route('**/*', (r) => (r.request().url().startsWith('http://localhost:3000') ? r.continue() : r.abort()));
const g = await ctx.newPage();
const errors = []; g.on('pageerror', (e) => errors.push(e.message));
const res = await g.goto(`http://localhost:3000/${page.slug}/`, { waitUntil: 'load' });
ok('status 200', res.status() === 200);
const pos = await g.evaluate(() => ({ w: document.documentElement.scrollWidth, top: Math.round(document.querySelector('.tax-calculator').getBoundingClientRect().top), field: Math.round(document.querySelector('#monthlySalary').getBoundingClientRect().bottom) }));
ok('no sideways scroll at 375 px', pos.w <= 375, pos.w);
ok(`calculator above the fold on mobile (starts ${pos.top}, first field ends ${pos.field} of 812)`, pos.field <= 812);
let n = 0;
for (const t of [8000, 8010, 8050, 8060, 8080, 8100, 8210, 8400, 9010, 9100, 9400, 7150, 7160, 7170, 100, 101]) {
  await g.selectOption('#tableNumberSelect', String(t));
  for (const l of [20000, 40000, 55000, 90000]) { await g.fill('#monthlySalary', String(l)); const shown = Number((await g.textContent('#monthlyTax')).replace(/\D/g, '')); const key = String(t).padStart(4, '0'); n++; if (shown !== trekk(key, l)) ok(`browser ${key}/${l}`, false, `${shown} ≠ ${trekk(key, l)}`); }
}
// 2027 and other pay periods: what the browser shows = Skatteetaten's own routine (tests/golden/trekkrutine-2026-2027.json)
const rut = JSON.parse(fs.readFileSync('tests/golden/trekkrutine-2026-2027.json', 'utf8')).years;
for (const aar of [2027, 2026]) {
  await g.click(`.tt-years [data-year="${aar}"]`);
  for (const [t, periode] of [['8000', '1_MAANED'], ['8100', '14_DAGER'], ['9050', '1_UKE'], ['7300', '1_MAANED'], ['6700', '1_UKE'], ['0101', '4_DAGER'], ['8000', '1_DAG']]) {
    await g.selectOption('#periodSelect', periode); await g.selectOption('#tableNumberSelect', String(Number(t)));
    const [step, ...v] = rut[aar][t][periode];
    for (const i of [1, 3, 6]) { if (!v[i]) continue; await g.fill('#monthlySalary', String(i * step)); const shown = Number((await g.textContent('#monthlyTax')).replace(/\D/g, '')); n++; if (shown !== v[i]) ok(`browser ${aar} ${t} ${periode} ${i * step}`, false, `${shown} ≠ ${v[i]}`); }
  }
}
await g.selectOption('#periodSelect', '1_MAANED');
await g.fill('#tableSearch', '8070'); ok('table search finds 8070', (await g.inputValue('#tableNumberSelect')) === '8070');
await g.fill('#tableSearch', '');
ok(`browser: ${n} results = Skatteetaten`, true);
ok('no script errors', !errors.length, errors.join());
await g.goto(`http://localhost:3000/${page.slug}/`); await g.screenshot({ path: process.env.TEMP + '/nk-tt-fold.png' }); await g.screenshot({ path: process.env.TEMP + '/nk-tt-full.png', fullPage: true });
await g.setViewportSize({ width: 1280, height: 900 }); await g.reload(); await g.screenshot({ path: process.env.TEMP + '/nk-tt-desk.png', fullPage: true });
await b.close();
console.log(bad ? `${bad} FAILED` : 'all ok');
process.exitCode = bad ? 1 : 0;
