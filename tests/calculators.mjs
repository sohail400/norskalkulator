// Golden tests for every calculator: drive each calculator in a real browser and record what it shows,
// on the live WordPress site and on the new site, then compare.
//
//   node tests/calculators.mjs record  [--base https://norskalkulator.com] [--only a,b]  → tests/golden/live.json
//   node tests/calculators.mjs check   [--base http://localhost:3000]      [--only a,b]  → tests/golden/new.json + diff
//
// Per calculator: load the page, then run 2 input scenarios (fill every visible input/select with fixed
// values, click the calculate button) and record the calculator's visible text and field values after each.
// Same conditions on both sites: Chrome, Europe/Oslo, nb-NO, clock frozen at FIXED_TIME, Math.random seeded,
// ads/analytics blocked, external price APIs answered with a fixed response.
import fs from 'node:fs/promises';
import { chromium } from 'playwright-core';

const mode = process.argv[2];
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
if (!['record', 'check'].includes(mode)) { console.error('usage: record|check [--base URL] [--only a,b]'); process.exit(2); }
const BASE = arg('base', mode === 'record' ? 'https://norskalkulator.com' : 'http://localhost:3000');
const ONLY = arg('only', '')?.split(',').filter(Boolean);
const CONCURRENCY = Number(arg('concurrency', 2));
const FIXED_TIME = new Date('2026-06-15T10:30:00+02:00');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const BLOCK = /googlesyndication|googletagmanager|google-analytics|doubleclick|fundingchoicesmessages|adtrafficquality|analytics\.ahrefs|googleadservices|gstatic\.com\/(ads|recaptcha)/;
// External data some calculators fetch: answer with a fixed response so both sites see the same data.
const FIXED_API = [
  { match: /api\.coingecko\.com\/api\/v3\/simple\/price/, body: JSON.stringify({ bitcoin: { nok: 1000000 } }) },
  { match: /api\.coinbase\.com\/v2\/prices\/[^/]+\/spot/, body: JSON.stringify({ data: { amount: '1000000.00', base: 'BTC', currency: 'NOK' } }) },
  { match: /api\.coinbase\.com\/v2\/exchange-rates/, body: JSON.stringify({ data: { currency: 'BTC', rates: { NOK: '1000000.00', USD: '100000.00', EUR: '90000.00' } } }) },
];

const calcs = JSON.parse(await fs.readFile('audit/calculators.json', 'utf8'))
  .filter((c) => !ONLY.length || ONLY.includes(c.slug));

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ locale: 'nb-NO', timezoneId: 'Europe/Oslo', viewport: { width: 1280, height: 900 } });
await context.addInitScript(() => {
  // seeded Math.random (mulberry32) so "random" calculators give the same sequence on both sites
  let s = 12345;
  Math.random = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { localStorage.clear(); } catch {}
});
await context.route('**/*', (route) => {
  const u = route.request().url();
  if (BLOCK.test(u)) return route.abort();
  const fixed = FIXED_API.find((f) => f.match.test(u));
  if (fixed) return route.fulfill({ status: 200, contentType: 'application/json', body: fixed.body, headers: { 'access-control-allow-origin': '*' } });
  return route.continue();
});

// ---- runs inside the page
function snapshot() {
  const root = document.querySelector('.entry-content') || document.querySelector('main');
  const clone = root.cloneNode(true);
  clone.querySelectorAll('script, style, noscript, .saboxplugin-wrap').forEach((e) => e.remove());
  const fields = [...root.querySelectorAll('input, select, textarea, output')]
    .map((e) => (e.type === 'checkbox' || e.type === 'radio') ? (e.checked ? '1' : '0') : (e.value ?? e.textContent ?? ''));
  const canvases = [...root.querySelectorAll('canvas')].map((c) => `${c.width}x${c.height}`);
  return { text: (root.innerText || '').replace(/\s+/g, ''), fields: fields.join(' | '), canvases: canvases.join(',') };
}

