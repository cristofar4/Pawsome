// The portrait studio. Tank is one photograph, but the light on him is real: a normal map says which way every hair
// faces, so the lamp under your finger rolls over his face, his chain shines and his shadow walks across the wall.
import { $, Spring, Stage, calm, clamp, damp, pointer, smooth, touch, view } from '../lib/core.js';
import { FULL, NOISE, full, image, place, program, target, texture } from '../lib/gl.js';
import { Dog } from '../lib/dog.js';
import { keep } from '../lib/keep.js';
import { buzz, sound } from '../lib/play.js';

const FS = `
in vec2 v; out vec4 o; uniform vec2 u_box; uniform sampler2D u_a; uniform sampler2D u_n; uniform sampler2D u_nn; uniform sampler2D u_s; uniform sampler2D u_back; uniform sampler2D u_front;
uniform vec4 u_l; uniform vec4 u_dog; uniform float u_i; uniform float u_flash; uniform float u_foot; uniform float u_t; uniform float u_k;
${NOISE}
const vec3 WARM=vec3(1.,.925,.82);
float shade(vec2 p,vec2 c,float soft){ float s=0.; for(int i=0;i<12;i++){ float a=float(i)*2.39996,r=sqrt((float(i)+.5)/12.)*soft; vec2 q=(p+c+vec2(cos(a),sin(a))*r)/u_box; s+=texture(u_s,vec2(q.x,1.-q.y)).a; } return s/12.; }
void main(){
  vec2 p=vec2(v.x,1.-v.y)*u_box; float H=u_dog.w,far=.20,Lz=u_l.z; vec2 L=u_l.xy;
  // the wall, painted dark, a little uneven
  vec2 to=(L-p)/H; float q2=dot(to,to)+Lz*Lz,E=1.30*pow(Lz*Lz/q2,1.9)*u_i; vec2 g=normalize(to+.0001)*1.3; mat2 tw=mat2(.80,.60,-.60,.80); float plaster=(vn(tw*p*.30+g)-vn(tw*p*.30-g))*.6+(vn(tw*tw*p*.62+g)-vn(tw*tw*p*.62-g))*.4,cloud=fbm(tw*p*.0085);
  vec3 wall=vec3(.112,.119,.129)*(.74+.50*cloud)*(1.+plaster*.20); float back=texture(u_back,vec2(v.x,1.-v.y)).a; wall=mix(wall,vec3(.86,.845,.80)*(1.+plaster*.05),back);
  float sh=shade(p,(L-p)*(far/max(Lz,.24)),H*.030),fs=u_flash>.004?shade(p,vec2(-H*.020,-H*.026),H*.008):0.; vec3 c=wall*WARM*E*(1.-.93*sh)*1.15+wall*(.012+.050*back)*(1.-.55*sh); c+=wall*u_flash*1.5*(1.-.86*fs);
  // Tank
  vec4 D=texture(u_a,v); {
    vec3 A=pow(D.rgb/max(D.a,.004),vec3(2.2)),m=texture(u_n,v).rgb; vec2 r=m.rg*2.-1.; vec3 N=vec3(r,sqrt(max(.03,1.-dot(r,r)))),l=vec3(to,Lz-far+.06); float d2=dot(l,l); l/=sqrt(d2); vec2 rs=texture(u_nn,v).rg*2.-1.; vec3 Ns=vec3(rs,sqrt(max(.03,1.-dot(rs,rs)))); float nl=dot(N,l),ns=dot(Ns,l),dif=smoothstep(-.34,1.02,ns)*clamp(1.+(nl-ns)*1.25,.35,1.7),att=.42/(d2+.16)*u_i;
    vec3 h=normalize(l+vec3(0.,0.,1.)); float gl=m.b,sp=pow(clamp(dot(N,h),0.,1.),12.+90.*gl)*gl*1.5,fr=(1.-N.z)*(1.-N.z)*clamp(nl+.2,0.,1.);
    vec3 k=A*(.030+dif*att*2.7*WARM)+(sp*att*.55+fr*att*.42)*WARM; k+=vec3(1.,.60,.24)*.34*pow(1.-N.z,1.6)*clamp(dot(N.xy,vec2(.93,-.36)),0.,1.)*(.35+.65*min(u_i,1.)); k+=A*u_flash*2.4*(.30+.70*N.z)+u_flash*gl*pow(N.z,24.)*.5;
    vec2 fc=(p+to*H*.075)/u_box; k*=1.-.62*texture(u_front,fc).a; c=mix(c,k,D.a);
  }
  float front=texture(u_front,vec2(v.x,1.-v.y)).a; c=mix(c,vec3(.90,.885,.845)*(.16+1.05*min(E,1.2)+u_flash)*mix(vec3(1.),WARM,.6),front);
  c*=mix(.10,1.,smoothstep(0.,1.,(u_box.y-p.y)/u_foot)); c+=u_flash*u_flash*u_flash*.45;
  c=1.-exp(-c*1.38); c=pow(c,vec3(1./2.2)); c+=(hash(gl_FragCoord.xy+fract(u_t)*61.)-.5)*.020; o=vec4(c,1.);
}`;

