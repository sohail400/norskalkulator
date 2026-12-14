// Sticky header: logo, category menu, top categories and search. On phones: logo, search and a full-screen menu.
import Icon from './Icon';
import SearchBox from './SearchBox';
import MegaMenu from './MegaMenu';
import { categories, otherCategories, getCategory, categoryPath } from '@/lib/tools';
import { headerLinks } from '@/data/site';

export const Logo = ({ className = '' }) => (
  <a href="/" aria-label="norskkalkulator, til forsiden" className={`tw:inline-flex tw:items-center tw:min-h-[44px] tw:font-extrabold tw:tracking-tight tw:text-ink tw:text-[21px] ${className}`}>norsk<span className="tw:text-primary">kalkulator</span></a>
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
          <nav aria-label="Hovedmeny" className="tw:hidden tw:lg:flex tw:items-center tw:gap-6 tw:text-[16px]">
            <button type="button" id="nk-cat-button" aria-expanded="false" aria-controls="nk-mega" className="tw:inline-flex tw:items-center tw:gap-1 tw:min-h-[44px] tw:p-0 tw:bg-transparent tw:text-ink tw:font-semibold tw:text-[16px]">Kategorier<Icon name="chevron" className="tw:w-[18px] tw:h-[18px]" /></button>
            {headerLinks.map(getCategory).map((c) => (
              <a key={c.slug} href={categoryPath(c.slug)} aria-current={c.slug === current ? 'page' : undefined} className={`tw:inline-flex tw:items-center tw:min-h-[44px] tw:hover:text-primary ${c.slug === current ? 'tw:text-primary tw:font-semibold' : 'tw:text-ink-soft'}`}>{c.short || c.name}</a>
            ))}
          </nav>
          <div className="tw:hidden tw:lg:block tw:ml-auto"><SearchBox id="nk-search-top" /></div>
          <div className="tw:flex tw:lg:hidden tw:ml-auto tw:gap-1">
            <button type="button" data-open="nk-find" aria-label="Søk" className={round}><Icon name="search" /></button>
            <button type="button" data-open="nk-menu" aria-label="Meny" className={round}><Icon name="menu" /></button>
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
