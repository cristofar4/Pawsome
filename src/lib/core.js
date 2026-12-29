// Small shared toolbox: maths, one clock, one pointer, one scroll position, springs, stages.
import Lenis from 'lenis';
import { getGL } from './gl.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const rand = (a = 1, b) => (b == null ? Math.random() * a : a + Math.random() * (b - a));
export const pick = a => a[(Math.random() * a.length) | 0];
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const ease = {
  out: t => 1 - (1 - t) ** 3, in: t => t * t * t, io: t => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, sine: t => .5 - .5 * Math.cos(Math.PI * t),
};

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(hover: none)').matches;
export const root = document.documentElement;

/* ---------- one clock ---------- */
const fns = new Set(); let last = 0;
export const clock = { t: 0, dt: .016 };
export const tick = f => (fns.add(f), () => fns.delete(f));
function loop(ms) {
  requestAnimationFrame(loop);
  clock.dt = Math.min(.05, (ms - last) / 1000 || .016) * (globalThis.__slow ?? 1); last = ms; clock.t += clock.dt;
  for (const f of fns) f(clock.dt, clock.t);
}
/** run fn(0..1) over s seconds, resolves at the end */
export const tween = (s, fn, e = ease.out) => new Promise(done => {
  let t = 0; const off = tick(dt => { t = Math.min(1, t + dt / s); fn(e(t), t); if (t === 1) { off(); done(); } });
});

/* ---------- one pointer ---------- */
export const pointer = { x: innerWidth / 2, y: innerHeight * .45, down: false, at: -9, touch: false };
const track = e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = clock.t; pointer.touch = e.pointerType === 'touch'; };
addEventListener('pointermove', track, { passive: true });
addEventListener('pointerdown', e => { track(e); pointer.down = true; }, { passive: true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { pointer.down = false; }, { passive: true });

/* ---------- one scroll position ---------- */
export const view = { w: innerWidth, h: innerHeight, y: scrollY, v: 0, dir: 1 };
let lenis = null; const sized = new Set();
export const onSize = f => (sized.add(f), f(), () => sized.delete(f));
export function start() {
  if (!touch && !calm) { lenis = new Lenis({ lerp: .115, wheelMultiplier: 1 }); tick(() => lenis.raf(performance.now())); }
  let ly = scrollY, w0 = innerWidth, t;
  tick(dt => { view.y = scrollY; const v = (view.y - ly) / dt; ly = view.y; view.v = damp(view.v, v, 12, dt); if (Math.abs(v) > 4) view.dir = Math.sign(v); });
  addEventListener('resize', () => {
    view.h = innerHeight; if (innerWidth === w0 && touch) return;   // ignore the phone's address bar
    clearTimeout(t); t = setTimeout(() => { w0 = view.w = innerWidth; sized.forEach(f => f()); }, 120);
  });
  requestAnimationFrame(loop);
}
export const lock = on => { root.classList.toggle('locked', on); if (lenis) on ? lenis.stop() : lenis.start(); };
// While the page flies past half the site nothing on the way starts up: only the place you land in does.
let trip = 0; const stages = [], landed = () => { clearTimeout(trip); trip = 0; stages.forEach(s => (s.on || s.near) && s.boot()); };
export const goTo = (target, offset = 0, now = calm) => {
  const e = typeof target === 'string' ? $(target) : target; if (!e) return; const y = e.getBoundingClientRect().top + scrollY + offset, way = y - scrollY, far = Math.abs(way) > innerHeight * 1.6;
  if (lenis) { if (far) { clearTimeout(trip); trip = setTimeout(landed, 2400); } lenis.scrollTo(y, { duration: 1.5, force: true, onComplete: landed }); return; }
  if (now || far) scrollTo({ top: now ? y : y - Math.sign(way) * innerHeight * .8, behavior: 'instant' }); if (!now) scrollTo({ top: y, behavior: 'smooth' }); // phones: skip the middle of a long way
};
export const scrollToY = y => { if (lenis) lenis.scrollTo(y, { duration: 1 }); else scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); };
/** 0..1 while a tall section scrolls through its sticky child */
export const through = e => { const r = e.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - view.h)); };

