// Derlenmiş siteyi GitHub Pages'teki gibi alt klasörden sunar.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const base = process.env.BASE_PATH ?? '/lokma', port = process.env.PORT ?? 4173;
const T = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon', woff2: 'font/woff2', zip: 'application/zip', xml: 'application/xml', txt: 'text/plain; charset=utf-8' };
http.createServer((q, s) => {
  let u = decodeURIComponent(q.url.split('?')[0]);
  if (!u.startsWith(base + '/')) { s.writeHead(302, { location: base + '/' }); return s.end(); }
  let f = path.join('dist', path.normalize(u.slice(base.length)));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  const ok = fs.existsSync(f); if (!ok) f = 'dist/404.html';
  s.writeHead(ok ? 200 : 404, { 'content-type': T[path.extname(f).slice(1)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(s);
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
