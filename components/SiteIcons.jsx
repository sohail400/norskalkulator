// Site icons and the main RSS feed link, verbatim from WordPress <head> (same on every page).
export default function SiteIcons() {
  return (
    <>
      <link rel="alternate" type="application/rss+xml" title="Norskalkulator » strøm" href="https://norskalkulator.com/feed/" />
      <link rel="icon" href="https://norskalkulator.com/wp-content/uploads/2025/12/cropped-norskalkulator-32x32.jpg" sizes="32x32" />
      <link rel="icon" href="https://norskalkulator.com/wp-content/uploads/2025/12/cropped-norskalkulator-192x192.jpg" sizes="192x192" />
      <link rel="apple-touch-icon" href="https://norskalkulator.com/wp-content/uploads/2025/12/cropped-norskalkulator-180x180.jpg" />
      <meta name="msapplication-TileImage" content="https://norskalkulator.com/wp-content/uploads/2025/12/cropped-norskalkulator-270x270.jpg" />
    </>
  );
}
