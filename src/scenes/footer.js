// Floof is on the night shift. Every hair was rendered; the eyes, the ears, the light and the petting are live.
import { $, Spring, Stage, calm, clamp, clock, damp, lock, pointer, rand, tick, touch } from '../lib/core.js';
import { FULL, NOISE, full, geometry, image, program, target, texture } from '../lib/gl.js';
import { bus, buzz, sound } from '../lib/play.js';
import site from '../../site.config.js';

const QUAD = `layout(location=0) in vec2 a; uniform vec4 u_box; uniform vec4 u_rot; uniform vec2 u_r; uniform float u_br; out vec2 v; out vec2 s;
void main(){ v=a; vec2 p=mix(u_box.xy,u_box.zw,a); p.y+=(1.-a.y)*u_br; p.x+=(a.x-.5)*u_br*1.3*a.y; vec2 d=p-u_rot.xy; float c=cos(u_rot.z),q=sin(u_rot.z); p=u_rot.xy+vec2(c*d.x-q*d.y,q*d.x+c*d.y); s=vec2(p.x/u_r.x,1.-p.y/u_r.y); gl_Position=vec4(s*2.-1.,0.,1.); }`;
// fur: strands slide under your hand and catch the light the other way
const FUR = `in vec2 v; in vec2 s; out vec4 o; uniform sampler2D u_tex; uniform sampler2D u_nap; uniform vec2 u_k; uniform float u_flip; uniform float u_t; uniform vec4 u_flat; uniform vec3 u_lamp; uniform vec2 u_wh; uniform float u_eyes; ${NOISE}
void main(){ vec2 w=vec2(u_flip>0.?1.-v.x:v.x,v.y); if(u_flat.a>0.){ w=(w-.5)*1.24+.5; float a=0.; for(int i=0;i<8;i++){ float f=float(i)*2.4; vec2 q=w+vec2(cos(f),sin(f))*.035*sqrt(float(i)+.5)*.4,e=min(q,1.-q); a+=texture(u_tex,q,4.).a*smoothstep(-.05,.03,min(e.x,e.y)); } o=vec4(u_flat.rgb,1.)*a*.125*u_flat.a; return; }
  vec3 n=texture(u_nap,s).rgb; float hair=.45+1.1*vn(w*vec2(420.,70.)); vec2 d=n.xy*hair; d.x*=u_flip>0.?-1.:1.; if(u_eyes>0.){ vec2 e=vec2(abs(w.x-.5)-.0566,(w.y-.3565)*.648); d*=smoothstep(.052,.098,length(e)); } vec2 g=vec2(sin(u_t*1.3+w.y*13.+w.x*5.),cos(u_t*1.1+w.x*11.))*.00045;
  vec4 c=texture(u_tex,w-d*u_k-g); float l=dot(n.xy,vec2(-.35,-.94)); c.rgb*=1.+smoothstep(0.,.5,abs(l))*sign(l)*(l<0.?.19:.26)*(.55+.6*hair); vec2 at=vec2(s.x*u_wh.x,(1.-s.y)*u_wh.y); float near=exp(-dot(at-u_lamp.xy,at-u_lamp.xy)/(u_wh.y*u_wh.y*.075))*u_lamp.z; c.rgb*=mix(vec3(.075,.09,.17),vec3(.80,.84,.93),pow(smoothstep(.0,.86,s.y+.10-.55*abs(s.x-.5)*abs(s.x-.5)),1.5))*(1.+near*1.15); c.rgb=mix(c.rgb,c.rgb*vec3(1.14,1.02,.86),near*.8); o=u_eyes>0.?c*smoothstep(0.,.016,w.y):c; }`;