export function hero() {
  const tank = new Dog('tank'), lx = new Spring(0, 26, 9), ly = new Spring(0, 26, 9), lz = new Spring(.42, 20, 9); let small = false, lit = calm ? 1 : 0, flash = 0, L = null, B = null, use = 0, shots = 0, hand = -99, startle = 0, ti = 0;

  // where everything stands, in css px. dh is Tank's height.
  const plan = (w, h, tall = w < 820 || w / h < .95) => {
    if (tall) { const dh = Math.min(h * .80, w * 1.55), top = h * .105; return { w, h, tall, dh, dx: w * .5 - tank.asp * dh * .485, dy: h * .112, foot: h * .42, back: { t: 'PAW', y: top, x: 16, w: w - 32 }, front: { t: 'SOME', end: Math.min(h * .715, h - 226), x: 16, w: w - 32 } }; }
    const dh = Math.min(h * 1.06, w * .82); return { w, h, tall, dh, dx: w * .5 - tank.asp * dh * .50, dy: Math.max(h - dh * .985, h * .035), foot: h * .30, back: { t: 'PAWSOME', y: 0, x: Math.max(24, w * .044), w: w - 2 * Math.max(24, w * .044), gap: tank.asp * dh * .40, mid: h * .47 } };
  };
  // the word, as masks: one painted on the wall, one standing in front of him
  const FACE = s => `condensed 800 ${s}px Sans`; const mask = (gl, P, k) => {
    const mk = o => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(P.w * k)); c.height = Math.max(2, Math.round(P.h * k)); if (!o) return texture(gl, c, { mip: false }); const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; 
      const len = t => { x.font = FACE(100); return [...t].map(ch => x.measureText(ch).width - 2.6); }, sum = t => len(t).reduce((a, b) => a + b, 0) + 2.6;
      // baseline y, size s (1 = 100px); returns nothing, letters are set one by one with the same tight gap
      const row = (t, X, s, y) => { const l = len(t); x.font = FACE(100 * s); let u = X; l.forEach((q, i) => { x.fillText(t[i], u, y); u += q * s; }); };
      if (o.gap) { const s = (o.w - o.gap) / (sum('PAW') + sum('SOME')), y = o.mid + 36.4 * s; row('PAW', o.x, s, y); row('SOME', o.x + o.w - sum('SOME') * s, s, y); } else { const s = o.w / sum(o.t); row(o.t, o.x, s, o.end ? o.end : o.y + 72.9 * s); } return texture(gl, c, { mip: false }); };
    return { back: mk(P.back), front: mk(P.front) };
  };
  const build = (gl, P, k) => { const t = (s, o) => target(gl, P.w * k * s, P.h * k * s, o); return { a: t(1), n: t(1), nn: t(.11), s: t(.16), m: mask(gl, P, Math.min(k, 2)), P, k }; }, free = (gl, b) => { for (const n of ['a', 'n', 'nn', 's']) b[n].free(); gl.deleteTexture(b.m.back); gl.deleteTexture(b.m.front); };
  const paint = (S, b, out, lamp, power, fl) => {
    const gl = S.gl, P = b.P, M = place(P.w, P.h, P.dx, P.dy, P.dh), wipe = () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
    b.a.bind(); wipe(); tank.tex = S.skin; tank.draw(M); tank.tex = S.norm; for (const n of [b.n, b.nn]) { n.bind(); wipe(); tank.draw(M); } tank.tex = S.skin; b.s.bind(); wipe(); tank.draw(M, { flat: [0, 0, 0, 1], soft: 2 });
    out(); gl.disable(gl.BLEND); S.prog.use({ u_box: [P.w, P.h], u_a: b.a.tex, u_n: b.n.tex, u_nn: b.nn.tex, u_s: b.s.tex, u_back: b.m.back, u_front: b.m.front, u_l: lamp, u_dog: [P.dx, P.dy, P.dh * tank.asp, P.dh], u_i: power, u_flash: fl, u_foot: P.foot, u_t: ti % 10, u_k: b.k }); S.quad.draw(); gl.enable(gl.BLEND);
  };

  const S = new Stage($('#c-hero'), {
    dpr: touch ? 1.7 : 1.6, px: 2.2e6, ahead: '20% 0px',
    load: async () => { const r = await Promise.all([image('./img/tank-light.webp'), tank.load(), document.fonts?.load('800 60px Sans').catch(() => 0)]); return { n: r[0] }; },
    init(gl) { tank.init(gl); this.skin = tank.tex; this.norm = texture(gl, this.data.n); this.quad = full(gl); this.prog = program(gl, FULL, FS); B = null; },
    size(w, h) { if (B) free(this.gl, B); L = plan(w, h); small = L.tall; B = build(this.gl, L, this.k); if (!use) { lx.set(-w * .2); ly.set(h * .1); } },
    draw(gl, dt, t) {
      if (!B || (view.y > view.h && !this.want)) return; ti = t; use += dt; const P = L, cx = P.dx + P.dh * tank.asp * .46, cy = P.dy + P.dh * .30; lit = Math.min(1, lit + dt / 1.5); const inside = pointer.y < view.h - view.y - 20 && pointer.y > 60, [mx, my] = this.at();
      if (pointer.at > hand && inside && use > .4 && (pointer.touch ? pointer.down : true)) hand = pointer.at; const by = t - hand < (touch ? 3.2 : 6) && use > 1.2;
      const a = t * .42; lx.to = by ? mx : cx + Math.cos(a) * P.dh * (P.tall ? .36 : .52); ly.to = by ? my : cy - P.dh * .06 + Math.sin(a * 1.7) * P.dh * .13; lz.to = by ? .40 : .43 + Math.sin(a * .9) * .05; if (calm && !by) { lx.set(cx - P.dh * .26); ly.set(cy - P.dh * .12); lz.set(.44); } else { lx.k = ly.k = by ? 70 : 12; lx.c = ly.c = by ? 13 : 7; lx.step(dt); ly.step(dt); lz.step(dt); }
      flash = flash > .002 ? flash * Math.exp(-dt * 7.5) : 0; startle = damp(startle, 0, 1.6, dt); const nx = clamp((lx.x - cx) / (P.dh * .42), -1, 1), ny = clamp((ly.x - cy) / (P.dh * .42), -1, 1);
      tank.lid = damp(tank.lid, startle > .75 ? .9 : 0, 16, dt); tank.live(dt, t, { look: [nx * .95, ny * .9], tilt: nx * .035 + (by ? 0 : Math.sin(t * .37) * .02), ears: startle * 2.6 });
      const f = lit < .16 ? 0 : lit < .22 ? .5 : lit < .27 ? .08 : smooth(.27, .75, lit), away = clamp(view.y / (P.h * .9)); const power = f * (1 - .75 * smooth(.15, 1, away)); const [w, h] = [this.c.width, this.c.height], out = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); };
      paint(this, B, out, [lx.x, ly.x, lz.x, 0], power, flash);
      if (this.want) { const ok = this.want; this.want = null; ok(picture(this)); }
    },
  });

  /* ---------- the portrait: the same studio, printed at 1080 x 1350 ---------- */
  const LINES = ['He asked for his good side. This is it.', 'He did not blink. He never does.', 'Taken seriously, as requested.', 'Not scared. We checked.', 'He would like the negatives.'];
  function picture(S) {
    const gl = S.gl, w = 540, h = 675, P = plan(w, h, true); tank.blink = [0, 0]; tank.lid = 0; tank.shut = 1; P.dh = h * .98; P.dx = w * .5 - tank.asp * P.dh * .49; P.dy = h * .135; P.foot = h * .22; P.back = { t: 'PAW', y: h * .06, x: 26, w: w - 52 }; P.front = { t: 'SOME', end: h * .885, x: 26, w: w - 52 };
    const b = build(gl, P, 2), T = target(gl, 1080, 1350), kx = P.dh / L.dh, lamp = [P.dx + (lx.x - L.dx) * kx, P.dy + (ly.x - L.dy) * kx, lz.x, 0]; paint(S, b, () => T.bind(), lamp, 1.05, .10); const px = new Uint8ClampedArray(1080 * 1350 * 4); T.bind(); gl.readPixels(0, 0, 1080, 1350, gl.RGBA, gl.UNSIGNED_BYTE, px); T.free(); free(gl, b); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const c = document.createElement('canvas'), f = document.createElement('canvas'); c.width = f.width = 1080; c.height = f.height = 1350; f.getContext('2d').putImageData(new ImageData(px, 1080, 1350), 0, 0); const x = c.getContext('2d'); x.scale(1, -1); x.drawImage(f, 0, -1350); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#f3f1ec'; x.font = '500 26px Sans'; x.fillText('Tank, Head of Security', 52, 1296); x.textAlign = 'right'; x.fillStyle = '#b9b5ac'; x.fillText(LINES[shots++ % LINES.length], 1028, 1296); return c;
  }
  const proof = $('#proof'); let last = null; $('#shutter').addEventListener('click', async () => {
    if (!S.ready) return; flash = calm ? .5 : 1; startle = 1; sound('shutter'); buzz(14); const c = await new Promise(r => { S.want = r; }); last = c; const q = document.createElement('canvas'); q.width = 320; q.height = 400; q.getContext('2d').drawImage(c, 0, 0, 320, 400); $('img', proof).src = q.toDataURL('image/jpeg', .9); proof.hidden = true; void proof.offsetWidth; proof.hidden = false;
  });
  proof.addEventListener('click', async () => { if (!last) return; await keep(last, 'tank-pawsome.png', 'Portrait of Tank, Head of Security', $('#shutter')); proof.hidden = true; });
  return S;
}
