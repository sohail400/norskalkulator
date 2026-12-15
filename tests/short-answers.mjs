// Checks that every number in content/site/short-answers.json is what the page's own calculator shows
// for the inputs named in the sentence. Preview server on: node scripts/serve.mjs 3000, then node tests/short-answers.mjs
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const SHORT = JSON.parse(fs.readFileSync('content/site/short-answers.json', 'utf8'));
const set = async (p, sel, v) => { await p.fill(sel, v); await p.dispatchEvent(sel, 'input'); await p.dispatchEvent(sel, 'change'); };
const INPUTS = { // the inputs each sentence describes; pages missing here use the calculator's own defaults
  '/skattekalkulator/': async (p) => { await set(p, '#sk_income', '600000'); await p.click('#sk_calc_btn'); },
  '/skattekalkulator-pensjonist/': async (p) => { await set(p, '#spInntektInput', '400000'); await p.click('#spBeregnKnapp'); },
  '/minstepensjon-kalkulator/': async (p) => { await p.selectOption('#gpk-satsgruppe', 'hoy'); await set(p, '#gpk-trygdetid-num', '40'); await set(p, '#gpk-inntektspensjon-num', '0'); },
  '/ufoeretrygd-kalkulator/': async (p) => { await set(p, '#ut-income', '400000'); },
  '/dagpengekalkulator-2026/': async (p) => { await set(p, '#dpk-i12-input', '640000'); },
  '/feriepengekalkulator/': async (p) => { await set(p, '#fp-grunnlag-input', '500000'); },
  '/formuesskatt-kalkulator/': async (p) => { for (const [k, v] of [['#fs-primaerbolig', '6000000'], ['#fs-sekundaerbolig', '0'], ['#fs-aksjer', '1000000'], ['#fs-bankinnskudd', '1500000'], ['#fs-annen-formue', '0'], ['#fs-gjeld', '0']]) await set(p, k, v); },
  '/bostoette-kalkulator/': async (p) => { await set(p, '#bs-boutgift-input', '8300'); await set(p, '#bs-inntekt-input', '250000'); await p.selectOption('#bs-personer', '1'); await p.selectOption('#bs-bosted', 'andre'); },
  '/omregistreringsavgift-kalkulator/': async (p) => { await p.selectOption('#or-type', 'personbil'); await p.selectOption('#or-aar', '4-11'); await set(p, '#or-vekt-input', '1400'); },
  '/renters-rente-kalkulator/': async (p) => { await set(p, '#start-amount', '100000'); await set(p, '#monthly', '1000'); await set(p, '#years', '10'); await set(p, '#return', '5'); await p.click('#calculate-btn'); },
  '/prisindeks-kalkulator/': async (p) => { await set(p, '#pi_belop', '10000'); await p.selectOption('#pi_fra_aar', '2010'); await p.selectOption('#pi_til_aar', '2025'); await p.click('main .entry-content button:has-text("Beregn")'); },
  '/kpi-kalkulator-inflasjonskalkulator-for-norge/': async (p) => { await set(p, '#inf-amount-input', '20000'); await set(p, '#inf-fromyear-input', '2010'); await set(p, '#inf-toyear-input', '2024'); await set(p, '#inf-rate-input', '2.5'); },
};
// a number is 1–3 digits followed by groups of 3 (Norwegian thousands separator: space, no-break space or narrow no-break space), or plain digits
const nums = (s) => (String(s).match(/\b(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:,\d+)?\b/g) || []).map((n) => n.replace(/[ \u00a0\u202f]/g, '')).filter((n) => n.length > 1 || /,/.test(n));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
let bad = 0;
for (const [path, text] of Object.entries(SHORT)) {
  const page = await browser.newPage();
  await page.route(/googlesyndication|googletagmanager|ahrefs|doubleclick/, (r) => r.abort());
  await page.goto('http://localhost:3000' + path);
  await page.waitForTimeout(400);
  if (!INPUTS[path]) { console.log('✗ no inputs defined for', path); bad++; continue; }
  await INPUTS[path](page);
  await page.waitForTimeout(800);
  const shown = await page.evaluate(() => { const c = document.querySelector('main .entry-content'); return [...c.querySelectorAll('*')].filter((e) => e.offsetParent && !e.closest('style,script')).map((e) => (e.matches('input') ? e.value : e.innerText)).join(' '); });
  const have = new Set(nums(shown));
  const missing = nums(text).filter((n) => !have.has(n));
  console.log(missing.length ? `✗ ${path}: not shown by the calculator: ${missing.join(', ')}` : `ok ${path}`);
  bad += missing.length ? 1 : 0;
  await page.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
