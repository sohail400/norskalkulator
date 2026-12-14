// Root layout: <html lang="nb-NO">, design tokens and font, tracking/ads scripts. Header and footer are in components/Shell.jsx.
// scripts/postbuild.mjs then writes into each HTML file: the WordPress <body class="...">, the CSS (inside the page)
// and, for articles and tools, the page's own WordPress CSS.
import localFont from 'next/font/local';
import './globals.css';
import SiteScripts from '@/components/SiteScripts';
import SiteIcons from '@/components/SiteIcons';

// No preload: Chrome waits for a preloaded font before the first paint (slow phone: 3.0 s instead of 0.8 s). The stand-in fonts (globals.css) have the same widths, so nothing moves.
const inter = localFont({ src: './fonts/inter-latin.woff2', weight: '400 800', variable: '--font-inter', display: 'swap', preload: false, adjustFontFallback: false, fallback: ['inter-a', 'inter-r', 'sans-serif'] });

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="nb-NO" className={inter.variable}>
      <head>
        <SiteScripts />
        <SiteIcons />
      </head>
      <body itemType="https://schema.org/WebPage" itemScope>{children}</body>
    </html>
  );
}
