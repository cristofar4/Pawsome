// The dog engine. One photo cut-out becomes a soft puppet: a grid of points, a few joints with
// painted-on weights, a depth map for turning the head, eyes that look at you, and springs for ears.
// Everything in a rig is written in picture coordinates: 0..1 across, 0..1 down.
import { geometry, image, program, texture } from './gl.js';
import { Spring, clamp, damp, rand, smooth } from './core.js';
import { dogs } from '../data/dogs.js';

const VS = `
layout(location=0) in vec2 a_uv; layout(location=1) in vec4 a_w0; layout(location=2) in vec4 a_w1; layout(location=3) in vec4 a_w2; layout(location=4) in vec2 a_z;
uniform vec4 u_j[12]; uniform vec4 u_t[12]; uniform float u_asp; uniform vec3 u_turn; uniform mat3 u_m; uniform vec4 u_breath; uniform float u_bend;
out vec2 v; out vec2 v_p; out float v_l;
void main(){
  v_l=a_z.y; vec2 p=vec2(a_uv.x*u_asp,a_uv.y); float w[12]=float[12](a_w0.x,a_w0.y,a_w0.z,a_w0.w,a_w1.x,a_w1.y,a_w1.z,a_w1.w,a_w2.x,a_w2.y,a_w2.z,a_w2.w);
  vec2 b=p-vec2(u_breath.x*u_asp,u_breath.y); p+=b*u_breath.w*exp(-dot(b,b)/(u_breath.z*u_breath.z));
  for(int i=0;i<12;i++){
    float k=w[i]; if(i==int(u_turn.z)) p+=u_turn.xy*a_z.x;
    if(k<=0.) continue;
    vec2 o=vec2(u_j[i].x*u_asp,u_j[i].y),d=(p-o)*(1.+(u_t[i].zw-1.)*k); float a=u_j[i].z*k+u_j[i].w*k*k,s=sin(a),c=cos(a);
    p=o+vec2(c*d.x-s*d.y,s*d.x+c*d.y)+u_t[i].xy*k;
  }
  v=a_uv; v_p=p; vec3 q=u_m*vec3(p,1.); gl_Position=vec4(q.xy,0.,q.z);
}`;
const FS = `
in vec2 v; in vec2 v_p; in float v_l; out vec4 o;
uniform sampler2D u_tex; uniform sampler2D u_rip; uniform float u_ripped; uniform vec3 u_open; uniform vec4 u_eye[2]; uniform vec4 u_look; uniform vec4 u_lids; uniform vec2 u_blink; uniform vec4 u_flat; uniform float u_soft; uniform float u_a; uniform vec4 u_wash; uniform vec4 u_fade; uniform float u_light; uniform float u_cut;
void main(){
  // the picture is read with its own slopes: a plain lookup inside a branch has none, and real graphics chips then draw dots along the edge
  vec2 dx=dFdx(v),dy=dFdy(v); float f=1.; if(u_fade.z>0.){ f=1.-smoothstep(u_fade.x,u_fade.y,v.y); if(u_fade.w>0.) f=1.-f; }
  if(u_flat.a>0.){ float a=0.; for(int i=0;i<8;i++){ float h=float(i)*2.399; vec2 q=v+vec2(cos(h),sin(h)*1.2)*.0072*exp2(u_soft*.5)*sqrt(float(i)+.5)*.42,e=min(q,vec2(1.-q.x,1.-q.y+u_cut)); a+=texture(u_tex,q,u_soft-1.4).a*smoothstep(-.012,.004,min(e.x,e.y)); } a*=.125; o=vec4(u_flat.rgb,1.)*a*u_flat.a*u_a*f; return; }
  vec4 c=texture(u_tex,v); vec2 rim=min(v,vec2(1.-v.x,1.-v.y+u_cut)); c*=smoothstep(-.003,.002,min(rim.x,rim.y));
  for(int i=0;i<2;i++){
    vec4 e=u_eye[i]; if(e.z<=0.) continue; vec2 d=(v-e.xy)/e.zw; float r=length(d); if(r>2.1) continue;
    vec2 g=(i==0?u_look.xy:u_look.zw); float k=1.-smoothstep(.45,1.15,r); c=textureGrad(u_tex,v-g*e.zw*k,dx,dy);
    float b=u_blink[i]; if(b>.002){
      float L=mix(-1.25,.42+.36*(1.-d.x*d.x),b), m=(1.-smoothstep(1.02,1.34,length(d*vec2(.94,d.y<0.?.86:.94))))*(1.-smoothstep(L-.09,L+.05,d.y));
      vec4 s=textureGrad(u_tex,e.xy+e.zw*((i==0?u_lids.xy:u_lids.zw)+vec2(d.x*1.02,-(L-d.y)*.42)),dx,dy); s.rgb*=1.-.6*exp(-pow((L-d.y)/.17,2.))-.12*smoothstep(1.2,0.,L-d.y); c=mix(c,s,m);
    }
  }
  c.rgb=mix(c.rgb,u_wash.rgb*c.a,u_wash.a)*u_light;
  if(u_ripped>.5){ vec3 m=texture(u_rip,v).rgb; float s=m.r+m.g+m.b; c*=v_l<.5?1.-smoothstep(.965,1.,s)*dot(m,u_open)/max(s,.001):v_l<1.5?m.r:v_l<2.5?m.g:m.b; }
  o=c*u_a*f;
}`;
const ID = [0, 0, 1, 1], programs = new WeakMap();
const within = (P, x, y) => { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) q = !q; } return q; };