/* ---------- springs ---------- */
export class Spring {
  constructor(v = 0, k = 120, c = 14) { this.x = this.to = v; this.v = 0; this.k = k; this.c = c; }
  step(dt) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((this.to - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; }
  set(v) { this.x = this.to = v; this.v = 0; return this; }
}

/* ---------- in view ---------- */
export const seen = (e, f, o = {}) => { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { if (!o.keep) io.disconnect(); f(x); } }), { threshold: o.at ?? .35, rootMargin: o.margin }); io.observe(e); return io; };

/* ---------- a Stage: one WebGL canvas that loads when near, runs when visible, and lets go when far ---------- */
const live = []; let known = 1, capped = false;
export class Stage {
  constructor(canvas, o) {
    this.c = canvas; this.o = o; this.on = false; this.ready = false; this.w = this.h = 0;
    this.box = canvas.parentElement; stages.push(this);
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (this.on) this.boot(); }, { rootMargin: '2% 0px' }).observe(this.box);
    new IntersectionObserver(([e]) => { this.near = e.isIntersecting; if (this.near) this.boot(); }, { rootMargin: o.ahead || '90% 0px' }).observe(this.box);
    tick((dt, t) => { if (this.on && this.ready) { this.fit(); o.draw.call(this, this.gl, dt, t); this.pace(); } });
  }
  async boot() {
    if (this.gl || this.busy || this.dead || trip) return; this.busy = true;
    try {
      this.data ??= (await this.o.load?.call(this)) || {};
      // phones allow only a few WebGL canvases at once: drop the one we left behind longest ago
      while (live.length >= 4) { const k = live.findIndex(s => !s.near && !s.on); if (k < 0) break; live.splice(k, 1)[0].drop(); }
      this.gl = getGL(this.c, this.o); if (!this.gl) throw Error('no webgl2');
      live.push(this); this.q ??= known; this.fit(true); await this.o.init.call(this, this.gl); this.ready = true;
      this.o.size?.call(this, this.w, this.h); this.c.classList.add('live'); this.box.classList.add('gl-on');
    } catch (e) { console.warn('stage', this.c.id, e); this.dead = true; this.box.classList.add('gl-off'); this.o.fail?.call(this, e); }
    this.busy = false;
  }
  // A slow graphics chip gets a slightly softer picture and a much smoother one, and the next scene starts with what
  // this one learnt. If softer changes nothing (power saving holds a phone at 30 whatever we do) the sharpness comes back.
  pace() {
    const now = performance.now(), d = now - (this.last || now); this.last = now; if (capped || this.floor || this.o.solid || globalThis.__hq || d > 1200) return;
    const m = this.m ??= { t: 0, n: 0, top: 0, was: [] }; m.t += d; m.n++; m.top = Math.max(m.top, d); if (m.t < 1500 || m.n < 5) return;
    const avg = (m.t - m.top) / (m.n - 1); m.t = m.n = m.top = 0; if (avg < 23) return; m.was.push(avg);
    if (m.was.length === 3 && avg > m.was[0] * .88) { capped = true; known = 1; this.q = m.q; return this.fit(true); }
    if (this.q < .5) { this.floor = true; return; } m.q ??= this.q; this.q *= avg > 45 ? .7 : .82; known = Math.min(known, Math.max(.6, this.q + .1)); this.fit(true);
  }
  drop() { this.ready = false; this.gl.getExtension('WEBGL_lose_context')?.loseContext(); const n = this.c.cloneNode(false); n.classList.remove('live'); this.c.replaceWith(n); this.c = n; this.gl = null; }
  fit(force) {
    const w = this.box.clientWidth, h = this.box.clientHeight; if (!force && w === this.w && h === this.h) return;
    this.w = w; this.h = h; this.k = Math.min(devicePixelRatio || 1, this.o.dpr || (touch ? 1.7 : 1.75), Math.sqrt((this.o.px || 2.6e6) / Math.max(1, w * h))) * (this.q ?? 1);
    this.c.width = Math.round(w * this.k); this.c.height = Math.round(h * this.k); if (this.ready) this.o.size?.call(this, w, h);
  }
  /** pointer position inside this stage, css px */
  at(x = pointer.x, y = pointer.y) { const r = this.box.getBoundingClientRect(); return [x - r.left, y - r.top]; }
}
