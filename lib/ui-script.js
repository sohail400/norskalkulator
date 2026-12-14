// The site's own browser script (search, menus), shared by the page shell and scripts/postbuild.mjs.
// One small file for all pages: /assets/ui-<hash>.js, cached for a year (the name changes with the content).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { allCategories } from './tools.js';

const src = fs.readFileSync(path.join(process.cwd(), 'components/client/ui.js'), 'utf8');
export const uiScript = src
  .replace('__CATEGORIES__', () => JSON.stringify(Object.fromEntries(allCategories.map((c) => [c.slug, [c.name, c.icon]]))))
  .split('\n').map((l) => l.replace(/^\s+/, '')).filter((l) => l && !l.startsWith('//')).join('\n');
export const uiScriptPath = `/assets/ui-${createHash('sha256').update(uiScript).digest('hex').slice(0, 10)}.js`;
