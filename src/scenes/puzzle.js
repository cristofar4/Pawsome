// Put him back together: a jigsaw of a real dog in a studio. Set the last piece and he wakes up and leans out of the tray.
// Pickles from Research watches your hands, and keeps one piece as evidence.
import { $, Spring, Stage, calm, clamp, clock, damp, ease, el, lerp, pick, rand, tick, touch, tween, wait } from '../lib/core.js';
import { Dog } from '../lib/dog.js';
import { image, place } from '../lib/gl.js';
import { bus, buzz, sound, store } from '../lib/play.js';
import { dogs } from '../data/dogs.js';

// where each dog sits in his picture: x, y = top left, h = height, all in picture heights
const PICS = [ // bg: studio paper, top and bottom. sun: where the lamp hits it
  { dog: 'gold', name: 'Biscuit', x: -.045, y: .185, h: .92, bg: ['#c3bbac', '#7d7567'], sun: [.40, .36, .62], out: 1.30, on: [.36, 1] },
  { dog: 'corgi', name: 'Radar', x: .02, y: .17, h: .86, bg: ['#a9b0b3', '#5b6468'], sun: [.40, .34, .62], out: 1.30, on: [.375, 1] },
  { dog: 'samoyed', name: 'Cloud', x: .115, y: .115, h: .90, bg: ['#59636b', '#23292e'], sun: [.42, .34, .56], out: 1.30, on: [.375, 1] },
  { dog: 'doug', name: 'Doug', x: .005, y: .20, h: .93, bg: ['#cfc8bb', '#8d8577'], sun: [.38, .36, .62], out: 1.30, on: [.375, 1] },
  { dog: 'tank', name: 'Tank', x: .045, y: .075, h: 1.10, bg: ['#3a3e44', '#101215'], sun: [.44, .30, .56], out: 1.24, on: [.375, 1] },
];
const SETS = [[3, 4], [4, 6], [6, 8]], AR = .75, dpr = Math.min(2, devicePixelRatio || 1);

