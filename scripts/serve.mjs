// Local preview of the static export (out/), behaving like Cloudflare's static hosting:
//   /tabelltrekk-kalkulator/  -> out/tabelltrekk-kalkulator/index.html
//   /tabelltrekk-kalkulator   -> 301 to /tabelltrekk-kalkulator/
//   out/_redirects            -> static "from to status" rules, applied first
//   out/_headers              -> extra headers per exact path
//   unknown URL               -> out/404.html with HTTP 404
// Usage: node scripts/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('out');
const PORT = Number(process.argv[2] || 3000);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.xml': 'application/xml', '.xsl': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

const readLines = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n') : []);
const redirects = new Map();
for (const l of readLines(path.join(ROOT, '_redirects'))) {
  const [from, to, status] = l.trim().split(/\s+/);
  if (from && !from.startsWith('#') && to) redirects.set(from, { to, status: Number(status || 302) });
}
const headers = new Map();
let cur = null;
for (const l of readLines(path.join(ROOT, '_headers'))) {
  if (!l.trim()) continue;
  if (!/^\s/.test(l)) { cur = l.trim(); headers.set(cur, {}); continue; }
  const i = l.indexOf(':');
  headers.get(cur)[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim();
}

function send(res, status, file, urlPath) {
  res.writeHead(status, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', ...(headers.get(urlPath) || {}) });
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const r = redirects.get(url.pathname.replace(/%[0-9a-f]{2}/gi, (c) => c.toUpperCase()));
  if (r) { res.writeHead(r.status, { location: r.to }); return res.end(); }
  const p = decodeURIComponent(url.pathname);
  const target = path.join(ROOT, p);
  if (!target.startsWith(ROOT) || /[\\/]_(redirects|headers)$/.test(p)) { res.writeHead(404); return res.end(); }
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return send(res, 200, target, url.pathname);
  if (fs.existsSync(path.join(target, 'index.html'))) {
    if (!p.endsWith('/')) { res.writeHead(301, { location: url.pathname + '/' + url.search }); return res.end(); }
    return send(res, 200, path.join(target, 'index.html'), url.pathname);
  }
  return send(res, 404, path.join(ROOT, '404.html'), url.pathname);
}).listen(PORT, () => console.log(`serving out/ on http://localhost:${PORT}`));
