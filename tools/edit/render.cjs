// node render.cjs fmt px fps chunk workers [fromBeat toBeat] : renders the film in short chunks (chunk = frames). finished chunks are kept, so it can be stopped and started again
const { chromium } = require('playwright'), fs = require('fs'); (async () => {
  const [fmt, px, fps, chunk, workers, from = 0, to = 80] = process.argv.slice(2), at = b => Math.round(b * 60 / 140 * fps), N0 = at(+from), N1 = at(+to), dir = `${__dirname}/out/${fmt}${process.env.TAG || 1}`; fs.mkdirSync(dir, { recursive: true });
  const jobs = []; for (let i = Math.floor(N0 / chunk) * chunk; i < N1; i += +chunk) { const f = `${dir}/${String(i).padStart(5, '0')}.mkv`; if (!fs.existsSync(f)) jobs.push([i, Math.min(at(80), i + +chunk), f]); }
  console.log(jobs.length, 'chunks to do'); const T0 = Date.now(); let done = 0;
  const work = async k => {
    const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling'] });
    const p = await br.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error' || /missing/.test(m.text())) console.log(m.text().slice(0, 300)); });
    await p.goto(`http://127.0.0.1:${process.env.PORT || 5191}/film.html?fmt=${fmt}&px=${px}&only=${process.env.ONLY || ''}`); await p.waitForFunction(() => document.title === 'ready' || document.title === 'failed', null, { timeout: 120000 });
    while (jobs.length) { const [a, b, f] = jobs.shift(), t = Date.now(), tmp = f.replace('.mkv', '.part.mkv'); const r = await p.evaluate(o => film.run(o), { from: a, to: b, fps: +fps, shut: .5, n: 0, out: tmp, args: ['-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '6', '-pix_fmt', 'yuv444p', '-color_range', 'tv', '-colorspace', 'smpte170m'] }); if (r === 'closed 0') { fs.renameSync(tmp, f); done += b - a; } console.log(f.slice(-9), 'beat', (a / fps * 140 / 60).toFixed(1), r, ((Date.now() - t) / 1000 / (b - a)).toFixed(2) + ' s/frame', 'total', done, 'frames', ((Date.now() - T0) / 60000).toFixed(1) + ' min'); }
    await br.close();
  };
  await Promise.all([...Array(+workers)].map((_, k) => work(k))); console.log('ALL DONE', ((Date.now() - T0) / 60000).toFixed(1), 'min');
})();
