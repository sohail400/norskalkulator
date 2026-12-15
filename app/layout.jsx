// Root layout: <html lang="nb-NO">, design tokens, system font (no web font), tracking/ads scripts. Header and footer are in components/Shell.jsx.
// scripts/postbuild.mjs then writes into each HTML file: the WordPress <body class="...">, the CSS (inside the page)
// and, for articles and tools, the page's own WordPress CSS.
import './globals.css';
import SiteScripts from '@/components/SiteScripts';
import SiteIcons from '@/components/SiteIcons';


// viewportFit cover: the page may run under the iPhone's notch and rounded corners; globals.css pads with env(safe-area-inset-*).
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="nb-NO">
      <head>
        <SiteScripts />
        <SiteIcons />
      </head>
      <body itemType="https://schema.org/WebPage" itemScope>{children}</body>
    </html>
  );
}
