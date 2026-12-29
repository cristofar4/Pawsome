// A sheet of paper that really folds: six creases, every facet turns about its own crease, and the print goes with it.
import { geometry, program, target } from './gl.js';
import { clamp, smooth } from './core.js';
const { sin, cos, PI, hypot } = Math;
const VS = `layout(location=0) in vec3 p; layout(location=1) in vec2 t; layout(location=2) in vec3 n; uniform mat3 u_m; uniform vec4 u_at; uniform vec2 u_r; uniform vec3 u_c; out vec2 v; out vec3 N; out vec3 P;
void main(){ vec3 w=u_m*(p-u_c)*u_at.z; float W=1.-w.z/u_at.w; vec2 s=u_at.xy+vec2(w.x,-w.y)/W; v=t; N=u_m*n; P=p; gl_Position=vec4(s.x/u_r.x*2.-1.,1.-s.y/u_r.y*2.,-w.z/4000.,1.)*W; }`;
const FS = `in vec2 v; in vec3 N; in vec3 P; out vec4 o; uniform sampler2D u_tex; uniform vec3 u_back; uniform float u_flat,u_a;
void main(){ if(u_flat>.5){ o=vec4(1.); return; } bool f=gl_FrontFacing; vec3 n=normalize(N); if(n.z<0.) n=-n; vec3 c=f?texture(u_tex,v).rgb:u_back; float d=dot(n,normalize(vec3(-.42,.62,.66))); c*=.77+.27*clamp(d,0.,1.)+.07*pow(clamp(d,0.,1.),14.); c+=.03*(1.-n.z)*vec3(.7,.8,1.); o=vec4(c,1.)*u_a; }`;
const SV = `layout(location=0) in vec2 a; uniform vec4 u_b; uniform vec2 u_r; out vec2 v; void main(){ v=vec2(a.x,1.-a.y); vec2 p=mix(u_b.xy,u_b.zw,a); gl_Position=vec4(p.x/u_r.x*2.-1.,1.-p.y/u_r.y*2.,0.,1.); }`;
const SF = `in vec2 v; out vec4 o; uniform sampler2D u_tex; uniform float u_a,u_l; void main(){ float s=0.; for(int i=0;i<8;i++){ float a=float(i)*2.4; s+=textureLod(u_tex,v+vec2(cos(a),sin(a))*exp2(u_l)*.0036*sqrt(float(i)+.5),u_l).a; } vec2 e=min(v,1.-v); o=vec4(vec3(.10,.05,.03),1.)*s*.125*u_a*smoothstep(0.,.10,min(e.x,e.y)); }`;

