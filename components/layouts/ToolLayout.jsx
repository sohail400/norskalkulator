// Layout of a tool page (and of articles and info pages): breadcrumb, H1, intro, pills, calculator, content with
// a sticky "På denne siden" on desktop, related tools.
//   calculator: shown over the full width above the content (pages with a data file)
//   children:   the content; on WordPress pages this is the original article, calculator included
import Shell from '../Shell';
import SeoHead from '../SeoHead';
import Breadcrumb from '../Breadcrumb';
import { RelatedTools } from '../Cards';

const pill = 'tw:inline-flex tw:items-center tw:min-h-[32px] tw:px-3 tw:rounded-full tw:bg-primary-soft tw:text-[14px] tw:text-ink-soft';

export function PageHeader({ h1, intro, updated, byline, source }) {
  const [y, m, d] = (updated || '').slice(0, 10).split('-');
  const longWord = /[^\s-]{22,}/.test(h1); // would be cut in the middle on a phone
  return (
    <header className="nk-ui entry-header tw:mb-6">
      <h1 className={`entry-title tw:text-left tw:normal-case ${longWord ? 'tw:text-[25px]' : 'tw:text-[30px]'} tw:md:text-[40px] tw:leading-[1.15] tw:font-extrabold tw:tracking-tight tw:text-ink tw:break-words`} itemProp="headline">{h1}</h1>
      {intro ? <p className="nk-intro tw:mt-3 tw:max-w-[760px] tw:text-[16px] tw:md:text-[17px] tw:text-ink-soft">{intro}</p> : null}
      {updated ? (
        <div className="entry-meta tw:mt-3 tw:flex tw:flex-wrap tw:items-center tw:gap-2">
          <span className={`posted-on ${pill}`}><span className="nk-updated">Sist oppdatert:&nbsp;</span><time className="entry-date updated-date" dateTime={updated} itemProp="dateModified">{`${d}.${m}.${y}`}</time></span>
          {source ? <a href={source.url} target="_blank" rel="noopener" className="tw:inline-flex tw:items-center tw:min-h-[44px]"><span className={`${pill} tw:hover:text-primary`}>Kilde:&nbsp;{source.name}</span></a> : null}
          {byline ? <span className="byline tw:text-[14px] tw:text-muted" dangerouslySetInnerHTML={{ __html: byline }} /> : null}
        </div>
      ) : null}
    </header>
  );
}

export default function ToolLayout({ head, category, crumbs, header, article, calculator, children, toc = [], related, relatedTo }) {
  const hasToc = toc.length > 1;
  return (
    <Shell current={category}>
      <SeoHead head={head} />
      <div id="page" className="tw:box-border tw:max-w-[1160px] tw:mx-auto tw:px-5">
        <main className="site-main" id="main">
          <div className="tw:pt-2 tw:md:pt-4">{crumbs ? <Breadcrumb items={crumbs} /> : <div className="tw:h-6" />}</div>
          <article {...article}>
            <div className="inside-article">
              {calculator ? <>{header}{calculator}</> : null}
              <div className={`${calculator ? 'tw:mt-10 tw:lg:mt-12' : ''} ${hasToc ? 'tw:lg:grid tw:lg:grid-cols-[minmax(0,1fr)_240px] tw:lg:gap-12' : ''}`}>
                <div className={`tw:min-w-0 ${hasToc ? '' : 'tw:max-w-[900px]'}`}>
                  {calculator ? null : header}
                  {children}
                </div>
                {hasToc ? (
                  <aside className="nk-ui tw:hidden tw:lg:block">
                    <nav aria-label="På denne siden" className="nk-toc tw:sticky tw:top-[96px] tw:max-h-[calc(100vh-120px)] tw:overflow-y-auto tw:border-l tw:border-line tw:pl-5">
                      <p className="tw:mb-2 tw:text-[15px] tw:font-extrabold tw:text-ink">På denne siden</p>
                      <ul>{toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="tw:block tw:py-[6px] tw:text-[14px] tw:leading-snug tw:text-muted tw:hover:text-primary">{t.text}</a></li>)}</ul>
                    </nav>
                  </aside>
                ) : null}
              </div>
            </div>
          </article>
          {related || relatedTo ? <RelatedTools item={relatedTo} items={related} /> : null}
        </main>
      </div>
    </Shell>
  );
}
