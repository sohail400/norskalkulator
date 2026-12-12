// Phase 2 – copy the WordPress theme's CSS (GeneratePress + block styles) into the project, unchanged.
// Sources: the inline <style> blocks in <head> and the stylesheets LiteSpeed loads asynchronously.
// Output: styles/wp/head-inline.css, styles/wp/<id>.css, styles/wp/manifest.json
import fs from 'node:fs/promises';
import * as cheerio from 'cheerio';

const SAMPLE = 'baseline/html/tabelltrekk-kalkulator.html';
const UA = 'Mozilla/5.0 (compatible; norskalkulator-migration-audit/1.0)';
const $ = cheerio.load(await fs.readFile(SAMPLE, 'utf8'));
await fs.mkdir('styles/wp', { recursive: true });

// 1. Inline head styles, in document order. litespeed-ccss is LiteSpeed's generated "critical CSS"
//    (a duplicate subset of the full stylesheets), so it is skipped.
const inline = [];
$('head style').each((_, s) => {
  const id = $(s).attr('id') || 'inline';
  if (id === 'litespeed-ccss') return;
  inline.push(`/* ===== ${id} ===== */\n${$(s).html()}`);
});
await fs.writeFile('styles/wp/head-inline.css', inline.join('\n\n'));

// 2. Full stylesheets (loaded via <link rel=preload as=style> on WordPress).
const sheets = [];
$('link[as="style"], link[rel="stylesheet"]').each((_, l) => sheets.push({ id: $(l).attr('id'), href: $(l).attr('href') }));
for (const s of sheets) {
  const css = await (await fetch(s.href, { headers: { 'user-agent': UA } })).text();
  s.file = `${s.id}.css`;
  s.bytes = css.length;
  await fs.writeFile(`styles/wp/${s.file}`, css);
}
// 3. One combined stylesheet in the exact <head> order WordPress uses (cascade order matters).
const parts = [];
for (const el of $('head style, head link[as="style"], head link[rel="stylesheet"]').toArray()) {
  const id = $(el).attr('id') || 'inline';
  if (id === 'litespeed-ccss') continue;
  if (el.tagName === 'style') parts.push(`/* ===== ${id} (inline) ===== */\n${$(el).html()}`);
  else { const sh = sheets.find((x) => x.id === id); parts.push(`/* ===== ${id} (${sh.href}) ===== */\n${await fs.readFile(`styles/wp/${sh.file}`, 'utf8')}`); }
}
await fs.writeFile('styles/wp/site.css', parts.join('\n\n'));
console.log('site.css blocks:', parts.length);

await fs.writeFile('styles/wp/manifest.json', JSON.stringify({ source: SAMPLE, extractedAt: new Date().toISOString(), inlineBlocks: inline.length, sheets }, null, 2));
console.log('inline blocks', inline.length, 'sheets', sheets.map((s) => `${s.id} ${s.bytes}b`));

// 3. Check the inline styles are identical on other page types (homepage, category, page).
for (const f of ['index.html', 'kategori__okonomi.html', 'om-oss.html', 'lonnskalkulator.html']) {
  const o = cheerio.load(await fs.readFile(`baseline/html/${f}`, 'utf8'));
  const ids = o('head style').map((_, s) => o(s).attr('id') || 'inline').get().filter((i) => i !== 'litespeed-ccss');
  const same = ids.join() === $('head style').map((_, s) => $(s).attr('id') || 'inline').get().filter((i) => i !== 'litespeed-ccss').join();
  console.log(f, same ? 'same style blocks' : 'DIFFERENT style blocks: ' + ids.join(','));
}
