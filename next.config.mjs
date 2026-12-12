// Static export: every page is pre-built to plain HTML in out/ and served by Cloudflare as static files.
// trailingSlash: true keeps the WordPress URL format exactly: /tabelltrekk-kalkulator/ -> out/tabelltrekk-kalkulator/index.html
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true }, // keep original /wp-content/uploads/ image URLs untouched
  reactStrictMode: true,
};

export default nextConfig;
