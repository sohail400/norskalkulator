// The homepage (and /page/2/, its WordPress copy with canonical to /).
import * as cheerio from 'cheerio';
import Shell from './Shell';
import SeoHead from './SeoHead';
import SearchBox from './SearchBox';
import Icon from './Icon';
import { CategoryCard, AllToolsCard, ToolCard } from './Cards';
import { getHome } from '@/lib/content';
import { tools, categories, popular, toolPath } from '@/lib/tools';
import { home } from '@/data/site';

const wrap = 'tw:max-w-[1160px] tw:mx-auto tw:px-5';
const H2 = ({ children, ...p }) => <h2 {...p} className="tw:text-[26px] tw:md:text-[32px] tw:font-extrabold tw:tracking-tight tw:text-ink">{children}</h2>;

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
        <section className="tw:bg-hero">
          <div className={`${wrap} tw:pt-12 tw:pb-12 tw:md:pt-[76px] tw:md:pb-16 tw:text-center`}>
            <h1 className="tw:text-[36px] tw:md:text-[52px] tw:leading-[1.1] tw:font-extrabold tw:tracking-tight tw:text-ink">{home.h1}</h1>
            <p className="tw:mt-4 tw:mx-auto tw:max-w-[560px] tw:text-[17px] tw:md:text-[19px] tw:leading-snug tw:text-muted">{home.subline}</p>
            <div className="tw:mt-7 tw:mx-auto tw:max-w-[680px]"><SearchBox id="nk-search" size="hero" /></div>
            <ul className="tw:mt-5 tw:flex tw:flex-wrap tw:justify-center tw:gap-[10px]">
              {home.chips.map(([name, slug]) => <li key={slug}><a href={toolPath(slug)} className="nk-card tw:inline-flex tw:items-center tw:min-h-[44px] tw:px-4 tw:rounded-full tw:border tw:border-line tw:bg-white tw:text-[15px] tw:text-ink-soft">{name}</a></li>)}
            </ul>
          </div>
        </section>

        <section className={`${wrap} tw:pt-12 tw:md:pt-14`} aria-labelledby="nk-h-kat">
          <div className="tw:flex tw:items-end tw:justify-between tw:mb-5">
            <H2 id="nk-h-kat">Kategorier</H2>
            <a href="#alle-kalkulatorer" className="tw:inline-flex tw:items-center tw:gap-1 tw:min-h-[44px] tw:text-[16px] tw:font-semibold tw:text-primary">Se alle<Icon name="arrow" className="tw:w-[18px] tw:h-[18px]" /></a>
          </div>
          <div className="tw:grid tw:grid-cols-2 tw:lg:grid-cols-4 tw:gap-3 tw:md:gap-4">
            {categories.map((c) => <CategoryCard key={c.slug} category={c} />)}
            <AllToolsCard />
          </div>
        </section>

        <section className={`${wrap} tw:pt-12 tw:md:pt-16`} aria-labelledby="nk-h-pop">
          <div className="tw:mb-5"><H2 id="nk-h-pop">Populære kalkulatorer</H2></div>
          <div className="nk-popular tw:grid tw:grid-cols-2 tw:lg:grid-cols-4 tw:gap-3 tw:md:gap-4">{popular.map((t) => <ToolCard key={t.slug} tool={t} short />)}</div>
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
