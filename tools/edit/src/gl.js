// A thin WebGL2 layer: context, programs with typed setters, textures, float targets.
export function getGL(canvas, o = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: !!o.aa, depth: !!o.depth, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  gl.half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return gl;
}
export function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;\nprecision highp int;\n' + s); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(h) + '\n' + s.split('\n').map((l, i) => i + 4 + ' ' + l).join('\n'));
    gl.attachShader(p, h);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
  const u = {}; let unit = 0;
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) {
    const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''), l = gl.getUniformLocation(p, a.name);
    if (a.type === gl.SAMPLER_2D) { const at = unit++; u[k] = t => { gl.activeTexture(gl.TEXTURE0 + at); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, at); }; }
    else if (a.type === gl.FLOAT) u[k] = a.size > 1 ? v => gl.uniform1fv(l, v) : v => gl.uniform1f(l, v);
    else if (a.type === gl.FLOAT_VEC2) u[k] = v => gl.uniform2fv(l, v);
    else if (a.type === gl.FLOAT_VEC3) u[k] = v => gl.uniform3fv(l, v.length && v[0].length ? v.flat() : v);
    else if (a.type === gl.FLOAT_MAT4) u[k] = v => gl.uniformMatrix4fv(l, false, v);
    else if (a.type === gl.FLOAT_VEC4) u[k] = v => gl.uniform4fv(l, v);
    else if (a.type === gl.FLOAT_MAT3) u[k] = v => gl.uniformMatrix3fv(l, false, v);
    else u[k] = v => gl.uniform1i(l, v);
  }
  return { p, u, use(o) { gl.useProgram(p); if (o) for (const k in o) u[k]?.(o[k]); return this; } };
}
export function texture(gl, src, o = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  const mip = src && o.mip !== false; if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const w = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
  return t;
}
/** colour target. float: half-float when the device can. msaa: extra multisampled buffer with stencil, resolved with .resolve() */
export function target(gl, w, h, o = {}) {
  w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); const f = o.float && gl.half;
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); const lv = o.mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
  gl.texStorage2D(gl.TEXTURE_2D, lv, f ? gl.RGBA16F : gl.RGBA8, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const T = { tex, fb, w, h, draw: fb, float: f, free() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); if (T.ms) { gl.deleteFramebuffer(T.ms); T.rb.forEach(r => gl.deleteRenderbuffer(r)); } } };
  if (o.msaa) {
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), rb = [gl.createRenderbuffer(), gl.createRenderbuffer()], m = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, m);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb[0]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb[0]);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb[1]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH24_STENCIL8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, rb[1]);
    T.ms = T.draw = m; T.rb = rb;
    T.resolve = () => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, m); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); };
  }
  T.bind = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, T.draw); gl.viewport(0, 0, w, h); };
  T.mips = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D); };
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); return T;
}
/** geometry from one interleaved Float32Array. sizes: [2,4,1] -> locations 0,1,2 */
export function geometry(gl, sizes, data, index, usage) {
  const va = gl.createVertexArray(), vb = gl.createBuffer(), stride = sizes.reduce((a, b) => a + b) * 4; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW); let o = 0; sizes.forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, stride, o); o += s * 4; });
  let n = index ? index.length : (typeof data === 'number' ? 0 : data.length / (stride / 4));
  if (index) { const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); }
  gl.bindVertexArray(null); const type = index && (index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT);
  return {
    va, n, put(d) { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); this.n = d.length / (stride / 4); return this; },
    draw(mode = gl.TRIANGLES, first = 0, count = this.n) { gl.bindVertexArray(va); if (index) gl.drawElements(mode, count, type, 0); else gl.drawArrays(mode, first, count); },
  };
}
export const FULL = `layout(location=0) in vec2 a; out vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;
export const full = gl => geometry(gl, [2], new Float32Array([-1, -1, 3, -1, -1, 3]));
/** css px (y down) -> clip, with the thing placed at x,y scaled by s and turned by r */
export const place = (W, H, x = 0, y = 0, sx = 1, sy = sx, r = 0) => { const c = Math.cos(r), s = Math.sin(r), X = 2 / W, Y = -2 / H; return [c * sx * X, s * sx * Y, 0, -s * sy * X, c * sy * Y, 0, x * X - 1, y * Y + 1, 1]; };
export const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.; a*=.5; } return s; }`;

const cache = new Map();
/** decoded image, shared */
export const image = src => { if (!cache.has(src)) cache.set(src, (async () => { const i = new Image(); i.decoding = 'async'; i.src = src; await (i.decode ? i.decode().catch(() => new Promise((ok, no) => { if (i.complete && i.naturalWidth) ok(); i.onload = ok; i.onerror = no; })) : new Promise((ok, no) => { i.onload = ok; i.onerror = no; })); return i; })()); return cache.get(src); };
