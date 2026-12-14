// Turns the findings of tests/mobile-a11y.mjs into content/site/page-fixes.json: { path: CSS rules }.
// The rules only change colours (same hue, dark enough to read: WCAG AA) and touch size on phones.
// Run by hand: build, serve, node tests/mobile-a11y.mjs, node scripts/make-page-fixes.mjs, build again. Adds to existing rules.
import fs from 'node:fs';
const F = 'content/site/page-fixes.json';
const fixes = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
const found = JSON.parse(fs.readFileSync('audit/mobile-a11y.json', 'utf8'));
let n = 0;
for (const [p, r] of Object.entries(found)) for (const k of ['contrast', 'tap']) for (const x of r[k] || []) {
  if (!x.fix) continue;
  let [sel, css] = x.fix; if (x.r < 1.3) sel = sel.replaceAll(':not(:hover)', ''); // invisible text: also fix it while hovered
  if (k === 'tap' && x.w < 1) continue; const f = ((fixes[p] ||= {})[k] ||= {});
  if (f[sel] !== css) { f[sel] = css; n++; }
}
fs.writeFileSync(F, JSON.stringify(fixes, null, 1));
console.log(n, 'new rules,', Object.keys(fixes).length, 'pages');
