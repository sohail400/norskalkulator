// Template for a calculator page whose content is in data/pages/<slug>.js (see data/pages/index.js).
// These pages do not load the WordPress CSS.
// `entry` is the WordPress copy: only its author box, author and previous/next links are reused.
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import ToolLayout, { PageHeader } from './layouts/ToolLayout';
import { getTool, categoryPath } from '@/lib/tools';
import { ToolList } from './Cards';

const ORIGIN = 'https://norskalkulator.com';
const read = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');
const Html = ({ as: Tag = 'div', html, ...p }) => <Tag {...p} dangerouslySetInnerHTML={{ __html: html }} />;

/** The calculator's script: the tested functions from lib/ + the page code, in one closed scope. */
function calculatorScript({ file, math, data }) {
  // data: optional JSON file, available to the page code as NK_DATA (e.g. the exchange-rate snapshot)
  const json = data ? `var NK_DATA = ${JSON.stringify(JSON.parse(read(data))).replace(/</g, '\\u003c')};\n` : '';
  return `(function(){\n${json}${read(math).replace(/^export /gm, '')}\n${read('lib/result-actions.js').replace(/^export /gm, '')}\n${read(`data/calculators/${file}.ui.js`)}\n})();`;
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
      itemListElement: [['Hjem', `${ORIGIN}/`], ...(page.category ? [[page.category.name, page.category.url]] : []), [page.breadcrumb, url]].map(([name, id], i) => ({ '@type': 'ListItem', position: i + 1, item: { '@id': id, name } })),
    },
    {
      '@type': [page.info ? 'AboutPage' : 'WebPage', 'FAQPage'], '@id': `${url}#webpage`, url, name: page.h1, description: page.description,
      datePublished: page.published, dateModified: page.updated, inLanguage: 'nb-NO',
      isPartOf: { '@id': `${ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` }, author: { '@id': author['@id'] },
      ...(page.calculator ? { about: { '@id': `${url}#calculator` } } : { about: { '@id': `${ORIGIN}/#website` } }),
      mainEntity: page.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    page.calculator && {
      '@type': 'WebApplication', '@id': `${url}#calculator`, name: page.calculator.name, description: page.calculator.description, url,
      applicationCategory: page.calculator.category || 'FinanceApplication', operatingSystem: 'All', browserRequirements: 'Requires JavaScript', inLanguage: 'nb-NO', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' }, author: { '@id': author['@id'] }, publisher: { '@id': `${ORIGIN}/#person` },
    },
  ].filter(Boolean);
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

const anchor = (s) => `avsnitt-${s.toLowerCase().replace(/å/g, 'a').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

function Section({ s }) {
  return (
    <>
      <h2 id={anchor(s.h2)}>{s.h2}</h2>
      <Html className="nk-text" html={s.html} />
      {s.table ? <Table table={s.table} /> : null}
      {s.after ? <Html className="nk-text" html={s.after} /> : null}
      {(s.sub || []).map((x) => <div key={x.h3} className="nk-sub nk-text"><h3>{x.h3}</h3><Html html={x.html} /></div>)}
    </>
  );
}

export default function ToolPage({ page, entry }) {
  const $ = cheerio.load(entry.articleHtml, null, false);
  $('.tags-links').remove(); // these tag links only redirect to the homepage
  const file = page.calculator?.file; // info pages (page.info) have no calculator and no category
  const slug = page.category ? new URL(page.category.url).pathname.split('/')[2] : undefined;
  const headings = [...page.sections.map((s) => s.h2), page.faqTitle, 'Kilder'];
  return (
    <ToolLayout
      head={buildHead(page, entry)}
      category={slug}
      crumbs={[['Hjem', '/'], ...(page.category ? [[page.category.name, new URL(page.category.url).pathname]] : []), [page.breadcrumb]]}
      article={{ id: `post-${entry.wpId}`, className: $('article').attr('class'), itemType: 'https://schema.org/CreativeWork', itemScope: true }}
      header={<>
        <PageHeader h1={page.h1} intro={page.shortAnswer ? null : page.intro} updated={page.updated} byline={$('.byline').html()} source={page.info ? null : { name: page.sources[0].name.split(':')[0], url: page.sources[0].url }} />
        {page.shortAnswer ? <p className="nk-short"><strong>Kort svar:</strong> {page.shortAnswer}</p> : null}
      </>}
      calculator={file ? <>
        <style dangerouslySetInnerHTML={{ __html: read('data/calculators/tool-page.css') + read(`data/calculators/${file}.css`) }} />
        <Html className="nk-tool" html={read(`data/calculators/${file}.html`)} />
        <script dangerouslySetInnerHTML={{ __html: calculatorScript(page.calculator) }} />
        {page.next ? <div className="tw:mt-6"><ToolList id="nk-next-title" title="Neste steg" tools={page.next.map(getTool)} /></div> : null}
      </> : <style dangerouslySetInnerHTML={{ __html: read('data/calculators/tool-page.css') }} />}
      toc={headings.map((h) => ({ id: anchor(h), text: h }))}
      related={page.more ? undefined : page.related.length ? page.related.map((r) => ({ ...getTool(new URL(r.url).pathname.split('/')[1]), title: r.name, description: r.text })) : undefined}
    >
      <div className="entry-content nk-prose" itemProp="text">
        {page.sections.map((s) => <Section key={s.h2} s={s} />)}
        <h2 id={anchor(page.faqTitle)}>{page.faqTitle}</h2>
        {page.faqs.map((f) => <div key={f.q} className="nk-faq"><h3>{f.q}</h3><p>{f.a}</p></div>)}
        {page.more ? <div className="tw:my-8"><ToolList id="nk-more-title" title={`Flere i ${page.category.name}`} all={{ href: categoryPath(slug), label: `Se alle i ${page.category.name}` }} tools={page.more.map(getTool)} /></div> : null}
        <h2 id={anchor('Kilder')}>Kilder</h2>
        <ul className="nk-sources">{page.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener">{s.name}</a></li>)}</ul>
        <Html html={$.html('.saboxplugin-wrap')} />
      </div>
      <Html as="footer" className="entry-meta" aria-label="Entry meta" html={$('footer.entry-meta').html()} />
    </ToolLayout>
  );
}
