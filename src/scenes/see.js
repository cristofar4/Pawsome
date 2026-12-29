// What your dog sees. One lawn, one ball, one line. Left of the line are your eyes, right of it are his: two kinds of
// cone instead of three, and a softer picture. The ball is real enough to throw, the score is measured from the pixels.
import { $, $$, Spring, Stage, calm, clamp, damp, lerp, pointer, rand, seen, smooth, touch } from '../lib/core.js';
import { FULL, NOISE, full, image, program, target, texture } from '../lib/gl.js';
import { keep } from '../lib/keep.js';
import { bus, buzz, sound } from '../lib/play.js';

// the picture as it is: photograph, ball, shadow, grass in front of the ball
const SCENE = `
in vec2 v; out vec4 o; uniform sampler2D u_im; uniform vec4 u_cv; uniform vec2 u_box; uniform vec4 u_b; uniform vec4 u_sh; uniform mat3 u_q; uniform vec3 u_col; uniform vec3 u_eye;
${NOISE}
float tri(vec3 q,float f){ vec3 w=abs(q); return (vn(q.yz*f+3.)*w.x+vn(q.zx*f+17.)*w.y+vn(q.xy*f+31.)*w.z)/(w.x+w.y+w.z); }
void main(){
  vec2 p=vec2(v.x,1.-v.y)*u_box,uv=u_cv.xy+vec2(v.x,1.-v.y)*u_cv.zw; vec3 im=pow(texture(u_im,uv).rgb,vec3(2.2)),c=im;
  vec2 s=(p-u_sh.xy)/vec2(u_sh.z,u_sh.z*.34),s2=(p-u_sh.xy-vec2(u_sh.z*.80,u_sh.z*.14))/vec2(u_sh.z*1.5,u_sh.z*.36); c*=1.-u_sh.w*clamp(exp(-dot(s,s)*1.1)*.92+exp(-dot(s2,s2)*1.5)*.60,0.,.94);
  vec2 d=(p-u_b.xy)/u_b.z; d.y=-d.y; float r=length(d),a=atan(d.y,d.x),fz=vn(vec2(a*21.,3.))*.6+vn(vec2(a*57.,9.))*.4,e=1.2/u_b.z; vec3 N=vec3(d,sqrt(max(.0004,1.-dot(d,d)))),q=transpose(u_q)*N;
  float felt=tri(q,20.)*.5+tri(q,46.)*.5,fib=tri(q*vec3(1.,2.4,1.),95.);
  // the seam of a tennis ball: x y = z h(z)
  float A=.75,B=.25,C=.8660,h=(A*A*.5-A*B-1.5*B*B+2.*B*B*q.z*q.z/(C*C))/C,g=q.x*q.y-q.z*h,m=abs(g)/max(.12,length(vec3(q.y,q.x,-h-4.*B*B*q.z*q.z/(C*C*C)))),seam=1.-smoothstep(.030,.050,m),lip=smoothstep(.10,.045,m)*(1.-seam);
  vec3 n=normalize(N+(felt-.5)*.42*vec3(.7,.9,.2)),L=normalize(vec3(-.46,.80,.40)),alb=mix(u_col*(.72+.56*felt)*(.90+.20*fib),mix(u_col,vec3(.62,.61,.57),.55),seam*.92)*(1.-.45*lip);
  float dif=smoothstep(-.22,1.,dot(n,L)),ao=mix(.22,1.,smoothstep(-1.02,-.10,d.y)),rim=pow(1.-N.z,2.6); vec3 k=alb*(vec3(1.04,.97,.86)*1.42*dif+vec3(.40,.52,.72)*.42*(.5+.5*N.y)+vec3(.20,.27,.03)*.9*(.5-.5*N.y))*ao+mix(alb,vec3(.8),.35)*rim*.20*smoothstep(-.5,.5,dot(N,L)); k=1.-exp(-k*1.25);
  float al=(1.-smoothstep(1.-e-.012,1.+e+.035*fz,r+(fz-.5)*.02))*u_b.w,lum=dot(im,vec3(.25,.7,.05)),bl=smoothstep(.10,.30,lum)*smoothstep(-.30,-.86,d.y+(vn(p*.11)-.5)*.62); al*=1.-bl;
  c=mix(c,k,al); if(u_eye.z>0.){ vec2 f=p-u_eye.xy; float w=u_eye.z; c+=vec3(.62,.86,.34)*(exp(-dot(f,f)/(w*w))*2.4+exp(-dot(f,f)/(w*w*14.))*.10); f.x-=w*6.4; c+=vec3(.62,.86,.34)*(exp(-dot(f,f)/(w*w))*2.4+exp(-dot(f,f)/(w*w*14.))*.10); }
  o=vec4(c,1.);
}`;
// the same picture through two pairs of eyes
const EYES = `
in vec2 v; out vec4 o; uniform sampler2D u_s; uniform vec2 u_box; uniform vec3 u_x; uniform float u_n; uniform float u_t; uniform float u_soft; uniform float u_top; uniform float u_deep; uniform float u_line; uniform float u_lt;
${NOISE}
vec3 two(vec3 c){ float y=dot(c,vec3(.29275,.70725,0.)); return max(vec3(y,y,c.b+.02234*(c.g-c.r)),0.); }
void main(){
  vec2 p=vec2(v.x,1.-v.y)*u_box; float g=(p.y-u_x.z)/(u_box.y*.24),X=mix(u_x.x,u_x.y,exp(-g*g)),d=p.x-X; float lk=u_line*smoothstep(u_lt-6.,u_lt+54.,p.y); vec2 q=v; q.x+=lk*sign(d)*exp(-abs(d)/7.)*4./u_box.x;
  vec3 a=texture(u_s,q).rgb,b=vec3(0.); float w=0.,R=u_soft*(1.+1.4*u_n); for(int i=0;i<14;i++){ float t=float(i)*2.39996,r=sqrt((float(i)+.5)/14.),k=1.-.55*r; b+=texture(u_s,q+vec2(cos(t),sin(t))*r*R/u_box).rgb*k; w+=k; } b=two(b/w);
  // night: rods do the work, colour goes, he keeps more light than you do
  float n1=(hash(gl_FragCoord.xy+fract(u_t)*71.)-.5),la=dot(a,vec3(.10,.55,.35)),lb=dot(b,vec3(.20,.50,.30)); a=mix(a,vec3(.60,.74,1.)*la*.016*(1.+n1*1.1),u_n); b=mix(b,mix(vec3(.80,.92,.92)*lb,b,.30)*.105*(1.+n1*.34),u_n);
  float side=smoothstep(-.7,.7,d); vec3 c=mix(a,b,side); c*=mix(mix(u_deep,.55,u_n),1.,smoothstep(0.,u_top,p.y+u_top*.05)); c=pow(max(c,0.),vec3(1./2.2)); c+=n1*.012;
  float ln=lk*(1.-smoothstep(.55,1.45,abs(d))); c=mix(c*(1.-lk*.30*exp(-abs(d)/5.)),vec3(.953,.945,.925),ln); o=vec4(c,1.);
}`;

