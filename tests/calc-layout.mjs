// Layout check of every calculator at phone, tablet and desktop width (preview server on): node tests/calc-layout.mjs [slug …]
// Finds: parts wider than the column, input text under 16 px on phones (iPhone zooms in), text under 12 px,
// fields or buttons squeezed under 60 px wide, and labels cut off. Only localhost is loaded: no ads or tracking.
import fs from 'node:fs'; import { chromium } from 'playwright-core';
const only = process.argv.slice(2);
const slugs = only.length ? only : [...fs.readFileSync('out/post-sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/norskalkulator\.com\/([^<]+)\/<\/loc>/g)].map((m) => m[1]).filter((s) => { const h = fs.readFileSync(`out/${s}/index.html`, 'utf8'); return /<(input|select|textarea)\b/i.test(h.split("class=\"entry-content").slice(1).join("") || ""); });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const res = {};
for (const [w, h, n] of [[360, 780, 'phone'], [820, 1180, 'tablet'], [1366, 900, 'desktop']]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 900 });
  await c.route('**/*', (r) => (r.request().url().startsWith('http://localhost') ? r.continue() : r.abort()));
  const q = [...slugs];
  await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) { const s = q.shift(); const p = await c.newPage();
    try { await p.goto(`http://localhost:3000/${s}/`, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(250);
      const f = await p.evaluate((phone) => {
        const ec = document.querySelector('.entry-content'); if (!ec) return [];
        const col = ec.getBoundingClientRect(); const out = []; const seen = new Set();
        const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '');
        const vis = (e) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none'; };
        const add = (k, e, x) => { const key = k + name(e); if (!seen.has(key)) { seen.add(key); out.push(`${k} ${name(e)}${x ? ' ' + x : ''}`); } };
        const fields = [...ec.querySelectorAll('input:not([type=hidden]):not([type=radio]):not([type=checkbox]):not([type=range]),select,textarea')].filter(vis);
        // the calculator = everything up to the last field/button's top-level block
        for (const e of ec.querySelectorAll('*')) { if (!vis(e) || e.closest('pre,code,table')) continue; const r = e.getBoundingClientRect();
          if (r.right > col.right + 2 && r.width < 4000 && getComputedStyle(e).position !== 'fixed') { let a = e.parentElement, clipped = false; while (a && a !== ec) { const o = getComputedStyle(a).overflowX; if (o !== 'visible' && a.getBoundingClientRect().right <= col.right + 2) { clipped = true; break; } a = a.parentElement; } if (!clipped) add('wider', e, `+${Math.round(r.right - col.right)}px`); } }
        for (const t of ec.querySelectorAll('table')) { if (!vis(t)) continue; const r = t.getBoundingClientRect(); let a = t.parentElement, scroll = false; while (a && a !== ec.parentElement) { if (/auto|scroll/.test(getComputedStyle(a).overflowX)) { scroll = true; break; } a = a.parentElement; } if (r.right > col.right + 2 && !scroll) add('table-wider', t, `+${Math.round(r.right - col.right)}px`); }
        for (const e of fields) { const st = getComputedStyle(e); const r = e.getBoundingClientRect();
          if (phone && parseFloat(st.fontSize) < 16) add('zoom', e, st.fontSize);
          if (r.width < 60 && e.tagName !== 'SELECT') add('narrow', e, Math.round(r.width) + 'px');
          if (e.scrollWidth > e.clientWidth + 2 && e.tagName === 'SELECT') add('cut', e); }
        for (const e of ec.querySelectorAll('button,label,input[type=button],input[type=submit]')) { if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') add('cut', e); if (r.width < 40 && (e.innerText || e.value || '').trim().length > 3) add('narrow', e, Math.round(r.width) + 'px'); }
        for (const e of ec.querySelectorAll('*')) { if (!vis(e) || !e.childNodes.length || ![...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim())) continue; const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize); if (fs < 12 && cs.textTransform !== 'uppercase' && !e.closest('sup,sub,svg')) add('tiny', e, fs + 'px'); }
        return out; }, w < 500);
      if (f.length) (res[s] ??= {})[n] = f;
    } catch (e) { (res[s] ??= {})[n] = ['error ' + e.message.slice(0, 60)]; }
    await p.close(); } }));
  await c.close();
}
await b.close();
fs.writeFileSync('tests/calc-layout.json', JSON.stringify(res, null, 1));
const count = (k) => Object.values(res).filter((v) => Object.values(v).flat().some((x) => x.startsWith(k + ' '))).length;
console.log(`calculators ${slugs.length} | with findings ${Object.keys(res).length} | wider ${count('wider')} | table-wider ${count('table-wider')} | zoom ${count('zoom')} | narrow ${count('narrow')} | cut ${count('cut')} | tiny ${count('tiny')} | error ${count('error')}`);
