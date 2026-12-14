// Search field with suggestions. The behaviour is in components/client/ui.js; public/search-index.json is only
// downloaded when a field gets focus. size: "hero" (homepage), "pill" (header) or "sheet" (phone).
import Icon from './Icon';
import { tools } from '@/lib/tools';

export default function SearchBox({ id, size = 'pill' }) {
  const big = size !== 'pill';
  const label = `Søk i ${tools.length} kalkulatorer`;
  return (
    <form data-search role="search" aria-label="Kalkulatorer" action="/" className={big ? 'tw:w-full' : 'tw:w-[240px]'}>
      <div className={`tw:flex tw:items-center tw:rounded-full tw:bg-white ${size === 'hero' ? 'nk-field-big tw:shadow-search tw:h-[60px] tw:md:h-[66px] tw:pl-5 tw:md:pl-6 tw:pr-2 tw:gap-3 tw:text-primary' : big ? 'nk-field-big tw:h-[56px] tw:pl-5 tw:pr-2 tw:gap-3 tw:text-primary' : 'nk-field tw:h-[44px] tw:px-4 tw:gap-2 tw:text-muted'}`}>
        <Icon name="search" className={big ? '' : 'tw:w-[18px] tw:h-[18px]'} />
        <input
          id={id} type="search" role="combobox" aria-label={label} placeholder={big ? 'Søk etter kalkulator' : label} autoComplete="off" spellCheck="false" enterKeyHint="go"
          aria-autocomplete="list" aria-expanded="false" aria-controls={`${id}-list`}
          className={`tw:flex-1 tw:w-full tw:h-full tw:bg-transparent tw:border-0 tw:p-0 tw:text-ink ${big ? 'tw:text-[18px]' : 'tw:text-[15px]'}`}
        />
        {big ? <button type="submit" className="tw:bg-primary tw:hover:bg-primary-dark tw:text-white tw:font-semibold tw:rounded-full tw:h-[44px] tw:md:h-[48px] tw:px-6 tw:text-[16px]">Søk</button> : null}
      </div>
      <div id={`${id}-list`} role="listbox" aria-label="Forslag" hidden className={`nk-list ${big ? '' : 'nk-list-wide'}`} />
      <p role="status" className="tw:sr-only" />
    </form>
  );
}
