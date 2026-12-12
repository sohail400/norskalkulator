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
import { unLazy, headTags, visibleText, menuState, sidebarHtml, loadLayout, siteKitContentEvents } from './lib/snapshot.mjs';

const layout = await loadLayout();

const onlyArg = process.argv.indexOf('--only');
const only = onlyArg > -1 ? new Set(process.argv[onlyArg + 1].split(',')) : null;

const crawl = JSON.parse(await fs.readFile('baseline/crawl.json', 'utf8')).records;
const posts = JSON.parse(await fs.readFile('baseline/wp/posts.json', 'utf8')).map((p) => ({ ...p, kind: 'post' }));
const pages = JSON.parse(await fs.readFile('baseline/wp/pages.json', 'utf8')).map((p) => ({ ...p, kind: 'page' }));
const byUrl = new Map(crawl.map((r) => [r.url, r]));


let n = 0;
const skipped = [];
const textMismatch = [];
const fixed = [];
let removedForm = false;
const SCRIPT_AMP_FIX = ['alderskalkulator', 'biologisk-alder-kalkulator', 'energimerking-kalkulator', 'folt-temperatur-kalkulator',
  'hastighetskalkulator', 'kaffekalkulator', 'klarna-delbetaling-kalkulator', 'ned-i-vekt-kalkulator', 'solcelle-kalkulator',
  'hjem']; // hjem = homepage: Christmas countdown share-to-X link (approved 2026-12-12)
const nested = [];
for (const item of [...posts, ...pages]) {
  if (only && !only.has(item.slug)) continue;
  const rec = byUrl.get(item.link);
  if (!rec?.file) { skipped.push(item.link); continue; }
  const html = await fs.readFile(`baseline/html/${rec.file}`, 'utf8');
  const $ = cheerio.load(html);

  const article = $('main#main > article').first();
  const ec = article.find('.entry-content').first();
  const liveArticle = article.clone();
  if (item.slug === 'kontakt-oss') liveArticle.find('.wpcf7').remove(); // approved removal, see below
  const liveText = visibleText($, liveArticle);

  // Plugin output that WordPress appends to the content only on the live page (not in the REST API):
  //   - Simple Author Box (.saboxplugin-wrap), 271 posts
  //   - Rank Math rich snippet box (#rank-math-rich-snippet-wrapper), 2 posts
  // Kept exactly as on the live page, in the same order.
  const appended = ec.find('.saboxplugin-wrap, #rank-math-rich-snippet-wrapper').toArray().map((el) => { unLazy($, $(el)); return $.html(el); }).join('');

  // Replace the (LiteSpeed-rewritten) body with the original Custom HTML output from the API.
  // It is inserted as raw text AFTER serialization, so the HTML parser never touches it:
  // calculator HTML/CSS/JS stays byte-identical to what WordPress outputs.
  const MARK = '@@ENTRY_CONTENT_' + item.id + '@@';
  // If the content has an unclosed tag, the browser nests the post footer (footer.entry-meta) inside
  // .entry-content. Move it back out so it isn't lost; browsers re-nest it identically on the new page,
  // because the same unclosed tag is in the copied content.
  const strays = ec.find('footer.entry-meta').toArray();
  for (const el of strays.reverse()) $(el).insertAfter(ec);
  if (strays.length) nested.push(item.slug);
  let bodyHtml = item.content.rendered + appended;
  // Approved fix (owner, 2026-12-12; audit/REPORT.md §11): WordPress saved "&&" / "&" as "&#038;" inside these
  // calculators' <script> code, which is a JavaScript syntax error on the live site. Only inside <script>,
  // only "&#038;" → "&". Nothing else in these pages changes.
  // Approved by the owner (2026-12-12, audit/REPORT.md §12): no contact form on the static site. Remove only the
  // Contact Form 7 block on /kontakt-oss/ (it posts to WordPress, which won't exist). All other content stays.
  if (item.slug === 'kontakt-oss') {
    const start = bodyHtml.indexOf('<div class="wpcf7');
    if (start < 0) throw new Error('kontakt-oss: contact form block not found');
    const re = /<\/?div\b[^>]*>/g;
    re.lastIndex = start;
    let depth = 0, end = -1, m;
    while ((m = re.exec(bodyHtml))) { depth += m[0][1] === '/' ? -1 : 1; if (depth === 0) { end = re.lastIndex; break; } }
    if (end < 0) throw new Error('kontakt-oss: unbalanced contact form block');
    bodyHtml = bodyHtml.slice(0, start) + bodyHtml.slice(end);
    removedForm = true;
  }
  if (SCRIPT_AMP_FIX.includes(item.slug)) {
    const before = bodyHtml;
    bodyHtml = bodyHtml.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/g, (m, open, code, close) => open + code.replace(/&#038;/g, '&') + close);
    if (bodyHtml === before) throw new Error(`approved script fix had nothing to fix in ${item.slug}`);
    fixed.push(item.slug);
  }
  ec.text(MARK);
  unLazy($, article);



  const breadcrumbs = $('main#main > nav.rank-math-breadcrumb').first();
  const comments = $('main#main > .comments-area').first();
  if (comments.find('.comment-list li, .comment').length) throw new Error(`${item.slug} has real comments: keep them (only the form may be removed)`);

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
    // Approved by the owner (2026-12-12, audit/REPORT.md §13): no comment form on the static site. No post has any
    // comments (checked: the comment area holds only the form), so the whole comment area is left out.
    commentsHtml: null,
    sidebarHtml: sidebarHtml($),
    menuState: menuState($, layout),
    siteKitContentEvents: siteKitContentEvents($),
  };
  // Check: the visible text of the rebuilt article must equal the live page's (whitespace ignored).
  // Parsed the way a browser would, so unclosed tags in the content nest the same way as on WordPress.
  const rebuilt = cheerio.load(`<html><body>${out.articleHtml}</body></html>`);
  out.contentTextMatchesLive = visibleText(rebuilt, rebuilt('article').first()) === liveText;
  if (!out.contentTextMatchesLive) textMismatch.push(item.slug);
  const dir = item.kind === 'post' ? 'content/posts' : 'content/pages';
  await fs.writeFile(`${dir}/${item.slug === 'hjem' ? '_home' : item.slug}.json`, JSON.stringify(out, null, 2));
  if (!out.articleHtml.includes(item.content.rendered)) console.warn('WARNING body not inserted verbatim:', item.slug);
  n++;
}
console.log(`exported ${n} items`, skipped.length ? `skipped ${skipped.length}: ${skipped.join(', ')}` : '');
console.log(`contact form removed from /kontakt-oss/: ${removedForm}`);
console.log(`approved script fix (&#038; → &) applied: ${fixed.length}/${SCRIPT_AMP_FIX.length}`);
if (nested.length) console.log('post footer moved out of unclosed content:', nested.join(', '));
console.log(textMismatch.length ? `TEXT MISMATCH vs live page (${textMismatch.length}): ${textMismatch.join(', ')}` : 'visible text matches the live page for every exported item');
