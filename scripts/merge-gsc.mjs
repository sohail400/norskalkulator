// Phase 1 – merge the Google Search Console "Pages" export into the URL inventory.
// Every URL Google has shown gets its live WordPress behavior recorded (status + redirect target).
// Output: audit/gsc-urls.csv, audit/gsc-urls.json
import fs from 'node:fs/promises';

const UA = 'Mozilla/5.0 (compatible; norskalkulator-migration-audit/1.0)';
const csv = await fs.readFile('baseline/gsc/Pages.csv', 'utf8');
const rows = csv.trim().split(/\r?\n/).slice(1).map((l) => {
  const m = l.match(/^"?(.*?)"?,(\d+),(\d+),([\d.]+)%,([\d.]+)$/);
  return { url: m[1], clicks: +m[2], impressions: +m[3], ctr: +m[4], position: +m[5] };
});

const crawl = JSON.parse(await fs.readFile('baseline/crawl.json', 'utf8')).records;
const seo = JSON.parse(await fs.readFile('audit/seo.json', 'utf8'));
const byUrl = new Map(crawl.map((r) => [r.url, r]));
const typeBy = new Map(seo.map((r) => [r.url, r.type]));

const out = [];
for (const r of rows) {
  let c = byUrl.get(r.url);
  let status = c?.status, location = c?.location ?? null, checked = 'crawl';
  if (!c) {
    const res = await fetch(r.url, { redirect: 'manual', headers: { 'user-agent': UA } });
    status = res.status; location = res.headers.get('location'); checked = 'live-check';
  }
  const behavior = status === 200 ? 'page' : status === 301 && location && new URL(location).pathname === '/' && new URL(r.url).pathname !== '/' ? 'redirect-home'
    : status === 301 && location === r.url + '/' ? 'redirect-add-slash' : status >= 300 && status < 400 ? 'redirect-other' : 'error';
  out.push({ ...r, status, location, behavior, inSitemap: !!c?.sitemap, type: typeBy.get(r.url) || null, checked });
}
out.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);
out.forEach((o, i) => (o.rank = i + 1));

await fs.writeFile('audit/gsc-urls.json', JSON.stringify(out, null, 2));
const cols = ['rank', 'url', 'clicks', 'impressions', 'ctr', 'position', 'status', 'behavior', 'location', 'inSitemap', 'type', 'checked'];
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
await fs.writeFile('audit/gsc-urls.csv', '﻿' + [cols.join(','), ...out.map((o) => cols.map((c) => esc(o[c])).join(','))].join('\n'));

const count = (f) => out.reduce((a, r) => ((a[f(r)] = (a[f(r)] || 0) + 1), a), {});
console.log('behavior', count((o) => o.behavior));
console.log('non-page URLs:', out.filter((o) => o.behavior !== 'page').map((o) => `${o.url} -> ${o.status} ${o.location || ''}`));
const sitemapNoImpr = crawl.filter((r) => r.sitemap && !out.some((o) => o.url === r.url)).map((r) => r.url);
console.log('sitemap URLs without impressions in this period:', sitemapNoImpr.length, sitemapNoImpr);