const BALL = { red: [208, 36, 43], orange: [240, 122, 36], yellow: [220, 234, 62], blue: [37, 99, 224], purple: [122, 69, 196] };
const SAY = {
  red: 'Red goes missing in grass. He finds it by smell and lets you think it was his eyes.', orange: 'Orange is the worst ball you can buy. To him it is a lump of lawn.', yellow: 'Yellow stays yellow. Unfortunately, so does the lawn.', blue: 'Blue stays blue. Buy the blue one.', purple: 'Purple turns blue. Easy to find, wrong name.',
  night: 'At night it is your turn. He gathers more light than you do, and trades colour and detail for it.', market: 'Tomatoes, limes, peppers. To him it is one long shelf in yellow and brown, with a few blue shadows.', own: 'Your photo, his eyes. It never leaves this device.', eyes: 'That is Tank. He is not hiding. He is guarding the back of the fence.',
};
const lin = c => c.map(v => (v / 255) ** 2.2), two = c => { const y = .29275 * c[0] + .70725 * c[1]; return [y, y, c[2] + .02234 * (c[1] - c[0])]; };
const lab = c => { const [r, g, b] = c.map(v => clamp(v)), f = t => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
/** CIEDE2000: how different two colours look, 0 to about 100 */
export function de00([L1, a1, b1], [L2, a2, b2]) {
  const { sqrt, sin, cos, atan2, exp, PI, abs } = Math, R = PI / 180, p7 = x => sqrt(x ** 7 / (x ** 7 + 25 ** 7)), G = .5 * (1 - p7((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2)), A = a1 * (1 + G), B = a2 * (1 + G), c1 = Math.hypot(A, b1), c2 = Math.hypot(B, b2), h1 = (atan2(b1, A) / R + 360) % 360, h2 = (atan2(b2, B) / R + 360) % 360; let dh = h2 - h1; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
  const dH = 2 * sqrt(c1 * c2) * sin(dh / 2 * R), Lm = (L1 + L2) / 2, C = (c1 + c2) / 2, h = abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : (h1 + h2 + 360) / 2, T = 1 - .17 * cos((h - 30) * R) + .24 * cos(2 * h * R) + .32 * cos((3 * h + 6) * R) - .2 * cos((4 * h - 63) * R), l = (L2 - L1) / (1 + .015 * (Lm - 50) ** 2 / sqrt(20 + (Lm - 50) ** 2)), c = (c2 - c1) / (1 + .045 * C), H = dH / (1 + .015 * C * T);
  return sqrt(l * l + c * c + H * H - 2 * p7(C) * sin(60 * exp(-(((h - 275) / 25) ** 2)) * R) * c * H);
}

export function see() {
  const sec = $('#vision'), grip = $('#see-h'), hand = $('#see-b'), card = $('#see-c'), you = $('#see-you'), him = $('#see-him'), verdict = $('#see-v'), file = $('#see-f'), small = matchMedia('(max-width: 820px)').matches;
  const txt = $('.see-t'), textEnd = () => txt.offsetTop + txt.offsetHeight;
  const line = new Spring(1.06, 150, 17), ends = new Spring(1.06, 46, 8); let W = 1, H = 1, on = false, touched = false, t0 = 0, mode = 'lawn', dark = 0, darkTo = 0, name = 'red', col = lin(BALL.red), colTo = col, lawn = [.263, .341, .024], tex = {}, asp = {}, im = 'lawn', shown = '', eye = null, blink = 0, own = null, swap = 0;
  // the ball lives on the ground: x to the right, z away from you, y up. One unit is the height of your eyes above the grass.
  const R = .2, YH = .345, b = { x: 0, z: 3.1, y: 0, vx: 0, vz: 0, vy: 0, held: false, q: [1, 0, 0, 0, 1, 0, 0, 0, 1] }; let cv = [0, 0, 1, 1], IH = 1, OY = 0, near = 2, wall = null;
  const spin = (ax, ay, az, a) => { const l = Math.hypot(ax, ay, az); if (l < 1e-6 || !a) return; ax /= l; ay /= l; az /= l; const c = Math.cos(a), s = Math.sin(a), t = 1 - c, m = [t * ax * ax + c, t * ax * ay - s * az, t * ax * az + s * ay, t * ax * ay + s * az, t * ay * ay + c, t * ay * az - s * ax, t * ax * az - s * ay, t * ay * az + s * ax, t * az * az + c], q = b.q, n = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) n[i * 3 + j] = m[i * 3] * q[j] + m[i * 3 + 1] * q[3 + j] + m[i * 3 + 2] * q[6 + j]; b.q = n; };
  spin(.4, 1, .2, .9);
  const ground = z => OY + IH * (YH + 1 / z), sx = (x, z) => W / 2 + x * IH / z, rad = z => R * IH / z, at = (px, py) => { const z = clamp(IH / Math.max(20, py + rad(b.z) * .92 - OY - IH * YH), near, 13); return [(px - W / 2) * z / IH, z]; };

  const place = () => {
    const a = asp[im] || 1.777, wide = W / H > a, dw = wide ? W : H * a, dh = wide ? W / a : H, ox = (W - dw) * .5, oy = (H - dh) * (im === 'lawn' ? .62 : .5); cv = [-ox / dw, -oy / dh, W / dw, H / dh]; IH = dh; OY = oy;
    const c = card.getBoundingClientRect(), s = sec.getBoundingClientRect(); near = 1 / Math.max(.05, ((small ? c.top - s.top - 6 : H - 40) - OY) / IH - YH); wall = small ? null : [c.right - s.left, c.top - s.top];
    if (!touched) { b.z = clamp(1 / ((H * (small ? .625 : .66) - OY) / IH - YH), near, 13); b.x = 0; } grip.style.top = H * (small ? .455 : .47) + 'px'; for (const e of [you, him]) e.style.top = H * (small ? .375 : .385) + 'px';
  };
  /* ---------- the score ---------- */
  const count = (e, to) => { const from = +e.textContent || 0; let k = 0; const f = () => { k = Math.min(1, k + .06); e.textContent = Math.round(lerp(from, to, 1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; if (calm) e.textContent = Math.round(to); else f(); };
  const score = () => {
    const B = lin(BALL[name]).map(v => 1 - Math.exp(-v * 1.55)), dayY = de00(lab(B), lab(lawn)), dayD = de00(lab(two(B)), lab(two(lawn))), rod = (c, k) => { const l = (.1 * c[0] + .55 * c[1] + .35 * c[2]) * k; return [l * .6, l * .74, l]; }, dim = (c, k) => { const d = two(c), l = .2 * d[0] + .5 * d[1] + .3 * d[2]; return d.map(v => (l * .7 + v * .3) * k); };
    const a = darkTo ? de00(lab(rod(B, .016)), lab(rod(lawn, .016))) : dayY, z = darkTo ? de00(lab(dim(B, .105)), lab(dim(lawn, .105))) : dayD; $('#see-a').style.transform = `scaleX(${clamp(a / 80, .012, 1)})`; $('#see-z').style.transform = `scaleX(${clamp(z / 80, .012, 1)})`; count($('#see-an'), a); count($('#see-zn'), z);
  };
  const tell = k => { if (shown === k) return; shown = k; verdict.classList.add('swap'); setTimeout(() => { verdict.textContent = SAY[k]; verdict.classList.remove('swap'); }, calm ? 0 : 160); };
  const refresh = () => { card.dataset.scene = sec.dataset.scene = mode; $$('#see-m button').forEach(e => e.setAttribute('aria-pressed', e.dataset.m === mode)); $('#see-k').setAttribute('aria-pressed', !!darkTo); $('#see-g').hidden = mode !== 'own'; hand.hidden = mode !== 'lawn'; tell(mode !== 'lawn' ? mode : darkTo ? 'night' : name); if (mode === 'lawn') score(); requestAnimationFrame(place); };

  const S = new Stage($('#c-see'), {
    dpr: touch ? 1.6 : 1.5, px: 2e6, ahead: '70% 0px', load: async () => ({ lawn: await image(`./img/see/lawn${small ? '-p' : ''}.webp`) }),
    init(gl) {
      this.quad = full(gl); this.a = program(gl, FULL, SCENE); this.b = program(gl, FULL, EYES); tex = {}; put(gl, 'lawn', this.data.lawn); if (own) put(gl, 'own', own); if (im === 'market') { im = mode = 'lawn'; refresh(); }
      const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 40; const i = this.data.lawn; x.drawImage(i, 0, i.naturalHeight * .5, i.naturalWidth, i.naturalHeight * .28, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data, m = [0, 0, 0]; for (let j = 0; j < d.length; j += 4) for (let q = 0; q < 3; q++) m[q] += (d[j + q] / 255) ** 2.2 / 1600; lawn = m; refresh();
    },
    size(w, h) { W = w; H = h; this.t?.free(); this.t = target(this.gl, this.c.width, this.c.height, { float: true }); place(); },
    draw(gl, dt, t) {
      if (!this.t) return; if (on && !touched && !calm) { t0 += dt; line.to = .5 + Math.sin(t0 * .9) * .085 * smooth(1.2, 3, t0); } line.step(dt); ends.to = line.x; ends.step(dt); if (calm) ends.set(line.x); dark = damp(dark, darkTo, 3.2, dt); col = col.map((v, i) => damp(v, colTo[i], 9, dt)); roll(dt); blink -= dt; if (blink < -.16) blink = rand(1.6, 5.2);
      const x = line.x * W, ex = ends.x * W, r = rad(b.z), gy = ground(b.z), px = sx(b.x, b.z), py = gy - r * .92 - b.y * IH / b.z, lift = b.y / R; eye = small ? [W * .80, OY + IH * .349] : [OX(.735), OY + IH * .325]; const ew = dark > .5 && im === 'lawn' && blink > 0 ? Math.max(1.5, IH * .0024) : 0;
      this.t.bind(); gl.disable(gl.BLEND); this.a.use({ u_im: tex[im], u_cv: cv, u_box: [W, H], u_b: [px, py, r, im === 'lawn' ? 1 : 0], u_sh: [px + r * .15, gy + r * .02, r * (1.05 + lift * .5), im === 'lawn' ? .86 / (1 + lift * 1.6) : 0], u_q: b.q, u_col: col, u_eye: [eye[0], eye[1], ew] }); this.quad.draw();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.c.width, this.c.height); this.b.use({ u_s: this.t.tex, u_box: [W, H], u_x: [ex, x, grip.offsetTop], u_n: dark, u_t: t % 10, u_soft: 2.2, u_top: H * (mode === 'market' ? .56 : .44), u_deep: mode === 'market' ? .07 : mode === 'own' ? .5 : .2, u_line: 1, u_lt: mode !== 'own' ? textEnd() : -99 }); this.quad.draw(); gl.enable(gl.BLEND);
      grip.style.transform = `translate(${x.toFixed(1)}px,0) translate(-50%,-50%)`; if (mode === 'lawn') { hand.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%)`; hand.style.width = hand.style.height = (r * 2.3).toFixed(0) + 'px'; }
      const X = lerp(ex, x, Math.exp(-(((you.offsetTop + 14 - grip.offsetTop) / (H * .24)) ** 2))); you.style.transform = `translate(${(X - 14).toFixed(1)}px,0) translate(-100%,0)`; him.style.transform = `translate(${(X + 14).toFixed(1)}px,0)`; you.style.opacity = smooth(44, 86, X); him.style.opacity = smooth(80, 124, W - X); const pc = Math.round(clamp(line.to) * 100); if (grip.getAttribute('aria-valuenow') != pc) grip.setAttribute('aria-valuenow', pc);
    },
    fail() { sec.classList.add('off'); },
  });
  const OX = u => (u - cv[0]) / cv[2] * W; function put(gl, k, i) { if (tex[k]) gl.deleteTexture(tex[k]); tex[k] = texture(gl, i, { mip: true }); asp[k] = (i.naturalWidth || i.width) / (i.naturalHeight || i.height); }

  /* ---------- a ball that rolls ---------- */
  let hist = []; const V = 9;
  function roll(dt) {
    if (mode !== 'lawn') return; if (b.held) { const [x, y] = S.at(), [gx, gz] = at(x, y), ox = b.x, oz = b.z; b.x = damp(b.x, gx, 26, dt); b.z = damp(b.z, gz, 26, dt); b.y = damp(b.y, .10, 12, dt); spin(-(-(b.z - oz)) * -1, 0, -(b.x - ox), Math.hypot(b.x - ox, b.z - oz) / R); hist.push([performance.now(), b.x, b.z]); if (hist.length > 6) hist.shift(); return; }
    b.vy -= V * dt; b.y += b.vy * dt; if (b.y < 0) { b.y = 0; if (b.vy < -.9) { sound('tock'); b.vy *= -.52; } else b.vy = 0; } const v = Math.hypot(b.vx, b.vz), drag = b.y > .01 ? .15 : 1.15 + .9 / Math.max(v, .25), k = Math.max(0, 1 - drag * dt); b.vx *= k; b.vz *= k; if (v < .02) b.vx = b.vz = 0;
    b.x += b.vx * dt; b.z += b.vz * dt; if (b.z < near) { b.z = near; b.vz = Math.abs(b.vz) * .5; } if (b.z > 12) { b.z = 12; b.vz = -Math.abs(b.vz) * .45; } const lim = (W / 2 - rad(b.z)) * b.z / IH; if (Math.abs(b.x) > lim) { b.x = Math.sign(b.x) * lim; b.vx *= -.55; }
    if (wall) { const px = sx(b.x, b.z), r = rad(b.z); if (px - r < wall[0] && ground(b.z) > wall[1]) { if (b.vx < 0) b.vx *= -.55; b.x += dt * 1.6; } }
    if (v) spin(-b.vz, 0, -b.vx, v * dt / R);
  }
  hand.addEventListener('pointerdown', e => { e.preventDefault(); hand.setPointerCapture(e.pointerId); b.held = true; hist = []; first(); buzz(8); });
  const drop = () => { if (!b.held) return; b.held = false; const a = hist[0], z = hist.at(-1); if (a && z && z[0] - a[0] > 8 && performance.now() - z[0] < 90) { const s = (z[0] - a[0]) / 1000; b.vx = clamp((z[1] - a[1]) / s, -5, 5); b.vz = clamp((z[2] - a[2]) / s, -7, 9); } const v = Math.hypot(b.vx, b.vz); b.vy = Math.min(2.1, v * .3); if (v > 1) sound('whoosh'); }; hand.addEventListener('pointerup', drop); hand.addEventListener('pointercancel', drop);
  hand.addEventListener('keydown', e => { const k = { ArrowLeft: [-2.4, 0], ArrowRight: [2.4, 0], ArrowUp: [0, 3], ArrowDown: [0, -3], Enter: [rand(-3, 3), rand(1, 4)], ' ': [rand(-3, 3), rand(1, 4)] }[e.key]; if (!k) return; e.preventDefault(); first(); [b.vx, b.vz] = k; b.vy = 1.4; });

  /* ---------- the line ---------- */
  const first = () => { if (touched) return; touched = true; if (!on) { on = true; line.to = .5; } }; let pull = null; const box = $('#see-s');
  const to = x => { line.to = clamp((x - box.getBoundingClientRect().left) / W, .03, .97); };
  grip.addEventListener('pointerdown', e => { e.preventDefault(); grip.setPointerCapture(e.pointerId); grip.focus({ preventScroll: true }); pull = { grip: true }; first(); buzz(6); }); grip.addEventListener('pointermove', e => { if (pull?.grip) to(e.clientX); }); const free = () => { if (pull?.grip) sound('string', line.x); pull = null; }; grip.addEventListener('pointerup', free); grip.addEventListener('pointercancel', free);
  grip.addEventListener('keydown', e => { const s = { ArrowLeft: -.04, ArrowDown: -.04, ArrowRight: .04, ArrowUp: .04, Home: -1, End: 1 }[e.key]; if (!s) return; e.preventDefault(); first(); line.to = clamp(line.to + s, .03, .97); });
  // anywhere else: a tap rolls the ball there, a sideways swipe moves the line
  box.addEventListener('pointerdown', e => { if (e.target !== S.c && e.target !== box) return; pull = { x: e.clientX, y: e.clientY, l: line.to, t: performance.now() }; });
  box.addEventListener('pointermove', e => { if (!pull || pull.grip) return; const dx = e.clientX - pull.x; if (!pull.on && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - pull.y)) pull.on = true; if (pull.on) { first(); line.to = clamp(pull.l + dx / W, .03, .97); } });
  box.addEventListener('pointerup', e => { const p = pull; if (!p || p.grip) return; pull = null; if (p.on || performance.now() - p.t > 500 || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) return; const [x, y] = S.at(e.clientX, e.clientY);
    if (dark > .5 && eye && im === 'lawn' && Math.hypot(x - eye[0] - 14, y - eye[1]) < 54) { blink = -.1; sound('boof'); tell('eyes'); return; } if (mode !== 'lawn' || y < OY + IH * (YH + .07)) return; first(); const [gx, gz] = at(x, y); b.vx = clamp((gx - b.x) * 1.9, -5, 5); b.vz = clamp((gz - b.z) * 1.9, -7, 9); b.vy = .9; sound('whoosh'); }); box.addEventListener('pointercancel', () => { if (pull && !pull.grip) pull = null; });

  /* ---------- the card ---------- */
  $('#see-w').addEventListener('change', e => { name = e.target.value; colTo = lin(BALL[name]); sound('tick'); b.vy = Math.max(b.vy, 1.25); b.vx += rand(-.3, .3); first(); shown = ''; refresh(); });
  $('#see-k').addEventListener('click', () => { darkTo = darkTo ? 0 : 1; sound('click'); refresh(); });
  $('#see-m').addEventListener('click', async e => { const m = e.target.closest('button')?.dataset.m; if (!m) return; if (m === 'own') { file.click(); return; } if (m === mode) return; sound('tick'); if (m === 'market' && !tex.market && S.gl) { const i = await image('./img/see/market.webp'); if (!S.gl) return; put(S.gl, 'market', i); } mode = im = m; if (line.to > .9 || line.to < .1) line.to = .5; refresh(); });
  file.addEventListener('change', async () => {
    const f = file.files[0]; file.value = ''; if (!f || !S.gl) return; const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, 1800 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(2, Math.round(i.naturalWidth * k)); c.height = Math.max(2, Math.round(i.naturalHeight * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); own = c; put(S.gl, 'own', c); mode = im = 'own'; line.to = .5; sound('shutter'); refresh(); } catch { verdict.textContent = 'He could not open that one. Try a JPG or PNG.'; shown = ''; } URL.revokeObjectURL(u);
  });
  $('#see-g').addEventListener('click', async () => {
    if (!own || !S.gl) return; const gl = S.gl, w = own.width, h = own.height, A = target(gl, w, h, { float: true }), B = target(gl, w, h); gl.disable(gl.BLEND); A.bind(); S.a.use({ u_im: tex.own, u_cv: [0, 0, 1, 1], u_box: [w, h], u_b: [-99, -99, 1, 0], u_sh: [-999, -999, 1, 0], u_q: b.q, u_col: col, u_eye: [0, 0, 0] }); S.quad.draw(); B.bind(); S.b.use({ u_s: A.tex, u_box: [w, h], u_x: [-99, -99, 0], u_n: dark, u_t: 0, u_soft: Math.max(w, h) / 420, u_top: .001, u_deep: 1, u_line: 0 }); S.quad.draw(); const px = new Uint8ClampedArray(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.enable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); A.free(); B.free();
    const c = document.createElement('canvas'), x = c.getContext('2d'), row = w * 4, o = new Uint8ClampedArray(px.length); for (let y = 0; y < h; y++) o.set(px.subarray((h - 1 - y) * row, (h - y) * row), y * row); for (let i = 3; i < o.length; i += 4) o[i] = 255; c.width = w; c.height = h; x.putImageData(new ImageData(o, w, h), 0, 0); await keep(c, 'what-my-dog-sees.png', 'Your photo in the colours a dog sees', $('#see-g'));
  });
  bus.on('section', s => { if (s?.id !== 'vision' && darkTo && mode === 'lawn' && shown === 'eyes') { shown = ''; } });
  seen(sec, () => { on = true; line.to = .5; if (calm) line.set(.5); sound('whoosh'); }, { at: .35 }); refresh();
  return S;
}