const EYE = `in vec2 v; out vec4 o; uniform vec2 u_look; uniform float u_lid; uniform float u_low; uniform float u_big; uniform float u_side; uniform sampler2D u_fur; uniform vec3 u_lamp; uniform vec2 u_wh; in vec2 s; ${NOISE}
void main(){ vec2 p=v*2.-1.; float r=length(p), e=fwidth(r), m=1.-smoothstep(1.-e*1.5,1.,r); if(m<=0.) discard; vec3 n=vec3(p,sqrt(max(0.,1.-r*r))); vec3 L=normalize(vec3(-.35,-.75,.62)); float d=clamp(dot(n,L)*.5+.62,0.,1.);
  vec3 c=vec3(.92,.94,1.)*mix(.46,.98,d); vec2 q=(p-u_look*.40)/(1.-.10*length(u_look)); float k=length(q), ir=.62*u_big, pu=.44*u_big; vec3 iris=mix(vec3(.05,.12,.42),vec3(.18,.42,.98),smoothstep(-.6,.6,q.y))*(.8+.4*vn(vec2(atan(q.y,q.x)*9.,k*4.)));
  c=mix(c,iris,1.-smoothstep(ir-e*2.,ir,k)); c=mix(c,vec3(.012,.02,.07),1.-smoothstep(pu-e*2.,pu,k)); float h1=1.-smoothstep(.10,.13,length(q-vec2(-.20,-.24))),h2=1.-smoothstep(.035,.06,length(q-vec2(.17,.17))); c+=h1*.95+h2*.6; c*=1.-.30*smoothstep(.75,1.,r);
  float top=-1.15+u_lid*1.75+(u_lid*.32-.06)*(1.-p.x*p.x)*.9+p.x*u_side*.16*(1.-u_lid), low=1.12-u_low*.72-u_low*.18*(1.-p.x*p.x); float a=1.-smoothstep(top-e*1.5,top+e*1.5,p.y), b=smoothstep(low-e*1.5,low+e*1.5,p.y); float under=smoothstep(.30,.0,p.y-top); c*=1.-.42*under*(1.-a);
  float f=vn(vec2(p.x*46.,p.y*9.))*.5+vn(vec2(p.x*90.+7.,p.y*15.))*.5; vec2 at=vec2(s.x*u_wh.x,(1.-s.y)*u_wh.y); float near=exp(-dot(at-u_lamp.xy,at-u_lamp.xy)/(u_wh.y*u_wh.y*.075))*u_lamp.z; vec3 night=mix(vec3(.075,.09,.17),vec3(.80,.84,.93),pow(smoothstep(.0,.86,s.y+.10-.55*abs(s.x-.5)*abs(s.x-.5)),1.5))*(1.+near*1.15); vec3 hair=texture(u_fur,vec2(.5+u_side*.02,.205)+p*vec2(.040,.060)).rgb*night; vec3 lid=hair*(.62+.52*d)*(.90+.20*f); lid*=1.-.62*smoothstep(.16,.0,top-p.y); vec3 lo=hair*(.66+.20*f);
  c=mix(c,vec3(.010,.016,.05),smoothstep(.86,1.,u_lid)); c=mix(c,lid,a); c=mix(c,lo*(1.-.45*smoothstep(.10,.0,p.y-low)),b); c*=1.-.38*smoothstep(.80,1.,r)*max(a,b); o=vec4(c*m,m); }`;
const STROKE = `in vec2 v; out vec4 o; uniform vec4 u_ab; uniform vec2 u_r; uniform vec3 u_v; void main(){ vec2 p=vec2(v.x,1.-v.y)*u_r,a=u_ab.xy,b=u_ab.zw,ba=b-a; float h=clamp(dot(p-a,ba)/max(dot(ba,ba),.001),0.,1.),d=length(p-a-ba*h)/u_v.z; float m=exp(-d*d*2.2); o=vec4(u_v.xy*m,0.,m*.5); }`;
const EAR = [.54, .06173, .80, .70216], PIV = [.588, .115], EYES = [[.4433, .3565], [.5565, .3565]], ER = .0438;

