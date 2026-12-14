// Technical SEO/performance audit of the built site in out/. Runs after every build (postbuild) and
// exits 1 on any error, so Cloudflare does not deploy a broken build. No network, no browser.
// Browser checks (375px overflow, tap targets, contrast, CLS) are in tests/mobile-a11y.mjs.
// Usage: node scripts/audit.mjs [--report]   (--report: never fail, list everything)
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { tools, categories, allCategories, getTool, toolPath, categoryPath, searchIndex } from '../lib/tools.js';
import { footerTools, home } from '../data/site.js';

const ORIGIN = 'https://norskalkulator.com';
const OUT = 'out';
const REPORT = process.argv.includes('--report');
const EXCEPTIONS = JSON.parse(fs.readFileSync('content/site/audit-exceptions.json', 'utf8')); // { check: { path: reason } }
const issues = new Map(); // check -> [{ path, detail }]
let excused = 0;
const fail = (check, p, detail = '') => {
  if (EXCEPTIONS[check]?.[p]) { excused++; return; }
  if (!issues.has(check)) issues.set(check, []);
  issues.get(check).push({ path: p, detail: String(detail).slice(0, 160) });
};
const norm = (s) => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ').trim();
const squash = (s) => cheerio.load(`<i>${s ?? ''}</i>`)('i').text().replace(/[\s ​]+/g, '').toLowerCase();

// ---- pages
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!/^(_next|wp-content|css|fonts|assets)$/.test(f.name)) walk(p); } else if (f.name === 'index.html') files.push(p); } })(OUT);
const toPath = (f) => '/' + path.relative(OUT, path.dirname(f)).split(path.sep).filter(Boolean).map((s) => s + '/').join('');
const pages = new Map();
for (const f of files) { const p = toPath(f); if (p !== '/feed/' && p !== '/404/' && p !== '/_not-found/') pages.set(p, fs.readFileSync(f, 'utf8')); }

const redirects = new Map(fs.readFileSync(`${OUT}/_redirects`, 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/)).map(([a, b]) => [a, b]));
const titles = new Map(), descs = new Map(), indexable = new Set(), ids = new Map();

