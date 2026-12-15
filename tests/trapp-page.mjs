// Checks the built page /trappekalkulator/ (run `npm run build` first; start the preview server for the browser part):
//   node scripts/serve.mjs 3000   then   node tests/trapp-page.mjs [--external]
// --external also opens DiBK's guidance and checks that it still says what the page says.
import fs from 'node:fs';
import * as cheerio from 'cheerio';
import page from '../data/pages/trappekalkulator.js';
import { dataPages } from '../data/pages/index.js';
import { beregn, farrestTrinn, KRAV, OPPTRINN_MAKS, OPPTRINN_620 } from '../lib/trapp.js';

const URL_ = `https://norskalkulator.com/${page.slug}/`;
const html = fs.readFileSync(`out/${page.slug}/index.html`, 'utf8');
const $ = cheerio.load(html);
const squash = (s) => String(s).replace(/[\s\u00a0]+/g, ' ').trim();
let bad = 0;
const ok = (name, cond, info = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : ' ' + info}`); if (!cond) bad++; };

// ---- head
ok('one H1 with the keyword', $('h1').length === 1 && /^trappekalkulator/i.test(squash($('h1').text())) && squash($('h1').text()) === page.h1);
ok('title < 60, keyword first', $('title').text() === page.title && page.title.length < 60 && /^trappekalkulator/i.test(page.title), page.title.length);
ok('description < 155 with "trappeformel"', $('meta[name=description]').attr('content') === page.description && page.description.length < 155 && /trappeformel/i.test(page.description), page.description.length);
ok('canonical, index', $('link[rel=canonical]').attr('href') === URL_ && !/noindex/.test($('meta[name=robots]').attr('content') || ''));
for (const k of ['og:title', 'og:description', 'og:url', 'og:image']) ok(k, !!$(`meta[property="${k}"]`).attr('content'));
const words = page.shortAnswer.split(/\s+/).length;
ok('short answer 35–80 words, shown under the H1', words >= 35 && words <= 80 && squash($('.nk-short').text()) === squash(`Kort svar: ${page.shortAnswer}`), words);

// ---- headings
const main = $('main').clone(); main.find('script,style').remove();
const heads = main.find('h1,h2,h3').map((_, e) => squash($(e).text()).toLowerCase()).get();
ok('each heading used once', new Set(heads).size === heads.length);
ok('main query in an H2', heads.some((h) => h.includes('trappeformel')));

// ---- every number in the text is calculated with lib/trapp.js or is a rule from DiBK
const hoyder = [2400, 2500, 2600, 2700, 2800, 2900, 3000, 3200];
const res = [...hoyder.map((h) => beregn({ hoyde: h, antall: farrestTrinn(h) })), beregn({ hoyde: 2700, antall: 14 }), beregn({ hoyde: 2700, antall: 16 }), beregn({ hoyde: 2700, antall: 15, lengde: 3500 }), beregn({ hoyde: 2700, antall: 15, type: 'l' })];
const r1 = (v) => Math.round(v * 10) / 10;
const calc = new Set(res.flatMap((r) => [r.n, r.n1, r.n2, r.tTot, r1(r.o), r1(r.i), r1(r.sum), Math.round(r.lengde), r1(r.lengde), r1(r.vinkel), 2 * r.o, ...r.fotavtrykk, r.bredde]).concat(hoyder, [3500, 240, 280, OPPTRINN_MAKS, OPPTRINN_620]));
const RULES = new Set([90, 180, 620, 20, 600, 640, 250, 0.25, 0.8, 0.9, 1.1, 2, 2.1, 0.1, 3.3, 2.7, 3, 12, 14, 15, 8, 9, 17, 2, 1]); // DiBK figures, § numbers, TEK17
const prose = squash(main.find('.entry-content').clone().find('.nk-tool, .saboxplugin-wrap, .nk-related, .nk-table').remove().end().find('li,p,h2,h3,td,th').append(' ').end().text()).replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
const unknown = [...new Set(prose.match(/\d+(?:,\d+)?/g))].filter((x) => { const v = Number(x.replace(',', '.')); return !calc.has(v) && !RULES.has(v); });
ok('every number in the text is calculated or a DiBK rule', !unknown.length, unknown.join(' '));
const rows = main.find('.nk-table tbody tr').map((_, r) => [$(r).find('th,td').map((_, c) => squash($(c).text())).get()]).get();
ok('table: 8 heights, fewest steps, from lib', rows.length === 8 && rows.every((row, k) => { const r = beregn({ hoyde: hoyder[k], antall: farrestTrinn(hoyder[k]) }); return Number(row[1]) === r.n && row[3] === String(r1(r.i)).replace('.', ','); }));
ok('worked example: 15 × 180, 260, 3 640, 34,7°', ['15 opptrinn på 180 mm', '260 mm', '3 640 mm', '34,7°'].every((x) => squash($('main').text()).includes(x)));

// ---- FAQ + schema
const graph = $('script[type="application/ld+json"]').map((_, s) => JSON.parse($(s).html())).get().flatMap((d) => d['@graph'] || [d]);
const type = (t) => graph.filter((n) => [].concat(n['@type']).includes(t));
const wp = type('WebPage')[0], faq = type('FAQPage')[0], crumb = type('BreadcrumbList')[0];
ok('one WebPage, WebApplication, BreadcrumbList, FAQPage', ['WebPage', 'WebApplication', 'BreadcrumbList', 'FAQPage'].every((t) => type(t).length === 1));
ok('WebPage name = H1, description = meta, published kept', wp.name === page.h1 && wp.description === page.description && wp.datePublished === '2025-12-30T17:25:41+01:00');
ok('no ratings, no HowTo', !/aggregateRating|"review"|HowTo/i.test(JSON.stringify(graph)));
ok('breadcrumb = visible', crumb.itemListElement.map((i) => i.item.name).join('›') === squash($('.nk-crumbs').text()));
ok('4–12 FAQs, word for word', faq.mainEntity.length >= 4 && faq.mainEntity.length <= 12 && faq.mainEntity.every((q, i) => squash(q.name) === squash($('.nk-faq h3').eq(i).text()) && squash(q.acceptedAnswer.text) === squash($('.nk-faq p').eq(i).text())));

// ---- links
const internal = main.find('a[href^="https://norskalkulator.com"]').map((_, a) => $(a).attr('href')).get();
ok(`internal links are real pages (${new Set(internal).size})`, internal.every((l) => fs.existsSync(`out${new URL(l).pathname}/index.html`)), internal.filter((l) => !fs.existsSync(`out${new URL(l).pathname}/index.html`)).join(' '));
ok('6 related cards', $('.nk-related-tools a').length === 6);
ok('sources are DiBK and Lovdata', page.sources.every((s) => /^https:\/\/(www\.dibk\.no|lovdata\.no)\//.test(s.url)));
if (process.argv.includes('--external')) {
  const get = async (u) => { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } }); const c = cheerio.load(await r.text()); c('script,style').remove(); return [r.status, squash(c('body').text())]; };
  const [s1, t1] = await get(page.sources[0].url);
  ok('DiBK § 12-14 still says it', s1 === 200 && ['620 mm +/- 20 mm', 'minimum 0,25 m', 'mer enn 3,3 m', 'minimum 0,80 m', 'minimum 0,90 m', 'mellom 0,8 m og 0,9 m'].every((x) => t1.includes(x)), s1);
  const [s2, t2] = await get(page.sources[1].url);
  ok('DiBK § 12-15 rekkverk 0,9 m, åpninger 0,10 m', s2 === 200 && ['minimum 0,9 m', '0,10 m'].every((x) => t2.includes(x)), s2);
}

// ---- sitemap
const sm = fs.readFileSync('out/post-sitemap.xml', 'utf8').match(new RegExp(`${URL_}</loc>\\s*<lastmod>([^<]+)`));
ok('sitemap date = updated', sm && +new Date(sm[1]) === +new Date(page.updated));
ok('page uses the data file', dataPages[page.slug] === page);

// ---- the calculator in a real browser: what it shows = lib
const { chromium } = await import('playwright-core');
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, isMobile: true });
await ctx.route('**/*', (r) => (r.request().url().startsWith('http://localhost:3000') ? r.continue() : r.abort()));
const g = await ctx.newPage();
const errors = []; g.on('pageerror', (e) => errors.push(e.message));
const st = await g.goto(`http://localhost:3000/${page.slug}/`, { waitUntil: 'load' });
ok('status 200', st.status() === 200);
const pos = await g.evaluate(() => ({ w: document.documentElement.scrollWidth, field: Math.round(document.querySelector('#tpHoyde').getBoundingClientRect().bottom) }));
ok('no sideways scroll at 375 px', pos.w <= 375, pos.w);
ok(`calculator above the fold on mobile (first field ends ${pos.field} of 812)`, pos.field <= 812);
const num = async (id) => Number((await g.textContent(id)).replace(/[^\d,]/g, '').replace(',', '.'));
const fails = async () => (await g.$$('#tpChecks tr.tp-fail')).length;
ok('default 270 cm: 15 opptrinn, 180 / 260 mm, 3,64 m, verdict ok', (await num('#tpAntall')) === 15 && (await g.textContent('#tpSub')).replace(/\s/g, ' ') === 'Opptrinn 180 mm og inntrinn 260 mm' && (await g.textContent('#tpL')).replace(/\s/g, ' ') === '3,64 m' && /Oppfyller kravene/.test(await g.textContent('#tpVerdict')));
await g.click('#tpMore summary');
let n = 0;
for (const h of [120, 240, 270, 295, 330, 360]) {
  await g.fill('#tpHoyde', String(h));
  for (const type of ['rett', 'l', 'u']) {
    await g.check(`input[name="tpType"][value="${type}"]`, { force: true });
    const shownN = await num('#tpAntall'); const r = beregn({ hoyde: h * 10, antall: shownN, type });
    n++;
    const want = Math.max(type === 'rett' ? 2 : 3, farrestTrinn(h * 10));
    if (shownN !== want || (await num('#tpL')) !== Math.round(r.lengde / 10) / 100 || (await fails()) !== r.sjekk.filter((s) => !s.ok).length) ok(`browser ${h} cm ${type}`, false, `${shownN} ${await num('#tpL')} ${r.lengde}`);
  }
}
await g.check('input[name="tpType"][value="rett"]', { force: true });
await g.fill('#tpHoyde', '270'); await g.click('#tpMinus');
ok('minus: 14 steps fails the inntrinn rule, verdict says so', (await num('#tpAntall')) === 14 && (await fails()) === 1 && /Oppfyller ikke/.test(await g.textContent('#tpVerdict')));
await g.click('#tpForeslaa'); ok('back to the suggestion', (await num('#tpAntall')) === 15);
await g.click('#tpAlt button[data-n="17"]'); ok('Velg in the table picks 17', (await num('#tpAntall')) === 17 && (await g.textContent('#tpMainLabel')) === 'Ditt valg');
await g.click('#tpPlass'); await g.fill('#tpLengde', '350');
ok('limited length 350 cm: 15 steps, inntrinn 250 mm', (await num('#tpAntall')) === 15 && /inntrinn 250 mm/.test((await g.textContent('#tpSub')).replace(/\s/g, ' ')));
await g.fill('#tpLengde', '200'); ok('too short: no suggestion, verdict fails', /Ingen antall trinn/.test(await g.textContent('#tpHint')) && /Oppfyller ikke/.test(await g.textContent('#tpVerdict')));
ok('repos field only for L/U', await g.isHidden('#tpReposGroup'));
ok(`browser: ${n} cases = lib`, true);
ok('no script errors', !errors.length, errors.join());
await b.close();
console.log(bad ? `${bad} FAILED` : 'all ok');
process.exitCode = bad ? 1 : 0;
