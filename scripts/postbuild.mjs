// Runs automatically after `npm run build` (npm "postbuild" hook). Uses only committed files (content/),
// so it works the same on Cloudflare's build servers.
//
// For every generated page it writes, exactly as on WordPress:
//   0. (see addCss) a <link> to the page's own WordPress CSS
//   4. Site Kit content events settings + script (Google Analytics events), end of <body>
//   1. the page's own <body ...> tag (classes like single-post, postid-1489, right-sidebar, itemtype)
//   2. the menu highlight (e.g. "Skatt" marked current-menu-parent on tax calculators)
// Only these small strings are replaced; the rest of the HTML (incl. calculator code) is not touched.
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = 'out';
const CSS = JSON.parse(await fs.readFile('content/site/css.json', 'utf8'));

// 3. the page's own WordPress CSS, as the first stylesheet in <head>
function addCss(html, hash, file) {
  if (!hash) { problems.push(`no CSS mapped for ${file}`); return html; }
  const tag = `<link rel="stylesheet" href="/css/${hash}.css"/>`;
  if (html.includes(tag)) return html;
  return html.replace(/<meta charSet="utf-8"\/>/i, (m) => m + tag);
}
let updated = 0;
const problems = [];

for (const dir of ['content/posts', 'content/pages', 'content/archives']) {
  for (const f of await fs.readdir(dir).catch(() => [])) {
    if (!f.endsWith('.json')) continue;
    const entry = JSON.parse(await fs.readFile(path.join(dir, f), 'utf8'));
    const file = path.join(OUT, entry.path, 'index.html');
    let html;
    try { html = await fs.readFile(file, 'utf8'); } catch { problems.push(`missing ${file}`); continue; }

    // 1. body tag
    if (!/<body[^>]*>/.test(html)) { problems.push(`no <body> in ${file}`); continue; }
    html = html.replace(/<body[^>]*>/, () => entry.bodyTag);

    // 2. menu highlight, only inside the site header
    const hStart = html.lastIndexOf('<header', html.indexOf('id="masthead"'));
    const hEnd = html.indexOf('</header>', hStart);
    if (hStart < 0 || hEnd < 0) { problems.push(`no header in ${file}`); continue; }
    let header = html.slice(hStart, hEnd);
    for (const s of entry.menuState || []) {
      if (header.includes(s.to)) continue; // already applied (postbuild run twice)
      if (!header.includes(s.from)) { problems.push(`menu item not found in ${file}: ${s.from.slice(0, 60)}`); continue; }
      header = header.split(s.from).join(s.to);
    }
    html = html.slice(0, hStart) + header + html.slice(hEnd);
    html = addCss(html, CSS[entry.path], file);

    // 4. Site Kit content events (Google Analytics events), at the end of <body> as on WordPress
    if (entry.siteKitContentEvents && !html.includes('googlesitekit-events-provider-content-events-js')) {
      const tags = `<script id="googlesitekit-events-provider-content-events-js-before">${entry.siteKitContentEvents}</script>` +
        `<script src="/wp-content/litespeed/js/162e8674d8f53ce0f718c5fa410669f1.js" id="googlesitekit-events-provider-content-events-js" defer></script>`;
      const i = html.lastIndexOf('</body>');
      html = html.slice(0, i) + tags + html.slice(i);
    } else if (!entry.siteKitContentEvents) problems.push(`no Site Kit content events settings for ${file}`);

    await fs.writeFile(file, html);
    updated++;
  }
}
// 404 page: same CSS as the homepage
const nf = path.join(OUT, '404.html');
await fs.writeFile(nf, addCss(await fs.readFile(nf, 'utf8'), CSS['/'], nf));
console.log(`postbuild: body tag, menu state and CSS set on ${updated} pages (+ 404)`);
if (problems.length) { console.error('postbuild problems:\n' + problems.join('\n')); process.exitCode = 1; }
