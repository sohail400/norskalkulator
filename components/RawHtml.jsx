// Renders a WordPress HTML fragment exactly as exported.
//
// <RawElement html={outerHtml} /> re-creates the fragment's outer element (same tag, id, classes,
// attributes) and writes its inner HTML untouched. No extra wrapper <div> is added, so the DOM structure,
// and therefore the GeneratePress CSS, behaves exactly as on WordPress.
//
// Why this matters for calculators: inner HTML (including <script> and <style> from the Custom HTML
// blocks) is written straight into the pre-built HTML file. The browser runs those scripts while it loads
// the page, exactly as on WordPress: global functions, onclick="", DOMContentLoaded and window.onload all
// keep working, and not one character of calculator code changes.
import { createElement } from 'react';
import * as cheerio from 'cheerio';

const RENAME = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', itemscope: 'itemScope', itemtype: 'itemType',
  itemprop: 'itemProp', readonly: 'readOnly', maxlength: 'maxLength', colspan: 'colSpan', rowspan: 'rowSpan',
  crossorigin: 'crossOrigin', datetime: 'dateTime', hreflang: 'hrefLang', srcset: 'srcSet', referrerpolicy: 'referrerPolicy',
};

function styleToObject(css) {
  const obj = {};
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':');
    if (i < 1) continue;
    const prop = decl.slice(0, i).trim();
    const key = prop.startsWith('--') ? prop : prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    obj[key] = decl.slice(i + 1).trim();
  }
  return obj;
}

export function toReactProps(attribs) {
  const props = {};
  for (const [name, value] of Object.entries(attribs)) {
    if (name === 'style') props.style = styleToObject(value);
    else if (name.startsWith('on')) continue; // inline handlers on outer layout elements are not used
    else props[RENAME[name] || name] = name === 'itemscope' ? true : value;
  }
  return props;
}

/** Split an outer-HTML fragment into { tag, attribs, inner } without re-serializing the inner HTML. */
export function splitOuter(html) {
  const $ = cheerio.load(html, null, false);
  const el = $.root().children().first().get(0);
  // Inner HTML is cut out of the original string (not re-serialized), so it stays byte-identical.
  const openEnd = html.indexOf('>') + 1;
  const closeStart = html.lastIndexOf('</');
  return { tag: el.tagName, attribs: el.attribs, inner: html.slice(openEnd, closeStart) };
}

export function RawElement({ html, inner }) {
  if (!html) return null;
  const f = splitOuter(html);
  return createElement(f.tag, { ...toReactProps(f.attribs), dangerouslySetInnerHTML: { __html: inner ?? f.inner }, suppressHydrationWarning: true });
}

/** Writes HTML into an element you define yourself (e.g. <main id="main">), untouched. */
export function RawInner({ as = 'div', html, ...props }) {
  return createElement(as, { ...props, dangerouslySetInnerHTML: { __html: html || '' }, suppressHydrationWarning: true });
}
