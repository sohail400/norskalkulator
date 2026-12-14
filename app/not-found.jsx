// Real 404 page (HTTP 404) for URLs that never existed (decision 2).
// URLs that redirect on WordPress today keep their redirect; those are handled by Cloudflare rules, not here.
import Shell from '@/components/Shell';
import SearchBox from '@/components/SearchBox';

export const metadata = { title: 'Siden finnes ikke – Norskalkulator', robots: 'noindex, follow' };

export default function NotFound() {
  return (
    <Shell>
      <main id="main" className="nk-ui tw:max-w-[680px] tw:mx-auto tw:px-5 tw:py-16 tw:text-center">
        <h1 className="tw:text-[32px] tw:md:text-[44px] tw:font-extrabold tw:tracking-tight tw:text-ink">Siden finnes ikke</h1>
        <p className="tw:my-5 tw:text-[17px]">Beklager, vi fant ikke siden du lette etter. Søk etter en kalkulator, eller <a href="/" className="tw:text-primary tw:underline">gå til forsiden</a>.</p>
        <SearchBox id="nk-search" size="hero" />
      </main>
    </Shell>
  );
}
