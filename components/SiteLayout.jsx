// Site-wide header and footer: the exact GeneratePress markup from WordPress (content/site/layout.json),
// identical on all 321 pages. Edit the markup by re-running scripts/extract-layout.mjs, not by hand.
import { getLayout } from '@/lib/content';
import { RawElement } from './RawHtml';

export function SiteHeader() {
  const l = getLayout();
  return (
    <>
      <RawElement html={l.skipLinkHtml} />
      <RawElement html={l.headerHtml} />
    </>
  );
}

export function SiteFooter() {
  const l = getLayout();
  return (
    <>
      <RawElement html={l.footerHtml} />
      <RawElement html={l.backToTopHtml} />
    </>
  );
}

/** The GeneratePress content wrapper: #page > #content > #primary > main#main (+ #right-sidebar on 9 pages) */
export function ContentShell({ children, sidebarHtml }) {
  return (
    <div className="site grid-container container" id="page">
      <div className="site-content" id="content">
        <div className="content-area" id="primary">
          {children}
        </div>
        {sidebarHtml ? <RawElement html={sidebarHtml} /> : null}
      </div>
    </div>
  );
}
