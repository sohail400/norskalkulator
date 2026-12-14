// Takes a WordPress article apart for the new layout. The content itself (text, calculators, scripts) is cut out of
// the original string. Added: an id on headings that have none (for "På denne siden"). Changed: colours, fonts and corners
// in the CSS of the calculators (lib/skin.js). Scripts, markup and text stay byte for byte.
import * as cheerio from 'cheerio';
import { skinCss, skinInline, mainButtons } from './skin.js';

const clean = (s) => s.replace(/[\s ]+/g, ' ').trim();
const slugify = (s) => s.toLowerCase().replace(/å/g, 'a').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

export function splitArticle(html) {
  const $ = cheerio.load(html, { sourceCodeLocationInfo: true }, false);
  const cut = (e) => html.slice(e.sourceCodeLocation.startOffset, e.sourceCodeLocation.endOffset);
  // one article (/euro-til-kroner-kalkulator/) has a <div> that is never closed; browsers close it at the end, so do we
  const inner = (e) => {
    const { startTag, endTag, endOffset } = e.sourceCodeLocation;
    const open = $(e).find('div').get().filter((d) => d.sourceCodeLocation && !d.sourceCodeLocation.endTag).length;
    return html.slice(startTag.endOffset, endTag ? endTag.startOffset : endOffset) + '</div>'.repeat(open);
  };
  const article = $('article')[0];
  const parts = $('.inside-article').first().children().get();
  const header = parts.find((e) => $(e).is('header.entry-header'));
  const content = parts.find((e) => $(e).is('.entry-content'));
  const rest = parts.filter((e) => e !== header && e !== content);
  const known = rest.every((e) => $(e).is('.featured-image, footer.entry-meta'));
  if (!header || !content || !known || $(header).children().length > 2) throw new Error('unknown article markup');
  const time = $(header).find('time')[0];
  const byline = $(header).find('.byline')[0];

  // headings of the text, not those inside a calculator or a related-tools box
  const all = $('[id]').map((_, e) => e.attribs.id).get();
  const ids = new Set(all);
  const toc = [], edits = [];
  $(content).find('h2').each((_, h) => {
    const text = clean($(h).text());
    if (!text || !h.sourceCodeLocation?.startTag) return;
    const up = $(h).parentsUntil(content).get();
    if (up.some((p) => $(p).is('.saboxplugin-wrap, [class*="rk-"], nav, details') || $(p).find('input, select, textarea, button, canvas, .rk-card').length)) return;
    let id = h.attribs.id;
    if (!id) {
      const base = `avsnitt-${slugify(text)}`; id = base;
      for (let i = 2; ids.has(id); i++) id = `${base}-${i}`;
      ids.add(id);
      const at = h.sourceCodeLocation.startTag.startOffset + 3;
      edits.push([at, at, ` id="${id}"`]);
    }
    toc.push({ id, text });
  });
  // the design on the calculators' own CSS
  const cache = new Map();
  $(content).find('style').each((_, s) => {
    const { startTag, endTag } = s.sourceCodeLocation;
    const css = html.slice(startTag.endOffset, endTag.startOffset), next = skinCss(css, $, cache);
    if (next !== css) edits.push([startTag.endOffset, endTag.startOffset, next]);
  });
  $(content).find('[style]').each((_, e) => {
    const at = e.sourceCodeLocation?.attrs?.style || e.sourceCodeLocation?.startTag?.attrs?.style;
    if (!at) return;
    const raw = html.slice(at.startOffset, at.endOffset), next = raw.replace(/^(style\s*=\s*["']?)([\s\S]*?)(["']?)$/i, (_, a, v, z) => a + skinInline(v, e.tagName, e.attribs.type) + z);
    if (next !== raw) edits.push([at.startOffset, at.endOffset, next]);
  });
  const start = content.sourceCodeLocation.startTag.endOffset;
  let contentHtml = inner(content);
  for (const [from, to, s] of edits.sort((x, y) => y[0] - x[0])) contentHtml = contentHtml.slice(0, from - start) + s + contentHtml.slice(to - start);
  return {
    attribs: article.attribs,
    h1: clean($(header).find('h1').text()),
    updated: time?.attribs.datetime || '',
    byline: byline ? inner(byline) : '',
    image: rest.filter((e) => $(e).is('.featured-image')).map(cut).join(''),
    content: { attribs: content.attribs, html: contentHtml },
    footer: rest.filter((e) => $(e).is('footer')).map(cut).join(''),
    buttonCss: mainButtons($, content),
    hasRelated: $(content).find('.rk-card').length > 0,
    toc,
  };
}
