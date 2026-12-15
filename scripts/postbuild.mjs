// Runs automatically after `npm run build` (npm "postbuild" hook). Uses only committed files (content/),
// so it works the same on Cloudflare's build servers.
//
// For every generated page it writes:
//   1. the page's own WordPress <body ...> tag (classes like single-post, postid-1489, itemtype)
//   2. the design's CSS (app/globals.css, built by Tailwind) inside the page, and the site's script to /assets/
//   3. Site Kit content events settings + script (Google Analytics events), end of <body>
// Only these small strings are replaced; the rest of the HTML (incl. calculator code) is not touched.
import fs from 'node:fs/promises';
import path from 'node:path';
import { applySeo } from './seo-layer.mjs';
import { dataPages, categoryPages, newPages } from '../data/pages/index.js';
import { retired } from '../lib/content.js';
import { newEntries } from '../lib/new-pages.js';
import { uiScript, uiScriptPath } from '../lib/ui-script.js';
import { categories, otherCategories, categoryPath, toolPath } from '../lib/tools.js';
import { footerTools } from '../data/site.js';

const OUT = 'out';

// 2. the design's CSS, inside the page
const uiCss = new Map();
async function inlineUi(html) {
  const m = html.match(/<link rel="stylesheet" href="(\/_next\/[^"]+\.css)"[^>]*>/);
  if (!m) return html;
  if (!uiCss.has(m[1])) uiCss.set(m[1], (await fs.readFile(path.join(OUT, m[1]), 'utf8')).replace(/url\(\.\.\/media\//g, 'url(/_next/static/media/').trim());
  const style = `<style id="nk-ui">${uiCss.get(m[1])}</style>`;
  html = html.replace(m[0], '');
  return html.replace(/<\/head>/, () => style + '</head>');
}
await fs.mkdir(path.join(OUT, 'assets'), { recursive: true });
await fs.writeFile(path.join(OUT, uiScriptPath), uiScript);
let updated = 0;
const problems = [];

const sources = [];
for (const dir of ['content/posts', 'content/pages', 'content/archives']) for (const f of await fs.readdir(dir).catch(() => [])) if (f.endsWith('.json')) sources.push(path.join(dir, f));
for (const src of [...sources, ...newEntries()]) { // + brand-new pages (lib/new-pages.js)
  {
    const entry = typeof src === 'string' ? JSON.parse(await fs.readFile(src, 'utf8')) : src;
    if (retired[entry.path]) continue; // merged into another page: not built, 301 (content/site/retired-pages.json)
    const file = path.join(OUT, entry.path, 'index.html');
    let html;
    try { html = await fs.readFile(file, 'utf8'); } catch { problems.push(`missing ${file}`); continue; }

    // 1. body tag
    if (!/<body[^>]*>/.test(html)) { problems.push(`no <body> in ${file}`); continue; }
    html = html.replace(/<body[^>]*>/, () => entry.bodyTag);

    // 2. CSS
    html = await inlineUi(html);

    // 4. Site Kit content events (Google Analytics events), at the end of <body> as on WordPress
    if (entry.siteKitContentEvents && !html.includes('googlesitekit-events-provider-content-events-js')) {
      const tags = `<script id="googlesitekit-events-provider-content-events-js-before">${entry.siteKitContentEvents}</script>` +
        `<script src="/wp-content/litespeed/js/162e8674d8f53ce0f718c5fa410669f1.js" id="googlesitekit-events-provider-content-events-js" defer></script>`;
      const i = html.lastIndexOf('</body>');
      html = html.slice(0, i) + tags + html.slice(i);
    } else if (!entry.siteKitContentEvents) problems.push(`no Site Kit content events settings for ${file}`);

    // 5. technical SEO layer: meta, schema, images, labels, no unused framework code (scripts/seo-layer.mjs)
    if (!html.includes('id="nk-fixes"')) {
      try { html = applySeo(html, entry.path, entry); } catch (e) { problems.push(`seo layer failed for ${file}: ${e.message}`); }
    }

    await fs.writeFile(file, html);
    updated++;
  }
}
// 7. sitemap: pages with their own data file get the date their content last changed
const utc = (d) => new Date(d).toISOString().replace('.000Z', '+00:00');
for (const page of Object.values(dataPages)) {
  const f = path.join(OUT, 'post-sitemap.xml');
  const xml = await fs.readFile(f, 'utf8');
  const re = new RegExp(`(<loc>https://norskalkulator\\.com/${page.slug}/</loc>\\s*<lastmod>)[^<]+`);
  if (newPages[page.slug]) { // brand-new page: add it to the sitemap
    if (!re.test(xml)) await fs.writeFile(f, xml.replace(/<\/urlset>/, () => `\t<url>\n\t\t<loc>https://norskalkulator.com/${page.slug}/</loc>\n\t\t<lastmod>${utc(page.updated)}</lastmod>\n\t</url>\n</urlset>`));
  } else if (!re.test(xml)) { problems.push(`${page.slug} is not in post-sitemap.xml`); continue; } else await fs.writeFile(f, xml.replace(re, (_, a) => a + utc(page.updated)));
  const g = path.join(OUT, 'sitemap_index.xml');
  await fs.writeFile(g, (await fs.readFile(g, 'utf8')).replace(/(post-sitemap\.xml<\/loc>\s*<lastmod>)([^<]+)/, (_, a, old) => a + (new Date(old) > new Date(page.updated) ? old : utc(page.updated))));
}
// category pages with their own data file (data/pages/kategori-*.js): same, in category-sitemap.xml
for (const page of Object.values(categoryPages)) {
  const f = path.join(OUT, 'category-sitemap.xml');
  const xml = await fs.readFile(f, 'utf8');
  const re = new RegExp(`(<loc>https://norskalkulator\\.com/kategori/${page.slug}/</loc>\\s*<lastmod>)[^<]+`);
  if (!re.test(xml)) { problems.push(`kategori/${page.slug} is not in category-sitemap.xml`); continue; }
  await fs.writeFile(f, xml.replace(re, (_, a) => a + utc(page.updated)));
  const g = path.join(OUT, 'sitemap_index.xml');
  await fs.writeFile(g, (await fs.readFile(g, 'utf8')).replace(/(category-sitemap\.xml<\/loc>\s*<lastmod>)([^<]+)/, (_, a, old) => a + (new Date(old) > new Date(page.updated) ? old : utc(page.updated))));
}
// merged pages (content/site/retired-pages.json) leave the sitemaps: they 301 now
for (const name of ['post-sitemap.xml', 'page-sitemap.xml', 'category-sitemap.xml']) {
  const f = path.join(OUT, name);
  const xml = await fs.readFile(f, 'utf8');
  const out = xml.replace(/[ \t]*<url>\s*<loc>https:\/\/norskalkulator\.com([^<]+)<\/loc>[\s\S]*?<\/url>\r?\n?/g, (all, p) => (retired[p] ? '' : all));
  if (out !== xml) await fs.writeFile(f, out);
}
// 404 page
const nf = path.join(OUT, '404.html');
const strip = (h) => h.replace(/<script[^>]*src="\/_next\/[^>]*><\/script>/g, '').replace(/<link[^>]*href="\/_next\/(?![^"]*\.woff2)[^>]*>/g, '').replace(/<script>(\(self\.__next_f|self\.__next_f|\(globalThis\["TURBOPACK"\])[\s\S]*?<\/script>/g, '');
await fs.writeFile(nf, strip(await inlineUi(await fs.readFile(nf, 'utf8'))));
console.log(`postbuild: body tag and CSS set on ${updated} pages (+ 404)`);
if (problems.length) { console.error('postbuild problems:\n' + problems.join('\n')); process.exitCode = 1; }

// 6. llms.txt for AI crawlers: key pages with their final titles and descriptions
const cheerio = await import('cheerio');
const line = async (u) => { const $ = cheerio.load(await fs.readFile(path.join(OUT, u, 'index.html'), 'utf8')); return `- [${$('h1').first().text().replace(/\s+/g, ' ').trim()}](https://norskalkulator.com${u}): ${$('meta[name=description]').attr('content')}`; };
const cats = [...categories, ...otherCategories.filter((c) => c.slug === 'maltid')].map((c) => categoryPath(c.slug)); // only indexable ones
const llms = ['# Norskalkulator', '', '> Gratis norske kalkulatorer for skatt, lønn, økonomi, lån, hus og hjem, bil, helse og matematikk. Innholdet er på norsk (bokmål).', '',
  '## Kategorier', ...(await Promise.all(cats.map(line))), '', '## Populære kalkulatorer', ...(await Promise.all(footerTools.map(toolPath).map(line))), '',
  '## Om nettstedet', ...(await Promise.all(['/om-oss/', '/kontakt-oss/'].map(line))), '', '## Alle sider', '- [Sitemap](https://norskalkulator.com/sitemap_index.xml)', ''];
await fs.writeFile(path.join(OUT, 'llms.txt'), llms.join('\n').replace('](https://norskalkulator.com/sitemap_index.xml)', ': https://norskalkulator.com/sitemap_index.xml').replace('[Sitemap', 'Sitemap'));

// 7. the audit: any error fails the build, so a broken version is never deployed
if (!process.exitCode) await import('./audit.mjs');
