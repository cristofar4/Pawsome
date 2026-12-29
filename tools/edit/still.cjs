// node still.cjs out fmt px n beat... : single frames, side by side
const { chromium } = require('playwright'); (async () => {
  const [out, fmt, px, n, ...bs] = process.argv.slice(2); const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await br.newPage({ viewport: { width: 400, height: 300 } });
  p.on('console', m => { if (!/GPU stall|ReadPixels/.test(m.text())) console.log(m.type(), m.text().slice(0, 900)); }); p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 5191}/film.html?fmt=${fmt}&px=${px}&only=${process.env.ONLY || ''}`); await p.waitForFunction(() => document.title === 'ready' || document.title === 'failed', null, { timeout: 40000 });
  const t = Date.now(), r = await p.evaluate(o => film.sheet(o), { out: __dirname + '/out/' + out, times: bs.map(b => +b * 60 / 140), tile: `${bs.length}x1`, n: +n }); console.log(out, r, Date.now() - t, 'ms'); await br.close();
})();
