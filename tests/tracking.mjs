// Compare tracking/ads behaviour of the live site and the new site in a real browser.
//   node tests/tracking.mjs [--new http://localhost:3000] [--live https://norskalkulator.com]
//
// SAFETY: requests that would be counted are recorded and then BLOCKED, on both sites, so testing never adds
// visits to Google Analytics / Ahrefs and never creates AdSense impressions or clicks (invalid traffic):
//   GA hits (/g/collect), Ahrefs events, AdSense ad requests and ad frames, consent-message requests.
// Only the libraries themselves (gtag.js, adsbygoogle.js, Ahrefs analytics.js) are allowed to load.
import { chromium } from 'playwright-core';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const SITES = { live: arg('live', 'https://norskalkulator.com'), new: arg('new', 'http://localhost:3000') };
const PAGES = ['/tabelltrekk-kalkulator/', '/', '/kategori/skatt/', '/om-oss/'];
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const RECORD_AND_BLOCK = [
  ['ga-hit', /google-analytics\.com\/(g\/)?collect|analytics\.google\.com\/g\/collect|googletagmanager\.com\/.*\/collect/],
  ['ahrefs-event', /analytics\.ahrefs\.com\/api\//],
  ['adsense-ad-request', /googlesyndication\.com\/pagead\/(ads|html|show_ads_impl|managed)|googleads\.g\.doubleclick\.net|tpc\.googlesyndication|ep\d\.adtrafficquality|pagead2\.googlesyndication\.com\/getconfig/],
  ['consent-message', /fundingchoicesmessages\.google\.com/],
];
const RECORD_ONLY = [
  ['gtag-library', /googletagmanager\.com\/gtag\/js/],
  ['adsense-library', /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/],
  ['ahrefs-library', /analytics\.ahrefs\.com\/analytics\.js/],
  ['sitekit-events-script', /162e8674d8f53ce0f718c5fa410669f1\.js/],
];

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const results = {};
for (const [site, base] of Object.entries(SITES)) {
  for (const p of PAGES) {
    const ctx = await browser.newContext({ locale: 'nb-NO', timezoneId: 'Europe/Oslo' });
    const seen = {};
    const ga = [];
    const errors = [];
    await ctx.route('**/*', (route) => {
      const u = route.request().url();
      for (const [k, re] of RECORD_AND_BLOCK) if (re.test(u)) {
        seen[k] = (seen[k] || 0) + 1;
        if (k === 'ga-hit') {
          const q = new URL(u).searchParams;
          const body = route.request().postData() || '';
          const events = [q.get('en'), ...body.split('\n').map((l) => new URLSearchParams(l).get('en'))].filter(Boolean);
          ga.push({ tid: q.get('tid'), events, path: q.get('dl') ? new URL(q.get('dl')).pathname : null, title: q.get('dt') });
        }
        return route.abort();
      }
      for (const [k, re] of RECORD_ONLY) if (re.test(u)) seen[k] = (seen[k] || 0) + 1;
      return route.continue();
    });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));
    await page.goto(base + p, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(4000);
    // scroll through the page like a reader (Site Kit read_article / scroll events)
    for (let y = 0; y < 20; y++) { await page.mouse.wheel(0, 900); await page.waitForTimeout(700); }
    await page.waitForTimeout(3000);
    const state = await page.evaluate(() => ({
      gtag: typeof window.gtag,
      dataLayerConfigs: (window.dataLayer || []).filter((a) => a && a[0] === 'config').map((a) => a[1]),
      siteKitHelper: typeof window._googlesitekit?.gtagEvent,
      siteKitContentEvents: window._googlesitekit?.contentEvents || null,
      adsbygoogle: Array.isArray(window.adsbygoogle) || typeof window.adsbygoogle === 'object',
      adsenseScripts: document.querySelectorAll('script[src*="adsbygoogle.js"]').length,
      ahrefsKey: document.querySelector('script[src*="analytics.ahrefs.com"]')?.dataset.key || null,
    }));
    results[`${site} ${p}`] = { seen, ga, state, errors };
    await ctx.close();
  }
}
await browser.close();

let problems = 0;
for (const p of PAGES) {
  const a = results[`live ${p}`], b = results[`new ${p}`];
  console.log(`\n== ${p}`);
  const row = (label, x, y) => { const same = JSON.stringify(x) === JSON.stringify(y); if (!same) problems++; console.log(`${same ? 'same' : 'DIFF'}  ${label}: live=${JSON.stringify(x)} new=${JSON.stringify(y)}`); };
  row('gtag config', a.state.dataLayerConfigs, b.state.dataLayerConfigs);
  row('GA measurement IDs', [...new Set(a.ga.map((g) => g.tid))].sort(), [...new Set(b.ga.map((g) => g.tid))].sort());
  row('GA events', [...new Set(a.ga.flatMap((g) => g.events))].sort(), [...new Set(b.ga.flatMap((g) => g.events))].sort());
  row('GA page title', [...new Set(a.ga.map((g) => g.title))], [...new Set(b.ga.map((g) => g.title))]);
  row('Site Kit content events settings', a.state.siteKitContentEvents, b.state.siteKitContentEvents);
  row('Site Kit event helper', a.state.siteKitHelper, b.state.siteKitHelper);
  row('Ahrefs key', a.state.ahrefsKey, b.state.ahrefsKey);
  row('Ahrefs event sent', !!a.seen['ahrefs-event'], !!b.seen['ahrefs-event']);
  row('AdSense library loaded', !!a.seen['adsense-library'], !!b.seen['adsense-library']);
  console.log(`info  AdSense script tags: live=${a.state.adsenseScripts} new=${b.state.adsenseScripts} (approved: once)`);
  console.log(`info  AdSense ad requests (blocked): live=${a.seen['adsense-ad-request'] || 0} new=${b.seen['adsense-ad-request'] || 0}; consent requests (blocked): live=${a.seen['consent-message'] || 0} new=${b.seen['consent-message'] || 0}`);
  if (b.errors.length) { problems++; console.log(`DIFF  page errors on new site: ${b.errors.join(' ; ')}`); }
}
console.log(`\n${problems ? problems + ' differences' : 'no differences'}`);
process.exitCode = problems ? 1 : 0;
