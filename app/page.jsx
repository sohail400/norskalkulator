// Homepage, "Search-first" design. Head tags come from the WordPress front page ("hjem").
import { getHome } from '@/lib/content';
import HomePage from '@/components/HomePage';

export default function Home() {
  return <HomePage head={getHome().head} />;
}
