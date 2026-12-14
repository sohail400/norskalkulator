// Runs automatically after `npm run build` (npm "postbuild" hook). Uses only committed files (content/),
// so it works the same on Cloudflare's build servers.
//
// For every generated page it writes, exactly as on WordPress:
//   0. (see addCss) a <link> to the page's own WordPress CSS
//   4. Site Kit content events settings + script (Google Analytics events), end of <body>
//   1. the page's own <body ...> tag (classes like single-post, postid-1489, right-sidebar, itemtype)
//   2. the menu highlight (e.g. "Skatt" marked current-menu-parent on tax calculators)
// Only these small strings are replaced; the rest of the HTML (incl. calculator code) is not touched.
import fs from 'node:fs/promises';
import path from 'node:path';
import { applySeo } from './seo-layer.mjs';
import { dataPages } from '../data/pages/index.js';

const OUT = 'out';
const CSS = JSON.parse(await fs.readFile('content/site/css.json', 'utf8'));

// 3. the page's own WordPress CSS, as the first stylesheet in <head>
function addCss(html, hash, file) {
  if (!hash) { problems.push(`no CSS mapped for ${file}`); return html; }
  const tag = `<link rel="stylesheet" href="/css/${hash}.css"/>`;
  if (html.includes(tag) || html.includes('id="nk-css"')) return html;
  return html.replace(/<meta charSet="utf-8"\/>/i, (m) => m + tag);
}
// 6. that CSS inside the page instead of as a separate file: nothing blocks the first paint (audit/REPORT.md §19)
const cssText = new Map();
async function inlineCss(html) {
  const m = html.match(/<link rel="stylesheet" href="\/css\/(\w+)\.css"\/>/);
  if (!m) return html;
  if (!cssText.has(m[1])) {
    const css = await fs.readFile(`public/css/${m[1]}.css`, 'utf8');
    if (/<\/style/i.test(css)) throw new Error(`/css/${m[1]}.css cannot be inlined`);
    cssText.set(m[1], css);
  }
  return html.replace(m[0], () => `<style id="nk-css">${cssText.get(m[1])}</style>`);
}
let updated = 0;
const problems = [];

for (const dir of ['content/posts', 'content/pages', 'content/archives']) {
  for (const f of await fs.readdir(dir).catch(() => [])) {
    if (!f.endsWith('.json')) continue;
    const entry = JSON.parse(await fs.readFile(path.join(dir, f), 'utf8'));
    const file = path.join(OUT, entry.path, 'index.html');
    let html;
    try { html = await fs.readFile(file, 'utf8'); } catch { problems.push(`missing ${file}`); continue; }

    // 1. body tag
    if (!/<body[^>]*>/.test(html)) { problems.push(`no <body> in ${file}`); continue; }
    html = html.replace(/<body[^>]*>/, () => entry.bodyTag);

    // 2. menu highlight, only inside the site header
    const hStart = html.lastIndexOf('<header', html.indexOf('id="masthead"'));
    const hEnd = html.indexOf('</header>', hStart);
    if (hStart < 0 || hEnd < 0) { problems.push(`no header in ${file}`); continue; }
    let header = html.slice(hStart, hEnd);
    for (const s of entry.menuState || []) {
      if (header.includes(s.to)) continue; // already applied (postbuild run twice)
      if (!header.includes(s.from)) { problems.push(`menu item not found in ${file}: ${s.from.slice(0, 60)}`); continue; }
      header = header.split(s.from).join(s.to);
    }
    html = html.slice(0, hStart) + header + html.slice(hEnd);
    html = addCss(html, CSS[entry.path], file);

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

    await fs.writeFile(file, await inlineCss(html));
    updated++;
  }
}
// 7. sitemap: pages with their own data file get the date their content last changed
const utc = (d) => new Date(d).toISOString().replace('.000Z', '+00:00');
for (const page of Object.values(dataPages)) {
  const f = path.join(OUT, 'post-sitemap.xml');
  const xml = await fs.readFile(f, 'utf8');
  const re = new RegExp(`(<loc>https://norskalkulator\\.com/${page.slug}/</loc>\\s*<lastmod>)[^<]+`);
  if (!re.test(xml)) { problems.push(`${page.slug} is not in post-sitemap.xml`); continue; }
  await fs.writeFile(f, xml.replace(re, (_, a) => a + utc(page.updated)));
  const g = path.join(OUT, 'sitemap_index.xml');
  await fs.writeFile(g, (await fs.readFile(g, 'utf8')).replace(/(post-sitemap\.xml<\/loc>\s*<lastmod>)([^<]+)/, (_, a, old) => a + (new Date(old) > new Date(page.updated) ? old : utc(page.updated))));
}
// 404 page: same CSS as the homepage
const nf = path.join(OUT, '404.html');
const strip = (h) => h.replace(/<script[^>]*src="\/_next\/[^>]*><\/script>/g, '').replace(/<link[^>]*href="\/_next\/[^>]*>/g, '').replace(/<script>(\(self\.__next_f|self\.__next_f|\(globalThis\["TURBOPACK"\])[\s\S]*?<\/script>/g, '');
await fs.writeFile(nf, await inlineCss(strip(addCss(await fs.readFile(nf, 'utf8'), CSS['/'], nf))));
console.log(`postbuild: body tag, menu state and CSS set on ${updated} pages (+ 404)`);
if (problems.length) { console.error('postbuild problems:\n' + problems.join('\n')); process.exitCode = 1; }

// 6. llms.txt for AI crawlers: key pages with their final titles and descriptions
const cheerio = await import('cheerio');
const line = async (u) => { const $ = cheerio.load(await fs.readFile(path.join(OUT, u, 'index.html'), 'utf8')); return `- [${$('h1').first().text().replace(/\s+/g, ' ').trim()}](https://norskalkulator.com${u}): ${$('meta[name=description]').attr('content')}`; };
const layout = JSON.parse(await fs.readFile('content/site/layout.json', 'utf8')).footerHtml;
const footer = [...new Set([...cheerio.load(layout)('#nk_footer_tools_grid a, #nk_footer_cat_list a').map((_, a) => new URL(a.attribs.href.trim()).pathname).get()])];
const cats = [...new Set([...footer.filter((u) => u.startsWith('/kategori/')), '/kategori/maltid/'])];
const llms = ['# Norskalkulator', '', '> Gratis norske kalkulatorer for skatt, lønn, økonomi, lån, hus og hjem, bil, helse og matematikk. Innholdet er på norsk (bokmål).', '',
  '## Kategorier', ...(await Promise.all(cats.map(line))), '', '## Populære kalkulatorer', ...(await Promise.all(footer.filter((u) => !u.startsWith('/kategori/')).map(line))), '',
  '## Om nettstedet', ...(await Promise.all(['/om-oss/', '/kontakt-oss/'].map(line))), '', '## Alle sider', '- [Sitemap](https://norskalkulator.com/sitemap_index.xml)', ''];
await fs.writeFile(path.join(OUT, 'llms.txt'), llms.join('\n').replace('](https://norskalkulator.com/sitemap_index.xml)', ': https://norskalkulator.com/sitemap_index.xml').replace('[Sitemap', 'Sitemap'));

// 7. the audit: any error fails the build, so a broken version is never deployed
if (!process.exitCode) await import('./audit.mjs');
