// Extra checks of a deployed site (staging, or the real domain right after launch), on top of compare.mjs:
//   1. every post/page contains its article markup (incl. calculator <script>/<style>) byte-for-byte
//   2. every page URL without trailing slash → 301 to the URL with slash
//   3. every file in public/wp-content and public/css is served with identical bytes
//   4. X-Robots-Tag: noindex must be present on staging (*.workers.dev) and absent anywhere else
// Usage: node scripts/check-staging.mjs https://<host>
import fs from 'node:fs/promises';
import path from 'node:path';

const BASE = process.argv[2]?.replace(/\/$/, '');
if (!BASE) { console.error('usage: node scripts/check-staging.mjs https://<host>'); process.exit(2); }
const isStaging = /\.(workers|pages)\.dev$/.test(new URL(BASE).hostname);
const fails = [];
async function pool(list, fn, size = 10) { const q = [...list]; await Promise.all(Array.from({ length: size }, async () => { while (q.length) await fn(q.shift()); })); }
async function get(url, opts, tries = 3) { try { return await fetch(url, opts); } catch (e) { if (tries <= 1) throw e; await new Promise((r) => setTimeout(r, 1000)); return get(url, opts, tries - 1); } }

const entries = [];
for (const d of ['content/posts', 'content/pages', 'content/archives']) {
  for (const f of await fs.readdir(d)) entries.push(JSON.parse(await fs.readFile(path.join(d, f), 'utf8')));
}
let code = 0, slash = 0, robots = 0;
await pool(entries, async (e) => {
  const res = await get(BASE + e.path);
  const html = await res.text();
  const inner = (e.articleHtml ?? e.mainHtml);
  // the outer <article> tag is re-created by React (attribute order), so compare what is inside it
  const body = e.articleHtml ? inner.slice(inner.indexOf('>') + 1, inner.lastIndexOf('</')) : inner;
  if (html.includes(body)) code++; else fails.push(`content not byte-identical: ${e.path}`);
  const tag = /noindex/.test(res.headers.get('x-robots-tag') || '');
  if (tag === isStaging) robots++; else fails.push(`X-Robots-Tag ${tag ? 'present' : 'missing'}: ${e.path}`);
  if (e.path === '/') { slash++; return; }
  const r = await get(BASE + e.path.slice(0, -1), { redirect: 'manual' });
  if (r.status === 301 && new URL(r.headers.get('location'), BASE).pathname === e.path) slash++;
  else fails.push(`no-slash ${e.path}: ${r.status} ${r.headers.get('location')}`);
});

const files = [];
async function walk(d) { for (const f of await fs.readdir(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) await walk(p); else files.push(p); } }
await walk('public/wp-content'); await walk('public/css');
let ok = 0;
await pool(files, async (f) => {
  const url = '/' + path.relative('public', f).split(path.sep).map(encodeURIComponent).join('/');
  const r = await get(BASE + url);
  if (r.status === 200 && Buffer.compare(Buffer.from(await r.arrayBuffer()), await fs.readFile(f)) === 0) ok++;
  else fails.push(`file ${url}: ${r.status}`);
});
console.log(`content byte-identical: ${code}/${entries.length}`);
console.log(`no-slash → 301: ${slash}/${entries.length}`);
console.log(`X-Robots-Tag noindex ${isStaging ? 'present (staging)' : 'absent (live)'}: ${robots}/${entries.length}`);
console.log(`images/CSS/JS files identical: ${ok}/${files.length}`);
if (fails.length) { console.log(fails.slice(0, 20).join('\n')); process.exitCode = 1; }
