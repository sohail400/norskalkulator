// Every post and page at /<slug>/ (calculators, articles, info pages): the same flat URL structure as WordPress.
import { getAllEntries, getEntryBySlug } from '@/lib/content';
import { EntryView } from '@/components/WpPage';

export const dynamicParams = false; // only exported slugs exist; anything else is a 404 or a preserved redirect

export function generateStaticParams() {
  return getAllEntries().map((e) => ({ slug: e.slug }));
}

export default async function Page({ params }) {
  const { slug } = await params;
  return <EntryView entry={getEntryBySlug(decodeURIComponent(slug))} />;
}
