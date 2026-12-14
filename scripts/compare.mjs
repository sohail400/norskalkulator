// Compare every URL of the new site with the WordPress snapshot (baseline/). Needs the preview server running:
//   node scripts/serve.mjs 3000   then   node scripts/compare.mjs [http://localhost:3000]
//
// Pages (every HTTP 200 HTML page in baseline/crawl.json): status, <body> tag, title, description, robots,
//   canonical, prev/next, OG/Twitter/article meta, JSON-LD, H1–H6, visible text of <main> and sidebar,
//   all links (href) and images (src) in <main>, number of scripts in <main>, footer links.
// Homepage, category and author lists (new design): no page they linked to may be lost, category text unchanged.
// Redirects: every 301 in the crawl must 301 to the same final destination.
// Files: robots.txt, ads.txt, sitemaps, feed must be byte-identical.
// Writes audit/compare.json and prints a summary. Exit code 1 if anything differs.
import fs from 'node:fs/promises';
import * as cheerio from 'cheerio';
import { titles, descriptions } from '../content/site/seo-overrides.mjs';
import { dataPages, categoryPages } from '../data/pages/index.js';
import { getTool } from '../lib/tools.js';
import { unLazy, unDefer, headTags, visibleText } from './lib/snapshot.mjs';

// pages rewritten at the owner's request: content checked by their own test (tests/tabelltrekk-page.mjs), here only the shell
const REWRITTEN = new Set([...Object.keys(dataPages).map((s) => `/${s}/`), ...Object.keys(categoryPages).map((s) => `/kategori/${s}/`)]);
// pages merged into another page (owner approved 2026-12-14): they must 301 to it
const RETIRED = Object.fromEntries(Object.entries(JSON.parse(await fs.readFile('content/site/retired-pages.json', 'utf8'))).filter(([k]) => k.startsWith('/')));
const retiredTo = (p) => RETIRED[p] || RETIRED[p + '/'];
const dropRetired = (xml) => xml.replace(/[ \t]*<url>\s*<loc>https:\/\/norskalkulator\.com([^<]+)<\/loc>[\s\S]*?<\/url>\r?\n?/g, (all, p) => (RETIRED[p] ? '' : all));
// a link the old category page had to a tool that is now merged, hidden or in another category
const leftCategory = (cat, l) => { if (retiredTo(l)) return true; const t = getTool(l.slice(1, -1)); return !!t && (t.category !== cat || !!t.hidden); };
const REDIRECT_TO = JSON.parse(await fs.readFile('content/site/redirect-overrides.json', 'utf8'));
const BASE = process.argv[2] || 'http://localhost:3000';
const crawl = JSON.parse(await fs.readFile('baseline/crawl.json', 'utf8')).records;
const results = { pages: [], redirects: [], files: [] };
// run a task over a list, a few at a time (staging is remote, so one by one is slow)
async function pool(list, fn, size = 8) { const q = [...list]; await Promise.all(Array.from({ length: size }, async () => { while (q.length) await fn(q.shift()); })); }
// retry on network errors only
async function get(url, opts, tries = 3) { try { return await fetch(url, opts); } catch (e) { if (tries <= 1) throw e; await new Promise((r) => setTimeout(r, 1000)); return get(url, opts, tries - 1); } }
const failures = [];

const norm = (u) => (u || '').replace(/^https?:\/\/(www\.)?norskalkulator\.com/, '');
function facts(html) {
  const $ = cheerio.load(html);
  const main = $('main#main').first();
  // "Search-first" design (audit/REPORT.md §21): new breadcrumb, date line, table of contents and related tools around the same article
  main.find('.nk-crumbs, .rank-math-breadcrumb, .nk-toc, .nk-related-tools, .entry-header .entry-meta').remove();
  main.find('.wpcf7').remove(); // approved: no contact form on the static site (audit/REPORT.md §12)
  main.find('.comments-area').remove(); // approved: no comment form (no post has comments) (audit/REPORT.md §13)
  // approved technical SEO layer (audit/REPORT.md §18): date label, no links to the missing comment form, no self-made rating, one H1
  main.find('.nk-updated, .comments-link, .rank-math-total-wrapper').remove();
  unLazy($, main);
  unDefer($, main);
  const h = headTags($);
  return {
    bodyTag: (html.match(/<body[^>]*>/) || [''])[0].replace(/\s+/g, ' '),
    title: h.title, description: h.description, robots: h.robots, canonical: h.canonical, prev: h.prev, next: h.next,
    meta: JSON.stringify(h.meta.map((m) => JSON.stringify(m)).sort()),
    jsonld: JSON.stringify(h.jsonld.map((j) => j.json.trim())),
    headings: main.find('h1,h2,h3,h4,h5,h6').map((_, e) => (e.tagName === 'h1' && !$(e).is(main.find('h1').first()) ? 'h2' : e.tagName) + ':' + $(e).text().replace(/\s+/g, ' ').trim()).get().join('|'),
    mainText: visibleText($, main),
    links: main.find('a[href]').map((_, a) => norm(a.attribs.href)).get().join(' '),
    images: main.find('img').map((_, i) => norm(i.attribs.src)).get().join(' '),
    scripts: main.find('script:not([type="application/ld+json"])').length,
    footerLinks: $('footer.nk-footer a, .site-footer a').map((_, a) => norm((a.attribs.href || '').trim())).get(),
  };
}