// Wait until the calculator stops changing the page (no DOM mutations for 400 ms, at most 4 s).
async function settle(page) {
  await page.evaluate(() => new Promise((resolve) => {
    let t = setTimeout(done, 400);
    const stop = setTimeout(done, 4000);
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(done, 400); });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
    function done() { mo.disconnect(); clearTimeout(stop); resolve(); }
  }), null).catch(() => {});
}

async function fill(page, scenario) {
  const root = page.locator('.entry-content').first();
  const inputs = await root.locator('input:visible, select:visible, textarea:visible').all();
  let i = 0;
  for (const el of inputs) {
    i++;
    const info = await el.evaluate((e) => ({ tag: e.tagName.toLowerCase(), type: (e.type || '').toLowerCase(), min: e.min, max: e.max, step: e.step, ph: e.placeholder, val: e.value, disabled: e.disabled || e.readOnly, name: e.name, options: e.tagName === 'SELECT' ? e.options.length : 0 }), null, { timeout: 2000 }).catch(() => null);
    if (!info) continue;
    if (info.disabled) continue;
    try {
      if (info.tag === 'select') {
        if (info.options > 1) await el.selectOption({ index: scenario === 0 ? 1 : info.options - 1 }, { timeout: 1000 });
      } else if (info.type === 'checkbox') {
        if (scenario === 1) await el.click({ timeout: 1000 });
      } else if (info.type === 'radio') {
        if (scenario === 1) await el.check({ timeout: 1000 });
      } else if (info.type === 'date') {
        await el.fill(scenario === 0 ? '2025-03-15' : '1990-11-02', { timeout: 1000 });
      } else if (info.type === 'time') {
        await el.fill(scenario === 0 ? '08:30' : '17:45', { timeout: 1000 });
      } else if (info.type === 'month') {
        await el.fill(scenario === 0 ? '2025-03' : '2024-11', { timeout: 1000 });
      } else if (['number', 'range', 'text', 'tel', ''].includes(info.type) || info.tag === 'textarea') {
        const v = valueFor(info, scenario, i);
        if (v !== null) await el.fill(String(v), { timeout: 1000 });
      }
      await settle(page);
    } catch { /* element not fillable (hidden by an earlier choice etc.): skip, same on both sites */ }
  }
}

function valueFor(info, scenario, i) {
  const num = (x) => (x !== '' && x != null && !Number.isNaN(Number(String(x).replace(/\s/g, '').replace(',', '.'))) ? Number(String(x).replace(/\s/g, '').replace(',', '.')) : null);
  const min = num(info.min), max = num(info.max), step = num(info.step) || null;
  let v;
  if (min !== null && max !== null && max > min) v = min + (max - min) * (scenario === 0 ? 0.3 : 0.7);
  else {
    const base = num(info.val) ?? num(info.ph);
    if (base === null && info.type === 'text' && info.ph && !/\d/.test(info.ph)) return null; // free text (names etc.): leave as is
    v = base !== null && base !== 0 ? base * (scenario === 0 ? 1 : 2.5) : [25, 12, 180, 75, 4, 50000][i % 6] * (scenario === 0 ? 1 : 3);
    if (min !== null && v < min) v = min;
    if (max !== null && v > max) v = max;
  }
  if (step && step > 0) v = Math.round((v - (min ?? 0)) / step) * step + (min ?? 0);
  return Math.round(v * 1000) / 1000;
}

const CALC_BTN = /beregn|regn ut|regn|kalkul|calculate|sjekk|finn|konverter|vis|oppdater|start|generer|løs|test|sammenlign|estimer|anslå|få/i;
const SKIP_BTN = /nullstill|reset|tøm|slett|kopier|copy|skriv ut|print|pdf|last ned|download|del\b|share/i;

async function clickCalc(page) {
  const root = page.locator('.entry-content').first();
  const buttons = await root.locator('button:visible, input[type=button]:visible, input[type=submit]:visible, a.button:visible, [role=button]:visible').all();
  const labels = await Promise.all(buttons.map((b) => b.evaluate((e) => (e.innerText || e.value || e.getAttribute('aria-label') || '').trim(), null, { timeout: 2000 }).catch(() => '')));
  let picks = buttons.filter((_, k) => CALC_BTN.test(labels[k]) && !SKIP_BTN.test(labels[k]));
  if (!picks.length) picks = buttons.filter((_, k) => !SKIP_BTN.test(labels[k])).slice(0, 1);
  for (const b of picks.slice(0, 3)) { try { await b.click({ timeout: 1500 }); await settle(page); } catch {} }
  return picks.length;
}