/** h: half the height when half the width is 1 */
export class Plane {
  constructor(h = 1.32) {
    this.h = h; const R = (a, s, q = [0, h]) => ({ n: [s * cos(a), sin(a)], q }), k = .165, w = Math.atan(.045);
    // corners to the middle, then again, then wings, then the keel
    this.F = [R(PI / 4, 1), R(PI / 4, -1), R(PI / 8, 1), R(PI / 8, -1), { n: [cos(w), sin(w)], q: [k, -h] }, { n: [-cos(w), sin(w)], q: [-k, -h] }, { n: [1, 0], q: [0, 0] }, { n: [-1, 0], q: [0, 0] }];
    let f = [{ a: [[-1, -h], [1, -h], [1, h], [-1, h]], b: [] }]; f[0].p = f[0].a.map(p => [...p]);
    this.F.forEach((c, i) => { const out = []; for (const g of f) { const d = g.p.map(p => (p[0] - c.q[0]) * c.n[0] + (p[1] - c.q[1]) * c.n[1]), A = { a: [], p: [], b: [...g.b] }, B = { a: [], p: [], b: [...g.b, i] }, put = (o, a, p) => { o.a.push(a); o.p.push(p); };
      g.a.forEach((a, k2) => { const j = (k2 + 1) % g.a.length, e = 1e-5; if (d[k2] <= e) put(A, a, g.p[k2]); if (d[k2] >= -e) put(B, a, g.p[k2]); if ((d[k2] > e && d[j] < -e) || (d[k2] < -e && d[j] > e)) { const t = d[k2] / (d[k2] - d[j]), m = (x, y) => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t], na = m(a, g.a[j]), np = m(g.p[k2], g.p[j]); put(A, na, np); put(B, [...na], [...np]); } });
      if (i < 4) B.p = B.p.map(p => { const e = (p[0] - c.q[0]) * c.n[0] + (p[1] - c.q[1]) * c.n[1]; return [p[0] - 2 * e * c.n[0], p[1] - 2 * e * c.n[1]]; }); const big = o => { let s = 0; o.p.forEach((p, m) => { const q = o.p[(m + 1) % o.p.length]; s += p[0] * q[1] - q[0] * p[1]; }); return o.p.length > 2 && Math.abs(s) > 1e-4; }; if (big(A)) out.push(A); if (big(B)) out.push(B); } f = out; });
    this.f = f; this.n = f.reduce((s, g) => s + (g.a.length - 2) * 3, 0); this.d = new Float32Array(this.n * 8); this.at = [0, 0, 100]; this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1]; this.k = 0; this.lift = 0;
  }
  init(gl) { this.gl = gl; this.pr = program(gl, VS, FS); this.sp = program(gl, SV, SF); this.quad = geometry(gl, [2], new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1])); this.geo = geometry(gl, [3, 2, 3], this.d); this.sh = target(gl, 256, 256, { mip: true }); this.fold(this.k); return this; }
  /** k 0 flat .. 1 plane */
  fold(k) {
    this.k = k; const s = (a, b) => smooth(a, b, k), T = [s(0, .26) * PI * .986, s(.10, .36) * PI * .986, s(.36, .60) * PI * .990, s(.46, .70) * PI * .990, -s(.80, 1) * 1.44, -s(.80, 1) * 1.44, s(.68, .92) * 1.30, s(.68, .92) * 1.30], h = this.h, D = this.d; let o = 0;
    for (const g of this.f) {
      const P = g.a.map(([x, y]) => { let z = 0; for (const i of g.b) { const c = this.F[i], t = T[i]; if (!t) continue; const d = (x - c.q[0]) * c.n[0] + (y - c.q[1]) * c.n[1], e = d * cos(t) - z * sin(t); z = d * sin(t) + z * cos(t); x += (e - d) * c.n[0]; y += (e - d) * c.n[1]; } return [x, y, z]; });
      const u = P[1].map((v, i) => v - P[0][i]), w = P[2].map((v, i) => v - P[0][i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = hypot(...n) || 1; n = n.map(v => v / l);
      for (let i = 1; i < P.length - 1; i++) for (const j of [0, i, i + 1]) { D.set([...P[j], (g.a[j][0] + 1) / 2, (h - g.a[j][1]) / (2 * h), ...n], o); o += 8; }
    }
    if (this.geo) this.geo.put(D); return this;
  }
  /** nose along `head` (0 = up, clockwise), roll about the nose, pitch towards you */
  turn(head, roll = 0, pitch = 0) {
    const a = -head, [ca, sa, cr, sr, cp, sp] = [cos(a), sin(a), cos(roll), sin(roll), cos(pitch), sin(pitch)];
    // Rz(a) * Rx(pitch) * Ry(roll), column major
    const Y = [cr, 0, -sr, 0, 1, 0, sr, 0, cr], X = [1, 0, 0, 0, cp, sp, 0, -sp, cp], Z = [ca, sa, 0, -sa, ca, 0, 0, 0, 1], mul = (A, B) => { const r = []; for (let c = 0; c < 3; c++) for (let q = 0; q < 3; q++) r.push(A[q] * B[c * 3] + A[3 + q] * B[c * 3 + 1] + A[6 + q] * B[c * 3 + 2]); return r; }; this.m = mul(Z, mul(X, Y)); return this;
  }
  draw(W, H, tex, back, a = 1) {
    const { gl } = this, S = this.at[2], c = [0, 0, .22 * smooth(.7, 1, this.k)], u = { u_m: this.m, u_c: c, u_back: back, u_tex: tex };
    const R = 2.45; this.sh.bind(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); this.pr.use({ ...u, u_at: [128, 128, 128 / R, 1e5], u_r: [256, 256], u_flat: 1, u_a: 1 }); this.geo.draw(); gl.enable(gl.BLEND); this.sh.mips(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    const l = clamp(this.lift), ox = S * (.05 + .26 * l), oy = S * (.07 + .42 * l), [x, y] = this.at; this.sp.use({ u_tex: this.sh.tex, u_r: [W, H], u_b: [x - S * R + ox, y - S * R + oy, x + S * R + ox, y + S * R + oy], u_a: (.42 - .16 * l) * a, u_l: 1.6 + 2.6 * l }); this.quad.draw();
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); this.pr.use({ ...u, u_at: [x, y, S, 1500 + S * 3], u_r: [W, H], u_flat: 0, u_a: a }); this.geo.draw(); gl.disable(gl.DEPTH_TEST);
  }
}
