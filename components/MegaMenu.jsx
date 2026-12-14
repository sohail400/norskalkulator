// The "Kategorier" panel: every category with its five best known tools. Plain links, so search engines can follow them.
import Icon from './Icon';
import { categories, otherCategories, getTool, toolsIn, categoryPath, toolPath } from '@/lib/tools';

export default function MegaMenu() {
  return (
    <div id="nk-mega" hidden className="tw:absolute tw:left-0 tw:right-0 tw:top-full tw:bg-white tw:border-b tw:border-line tw:max-h-[calc(100vh-72px)] tw:overflow-y-auto">
      <nav aria-label="Alle kategorier" className="tw:max-w-[1160px] tw:mx-auto tw:px-5 tw:py-8 tw:grid tw:grid-cols-4 tw:gap-x-8 tw:gap-y-8">
        {categories.map((c) => (
          <div key={c.slug}>
            <a href={categoryPath(c.slug)} className="tw:flex tw:items-center tw:gap-2 tw:min-h-[44px] tw:font-extrabold tw:text-ink tw:hover:text-primary"><Icon name={c.icon} className="tw:text-primary" />{c.name}</a>
            <ul>{c.top.map((s) => <li key={s}><a href={toolPath(s)} className="tw:block tw:py-[7px] tw:text-[15px] tw:text-ink-soft tw:hover:text-primary">{getTool(s).title}</a></li>)}</ul>
            <a href={categoryPath(c.slug)} className="tw:inline-flex tw:items-center tw:min-h-[44px] tw:text-[15px] tw:font-semibold tw:text-primary">Se alle {toolsIn(c.slug).length}<span className="tw:sr-only"> i {c.name}</span></a>
          </div>
        ))}
        <div>
          <a href="/#alle-kalkulatorer" className="tw:flex tw:items-center tw:gap-2 tw:min-h-[44px] tw:font-extrabold tw:text-ink tw:hover:text-primary"><Icon name="arrow" className="tw:text-primary" />Alle kalkulatorer A–Å</a>
          <ul>{otherCategories.map((c) => <li key={c.slug}><a href={categoryPath(c.slug)} className="tw:block tw:py-[7px] tw:text-[15px] tw:text-ink-soft tw:hover:text-primary">{c.name}</a></li>)}</ul>
        </div>
      </nav>
    </div>
  );
}