for (const [p, html] of pages) {
  const $ = cheerio.load(html);
  const url = ORIGIN + p;
  const noindex = /noindex/.test($('meta[name=robots]').attr('content') || '');
  if (!noindex) indexable.add(p);
  ids.set(p, new Set($('[id]').map((_, e) => e.attribs.id).get()));

  // 1. canonical
  const canon = $('link[rel=canonical]');
  if (canon.length !== 1) fail('canonical-count', p, canon.length);
  else if (canon.attr('href') !== url) fail('canonical-not-self', p, canon.attr('href'));

  // 3. meta
  const title = $('head title').text();
  if ($('head title').length !== 1 || !title) fail('title-missing', p);
  if ([...title].length >= 60) fail('title-too-long', p, `${[...title].length}: ${title}`);
  if (!noindex) titles.set(title, (titles.get(title) || []).concat(p));
  const desc = $('meta[name=description]').attr('content') || '';
  if (!desc) fail('description-missing', p);
  else { if ([...desc].length >= 155) fail('description-too-long', p, `${[...desc].length}: ${desc}`); if (!noindex) descs.set(desc, (descs.get(desc) || []).concat(p)); }
  const h1 = $('h1');
  if (h1.length !== 1) fail('h1-count', p, `${h1.length}: ${h1.map((_, e) => norm($(e).text())).get().join(' | ')}`);
  for (const k of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image']) if (!$(`meta[property="${k}"]`).attr('content')) fail('og-missing', p, k);
  for (const k of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) if (!$(`meta[name="${k}"]`).attr('content')) fail('twitter-missing', p, k);
  if (Number($('meta[property="og:image:width"]').attr('content')) < 1200 || !$('meta[property="og:image:width"]').length) fail('og-image-small', p, $('meta[property="og:image"]').attr('content'));
  const og = $('meta[property="og:image"]').attr('content');
  if (og?.startsWith(ORIGIN) && !fs.existsSync(path.join(OUT, decodeURIComponent(new URL(og).pathname)))) fail('og-image-404', p, og);
  if (!$('html').attr('lang')) fail('lang-missing', p);
  if (!$('meta[name=viewport]').length) fail('viewport-missing', p);

  // 4. schema
  const nodes = [];
  $('script[type="application/ld+json"]').each((_, s) => {
    let j; try { j = JSON.parse($(s).html()); } catch (e) { return fail('schema-invalid-json', p, e.message); }
    for (const o of [].concat(j)) for (const n of o['@graph'] || [o]) nodes.push(n);
  });
  const is = (n, t) => [].concat(n['@type'] || []).includes(t);
  const WEB = ['WebPage', 'CollectionPage', 'ProfilePage', 'AboutPage', 'ContactPage'];
  const wps = nodes.filter((n) => WEB.some((t) => is(n, t)));
  const h1t = norm(h1.first().text());
  if (wps.length !== 1) fail('schema-webpage-count', p, wps.length);
  else { if (squash(wps[0].name) !== squash(p === '/' || p === '/page/2/' ? title : h1t)) fail('schema-webpage-name', p, `${wps[0].name} ≠ ${h1t}`); if (wps[0].url !== url) fail('schema-webpage-url', p, wps[0].url); }
  if (p === '/' && !nodes.some((n) => is(n, 'Organization'))) fail('schema-organization', p);
  (function scan(v, k) { if (!v || typeof v !== 'object') return; if (!Array.isArray(v) && [].concat(v['@type'] || []).some((t) => /^(Aggregate)?Rating$|^Review$/.test(t))) fail('schema-rating', p, k + ' ' + JSON.stringify(v)); for (const [kk, c] of Object.entries(v)) scan(c, kk); })(nodes, '');
  const crumbsV = $('nav[aria-label="breadcrumbs"]').first();
  if (p !== '/' && p !== '/page/2/' && !crumbsV.length) fail('breadcrumb-missing', p);
  const bl = nodes.filter((n) => is(n, 'BreadcrumbList'));
  if (bl.length > 1) fail('schema-breadcrumb-count', p, bl.length);
  if (crumbsV.length) {
    const vis = crumbsV.find('a, .last').map((_, e) => squash($(e).text())).get().join('>');
    const sch = (bl[0]?.itemListElement || []).map((i) => squash(i.name ?? i.item?.name)).join('>');
    if (vis !== sch) fail('schema-breadcrumb-mismatch', p, `${vis} ≠ ${sch}`);
  }
  // FAQ: each question and answer must be on the page, word for word
  const vis$ = cheerio.load(html); vis$('script, style, noscript').remove(); const text = squash(vis$('main').html());
  const visText = vis$('main').text().replace(/[\s ​]+/g, '').toLowerCase();
  const faqs = nodes.filter((n) => is(n, 'FAQPage'));
  if (faqs.length > 1) fail('schema-faq-count', p, faqs.length);
  for (const f of faqs) for (const q of [].concat(f.mainEntity || [])) {
    if (!visText.includes(squash(q.name))) fail('schema-faq-question-not-visible', p, norm(q.name));
    else if (!visText.includes(squash([].concat(q.acceptedAnswer)[0]?.text))) fail('schema-faq-answer-not-visible', p, norm(q.name));
  }

  if (/\bcategory-blog\b/.test($('article.post').first().attr('class') || '') && p !== '/kategori/blog/' && p.split('/').length === 3 && !nodes.some((n) => is(n, 'Article') || is(n, 'BlogPosting'))) fail('schema-article', p);

  // 5. speed
  $('head link[rel="stylesheet"]').each((_, l) => fail('css-render-blocking', p, l.attribs.href));
  $('script[src]').each((_, s) => { if (s.attribs.async === undefined && s.attribs.defer === undefined && s.attribs.type !== 'module') fail('script-render-blocking', p, s.attribs.src); });
  if (/\/_next\/static\/(?!media\/)/.test(html)) fail('unused-framework-js', p);
  $('link[href*="fonts.googleapis"], link[href*="fonts.gstatic"]').each((_, l) => fail('font-not-self-hosted', p, l.attribs.href));
  if (/@import[^;]*fonts\.googleapis/.test(html)) fail('font-not-self-hosted', p, '@import');
  $('img').each((i, e) => {
    const a = e.attribs;
    if (!a.width || !a.height) fail('img-no-dimensions', p, a.src);
    if (a.alt === undefined) fail('img-no-alt', p, a.src);
    if ($(e).closest('main, footer').length && a.loading !== 'lazy' && a.fetchpriority !== 'high') fail('img-not-lazy', p, a.src);
    if (/^http:/.test(a.src || '')) fail('mixed-content', p, a.src);
    const u = a.src && new URL(a.src, url);
    if (u && u.origin === ORIGIN) { if (!fs.existsSync(path.join(OUT, decodeURIComponent(u.pathname)))) fail('img-404', p, a.src); else if (/\.(jpe?g|png)$/i.test(u.pathname) && fs.existsSync(path.join(OUT, decodeURIComponent(u.pathname) + '.webp')) && !$(e).parent('picture').length) fail('img-old-format', p, a.src); }
  });

  // 6. accessibility (static part)
  $('input, select, textarea').each((_, e) => {
    const a = e.attribs; if (['hidden', 'submit', 'button', 'reset', 'image'].includes(a.type)) return;
    const named = a['aria-label']?.trim() || a['aria-labelledby'] || a.title?.trim() || $(e).closest('label').text().trim() || (a.id && $('label').filter((_, l) => l.attribs.for === a.id).length);
    if (!named) fail('input-no-label', p, $.html(e).slice(0, 120));
  });
  $('button').each((_, e) => { if (!$(e).text().trim() && !e.attribs['aria-label'] && !e.attribs.title && !$(e).find('img[alt]').length) fail('button-no-name', p, $.html(e).slice(0, 100)); });

  // 7. date
  const isPost = fs.existsSync(`content/posts/${p.split('/')[1]}.json`) && p.split('/').length === 3;
  if (isPost && !$('main time[datetime]').length) fail('date-not-visible', p);
}
for (const [t, ps] of titles) if (ps.length > 1) fail('title-duplicate', ps[0], `${t}: ${ps.join(' ')}`);
for (const [t, ps] of descs) if (ps.length > 1) fail('description-duplicate', ps[0], ps.join(' '));

// 2. internal links: must lead to a page, a file or (kept from WordPress) a redirect
let viaRedirect = 0;
for (const [p, html] of pages) {
  const $ = cheerio.load(html);
  $('a[href]').each((_, a) => {
    let u; try { u = new URL(a.attribs.href, ORIGIN + p); } catch { return; }
    if (!/^(www\.)?norskalkulator\.com$/.test(u.hostname) || !/^https?:$/.test(u.protocol)) return;
    const d = u.pathname;
    if (pages.has(d) || d === '/feed/') { if (u.hash.length > 1 && pages.has(d) && !ids.get(d).has(decodeURIComponent(u.hash.slice(1)))) fail('link-broken-anchor', p, a.attribs.href); return; }
    if (redirects.has(d.replace(/%[0-9a-f]{2}/gi, (c) => c.toUpperCase()))) { viaRedirect++; return; }
    if (!fs.existsSync(path.join(OUT, decodeURIComponent(d)))) fail('link-broken', p, a.attribs.href);
  });
}

// data/tools.js and data/categories.js: every entry is an indexable page, and no calculator is missing
for (const t of tools) if (!indexable.has(toolPath(t.slug))) fail('tool-not-a-page', toolPath(t.slug));
for (const c of allCategories) if (!pages.has(categoryPath(c.slug))) fail('category-not-a-page', categoryPath(c.slug));
for (const s of [...categories.flatMap((c) => c.top), ...footerTools, ...home.chips.map((c) => c[1])]) if (!getTool(s)) fail('unknown-tool', s);
const RETIRED = JSON.parse(fs.readFileSync('content/site/retired-pages.json', 'utf8')); // merged pages: 301, not built
for (const f of fs.readdirSync('content/posts')) { const s = f.slice(0, -5); if (RETIRED[`/${s}/`]) continue; if (!getTool(s) && !/\bcategory-blog\b/.test(fs.readFileSync(`content/posts/${f}`, 'utf8'))) fail('tool-not-in-data', s); }
if (JSON.stringify(searchIndex()) !== fs.readFileSync(`${OUT}/search-index.json`, 'utf8')) fail('search-index-old', '/search-index.json');

// 2. robots, sitemap, 404
const robots = fs.readFileSync(`${OUT}/robots.txt`, 'utf8');
if (/^Disallow:\s*\/\s*$/m.test(robots)) fail('robots-blocks-site', '/robots.txt');
const smUrl = robots.match(/^Sitemap:\s*(\S+)/m)?.[1];
const locs = new Set();
const readMap = (u) => { const f = path.join(OUT, new URL(u).pathname); if (!fs.existsSync(f)) return fail('sitemap-404', u); const x = cheerio.load(fs.readFileSync(f, 'utf8'), { xml: true }); x('sitemap > loc').each((_, l) => readMap(x(l).text())); x('url').each((_, n) => { const loc = x(n).children('loc').text(), lm = x(n).children('lastmod').text(), q = new URL(loc).pathname; locs.add(q); if (!pages.has(q)) fail('sitemap-not-a-page', q); else if (!indexable.has(q)) fail('sitemap-noindex-page', q); if (!lm || !(new Date(lm) <= Date.now() + 864e5)) fail('sitemap-lastmod', q, lm); }); };
if (!smUrl) fail('robots-no-sitemap', '/robots.txt'); else readMap(smUrl);
for (const p of indexable) if (!locs.has(p) && !/\/page\/\d+\/$/.test(p)) fail('sitemap-missing-page', p);
if (!/noindex/.test(cheerio.load(fs.readFileSync(`${OUT}/404.html`, 'utf8'))('meta[name=robots]').attr('content') || '')) fail('404-indexable', '/404.html');
// 5. fonts
for (const f of fs.existsSync(`${OUT}/css`) ? fs.readdirSync(`${OUT}/css`) : []) { const c = fs.readFileSync(`${OUT}/css/${f}`, 'utf8'); for (const m of c.matchAll(/@font-face\s*{[^}]*}/g)) { if (!/font-display:\s*swap/.test(m[0])) fail('font-no-swap', `/css/${f}`); if (/url\(["']?(https?:)?\/\/(?!norskalkulator)/.test(m[0])) fail('font-not-self-hosted', `/css/${f}`); } }
// 7. llms.txt
if (!fs.existsSync(`${OUT}/llms.txt`)) fail('llms-missing', '/llms.txt');
else for (const m of fs.readFileSync(`${OUT}/llms.txt`, 'utf8').matchAll(/\]\((https:\/\/norskalkulator\.com[^)]*)\)/g)) if (!indexable.has(new URL(m[1]).pathname)) fail('llms-bad-link', m[1]);

const total = [...issues.values()].reduce((n, l) => n + l.length, 0);
console.log(`audit: ${pages.size} pages (${indexable.size} indexable), ${total} errors, ${excused} listed exceptions, ${viaRedirect} links via kept redirects`);
for (const [c, l] of [...issues].sort((a, b) => b[1].length - a[1].length)) { console.log(`✗ ${c}: ${l.length} (${new Set(l.map((x) => x.path)).size} pages)`); for (const x of l.slice(0, 2)) console.log(`    ${x.path}  ${x.detail}`); }
fs.writeFileSync('audit/last-audit.json', JSON.stringify(Object.fromEntries(issues), null, 1));
if (total && !REPORT) process.exitCode = 1;
