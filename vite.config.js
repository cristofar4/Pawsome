import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { credits } from './src/data/credits.js';
import { foods } from './src/data/foods.js';
import site from './site.config.js';
import { face } from './src/data/staff.js';
import { chips, skills, weak } from './src/data/jobs.js';
import { icon } from './src/data/icons.js';

// index.html stays short: <!--@name--> is replaced with src/html/name.html
// lists that live in src/data are printed into the page here, so they are there without any JavaScript
const text = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// the address of the finished site: the one in site.config.js, or the one Vercel gives. Shared links need it to show the picture
const { VERCEL_PROJECT_PRODUCTION_URL: host } = process.env, address = (site.url || (host ? `https://${host}` : '')).replace(/\/$/, '');
const lists = { site: k => text(k === 'share' ? `${address || '.'}/share.jpg` : site[k]), link: () => address ? `<link rel="canonical" href="${text(address)}/">\n<meta property="og:url" content="${text(address)}/">` : '', credits, chips: k => chips(k, k === 'skill' ? skills : weak), icon, face: id => face(id), poke: id => face(id, 'button'), bars: n => Array.from({ length: +n }, (_, i) => `<i style="--h:${(22 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53 + +n))).toFixed(0)}%"></i>`).join(''), foods: v => foods.filter(f => v.includes(f.v)).map(f => `<li><button type="button" data-food="${f.k}">${f.n}</button></li>`).join('') };
const parts = { name: 'parts', transformIndexHtml: { order: 'pre', handler: h => h.replace(/<!--@(\w+)-->/g, (_, n) => readFileSync(new URL(`./src/html/${n}.html`, import.meta.url), 'utf8')).replace(/<!--(\w+):(\w+)-->/g, (_, n, a) => lists[n](a)) }, handleHotUpdate({ file, server }) { if (file.endsWith('.html')) server.ws.send({ type: 'full-reload' }); } };

export default defineConfig({ base: './', plugins: [parts], build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 }, server: { host: '127.0.0.1', port: 5180, strictPort: true } });
