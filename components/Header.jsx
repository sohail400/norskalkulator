// Sticky header: logo, category menu, all categories and a search button. On phones: logo, search and a full-screen menu.
import Icon from './Icon';
import SearchBox from './SearchBox';
import MegaMenu from './MegaMenu';
import { categories, otherCategories, getCategory, categoryPath } from '@/lib/tools';
import { headerLinks } from '@/data/site';

// App icon (owner 2026-12-15; black/off-white theme 2026-12-16): warm grey tile with a grey calculator. Inline SVG with a fixed size,
// so nothing is downloaded and nothing moves.
const AppIcon = () => (
  <svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true" focusable="false" className="nk-appicon tw:shrink-0 tw:mr-2">
    <rect width="64" height="64" rx="15" fill="#ecebe6" />
    <g fill="none" stroke="#636366" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><rect x="19" y="13" width="26" height="38" rx="5" /><path d="M25 21h14" /></g>
    <g fill="#636366"><circle cx="26" cy="31" r="2.3" /><circle cx="32" cy="31" r="2.3" /><circle cx="38" cy="31" r="2.3" /><circle cx="26" cy="38" r="2.3" /><circle cx="32" cy="38" r="2.3" /><circle cx="38" cy="38" r="2.3" /><circle cx="26" cy="45" r="2.3" /><circle cx="32" cy="45" r="2.3" /><circle cx="38" cy="45" r="2.3" /></g>
  </svg>
);
export const Logo = ({ className = '' }) => (
  <a href="/" aria-label="norskalkulator, til forsiden" className={`tw:inline-flex tw:items-center tw:min-h-[44px] tw:font-extrabold tw:tracking-tight tw:text-ink tw:text-[21px] ${className}`}><AppIcon />norskalkulator</a>
);
const round = 'tw:inline-flex tw:items-center tw:justify-center tw:w-[44px] tw:h-[44px] tw:p-0 tw:rounded-full tw:bg-transparent tw:text-ink tw:hover:bg-primary-soft';
const SheetTop = ({ label }) => (
  <div className="tw:flex tw:items-center tw:justify-between tw:h-[64px] tw:px-5 tw:border-b tw:border-line"><Logo /><button type="button" data-close aria-label={label} className={round}><Icon name="close" /></button></div>
);
const sheetLink = 'tw:flex tw:items-center tw:gap-3 tw:min-h-[52px] tw:border-b tw:border-line tw:text-[17px] tw:font-semibold tw:text-ink';

export default function Header({ current }) {
  return (
    <>
      {/* The bar sticks, not the <header> (which has no box of its own): Google's Auto Ads may put an ad inside <header>,
          and it must scroll away with the page instead of covering the screen. */}
      <header className="nk-ui nk-header tw:contents">
        <div className="nk-bar tw:sticky tw:top-0 tw:z-50 tw:bg-white tw:border-b tw:border-line">
        <div className="tw:max-w-[1160px] tw:mx-auto tw:px-5 tw:h-[64px] tw:lg:h-[72px] tw:flex tw:items-center tw:gap-7">
          <Logo />
          <nav aria-label="Hovedmeny" className="nk-topnav tw:hidden tw:lg:flex tw:items-center tw:gap-x-[18px] tw:text-[15px] tw:min-w-0">
            <button type="button" id="nk-cat-button" aria-expanded="false" aria-controls="nk-mega" className="tw:inline-flex tw:items-center tw:gap-1 tw:min-h-[44px] tw:p-0 tw:bg-transparent tw:text-ink tw:font-semibold tw:text-[16px]">Kategorier<Icon name="chevron" className="tw:w-[18px] tw:h-[18px]" /></button>
            {headerLinks.map(getCategory).map((c) => (
              <a key={c.slug} href={categoryPath(c.slug)} aria-current={c.slug === current ? 'page' : undefined} className={`${['maltid', 'dato-og-tid'].includes(c.slug) ? 'tw:hidden tw:xl:inline-flex' : 'tw:inline-flex'} tw:items-center tw:min-h-[44px] tw:whitespace-nowrap tw:hover:text-primary ${c.slug === current ? 'tw:text-primary tw:font-semibold' : 'tw:text-ink-soft'}`}>{c.short || c.name}</a>
            ))}
          </nav>
          {/* No search box in the bar (owner 2026-12-21: the homepage has one); the icon opens the search sheet on all widths */}
          <div className="tw:flex tw:ml-auto tw:gap-1">
            <button type="button" data-open="nk-find" aria-label="Søk" className={round}><Icon name="search" /></button>
            <button type="button" data-open="nk-menu" aria-label="Meny" className={`${round} tw:lg:hidden`}><Icon name="menu" /></button>
          </div>
        </div>
        <MegaMenu />
        </div>
      </header>
      <dialog id="nk-menu" className="nk-ui nk-sheet" aria-label="Meny">
        <SheetTop label="Lukk menyen" />
        <nav aria-label="Mobilmeny" className="tw:px-5 tw:pb-10">
          {[...categories, ...otherCategories].map((c) => <a key={c.slug} href={categoryPath(c.slug)} className={sheetLink}><Icon name={c.icon} className="tw:text-primary" />{c.name}</a>)}
          <a href="/#alle-kalkulatorer" className={sheetLink}><Icon name="arrow" className="tw:text-primary" />Alle kalkulatorer A–Å</a>
          <a href="/om-oss/" className={sheetLink}>Om oss</a>
          <a href="/metodikk/" className={sheetLink}>Metodikk</a>
          <a href="/kontakt-oss/" className={sheetLink}>Kontakt</a>
        </nav>
      </dialog>
      <dialog id="nk-find" className="nk-ui nk-sheet" aria-label="Søk">
        <SheetTop label="Lukk søket" />
        <div className="tw:p-5"><SearchBox id="nk-search-phone" size="sheet" /></div>
      </dialog>
    </>
  );
}
