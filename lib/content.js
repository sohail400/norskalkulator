// Build-time content loader. Reads the JSON files written by scripts/export-content.mjs.
// Runs only on the server during `next build` (static export), never in the browser.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.join(process.cwd(), 'content');

function readDir(dir) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(full, f), 'utf8')));
}

let cache;
function all() {
  if (!cache) cache = [...readDir('posts'), ...readDir('pages')];
  return cache;
}

/** Every single post/page that lives at /<slug>/ (posts and pages share the flat URL structure). */
export function getAllEntries() {
  return all();
}

export function getEntryBySlug(slug) {
  return all().find((e) => e.slug === slug) || null;
}

export function getHome() {
  const file = path.join(ROOT, 'pages', '_home.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}

export function getLayout() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'site', 'layout.json'), 'utf8'));
}
