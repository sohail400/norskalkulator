// A WordPress post or page in the new layout. Text, calculator, schema and internal links come from content/ untouched.
import { notFound } from 'next/navigation';
import ToolLayout, { PageHeader } from './layouts/ToolLayout';
import { RawElement, toReactProps } from './RawHtml';
import { splitArticle } from '@/lib/article';
import { getTool, getCategory, categoryPath } from '@/lib/tools';
import { ToolList } from './Cards';
import LINKS from '@/content/site/tool-links.json';

const HUBS = ['skatt', 'oekonomi-kalkulatorer']; // info pages about calculators

export function EntryView({ entry }) {
  if (!entry) notFound();
  const a = splitArticle(entry.articleHtml);
  const tool = getTool(entry.slug);
  const isPost = entry.kind === 'post';
  const slug = tool?.category || (isPost ? (entry.breadcrumbsHtml || '').match(/\/kategori\/([^/"]+)\//)?.[1] : null);
  const category = getCategory(slug);
  const links = LINKS[`/${entry.slug}/`]; // owner 2026-12-22: «Neste steg» + «Flere i …» (moved into place by scripts/seo-layer.mjs)
  const item = tool || { slug: entry.slug, title: a.h1, description: '', category: slug, keywords: [] };
  return (
    <ToolLayout
      head={entry.head}
      category={slug}
      crumbs={[['Hjem', '/'], ...(category ? [[category.name, categoryPath(slug)]] : []), [tool?.title || a.h1]]}
      article={toReactProps(a.attribs)}
      header={<PageHeader h1={a.h1} updated={a.updated} byline={a.byline} />}
      toc={a.toc}
      relatedTo={(isPost || tool || HUBS.includes(entry.slug)) && !a.hasRelated && !links?.more ? item : null}
    >
      {a.buttonCss ? <style dangerouslySetInnerHTML={{ __html: a.buttonCss }} /> : null}
      {a.image ? <RawElement html={a.image} /> : null}
      <div {...toReactProps({ ...a.content.attribs, class: `${a.content.attribs.class} nk-prose` })} dangerouslySetInnerHTML={{ __html: a.content.html }} suppressHydrationWarning />
      {links?.next ? <div id="nk-next-slot" className="tw:mt-6 tw:mb-8"><ToolList id="nk-next-title" title="Neste steg" tools={links.next.map(getTool)} /></div> : null}
      {links?.more ? <div id="nk-more-slot" className="tw:my-8"><ToolList id="nk-more-title" title={`Flere i ${category.name}`} all={{ href: categoryPath(slug), label: `Se alle i ${category.name}` }} tools={links.more.map(getTool)} /></div> : null}
      {a.footer ? <RawElement html={a.footer} /> : null}
    </ToolLayout>
  );
}
