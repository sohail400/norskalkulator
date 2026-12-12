// Export WordPress posts/pages into content/*.json for the Next.js build.
//
// Principle: copy, never re-create. Every value comes from the live site:
//   - article markup (header, meta, tag/category links) from the saved HTML snapshot
//   - the article body (entry-content, incl. calculator HTML/CSS/JS) from the REST API's content.rendered,
//     i.e. exactly what the Custom HTML blocks output, before LiteSpeed's lazy-load/defer rewriting
//   - <head> SEO tags and JSON-LD from the saved HTML snapshot, verbatim
//
// Usage: node scripts/export-content.mjs                 (all posts and pages)
//        node scripts/export-content.mjs --only a,b      (only these slugs)
import fs from 'node:fs/promises';
import * as cheerio from 'cheerio';

const onlyArg = process.argv.indexOf('--only');
const only = onlyArg > -1 ? new Set(process.argv[onlyArg + 1].split(',')) : null;

const crawl = JSON.parse(await fs.readFile('baseline/crawl.json', 'utf8')).records;
const posts = JSON.parse(await fs.readFile('baseline/wp/posts.json', 'utf8')).map((p) => ({ ...p, kind: 'post' }));
const pages = JSON.parse(await fs.readFile('baseline/wp/pages.json', 'utf8')).map((p) => ({ ...p, kind: 'page' }));
const byUrl = new Map(crawl.map((r) => [r.url, r]));

// LiteSpeed lazy-load leaves placeholders in the snapshot: restore the real image URLs.
function unLazy($, root) {
  root.find('img[data-src]').each((_, img) => {
    const i = $(img);
    i.attr('src', i.attr('data-src'));
    if (i.attr('data-srcset')) i.attr('srcset', i.attr('data-srcset'));
    if (i.attr('data-sizes')) i.attr('sizes', i.attr('data-sizes'));
    i.removeAttr('data-src').removeAttr('data-srcset').removeAttr('data-sizes').removeAttr('data-lazyloaded');
    i.attr('loading', i.attr('loading') || 'lazy');
  });
  root.find('noscript').each((_, n) => { if (/<img/i.test($(n).html() || '')) $(n).remove(); });
}

function headTags($) {
  const meta = [];
  $('head meta[property^="og:"], head meta[property^="article:"], head meta[name^="twitter:"]').each((_, m) => {
    const a = m.attribs;
    meta.push(a.property ? { property: a.property, content: a.content } : { name: a.name, content: a.content });
  });
  return {
    title: $('head title').first().text(),
    description: $('head meta[name="description"]').attr('content') ?? null,
    robots: $('head meta[name="robots"]').attr('content') ?? null,
    canonical: $('head link[rel="canonical"]').attr('href') ?? null,
    prev: $('head link[rel="prev"]').attr('href') ?? null,
    next: $('head link[rel="next"]').attr('href') ?? null,
    meta,
    jsonld: $('script[type="application/ld+json"]').map((_, s) => ({ className: s.attribs.class || null, json: $(s).html() })).get(),
  };
}

// Visible text of an element (no scripts/styles), whitespace-normalized, for comparisons.
function visibleText($, el) {
  const c = el.clone();
  c.find('script, style, noscript').remove();
  return c.text().replace(/\s+/g, '');  // whitespace ignored: LiteSpeed minifies whitespace between tags
}

let n = 0;
const skipped = [];
const textMismatch = [];
for (const item of [...posts, ...pages]) {
  if (only && !only.has(item.slug)) continue;
  const rec = byUrl.get(item.link);
  if (!rec?.file) { skipped.push(item.link); continue; }
  const html = await fs.readFile(`baseline/html/${rec.file}`, 'utf8');
  const $ = cheerio.load(html);

  const article = $('main#main > article').first();
  const ec = article.find('.entry-content').first();
  const liveText = visibleText($, ec);

  // Plugin output that WordPress appends to the content only on the live page (not in the REST API):
  //   - Simple Author Box (.saboxplugin-wrap), 271 posts
  //   - Rank Math rich snippet box (#rank-math-rich-snippet-wrapper), 2 posts
  // Kept exactly as on the live page, in the same order.
  const appended = ec.children('.saboxplugin-wrap, #rank-math-rich-snippet-wrapper').toArray().map((el) => { unLazy($, $(el)); return $.html(el); }).join('');

  // Replace the (LiteSpeed-rewritten) body with the original Custom HTML output from the API.
  // It is inserted as raw text AFTER serialization, so the HTML parser never touches it:
  // calculator HTML/CSS/JS stays byte-identical to what WordPress outputs.
  const MARK = '@@ENTRY_CONTENT_' + item.id + '@@';
  const bodyHtml = item.content.rendered + appended;
  ec.text(MARK);
  unLazy($, article);

  // Check: the visible text of the rebuilt content must equal the live page's (whitespace-normalized).
  const rebuilt = cheerio.load(`<div>${bodyHtml}</div>`, null, false);
  const textMatches = visibleText(rebuilt, rebuilt.root().children().first()) === liveText;
  if (!textMatches) textMismatch.push(item.slug);

  const breadcrumbs = $('main#main > nav.rank-math-breadcrumb').first();
  const comments = $('main#main > .comments-area').first();

  const out = {
    slug: item.slug,
    kind: item.kind,
    wpId: item.id,
    url: item.link,
    path: new URL(item.link).pathname,
    lastmod: rec.lastmod || item.modified_gmt + '+00:00',
    bodyClass: $('body').attr('class'),
    bodyTag: html.match(/<body[^>]*>/)[0],
    head: headTags($),
    breadcrumbsHtml: breadcrumbs.length ? $.html(breadcrumbs) : null,
    articleHtml: $.html(article).replace(MARK, () => bodyHtml),
    contentTextMatchesLive: textMatches,
    commentsHtml: comments.length ? $.html(comments) : null,
  };
  const dir = item.kind === 'post' ? 'content/posts' : 'content/pages';
  await fs.writeFile(`${dir}/${item.slug === 'hjem' ? '_home' : item.slug}.json`, JSON.stringify(out, null, 2));
  if (!out.articleHtml.includes(item.content.rendered)) console.warn('WARNING body not inserted verbatim:', item.slug);
  n++;
}
console.log(`exported ${n} items`, skipped.length ? `skipped ${skipped.length}: ${skipped.join(', ')}` : '');
console.log(textMismatch.length ? `TEXT MISMATCH vs live page (${textMismatch.length}): ${textMismatch.join(', ')}` : 'visible text matches the live page for every exported item');
