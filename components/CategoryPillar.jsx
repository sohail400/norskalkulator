// Pillar page for a category whose content is in data/pages/kategori-<slug>.js (see data/pages/index.js):
// H1 + intro, jump links, optional "what do you want to work out" tasks, popular tools, optional "Se også" links per group, all tools by group (cards, not headings), guide text with links,
// FAQ, sources and related categories. Schema: CollectionPage + ItemList of every tool + FAQPage + BreadcrumbList.
import { Fragment } from 'react';
import Shell from './Shell';
import SeoHead from './SeoHead';
import Breadcrumb from './Breadcrumb';
import { ToolCard, CategoryCard } from './Cards';
import { getTool, getCategory, toolsIn, toolPath, categoryPath } from '@/lib/tools';

const ORIGIN = 'https://norskalkulator.com';
const Html = ({ as: Tag = 'div', html, ...p }) => <Tag {...p} dangerouslySetInnerHTML={{ __html: html }} />;
const id = (s) => s.toLowerCase().replace(/å/g, 'a').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// no line break inside a number like 1 900 000
const nb = (s) => s.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0');
const date = (d) => new Date(d).toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Oslo' });

/** The tools of each group, in A–Å order; every listed tool of the category must be in a group. */
export function groupedTools(page) {
  const all = toolsIn(page.slug);
  const groups = page.groups.map((g) => ({ ...g, tools: all.filter((t) => t.group === g.key).sort((a, b) => a.title.localeCompare(b.title, 'nb')) }));
  const missing = all.filter((t) => !page.groups.some((g) => g.key === t.group));
  if (missing.length) throw new Error(`no group for ${missing.map((t) => t.slug).join(', ')}`);
  return groups;
}

function buildHead(page, archive, groups) {
  const url = `${ORIGIN}${categoryPath(page.slug)}`;
  const name = getCategory(page.slug).name;
  const tools = groups.flatMap((g) => g.tools);
  const set = { 'og:title': page.title, 'twitter:title': page.title, 'og:description': page.description, 'twitter:description': page.description, 'twitter:data1': String(tools.length) };
  const meta = archive.head.meta.map((m) => { const v = set[m.property || m.name]; return v ? { ...m, content: v } : m; });
  const all = archive.head.jsonld.flatMap((j) => { const d = JSON.parse(j.json); return d['@graph'] || [d]; });
  const site = all.filter((n) => [`${ORIGIN}/#person`, `${ORIGIN}/#website`].includes(n['@id']));
  const graph = [
    ...site,
    {
      '@type': 'CollectionPage', '@id': `${url}#webpage`, url, name: page.h1, description: page.description,
      dateModified: page.updated, inLanguage: 'nb-NO', isPartOf: { '@id': `${ORIGIN}/#website` },
      breadcrumb: { '@id': `${url}#breadcrumb` }, mainEntity: { '@id': `${url}#itemlist` },
    },
    {
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: [['Hjem', `${ORIGIN}/`], [name, url]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, item: { '@id': u, name: n } })),
    },
    {
      '@type': 'ItemList', '@id': `${url}#itemlist`, name: page.h1, numberOfItems: tools.length,
      itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}${toolPath(t.slug)}`, name: t.title })),
    },
    {
      '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': `${url}#webpage` }, inLanguage: 'nb-NO',
      mainEntity: page.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  return { ...archive.head, title: page.title, description: page.description, canonical: url, prev: null, next: null, meta, jsonld: [{ json: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }] };
}

// text blocks, FAQ and sources: the same look as on the data-file tool pages (data/calculators/tool-page.css)
const CSS = '.nk-faq{border-top:1px solid #e5e9f0;padding:18px 0}.nk-faq h3{margin:0 0 8px;font-size:19px;font-weight:800;letter-spacing:-0.02em;line-height:1.35;color:#14213d}.nk-faq p,.nk-text p{margin:0 0 14px}.nk-prose :is(.nk-text,.nk-sources) a{color:#002350;text-decoration:underline;text-underline-offset:3px}.nk-sources{list-style:disc;padding-left:24px}.nk-sources a{display:inline-block;padding:10px 0}.nk-text table{border-collapse:collapse;width:100%;margin:0 0 18px;font-size:16px}.nk-text caption{text-align:left;font-size:15px;color:#5b6580;padding-bottom:8px}.nk-text :is(th,td){border-bottom:1px solid #e5e9f0;padding:10px 8px;text-align:left}.nk-text thead th{color:#14213d}';
const grid = 'nk-tools tw:mt-5 tw:grid tw:sm:grid-cols-2 tw:lg:grid-cols-3 tw:gap-4';
const h2 = 'tw:text-[24px] tw:md:text-[28px] tw:leading-tight tw:font-extrabold tw:tracking-tight tw:text-ink';

