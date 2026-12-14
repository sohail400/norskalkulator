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
const CONCURRENCY = Number(arg('concurrency', 3));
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
  let s = 12345;
  const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Math.random = rnd;
  crypto.getRandomValues = (arr) => { for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(rnd() * 4294967296); return arr; };
  window.__reseed = () => { s = 12345; };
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

// Wait until the visible state is the same 3 times in a row, 250 ms apart (max 8 s): count-up animations finish.
async function stableSnapshot(page) {
  let prev = null, same = 0, snap = null;
  for (let i = 0; i < 32; i++) {
    snap = await page.evaluate(snapshot);
    const k = JSON.stringify(snap);
    same = k === prev ? same + 1 : 0;
    prev = k;
    if (same >= 2) return snap;
    await page.waitForTimeout(250);
  }
  return snap;
}

// Runs inside the page: fill every visible field, then click the calculate button(s). The element list is taken
// once, values are set directly and clicks are dispatched directly, so the sequence is the same on every run.
async function drive({ scenario, calcRe, skipRe }) {
  window.__reseed();
  const root = document.querySelector('.entry-content') || document.querySelector('main');
  const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const num = (x) => { const t = String(x ?? '').replace(/\s/g, '').replace(',', '.'); return t !== '' && !Number.isNaN(Number(t)) ? Number(t) : null; };
  const set = (e, v) => {
    const proto = e.tagName === 'SELECT' ? HTMLSelectElement : e.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(e, v);
    for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true }));
  };
  // original values, so scenario 2 does not depend on what scenario 1 left behind
  if (!window.__orig) window.__orig = new Map();
  const fields = [...root.querySelectorAll('input, select, textarea')].filter(shown);
  let i = 0;
  for (const e of fields) {
    i++;
    if (!e.isConnected || !shown(e) || e.disabled || e.readOnly) continue;
    if (!window.__orig.has(e)) window.__orig.set(e, e.value);
    const type = (e.type || '').toLowerCase();
    if (e.tagName === 'SELECT') { if (e.options.length > 1) { e.selectedIndex = scenario === 0 ? 1 : e.options.length - 1; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); } }
    else if (type === 'checkbox') { if (scenario === 1) e.click(); }
    else if (type === 'radio') { if (scenario === 1) e.click(); }
    else if (type === 'date') set(e, scenario === 0 ? '2025-03-15' : '1990-11-02');
    else if (type === 'time') set(e, scenario === 0 ? '08:30' : '17:45');
    else if (type === 'month') set(e, scenario === 0 ? '2025-03' : '2024-11');
    else if (['number', 'range', 'text', 'tel', ''].includes(type) || e.tagName === 'TEXTAREA') {
      const min = num(e.min), max = num(e.max), step = num(e.step);
      let v;
      if (min !== null && max !== null && max > min) v = min + (max - min) * (scenario === 0 ? 0.3 : 0.7);
      else {
        const base = num(window.__orig.get(e)) ?? num(e.placeholder);
        if (base === null && type === 'text' && e.placeholder && !/\d/.test(e.placeholder)) continue; // names etc.
        v = base ? base * (scenario === 0 ? 1 : 2.5) : [25, 12, 180, 75, 4, 50000][i % 6] * (scenario === 0 ? 1 : 3);
        if (min !== null && v < min) v = min;
        if (max !== null && v > max) v = max;
      }
      if (step && step > 0) v = Math.round((v - (min ?? 0)) / step) * step + (min ?? 0);
      set(e, String(Math.round(v * 1000) / 1000));
    } else continue;
    await pause(40);
  }
  const label = (e) => (e.innerText || e.value || e.getAttribute('aria-label') || '').trim();
  const calc = new RegExp(calcRe, 'i'), skip = new RegExp(skipRe, 'i');
  const buttons = [...root.querySelectorAll('button, input[type=button], input[type=submit], [role=button]')].filter((e) => shown(e) && !skip.test(label(e)));
  let picks = buttons.filter((e) => calc.test(label(e)));
  if (!picks.length) picks = buttons.slice(0, 1);
  picks = picks.slice(0, 3);
  const clicked = picks.map(label);
  for (const e of picks) { if (e.isConnected) e.click(); await pause(400); }
  return clicked;
}

const CALC_BTN = 'beregn|regn ut|regn|kalkul|calculate|sjekk|finn|konverter|vis|oppdater|start|generer|løs|test|sammenlign|estimer|anslå|få';
const SKIP_BTN = 'nullstill|reset|tøm|slett|kopier|copy|skriv ut|print|pdf|last ned|download|del\\b|share';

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
    await page.waitForTimeout(1200); // deferred scripts on the live site
    out.states.push(await stableSnapshot(page));
    for (const scenario of [0, 1]) {
      (out.clicked ||= []).push(await page.evaluate(drive, { scenario, calcRe: CALC_BTN, skipRe: SKIP_BTN }));
      if (new URL(page.url()).pathname !== path) { out.navigated = new URL(page.url()).pathname + new URL(page.url()).search; break; }
      out.states.push(await stableSnapshot(page));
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
      const same = (v) => String(v ?? '').toLowerCase(); // the design shows some WordPress capitals as normal letters (CSS only)
      for (const f of ['text', 'fields', 'canvases']) if (same(a[f]) !== same(b[f])) problems.push(`state ${k} ${f} differs`);
    }
    if (problems.length) report.push({ slug, problems });
  }
  await fs.writeFile('tests/golden/diff.json', JSON.stringify(report, null, 2));
  const total = Object.keys(results).length;
  console.log(`identical: ${total - report.length}/${total}`);
  for (const r of report.slice(0, 60)) console.log(`- ${r.slug}: ${(r.problems || [r.problem]).join(' | ').slice(0, 300)}`);
  if (report.length) process.exitCode = 1;
}
