// Local preview of dist/ with the same clean URLs Netlify serves (/products -> products.html).
// Usage: node serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// A third argument serves another folder, such as the Hugo build: node serve.mjs 4322 hugo/public
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), process.argv[3] || 'dist');
const PORT = Number(process.argv[2] || process.env.PORT || 4321);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.png': 'image/png' };

http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (req.method === 'POST') { res.writeHead(200).end('ok'); return; } // stands in for Netlify Forms
  const candidates = p.endsWith('/') ? [p + 'index.html'] : [p, p + '.html', p + '/index.html'];
  for (const c of candidates) {
    const f = path.join(DIST, path.normalize(c));
    if (f.startsWith(DIST) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      const type = TYPES[path.extname(f)] || 'application/octet-stream';
      const size = fs.statSync(f).size;
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (m) { // byte ranges, as Netlify serves them: video needs these to seek and loop
        let start = m[1] ? Number(m[1]) : size - Number(m[2]);
        let end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
        if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end(); return; }
        res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
        fs.createReadStream(f, { start, end }).pipe(res);
        return;
      }
      res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size });
      fs.createReadStream(f).pipe(res);
      return;
    }
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
}).listen(PORT, '127.0.0.1', () => console.log(`Yodel preview at http://localhost:${PORT}/`));
