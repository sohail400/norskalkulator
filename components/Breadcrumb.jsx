// Hjem › Kategori › Verktøy. One line (the last step is cut with …), so the page never moves when the font arrives. scripts/seo-layer.mjs writes the same steps into the page's BreadcrumbList schema.
export default function Breadcrumb({ items }) {
  return (
    <nav aria-label="breadcrumbs" className="nk-ui nk-crumbs tw:text-[14px] tw:text-muted">
      <ol className="tw:flex tw:items-center">
        {items.map(([name, href], i) => (
          <li key={name} className={href ? 'tw:flex tw:items-center tw:shrink-0' : 'tw:flex tw:items-center tw:min-w-0'}>
            {i ? <span aria-hidden="true" className="tw:mx-2">›</span> : null}
            {href ? <a href={href} className="tw:inline-flex tw:items-center tw:min-h-[44px] tw:min-w-[44px] tw:lg:min-w-0 tw:hover:text-primary">{name}</a> : <span aria-current="page" className="last tw:truncate">{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
