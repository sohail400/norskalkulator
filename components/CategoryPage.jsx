// Category, blog and author pages. Page 1 of a category shows all its tools; /page/2/ and further keep their own
// tools (the same ones as on WordPress), so every old URL keeps its content. The category text is word for word.
import * as cheerio from 'cheerio';
import { notFound } from 'next/navigation';
import Shell from './Shell';
import SeoHead from './SeoHead';
import Breadcrumb from './Breadcrumb';
import { ToolCard } from './Cards';
import { getEntryBySlug, retired } from '@/lib/content';
import { getTool, getCategory, toolsIn } from '@/lib/tools';
import { categoryPages } from '@/data/pages';
import CategoryPillar from './CategoryPillar';

const clean = (s) => s.replace(/\s+/g, ' ').trim();

/** The card for a page: a tool from data/tools.js, or an article with its own heading and description. */
function cardFor(slug) {
  const tool = getTool(slug);
  if (tool) return tool;
  const e = getEntryBySlug(slug);
  return { slug, title: clean(cheerio.load(e.articleHtml)('h1').first().text()), description: e.head.description, category: 'blog' };
}

export default function CategoryPage({ archive }) {
  if (!archive) notFound();
  const $ = cheerio.load(archive.mainHtml, null, false);
  const [, base, slug, , page] = archive.path.match(/^\/(kategori|author)\/([^/]+)\/(page\/(\d+)\/)?$/);
  const category = base === 'kategori' ? getCategory(slug) : null;
  const n = Number(page || 1);
  if (base === 'kategori' && n === 1 && categoryPages[slug]) return <CategoryPillar page={categoryPages[slug]} archive={archive} />; // pillar page with its own text
  const listed = $('article .entry-title a').map((_, a) => new URL(a.attribs.href).pathname.split('/')[1]).get().filter((s) => !retired[`/${s}/`]); // merged pages are gone (they 301)
  const all = category ? toolsIn(slug) : [];
  // page 1: everything in the category (pages moved out of WordPress' list, like the two page-type tools, included)
  const items = category && n === 1 && all.length ? all : listed.map(cardFor);
  const text = $('.taxonomy-description');
  const intro = text.children('p').first();
  const introText = intro.length ? clean(intro.text()) : category?.blurb || clean($('.author-info').text());
  if (intro.length) intro.remove();
  text.find('img').remove();
  const name = category?.name || clean($('h1').first().text());
  // links between the pages of a list, so none of them is left without links
  const last = Math.max(1, ...$('a.page-numbers').map((_, a) => Number((a.attribs.href.match(/\/page\/(\d+)\//) || [])[1] || 1)).get(), n);
  const url = (i) => `/${base}/${slug}/${i > 1 ? `page/${i}/` : ''}`;
  return (
    <Shell current={slug}>
      <SeoHead head={archive.head} />
      <main id="main" className="tw:box-border tw:max-w-[1160px] tw:mx-auto tw:px-5">
        <div className="nk-ui">
          <div className="tw:pt-4"><Breadcrumb items={[['Hjem', '/'], ...(n > 1 ? [[name, url(1)], [`Side ${n}`]] : [[name]])]} /></div>
          <h1 className="tw:mt-2 tw:text-[32px] tw:md:text-[44px] tw:leading-[1.15] tw:font-extrabold tw:tracking-tight tw:text-ink">{name}</h1>
          <p className="tw:mt-3 tw:max-w-[760px] tw:text-[17px] tw:text-ink-soft">{introText}</p>
          <div className="nk-tools tw:mt-8 tw:grid tw:sm:grid-cols-2 tw:lg:grid-cols-3 tw:gap-4">{items.map((t) => <ToolCard key={t.slug} tool={t} text as="h2" />)}</div>
          {last > 1 ? (
            <nav aria-label="Sider" className="tw:mt-8 tw:flex tw:flex-wrap tw:gap-2">
              {Array.from({ length: last }, (_, i) => i + 1).map((i) => (
                <a key={i} href={url(i)} aria-label={`Side ${i}`} aria-current={i === n ? 'page' : undefined} className={`tw:inline-flex tw:items-center tw:justify-center tw:w-[44px] tw:h-[44px] tw:rounded-full tw:border tw:text-[15px] tw:font-semibold ${i === n ? 'tw:border-primary tw:bg-primary tw:text-white' : 'tw:border-line tw:text-ink-soft'}`}>{i}</a>
              ))}
            </nav>
          ) : null}
        </div>
        {text.length ? <div className="nk-prose nk-category-text taxonomy-description tw:max-w-[760px] tw:mt-12" dangerouslySetInnerHTML={{ __html: text.html() }} /> : null}
      </main>
    </Shell>
  );
}
