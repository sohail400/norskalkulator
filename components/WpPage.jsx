// One page template for every WordPress URL: SEO head tags + GeneratePress content wrapper +
// the page's main content (and sidebar, on the 9 pages that have one), all copied verbatim.
import { notFound } from 'next/navigation';
import { ContentShell } from './SiteLayout';
import { RawInner } from './RawHtml';
import SeoHead from './SeoHead';

/** For posts/pages: breadcrumbs + article + comments area, as siblings inside <main>. */
export function EntryView({ entry }) {
  if (!entry) notFound();
  const mainHtml = [entry.breadcrumbsHtml, entry.articleHtml, entry.commentsHtml].filter(Boolean).join('');
  return <View head={entry.head} mainHtml={mainHtml} sidebarHtml={entry.sidebarHtml} />;
}

/** For archive pages (categories, author, pagination): the whole <main> content. */
export function ArchiveView({ archive }) {
  if (!archive) notFound();
  return <View head={archive.head} mainHtml={archive.mainHtml} sidebarHtml={archive.sidebarHtml} />;
}

function View({ head, mainHtml, sidebarHtml }) {
  return (
    <>
      <SeoHead head={head} />
      <ContentShell sidebarHtml={sidebarHtml}>
        <RawInner as="main" className="site-main" id="main" html={mainHtml} />
      </ContentShell>
    </>
  );
}
