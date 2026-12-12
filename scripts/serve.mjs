// Local preview of the static export (out/), behaving like Cloudflare's static hosting:
//   /tabelltrekk-kalkulator/  -> out/tabelltrekk-kalkulator/index.html
//   /tabelltrekk-kalkulator   -> 301 to /tabelltrekk-kalkulator/
//   unknown URL               -> out/404.html with HTTP 404
// Usage: node scripts/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('out');
const PORT = Number(process.argv[2] || 3000);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

function send(res, status, file) {
  res.writeHead(status, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = decodeURIComponent(url.pathname);
  const target = path.join(ROOT, p);
  if (!target.startsWith(ROOT)) { res.writeHead(400); return res.end(); }
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return send(res, 200, target);
  if (fs.existsSync(path.join(target, 'index.html'))) {
    if (!p.endsWith('/')) { res.writeHead(301, { location: p + '/' + url.search }); return res.end(); }
    return send(res, 200, path.join(target, 'index.html'));
  }
  return send(res, 404, path.join(ROOT, '404.html'));
}).listen(PORT, () => console.log(`serving out/ on http://localhost:${PORT}`));
