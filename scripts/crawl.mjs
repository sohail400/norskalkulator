// Phase 1 – crawl norskalkulator.com and save raw HTML snapshots.
// Sources: Rank Math sitemaps + internal links discovered on every page + known system URLs.
// Output: baseline/html/<file>.html, baseline/files/*, baseline/crawl.json
import fs from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';

const ORIGIN = 'https://norskalkulator.com';
const UA = 'Mozilla/5.0 (compatible; norskalkulator-migration-audit/1.0)';
const CONCURRENCY = 4;
const MAX_DISCOVERED = 1500;
const OUT = 'baseline';

const SKIP = [/^\/wp-admin/, /^\/wp-json/, /^\/wp-includes/, /^\/wp-content/, /^\/xmlrpc\.php/, /^\/wp-login\.php/, /\/feed\/.+/, /\/amp\/?$/];
const SYSTEM = ['/robots.txt', '/ads.txt', '/feed/', '/author/', '/sitemap_index.xml', '/sitemap.xml', '/wp-sitemap.xml', '/favicon.ico', '/page/2/', '/category/blog/', '/this-page-should-404-xyz/'];

export function fileFor(u) {
  const p = new URL(u).pathname.replace(/^\/|\/$/g, '');
  return (p === '' ? 'index' : p.replace(/\//g, '__')) + '.html';
}

function normalize(href, base) {
  try {
    const u = new URL(href, base);
    if (u.hostname !== 'norskalkulator.com' && u.hostname !== 'www.norskalkulator.com') return null;
    u.protocol = 'https:'; u.hostname = 'norskalkulator.com'; u.hash = '';
    if (u.search) return null; // query-string URLs are recorded separately, not crawled
    if (SKIP.some((r) => r.test(u.pathname))) return null;
    if (/\.(jpe?g|png|gif|webp|svg|pdf|css|js|ico|xml|txt|zip|mp4|woff2?)$/i.test(u.pathname)) return null;
    return u.toString();
  } catch { return null; }
}

async function get(url, opts = {}) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': UA, ...opts.headers } });
      const body = await res.text();
      return { status: res.status, location: res.headers.get('location'), type: res.headers.get('content-type') || '', headers: Object.fromEntries(res.headers), body };
    } catch (e) {
      if (attempt === 3) return { status: 0, error: String(e), body: '' };
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function main() {
  await fs.mkdir(`${OUT}/html`, { recursive: true });
  await fs.mkdir(`${OUT}/files`, { recursive: true });

  // 1. Sitemaps
  const sitemapUrls = new Map(); // url -> {sitemap, lastmod}
  const idx = await get(`${ORIGIN}/sitemap_index.xml`);
  await fs.writeFile(`${OUT}/files/sitemap_index.xml`, idx.body);
  const children = [...idx.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  for (const sm of children) {
    const r = await get(sm);
    const name = new URL(sm).pathname.slice(1);
    await fs.writeFile(`${OUT}/files/${name}`, r.body);
    for (const m of r.body.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = m[1].match(/<loc>([^<]+)<\/loc>/)?.[1].trim();
      const lastmod = m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim() || null;
      if (loc) sitemapUrls.set(loc, { sitemap: name, lastmod });
    }
  }
  console.log(`sitemaps: ${children.length} child sitemaps, ${sitemapUrls.size} URLs`);

  // 2. Crawl queue
  const seen = new Map(); // url -> record
  const queue = [];
  const queryUrls = new Set();
  const enqueue = (u, source, from) => {
    if (!u || seen.has(u)) return;
    if (source === 'discovered' && [...seen.values()].filter((r) => r.source === 'discovered').length >= MAX_DISCOVERED) return;
    seen.set(u, { url: u, source, foundOn: from || null, ...(sitemapUrls.get(u) || {}) });
    queue.push(u);
  };
  for (const u of sitemapUrls.keys()) enqueue(u, 'sitemap');
  for (const p of SYSTEM) enqueue(ORIGIN + p, 'system');

  let done = 0;
  async function worker() {
    while (queue.length) {
      const url = queue.shift();
      const rec = seen.get(url);
      const r = await get(url);
      rec.status = r.status; rec.location = r.location || null; rec.contentType = r.type; rec.bytes = r.body.length;
      if (r.error) rec.error = r.error;
      if (r.status === 200 && r.type.includes('text/html')) {
        rec.file = fileFor(url);
        await fs.writeFile(`${OUT}/html/${rec.file}`, r.body);
        const $ = cheerio.load(r.body);
        $('a[href]').each((_, a) => {
          const href = $(a).attr('href');
          try { const u = new URL(href, url); if (u.hostname.endsWith('norskalkulator.com') && u.search && !u.pathname.startsWith('/wp-')) queryUrls.add(u.pathname + u.search); } catch {}
          enqueue(normalize(href, url), 'discovered', url);
        });
      } else if (r.status === 200) {
        const name = new URL(url).pathname.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'index';
        await fs.writeFile(`${OUT}/files/${name}${path.extname(name) ? '' : '.txt'}`, r.body);
      } else if (r.status >= 300 && r.status < 400 && r.location) {
        enqueue(normalize(r.location, url), 'redirect-target', url);
      }
      if (++done % 25 === 0) console.log(`crawled ${done}, queue ${queue.length}`);
      await new Promise((res) => setTimeout(res, 150));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  // 3. Host/protocol variants (how WordPress handles www / http today)
  const variants = {};
  for (const v of ['http://norskalkulator.com/', 'https://www.norskalkulator.com/', 'http://www.norskalkulator.com/', 'https://norskalkulator.com/lonnskalkulator', 'https://norskalkulator.com/LONNSKALKULATOR/']) {
    const r = await get(v);
    variants[v] = { status: r.status, location: r.location || null };
  }

  const records = [...seen.values()];
  await fs.writeFile(`${OUT}/crawl.json`, JSON.stringify({ crawledAt: new Date().toISOString(), variants, queryUrls: [...queryUrls].sort(), records }, null, 2));
  const by = (k) => records.reduce((a, r) => ((a[r[k]] = (a[r[k]] || 0) + 1), a), {});
  console.log('by status', by('status'), 'by source', by('source'));
  console.log('variants', variants);
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('crawl.mjs')) main();
