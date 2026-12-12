// Export WordPress archive pages (no REST equivalent) verbatim from the saved snapshot:
//   /kategori/<cat>/ and /kategori/<cat>/page/<n>/   (10 categories + pagination)
//   /author/<slug>/ and /author/<slug>/page/<n>/     (noindex, kept unchanged)
//   /page/<n>/                                       (homepage pagination, canonical → /)
// Output: content/archives/<path with __>.json
import fs from 'node:fs/promises';
import * as cheerio from 'cheerio';
import { unLazy, unDefer, headTags, visibleText, menuState, sidebarHtml, loadLayout, siteKitContentEvents } from './lib/snapshot.mjs';

const layout = await loadLayout();
const crawl = JSON.parse(await fs.readFile('baseline/crawl.json', 'utf8')).records;
const ARCHIVE = /^\/(kategori\/[^/]+\/(page\/\d+\/)?|author\/[^/]+\/(page\/\d+\/)?|page\/\d+\/)$/;

await fs.rm('content/archives', { recursive: true, force: true });
await fs.mkdir('content/archives', { recursive: true });
let n = 0;
const mismatch = [];
for (const rec of crawl) {
  const p = new URL(rec.url).pathname;
  if (rec.status !== 200 || !rec.file || !ARCHIVE.test(p)) continue;
  const html = await fs.readFile(`baseline/html/${rec.file}`, 'utf8');
  const $ = cheerio.load(html);
  const main = $('main#main').first();
  const liveText = visibleText($, main);
  unLazy($, main);
  unDefer($, main);
  const mainHtml = main.html();

  const rebuilt = cheerio.load(`<html><body><main>${mainHtml}</main></body></html>`);
  const textOk = visibleText(rebuilt, rebuilt('main')) === liveText;
  if (!textOk) mismatch.push(p);

  const out = {
    path: p,
    url: rec.url,
    kind: p.startsWith('/kategori/') ? 'category' : p.startsWith('/author/') ? 'author' : 'home-pagination',
    lastmod: rec.lastmod || null,
    bodyTag: html.match(/<body[^>]*>/)[0],
    head: headTags($),
    mainHtml,
    sidebarHtml: sidebarHtml($),
    menuState: menuState($, layout),
    siteKitContentEvents: siteKitContentEvents($),
    contentTextMatchesLive: textOk,
  };
  await fs.writeFile(`content/archives/${p.replace(/^\/|\/$/g, '').replace(/\//g, '__')}.json`, JSON.stringify(out, null, 2));
  n++;
}
console.log(`exported ${n} archive pages`);
console.log(mismatch.length ? `TEXT MISMATCH (${mismatch.length}): ${mismatch.join(', ')}` : 'visible text matches the live page for every archive page');