async function testOne(c, attempt = 1) {
  const page = await context.newPage();
  const errors = [];
  const dialogs = [];
  page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|ERR_BLOCKED/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  page.on('dialog', async (d) => { dialogs.push(d.message().slice(0, 200)); await d.dismiss().catch(() => {}); });
  const out = { slug: c.slug, states: [], errors, dialogs };
  try {
    await page.clock.setFixedTime(FIXED_TIME);
    const path = new URL(c.url).pathname;
    const res = await page.goto(BASE + path, { waitUntil: 'load', timeout: 45000 });
    out.status = res?.status();
    await page.waitForTimeout(800);
    await settle(page);
    out.states.push(await page.evaluate(snapshot));
    for (const scenario of [0, 1]) {
      await fill(page, scenario);
      out.clicked = await clickCalc(page);
      await settle(page);
      if (new URL(page.url()).pathname !== path) { out.navigated = new URL(page.url()).pathname + new URL(page.url()).search; break; }
      out.states.push(await page.evaluate(snapshot));
    }
  } catch (e) {
    out.failure = String(e.message).split('\n')[0];
  }
  await page.close().catch(() => {});
  if (out.failure && attempt < 2) return testOne(c, attempt + 1);
  return out;
}

const results = {};
let done = 0;
const queue = [...calcs];
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) {
    const c = queue.shift();
    results[c.slug] = await testOne(c);
    if (++done % 25 === 0) console.log(`${done}/${calcs.length}`);
  }
}));
await browser.close();

await fs.mkdir('tests/golden', { recursive: true });
const file = arg('out', `tests/golden/${mode === 'record' ? 'live' : 'new'}.json`);
const prev = ONLY.length ? JSON.parse(await fs.readFile(file, 'utf8').catch(() => '{}')) : {};
await fs.writeFile(file, JSON.stringify(Object.fromEntries(Object.entries({ ...prev, ...results }).sort()), null, 1));
console.log(`${mode}: ${Object.keys(results).length} calculators → ${file}`);

if (mode === 'check') {
  const golden = JSON.parse(await fs.readFile('tests/golden/live.json', 'utf8'));
  const report = [];
  for (const [slug, n] of Object.entries(results)) {
    const g = golden[slug];
    if (!g) { report.push({ slug, problem: 'no live recording' }); continue; }
    const problems = [];
    if (n.failure) problems.push(`failed: ${n.failure}`);
    if (n.status !== 200) problems.push(`status ${n.status}`);
    if ((g.navigated || '') !== (n.navigated || '')) problems.push(`navigation: live ${g.navigated || '-'} / new ${n.navigated || '-'}`);
    if (JSON.stringify(g.dialogs) !== JSON.stringify(n.dialogs)) problems.push('alert dialogs differ');
    const newErrors = n.errors.filter((e) => !g.errors.includes(e));
    if (newErrors.length) problems.push(`new console errors: ${newErrors.join(' ; ')}`);
    const len = Math.max(g.states.length, n.states.length);
    for (let k = 0; k < len; k++) {
      const a = g.states[k], b = n.states[k];
      if (!a || !b) { problems.push(`state ${k} missing on ${a ? 'new' : 'live'}`); continue; }
      for (const f of ['text', 'fields', 'canvases']) if (a[f] !== b[f]) problems.push(`state ${k} ${f} differs`);
    }
    if (problems.length) report.push({ slug, problems });
  }
  await fs.writeFile('tests/golden/diff.json', JSON.stringify(report, null, 2));
  const total = Object.keys(results).length;
  console.log(`identical: ${total - report.length}/${total}`);
  for (const r of report.slice(0, 60)) console.log(`- ${r.slug}: ${(r.problems || [r.problem]).join(' | ').slice(0, 300)}`);
  if (report.length) process.exitCode = 1;
}
