// The menu is a leash. A real string (it carries waves) with a steel name tag hanging from it. The tag slides along
// as you scroll and is engraved with where you are. Tap it for the menu, drag it to travel, or pluck the string.
import { $, $$, Spring, calm, clamp, clock, el, goTo, lerp, lock, onSize, pointer, tick, touch, view } from '../lib/core.js';
import { bus, buzz, loud, setSound, sound } from '../lib/play.js';

const N = 48, C2 = 16000;
export function nav() {
  const bar = $('#nav'), cv = $('#c-leash'), x = cv.getContext('2d'), tag = $('#nametag'), word = $('#tag-t'), secs = $$('[data-name]'), list = secs.filter(s => s.dataset.nav != null || s.id === 'top').map((s, i) => ({ s, id: s.id, name: s.dataset.nav || 'Hello', i })), tones = $$('[data-tone], .sheet, .foot');
  const L = $('#stops'), y = new Float32Array(N + 1), v = new Float32Array(N + 1), bead = new Spring(0, 90, 15), swing = { a: 0, v: 0 }; let ax = 0, bx = 1, w = 1, tw = 80, offs = [], now = -1, k = 1, drag = null, last = '', dark = 1, glow = '', ox = 0, py = 0, menuOpen = false;
  const Y0 = 21;
  for (const it of list) { it.a = el('li', '', it.i ? `<a href="#${it.id}">${it.name}</a>` : ''); L.append(it.a); }

  const measure = () => {
    offs = list.map(it => it.s.getBoundingClientRect().top + scrollY); const wide = innerWidth > 1160, l = $('.logo', bar).getBoundingClientRect(), r = $(wide ? '#sound' : '#burger').getBoundingClientRect(); ax = l.right + (wide ? 34 : 12); bx = r.left - (wide ? 24 : 4); w = bx - ax; k = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * k; cv.height = 130 * k; cv.style.width = innerWidth + 'px'; cv.style.height = '130px'; tw = tag.offsetWidth; list.forEach(it => { it.a.style.left = at(it.i) + 'px'; }); last = '';
  };
  // the tag may not leave the leash, so the stops keep half a tag away from both ends
  const at = i => lerp(ax + 46, bx - 46, list.length > 1 ? i / (list.length - .4) : 0);
  onSize(measure); document.fonts?.ready.then(measure); setInterval(() => { offs = list.map(it => it.s.getBoundingClientRect().top + scrollY); }, 1500); bead.set(at(0));
  const where = () => { const Y = view.y + view.h * .42; let i = 0; while (i < offs.length - 1 && Y >= offs[i + 1]) i++; const n = offs[i + 1] ?? document.documentElement.scrollHeight; return [i, clamp((Y - offs[i]) / Math.max(1, n - offs[i]))]; };
  const travel = p => { const f = clamp((p - at(0)) / (at(1) - at(0)), 0, list.length - .02), i = Math.floor(f), a = offs[i], b = offs[i + 1] ?? document.documentElement.scrollHeight - view.h; return clamp(lerp(a, b, f - i), 0, document.documentElement.scrollHeight - view.h); };
  const pluck = (px, d) => { const i = clamp((px - ax) / w) * N; for (let j = 1; j < N; j++) v[j] += d * Math.exp(-((j - i) ** 2) / 7); };

  tick((dt, t) => {
    const [i, f] = where();
    if (i !== now) { now = i; list.forEach((it, j) => it.a.firstElementChild?.toggleAttribute('aria-current', j === i)); tag.classList.add('swap'); setTimeout(() => { word.textContent = list[now].name; tag.classList.remove('swap'); tw = tag.offsetWidth; }, 150); if (!drag) sound('tick'); bus.emit('section', list[i]); }
    if (menuOpen) return;
    // which paper is under the bar?
    let d = 0, gl = ''; for (const s of tones) { const r = s.getBoundingClientRect(); if (r.top <= 34 && r.bottom > 34) { d = s.dataset.tone === 'dark' ? 1 : 0; gl = s.dataset.glow || ''; } } if (gl !== glow) { glow = gl; gl ? bar.style.setProperty('--glow', gl) : bar.style.removeProperty('--glow'); } if (d !== dark) { dark = d; bar.classList.toggle('on-dark', !!d); last = ''; }
    bead.to = drag?.on ? clamp(pointer.x - drag.dx, ax + tw / 2, bx - tw / 2) : at(i + f); const v0 = bead.v; if (calm) bead.set(bead.to); else bead.step(dt); const acc = clamp((bead.v - v0) / Math.max(dt, .004), -9000, 9000);
    // the string: every point is pulled by its neighbours, the tag by gravity
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, j = clamp((bead.x - ax) / w) * N, j0 = Math.min(N - 1, Math.floor(j)), jf = j - j0; const push = clamp(view.v, -3200, 3200) * dt * .10;
    for (let q = 1; q < N; q++) v[q] -= push * Math.sin(Math.PI * q / N) * 1.2; if (!calm) for (let s = 0; s < n; s++) { for (let q = 1; q < N; q++) v[q] += (C2 * (y[q - 1] - 2 * y[q] + y[q + 1]) + 150 + (q === j0 ? 5200 * (1 - jf) : q === j0 + 1 ? 5200 * jf : 0) - v[q] * 5.5) * h; for (let q = 1; q < N; q++) y[q] += v[q] * h; } else for (let q = 1; q < N; q++) y[q] = 4 * Math.sin(Math.PI * q / N);
    if (!touch && pointer.x > ax && pointer.x < bx) { const Y = Y0 + y[Math.round((pointer.x - ax) / w * N)]; if ((py - Y) * (pointer.y - Y) < 0 && Math.abs(pointer.y - py) < 120 && !drag) { pluck(pointer.x, clamp((pointer.y - py) * 26, -700, 700)); sound('string', (pointer.x - ax) / w); } } py = pointer.y;
    swing.v += (-Math.sin(swing.a) * 46 - swing.v * 2.6 - acc / 42 * Math.cos(swing.a)) * dt; swing.v = clamp(swing.v, -14, 14); swing.a = clamp(swing.a + swing.v * dt, -1.1, 1.1); if (calm) swing.a = 0;
    const Y = Y0 + lerp(y[j0], y[j0 + 1], jf), sig = `${bead.x.toFixed(1)},${Y.toFixed(1)},${swing.a.toFixed(3)},${y[12].toFixed(1)},${y[36].toFixed(1)},${tw}`; if (sig === last) return; last = sig;
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, innerWidth, 130); x.strokeStyle = dark ? '#f3f1ec' : '#0a0b0d'; x.globalAlpha = .82; x.lineWidth = 1.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(ax, Y0); for (let q = 1; q < N; q++) { const X = ax + w * q / N, X1 = ax + w * (q + 1) / N; x.quadraticCurveTo(X, Y0 + y[q], (X + X1) / 2, Y0 + (y[q] + y[q + 1]) / 2); } x.lineTo(bx, Y0); x.stroke(); x.globalAlpha = 1; x.fillStyle = x.strokeStyle; for (const X of [ax, bx]) { x.beginPath(); x.arc(X, Y0, 2.4, 0, 7); x.fill(); }
    // the split ring
    const s = Math.sin(swing.a), c = Math.cos(swing.a); x.save(); x.translate(bead.x, Y); x.rotate(-swing.a * .6); x.lineWidth = 1.9; x.strokeStyle = '#8d8f91'; x.beginPath(); x.arc(0, 5.4, 5.6, 0, 7); x.stroke(); x.lineWidth = .8; x.strokeStyle = '#fff'; x.beginPath(); x.arc(-.4, 5, 5.6, 2.6, 4.6); x.stroke(); x.restore();
    tag.style.transform = `translate(${(bead.x - tw / 2 - s * 6).toFixed(2)}px,${(Y + 8.5 + (1 - c) * 4).toFixed(2)}px) rotate(${(-swing.a).toFixed(4)}rad)`; tag.style.setProperty('--g', (48 + swing.a * 110 + (bead.x - ax) / w * 34).toFixed(1) + '%');
  });

  /* ---------- the tag: tap for the menu, drag to travel ---------- */
  tag.addEventListener('pointerdown', e => { tag.setPointerCapture(e.pointerId); drag = { x0: e.clientX, dx: e.clientX - bead.x, on: false }; });
  tag.addEventListener('pointermove', e => { if (!drag) return; if (!drag.on && Math.abs(e.clientX - drag.x0) > 6) { drag.on = true; buzz(8); } if (drag.on) { scrollTo({ top: travel(clamp(e.clientX - drag.dx, ax + 46, bx)), behavior: 'instant' }); } });
  const up = () => { const d = drag; drag = null; return d; }; tag.addEventListener('pointerup', () => { if (up()?.on) tag.dataset.dragged = 1; }); tag.addEventListener('pointercancel', up); tag.addEventListener('click', () => { if (tag.dataset.dragged) { delete tag.dataset.dragged; return; } open(); });

  /* ---------- links ---------- */
  const go = (id, fast) => { goTo('#' + id, 0, fast); history.replaceState(null, '', '#' + id); };
  addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1); if (!document.getElementById(id)) return; e.preventDefault(); if (menuOpen) leave(id); else { sound('tick'); go(id); } });
  const say = on => { $('#sound').setAttribute('aria-pressed', on); $('#menu-s').setAttribute('aria-pressed', on); $('#menu-s').textContent = on ? 'Sound is on' : 'Sound is off'; }; for (const b of ['#sound', '#menu-s']) $(b).addEventListener('click', () => setSound(!loud)); bus.on('sound', say);

  /* ---------- the menu: Ash holds the other end of the leash ---------- */
  const menu = $('#menu'), ul = $('#menu-l'), dog = $('#menu-dog'), lead = $('#c-lead'), g = lead.getContext('2d'); list.forEach((it, i) => { it.m = el('li', '', `<a href="#${it.id}" style="--i:${i}">${i ? it.name : 'Start'}</a>`); ul.append(it.m); it.m.addEventListener('pointerenter', () => { if (!touch) hold(it); }); it.m.firstChild.addEventListener('focus', () => hold(it)); });
  const P = Array.from({ length: 30 }, () => ({ x: 0, y: 0, px: 0, py: 0 })), hx = new Spring(0, 120, 16), hy = new Spring(0, 120, 16); let W = 1, H = 1, slack = 1.3, taut = 0, off, spot = [0, 0], grow = 0;
  const hold = it => { const a = it.m.firstChild, r = a.getBoundingClientRect(), c = document.createRange(); c.selectNodeContents(a); const q = c.getBoundingClientRect(); hx.to = Math.min(q.right + 20, W - 40); hy.to = r.top + r.height / 2; };
  function open() {
    if (menuOpen) return; menuOpen = true; menu.hidden = false; lock(true); W = innerWidth; H = innerHeight; const q = Math.min(2, devicePixelRatio || 1); lead.width = W * q; lead.height = H * q; lead.style.width = W + 'px'; lead.style.height = H + 'px'; g.setTransform(q, 0, 0, q, 0, 0); $('#burger').setAttribute('aria-expanded', 'true'); void menu.offsetWidth; menu.classList.remove('gone'); menu.classList.add('open'); sound('whoosh'); $('#shut').focus({ preventScroll: true });
    const place = () => { const r = dog.getBoundingClientRect(); spot = [r.left + r.width * .33, r.top + r.height * .335]; }; place(); list.forEach((it, i) => it.m.firstChild.toggleAttribute('aria-current', i === now)); hold(list[now]); hx.set(hx.to); hy.set(hy.to); slack = 1.24; taut = 0; grow = 0; P.forEach((p, i) => { p.x = p.px = lerp(spot[0], hx.x, i / 29); p.y = p.py = lerp(spot[1], hy.x, i / 29); });
    off?.(); off = tick(dt => {
      place(); hx.step(dt); hy.step(dt); grow = Math.min(1, grow + dt / .7); const d = Math.hypot(hx.x - spot[0], hy.x - spot[1]), seg = Math.max(d * lerp(slack, 1.001, taut), 60) / 29; const s = Math.min(dt, .02);
      for (const p of P) { const vx = (p.x - p.px) * .985, vy = (p.y - p.py) * .985; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 1500 * s * s; }
      for (let r = 0; r < 34; r++) { P[0].x = spot[0]; P[0].y = spot[1]; P[29].x = hx.x; P[29].y = hy.x; for (let i = 0; i < 29; i++) { const a = P[i], b = P[i + 1], X = b.x - a.x, Y = b.y - a.y, l = Math.hypot(X, Y) || 1, m = (l - seg) / l / 2; a.x += X * m; a.y += Y * m; b.x -= X * m; b.y -= Y * m; } }
      g.clearRect(0, 0, W, H); const n = Math.max(2, Math.round(30 * grow)); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(P[0].x, P[0].y); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(P[i].x, P[i].y, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2); g.lineWidth = 2.6; g.strokeStyle = '#f2a541'; g.stroke(); if (grow === 1) { g.beginPath(); g.arc(hx.x, hy.x, 6.5, 0, 7); g.lineWidth = 2; g.stroke(); }
    });
  }
  function shut() { if (!menuOpen) return; menuOpen = false; last = ''; lock(false); menu.classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!menuOpen) { menu.hidden = true; off?.(); } }, 640); }
  const leave = id => { const it = list.find(i => i.id === id); if (it) { list.forEach(o => o.m.firstChild.toggleAttribute('aria-current', o === it)); hold(it); } taut = 1; sound('string', .8); menu.classList.add('gone'); go(id, true); setTimeout(shut, calm ? 0 : 330); };
  $('#burger').addEventListener('click', open); $('#shut').addEventListener('click', () => { shut(); $('#burger').focus({ preventScroll: true }); }); addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  return { bar, open, shut };
}
