import { Logo } from './Header';
import { categories, otherCategories, getTool, categoryPath, toolPath } from '@/lib/tools';
import { footerTools, footerText, legalLinks, social, email } from '@/data/site';

const Title = ({ children }) => <p className="tw:text-[15px] tw:font-extrabold tw:text-ink tw:mb-2">{children}</p>;
const link = 'tw:inline-flex tw:max-w-full tw:[overflow-wrap:anywhere] tw:leading-snug tw:items-center tw:min-h-[44px] tw:lg:min-h-[34px] tw:min-w-[44px] tw:text-[15px] tw:text-ink-soft tw:hover:text-primary';
const Links = ({ items, className = '' }) => <ul className={className}>{items.map(([name, href]) => <li key={href}><a href={href} className={link}>{name}</a></li>)}</ul>;

export default function Footer() {
  return (
    <footer className="nk-ui nk-footer tw:mt-20 tw:border-t tw:border-line tw:bg-hero">
      <div className="tw:max-w-[1160px] tw:mx-auto tw:px-5 tw:py-12 tw:grid tw:gap-x-10 tw:gap-y-10 tw:lg:grid-cols-[1.1fr_2.1fr_0.8fr_1.1fr]">
        <div>
          <Logo />
          <p className="tw:mt-2 tw:text-[15px] tw:text-muted">{footerText}</p>
        </div>
        <nav aria-label="Populære verktøy"><Title>Populære verktøy</Title><Links className="tw:grid tw:grid-cols-[repeat(2,minmax(0,1fr))] tw:gap-x-5" items={footerTools.map((s) => [getTool(s).title, toolPath(s)])} /></nav>
        <nav aria-label="Kategorier i bunnen"><Title>Kategorier</Title><Links className="tw:grid tw:grid-cols-2 tw:lg:grid-cols-1" items={[...categories, ...otherCategories].map((c) => [c.name, categoryPath(c.slug)])} /></nav>
        <nav aria-label="Om nettstedet"><Title>Norskalkulator</Title>
          <Links className="tw:grid tw:grid-cols-2 tw:lg:grid-cols-1" items={legalLinks} />
          <ul className="tw:mt-3">{social.map(([n, h]) => <li key={h} className="tw:inline-block tw:mr-4"><a href={h} target="_blank" rel="noopener" className={link}>{n}</a></li>)}</ul>
          <a href={`mailto:${email}`} className={`${link} tw:break-all`}>{email}</a>
        </nav>
      </div>
      <p className="tw:max-w-[1160px] tw:mx-auto tw:px-5 tw:pb-8 tw:text-[14px] tw:text-muted">© 2026 Norskalkulator.com</p>
    </footer>
  );
}
