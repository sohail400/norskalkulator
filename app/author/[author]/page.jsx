// /author/<slug>/ – author archive (noindex), kept exactly as on WordPress.
import { getArchive, getArchivePaths } from '@/lib/content';
import CategoryPage from '@/components/CategoryPage';

export const dynamicParams = false;

export function generateStaticParams() {
  return getArchivePaths(/^\/author\/[^/]+\/$/).map((p) => ({ author: p.split('/')[2] }));
}

export default async function Page({ params }) {
  const { author } = await params;
  return <CategoryPage archive={getArchive(`/author/${author}/`)} />;
}
