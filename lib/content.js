// Build-time content loader. Reads the JSON files written by scripts/export-content.mjs and
// scripts/export-archives.mjs. Runs only during `next build` (static export), never in the browser.
import fs from 'node:fs';
import path from 'node:path';
import { newEntries } from './new-pages.js';

const ROOT = path.join(process.cwd(), 'content');
const cache = {};
// pages merged into another URL (content/site/retired-pages.json): not built, they 301 to their target
export const retired = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT, 'site', 'retired-pages.json'), 'utf8'))).filter(([k]) => k.startsWith('/')));

function readDir(dir) {
  if (cache[dir]) return cache[dir];
  const full = path.join(ROOT, dir);
  cache[dir] = fs.existsSync(full)
    ? fs.readdirSync(full).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(full, f), 'utf8')))
    : [];
  return cache[dir];
}

/** Posts and pages at /<slug>/ (the homepage "hjem" lives at / and is excluded). */
export function getAllEntries() {
  return [...readDir('posts'), ...readDir('pages')].filter((e) => e.path !== '/' && !retired[e.path]).concat(newEntries()); // + brand-new pages (lib/new-pages.js)
}

export function getEntryBySlug(slug) {
  return getAllEntries().find((e) => e.slug === slug) || null;
}

export function getHome() {
  return readDir('pages').find((e) => e.path === '/') || null;
}

/** Archive pages (categories, author, pagination), looked up by their exact WordPress path. */
export function getArchive(p) {
  return readDir('archives').find((a) => a.path === p) || null;
}

/** Archive paths matching a pattern, split into route params by the caller. */
export function getArchivePaths(regex) {
  return readDir('archives').map((a) => a.path).filter((p) => regex.test(p) && !retired[p]);
}

export function getLayout() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'site', 'layout.json'), 'utf8'));
}
