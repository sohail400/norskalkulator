// Brand-new pages (owner's request 2026-12-15): calculators that never existed on WordPress, so they have no copy in
// content/posts. Their content is a data file (data/pages/<slug>.js, listed in newPages in data/pages/index.js), rendered
// by components/ToolPage.jsx like /tabelltrekk-kalkulator/. ToolPage and postbuild expect a WordPress "entry"; this
// builds one from the site's shared parts (author box, byline, publisher schema) taken from the tabelltrekk entry,
// with everything page-specific (URL, title, ids, category) set for the new page.
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { newPages } from '../data/pages/index.js';
import { getCategory } from './tools.js';

const ORIGIN = 'https://norskalkulator.com';
const TEMPLATE = 'content/posts/tabelltrekk-kalkulator.json';
let cache = null;

export function newEntry(page) {
  const t = JSON.parse(fs.readFileSync(path.join(process.cwd(), TEMPLATE), 'utf8'));
  const url = `${ORIGIN}/${page.slug}/`;
  const cat = page.category ? new URL(page.category.url).pathname.split('/')[2] : null; // info pages have no category
  const catName = cat ? getCategory(cat)?.name || page.category.name : null;
  const $ = cheerio.load(t.articleHtml, null, false);
  const byline = $.html('.byline');
  const box = $.html('.saboxplugin-wrap');
  const set = { 'og:url': url, 'og:title': page.title, 'twitter:title': page.title, 'og:description': page.description, 'twitter:description': page.description, 'og:updated_time': page.updated, ...(catName ? { 'article:section': catName } : {}) };
  const meta = t.head.meta
    .filter((m) => m.property !== 'article:tag' && !/^twitter:(label|data)2$/.test(m.name || ''))
    .map((m) => (set[m.property || m.name] ? { ...m, content: set[m.property || m.name] } : m));
  return {
    slug: page.slug,
    kind: 'post',
    wpId: page.slug,
    url,
    path: `/${page.slug}/`,
    lastmod: page.updated,
    isNew: true,
    bodyTag: t.bodyTag.replace(/ postid-\d+/, ''),
    head: { title: page.title, description: page.description, robots: t.head.robots, canonical: url, meta, jsonld: t.head.jsonld },
    breadcrumbsHtml: `<nav aria-label="breadcrumbs" class="rank-math-breadcrumb"><p><a href="${ORIGIN}">Home</a>${cat ? ` » <a href="${ORIGIN}/kategori/${cat}/">${catName}</a>` : ''}</p></nav>`,
    articleHtml: `<article id="post-${page.slug}" class="post type-post status-publish format-standard hentry${cat ? ` category-${cat}` : ''}" itemtype="https://schema.org/CreativeWork" itemscope=""><div class="inside-article">`
      + `<header class="entry-header"><h1 class="entry-title" itemprop="headline">${page.h1}</h1><div class="entry-meta">${byline}</div></header>`
      + `<div class="entry-content" itemprop="text">${box}</div>`
      + `<footer class="entry-meta" aria-label="Entry meta">${cat ? `<span class="cat-links"><span class="screen-reader-text">Kategorier </span><a href="${ORIGIN}/kategori/${cat}/" rel="category tag">${catName}</a></span>` : ''}</footer>`
      + '</div></article>',
    siteKitContentEvents: t.siteKitContentEvents.replace(/"postID":\d+/, '"postID":0'),
  };
}

/** Entries for all new pages (data/pages/index.js newPages). */
export function newEntries() {
  cache ||= Object.values(newPages).map(newEntry);
  return cache;
}
