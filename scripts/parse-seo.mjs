// Phase 1 – extract SEO-relevant data from every saved HTML snapshot.
// Output: audit/seo.json (full detail per URL), audit/urls.csv (master inventory)
import fs from 'node:fs/promises';
import * as cheerio from 'cheerio';

const crawl = JSON.parse(await fs.readFile('baseline/crawl.json', 'utf8'));
const posts = JSON.parse(await fs.readFile('baseline/wp/posts.json', 'utf8'));
const pages = JSON.parse(await fs.readFile('baseline/wp/pages.json', 'utf8'));
const wpByLink = new Map([...posts.map((p) => [p.link, { kind: 'post', id: p.id }]), ...pages.map((p) => [p.link, { kind: 'page', id: p.id }])]);

const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
const ORIGIN = 'https://norskalkulator.com';

function classify(url, rec, $) {
  const p = new URL(url).pathname;
  if (p === '/') return 'homepage';
  if (/^\/kategori\/[^/]+\/page\/\d+\/$/.test(p)) return 'category-pagination';
  if (/^\/kategori\//.test(p)) return 'category';
  if (/^\/author\//.test(p)) return 'author-archive';
  if (/^\/page\/\d+\/$/.test(p)) return 'home-pagination';
  const wp = wpByLink.get(url);
  if (!wp) return 'other';
  const hasCalc = $('.entry-content script').length > 0 && $('.entry-content input, .entry-content select, .entry-content textarea, .entry-content button').length > 0;
  if (hasCalc) return 'calculator';
  if (wp.kind === 'page') return 'page';
  return 'article';
}

const results = [];
for (const rec of crawl.records) {
  if (rec.status !== 200 || !rec.file) continue;
  const html = await fs.readFile(`baseline/html/${rec.file}`, 'utf8');
  const $ = cheerio.load(html);
  const meta = (sel) => $(sel).attr('content') ?? null;

  const jsonld = [];
  $('script[type="application/ld+json"]').each((_, s) => {
    const raw = $(s).html();
    let types = [];
    try {
      const j = JSON.parse(raw);
      const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o['@type']) types.push([].concat(o['@type']).join('+')); if (o['@graph']) walk(o['@graph']); } };
      walk(j);
    } catch { types = ['INVALID_JSON']; }
    jsonld.push({ types, raw, class: $(s).attr('class') || null });
  });

  const internalLinks = [];
  const externalLinks = [];
  $('a[href]').each((_, a) => {
    const href = $(a).attr('href');
    let u; try { u = new URL(href, rec.url); } catch { return; }
    const area = $(a).closest('.entry-content').length ? 'content' : $(a).closest('header, nav, .main-navigation').length ? 'nav' : $(a).closest('footer.site-footer, .site-footer, #footer-widgets').length ? 'footer' : $(a).closest('.tags-links').length ? 'tags' : $(a).closest('.cat-links').length ? 'cats' : $(a).closest('aside, .widget-area, .sidebar').length ? 'sidebar' : 'other';
    const link = { href: u.href, text: clean($(a).text()).slice(0, 120), rel: $(a).attr('rel') || null, area };
    (u.hostname.endsWith('norskalkulator.com') ? internalLinks : externalLinks).push(link);
  });

  const images = [];
  $('img').each((_, i) => images.push({ src: $(i).attr('src') || null, dataSrc: $(i).attr('data-src') || null, alt: $(i).attr('alt') ?? null, width: $(i).attr('width') || null, height: $(i).attr('height') || null, area: $(i).closest('.entry-content').length ? 'content' : 'layout' }));

  const scripts = [];
  $('script[src]').each((_, s) => scripts.push($(s).attr('src')));
  const inlineJs = $('script:not([src]):not([type="application/ld+json"])').map((_, s) => $(s).html()).get().join('\n');

  const ads = {
    adsenseScript: scripts.some((s) => s.includes('adsbygoogle.js')) || /adsbygoogle\.js/.test(html),
    publisher: (html.match(/ca-pub-\d{10,20}/) || [null])[0],
    manualUnits: $('ins.adsbygoogle').map((_, e) => ({ slot: $(e).attr('data-ad-slot') || null, format: $(e).attr('data-ad-format') || null, area: $(e).closest('.entry-content').length ? 'content' : $(e).parents().first().attr('class') || 'layout' })).get(),
    autoAdsHint: /enable_page_level_ads|google_ad_client|adsbygoogle\.js\?client=/.test(html),
  };
  const tracking = {
    ga4: [...new Set(html.match(/G-[A-Z0-9]{6,12}/g) || [])],
    gtm: [...new Set(html.match(/GTM-[A-Z0-9]{4,9}/g) || [])],
    uaLegacy: [...new Set(html.match(/UA-\d{4,10}-\d{1,4}/g) || [])],
    gscVerification: meta('meta[name="google-site-verification"]'),
    cmp: [/fundingchoices/i, /cookieyes/i, /complianz/i, /cookiebot/i, /quantcast/i, /iubenda/i, /usercentrics/i, /cookie-law-info/i, /gdpr/i].filter((r) => r.test(html)).map((r) => r.source.replace(/\\|\/i/g, '')),
  };

  const content = $('.entry-content').first();
  const contentNoCalc = content.clone(); contentNoCalc.find('script, style').remove();

  results.push({
    url: rec.url,
    source: rec.source,
    sitemap: rec.sitemap || null,
    lastmod: rec.lastmod || null,
    type: classify(rec.url, rec, $),
    wp: wpByLink.get(rec.url) || null,
    lang: $('html').attr('lang') || null,
    title: clean($('title').first().text()),
    description: meta('meta[name="description"]'),
    canonical: $('link[rel="canonical"]').attr('href') || null,
    robots: meta('meta[name="robots"]'),
    og: Object.fromEntries($('meta[property^="og:"], meta[property^="article:"]').map((_, m) => [[$(m).attr('property'), $(m).attr('content')]]).get()),
    twitter: Object.fromEntries($('meta[name^="twitter:"]').map((_, m) => [[$(m).attr('name'), $(m).attr('content')]]).get()),
    hreflang: $('link[rel="alternate"][hreflang]').map((_, l) => $(l).attr('hreflang')).get(),
    prevNext: { prev: $('link[rel="prev"]').attr('href') || null, next: $('link[rel="next"]').attr('href') || null },
    h1: $('h1').map((_, h) => clean($(h).text())).get(),
    headings: $('h2, h3').map((_, h) => `${h.tagName}: ${clean($(h).text())}`).get(),
    breadcrumbs: $('.rank-math-breadcrumb').length ? clean($('.rank-math-breadcrumb').first().text()) : null,
    jsonld,
    internalLinks,
    externalLinks,
    images,
    scripts,
    ads,
    tracking,
    wordCount: clean(contentNoCalc.text()).split(' ').filter(Boolean).length,
    contentScripts: content.find('script').length,
    contentStyles: content.find('style').length,
    inlineJsBytes: inlineJs.length,
    bytes: html.length,
  });
}

