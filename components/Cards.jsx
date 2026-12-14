import Icon from './Icon';
import { iconOf, toolPath, categoryPath, relatedTools } from '@/lib/tools';

const card = 'nk-card tw:rounded-2xl tw:border tw:border-line tw:bg-white';

export function CategoryCard({ category: c }) {
  return (
    <a href={categoryPath(c.slug)} className={`${card} tw:block tw:p-4 tw:md:p-6`}>
      <span className="tw:flex tw:items-center tw:justify-center tw:w-[46px] tw:h-[46px] tw:rounded-xl tw:bg-primary-soft tw:text-primary"><Icon name={c.icon} /></span>
      <span className="tw:block tw:mt-3 tw:text-[17px] tw:md:text-[19px] tw:font-extrabold tw:tracking-tight tw:text-ink">{c.name}</span>
      <span className="tw:block tw:text-[14px] tw:md:text-[15px] tw:text-muted">{c.blurb}</span>
    </a>
  );
}

/** The 8th, dark card: the A–Å list on the homepage (no page of its own, so no new URL). */
export function AllToolsCard() {
  return (
    <a href="/#alle-kalkulatorer" className="tw:flex tw:flex-col tw:rounded-2xl tw:bg-dark-card tw:p-4 tw:md:p-6 tw:text-white tw:hover:bg-ink-soft">
      <span className="tw:text-[17px] tw:md:text-[19px] tw:font-extrabold tw:tracking-tight">Alle kalkulatorer</span>
      <span className="tw:text-[14px] tw:md:text-[15px] tw:text-on-dark">Bla gjennom hele listen A–Å</span>
      <Icon name="arrow" className="tw:mt-5" />
    </a>
  );
}

/** Icon, title and arrow; with `text` also a line under the title. `short` uses the short label ("Feriepenger"). */
export function ToolCard({ tool, text, short, as: Tag = 'span' }) {
  return (
    <a href={toolPath(tool.slug)} className={`${card} tw:flex tw:items-center ${short ? 'tw:gap-2 tw:px-3 tw:sm:gap-3 tw:sm:px-4' : 'tw:gap-3 tw:px-4'} tw:min-h-[56px] tw:md:px-5 ${text ? 'tw:py-4' : 'tw:py-3'}`}>
      <Icon name={iconOf(tool)} className="tw:text-primary" />
      <span className="tw:flex-1 tw:min-w-0 tw:break-words">
        <Tag className={`tw:block ${short ? 'tw:text-[15px] tw:sm:text-[16px]' : 'tw:text-[16px]'} tw:leading-snug tw:font-semibold tw:text-ink`}>{(short && tool.short) || tool.title}</Tag>
        {text && tool.description ? <span className="tw:block tw:mt-1 tw:text-[14px] tw:text-muted">{tool.description}</span> : null}
      </span>
      <Icon name="arrow" className={`tw:w-[18px] tw:h-[18px] tw:text-muted ${short ? 'tw:hidden tw:sm:block' : ''}`} />
    </a>
  );
}

export function RelatedTools({ item, items }) {
  return (
    <section className="nk-ui nk-related-tools tw:mt-14" aria-labelledby="nk-related-title">
      <h2 id="nk-related-title" className="tw:text-[24px] tw:md:text-[28px] tw:font-extrabold tw:tracking-tight tw:text-ink tw:mb-5">Relaterte kalkulatorer</h2>
      <div className="tw:grid tw:sm:grid-cols-2 tw:lg:grid-cols-3 tw:gap-4">{(items || relatedTools(item)).map((t) => <ToolCard key={t.slug} tool={t} text />)}</div>
    </section>
  );
}
