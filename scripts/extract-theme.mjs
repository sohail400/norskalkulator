// Copy the WordPress CSS into the project, unchanged, PER PAGE.
// WordPress loads block CSS (lists, tables, images, groups...) only on pages that use those blocks, and
// GeneratePress's inline CSS differs by layout (e.g. content width 70% on the 9 pages with a sidebar).
// So each page gets exactly the CSS blocks its WordPress version has, in the same <head> order.
//
// Output:
//   public/css/<hash>.css     one file per distinct combination (pages with the same CSS share a file)
//   content/site/css.json     { "<url path>": "<hash>" }  → scripts/postbuild.mjs links it in each page's <head>
//   styles/wp/<id>.css        the 4 shared stylesheets as downloaded (for reference)
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import * as cheerio from 'cheerio';

const UA = 'Mozilla/5.0 (compatible; norskalkulator-migration-audit/1.0)';
const crawl = JSON.parse(await fs.readFile('baseline/crawl.json', 'utf8')).records
  .filter((r) => r.status === 200 && r.file && r.file.endsWith('.html'));

await fs.mkdir('styles/wp', { recursive: true });
await fs.rm('public/css', { recursive: true, force: true });
await fs.mkdir('public/css', { recursive: true });

const sheetCache = new Map(); // href → css
async function sheet(href, id) {
  if (!sheetCache.has(href)) {
    const res = await fetch(href, { headers: { 'user-agent': UA } });
    if (!res.ok) throw new Error(`${res.status} ${href}`);
    const css = await res.text();
    sheetCache.set(href, css);
    await fs.writeFile(`styles/wp/${id}.css`, css);
  }
  return sheetCache.get(href);
}

const map = {};
const bundles = new Map(); // hash → { css, pages }
for (const r of crawl) {
  const $ = cheerio.load(await fs.readFile(`baseline/html/${r.file}`, 'utf8'));
  const parts = [];
  // Exact <head> order (cascade order matters). litespeed-ccss is LiteSpeed's generated "critical CSS",
  // a duplicate subset of the full stylesheets, so it is skipped.
  for (const el of $('head style, head link[as="style"], head link[rel="stylesheet"]').toArray()) {
    const id = el.attribs.id || 'inline';
    if (id === 'litespeed-ccss') continue;
    if (el.tagName === 'style') parts.push(`/* ===== ${id} (inline) ===== */\n${$(el).html()}`);
    else parts.push(`/* ===== ${id} ===== */\n${await sheet(el.attribs.href, id)}`);
  }
  const css = parts.join('\n\n');
  const hash = crypto.createHash('sha256').update(css).digest('hex').slice(0, 12);
  if (!bundles.has(hash)) { bundles.set(hash, { css, pages: 0 }); await fs.writeFile(`public/css/${hash}.css`, css); }
  bundles.get(hash).pages++;
  map[new URL(r.url).pathname] = hash;
}
await fs.writeFile('content/site/css.json', JSON.stringify(map, null, 1));
console.log(`CSS for ${Object.keys(map).length} pages in ${bundles.size} distinct files:`,
  [...bundles].map(([h, b]) => `${h} (${b.pages} pages)`).join(', '));
