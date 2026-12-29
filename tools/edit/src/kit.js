// maths and easing for the film. Every function depends only on time, so any frame can be drawn on its own.
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const rand = (a = 1, b) => (b == null ? hash(a) * a : (a + b) / 2), hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, hr = (n, a, b) => a + hash(n) * (b - a);
export class Spring { constructor(v = 0, k = 1, c = 1) { this.x = this.to = v; this.v = 0; this.k = k; this.c = c; } step() { return this.x; } }
export const E = {
  lin: t => t, out2: t => 1 - (1 - t) ** 2, out3: t => 1 - (1 - t) ** 3, out4: t => 1 - (1 - t) ** 4, out5: t => 1 - (1 - t) ** 5, in2: t => t * t, in3: t => t ** 3, in4: t => t ** 4, in5: t => t ** 5,
  io2: t => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2), io3: t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), io5: t => (t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2), sine: t => .5 - .5 * Math.cos(Math.PI * t),
  expo: t => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)), inexpo: t => (t <= 0 ? 0 : 2 ** (10 * t - 10)), ioexpo: t => (t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2), back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, inback: t => 2.7 * t ** 3 - 1.7 * t * t,
};
export const seg = (t, a, b, f = E.io3) => f(clamp((t - a) / (b - a)));
/** 0 to 1 with a wobble. t in seconds */ export const pop = (t, f = 2.4, d = 7) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(6.2832 * f * t));
/** a knock that rings out */ export const knock = (t, f = 4, d = 7) => (t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(6.2832 * f * t));
/** 1 at the hit, gone soon after */ export const hit = (t, d = 8) => (t < 0 ? 0 : Math.exp(-d * t));
export const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
/* 4x4, column major */
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
export class Mat {
  constructor(m) { this.m = m || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  x(b) { return new Mat(mul(this.m, b.m || b)); } t(x, y, z = 0) { return this.x([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); } s(x, y = x, z = 1) { return this.x([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }
  rz(a) { if (!a) return this; const c = Math.cos(a), s = Math.sin(a); return this.x([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); } rx(a) { if (!a) return this; const c = Math.cos(a), s = Math.sin(a); return this.x([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); } ry(a) { if (!a) return this; const c = Math.cos(a), s = Math.sin(a); return this.x([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  skew(a) { return this.x([1, 0, 0, 0, -Math.tan(a), 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  get h() { const m = this.m; return [m[0], m[1], m[3], m[4], m[5], m[7], m[12], m[13], m[15]]; }
}
/** rotation as a 3x3 from an axis and an angle */
export const axis = (x, y, z, a) => { const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c]; };
export const mul3 = (a, b) => { const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
