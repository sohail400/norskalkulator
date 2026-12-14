// Template for a calculator page whose content is in data/pages/<slug>.js (see data/pages/index.js).
// Same GeneratePress markup and classes as the WordPress pages, so the theme CSS applies.
// `entry` is the WordPress copy: only its author box and previous/next links are reused.
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { ContentShell } from './SiteLayout';
import SeoHead from './SeoHead';

const ORIGIN = 'https://norskalkulator.com';
const read = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');
const Html = ({ as: Tag = 'div', html, ...p }) => <Tag {...p} dangerouslySetInnerHTML={{ __html: html }} />;

/** The calculator's script: the tested functions from lib/ + the page code, in one closed scope. */
function calculatorScript({ file, math }) {
  return `(function(){\n${read(math).replace(/^export /gm, '')}\n${read(`data/calculators/${file}.ui.js`)}\n})();`;
}

function buildHead(page, entry) {
  const url = `${ORIGIN}/${page.slug}/`;
  const set = { 'og:title': page.title, 'twitter:title': page.title, 'og:description': page.description, 'twitter:description': page.description, 'og:updated_time': page.updated };
  const meta = entry.head.meta.filter((m) => !/^twitter:(label|data)2$/.test(m.name || '')).map((m) => { const v = set[m.property || m.name]; return v ? { ...m, content: v } : m; });
  // publisher, website and author as on the rest of the site
  const all = entry.head.jsonld.flatMap((j) => { const d = JSON.parse(j.json); return d['@graph'] || [d]; });
  const site = all.filter((n) => [`${ORIGIN}/#person`, `${ORIGIN}/#website`].includes(n['@id']));
  const author = { '@type': 'Person', '@id': `${ORIGIN}/#author-sohail`, name: 'Sohail Shaikh', url: `${ORIGIN}/author/shaikhsohail5900gmail-com/` };
  const graph = [
    ...site, author,
    {
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: [['Home', ORIGIN], [page.category.name, page.category.url], [page.breadcrumb, url]].map(([name, id], i) => ({ '@type': 'ListItem', position: i + 1, item: { '@id': id, name } })),
    },
    {
      '@type': ['WebPage', 'FAQPage'], '@id': `${url}#webpage`, url, name: page.h1, description: page.description,
      datePublished: page.published, dateModified: page.updated, inLanguage: 'nb-NO',
      isPartOf: { '@id': `${ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` }, author: { '@id': author['@id'] },
      about: { '@id': `${url}#calculator` },
      mainEntity: page.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@type': 'WebApplication', '@id': `${url}#calculator`, name: page.calculator.name, description: page.calculator.description, url,
      applicationCategory: 'FinanceApplication', operatingSystem: 'All', browserRequirements: 'Requires JavaScript', inLanguage: 'nb-NO', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' }, author: { '@id': author['@id'] }, publisher: { '@id': `${ORIGIN}/#person` },
    },
  ];
  return { ...entry.head, title: page.title, description: page.description, canonical: url, meta, jsonld: [{ json: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }] };
}

function Table({ table }) {
  return (
    <figure className="wp-block-table nk-table">
      <table>
        <caption>{table.caption}</caption>
        <thead><tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
      </table>
    </figure>
  );
}

function Section({ s }) {
  return (
    <>
      <h2 className="wp-block-heading">{s.h2}</h2>
      <Html html={s.html} />
      {s.table ? <Table table={s.table} /> : null}
      {s.after ? <Html html={s.after} /> : null}
      {(s.sub || []).map((x) => <div key={x.h3}><h3 className="wp-block-heading">{x.h3}</h3><Html html={x.html} /></div>)}
    </>
  );
}

export default function ToolPage({ page, entry }) {
  const $ = cheerio.load(entry.articleHtml, null, false);
  $('.tags-links').remove(); // these tag links only redirect to the homepage
  const [y, m, d] = page.updated.slice(0, 10).split('-');
  const { file } = page.calculator;
  return (
    <>
      <SeoHead head={buildHead(page, entry)} />
      <ContentShell>
        <main className="site-main" id="main">
          <nav aria-label="breadcrumbs" className="rank-math-breadcrumb"><p>
            <a href={ORIGIN}>Home</a><span className="separator"> » </span>
            <a href={page.category.url}>{page.category.name}</a><span className="separator"> » </span>
            <span className="last">{page.breadcrumb}</span>
          </p></nav>
          <article id={`post-${entry.wpId}`} className={$('article').attr('class')} itemType="https://schema.org/CreativeWork" itemScope>
            <div className="inside-article">
              <header className="entry-header">
                <h1 className="entry-title" itemProp="headline">{page.h1}</h1>
                <div className="entry-meta">
                  <span className="posted-on"><time className="entry-date updated-date" dateTime={page.updated} itemProp="dateModified">{`${d}/${m}/${y}`}</time></span>{' '}
                  <Html as="span" className="byline" html={$('.byline').html()} />
                </div>
              </header>
              <div className="entry-content nk-tool" itemProp="text">
                <p className="nk-intro">{page.intro}</p>
                <style dangerouslySetInnerHTML={{ __html: read(`data/calculators/${file}.css`) + read('data/calculators/tool-page.css') }} />
                <Html html={read(`data/calculators/${file}.html`)} />
                <script dangerouslySetInnerHTML={{ __html: calculatorScript(page.calculator) }} />
                {page.sections.map((s) => <Section key={s.h2} s={s} />)}
                <h2 className="wp-block-heading">{page.faqTitle}</h2>
                {page.faqs.map((f) => <div key={f.q} className="nk-faq"><h3>{f.q}</h3><p>{f.a}</p></div>)}
                <h2 className="wp-block-heading">Kilder</h2>
                <ul>{page.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener">{s.name}</a></li>)}</ul>
                <h2 className="wp-block-heading">Relaterte kalkulatorer</h2>
                <div className="nk-related">
                  {page.related.map((r) => <a key={r.url} href={r.url}><strong>{r.name}</strong><span>{r.text}</span></a>)}
                </div>
                <Html html={$.html('.saboxplugin-wrap')} />
              </div>
              <Html as="footer" className="entry-meta" aria-label="Entry meta" html={$('footer.entry-meta').html()} />
            </div>
          </article>
        </main>
      </ContentShell>
    </>
  );
}
