// /author/<slug>/page/<n>/ – author archive pagination (noindex), kept exactly as on WordPress.
import { getArchive, getArchivePaths } from '@/lib/content';
import CategoryPage from '@/components/CategoryPage';

export const dynamicParams = false;

export function generateStaticParams() {
  return getArchivePaths(/^\/author\/[^/]+\/page\/\d+\/$/).map((p) => ({ author: p.split('/')[2], n: p.split('/')[4] }));
}

export default async function Page({ params }) {
  const { author, n } = await params;
  return <CategoryPage archive={getArchive(`/author/${author}/page/${n}/`)} />;
}
