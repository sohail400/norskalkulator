// Download every static asset the pages reference, into public/ at the SAME URL path as on WordPress:
//   - all /wp-content/uploads/... files referenced anywhere in content/ (img src/srcset, og:image, JSON-LD, favicons, CSS)
//   - every media-library file (baseline/wp/media.json, all sizes) so old image URLs keep working
//   - GeneratePress JS (mobile menu, dropdown, back-to-top)
//   - Rank Math sitemap stylesheet (main-sitemap.xsl)
import fs from 'node:fs/promises';
import path from 'node:path';

const UA = 'Mozilla/5.0 (compatible; norskalkulator-migration-audit/1.0)';
const ORIGIN = 'https://norskalkulator.com';
const urls = new Set();

const scan = (text) => {
  for (const m of text.matchAll(/(?:https?:)?\/\/(?:www\.)?norskalkulator\.com(\/wp-content\/uploads\/[^"'\s)\\,]+)/g)) urls.add(m[1]);
  for (const m of text.matchAll(/["'(\s](\/wp-content\/uploads\/[^"'\s)\\,]+)/g)) urls.add(m[1]);
};
for (const dir of ['content/posts', 'content/pages', 'content/archives', 'content/site']) {
  for (const f of await fs.readdir(dir)) scan(await fs.readFile(path.join(dir, f), 'utf8'));
}
for (const f of await fs.readdir('public/css')) scan(await fs.readFile(path.join('public/css', f), 'utf8'));
for (const m of JSON.parse(await fs.readFile('baseline/wp/media.json', 'utf8'))) {
  urls.add(new URL(m.source_url).pathname);
  for (const s of Object.values(m.media_details?.sizes || {})) if (s.source_url) urls.add(new URL(s.source_url).pathname);
}
for (const s of ['32x32', '192x192', '180x180', '270x270']) urls.add(`/wp-content/uploads/2025/12/cropped-norskalkulator-${s}.jpg`);
for (const f of ['menu', 'dropdown-click', 'back-to-top']) urls.add(`/wp-content/themes/generatepress/assets/js/${f}.min.js`);
urls.add('/main-sitemap.xsl');
// Site Kit content-events provider (Google Analytics events: read_article, outbound/contact link clicks, pagination)
urls.add('/wp-content/litespeed/js/162e8674d8f53ce0f718c5fa410669f1.js');

let ok = 0;
const failed = [];
for (const p of [...urls].sort()) {
  const clean = decodeURIComponent(p.split('?')[0].split('#')[0]);
  const dest = path.join('public', clean);
  try { await fs.access(dest); ok++; continue; } catch {}
  const res = await fetch(ORIGIN + clean, { headers: { 'user-agent': UA } });
  if (!res.ok) { failed.push(`${res.status} ${clean}`); continue; }
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, Buffer.from(await res.arrayBuffer()));
  ok++;
}
console.log(`assets: ${ok} saved/present of ${urls.size} referenced`);
if (failed.length) console.log(`not available on the live site (${failed.length}):\n` + failed.join('\n'));
