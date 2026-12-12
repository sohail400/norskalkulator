// Runs automatically after `npm run build` (npm "postbuild" hook).
// Writes each page's exact WordPress <body ...> tag (classes like single-post, postid-1489, right-sidebar,
// plus itemtype) into the generated static HTML, so CSS that depends on body classes behaves as on WordPress.
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = 'out';
const dirs = ['content/posts', 'content/pages'];
let updated = 0;
const problems = [];

for (const dir of dirs) {
  for (const f of await fs.readdir(dir).catch(() => [])) {
    if (!f.endsWith('.json')) continue;
    const entry = JSON.parse(await fs.readFile(path.join(dir, f), 'utf8'));
    if (!entry.bodyTag) continue;
    const file = path.join(OUT, entry.path, 'index.html');
    let html;
    try { html = await fs.readFile(file, 'utf8'); } catch { problems.push(`missing ${file}`); continue; }
    const next = html.replace(/<body[^>]*>/, entry.bodyTag);
    if (next === html && !html.includes(entry.bodyTag)) { problems.push(`no <body> in ${file}`); continue; }
    await fs.writeFile(file, next);
    updated++;
  }
}
console.log(`postbuild: body tag set on ${updated} pages`);
if (problems.length) { console.error('postbuild problems:\n' + problems.join('\n')); process.exitCode = 1; }
