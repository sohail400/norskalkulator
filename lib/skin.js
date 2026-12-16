// Gives the original calculators the look of the new design (owner's request, audit/REPORT.md §21).
// Only CSS is translated: the <style> blocks and style="" attributes of an article. Scripts, markup and texts are
// not touched, and sizes, grids and display rules stay as they are, so a calculator behaves exactly as before.
//   colours  navy/blue/black/grey -> the design tokens; red, green, yellow (warnings, scales) stay
//   fonts    -> the site's font        corners -> 12/16 px (buttons 12, iOS look)        shadows and gradients -> none
//   text under 12 px -> 12 px, except small capitals
import postcss from 'postcss';

// iOS look (owner 2026-12-15): grey grouped panels (hero #f5f4f0), iOS separators (line), grey field borders, 12 px buttons
const T = { primary: '#141414', primaryDark: '#000000', soft: '#ecebe6', ink: '#141414', inkSoft: '#3d3d3a', muted: '#6b6a65', line: '#e6e4dd', field: '#8e8e93', hero: '#f5f4f0' };
const FONT = 'var(--font-inter),sans-serif';
const COLOR = /#[0-9a-f]{3,8}\b|rgba?\([^()]*\)/gi;

function parse(c) {
  let r, g, b, a = 1;
  if (c[0] === '#') {
    let h = c.slice(1); if (h.length < 6) h = [...h].map((x) => x + x).join('');
    if (![6, 8].includes(h.length)) return null;
    [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); if (h.length === 8) a = parseInt(h.slice(6), 16) / 255;
  } else {
    const n = c.match(/[\d.]+%?/g) || []; if (n.length < 3 || n.slice(0, 3).some((x) => x.endsWith('%'))) return null;
    [r, g, b] = n.slice(0, 3).map(Number); if (n[3]) a = n[3].endsWith('%') ? parseFloat(n[3]) / 100 : Number(n[3]);
  }
  const [R, G, B] = [r, g, b].map((x) => x / 255); const max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min, l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 0 : max === R ? (((G - B) / d + 6) % 6) * 60 : max === G ? ((B - R) / d + 2) * 60 : ((R - G) / d + 4) * 60;
  return { h, s, l, a };
}

// kind: what the rule is for ("button", "field", "bar" = slider/progress, "active", "hover" or "")
function mapColor(c, role, kind) {
  const p = parse(c);
  if (!p || p.a < 0.9) return c;
  const { h, s, l } = p;
  const blue = h >= 195 && h <= 262 && s > 0.12;
  const neutral = s <= 0.12 || l > 0.975;
  if (!blue && !neutral) { // a colour with a meaning, except on buttons
    if (kind.includes('button') && (role === 'background' || role === 'border') && s > 0.3 && l > 0.15 && l < 0.7) return kind.includes('hover') ? T.primaryDark : T.primary;
    return c;
  }
  const strong = blue && s > 0.45;
  if (role === 'background') {
    if (l > 0.99) return c;
    if (l >= 0.955) return strong && l < 0.97 ? T.soft : T.hero;
    if (l >= 0.9) return strong ? T.soft : neutral ? T.hero : T.soft;
    if (l >= 0.78) return T.line;
    if (l >= 0.4 && !strong) return c;
    if (kind.includes('hover')) return T.primaryDark;
    if (l >= 0.4 || /button|bar|active/.test(kind)) return T.primary;
    return T.ink;
  }
  if (role === 'text') {
    if (l > 0.64) return c;
    if (strong && l >= 0.3) return T.primary;
    if (l < 0.25) return T.ink;
    if (l < 0.39) return T.inkSoft;
    return T.muted;
  }
  if (role === 'border') {
    if (l > 0.99) return c;
    if (blue && l > 0.28 && l < 0.45 && !strong) return c; // thin lines on a dark panel
    if (/active|hover|focus/.test(kind) && l < 0.6) return T.primary;
    if (kind.includes('button')) return l < 0.6 ? T.primary : T.line;
    if (kind.includes('field')) return T.field;
    return T.line;
  }
  return l < 0.6 ? T.primary : c; // accent-color, fill, stroke, caret
}

