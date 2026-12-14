// /page/<n>/ – WordPress homepage pagination (canonical points to /), kept as it is today.
import { getArchive, getArchivePaths } from '@/lib/content';
import HomePage from '@/components/HomePage';

export const dynamicParams = false;

export function generateStaticParams() {
  return getArchivePaths(/^\/page\/\d+\/$/).map((p) => ({ n: p.split('/')[2] }));
}

export default async function Page({ params }) {
  const { n } = await params;
  return <HomePage head={getArchive(`/page/${n}/`).head} />;
}
