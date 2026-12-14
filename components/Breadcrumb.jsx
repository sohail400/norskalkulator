// Hjem › Kategori › Verktøy. scripts/seo-layer.mjs writes the same steps into the page's BreadcrumbList schema.
export default function Breadcrumb({ items }) {
  return (
    <nav aria-label="breadcrumbs" className="nk-ui nk-crumbs tw:text-[14px] tw:text-muted">
      <ol className="tw:flex tw:flex-wrap tw:items-center">
        {items.map(([name, href], i) => (
          <li key={name} className="tw:flex tw:items-center">
            {i ? <span aria-hidden="true" className="tw:mx-2">›</span> : null}
            {href ? <a href={href} className="tw:inline-flex tw:items-center tw:min-h-[44px] tw:min-w-[44px] tw:lg:min-w-0 tw:hover:text-primary">{name}</a> : <span aria-current="page" className="last">{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
