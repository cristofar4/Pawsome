// The edit. You switch it on with a plug: push it into the wall (or just tap it) and the film starts, with sound. Pull it
// out and it stops. While it runs the cord is pulled tight and shows how far the film is.
import { $, Spring, calm, clamp, ease, goTo, lerp, onSize, rand, smooth, tick, view } from '../lib/core.js';
import { bus, buzz, sound } from '../lib/play.js';

// the picture of the plug is 900 wide: cord 18, front of the body 654, tips of the pins 877, middle 270, pins 102 up and down
const TAIL = 18 / 900, FRONT = 654 / 900, TIPS = 877 / 900, MID = 270 / 900, PINS = 102 / 900, N = 30, LONG = 34.28, BEAT = 60 / 140, DROP = 32, CALM = 59.8;
export function edit() {
  const sec = $('#edit'); if (!sec) return; const stage = $('#ed-stage'), head = $('#ed-h'), card = $('#ed-card'), v = $('#ed-v'), z = $('#ed-z'), amb = $('#ed-amb'), cord = $('#ed-cord'), fx = $('#ed-fx'), plug = $('#ed-plug'), lit = $('.lit', plug), wall = $('#ed-wall'), keys = $('#ed-keys'), at = $('#ed-at'), askB = $('#ed-ask'), nav = $('#nav');
  const x = cord.getContext('2d'), s = fx.getContext('2d'), m = amb.getContext('2d', { alpha: false }), g = new Spring(0, 90, 19), px = new Spring(0, 420, 32), py = new Spring(0, 420, 32), pa = new Spring(0, 240, 20), light = new Spring(0, 160, 26), P = Array.from({ length: N }, () => ({ x: 0, y: 0, ox: 0, oy: 0 })), L = {}, sparks = [];
  // out: lying next to the socket. drag: in your hand. in: plugged in
  let mode = 'out', on = false, near = false, big = false, kind = '', grab = null, want = false, hitting = false, power = 0, seen = 0, held = false, was = false, beat = -1, first = true, clean = false, n = 0, idle = 0;

  /* ---------- where everything goes: a small set-up to look at, a big one to watch ---------- */
  function measure() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; const tall = w / h < .95, small = w <= 820, A = tall ? 9 / 16 : 16 / 9, foot = small ? 78 : 92, top = small ? 10 : 14, pad = head.offsetLeft, hb = head.offsetTop + head.offsetHeight, cw = Math.round(Math.min(w - (tall ? 16 : 40), (h - top - foot) * A)), ch = Math.round(cw / A);
    const pw = small ? clamp(w * .37, 122, 230) : clamp(w * .15, 170, 260), low = tall ? pw * .6 + (small ? 34 : 60) : 44, y0 = hb + (small ? 18 : 30), h0 = Math.max(150, h - y0 - low), w0 = tall ? w - pad * 2 : Math.min(w * .62, h0 * A * 1.04), k0 = Math.max(w0 / cw, h0 / ch);
    Object.assign(L, { w, h, tall, small, cw, ch, pad, x0: pad, y0, w0, h0, k0, x1: (w - cw) / 2, y1: top + (h - top - foot - ch) / 2, pw, pw1: small ? pw * .60 : pw * .52, wall: pw * .29, high: pw * .72, row0: tall ? h - pw * .3 - (small ? 20 : 40) : y0 + h0 * .60, row1: h - foot / 2, ax0: tall ? pad + 34 : pad + w0 - 16, ay0: tall ? y0 + h0 - 16 : y0 + h0 * .80, dpr: Math.min(2, devicePixelRatio || 1) });
    card.style.width = cw + 'px'; card.style.height = ch + 'px'; plug.style.width = pw + 'px'; plug.style.height = pw * .6 + 'px'; wall.style.width = L.wall + 'px'; wall.style.height = L.high + 'px'; cord.width = Math.round(w * L.dpr); cord.height = Math.round(h * L.dpr); cord.style.width = w + 'px'; cord.style.height = h + 'px'; const kt = keys.offsetWidth; L.ax1 = Math.max(12, L.x1) + kt + 12;
    const k = tall ? 'p' : 'l'; if (k !== kind) { kind = k; if (near) load(); }
    if (first) { first = false; const q = spots(0); px.set(q.rest); py.set(q.row); P.forEach((p, i) => { p.x = p.ox = lerp(L.ax0, q.rest, i / (N - 1)); p.y = p.oy = lerp(L.ay0, q.row, i / (N - 1)); }); }
  }
  /** the places that change while the picture grows, k 0..1 */
  const spots = k => { const pw = lerp(L.pw, L.pw1, k), face = L.w - L.wall * pw / L.pw, row = lerp(L.row0, L.row1, k), gap = lerp(L.small ? 34 : 56, 26, k); return { pw, face, row, dock: face - (FRONT - TAIL) * pw + 2, rest: face - (TIPS - TAIL) * pw - gap }; };

  /* ---------- the film ---------- */
  v.removeAttribute('controls'); v.removeAttribute('src'); v.preload = 'none';
  function load() { near = true; const src = `./film/scared-${kind}.mp4`; if (v.getAttribute('src') === src) return; const t = v.currentTime || 0; v.poster = `./film/scared-${kind}.webp`; v.src = src; v.preload = 'metadata'; if (t) v.currentTime = t; z.poster = v.poster; if (!calm) { z.src = `./film/loop-${kind}.mp4`; if (on && mode !== 'in') z.play().catch(() => {}); } }
  // a browser starts sound only inside a tap: if it says no while the plug is still in your hand, it is asked again when you let go
  function run() { if (!near) load(); if (v.ended) v.currentTime = 0; const p = v.play(); want = false; p?.catch(e => { if (e.name === 'NotAllowedError') want = true; }); }
  function plugIn() {
    if (mode === 'in') return; mode = 'in'; hitting = true; plug.setAttribute('aria-pressed', 'true'); plug.setAttribute('aria-label', 'Pull the plug. The edit stops'); run(); big = true; g.to = 1; if (calm) g.set(1); const r = sec.getBoundingClientRect(); if (Math.abs(r.top) > 4) goTo(sec);
  }
  function contact() { // sparks, and light on its way through the cord
    hitting = false; power = .0001; buzz([14, 30, 26]); sound('stamp'); px.v = 0; z.pause(); card.classList.add('on'); card.classList.remove('hit'); void card.offsetWidth; card.classList.add('hit'); if (calm) return;
    for (let i = 0; i < 46; i++) { const a = Math.PI + rand(-1.3, 1.3), q = rand(60, 640); sparks.push({ x: 0, y: (i % 2 ? 1 : -1), vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, t: 0, l: rand(.18, .62), w: rand(1.1, 2.5) }); }
  }
  function pull(soft) { if (mode === 'out' && !grab) return; mode = 'out'; want = hitting = false; v.pause(); power = 0; plug.setAttribute('aria-pressed', 'false'); plug.setAttribute('aria-label', 'Plug it in. The edit plays with sound'); if (!soft) { px.v = -620; pa.v = rand(-3, 3); buzz(12); sound('tock'); } }
  function shrink() { big = false; g.to = 0; if (calm) g.set(0); nav.classList.remove('away'); card.classList.remove('on', 'hit'); if (on && near && !calm) z.play().catch(() => {}); }
  v.addEventListener('ended', () => { pull(); setTimeout(() => { if (mode === 'out') { shrink(); ending(); } }, 900); });
  let told = false; function ending() { if (told) return; told = true; $('#ed-t').textContent = 'It was Tank.'; $('#ed-p').textContent = 'He says he was guarding the sofa.'; askB.hidden = false; measure(); bus.emit('watched'); }
  askB.addEventListener('click', () => bus.emit('ask', 'Who’s the scared dog?'));

  /* ---------- hands ---------- */
  plug.addEventListener('pointerdown', e => { if (e.button) return; const r = stage.getBoundingClientRect(); try { plug.setPointerCapture(e.pointerId); } catch { /* old browser */ } grab = { x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left - px.x, dy: e.clientY - r.top - py.x, on: false, from: mode }; if (!near) load(); if (v.preload !== 'auto') v.preload = 'auto'; });
  plug.addEventListener('pointermove', e => {
    if (!grab) return; const dx = e.clientX - grab.x0, dy = e.clientY - grab.y0; if (!grab.on) { if (Math.hypot(dx, dy) < 7) return; if (grab.from === 'in' && dx > -14) return; grab.on = true; plug.classList.add('held'); if (grab.from === 'in') { pull(true); buzz(12); sound('tock'); } mode = 'drag'; buzz(6); }
    if (mode !== 'drag') return; const r = stage.getBoundingClientRect(), q = spots(clamp(g.x)); px.to = clamp(e.clientX - r.left - grab.dx, 8, q.dock); py.to = clamp(e.clientY - r.top - grab.dy, 40, L.h - 24);
    if (px.to + (TIPS - TAIL) * q.pw > q.face - 6 && Math.abs(py.to - q.row) < (L.small ? 62 : 80) && dx > 0) plugIn();
  });
  const drop = e => { if (!grab) return; const d = grab; grab = null; plug.classList.remove('held'); if (d.on) plug.dataset.moved = 1; if (want) run(); else if (mode === 'drag') { mode = 'out'; if (e.type === 'pointerup' && d.on && px.x > spots(clamp(g.x)).rest - 6) plugIn(); } };
  plug.addEventListener('pointerup', drop); plug.addEventListener('pointercancel', drop);
  const flip = () => (mode === 'in' ? pull() : plugIn()); plug.addEventListener('click', () => { if (plug.dataset.moved) { delete plug.dataset.moved; return; } flip(); }); card.addEventListener('click', flip);
  at.addEventListener('input', () => { if (!held) { held = true; was = !v.paused; v.pause(); } v.currentTime = +at.value; }); const let_ = () => { if (!held) return; held = false; if (was && mode === 'in') v.play().catch(() => {}); }; for (const e of ['change', 'pointerup', 'pointercancel', 'blur']) at.addEventListener(e, let_);
  $('#ed-loud').addEventListener('click', e => { v.muted = !v.muted; e.currentTarget.setAttribute('aria-pressed', !v.muted); buzz(6); });
  const full = $('#ed-full'); if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled || v.webkitEnterFullscreen)) full.remove(); else full.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (card.requestFullscreen) card.requestFullscreen().catch(() => {}); else v.webkitEnterFullscreen?.(); });

  /* ---------- near, seen, gone ---------- */
  onSize(measure); document.fonts?.ready.then(measure); const saver = navigator.connection?.saveData;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !near && !saver) load(); }, { rootMargin: '70% 0px' }).observe(sec);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !big && near && !calm) z.play().catch(() => {}); if (!on) { z.pause(); nav.classList.remove('away'); } if (e.intersectionRatio > .6 && near && !saver && v.preload === 'metadata') v.preload = 'auto'; if (e.intersectionRatio < .32 && big) { pull(true); shrink(); } }, { threshold: [0, .31, .61] }).observe(sec);
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'in') pull(true); });

  /* ---------- every frame ---------- */
  function rope(dt, A, dir, T, back, len, tight) {
    const d = Math.min(dt, .022), seg = len / (N - 1), h = 1 - Math.exp(-d * 60 * tight ** 3); P[0].x = A[0]; P[0].y = A[1]; P[1].x = A[0] + dir[0] * seg; P[1].y = A[1] + dir[1] * seg; P[N - 1].x = T[0]; P[N - 1].y = T[1]; P[N - 2].x = T[0] + back[0] * seg; P[N - 2].y = T[1] + back[1] * seg;
    for (let i = 2; i < N - 2; i++) { const p = P[i], vx = (p.x - p.ox) * .972, vy = (p.y - p.oy) * .972; p.ox = p.x; p.oy = p.y; p.x += vx; p.y += vy + 1500 * (1 - tight) * d * d; if (h) { const f = i / (N - 1); p.x += (lerp(A[0], T[0], f) - p.x) * h; p.y += (lerp(A[1], T[1], f) - p.y) * h * .22; } }
    const near2 = seg * 1.93; // a cable does not like sharp corners
    for (let k = 0; k < 26; k++) {
      for (let i = 0; i < N - 1; i++) { const a = P[i], b = P[i + 1], X = b.x - a.x, Y = b.y - a.y, l = Math.hypot(X, Y) || 1, f = (l - seg) / l, fa = i < 2 ? 0 : 1, fb = i > N - 4 ? 0 : 1, w = fa + fb; if (!w) continue; a.x += X * f * fa / w; a.y += Y * f * fa / w; b.x -= X * f * fb / w; b.y -= Y * f * fb / w; }
      for (let i = 0; i < N - 2; i++) { const a = P[i], b = P[i + 2], X = b.x - a.x, Y = b.y - a.y, l = Math.hypot(X, Y) || 1; if (l > near2) continue; const f = (l - near2) / l * .55, fa = i < 2 ? 0 : 1, fb = i > N - 5 ? 0 : 1, w = fa + fb; if (!w) continue; a.x += X * f * fa / w; a.y += Y * f * fa / w; b.x -= X * f * fb / w; b.y -= Y * f * fb / w; }
    }
    for (let i = 2; i < N - 2; i++) if (P[i].y > L.h - 8) { P[i].y = L.h - 8; P[i].ox = lerp(P[i].ox, P[i].x, .3); }
  }
  const trace = (from, to) => { const i0 = Math.floor(from), i1 = Math.min(N - 1, Math.ceil(to)), pt = q => { const i = Math.min(N - 2, Math.floor(q)), f = q - i; return [lerp(P[i].x, P[i + 1].x, f), lerp(P[i].y, P[i + 1].y, f)]; }; x.beginPath(); x.moveTo(...pt(from)); for (let i = i0 + 1; i < i1; i++) x.quadraticCurveTo(P[i].x, P[i].y, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2); x.lineTo(...pt(to)); return pt(to); };

  tick((dt, t) => {
    if (!on || !L.w) return; const k = clamp(calm ? g.x : g.step(dt)), q = spots(k), e = ease.io(k), live = mode === 'in' && !v.paused; nav.classList.toggle('away', big && sec.getBoundingClientRect().top < 60);
    // the picture
    const kx = lerp(L.k0, 1, e), cx = lerp(L.w0, L.cw, e), cy = lerp(L.h0, L.ch, e), X = lerp(L.x0, L.x1, e), Y = lerp(L.y0, L.y1, e), ix = Math.max(0, (L.cw - cx / kx) / 2), iy = Math.max(0, (L.ch - cy / kx) / 2), r = lerp(L.small ? 20 : 26, L.small ? 16 : 20, e) / kx;
    card.style.transform = `translate(${(X - ix * kx).toFixed(2)}px,${(Y - iy * kx).toFixed(2)}px) scale(${kx.toFixed(4)})`; card.style.clipPath = `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${r.toFixed(1)}px)`; head.style.opacity = clamp(1 - k * 3); head.style.pointerEvents = k > .3 ? 'none' : ''; head.style.translate = `0 ${(-k * 26).toFixed(1)}px`; keys.style.opacity = clamp((k - .7) / .3); keys.classList.toggle('up', k > .8); at.classList.toggle('up', k > .8);
    if (++n % 4 === 0) { const f = big ? v : z; if (f.readyState > 1) { m.globalAlpha = .4; try { m.drawImage(f, 0, 0, amb.width, amb.height); } catch { /* not ready */ } } } const bw = cx * 1.24, bh = cy * 1.16; amb.style.transform = `translate(${(X - (bw - cx) / 2).toFixed(1)}px,${(Y - (bh - cy) / 2).toFixed(1)}px) scale(${(bw / amb.width).toFixed(3)},${(bh / amb.height).toFixed(3)})`;
    // the plug: lies next to the socket, sits in it, or follows your hand
    idle += dt; const nudge = mode === 'out' && !big && !calm ? Math.max(0, Math.sin(idle * 1.35)) ** 14 : 0; if (mode === 'in') { px.to = q.dock; py.to = q.row; pa.to = 0; px.k = 1500; px.c = 62; py.k = 900; py.c = 50; } else if (mode === 'out') { px.k = py.k = 150; px.c = py.c = 17; px.to = q.rest + nudge * (L.small ? 15 : 24); py.to = q.row + (calm ? 0 : Math.sin(t * 1.1) * 2.2 * (1 - k)); pa.to = calm ? 0 : Math.sin(t * .8 + 1) * .022 * (1 - k); } else { px.k = py.k = 520; px.c = py.c = 38; pa.to = clamp((q.row - py.x) / 340, -.5, .5) * smooth(q.rest - 260, q.rest + 20, px.x) + clamp(py.v / 5200, -.25, .25); }
    if (calm && mode !== 'drag') { px.set(px.to); py.set(py.to); pa.set(0); } else { px.step(dt); py.step(dt); pa.step(dt); if (px.x > q.dock) { px.x = q.dock; if (px.v > 0) px.v = 0; } } if (hitting && px.x > q.dock - 2.5) contact();
    const ca = Math.cos(pa.x), sa = Math.sin(pa.x), u = q.pw / L.pw; plug.style.transform = `translate(${(px.x - TAIL * L.pw).toFixed(2)}px,${(py.x - MID * L.pw).toFixed(2)}px) rotate(${pa.x.toFixed(4)}rad) scale(${u.toFixed(4)})`;
    const tip = px.x + (TIPS - TAIL) * q.pw * ca, close = clamp(1 - (q.face - tip) / (L.small ? 110 : 190)) ** 2; light.to = mode === 'in' ? 1 : 0; light.step(dt); wall.style.transform = `translateY(${(q.row - L.high / 2).toFixed(1)}px) scale(${u.toFixed(4)})`; wall.style.setProperty('--near', (mode === 'in' ? .42 + .58 * (1 - k) : close * .85).toFixed(3)); lit.style.opacity = Math.max(light.x, mode === 'in' ? 0 : close * .55).toFixed(3);
    // the cord
    const A = [lerp(L.ax0, L.ax1, e), lerp(L.ay0, L.row1, e)], b0 = L.tall ? [0, 1] : [1, 0], dir = [lerp(b0[0], 1, e), lerp(b0[1], 0, e)], T = [px.x + 3, py.x], far = Math.hypot(T[0] - A[0], T[1] - A[1]), len = far * lerp(1.12, 1.0005, e) + lerp(L.small ? 44 : 90, 0, e); if (!calm || dt) rope(dt, A, dir, T, [-ca, -sa], len, mode === 'in' || big ? e : 0);
    const now = v.currentTime, bt = Math.floor(now / BEAT); if (bt !== beat) { beat = bt; if (live && bt >= DROP && bt < CALM && !calm) { const j = 5 + (bt * 7) % (N - 10); for (let i = 2; i < N - 2; i++) P[i].oy -= (bt % 2 ? 1 : -1) * 5 * Math.exp(-((i - j) ** 2) / 9); } }
    x.setTransform(L.dpr, 0, 0, L.dpr, 0, 0); x.clearRect(0, 0, L.w, L.h); x.lineCap = 'round'; x.lineJoin = 'round'; const cwid = lerp(q.pw * .078, 2.6, e); trace(0, N - 1); x.strokeStyle = '#000'; x.lineWidth = cwid + 3; x.globalAlpha = .55; x.stroke(); x.globalAlpha = 1; x.strokeStyle = k > .6 ? '#4a4d53' : '#1f2125'; x.lineWidth = cwid; x.stroke(); if (k < .9) { x.save(); x.translate(0, -cwid * .22); x.strokeStyle = '#ffffff'; x.globalAlpha = .20 * (1 - k); x.lineWidth = cwid * .24; x.stroke(); x.restore(); }
    if (power && power < 1.6) { power += dt / .42; const a = (N - 1) * (1 - clamp(power)), b = (N - 1) * (1 - clamp(power - .5)); if (b - a > .05) { trace(Math.max(0, a), Math.min(N - 1, b)); x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#f2a541'; x.globalAlpha = .28; x.lineWidth = cwid + 12; x.stroke(); x.globalAlpha = 1; x.lineWidth = Math.max(2.4, cwid * .5); x.strokeStyle = '#ffd9a0'; x.stroke(); x.globalCompositeOperation = 'source-over'; } }
    if (k > .5) { const f = clamp((held ? +at.value : now) / LONG), a = smooth(.6, .95, k), h = trace(0, Math.max(.01, f * (N - 1))); x.globalAlpha = a; x.strokeStyle = '#f2a541'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#f2a541'; x.globalAlpha = a * (.16 + (live && v.readyState < 3 ? .12 * Math.sin(t * 9) : 0)); x.beginPath(); x.arc(h[0], h[1], 13, 0, 7); x.fill(); x.globalAlpha = a; x.beginPath(); x.arc(h[0], h[1], held ? 8 : 5.5, 0, 7); x.fill(); x.globalAlpha = 1; if (!held) at.value = now; }
    at.style.transform = `translate(${(L.ax1 - 8).toFixed(1)}px,${(L.row1 - 24).toFixed(1)}px)`; at.style.width = Math.max(40, px.x - L.ax1 + 8) + 'px'; keys.style.transform = `translate(${(L.ax1 - 12 - keys.offsetWidth).toFixed(1)}px,${(L.row1 - 22).toFixed(1)}px)`;
    // sparks
    if (sparks.length || !clean) { fx.style.transform = `translate(${(q.face - 160).toFixed(1)}px,${(q.row - 160).toFixed(1)}px)`; s.setTransform(2, 0, 0, 2, 320, 320); s.clearRect(-160, -160, 320, 320); s.globalCompositeOperation = 'lighter'; s.lineCap = 'round'; const f = hitting ? 0 : Math.max(0, 1 - power * 2.4); if (power && f > 0) for (const y of [-1, 1]) { const Y0 = y * PINS * q.pw, gr = s.createRadialGradient(-2, Y0, 0, -2, Y0, 54); gr.addColorStop(0, `rgba(235,244,255,${f})`); gr.addColorStop(.12, `rgba(190,215,255,${f * .55})`); gr.addColorStop(1, 'rgba(120,160,255,0)'); s.fillStyle = gr; s.fillRect(-60, Y0 - 56, 120, 112); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; if (!p.t) p.y *= PINS * q.pw; p.t += dt; if (p.t > p.l) { sparks.splice(i, 1); continue; } p.vx *= Math.exp(-3 * dt); p.vy = p.vy * Math.exp(-3 * dt) + 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const c = 1 - p.t / p.l; s.strokeStyle = `rgb(255 ${Math.round(120 + 110 * c)} ${Math.round(150 * c * c)})`; s.globalAlpha = Math.min(1, c * 1.6); s.lineWidth = p.w; s.beginPath(); s.moveTo(p.x, p.y); s.lineTo(p.x - p.vx * .022, p.y - p.vy * .022); s.stroke(); } s.globalAlpha = 1; s.globalCompositeOperation = 'source-over'; clean = !sparks.length && f <= 0; }
  });
  return { plugIn, pull, get mode() { return mode; }, v, z, L, ending };
}