export function puzzle() {
  const box = $('#puzzle'), cv = $('#c-puz'), x = cv.getContext('2d'), say = $('#puz-say'), hands = $('#puz-hands'), table = $('#puz-table');
  let W = 0, H = 0, small = false, B = {}, pic = PICS[0], set = 0, P = [], art = null, plate = null, held = null, on = false, dirty = 2, state = 'play', t0 = 0, secs = 0, hint = null, dust = [], glow = 0, alive = 0, sweep = -1, pick0 = { x: 0, y: 0 };
  const me = new Spring(0, 60, 11), tiltS = new Spring(0, 80, 9), pop = new Spring(1, 70, 9); let chew = 0, stolen = null, pickles, hero, heroName = '', near = 0;

  /* ---------- picture: exactly what the live dog looks like at rest ---------- */
  const paintBack = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h), [sx, sy, r] = pic.sun, l = c.createRadialGradient(sx * h, sy * h, 0, sx * h, sy * h, r * h); g.addColorStop(0, pic.bg[0]); g.addColorStop(1, pic.bg[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [a, o] of [[0, .46], [.35, .28], [.7, .08], [1, 0]]) l.addColorStop(a, `rgba(255,250,240,${o})`); c.fillStyle = l; c.fillRect(0, 0, w, h); };
  const paintDog = (c, h) => { const s = dogs[pic.dog], img = art.img; c.drawImage(img, pic.x * h, pic.y * h, pic.h * h * s.w / s.h, pic.h * h); };
  async function compose() { art = { img: await image(dogs[pic.dog].src) }; const h = Math.round(B.h * dpr), w = Math.round(B.w * dpr), c = el('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; paintBack(g, w, h); paintDog(g, h); art.pic = c; }

  /* ---------- cutting ---------- */
  const knob = (a, k, s) => (L, D, at) => { // from 0 to L along the edge, bump of size D to the side
    const c = a * L, q = k * D, d = s; at.C(c * .55, .03 * D * d, c - .10 * q, -.05 * D * d, c - .115 * q, .055 * D * d); at.C(c - .125 * q, .11 * D * d, c - .185 * q, .115 * D * d, c - .175 * q, .20 * D * d); at.C(c - .160 * q, .305 * D * d, c + .160 * q, .305 * D * d, c + .175 * q, .20 * D * d); at.C(c + .185 * q, .115 * D * d, c + .125 * q, .11 * D * d, c + .115 * q, .055 * D * d); at.C(c + .10 * q, -.05 * D * d, L - (L - c) * .55, .03 * D * d, L, 0);
  };
  const pen = (p, ox, oy, ax, ay, flip) => { const nx = -ay, ny = ax, f = ([u, v]) => [ox + ax * u + nx * v, oy + ay * u + ny * v]; const o = { C(...a) { p.bezierCurveTo(...f([a[0], a[1]]), ...f([a[2], a[3]]), ...f([a[4], a[5]])); }, L(u) { p.lineTo(...f([u, 0])); } }; return o; };
  const reverse = (k, L, D) => { const pts = [[0, 0]]; k(L, D, { C: (...a) => pts.push([a[0], a[1]], [a[2], a[3]], [a[4], a[5]]) }); pts.reverse(); return { C(at) { for (let i = 1; i < pts.length; i += 3) at.C(L - pts[i][0], -pts[i][1], L - pts[i + 1][0], -pts[i + 1][1], L - pts[i + 2][0], -pts[i + 2][1]); } }; };
  function cut() {
    const [nx, ny] = SETS[set], w = B.w / nx, h = B.h / ny, D = Math.min(w, h), rnd = () => knob(rand(.42, .58), rand(.92, 1.14), Math.random() < .5 ? 1 : -1), V = {}, Z = {}; P = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (j) Z[i + ',' + j] = rnd(); if (i) V[i + ',' + j] = rnd(); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const p = new Path2D(), l = -w / 2, t = -h / 2; p.moveTo(l, t);
      const a = pen(p, l, t, 1, 0), b = pen(p, l + w, t, 0, 1), c = pen(p, l + w, t + h, -1, 0), d = pen(p, l, t + h, 0, -1);
      Z[i + ',' + j] ? Z[i + ',' + j](w, D, a) : a.L(w); V[(i + 1) + ',' + j] ? V[(i + 1) + ',' + j](h, D, b) : b.L(h);
      Z[i + ',' + (j + 1)] ? reverse(Z[i + ',' + (j + 1)], w, D).C(c) : c.L(w); V[i + ',' + j] ? reverse(V[i + ',' + j], h, D).C(d) : d.L(h); p.closePath();
      P.push({ i, j, w, h, D, path: p, u: (i + .5) * w, v: (j + .5) * h, X: new Spring(0, 260, 26), Y: new Spring(0, 260, 26), A: new Spring(0, 170, 17), Z: new Spring(0, 230, 15), in: false, lag: 0, kick: 0 });
    }
    P.forEach(carve); P.forEach(q => { q.el = el('i'); q.el.style.cssText = `width:${q.w * 1.12}px;height:${q.h * 1.12}px;margin:${-q.h * .56}px 0 0 ${-q.w * .56}px`; }); dirty = 3;
  }
  function carve(q) { // one piece: thickness, print, grain, scorched edge, light from the top left
    const m = Math.ceil(q.D * .34 + 12), w = q.w + m * 2, h = q.h + m * 2, T = small ? 3.5 : 5, c = el('canvas'), s = el('canvas'); c.width = s.width = Math.ceil(w * dpr); c.height = s.height = Math.ceil(h * dpr); q.m = m; const g = c.getContext('2d');
    const at = (dx = 0, dy = 0) => g.setTransform(dpr, 0, 0, dpr, (w / 2 + dx) * dpr, (h / 2 + dy) * dpr);
    for (let i = T; i > 0; i -= .5) { at(i * .22, i); g.fillStyle = i > T - 1 ? '#8f887a' : '#d8d1c3'; g.fill(q.path); }
    at(); g.save(); g.clip(q.path); g.drawImage(art.pic, -q.u, -q.v, B.w, B.h); g.lineJoin = 'round'; for (const [lw, a] of [[7, .05], [3.6, .12], [1.5, .32]]) { g.lineWidth = lw; g.strokeStyle = `rgba(10,11,13,${a})`; g.stroke(q.path); }
    g.translate(1, 1.2); g.lineWidth = 1.3; g.strokeStyle = 'rgba(255,255,255,.34)'; g.stroke(q.path); g.restore(); q.c = c;
    const k = s.getContext('2d'); k.setTransform(dpr, 0, 0, dpr, w / 2 * dpr, h / 2 * dpr); k.shadowColor = '#0a0b0d'; k.shadowBlur = 7 * dpr; k.shadowOffsetX = 5000 * dpr; k.translate(-5000, 0); k.fillStyle = '#000'; k.fill(q.path); q.s = s;
  }

  /* ---------- the board ---------- */
  function board() {
    const f = B.f, pad = small ? 58 : 110, w = B.w + (f + pad) * 2, h = B.h + (f + pad) * 2, c = el('canvas'); c.width = w * dpr; c.height = h * dpr; const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, (f + pad) * dpr, (f + pad) * dpr); const R = (a, r) => { const p = new Path2D(); p.roundRect(-a, -a, B.w + a * 2, B.h + a * 2, r); return p; }, out = R(f, small ? 14 : 20), inn = R(1.5, 3);
    for (const [b, y, a] of small ? [[34, 18, .20], [12, 8, .18], [3, 2, .20]] : [[60, 34, .22], [18, 12, .20], [4, 2, .22]]) { g.save(); g.shadowColor = `rgba(10,11,13,${a})`; g.shadowBlur = b * dpr; g.shadowOffsetY = y * dpr; g.fillStyle = '#15171b'; g.fill(out); g.restore(); }
    for (let i = small ? 4 : 6; i > 0; i--) { g.save(); g.translate(0, i); g.fillStyle = '#050607'; g.fill(out); g.restore(); } const m = g.createLinearGradient(-f, -f, B.w * .6, B.h + f); m.addColorStop(0, '#3a3e45'); m.addColorStop(.4, '#1d2025'); m.addColorStop(1, '#15171b'); g.save(); g.fillStyle = m; g.fill(out); g.clip(out); g.translate(.5, 1); g.lineWidth = 1.6; g.strokeStyle = '#ffffff30'; g.stroke(out); g.restore();
    g.save(); g.clip(inn); g.fillStyle = '#0c0d10'; g.fillRect(-9, -9, B.w + 18, B.h + 18); g.globalAlpha = .13; g.drawImage(art.pic, 0, 0, B.w, B.h); g.globalAlpha = 1; g.lineWidth = 1; g.strokeStyle = 'rgba(243,241,236,.16)'; for (const q of P) { g.save(); g.translate(q.u, q.v); g.stroke(q.path); g.restore(); }
    g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 16 * dpr; g.shadowOffsetY = 7 * dpr; g.shadowOffsetX = 3 * dpr; g.lineWidth = 12; g.strokeStyle = '#050607'; const o = R(7.500, 8); g.stroke(o); g.restore();
    g.font = `500 ${small ? 10.500 : 13}px Sans`; g.textBaseline = 'middle'; g.fillStyle = '#a5a198'; g.textAlign = 'left'; g.fillText(pic.name, 2, B.h + f / 2 + 1); g.textAlign = 'right'; g.fillText(`${SETS[set][0] * SETS[set][1]} pieces, probably`, B.w - 2, B.h + f / 2 + 1); plate = { c, x: -f - pad, y: -f - pad, w, h };
  }

  /* ---------- lay everything out ---------- */
  function size() {
    W = box.clientWidth; H = box.clientHeight; small = W <= 900; cv.width = W * dpr; cv.height = H * dpr; const f = small ? 17 : 26;
    if (small) { const top = $('.puz-head').offsetHeight + f + 16, h = Math.min((W - 40 - f * 2) / AR, H - top - f - 14 - 224 - 120, 620), w = h * AR; B = { w, h, x: (W - w) / 2, y: top, f }; }
    else { // never under the text, and always a shelf's width of table left for the loose pieces
      const e = $('.puz-head'), l = e.offsetLeft + e.offsetWidth + 22 + f, y0 = H < 760 ? 108 : 122, res = H < 760 ? 254 : 284, h = Math.min(H - res, 640, (W - l - f - 26 - Math.max(24, W * .035) - 190) / AR), w = h * AR; B = { w, h, x: Math.max(W * .515 - w / 2, l), y: y0 + (H - res - h) / 2, f };
    }
    return compose().then(() => { cut(); board(); scatter(true); });
  }
  // A finger on a loose piece must never scroll the page. Phones only take touch-action's word for that, so every
  // loose piece has an invisible handle that follows it around.
  const grip = q => { q.el.style.transform = `translate(${q.X.x.toFixed(1)}px,${q.Y.x.toFixed(1)}px) rotate(${q.A.x.toFixed(3)}rad)`; };
  const zones = () => {
    if (small) return [[10, B.y + B.h + B.f + 26, W - 76, H - (B.y + B.h + B.f + 26) - 112]];
    // right of the tray, and under the dogs you can choose from if there is a piece's height left
    const e = $('.puz-head'), m = Math.max(24, W * .04), r = B.x + B.w + B.f + 26, y = Math.max(H * .60, e.offsetTop + e.offsetHeight + 16), left = [m, y, B.x - B.f - 26 - m, H - y - 60]; return [[r, 110, W - r - Math.max(24, W * .035), H - 200], ...(left[3] > B.h / SETS[set][1] * 1.3 ? [left] : [])];
  };
  function scatter(now) {
    const Z = zones(), area = Z.map(z => z[2] * z[3]), sum = area.reduce((a, b) => a + b), order = P.map((_, i) => i).sort(() => Math.random() - .5); let k = 0; const N = P.length;
    // the piece Pickles fancies: somewhere in the middle, never a corner
    const inner = P.filter(q => q.i && q.j && q.i < SETS[set][0] - 1 && q.j < SETS[set][1] - 1); stolen = pick(inner.length ? inner : P);
    Z.forEach((z, zi) => { const n = zi === Z.length - 1 ? N - k : Math.round(N * area[zi] / sum), cols = Math.max(1, Math.round(Math.sqrt(n * z[2] / z[3]))), rows = Math.ceil(n / cols); const nap = clamp(H * .40, 260, 380), nx = W - nap * dogs.schnauzer.w / dogs.schnauzer.h * .9 - 6, ny = H - nap * .80 - 4; /* Pickles sits in the corner: nothing under him */ for (let i = 0; i < n; i++) { const q = P[order[k++]], rh = z[3] / rows, low = !small && !zi && z[1] + rh * (((i / cols) | 0) + .8) > ny, zw = low ? nx - z[0] : z[2], cw = zw / cols, qx = z[0] + cw * (i % cols + .5) + rand(-.16, .16) * cw, qy = z[1] + rh * (((i / cols) | 0) + .5) + rand(-.14, .14) * rh, a = rand(-.5, .5), c = Math.cos(a), s = Math.abs(Math.sin(a)), hw = small ? q.w * .5 : (q.w * c + q.h * s) / 2 + q.D * .2, hh = small ? q.h * .5 : (q.h * c + q.w * s) / 2 + q.D * .2, X = Math.max(z[0] + hw, Math.min(z[0] + zw - hw, qx)), Y = Math.max(z[1] + hh, Math.min(z[1] + z[3] - hh, qy)); q.in = false; q.gone = q === stolen; q.home = [X, Y, a]; if (now && !on) { q.X.set(X); q.Y.set(Y); q.A.set(a); } else { q.X.to = X; q.Y.to = Y; q.A.to = a; if (now) { q.X.set(B.x + q.u); q.Y.set(B.y + q.v); q.A.set(0); q.X.to = X; q.Y.to = Y; q.A.to = a; q.Z.v = 14; } } } });
    state = 'play'; alive = 0; sweep = -1; pop.set(1); glow = 0; secs = 0; t0 = 0; $('#puz-t').textContent = '0:00'; hint = null; me.to = 1; stolen.gone = true; hands.replaceChildren(...P.filter(q => !q.gone).map(q => (grip(q), q.el))); tell(''); count(); dirty = 3;
  }
  const left = () => P.filter(q => !q.in).length;
  const count = () => { const n = left(); $('#puz-left').textContent = n ? `${n} to go` : 'done'; };

  /* ---------- draw ---------- */
  const show = (q, lift = q.Z.x) => { const z = Math.max(-.2, lift), s = 1 + z * .055, a = q.A.x, cx = q.X.x, cy = q.Y.x - z * 9, w = q.w + q.m * 2, h = q.h + q.m * 2; if (!q.in || z > .03) { x.save(); x.globalAlpha = q.in ? clamp(z * 1.4, 0, .4) : .40; x.translate(q.X.x + 2 + z * 9, q.Y.x + 5 + z * 20); x.rotate(a); x.scale(s, s); x.drawImage(q.s, -w / 2, -h / 2, w, h); x.restore(); } x.save(); x.translate(cx, cy); x.rotate(a); x.scale(s, s); x.drawImage(q.c, -w / 2, -h / 2, w, h); if (hint?.q === q) { x.globalAlpha = .7 + .3 * Math.sin(clock.t * 7); x.lineWidth = 4; x.strokeStyle = '#f2a541'; x.stroke(q.path); } x.restore(); };
  function draw(dt, t) {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); if (!plate) return; x.drawImage(plate.c, B.x + plate.x, B.y + plate.y, plate.w, plate.h);
    if (hint && !hint.q.in) { x.save(); x.translate(B.x + hint.q.u, B.y + hint.q.v); x.globalAlpha = .55 + .25 * Math.sin(t * 7); x.fillStyle = '#f2a541'; x.fill(hint.q.path); x.restore(); }
    for (const q of P) if (q.in && !q.gone) show(q);
    if (state === 'live' || sweep >= 0) { // seams close, the painted backdrop takes over, light runs across
      x.save(); x.beginPath(); x.rect(B.x, B.y, B.w, B.h); x.clip(); x.globalAlpha = clamp(alive); x.save(); x.translate(B.x, B.y); paintBack(x, B.w, B.h); if (!st.ready) paintDog(x, B.h); x.restore(); x.globalAlpha = 1;
      if (sweep >= 0 && sweep < 1) { const a = lerp(-.5, 1.5, sweep), g = x.createLinearGradient(B.x + (a - .22) * B.w, B.y, B.x + (a + .22) * B.w, B.y + B.h * .3); g.addColorStop(0, '#fff0'); g.addColorStop(.5, '#ffffffb8'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(B.x, B.y, B.w, B.h); }
      x.lineWidth = 2; x.strokeStyle = 'rgba(5,6,7,.7)'; x.strokeRect(B.x, B.y, B.w, B.h); x.restore();
    }
    for (const q of P) if (!q.in && !q.gone && q !== held) show(q); if (held) show(held);
    for (const d of dust) { x.globalAlpha = 1 - d.t; x.fillStyle = d.c; x.beginPath(); x.arc(d.x, d.y, d.r * (1 - d.t * .4), 0, 7); x.fill(); } x.globalAlpha = 1;
  }
  const saw = (cx, cy, n = 9, v = 80) => { for (let i = 0; i < n; i++) { const a = rand(6.28), s = rand(.3, 1) * v; dust.push({ x: cx + Math.cos(a) * 12, y: cy + Math.sin(a) * 12, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, r: rand(.6, 1.7), c: pick(['#d8d1c3', '#b9b2a4', '#f3f1ec', '#8f887a']), t: 0 }); } };

  tick((dt, t) => {
    if (!on || !P.length) return; let move = dust.length > 0 || !!held || !!hint || sweep >= 0 || state === 'live' && alive < 1;
    if (t0 && state === 'play') { const s = Math.floor((secs += dt)); if (s !== t0.s) { t0.s = s; $('#puz-t').textContent = `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; } }
    for (const q of P) { if (q.gone) continue; if (q.lag > 0 && (q.lag -= dt) <= 0) q.Z.v += q.kick; if (Math.abs(q.X.v) + Math.abs(q.Y.v) + Math.abs(q.Z.v) * 40 + Math.abs(q.A.v) * 60 + Math.abs(q.X.to - q.X.x) + Math.abs(q.Y.to - q.Y.x) > .25 || q.lag > 0 || Math.abs(q.Z.x - q.Z.to) > .01) { q.X.step(dt); q.Y.step(dt); q.A.step(dt); q.Z.step(dt); if (!q.in && q !== held) grip(q); move = true; } }
    if (held) { held.A.to = clamp(held.X.v * .00035, -.25, .25); near = Math.hypot(held.X.x - B.x - held.u, held.Y.x - B.y - held.v); if (near < held.D * .17) drop(true); }
    dust = dust.filter(d => ((d.t += dt * 1.5), (d.vy += 260 * dt), (d.x += d.vx * dt), (d.y += d.vy * dt), d.t < 1));
    if (move) dirty = 2; if (dirty > 0) { dirty--; draw(dt, t); }
  });

  /* ---------- hands ---------- */
  const hit = (px, py) => { for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; if (q.in || q.gone) continue; const dx = px - q.X.x, dy = py - q.Y.x, c = Math.cos(-q.A.x), s = Math.sin(-q.A.x), u = c * dx - s * dy, v = s * dx + c * dy; if (Math.abs(u) < q.w * .56 && Math.abs(v) < q.h * .56) return q; } };
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  table.addEventListener('pointerdown', e => { const [px, py] = at(e); if (state === 'live') { if (px > B.x && px < B.x + B.w && py > B.y - 60 && py < B.y + B.h) pet(); return; } const q = hit(px, py); if (!q) return; held = q; P.splice(P.indexOf(q), 1); P.push(q); table.setPointerCapture(e.pointerId); q.off = [q.X.x - px, q.Y.x - py - (e.pointerType === 'touch' ? q.h * .42 : 0)]; q.X.k = q.Y.k = 620; q.X.c = q.Y.c = 44; q.X.to = px + q.off[0]; q.Y.to = py + q.off[1]; q.Z.to = 1; if (!t0) t0 = { s: -1 }; hint = null; sound('step'); buzz(6); });
  table.addEventListener('pointermove', e => { const [px, py] = at(e); if (held) { held.X.to = clamp(px + held.off[0], 10, W - 10); held.Y.to = clamp(py + held.off[1], 10, H - 10); } else if (!touch) cv.style.cursor = state === 'live' ? 'grab' : ''; });
  const drop = snapped => { const q = held; if (!q) return; held = null; q.X.k = q.Y.k = 260; q.X.c = q.Y.c = 26; q.Z.to = 0; if (snapped || Math.hypot(q.X.x - B.x - q.u, q.Y.x - B.y - q.v) < q.D * .42) fit(q); else sound('step'); };
  table.addEventListener('pointerup', () => drop()); table.addEventListener('pointercancel', () => drop());
  function fit(q) {
    q.in = true; q.el.remove(); q.X.to = B.x + q.u; q.Y.to = B.y + q.v; q.A.to = 0; q.X.k = q.Y.k = 520; q.X.c = q.Y.c = 34; q.A.k = 420; q.A.c = 30; q.Z.to = 0; sound('tock'); buzz(14); saw(q.X.to, q.Y.to); P.splice(P.indexOf(q), 1); P.unshift(q); hint = null;
    for (const o of P) if (o.in && o !== q) { const d = Math.hypot(o.u - q.u, o.v - q.v); o.lag = .03 + d * .0011; o.kick = 5.5 * Math.exp(-d / (B.w * .55)); } // the whole picture shivers
    count(); const n = left(); if (n === 1 && q !== stolen) gulp(); else if (!n) solved();
  }

  /* ---------- Pickles ---------- */
  const tell = (html, btn, fn) => { const b = say.querySelector('button'); say.classList.toggle('show', !!html); if (html) say.querySelector('p').innerHTML = html; b.hidden = !btn; if (btn) { b.innerHTML = btn; b.onclick = fn; } };
    async function gulp() { state = 'stolen'; await wait(650); me.to = 1.25; sound('boof'); await wait(420); tell('One piece is missing. I kept it. It’s evidence.', 'Give it back', swap); say.querySelector('button').focus({ preventScroll: true }); }
  async function swap() { if (state !== 'stolen') return; state = 'swap'; say.querySelector('button').hidden = true; tell('Fine. The research was finished anyway.'); await wait(650); tiltS.v = -9; sound('pop'); const [mx, my] = seat.now(.42, .40), q = stolen; q.gone = false; hands.append(q.el); q.X.set(mx); q.Y.set(my); q.A.set(1.5); q.A.v = 14; q.Z.set(.2); q.Z.v = 9; const [hx, hy] = small ? [W * .42, zones()[0][1] + zones()[0][3] * .45] : [B.x + B.w + B.f + 150, H * .44]; q.X.to = hx; q.Y.to = hy; q.A.to = .2; state = 'play'; me.to = 1; wait(2600).then(() => { if (state === 'play') tell(''); }); }

  /* ---------- done ---------- */
  async function solved() {
    state = 'solved'; const key = pic.dog + SETS[set].join('x'), best = store.get('best.' + key), s = Math.max(1, Math.floor(secs)), T = v => `${(v / 60) | 0}:${String(v % 60).padStart(2, '0')}`; if (!best || s < best) store.set('best.' + key, s); tell(''); me.to = .55; await wait(420); for (const q of P) { q.lag = Math.hypot(q.u - B.w / 2, q.v - B.h / 2) * .0013 + .01; q.kick = 8; } sound('ding'); buzz([20, 40, 30]);
    tween(calm ? .01 : 1.05, k => { sweep = k; dirty = 2; }, ease.io).then(() => { sweep = 1; }); await wait(520); state = 'live'; hero.blink[0] = hero.blink[1] = 1; hero.shut = .5; await tween(.4, k => { alive = k; }); sweep = -1; saw(B.x + B.w / 2, B.y + B.h * .5, 46, 330); shake = 1; sound('bark'); pop.to = pic.out; await wait(900);
    tell(`${T(s)}. ${!best ? 'First one done.' : s < best ? 'Your best yet.' : `Best so far: ${T(best)}.`} ${pic.name} is awake. That can&rsquo;t be&nbsp;undone.`, 'Next dog', () => { const i = (PICS.indexOf(pic) + 1) % PICS.length; choose(i); }); bus.emit('solved', pic.name);
  }
  let shake = 0; const pet = () => { shake = Math.max(shake, .5); sound('yip'); buzz(8); };

  /* ---------- both live dogs share one WebGL canvas ---------- */
  const seat = { now(u, v) { const s = pickles.s, h = seat.h, [px, py] = pickles.point(u, v); return [seat.x + px * h, seat.y + py * h]; } }, heroAt = { now(u, v) { const [px, py] = hero.point(u, v); return [heroAt.x + px * heroAt.h, heroAt.y + py * heroAt.h]; } };
  const cast = {}; const st = new Stage($('#c-puz3'), {
    aa: true, px: 2.2e6, load: async () => { pickles = new Dog('schnauzer'); await pickles.load(); hero = cast[pic.dog] ??= new Dog(pic.dog); await hero.load(); return {}; },
    init(gl) { pickles.init(gl); for (const k in cast) if (cast[k].img) cast[k].init(gl); },
    draw(gl, dt, t) {
      gl.viewport(0, 0, this.c.width, this.c.height); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); me.step(dt); tiltS.to = 0; tiltS.step(dt); pop.step(dt); const [px, py] = this.at();
      if (state === 'live' && hero.geo && alive > .02) {
        const s = dogs[pic.dog], h = pic.h * B.h, ox = B.x + pic.on[0] * B.h, oy = B.y + B.h, k = pop.x; heroAt.h = h * k; heroAt.x = ox + (B.x + pic.x * B.h - ox) * k; heroAt.y = oy + (B.y + pic.y * B.h - oy) * k; shake = damp(shake, 0, 2.4, dt); const hx = heroAt.x + .45 * h * hero.asp, hy = heroAt.y + .3 * h;
        hero.live(dt, t, { look: alive < 1 ? [0, 0] : [clamp((px - hx) / (W * .34), -1, 1), clamp((py - hy) / (H * .4), -1, 1)], tilt: Math.sin(t * 26) * .16 * shake + Math.sin(t * .7) * .02, pant: pop.x > 1.05, ears: Math.sin(t * 26 + 1) * shake }); const K = this.k; gl.enable(gl.SCISSOR_TEST);
        // inside the frame on three sides, free at the top
        gl.scissor(B.x * K, this.c.height - (B.y + B.h) * K, B.w * K, (B.h + (pop.x - 1) * 1200) * K); hero.draw(place(W, H, heroAt.x + 12, heroAt.y + 18, heroAt.h), { flat: [.02, .02, .03, .34 * alive], soft: 4 }); hero.draw(place(W, H, heroAt.x, heroAt.y, heroAt.h), { a: alive }); gl.disable(gl.SCISSOR_TEST);
      }
      // Pickles leans in from the side and watches your hands
      seat.h = small ? 190 : clamp(H * .40, 260, 380); const w = seat.h * pickles.asp, up = me.x; seat.x = small ? W - w * .80 : W - w * .90; seat.y = H - (small ? 106 : 0) - seat.h * (.80 * up) + (small ? 26 : 0); const tx = held ? held.X.x : px, ty = held ? held.Y.x : py, r = tiltS.x * .1; chew = Math.max(0, chew - dt); const c = chew ? Math.sin(t * 17) : 0; pickles.j.cheek.sx = 1 + (chew ? .07 + .05 * Math.sin(t * 8.5) : 0); pickles.j.cheek.sy = 1 + c * .03;
      pickles.live(dt, t, { look: state === 'stolen' && !chew ? [.9, -.7] : [clamp((tx - seat.x - w * .45) / (W * .4), -1, 1), clamp((ty - seat.y - seat.h * .25) / (H * .4), -1, 1)], tilt: r + Math.sin(t * .8) * .03 + (held && near < 90 ? .10 : 0), jaw: chew ? .012 + c * .016 : -.004, ears: held ? .3 : 0 });
      const cut = small ? 106 : 0, K = this.k; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cut * K, this.c.width, this.c.height); pickles.draw(place(W, H, seat.x - 14, seat.y + 12, seat.h), { flat: [.03, .03, .04, .22], soft: 4 }); pickles.draw(place(W, H, seat.x, seat.y, seat.h)); gl.disable(gl.SCISSOR_TEST);
    },
  });

  /* ---------- controls ---------- */
  async function choose(i) { pic = PICS[i]; $('#puz-sub b').textContent = pic.name; [...$('#puz-pics').children].forEach((b, k) => b.setAttribute('aria-checked', k === i)); hero = cast[pic.dog] ??= new Dog(pic.dog); if (!hero.img) await hero.load(); if (st.gl && !hero.geo) hero.init(st.gl); await size(); }
  PICS.forEach((p, i) => { const b = el('button', 'pic', `<img src="${dogs[p.dog].src}" alt="" loading="lazy">`); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', p.name); b.style.background = `radial-gradient(circle at 50% 30%, ${p.bg[0]}, ${p.bg[1]})`; b.onclick = () => { sound('click'); choose(i); }; $('#puz-pics').append(b); });
  SETS.forEach(([a, b], i) => { const e = el('button', '', a * b); e.type = 'button'; e.setAttribute('role', 'radio'); e.setAttribute('aria-label', a * b + ' pieces'); e.setAttribute('aria-checked', !i); e.onclick = () => { set = i; sound('click'); [...$('#puz-n').children].forEach((q, k) => q.setAttribute('aria-checked', k === i)); cut(); board(); scatter(true); }; $('#puz-n').append(e); });
  $('#puz-hint').onclick = e => { const free = P.filter(q => !q.in && !q.gone); if (!free.length || state === 'live') { if (state === 'stolen') { sound('boof'); tiltS.v = 5; } return; } if (!t0) t0 = { s: -1 }; if (hint || e.detail === 0) { const q = hint?.q || free[0]; q.Z.v = 8; fit(q); } else { const q = pick(free); hint = { q }; P.splice(P.indexOf(q), 1); P.push(q); q.Z.v = 7; sound('yip'); } };
  const boot = async () => { await document.fonts?.load('500 12px Sans').catch(() => 0); await choose(0); let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; size(); } }); };
  let booted = false; new IntersectionObserver(([e]) => { if (e.isIntersecting && !booted) { booted = true; boot(); } }, { rootMargin: '120% 0px' }).observe(box); new IntersectionObserver(([e]) => { on = e.isIntersecting; dirty = 2; }).observe(box);
  return { st, fit, get P() { return P; }, get state() { return state; }, get B() { return B; } };
}
