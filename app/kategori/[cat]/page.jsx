// /kategori/<cat>/ – category archives (8 indexable + blog, dato-og-tid noindex), copied from WordPress.
import { getArchive, getArchivePaths } from '@/lib/content';
import CategoryPage from '@/components/CategoryPage';

export const dynamicParams = false; // tag URLs (/kategori/<tag>/) are NOT pages: they keep their 301 → homepage

export function generateStaticParams() {
  return getArchivePaths(/^\/kategori\/[^/]+\/$/).map((p) => ({ cat: p.split('/')[2] }));
}

export default async function Page({ params }) {
  const { cat } = await params;
  return <CategoryPage archive={getArchive(`/kategori/${cat}/`)} />;
}