// addresses that only redirect to the homepage: the homepage itself no longer links to them
const deadLinks = new Set((await fs.readFile('public/_redirects', 'utf8')).split('\n').map((l) => l.split(' ')).filter((x) => x[1] === '/').map((x) => x[0]));
const isList = (p) => p === '/' || /^\/(page|kategori|author)\//.test(p);
const wpFooter = (a) => a.footerLinks.filter((l) => l && !/generatepress\.com/.test(l)).map((l) => (l === '/category/blog/' ? '/kategori/blog/' : l));
// the category's own text; its first paragraph is now the intro above the tools, so the pieces are compared as a sorted list
const categoryText = (html, isNew) => {
  const $ = cheerio.load(html);
  if (!$('.taxonomy-description').length) return '';
  const box = isNew ? $('main .nk-ui > h1 + p').add('.taxonomy-description') : $('.taxonomy-description');
  return box.map((_, e) => $(e).find('p, li, td, th, h1, h2, h3, h4').addBack('p').map((_, x) => $(x).text().replace(/\s+/g, ' ').trim()).get()).get().filter(Boolean).sort().join('|');
};

// Any kind of <head> tag WordPress has and the new site lacks, except tags for WordPress-only features that
// don't exist on a static site (oEmbed, REST API, RSD, pingback, ?p= shortlinks, comment/category feeds, generator, preload).
const WP_ONLY = /oembed|api\.w\.org|application\/json|edituri|pingback|shortlink|generator|rel=preload/;
const kinds = (html) => {
  const $ = cheerio.load(html);
  return new Set($('head meta, head link').map((_, e) => e.tagName + ' ' + ['name', 'property', 'rel', 'type'].filter((k) => e.attribs[k]).map((k) => `${k}=${e.attribs[k].toLowerCase()}`).join(' ')).get().filter((k) => !WP_ONLY.test(k)));
};

