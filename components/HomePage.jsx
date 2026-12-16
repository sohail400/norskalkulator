// The homepage (and /page/2/, its WordPress copy with canonical to /).
import * as cheerio from 'cheerio';
import Shell from './Shell';
import SeoHead from './SeoHead';
import SearchBox from './SearchBox';
import Icon from './Icon';
import { CategoryCard, AllToolsCard, ToolCard } from './Cards';
import { getHome } from '@/lib/content';
import { tools, categories, popular, toolPath, categoryPath } from '@/lib/tools';
import { home } from '@/data/site';

const wrap = 'tw:max-w-[1160px] tw:mx-auto tw:px-5';
const H2 = ({ children, ...p }) => <h2 {...p} className="tw:text-[28px] tw:md:text-[40px] tw:font-extrabold tw:tracking-[-0.03em] tw:text-ink">{children}</h2>;

/** Questions and answers, word for word from the WordPress homepage. */
function faqs() {
  const $ = cheerio.load(getHome().articleHtml);
  return $('script[type="application/ld+json"]').map((_, s) => JSON.parse($(s).html())).get().find((d) => d['@type'] === 'FAQPage').mainEntity;
}

function letters() {
  const groups = new Map();
  for (const t of tools) { const l = /^\d/.test(t.title) ? '0–9' : t.title[0].toUpperCase(); groups.set(l, [...(groups.get(l) || []), t]); }
  return [...groups];
}

