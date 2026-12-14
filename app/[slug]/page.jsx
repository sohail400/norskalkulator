// Every post and page at /<slug>/ (calculators, articles, info pages): the same flat URL structure as WordPress.
import { getAllEntries, getEntryBySlug } from '@/lib/content';
import { EntryView } from '@/components/WpPage';
import ToolPage from '@/components/ToolPage';
import { dataPages } from '@/data/pages';

export const dynamicParams = false; // only exported slugs exist; anything else is a 404 or a preserved redirect

export function generateStaticParams() {
  return getAllEntries().map((e) => ({ slug: e.slug }));
}

export default async function Page({ params }) {
  const { slug } = await params;
  const entry = getEntryBySlug(decodeURIComponent(slug));
  const page = dataPages[entry?.slug]; // content from data/pages/ instead of the WordPress copy
  return page ? <ToolPage page={page} entry={entry} /> : <EntryView entry={entry} />;
}