export default function CategoryPillar({ page, archive }) {
  const category = getCategory(page.slug);
  const groups = groupedTools(page);
  const count = groups.reduce((n, g) => n + g.tools.length, 0);
  return (
    <Shell current={page.slug}>
      <SeoHead head={buildHead(page, archive, groups)} />
      <main id="main" className="tw:box-border tw:max-w-[1160px] tw:mx-auto tw:px-5">
        <div className="nk-ui">
          <div className="tw:pt-4"><Breadcrumb items={[['Hjem', '/'], [category.name]]} /></div>
          <h1 className="tw:mt-2 tw:text-[32px] tw:md:text-[44px] tw:leading-[1.15] tw:font-extrabold tw:tracking-tight tw:text-ink">{page.h1}</h1>
          <p className="tw:mt-3 tw:max-w-[760px] tw:text-[17px] tw:text-ink-soft">{page.intro}</p>
          <p className="nk-updated tw:mt-2 tw:text-[14px] tw:text-muted">Sist oppdatert: <time dateTime={page.updated}>{date(page.updated)}</time> · {count} kalkulatorer</p>
          <nav aria-label="Grupper" className="tw:mt-5 tw:-mx-5 tw:px-5 tw:flex tw:gap-2 tw:overflow-x-auto tw:sm:mx-0 tw:sm:px-0 tw:sm:flex-wrap tw:sm:overflow-visible">
            {groups.map((g) => <a key={g.key} href={`#${id(g.h2)}`} className="tw:inline-flex tw:shrink-0 tw:whitespace-nowrap tw:items-center tw:min-h-[44px] tw:px-4 tw:rounded-full tw:border tw:border-line tw:bg-white tw:text-[15px] tw:font-semibold tw:text-ink-soft">{g.h2} <span className="tw:ml-1 tw:text-muted">({g.tools.length})</span></a>)}
          </nav>
          {page.tasks ? (
            <section aria-labelledby="oppgaver" className="tw:mt-10">
              <h2 id="oppgaver" className={h2}>{page.tasksTitle}</h2>
              <ul className="nk-tasks tw:mt-5 tw:grid tw:sm:grid-cols-2 tw:lg:grid-cols-4 tw:gap-3">
                {page.tasks.map(([q, slug]) => (
                  <li key={slug}><a href={toolPath(slug)} className="nk-card tw:flex tw:flex-col tw:justify-center tw:h-full tw:min-h-[64px] tw:rounded-2xl tw:border tw:border-line tw:bg-white tw:px-4 tw:py-3">
                    <span className="tw:text-[16px] tw:font-semibold tw:leading-snug tw:text-ink">{q}</span>
                    <span className="tw:mt-1 tw:text-[14px] tw:text-primary">{getTool(slug).title} ›</span>
                  </a></li>
                ))}
              </ul>
            </section>
          ) : null}
          <section aria-labelledby="populaere" className="tw:mt-10">
            <h2 id="populaere" className={h2}>{page.popularTitle}</h2>
            <div className={grid}>{page.popular.map((s) => <ToolCard key={s} tool={getTool(s)} text />)}</div>
          </section>
          {groups.map((g) => (
            <section key={g.key} aria-labelledby={id(g.h2)} className="tw:mt-12">
              <h2 id={id(g.h2)} className={h2}>{g.h2}</h2>
              <p className="tw:mt-2 tw:text-[16px] tw:text-muted">{g.text}</p>
              <div className={grid}>{g.tools.map((t) => <ToolCard key={t.slug} tool={t} text />)}</div>
              {g.also ? <p className="nk-also tw:mt-4 tw:text-[15px] tw:text-muted">Se også: {g.also.map((slug, i) => <Fragment key={slug}>{i ? ', ' : ''}<a href={toolPath(slug)} className="tw:inline-flex tw:items-center tw:min-h-[44px] tw:font-semibold tw:text-primary tw:underline tw:underline-offset-2">{getTool(slug).title}</a></Fragment>)}</p> : null}
            </section>
          ))}
        </div>
        <div className="nk-prose nk-category-text tw:max-w-[760px] tw:mt-12">
          <style dangerouslySetInnerHTML={{ __html: CSS }} />
          {page.sections.map((s) => <Fragment key={s.h2}><h2 id={id(s.h2)}>{s.h2}</h2><Html className="nk-text" html={nb(s.html)} /></Fragment>)}
          <h2 id={id(page.faqTitle)}>{page.faqTitle}</h2>
          {page.faqs.map((f) => <div key={f.q} className="nk-faq"><h3>{f.q}</h3><p>{f.a}</p></div>)}
          <h2 id="kilder">Kilder</h2>
          <ul className="nk-sources">{page.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener">{s.name}</a></li>)}</ul>
        </div>
        <section aria-labelledby="relaterte" className="nk-ui tw:mt-12 tw:mb-4">
          <h2 id="relaterte" className={h2}>{page.relatedTitle}</h2>
          <div className="tw:mt-5 tw:grid tw:sm:grid-cols-2 tw:lg:grid-cols-3 tw:gap-4">{page.related.map((s) => <CategoryCard key={s} category={getCategory(s)} />)}</div>
        </section>
      </main>
    </Shell>
  );
}