/* ---------- painted weights ---------- */
function brush(p, asp) {
  const [k, ...a] = p;
  if (k === 'e') { const [cx, cy, rx, ry, i = .6, o = 1.2, r = 0] = a, c = Math.cos(r), s = Math.sin(r); return (u, v) => { const x = (u - cx) * asp, y = v - cy, X = (c * x + s * y) / (rx * asp), Y = (c * y - s * x) / ry; return 1 - smooth(i, o, Math.hypot(X, Y)); }; }
  if (k === 'c') { const [ax, ay, bx, by, ra, rb = ra, soft = .05, k0 = -1, k1 = 0] = a, dx = (bx - ax) * asp, dy = by - ay, l = dx * dx + dy * dy; return (u, v) => { const x = (u - ax) * asp, y = v - ay, t = clamp((x * dx + y * dy) / l), d = Math.hypot(x - dx * t, y - dy * t); return (1 - smooth(0, 1, (d - (ra + (rb - ra) * t)) / soft)) * smooth(k0, k1, t); }; }
  if (k === 'v') return (u, v) => smooth(a[1], a[0], v);
  if (k === 'u') return u => smooth(a[1], a[0], u);
}
export const weight = (list, asp) => { const add = list.filter(p => p[0] !== '-' && p[0] !== '*').map(p => brush(p, asp)), sub = list.filter(p => p[0] === '-').map(p => brush(p.slice(1), asp)), mul = list.filter(p => p[0] === '*').map(p => brush(p.slice(1), asp)); return (u, v) => { let w = 0; for (const f of add) w = Math.max(w, f(u, v)); for (const f of sub) w *= 1 - f(u, v); for (const f of mul) w *= f(u, v); return w; }; };

