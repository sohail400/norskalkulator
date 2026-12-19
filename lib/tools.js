// Lookups on top of data/tools.js and data/categories.js. Pure functions, used at build time only.
import { tools, popularOrder } from '../data/tools.js';
import { categories, otherCategories } from '../data/categories.js';

export { tools, categories, otherCategories };
export const allCategories = [...categories, ...otherCategories];
const bySlug = new Map(tools.map((t) => [t.slug, t]));
const byCat = new Map(allCategories.map((c) => [c.slug, c]));

export const getTool = (slug) => bySlug.get(slug) || null;
export const getCategory = (slug) => byCat.get(slug) || null;
// hidden: a live page that is not listed in its category, the menu or the search (the two Swedish pages, owner 2026-12-14)
export const toolsIn = (category) => tools.filter((t) => t.category === category && !t.hidden);
export const iconOf = (tool) => tool.icon || byCat.get(tool.category)?.icon || 'math';
export const popular = popularOrder.map((s) => bySlug.get(s));
export const toolPath = (slug) => `/${slug}/`;
export const categoryPath = (slug) => `/kategori/${slug}/`;

/** What the search downloads: title, slug, category, keywords (public/search-index.json). */
export const searchIndex = () => tools.filter((t) => !t.hidden).map((t) => ({ t: t.title, s: t.slug, c: t.category, k: t.keywords }));

const STOP = new Set(['kalkulator', 'kalkulatorer', 'beregn', 'norge', 'og', 'til', 'for', 'fra', 'med', 'av', 'på', 'pa', 'i', 'er', 'en', 'et', 'den', 'det', 'som', 'hva', 'hvor', 'hvordan', 'mange', 'mye', 'slik', 'du', 'din', 'basert', 'ut', '2026', 'regn', 'finn']);
const words = (t) => new Set([t.title, t.slug.replace(/-/g, ' '), t.description, ...(t.keywords || [])].join(' ').toLowerCase().split(/[^\p{L}\d]+/u).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/kalkulator(en)?$/, '')).filter(Boolean));
const cache = new Map();
const wordsOf = (t) => { if (!cache.has(t.slug)) cache.set(t.slug, words(t)); return cache.get(t.slug); };

/** The n most related tools: `pin` (data/tools.js) first, then shared words, then the same category; ties go to the next ones in A–Å order, so all tools get links. */
export function relatedTools(item, n = 6) {
  const mine = words(item);
  const at = tools.findIndex((t) => t.title.localeCompare(item.title, 'nb') >= 0);
  const pinned = (item.pin || []).map(getTool).filter(Boolean);
  const ranked = tools
    .filter((t) => t.slug !== item.slug && t.title !== item.title && !t.hidden && !pinned.includes(t))
    .map((t) => ({ t, score: [...wordsOf(t)].filter((w) => mine.has(w)).length * 2 + (t.category === item.category ? 3 : 0), d: (tools.indexOf(t) - at + tools.length) % tools.length }))
    .sort((a, b) => b.score - a.score || a.d - b.d)
    .slice(0, n).map((x) => x.t);
  return [...pinned, ...ranked].slice(0, n);
}
