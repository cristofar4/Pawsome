// node server.mjs : serves the film page and turns posted frames into files. POST /open?id=&w=&h=&fps=&out=&args= , /push?id= , /close?id=
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { URL } from 'url';
const F = import.meta.dirname, T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.avif': 'image/avif', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' }, open = {};
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), g = k => u.searchParams.get(k);
  if (q.method === 'POST') {
    const c = []; q.on('data', d => c.push(d)); q.on('end', () => {
      if (u.pathname === '/open') { const a = ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${g('w')}x${g('h')}`, '-r', g('fps') || '60', '-i', '-', '-vf', ['vflip', g('vf')].filter(Boolean).join(','), ...JSON.parse(g('args') || '[]'), g('out')]; const p = spawn('ffmpeg', a, { stdio: ['pipe', 'inherit', 'inherit'] }); open[g('id')] = p; p.done = new Promise(ok => p.on('close', ok)); r.end('ok'); }
      else if (u.pathname === '/push') { const p = open[g('id')]; const ok = p.stdin.write(Buffer.concat(c)); ok ? r.end('ok') : p.stdin.once('drain', () => r.end('ok')); }
      else if (u.pathname === '/close') { const p = open[g('id')]; p.stdin.end(); p.done.then(k => r.end('closed ' + k)); }
    }); return;
  }
  let f = u.pathname === '/' ? '/film.html' : u.pathname; f = f.startsWith('/site/') ? F + '/../../public/' + f.slice(6) : f.startsWith('/asset/') ? F + f : F + '/src' + f; f = path.normalize(f);
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; r.end('no ' + f); return; } r.setHeader('Content-Type', T[path.extname(f)] || 'application/octet-stream'); r.setHeader('Cache-Control', 'no-store'); r.end(d); });
}).listen(+process.env.PORT || 5191, '127.0.0.1', () => console.log('film server up'));
