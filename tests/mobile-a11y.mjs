// Browser checks on every page at phone size (375x812), against the preview server:
//   sideways scroll, tap targets (44px), text contrast (WCAG AA), layout shift (CLS), page errors.
// node scripts/serve.mjs 3000   then   node tests/mobile-a11y.mjs [--base URL] [--only a,b] [--out file]
// Ads and analytics are blocked: never remove that. Writes audit/mobile-a11y.json; exit 1 on any finding.
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { inspect, pressCalculate } from './lib-inspect.mjs';
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('base', 'http://localhost:3000');
const only = arg('only', '').split(',').filter(Boolean);
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BLOCK = /googlesyndication|googletagmanager|google-analytics|doubleclick|fundingchoicesmessages|adtrafficquality|analytics\.ahrefs|googleadservices/;
const paths = [...new Set(['post', 'page', 'category'].flatMap((s) => [...fs.readFileSync(`out/${s}-sitemap.xml`, 'utf8').matchAll(/<loc>https:\/\/norskalkulator\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/')))].filter((p) => !only.length || only.some((o) => p === `/${o}/`));
const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'nb-NO', timezoneId: 'Europe/Oslo' });
await ctx.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
await ctx.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });

const merge = (a, b) => { const key = (x) => x.s + x.r + x.h + x.w; for (const k of ['tap', 'contrast']) { const have = new Set(a[k].map(key)); a[k].push(...b[k].filter((x) => !have.has(key(x)))); } a.overflow ||= b.overflow; return a; };
const res = {}; const q = [...paths]; let n = 0;
await Promise.all(Array.from({ length: 5 }, async () => { while (q.length) {
  const p = q.shift(); const page = await ctx.newPage(); const errors = []; page.on('dialog', (d) => d.dismiss().catch(() => {})); page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));
  try { await page.goto(BASE + p, { waitUntil: 'load', timeout: 45000 }); await page.waitForTimeout(500); const first = await page.evaluate(inspect); if (await page.evaluate(pressCalculate)) { await page.waitForTimeout(700); if (new URL(page.url()).pathname === p) merge(first, await page.evaluate(inspect)); } res[p] = { ...first, errors }; } catch (e) { res[p] = { failure: e.message.slice(0, 150) }; }
  await page.close(); if (++n % 50 === 0) console.log(`${n}/${paths.length}`);
} }));
await browser.close();
fs.writeFileSync(arg('out', 'audit/mobile-a11y.json'), JSON.stringify(res));
const all = Object.entries(res); const bad = (f) => all.filter(([, r]) => f(r));
console.log(`pages ${all.length} | failed to load ${bad((r) => r.failure).length} | sideways scroll ${bad((r) => r.overflow).length} | CLS > 0.01: ${bad((r) => r.cls > 0.01).length} | small tap targets ${bad((r) => r.tap?.length).length} pages | low contrast ${bad((r) => r.contrast?.length).length} pages`);
const top = (k, f) => { const m = {}; for (const [p, r] of all) for (const x of r[k] || []) { const id = f(x); (m[id] ||= new Set()).add(p); } return Object.entries(m).sort((a, b) => b[1].size - a[1].size).slice(0, Number(arg('top', 25))).map(([s, ps]) => `  ${ps.size}× ${s}  e.g. ${[...ps][0]}`).join('\n'); };
console.log('overflow:', bad((r) => r.overflow).slice(0, 30).map(([p, r]) => `${p} ${r.overflow.width} ${r.overflow.by.join(' , ')}`).join('\n  '));
console.log('CLS:', bad((r) => r.cls > 0.01).map(([p, r]) => `${p} ${r.cls}`).slice(0, 30).join(', '));
console.log('tap:\n' + top('tap', (x) => `${x.s} h${x.h}`)); console.log('contrast:\n' + top('contrast', (x) => `${x.s} ${x.r} ${x.fg} on ${x.bg}`));
if (bad((r) => r.failure || r.overflow || r.cls > 0.01 || r.tap.length || r.contrast.length).length) process.exitCode = 1;
