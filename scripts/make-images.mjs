// Run by hand when images change (results are committed):
//  - a WebP copy next to every local JPG/PNG (the original file and URL stay, as fallback and for Google Images)
//  - the 1200x630 share image public/og/norskalkulator.png
//  - content/site/images.json: size of every image, used for width/height (no layout shift)
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = 'public/wp-content/uploads';
const sizes = {};
// only images that a page actually shows get a WebP copy
const shown = ['posts', 'pages', 'archives', 'site'].flatMap((d) => fs.readdirSync(`content/${d}`).filter((f) => f.endsWith('.json') && f !== 'images.json').map((f) => fs.readFileSync(`content/${d}/${f}`, 'utf8'))).join('').match(/<img[^>]+>/g).join(' ');
for (const f of fs.readdirSync(ROOT, { recursive: true })) {
  if (!/\.(jpe?g|png|webp|gif)$/i.test(f) || /\.(jpe?g|png)\.webp$/i.test(f)) continue;
  const file = path.join(ROOT, f);
  const { width, height } = await sharp(file).metadata();
  const key = '/wp-content/uploads/' + f.split(path.sep).join('/');
  sizes[key] = { w: width, h: height };
  if (/\.(jpe?g|png)$/i.test(f) && !/cropped-/.test(f) && shown.includes(key)) {
    const out = `${file}.webp`;
    if (!fs.existsSync(out)) await sharp(file).webp({ quality: 80 }).toFile(out);
    if (fs.statSync(out).size < fs.statSync(file).size) sizes[key].webp = true; else fs.rmSync(out);
  }
}
fs.writeFileSync('content/site/images.json', JSON.stringify(sizes, null, 1));
fs.mkdirSync('public/og', { recursive: true });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#14213d"/><rect y="610" width="1200" height="20" fill="#1a56db"/>
<g font-family="Segoe UI, Arial, sans-serif" fill="#fff"><text x="90" y="330" font-size="104" font-weight="700">Norskalkulator</text><text x="94" y="405" font-size="42" fill="#cbd5e1">Rask. Presis. Alltid gratis.</text><text x="94" y="540" font-size="32" fill="#cbd5e1">norskalkulator.com</text></g></svg>`;
await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile('public/og/norskalkulator.png');
console.log(Object.keys(sizes).length, 'images,', Object.values(sizes).filter((s) => s.webp).length, 'webp');
