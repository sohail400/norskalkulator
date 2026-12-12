// Extract the site-wide layout markup (header, footer, back-to-top) from WordPress, verbatim.
// Output: content/site/layout.json  →  used by components/SiteHeader.jsx and components/SiteFooter.jsx
import fs from 'node:fs/promises';
import * as cheerio from 'cheerio';

const SAMPLE = 'baseline/html/tabelltrekk-kalkulator.html';
const $ = cheerio.load(await fs.readFile(SAMPLE, 'utf8'));

function clean(el) {
  // Remove per-page state classes so the same markup works on every page.
  // (Each page's own highlight is re-applied by scripts/postbuild.mjs from content/*.json menuState.)
  el.find('li[class*="current"]').each((_, e) => {
    const cls = ($(e).attr('class') || '').split(/\s+/).filter((c) => c && !/^current[-_]/.test(c));
    $(e).attr('class', cls.join(' '));
  });
  el.find('[aria-current]').removeAttr('aria-current');
  el.find('img[data-src]').each((_, img) => {
    const i = $(img);
    i.attr('src', i.attr('data-src')).removeAttr('data-src').removeAttr('data-lazyloaded');
    if (i.attr('data-srcset')) i.attr('srcset', i.attr('data-srcset')).removeAttr('data-srcset');
    if (i.attr('data-sizes')) i.attr('sizes', i.attr('data-sizes')).removeAttr('data-sizes');
  });
  el.find('noscript').each((_, n) => { if (/<img/i.test($(n).html() || '')) $(n).remove(); });
  return $.html(el);
}

const layout = {
  source: SAMPLE,
  skipLinkHtml: $.html($('body > a.skip-link').first()),
  headerHtml: clean($('header#masthead').first()),
  footerHtml: clean($('body > div.site-footer').first()),
  backToTopHtml: $.html($('body > a.generate-back-to-top').first()),
};
await fs.mkdir('content/site', { recursive: true });
await fs.writeFile('content/site/layout.json', JSON.stringify(layout, null, 2));
console.log(Object.fromEntries(Object.entries(layout).map(([k, v]) => [k, v.length])));

// Sanity check: header/footer must be identical on every saved page (ignoring per-page menu highlight).
const norm = (h) => h.replace(/ ?current[-_](menu|page|post|category)[-_a-z]*/g, '').replace(/ aria-current="page"/g, '').replace(/data-src=/g, 'src=');
const $0 = cheerio.load(await fs.readFile(SAMPLE, 'utf8')); // fresh copy (clean() modified $ in place)
const ref = { header: norm($0.html($0('header#masthead').first())), footer: norm($0.html($0('body > div.site-footer').first())) };
const differing = [];
for (const f of await fs.readdir('baseline/html')) {
  const o = cheerio.load(await fs.readFile(`baseline/html/${f}`, 'utf8'));
  if (norm(o.html(o('header#masthead').first())) !== ref.header) differing.push(f + ' (header)');
  if (norm(o.html(o('body > div.site-footer').first())) !== ref.footer) differing.push(f + ' (footer)');
}
console.log(differing.length ? 'DIFFERENT on: ' + differing.join(', ') : 'header and footer identical on all saved pages');
