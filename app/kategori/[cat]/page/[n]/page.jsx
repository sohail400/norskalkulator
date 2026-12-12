// /kategori/<cat>/page/<n>/ – category pagination, copied from WordPress.
import { getArchive, getArchivePaths } from '@/lib/content';
import { ArchiveView } from '@/components/WpPage';

export const dynamicParams = false;

export function generateStaticParams() {
  return getArchivePaths(/^\/kategori\/[^/]+\/page\/\d+\/$/).map((p) => ({ cat: p.split('/')[2], n: p.split('/')[4] }));
}

export default async function Page({ params }) {
  const { cat, n } = await params;
  return <ArchiveView archive={getArchive(`/kategori/${cat}/page/${n}/`)} />;
}
