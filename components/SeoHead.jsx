// Page <head> SEO tags, copied verbatim from the WordPress (Rank Math) output.
// React 19 hoists <title>, <meta> and <link> into <head> automatically.
// JSON-LD blocks are output unchanged, byte for byte.
export default function SeoHead({ head }) {
  if (!head) return null;
  return (
    <>
      {head.title ? <title>{head.title}</title> : null}
      {head.description != null ? <meta name="description" content={head.description} /> : null}
      {head.robots ? <meta name="robots" content={head.robots} /> : null}
      {head.canonical ? <link rel="canonical" href={head.canonical} /> : null}
      {head.prev ? <link rel="prev" href={head.prev} /> : null}
      {head.next ? <link rel="next" href={head.next} /> : null}
      {head.meta.map((m, i) =>
        m.property ? <meta key={i} property={m.property} content={m.content} /> : <meta key={i} name={m.name} content={m.content} />,
      )}
      {head.jsonld.map((j, i) => (
        <script key={`ld${i}`} type="application/ld+json" className={j.className || undefined} dangerouslySetInnerHTML={{ __html: j.json }} />
      ))}
    </>
  );
}