await fs.mkdir('audit', { recursive: true });
await fs.writeFile('audit/seo.json', JSON.stringify(results, null, 2));

// Master inventory CSV
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const rows = [['url', 'type', 'source', 'sitemap', 'status', 'lastmod', 'title', 'description', 'canonical', 'robots', 'h1', 'schema', 'words', 'internal_links', 'images'].join(',')];
for (const r of results) rows.push([r.url, r.type, r.source, r.sitemap, 200, r.lastmod, r.title, r.description, r.canonical, r.robots, r.h1.join(' | '), [...new Set(r.jsonld.flatMap((j) => j.types))].join(' '), r.wordCount, r.internalLinks.length, r.images.length].map(esc).join(','));
for (const rec of crawl.records.filter((x) => x.status !== 200)) rows.push([rec.url, rec.status >= 300 && rec.status < 400 ? 'redirect' : 'error', rec.source, rec.sitemap || '', rec.status, '', '', '', rec.location || '', '', '', '', '', '', ''].map(esc).join(','));
await fs.writeFile('audit/urls.csv', '﻿' + rows.join('\n'));

const count = (f) => results.reduce((a, r) => ((a[f(r)] = (a[f(r)] || 0) + 1), a), {});
console.log('types', count((r) => r.type));
console.log('robots', count((r) => r.robots));
console.log('lang', count((r) => r.lang));
console.log('schema', count((r) => [...new Set(r.jsonld.flatMap((j) => j.types))].sort().join(' ')));
console.log('h1 count', count((r) => r.h1.length));
console.log('canonical self', count((r) => (r.canonical === r.url ? 'self' : r.canonical ? 'other' : 'none')));
console.log('adsense script', count((r) => r.ads.adsenseScript), 'publisher', count((r) => r.ads.publisher ? 'present' : 'none'), 'manual units', count((r) => r.ads.manualUnits.length), 'autoAdsHint', count((r) => r.ads.autoAdsHint));
console.log('ga4', count((r) => r.tracking.ga4.length ? 'yes' : 'no'), 'gtm', count((r) => r.tracking.gtm.length ? 'yes' : 'no'), 'cmp', count((r) => r.tracking.cmp.join('+') || 'none'));
console.log('breadcrumbs', count((r) => (r.breadcrumbs ? 'yes' : 'no')));