export function footer() {
  const box = $('#night'), word = $('.foot-word'); let P, L = {}, nap, last = null, love = 0, awake = 0, boop = 0, lamp = [0, 0, 0], sleepy = 6, purr = 0, blink = 3;
  const eL = new Spring(0, 55, 4.6), eR = new Spring(0, 55, 4.6), lx = new Spring(0, 130, 19), ly = new Spring(0, 130, 19), lid = new Spring(.5, 90, 15), low = new Spring(.1, 90, 15), big = new Spring(1, 120, 10), tng = new Spring(0, 130, 10), sq = new Spring(0, 160, 9);
  const dlg = $('#credits'), shut = () => { dlg.classList.add('bye'); setTimeout(() => { dlg.close(); dlg.classList.remove('bye'); lock(false); }, calm ? 0 : 260); };
  $('#credits-b').addEventListener('click', e => { if (!dlg.showModal) return; e.preventDefault(); e.stopPropagation(); dlg.showModal(); lock(true); sound('paper'); }); $('#credits-x').addEventListener('click', shut); dlg.addEventListener('cancel', e => { e.preventDefault(); shut(); }); dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });
  if (site.email) $('.foot-top p').insertAdjacentHTML('beforeend', ` <a href="mailto:${site.email}">${site.email}</a>`);
  $('#foot-s').innerHTML = (site.social || []).map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join(' ');
  const layout = (w, h) => { // as big as he can be: the big word stands behind his ears
    const tall = w <= 820, txt = $('.foot-top'), end = txt.offsetTop + txt.offsetHeight, cap = word.offsetWidth ? parseFloat(getComputedStyle(word).fontSize) * .73 : 90, wy = tall ? end + 22 : 112, top = wy + cap * (tall ? .56 : .42), sit = tall ? .985 : .975; word.style.setProperty('--wy', wy + 'px'); box.style.setProperty('--wy', wy + 'px');
    const iw = Math.min(tall ? Math.max(w * 1.95, h * .80) : Math.min(w * .92, h * 1.36), (h - top) / sit * 2000 / 1296), ih = iw * 1296 / 2000; L = { w, h, iw, ih, x: w / 2 - iw / 2, y: h - ih * sit }; L.at = (u, v) => [L.x + u * iw, L.y + v * ih]; };
  const st = new Stage($('#c-floof'), {
    ahead: '100% 0px', px: 2.4e6,
    load: async () => { const [body, ear, tongue] = await Promise.all(['floof', 'floof-ear', 'floof-tongue'].map(n => image(`./img/${n}.webp`))); return { body, ear, tongue }; },
    init(gl) { P = { fur: program(gl, QUAD, FUR), eye: program(gl, QUAD, EYE), stroke: program(gl, FULL, STROKE), fade: program(gl, FULL, `out vec4 o; void main(){ o=vec4(0.); }`), full: full(gl), q: geometry(gl, [2], new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1])), body: texture(gl, this.data.body), ear: texture(gl, this.data.ear), tongue: texture(gl, this.data.tongue), none: texture(gl, new ImageData(1, 1), { mip: false }) }; layout(this.w, this.h); nap = target(gl, this.w / 5, this.h / 5, { float: true }); gl.bindFramebuffer(gl.FRAMEBUFFER, nap.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
    size(w, h) { layout(w, h); if (P && nap) { nap.free(); nap = target(this.gl, w / 5, h / 5, { float: true }); } },
    draw(gl, dt, t) {
      const { w, h, iw, ih } = L, [px, py] = this.at(), head = L.at(.5, .36), over = py > L.at(0, .03)[1] && Math.abs(px - head[0]) < iw * (.24 + .3 * clamp((py - L.y) / ih));
      // hands on: brush the fur
      if (last && (touch ? pointer.down : true) ) { const dx = px - last[0], dy = py - last[1], l = Math.hypot(dx, dy); if (l > .6 && l < 260 && over) { const q = Math.min(1, l / 16) / l; nap.bind(); P.stroke.use({ u_ab: [last[0], last[1], px, py], u_r: [w, h], u_v: [dx * q, dy * q, touch ? 46 : 58] }); P.full.draw(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); love = Math.min(1.6, love + l * .0016); const side = px < w / 2 ? eL : eR; side.v += dx * .010; if ((purr -= l) < 0) { purr = 420; sound('snore'); } } }
      last = [px, py]; love = damp(love, 0, .42, dt); boop = damp(boop, 0, 2.2, dt);
      nap.bind(); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.blendColor(0, 0, 0, 0); const keep = Math.exp(-dt * .55); gl.blendColor(keep, keep, keep, keep); gl.blendFunc(gl.ZERO, gl.CONSTANT_COLOR); P.fade.use(); P.full.draw(); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // his eyes: you, then sleep. your hand carries a small warm lamp
      const still = t - pointer.at; awake = Math.max(0, awake - dt); sleepy = still < 5 || awake ? 0 : sleepy + dt; lamp = [damp(lamp[0], px, 9, dt), damp(lamp[1], py, 9, dt), damp(lamp[2], still < 4 && (touch ? pointer.down || still < 1.2 : true) ? 1 : 0, 4, dt)];
      const [tx, ty] = still < 5 ? [px, py] : [head[0] + Math.sin(t * .3) * 200, h]; lx.to = clamp((tx - head[0]) / (iw * .33), -1, 1); ly.to = clamp((ty - head[1]) / (ih * .52), -1, 1); lx.step(dt); ly.step(dt);
      const asleep = sleepy > 3 && !love; blink -= dt; if (blink < 0) blink = rand(2.5, 6); const bl = blink < .17 ? Math.sin(blink / .17 * Math.PI) : 0;
      lid.to = awake ? .04 : asleep ? 1 : love > .25 ? .70 + Math.min(.3, love * .3) : .50 + .05 * Math.sin(t * .7) - ly.x * .06; low.to = love > .25 ? .55 : awake ? 0 : .14; big.to = awake ? 1.17 : 1; lid.step(dt); low.step(dt); big.step(dt); tng.to = love > .45 || awake > 1.2 ? 1 : asleep ? .30 : 0; tng.step(dt); sq.to = 0; sq.step(dt);
      eL.to = Math.sin(t * .9) * .018 + (awake ? .13 : 0) - lx.x * .03; eR.to = -Math.sin(t * .9 + .6) * .018 - (awake ? .13 : 0) - lx.x * .03; if (Math.random() < dt * .09) eL.v += 1.5; if (Math.random() < dt * .09) eR.v -= 1.5; eL.step(dt); eR.step(dt);
      // draw
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const br = (Math.sin(t * (asleep ? 1.1 : 1.6)) * .5 + .5) * -ih * .011 + sq.x * ih, R = [w, h], none = [0, 0, 0, 1];
      EYES.forEach(([u, v], i) => { const [x, y] = L.at(u, v), r = ER * iw, yy = y + br * .64; P.eye.use({ u_box: [x - r, yy - r, x + r, yy + r], u_rot: none, u_r: R, u_br: 0, u_look: [lx.x, ly.x], u_lid: clamp(Math.max(lid.x, bl * 1.02)), u_low: clamp(low.x), u_big: big.x, u_side: i ? -1 : 1, u_fur: P.body, u_lamp: lamp, u_wh: R }); P.q.draw(); });
      const fur = (tex, b, rot, k, flip, flat, brr = br) => { P.fur.use({ u_tex: tex, u_nap: k[0] ? nap.tex : P.none, u_box: b, u_rot: rot, u_r: R, u_br: brr, u_k: k, u_flip: flip ? 1 : 0, u_t: t, u_flat: flat || [0, 0, 0, 0], u_lamp: lamp, u_wh: R, u_eyes: tex === P.body ? 1 : 0 }); P.q.draw(); };
      fur(P.body, [L.x, L.y, L.x + iw, L.y + ih], none, [.0125, .0125 * iw / ih], 0);
      if (tng.x > .02) { const s = clamp(tng.x, 0, 1.25), [x0, y0] = L.at(.46, .565), [x1, y1] = L.at(.54, .565 + .15 * (.35 + .65 * s)), yy = br * .5; fur(P.tongue, [x0, y0 + yy, x1, y1 + yy], [w / 2, y0, Math.sin(t * 9) * .02 * love, 0], [0, 0], 0, null, 0); }
      for (const [e, f] of [[eL, 1], [eR, 0]]) { const a = f ? 1 - EAR[2] : EAR[0], b = f ? 1 - EAR[0] : EAR[2], bx = [...L.at(a, EAR[1]), ...L.at(b, EAR[3])], pv = L.at(f ? 1 - PIV[0] : PIV[0], PIV[1]); bx[1] += br * .8; bx[3] += br * .8; pv[1] += br * .8; const sh = iw * .009, mx = (bx[2] - bx[0]) * .12, my = (bx[3] - bx[1]) * .12; fur(P.ear, [bx[0] + (f ? sh : -sh) - mx, bx[1] + sh - my, bx[2] + (f ? sh : -sh) + mx, bx[3] + sh * 1.4 + my], [pv[0], pv[1], e.x, 0], [0, 0], f, [.01, .02, .07, .55], 0); fur(P.ear, bx, [pv[0], pv[1], e.x, 0], [.030, .019], f, null, 0); }
    },
  });

  /* ---------- the nose ---------- */
  box.addEventListener('click', e => { if (!L.at || e.target.closest('a')) return; const [x, y] = st.at(e.clientX, e.clientY), [nx, ny] = L.at(.5, .50); if (Math.hypot(x - nx, y - ny) > L.iw * .075) return; sq.v += .5; eL.v += 3; eR.v -= 3; blink = .17; awake = 2.6; boop = 1; sound('boof'); buzz(15); bus.emit('boop'); });
  return { st, L: () => L };
}
