// Root layout: <html lang="nb-NO">, theme CSS, tracking/ads scripts, and the shared header + footer.
// The exact per-page WordPress <body class="...">, menu highlight and CSS (public/css/<hash>.css) are
// written into each HTML file by scripts/postbuild.mjs.
import SiteScripts from '@/components/SiteScripts';
import { SiteHeader, SiteFooter } from '@/components/SiteLayout';
import ThemeScripts from '@/components/ThemeScripts';
import SiteIcons from '@/components/SiteIcons';

// Classes present on every WordPress page (audit: 317/317 pages).
const BASE_BODY_CLASS =
  'wp-custom-logo wp-embed-responsive wp-theme-generatepress nav-float-right one-container header-aligned-left dropdown-click dropdown-click-menu-item';

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="nb-NO">
      <head>
        <SiteScripts />
        <SiteIcons />
      </head>
      <body className={BASE_BODY_CLASS} itemType="https://schema.org/WebPage" itemScope>
        <SiteHeader />
        {children}
        <SiteFooter />
        <ThemeScripts />
      </body>
    </html>
  );
}
