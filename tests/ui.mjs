// Header, search and menus by keyboard, on computer and phone, and sideways scroll on every page at computer widths.
//   node scripts/serve.mjs 3000   then   node tests/ui.mjs [--quick]      (--quick: no scroll check of all pages)
// Ads and analytics are blocked: never remove that. Exit 1 on any failure.
import fs from 'node:fs';
import { chromium } from 'playwright-core';
const BASE = 'http://localhost:3000';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
let bad = 0; const ok = (name, v, info = '') => { if (!v) bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${name} ${v ? '' : info}`); };
const context = async (width, height, phone) => {
  const c = await browser.newContext({ viewport: { width, height }, isMobile: !!phone, hasTouch: !!phone, locale: 'nb-NO' });
  await c.route('**/*', (r) => (r.request().url().startsWith(BASE) ? r.continue() : r.abort()));
  return c;
};
const path = (p) => new URL(p.url()).pathname;
const focusIs = (p, sel) => p.evaluate((s) => !!document.activeElement?.closest(s), sel);

// computer
const pc = await context(1440, 900); const p = await pc.newPage(); const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
let index = 0; p.on('request', (r) => { if (r.url().includes('search-index')) index++; });
await p.goto(BASE + '/');
ok('search list is not loaded before use', index === 0);
await p.keyboard.press('/');
ok('"/" focuses the big search box', await focusIs(p, 'form[data-search]'));
const input = p.locator(':focus');
await p.keyboard.type('lonn'); await p.waitForTimeout(400);
const options = p.locator('[role=option]:visible');
ok('"lonn" finds lønn', (await options.first().innerText()).toLowerCase().includes('lønn'), await options.allInnerTexts());
ok('at most 6 suggestions', (await options.count()) <= 6 && (await options.count()) > 0);
ok('box says it is open', (await input.getAttribute('aria-expanded')) === 'true');
await p.keyboard.press('ArrowDown');
const active = await input.getAttribute('aria-activedescendant');
ok('arrow keys mark a suggestion', !!active && (await p.locator(`#${active}`).getAttribute('aria-selected')) === 'true');
await p.keyboard.press('Escape');
ok('Esc closes the suggestions', (await options.count()) === 0);
await input.fill('tabelltrekk'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForURL('**/tabelltrekk-kalkulator/', { timeout: 5000 }).catch(() => {});
ok('Enter opens the tool', path(p) === '/tabelltrekk-kalkulator/', path(p));

const toggle = p.locator('header button[aria-expanded]:visible').first();
for (const key of ['Enter', ' ']) {
  await toggle.focus(); await p.keyboard.press(key); await p.waitForTimeout(150);
  ok(`menu opens with ${key === ' ' ? 'Space' : key}`, (await toggle.getAttribute('aria-expanded')) === 'true');
  const menu = '#' + (await toggle.getAttribute('aria-controls'));
  ok('menu has links to real pages', (await p.locator(`${menu} a[href^="/"]:visible`).count()) > 35);
  for (let i = 0; i < 70; i++) await p.keyboard.press('Tab');
  ok('focus stays in the menu', await p.evaluate((m) => !!document.activeElement.closest(m + ', header'), menu));
  await p.keyboard.press('Escape');
  ok('Esc closes it and returns focus', (await toggle.getAttribute('aria-expanded')) === 'false' && (await toggle.evaluate((e) => e === document.activeElement)));
}
await toggle.click(); await p.mouse.click(700, 890);
ok('click outside closes the menu', (await toggle.getAttribute('aria-expanded')) === 'false');

// phone
const ph = await context(375, 812, true); const m = await ph.newPage(); m.on('pageerror', (e) => errors.push(e.message));
await m.goto(BASE + '/bmi-kalkulator/');
const buttons = m.locator('header button:visible');
ok('phone: header buttons are 44 px', (await buttons.evaluateAll((b) => b.every((x) => x.offsetWidth >= 44 && x.offsetHeight >= 44))) && (await buttons.count()) >= 2);
await buttons.last().click(); await m.waitForTimeout(200);
ok('phone: menu shows the categories', (await m.locator('a[href="/kategori/skatt/"]:visible').count()) > 0);
await m.keyboard.press('Escape');
ok('phone: first field of tabelltrekk is visible without scrolling', await (async () => { await m.goto(BASE + '/tabelltrekk-kalkulator/'); const b = await m.locator('main input').first().boundingBox(); return b && b.y + b.height <= 812; })());
ok('no script errors', !errors.length, errors.join(' | '));

// sideways scroll
if (!process.argv.includes('--quick')) {
  const paths = [...new Set(['post', 'page', 'category'].flatMap((s) => [...fs.readFileSync(`out/${s}-sitemap.xml`, 'utf8').matchAll(/<loc>https:\/\/norskalkulator\.com([^<]*)<\/loc>/g)].map((x) => x[1] || '/')))];
  const c = await context(1440, 900); const wide = [];
  await Promise.all(Array.from({ length: 4 }, async () => { const g = await c.newPage(); while (paths.length) { const u = paths.shift(); await g.goto(BASE + u); for (const w of [1440, 1024, 768]) { await g.setViewportSize({ width: w, height: 900 }); const x = await g.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (x > 1) wide.push(`${u} ${w}px +${x}`); } } }));
  ok('no sideways scroll at 1440, 1024, 768', !wide.length, '\n  ' + wide.join('\n  '));
}
await browser.close(); console.log(bad ? `${bad} failed` : 'all ok'); process.exitCode = bad ? 1 : 0;
