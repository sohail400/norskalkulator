// Every post and page at /<slug>/ (calculators, articles, info pages): the same flat URL structure as WordPress.
// One template for all of them; the content comes unchanged from content/posts/*.json and content/pages/*.json.
import { notFound } from 'next/navigation';
import { getAllEntries, getEntryBySlug } from '@/lib/content';
import { ContentShell } from '@/components/SiteLayout';
import { RawInner } from '@/components/RawHtml';
import SeoHead from '@/components/SeoHead';

// Only the exported slugs exist. Anything else is a real 404 (or a preserved redirect, handled by Cloudflare).
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllEntries().map((e) => ({ slug: e.slug }));
}

export default async function EntryPage({ params }) {
  const { slug } = await params;
  const entry = getEntryBySlug(decodeURIComponent(slug));
  if (!entry) notFound();

  // Breadcrumbs, article and comments area are siblings inside <main id="main">, exactly as on WordPress.
  const mainHtml = [entry.breadcrumbsHtml, entry.articleHtml, entry.commentsHtml].filter(Boolean).join('');

  return (
    <>
      <SeoHead head={entry.head} />
      <ContentShell>
        <RawInner as="main" className="site-main" id="main" html={mainHtml} />
      </ContentShell>
    </>
  );
}
