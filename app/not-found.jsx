// Real 404 page (HTTP 404) for URLs that never existed (decision 2).
// URLs that redirect on WordPress today keep their redirect; those are handled by Cloudflare rules, not here.
import { ContentShell } from '@/components/SiteLayout';

export const metadata = { title: 'Siden finnes ikke – Norskalkulator', robots: 'noindex, follow' };

export default function NotFound() {
  return (
    <ContentShell>
      <main className="site-main" id="main">
        <div className="inside-article">
          <header className="entry-header">
            <h1 className="entry-title">Siden finnes ikke</h1>
          </header>
          <div className="entry-content">
            <p>Beklager, vi fant ikke siden du lette etter.</p>
            <p>
              <a href="https://norskalkulator.com/">Gå til forsiden</a> for å finne alle kalkulatorene våre.
            </p>
          </div>
        </div>
      </main>
    </ContentShell>
  );
}