export class Dog {
  constructor(name, o = {}) {
    const s = this.s = dogs[name]; this.name = name; this.asp = s.w / s.h; this.o = o;
    this.names = Object.keys(s.j || {}); this.j = {}; this.w = {};
    this.names.forEach(n => { this.j[n] = { a: 0, x: 0, y: 0, sx: 1, sy: 1 }; this.w[n] = weight(s.j[n].w, this.asp); });
    const hw = this.w[s.turn || 'head'] || (() => 1), z = (s.z || []).map(([x, y, rx, ry, h]) => (u, v) => h * Math.exp(-(((u - x) / rx) ** 2 + ((v - y) / ry) ** 2)));
    this.depth = (u, v) => { let d = 0; for (const f of z) d += f(u, v); return d * hw(u, v); };
    this.turn = [0, 0]; this.look = [0, 0]; this.blink = [0, 0]; this.breath = 0; this.lid = 0;
    // springs that make it feel alive
    this.sp = { tx: new Spring(0, 46, 11), ty: new Spring(0, 46, 11), tilt: new Spring(0, 60, 9), gx: new Spring(0, 380, 34), gy: new Spring(0, 380, 34), eL: new Spring(0, 90, 6.5), eR: new Spring(0, 90, 6.5) };
    this.nextBlink = rand(1, 3); this.shut = 1; this.pa = 0; this.puff = 0;
  }
  load() { return image(this.s.src).then(i => (this.img = i)); }
  init(gl) {
    this.gl = gl; if (!programs.has(gl)) programs.set(gl, program(gl, VS, FS)); this.pr = programs.get(gl);
    const nx = this.s.nx || 30, ny = Math.round(nx / this.asp), c = document.createElement('canvas'), q = 3; c.width = nx * q; c.height = ny * q;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(this.img, 0, 0, c.width, c.height); const A = x.getImageData(0, 0, c.width, c.height).data;
    const pad = this.s.pad ?? 1, ink = (i, j) => { for (let b = -1 - pad * q; b <= q + pad * q; b++) for (let a = -1 - pad * q; a <= q + pad * q; a++) { const X = i * q + a, Y = j * q + b; if (X >= 0 && Y >= 0 && X < c.width && Y < c.height && A[(Y * c.width + X) * 4 + 3] > 4) return true; } return false; };
    // parts that must come away cleanly (legs, long ears) are ripped: their cells share no points with
    // the rest of the dog, and up to three of them get a soft-edged mask so the cut looks like an outline
    const f = [], at = new Map(), F = this.names.map(n => this.w[n]), rip = this.s.rip || [], loose = rip.flatMap(r => r.j), cells = [[], ...rip.map(() => [])], soft = rip.length && rip.length < 4;
    let on = (i, j) => { const h = rip.flatMap((r, k) => (within(r.p, (i + .5) / nx, (j + .5) / ny) ? [k + 1] : [])); return h.length ? h : [0]; };
    if (soft) {
      const lazy = rip.some(r => r.lazy), m = document.createElement('canvas'), W = m.width = 640, H = m.height = Math.round(640 / this.asp), g = m.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${this.s.feather || 2}px)`;
      rip.forEach((r, k) => { g.fillStyle = ['#f00', '#0f0', '#00f'][k]; g.beginPath(); const P = r.p.map(([x, y]) => [x * W, y * H]), n = P.length; g.moveTo(...P[0]); P.forEach((b, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], d = P[(i + 2) % n]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }); g.fill(); });
      this.mask = texture(gl, m, { mip: false }); const D = g.getImageData(0, 0, W, H).data, q = 6, val = (x, y, k) => D[(clamp(Math.round(y * H), 0, H - 1) * W + clamp(Math.round(x * W), 0, W - 1)) * 4 + k];
      on = (i, j) => { const hi = [0, 0, 0]; let lo = 255; for (let b = 0; b <= q; b++) for (let a = 0; a <= q; a++) { let s = 0; for (let k = 0; k < 3; k++) { const c = val((i + a / q) / nx, (j + b / q) / ny, k); hi[k] = Math.max(hi[k], c); s += c; } lo = Math.min(lo, s); } return [...(lo < 250 || lazy ? [0] : []), ...hi.flatMap((h, k) => (h > 4 ? [k + 1] : []))]; };
    }
    const vert = (i, j, L) => { const k = ((j + 9) * (nx + 40) + i + 9) * 8 + L; if (!at.has(k)) { const u = i / nx, v = j / ny; at.set(k, at.size); f.push(u, v); for (let n = 0; n < 12; n++) { const m = this.names[n]; f.push(F[n] && (!loose.includes(m) || (L && rip[L - 1].j.includes(m))) ? F[n](u, v) : 0); } f.push(this.depth(u, v), L); } return at.get(k); };
    for (let j = -pad; j < ny + (this.s.cut ? 0 : pad); j++) for (let i = -pad; i < nx + pad; i++) if (ink(i, j)) for (const L of on(i, j)) { const a = vert(i, j, L), b = vert(i + 1, j, L), d = vert(i, j + 1, L), e = vert(i + 1, j + 1, L); cells[L].push(a, b, d, b, e, d); }
    const idx = [...rip.flatMap((r, i) => (r.back ? cells[i + 1] : [])), ...cells[0], ...rip.flatMap((r, i) => (r.back ? [] : cells[i + 1]))];
    this.geo = geometry(gl, [2, 4, 4, 4, 2], new Float32Array(f), new Uint16Array(idx)); this.tex = texture(gl, this.img);
    this.J = new Float32Array(48); this.T = new Float32Array(48); return this;
  }
  /** where a point of the picture is right now, in dog units (x 0..aspect, y 0..1) */
  point(u, v) {
    let x = u * this.asp, y = v; const at = this.names.indexOf(this.s.turn || 'head');
    this.names.forEach((n, i) => {
      if (i === at) { const z = this.depth(u, v); x += this.turn[0] * z; y += this.turn[1] * z; }
      const k = this.w[n](u, v), j = this.j[n], [px, py] = this.s.j[n].p, dx = (x - px * this.asp) * (1 + (j.sx - 1) * k), dy = (y - py) * (1 + (j.sy - 1) * k), ang = j.a * k + (j.b || 0) * k * k, s = Math.sin(ang), c = Math.cos(ang);
      x = px * this.asp + c * dx - s * dy + j.x * k; y = py + s * dx + c * dy + j.y * k;
    }); return [x, y];
  }
  draw(m, o = {}) {
    const { gl, s } = this; if (!this.geo) return;
    for (let i = 0; i < 12; i++) { const n = this.names[i], j = n && this.j[n], p = n && s.j[n].p; this.J.set(j ? [p[0], p[1], j.a, j.b || 0] : [0, 0, 0, 0], i * 4); this.T.set(j ? [j.x, j.y, j.sx, j.sy] : ID, i * 4); }
    const e = s.eyes || [], g = this.look, G = s.gaze || [.34, .26], b = s.breath || [.5, .8, .3];
    this.pr.use({
      u_tex: this.tex, u_rip: this.mask || this.tex, u_ripped: this.mask ? 1 : 0, u_open: [0, 1, 2].map(k => { const r = s.rip?.[k]; return !r ? 0 : r.lazy ? smooth(.03, .11, Math.abs(this.j[r.j[0]].a)) : 1; }), u_j: this.J, u_t: this.T, u_asp: this.asp, u_turn: [this.turn[0], this.turn[1], Math.max(0, this.names.indexOf(s.turn || 'head'))], u_m: m, u_breath: [b[0], b[1], b[2], this.breath],
      u_eye: [...(e[0] || [0, 0, 0, 0]), ...(e[1] || [0, 0, 0, 0])], u_look: [g[0] * G[0], g[1] * G[1], g[0] * G[0], g[1] * G[1]], u_blink: [clamp(this.blink[0] + this.lid), clamp(this.blink[1] + this.lid)],
      u_lids: s.lids || [0, -1.45, 0, -1.45], u_flat: o.flat || [0, 0, 0, 0], u_soft: o.soft || 0, u_a: o.a ?? 1, u_wash: o.wash || [0, 0, 0, 0], u_fade: o.fade ? [o.fade[0], o.fade[1], 1, o.fade[2] || 0] : [0, 0, 0, 0], u_light: o.light ?? 1, u_cut: s.cut ? 1 : 0,
    });
    this.geo.draw();
  }
  /** everyday life: look at something (-1..1), blink, breathe, let the ears swing */
  live(dt, t, o = {}) {
    const p = this.sp, j = this.j, [lx, ly] = o.look || [0, 0], S = this.s, T = S.turnBy || [.055, .045];
    p.tx.to = clamp(lx, -1.1, 1.1); p.ty.to = clamp(ly, -1.1, 1.1); p.tilt.to = o.tilt || 0; p.gx.to = clamp(lx * 1.3 + (o.dart || 0), -1, 1); p.gy.to = clamp(ly * 1.3, -1, 1);
    for (const k of ['tx', 'ty', 'tilt', 'gx', 'gy']) p[k].step(dt);
    this.turn[0] = p.tx.x * T[0]; this.turn[1] = p.ty.x * T[1]; this.look[0] = p.gx.x; this.look[1] = p.gy.x;
    if (j.head) { j.head.a = p.tilt.x + p.tx.x * (S.lean ?? .035); j.head.x = (o.hx || 0); j.head.y = (o.hy || 0); }
    // ears chase the head
    const hx = (o.hx || 0) + this.turn[0], hy = (o.hy || 0), a = j.head ? j.head.a : 0, vx = (hx - (this.hx0 ?? hx)) / dt, vy = (hy - (this.hy0 ?? hy)) / dt, va = (a - (this.a0 ?? a)) / dt; this.hx0 = hx; this.hy0 = hy; this.a0 = a;
    const E = S.ear || [.5, .35, .10], tw = this.twitch || 0; this.twitch = damp(tw, 0, 5, dt); if (Math.random() < dt * (S.twitchy || .12)) this.twitch = 1;
    const mx = S.earMax || .6; p.eL.to = clamp(-vx * E[0] - va * .12 + vy * E[1], -mx, mx) + (o.ears || 0) * E[2] - tw * Math.sin(t * 38) * .12; p.eR.to = clamp(-vx * E[0] - va * .12 - vy * E[1], -mx, mx) - (o.ears || 0) * E[2];
    if (j.earL) j.earL.a = p.eL.step(dt); if (j.earR) j.earR.a = p.eR.step(dt);
    // blinks, sometimes two
    this.nextBlink -= dt; if (this.nextBlink < 0) { this.shut = 0; this.nextBlink = Math.random() < .2 ? .24 : rand(2, 5.5); }
    if (this.shut < 1) this.shut = Math.min(1, this.shut + dt / .2); const b = Math.sin(Math.PI * this.shut) ** .7 || 0; this.blink[0] = this.blink[1] = this.shut < 1 ? b : 0;
    // breathing, faster when panting
    this.pa += dt * (o.pant ? 15 : 1.7); this.breath = Math.sin(this.pa) * (o.pant ? .010 : .012);
    if (j.jaw) { const y = o.pant ? (Math.sin(this.pa) * .5 + .5) * (S.pant || .016) : 0; j.jaw.y = damp(j.jaw.y, y + (o.jaw || 0), 22, dt); }
  }
}