function roleOf(prop) {
  if (/^background(-color|-image)?$/.test(prop)) return 'background';
  if (prop === 'color') return 'text';
  if (/^(border|outline)/.test(prop)) return 'border';
  if (/^(accent-color|fill|stroke|caret-color)$/.test(prop)) return 'accent';
  return null;
}

// text smaller than 12 px is hard to read on a phone: raised to 12 px (owner's request 2026-12-14)
const minSize = (v) => v
  .replace(/^\s*([\d.]+)(px|rem)(\s*(?:!important)?\s*)$/i, (m, n, u, z) => ((u.toLowerCase() === 'px' ? +n : +n * 16) < 12 && +n > 0 ? (u.toLowerCase() === 'px' ? '12px' : '0.75rem') + z : m))
  .replace(/^\s*([\d.]+)(em|%)(\s*(?:!important)?\s*)$/i, (m, n, u, z) => ((u === '%' ? +n / 100 : +n) < 0.9 && +n > 0 ? `max(12px, ${n}${u})${z}` : m));

/** One declaration -> its new value (or the same). */
function mapDecl(prop, value, kind) {
  prop = prop.toLowerCase();
  if (/data:|url\(/i.test(value)) return value;
  if (prop === 'font-size') return kind.includes('caps') ? value : minSize(value);
  if (prop === 'font-family') return /mono|courier/i.test(value) || value.trim() === 'inherit' ? value : FONT;
  if (prop === 'font' && !kind.includes('caps')) value = value.replace(/^((?:[a-z-]+\s+|\d{3}\s+)*)([\d.]+(?:px|rem))/i, (_, a, z) => a + minSize(z));
  if (prop === 'font') { const m = value.match(/^(.*?\d(?:px|rem|em|%)(?:\s*\/\s*[\d.]+\w*)?)\s+(?!inherit)(.+)$/i); return m && !/mono|courier/i.test(m[2]) ? `${m[1]} ${FONT}` : value; }
  if (prop === 'box-shadow') return /inset|^\s*0(px)?\s+0(px)?\s+0(px)?\s|none|var\(/i.test(value) || /focus/.test(kind) ? value.replace(COLOR, (c) => mapColor(c, 'border', 'active')) : 'none';
  if (prop === 'border-radius') {
    const m = value.trim().match(/^([\d.]+)px$/); if (!m) return value;
    const n = +m[1]; if (n < 3 || n > 40) return value;
    if (kind.includes('bar')) return value;
    return kind.includes('button') ? '12px' : kind.includes('field') || n <= 6 ? '12px' : '16px';
  }
  // iOS look: thin 1 px field borders (many calculators had 2 px)
  if (/^border(-(top|right|bottom|left))?(-width)?$/.test(prop) && kind.includes('field') && !kind.includes('button')) value = value.replace(/(^|\s)2px(?=\s|$)/, (m, a) => `${a}1px`);
  const role = roleOf(prop) || (prop.startsWith('--') ? 'var' : null);
  if (!role) return value;
  if (role === 'background' && /gradient\(/i.test(value)) {
    if (/var\(|repeating|calc\(/i.test(value) || kind.includes('bar')) return value.replace(COLOR, (c) => mapColor(c, 'background', 'bar'));
    const colors = [...new Set(value.match(COLOR) || [])];
    const mapped = colors.map((c) => mapColor(c, 'background', kind));
    // one flat colour, unless the gradient is a scale with several meanings (red, yellow, green)
    if (colors.length && colors.every((c, i) => mapped[i] !== c || parse(c)?.l > 0.9)) return mapped[0];
    return value;
  }
  if (role === 'var') return /^\s*(#|rgb)/i.test(value) ? value.replace(COLOR, (c) => { const l = parse(c)?.l ?? 1; return /text|ink|fg|muted|grey|gray/i.test(prop) ? mapColor(c, 'text', '') : /border|line/i.test(prop) ? mapColor(c, 'border', '') : mapColor(c, 'background', l < 0.4 && !/bg|panel|card/i.test(prop) ? 'active' : ''); }) : value;
  return value.replace(COLOR, (c) => mapColor(c, role, kind));
}

const tagKind = (tag, type) => (tag === 'button' || (tag === 'input' && /^(button|submit|reset)$/.test(type || '')) ? 'button' : ['input', 'select', 'textarea'].includes(tag) ? (type === 'range' ? 'bar' : 'field') : '');

/** What a selector is about: from the elements it matches in this article, else from its name. */
function kindOf(selector, $, cache) {
  if (cache.has(selector)) return cache.get(selector);
  const last = selector.split(/[\s>+~]+/).pop() || '';
  const found = new Set();
  if (/range|thumb|track|slider|progress|-?bar\b|fill/i.test(last)) found.add('bar');
  if (/:hover/.test(selector)) found.add('hover');
  if (/:focus/.test(selector)) found.add('focus');
  if (/active|selected|checked|current|\.on\b|is-on|\bsel\b/i.test(selector)) found.add('active');
  let n = 0;
  try { const el = $(selector.replace(/::?[a-z-]+(\([^)]*\))?/gi, '') || '*'); n = el.length; if (n && n < 400) el.each((_, e) => { const k = tagKind(e.tagName, e.attribs.type) || (e.attribs.role === 'button' ? 'button' : ''); if (k) found.add(k); }); } catch { /* selector cheerio cannot read: use the name */ }
  if (!n) { if (/btn|button/i.test(last)) found.add('button'); else if (/input|select|textarea/i.test(last)) found.add('field'); }
  const kind = [...found].join(' ');
  cache.set(selector, kind);
  return kind;
}

/** Rules for bare elements (body, h2, button …) apply to the article only, not to the site's header and footer. */
function scope(selector) {
  if (/^(html|body)$/i.test(selector)) return '.entry-content';
  if (/^(html|body)\s+/i.test(selector)) return selector.replace(/^(html|body)\s+/i, '.entry-content ');
  return /^(\*|[a-z][a-z0-9]*)(?![\w-])/i.test(selector) && !/[.#]/.test(selector) ? `:where(.entry-content) ${selector}` : selector;
}

export function skinCss(css, $, cache = new Map()) {
  let root;
  try { root = postcss.parse(css); } catch { return css; }
  root.walkDecls((d) => {
    const rule = d.parent;
    if (rule.type === 'atrule' && /font-face/i.test(rule.name)) return;
    let kind = rule.type === 'rule' ? [...new Set(rule.selectors.flatMap((s) => kindOf(s, $, cache).split(' ')))].join(' ') : '';
    // small capitals (labels such as "ÅR TIL FIRE") keep their size: at 12 px they no longer fit their box
    if (/^font(-size)?$/i.test(d.prop) && rule.nodes?.some((n) => n.prop === 'text-transform' && /uppercase/i.test(n.value))) kind += ' caps';
    const v = mapDecl(d.prop, d.value, kind);
    if (v !== d.value) d.value = v;
  });
  root.walkRules((r) => {
    if (r.parent.type === 'atrule' && /keyframes/i.test(r.parent.name)) return;
    const s = r.selectors.map(scope);
    if (s.join() !== r.selectors.join()) r.selectors = s;
    // the page itself has its own background, width and padding
    if (r.selectors.every((x) => x === '.entry-content')) r.walkDecls(/^(background.*|margin.*|padding.*|max-width|width|min-height|display|height|align-items|justify-content|font-size|line-height)$/i, (d) => d.remove());
  });
  return root.toString();
}

export function skinInline(style, tag, type) {
  return style.replace(/([\w-]+)(\s*:\s*)([^;]+)/g, (m, prop, colon, value) => {
    const important = /\s*!important\s*$/i.test(value) ? value.match(/\s*!important\s*$/i)[0] : '';
    return prop + colon + mapDecl(prop, value.slice(0, value.length - important.length), tagKind(tag, type)) + important;
  });
}

/** The calculate button in the main colour (most calculators had it white with a border). Only buttons with an id. */
export function mainButtons($, content) {
  const ids = $(content).find('button[id], input[type=button][id], input[type=submit][id]').get()
    .filter((b) => /^(beregn|regn ut|kalkuler|sjekk|konverter|generer|räkna)/i.test(($(b).text() || b.attribs.value || '').trim()) && /^[A-Za-z][\w-]*$/.test(b.attribs.id)).map((b) => `#page #${b.attribs.id}`);
  return ids.length ? `${ids.join(',')}{background:${T.primary};border-color:${T.primary};color:#fff}${ids.map((i) => `${i}:hover`).join(',')}{background:${T.primaryDark}}` : '';
}
