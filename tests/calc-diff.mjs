// Compares the calculators of two preview servers (before / after a CSS change): short texts that now take more lines,
// and fields/buttons that got much narrower. node tests/calc-diff.mjs http://localhost:3001 http://localhost:3000 [slug …]
import fs from 'node:fs'; import { chromium } from 'playwright-core';
const [A, B, ...only] = process.argv.slice(2);
const slugs = only.length ? only : [...fs.readFileSync('out/post-sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/norskalkulator\.com\/([^<]+)\/<\/loc>/g)].map((m) => m[1]).filter((s) => /<(input|select|textarea)\b/i.test(fs.readFileSync(`out/${s}/index.html`, 'utf8').split('class="entry-content').slice(1).join('')));
const br = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const grab = async (c, base, s) => { const p = await c.newPage(); try { await p.goto(`${base}/${s}/`, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(250);
  return await p.evaluate(() => { const ec = document.querySelector('.entry-content'); const o = {}; let i = 0;
    for (const e of ec.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (!r.width || e.closest('table,pre,code')) continue;
      const t = [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('').trim();
      const k = e.tagName + '|' + (typeof e.className === 'string' ? e.className : '') + '|' + t.slice(0, 30) + '|' + (i++);
      if (t && t.length < 40) { const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.3; o[k] = ['t', Math.round(r.height / lh), t]; }
      else if (/^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(e.tagName) && e.type !== 'hidden') o[k] = ['f', Math.round(r.width)]; }
    return o; }); } finally { await p.close(); } };
const res = {};
for (const [w, n] of [[360, 'phone'], [820, 'tablet'], [1366, 'desktop']]) {
  const c = await br.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 500 }); await c.route('**/*', (r) => (r.request().url().startsWith('http://localhost') ? r.continue() : r.abort()));
  const q = [...slugs]; await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) { const s = q.shift(); try { const [a, b] = [await grab(c, A, s), await grab(c, B, s)]; const f = [];
    for (const k in a) { if (!b[k]) continue; const [x, y] = [a[k], b[k]];
      if (x[0] === 't' && y[1] > x[1] && !/\s/.test(x[2].trim()) ) f.push(`word split "${x[2]}" ${x[1]}->${y[1]} lines`);
      else if (x[0] === 't' && y[1] > x[1] + 1) f.push(`more lines "${x[2]}" ${x[1]}->${y[1]}`);
      else if (x[0] === 'f' && y[1] < x[1] * 0.7 && y[1] < 120) f.push(`narrower field ${x[1]}->${y[1]}px`); }
    if (f.length) (res[s] ??= {})[n] = [...new Set(f)].slice(0, 6); } catch (e) { (res[s] ??= {})[n] = ['error ' + e.message.slice(0, 50)]; } } })); await c.close(); }
await br.close(); fs.writeFileSync('tests/calc-diff.json', JSON.stringify(res, null, 1));
console.log('calculators', slugs.length, '| changed for the worse:', Object.keys(res).length); for (const [s, v] of Object.entries(res)) for (const [n, l] of Object.entries(v)) console.log(n, s, l.join(' | ').slice(0, 260));