// ---- pages
const pages = crawl.filter((r) => r.status === 200 && r.file && /\.html$/.test(r.file));
await pool(pages, async (r) => {
  const path = new URL(r.url).pathname;
  const res = await get(BASE + path, { redirect: 'manual' });
  const entry = { path, status: res.status, diffs: [] };
  if (RETIRED[path]) { if (res.status !== 301 || new URL(res.headers.get('location'), BASE).pathname !== RETIRED[path]) entry.diffs.push(`merged page: ${res.status} → ${res.headers.get('location')}, want 301 → ${RETIRED[path]}`); }
  else if (res.status !== 200) entry.diffs.push(`status ${res.status}`);
  else {
    const wpHtml = await fs.readFile(`baseline/html/${r.file}`, 'utf8');
    const newHtml = await res.text();
    const a = facts(wpHtml);
    const b = facts(newHtml);
    const baseMeta = a.meta;
    const a0 = { ...a };
    const have = kinds(newHtml);
    a.missingHeadTags = '';
    b.missingHeadTags = [...kinds(wpHtml)].filter((k) => !have.has(k)).join('; ');
    // title/description: the approved new text where there is one, otherwise exactly WordPress
    if (titles[path]) a.title = titles[path];
    if (descriptions[path]) a.description = descriptions[path];
    if (/noindex/.test(a.robots)) a.canonical ??= 'https://norskalkulator.com' + path;
    // share tags and schema are checked by scripts/audit.mjs; here: no WordPress share tag may be missing
    const keys = (j) => [...new Set(JSON.parse(j).map((x) => JSON.parse(x)).map((x) => x.property || x.name))];
    const haveMeta = new Set(keys(b.meta)); a.meta = ''; b.meta = keys(baseMeta).filter((x) => !haveMeta.has(x)).join(' '); delete a.jsonld;
    if (REWRITTEN.has(path)) for (const k of ['title', 'description', 'headings', 'mainText', 'links', 'images', 'scripts', 'meta', 'prev', 'next']) delete a[k];
    // "Time to read" label of the old text is dropped on rewritten pages
    if (REWRITTEN.has(path)) b.missingHeadTags = b.missingHeadTags.split("; ").filter((k) => !/twitter:(label|data)2/.test(k)).join("; ");
    // links in the old footer must all be in the new one (the blog link now goes straight to the blog, not through its redirect)
    const inFooter = new Set(b.footerLinks);
    a.footerLinks = ''; b.footerLinks = [...new Set(wpFooter(a0))].filter((l) => !inFooter.has(l)).join(' ');
    // homepage and lists have a new layout: every page they linked to must still be linked, and the category text must be the same
    if (isList(path)) {
      const now = new Set(b.links.split(' '));
      const want = a0.links.split(' ').filter((l) => /^\/[^/?#]+\/$/.test(l) && !deadLinks.has(l));
      for (const k of ['headings', 'mainText', 'links', 'images', 'scripts']) delete a[k];
      a.lostLinks = ''; b.lostLinks = [...new Set(want)].filter((l) => !now.has(l) && !retiredTo(l)).join(' ');
      a.categoryText = categoryText(wpHtml); b.categoryText = categoryText(newHtml, true);
      // a rewritten category (pillar page): new text; links to tools that moved category, were merged or hidden may go
      if (REWRITTEN.has(path)) { delete a.categoryText; delete b.categoryText; b.lostLinks = b.lostLinks.split(' ').filter((l) => l && !leftCategory(path.split('/')[2], l)).join(' '); }
    }
    for (const k of Object.keys(a)) if (a[k] !== b[k]) entry.diffs.push(k);
    if (entry.diffs.length) entry.detail = Object.fromEntries(entry.diffs.map((k) => [k, { wp: String(a[k]).slice(0, 300), next: String(b[k]).slice(0, 300) }]));
  }
  results.pages.push(entry);
  if (entry.diffs.length) failures.push(`${path}: ${entry.diffs.join(', ')}`);
});

// ---- redirects
async function finalHop(url) {
  let u = url;
  for (let i = 0; i < 5; i++) {
    const res = await get(u, { redirect: 'manual' });
    if (res.status < 300 || res.status >= 400) return { status: res.status, url: new URL(u).pathname };
    u = new URL(res.headers.get('location'), u).href;
  }
  return { status: 'loop', url: u };
}
await pool(crawl.filter((x) => x.status === 301), async (r) => {
  const u = new URL(r.url);
  if (u.hostname !== 'norskalkulator.com' || u.protocol !== 'https:') return; // host/http variants: Cloudflare settings (Phase 6)
  const want = retiredTo(u.pathname) || REDIRECT_TO[u.pathname] || new URL(r.location, r.url).pathname.replace(/^$/, '/');
  const wantPath = want === '' ? '/' : want;
  const first = await get(BASE + u.pathname, { redirect: 'manual' });
  const got = await finalHop(BASE + u.pathname);
  const ok = first.status === 301 && got.status === 200 && got.url === (wantPath.endsWith('/') ? wantPath : wantPath + '/');
  const isProbe = u.pathname === '/this-page-should-404-xyz/';
  const entry = { from: u.pathname, wp: wantPath, firstStatus: first.status, final: got, ok: isProbe ? first.status === 404 : ok };
  results.redirects.push(entry);
  if (!entry.ok) failures.push(`redirect ${u.pathname}: got ${first.status} → ${got.url} (${got.status}), WordPress → ${wantPath}`);
});

// ---- files
for (const [f, p] of [['robots.txt', '/robots.txt'], ['ads.txt', '/ads.txt'], ['sitemap_index.xml', '/sitemap_index.xml'], ['post-sitemap.xml', '/post-sitemap.xml'], ['page-sitemap.xml', '/page-sitemap.xml'], ['category-sitemap.xml', '/category-sitemap.xml'], ['feed.txt', '/feed/']]) {
  const res = await get(BASE + p);
  // sitemap: only the date of rewritten pages may differ
  const drop = (t) => [...REWRITTEN].reduce((x, p2) => x.replace(new RegExp(`(${p2}</loc>\\s*<lastmod>)[^<]+`), '$1'), dropRetired(f === 'sitemap_index.xml' ? t.replace(/((post|category)-sitemap\.xml<\/loc>\s*<lastmod>)[^<]+/g, '$1') : t));
  const same = res.status === 200 && drop(Buffer.from(await res.arrayBuffer()).toString('latin1')) === drop((await fs.readFile(`baseline/files/${f}`)).toString('latin1'));
  results.files.push({ path: p, identical: same });
  if (!same) failures.push(`file ${p} differs`);
}

// ---- unknown URL → real 404 (approved change)
const unk = await get(BASE + '/finnes-ikke-' + Date.now() + '/', { redirect: 'manual' });
if (unk.status !== 404) failures.push(`unknown URL returned ${unk.status}, expected 404`);

await fs.writeFile('audit/compare.json', JSON.stringify(results, null, 2));
const okPages = results.pages.filter((p) => !p.diffs.length).length;
console.log(`pages identical: ${okPages}/${results.pages.length}`);
console.log(`redirects matching WordPress: ${results.redirects.filter((r) => r.ok).length}/${results.redirects.length}`);
console.log(`files byte-identical: ${results.files.filter((f) => f.identical).length}/${results.files.length}`);
console.log(`unknown URL → ${unk.status}`);
if (failures.length) {
  const byKind = {};
  for (const p of results.pages) for (const d of p.diffs) byKind[d] = (byKind[d] || 0) + 1;
  console.log('page differences by field:', byKind);
  console.log(failures.slice(0, 40).join('\n'));
  process.exitCode = 1;
}
