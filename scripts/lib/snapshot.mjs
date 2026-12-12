// Shared helpers for reading the saved WordPress HTML snapshots (baseline/html/).
import fs from 'node:fs/promises';
import * as cheerio from 'cheerio';

export async function loadLayout() {
  return JSON.parse(await fs.readFile('content/site/layout.json', 'utf8'));
}

// LiteSpeed lazy-load leaves placeholders in the snapshot: restore the real image URLs.
export function unLazy($, root) {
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

// LiteSpeed "JS defer" rewrites inline <script> into <script src="data:text/javascript;base64,..." defer>.
// Turn them back into the original inline scripts (same code, decoded).
export function unDefer($, root) {
  root.find('script[src^="data:text/javascript;base64,"]').each((_, s) => {
    const el = $(s);
    const code = Buffer.from(el.attr('src').split(',')[1], 'base64').toString('utf8');
    const attrs = { ...s.attribs };
    delete attrs.src; delete attrs.defer; delete attrs['data-deferred']; delete attrs['data-optimized'];
    const attrStr = Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join('');
    el.replaceWith(`<script${attrStr}>${code}</script>`);
  });
}

// <head> SEO tags, verbatim.
export function headTags($) {
  const meta = [];
  $('head meta[property^="og:"], head meta[property^="article:"], head meta[name^="twitter:"], head meta[name="google-site-verification"], head meta[name="msvalidate.01"]').each((_, m) => {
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
    // only the page-level schema (Rank Math); schema inside the content stays where it is, in the content
    jsonld: $('script[type="application/ld+json"]').filter((_, s) => !$(s).closest('main').length).map((_, s) => ({ className: s.attribs.class || null, json: $(s).html() })).get(),
  };
}

// Visible text without scripts/styles, whitespace ignored (LiteSpeed minifies whitespace between tags).
export function visibleText($, el) {
  const c = el.clone();
  c.find('script, style, noscript').remove();
  return c.text().replace(/\s+/g, '');
}

// Menu highlight on this page (e.g. "Skatt" is current-menu-parent on tax calculators).
// Returns string replacements to apply to the shared header markup: [{ from, to }].
export function menuState($, layout) {
  const ref = cheerio.load(layout.headerHtml, null, false);
  const swaps = [];
  $('#primary-menu li[id]').each((_, li) => {
    const id = li.attribs.id;
    const refLi = ref(`li#${id}`);
    if (!refLi.length) return;
    const pageClass = li.attribs.class || '';
    const pageAria = $(li).children('a').attr('aria-current');
    if (pageClass === (refLi.attr('class') || '') && !pageAria) return;
    const refA = refLi.children('a').first();
    const openTag = (el) => ref.html(el).match(/^<[^>]+>/)[0];
    const fromLi = openTag(refLi), fromA = openTag(refA);
    refLi.attr('class', pageClass);
    if (pageAria) refA.attr('aria-current', pageAria);
    swaps.push({ from: fromLi + fromA, to: openTag(refLi) + openTag(refA) });
  });
  return swaps;
}

export function sidebarHtml($) {
  const sb = $('#content > #right-sidebar').first();
  return sb.length ? $.html(sb) : null;
}

// Site Kit "content events" settings for this page (post ID, word count, read time...), verbatim.
// LiteSpeed stores the inline script as a base64 data: URI; decode it back to the original code.
export function siteKitContentEvents($) {
  const el = $('#googlesitekit-events-provider-content-events-js-before');
  if (!el.length) return null;
  const src = el.attr('src') || '';
  return src.startsWith('data:') ? Buffer.from(src.split(',')[1], 'base64').toString('utf8') : el.html();
}