export default function HomePage({ head }) {
  const questions = faqs();
  return (
    <Shell>
      <SeoHead head={{ ...head, jsonld: [...head.jsonld, { json: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions }) }] }} />
      <main id="main" className="nk-ui">
        {/* Mac-app landing (owner 2026-12-16): badge, big headline, search, facts, then the site as an app window */}
        <section className="nk-hero">
          <div className={`${wrap} tw:pt-10 tw:pb-10 tw:md:pt-20 tw:md:pb-14 tw:text-center`}>
            <a href="/metodikk/" className="nk-badge tw:inline-flex tw:items-center tw:gap-3 tw:min-h-[44px] tw:pl-[6px] tw:pr-4 tw:rounded-full tw:border tw:border-line tw:bg-white tw:text-[15px] tw:text-ink tw:whitespace-nowrap">
              <span className="tw:inline-flex tw:items-center tw:h-[30px] tw:px-3 tw:rounded-full tw:bg-ink tw:text-white tw:text-[13px] tw:font-bold">Nytt</span>
              Slik sikrer vi riktige svar<Icon name="arrow" className="tw:w-[18px] tw:h-[18px]" />
            </a>
            <h1 className="tw:mt-6 tw:text-[44px] tw:md:text-[76px] tw:leading-[1.02] tw:font-extrabold tw:tracking-[-0.035em] tw:text-ink">{home.h1}</h1>
            <p className="tw:mt-5 tw:mx-auto tw:max-w-[600px] tw:text-[18px] tw:md:text-[21px] tw:leading-snug tw:text-muted">{home.subline}</p>
            <div className="tw:mt-8 tw:mx-auto tw:max-w-[640px]"><SearchBox id="nk-search" size="hero" /></div>
            <div className="tw:mt-5 tw:flex tw:flex-wrap tw:justify-center tw:gap-3">
              <a href="#alle-kalkulatorer" className="tw:inline-flex tw:items-center tw:justify-center tw:gap-2 tw:min-h-[52px] tw:px-7 tw:rounded-full tw:bg-ink tw:text-white tw:text-[17px] tw:font-semibold tw:hover:bg-black">Alle {tools.length} kalkulatorer<Icon name="arrow" className="tw:w-[18px] tw:h-[18px]" /></a>
              <a href="/metodikk/" className="tw:inline-flex tw:items-center tw:justify-center tw:min-h-[52px] tw:px-7 tw:rounded-full tw:bg-primary-soft tw:text-ink tw:text-[17px] tw:font-semibold tw:hover:bg-line">Slik regner vi</a>
            </div>
            <ul className="nk-facts tw:mt-6 tw:flex tw:flex-wrap tw:justify-center tw:gap-x-4 tw:sm:gap-x-2 tw:gap-y-1 tw:text-[15px] tw:md:text-[16px] tw:text-muted">
              {home.facts.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <p className="tw:mt-8 tw:text-[14px] tw:font-semibold tw:text-muted">Populære søk</p>
            <ul className="tw:mt-3 tw:flex tw:flex-wrap tw:justify-center tw:gap-[10px]">
              {home.chips.map(([name, slug]) => <li key={slug}><a href={toolPath(slug)} className="nk-card tw:inline-flex tw:items-center tw:min-h-[44px] tw:px-4 tw:rounded-full tw:border tw:border-line tw:bg-white tw:text-[15px] tw:text-ink-soft">{name}</a></li>)}
            </ul>
          </div>
        </section>

        <section className={`${wrap} tw:pt-4 tw:md:pt-6`} aria-labelledby="nk-h-pop">
          <div className="nk-window">
            <div className="nk-window-bar" aria-hidden="true"><span /><span /><span /><b>norskalkulator.com</b></div>
            <div className="nk-window-body tw:lg:grid tw:lg:grid-cols-[220px_minmax(0,1fr)]">
              <nav aria-label="Kategorier i vinduet" className="nk-window-side tw:hidden tw:lg:block">
                <p className="tw:px-3 tw:pb-2 tw:text-[12px] tw:font-bold tw:uppercase tw:tracking-[0.06em] tw:text-muted">Kategorier</p>
                <ul>{categories.map((c) => <li key={c.slug}><a href={categoryPath(c.slug)} className="tw:flex tw:items-center tw:gap-3 tw:min-h-[40px] tw:px-3 tw:rounded-lg tw:text-[15px] tw:text-ink-soft tw:hover:bg-primary-soft"><Icon name={c.icon} className="tw:w-[18px] tw:h-[18px] tw:text-muted" />{c.short || c.name}</a></li>)}</ul>
              </nav>
              <div className="tw:p-4 tw:md:p-7">
                <div className="tw:mb-5"><H2 id="nk-h-pop">Populære kalkulatorer</H2></div>
                <div className="nk-popular tw:grid tw:grid-cols-2 tw:xl:grid-cols-3 tw:gap-3">{popular.map((t) => <ToolCard key={t.slug} tool={t} short />)}</div>
              </div>
            </div>
          </div>
        </section>

        <section className={`${wrap} tw:pt-14 tw:md:pt-20`} aria-labelledby="nk-h-kat">
          <div className="tw:flex tw:items-end tw:justify-between tw:mb-5">
            <H2 id="nk-h-kat">Kategorier</H2>
            <a href="#alle-kalkulatorer" className="tw:inline-flex tw:items-center tw:gap-1 tw:min-h-[44px] tw:text-[16px] tw:font-semibold tw:text-primary">Se alle<Icon name="arrow" className="tw:w-[18px] tw:h-[18px]" /></a>
          </div>
          <div className="tw:grid tw:grid-cols-2 tw:lg:grid-cols-4 tw:gap-3 tw:md:gap-4">
            {categories.map((c) => <CategoryCard key={c.slug} category={c} />)}
            <AllToolsCard />
          </div>
        </section>

        <section id="alle-kalkulatorer" className={`${wrap} tw:pt-12 tw:md:pt-16`} aria-labelledby="nk-h-alle">
          <details className="tw:rounded-2xl tw:border tw:border-line">
            <summary className="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:min-h-[64px] tw:px-5 tw:py-4 tw:md:px-6">
              <span><H2 id="nk-h-alle">Alle kalkulatorer <span className="tw:whitespace-nowrap">A–Å</span></H2><span className="tw:block tw:text-[15px] tw:text-muted">{tools.length} kalkulatorer i alfabetisk rekkefølge</span></span>
              <Icon name="chevron" className="nk-chevron tw:text-primary" />
            </summary>
            <div className="nk-az tw:px-5 tw:pb-6 tw:md:px-6">
              {letters().map(([l, list]) => (
                <div key={l} className="tw:pt-4">
                  <p className="tw:text-[18px] tw:font-extrabold tw:text-primary">{l}</p>
                  <ul>{list.map((t) => <li key={t.slug}><a href={toolPath(t.slug)} className="tw:flex tw:items-center tw:min-h-[44px] tw:lg:min-h-[34px] tw:text-[16px] tw:leading-snug tw:text-ink-soft tw:hover:text-primary">{t.title}</a></li>)}</ul>
                </div>
              ))}
            </div>
          </details>
        </section>

        <section className={`${wrap} tw:pt-12 tw:md:pt-16`} aria-labelledby="nk-h-trust">
          <div className="tw:rounded-2xl tw:bg-hero tw:p-6 tw:md:p-10">
            <H2 id="nk-h-trust">{home.trustTitle}</H2>
            <ul className="tw:mt-5 tw:grid tw:gap-x-8 tw:gap-y-3 tw:md:grid-cols-2">
              {home.trust.map((t) => <li key={t} className="tw:flex tw:gap-3 tw:text-[16px] tw:text-ink-soft"><Icon name="check" className="tw:text-primary" />{t}</li>)}
            </ul>
          </div>
        </section>

        <section className={`${wrap} tw:pt-12 tw:md:pt-16`} aria-labelledby="nk-h-faq">
          <H2 id="nk-h-faq">{home.faqTitle}</H2>
          <p className="tw:mt-2 tw:mb-5 tw:text-[16px] tw:text-muted">{home.faqIntro}</p>
          <div className="tw:grid tw:gap-3">
            {questions.map((q) => (
              <details key={q.name} className="tw:rounded-2xl tw:border tw:border-line">
                <summary className="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:min-h-[56px] tw:px-5 tw:py-3 tw:text-[17px] tw:font-semibold tw:text-ink">{q.name}<Icon name="chevron" className="nk-chevron tw:text-primary" /></summary>
                <p className="tw:px-5 tw:pb-5 tw:text-[16px] tw:text-ink-soft">{q.acceptedAnswer.text}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </Shell>
  );
}
