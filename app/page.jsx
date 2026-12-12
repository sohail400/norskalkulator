// Homepage (WordPress static front page "hjem").
import { getHome } from '@/lib/content';
import { EntryView } from '@/components/WpPage';

export default function Home() {
  return <EntryView entry={getHome()} />;
}
