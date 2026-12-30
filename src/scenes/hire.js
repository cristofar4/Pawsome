// We're hiring. Fill in the form, fold it, throw it. Noodle does the rest.
import { $, $$, Spring, Stage, calm, clamp, clock, damp, ease, lerp, onSize, pick, pointer, rand, scrollToY, seen, smooth, touch, tween, view, wait } from '../lib/core.js';
import { Dog } from '../lib/dog.js';
import { geometry, place, program, texture } from '../lib/gl.js';
import { bars, foil, lid, poster, strap } from '../lib/office.js';
import { Plane } from '../lib/plane.js';
import { snap } from '../lib/snap.js';
import { keep } from '../lib/keep.js';
import { bus, buzz, sound } from '../lib/play.js';
import { skills, weak } from '../data/jobs.js';
const { PI, sin, cos, atan2, hypot, abs, min, max, sqrt } = Math, SIM = 1 / 120, ROPE = 13;

const LID = [`layout(location=0) in vec2 a; uniform vec4 u_b; uniform vec2 u_t; uniform vec2 u_r; out vec2 v; void main(){ v=vec2(a.x,1.-a.y); float Y=a.y*u_b.w,z=Y*sin(u_t.x),W=1.-z/u_t.y; vec2 s=u_b.xy+vec2((a.x-.5)*u_b.z,-Y*cos(u_t.x))/W; gl_Position=vec4(s.x/u_r.x*2.-1.,1.-s.y/u_r.y*2.,0.,1.)*W; }`, `in vec2 v; out vec4 o; uniform sampler2D u_tex; uniform float u_l; void main(){ vec4 c=texture(u_tex,v); o=vec4(c.rgb*u_l,c.a); }`];
const BLOB = [`layout(location=0) in vec2 a; uniform vec4 u_b; uniform vec2 u_r; out vec2 v; void main(){ v=a*2.-1.; vec2 s=u_b.xy+v*u_b.zw; gl_Position=vec4(s.x/u_r.x*2.-1.,1.-s.y/u_r.y*2.,0.,1.); }`, `in vec2 v; out vec4 o; uniform vec4 u_c; void main(){ float d=length(v),a=pow(max(0.,1.-d),1.7); o=vec4(u_c.rgb,1.)*u_c.a*a; }`];
const LINE = [`layout(location=0) in vec2 p; layout(location=1) in vec2 n; layout(location=2) in vec2 s; uniform vec2 u_r; uniform float u_w; out vec2 v; void main(){ vec2 q=p+n*s.y*u_w; v=vec2(s.x,s.y); gl_Position=vec4(q.x/u_r.x*2.-1.,1.-q.y/u_r.y*2.,0.,1.); }`,
  `in vec2 v; out vec4 o; uniform vec4 u_d; uniform float u_w,u_h; uniform vec4 u_c; void main(){ float T=u_d.x+u_d.y,q=abs(mod(v.x,T)-T*.5),d=length(vec2(max(q-(u_d.x*.5-u_h),0.),v.y*u_w))-u_h; o=vec4(u_c.rgb,1.)*u_c.a*(1.-smoothstep(-.7,.7,d))*step(v.x,u_d.z)*smoothstep(u_d.w,u_d.w+120.,v.x); }`,
  `in vec2 v; out vec4 o; uniform sampler2D u_tex; uniform float u_k,u_a; void main(){ vec4 c=texture(u_tex,vec2(v.x*u_k,v.y*.5+.5)); float e=1.-smoothstep(.93,1.,abs(v.y)); o=vec4(c.rgb*(.82+.3*sin(v.x*.021+1.)+.12*(1.-abs(v.y))),1.)*e*u_a; }`];

/** a ribbon along points [x,y]; the numbers the line shaders want */
function ribbon(pts, close = 0) {
  const n = pts.length, d = new Float32Array(max(0, n - 1) * 36); let s = 0, o = 0; const N = pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = hypot(x, y) || 1; return [-y / l, x / l]; });
  for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], s1 = s + hypot(b[0] - a[0], b[1] - a[1]); for (const [p, m, q, e] of [[a, N[i], s, -1], [a, N[i], s, 1], [b, N[i + 1], s1, -1], [a, N[i], s, 1], [b, N[i + 1], s1, 1], [b, N[i + 1], s1, -1]]) { d[o++] = p[0]; d[o++] = p[1]; d[o++] = m[0]; d[o++] = m[1]; d[o++] = q; d[o++] = e; } s = s1; } return d;
}
/** where a thrown plane goes: straight, a turn, a loop, another, and then always to c */
function course(p, a, box, c, r, sp) {
  const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0, out = []; let [x, y] = p, o = 0, s = 0; const top = sp / r;
  const step = to => { o += (to - o) * min(1, 10 * SIM); a += o * SIM; const v = sp * (1 + .26 * sin(a)); x += cos(a) * v * SIM; y += sin(a) * v * SIM; s += v * SIM; out.push([x, y, a, o, s]); };
  const seek = (tx, ty, near, lim = 2.4) => { for (let t = 0; t < lim && hypot(tx - x, ty - y) > near; t += SIM) { let d = atan2(ty - y, tx - x) - a; d = atan2(sin(d), cos(d)); step(clamp(d * 5.5, -top, top)); } };
  // round once, and out again facing the way we want to go
  const round = (dir, to) => { let d = (dir * (to - a)) % (PI * 2); if (d < 0) d += PI * 2; d += PI * 2 - (d > PI * 1.5 ? PI * 2 : 0); const a0 = a; for (let t = 0; t < 6 && dir * (a - a0) < d - o * dir * .1; t += SIM) step(dir * top); };
  for (let t = 0; t < .26; t += SIM) step(0);
  const tall = h > w; if (cos(a) > -.2) { seek(x0 + w * .82, y0 + h * (tall ? .06 : .16), r * 1.3, 1.5); seek(x0 + w * .52, y0 + h * (tall ? .03 : .10), r * 1.2, 1.4); }
  seek(x0 + w * (tall ? .30 : .27), y0 + h * (tall ? .26 : .20), r * 1.25); round(-1, tall ? .75 : .12);
  const d = hypot(c[0] - x, c[1] - y), L = d * 1.35, u = [cos(a) * L, sin(a) * L], q = [cos(-.05) * L * .8, sin(-.05) * L * .8], n = Math.round(d * 1.16 / sp / SIM), from = [x, y]; let pa = a, px = x, py = y;
  for (let i = 1; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B = t3 - 2 * t2 + t, C = 3 * t2 - 2 * t3, D = t3 - t2, X = A * from[0] + B * u[0] + C * c[0] + D * q[0], Y = A * from[1] + B * u[1] + C * c[1] + D * q[1]; let da = atan2(Y - py, X - px) - pa; da = atan2(sin(da), cos(da)); pa += da; o += (da / SIM - o) * .16; s += hypot(X - px, Y - py); px = X; py = Y; out.push([X, Y, pa, o, s]); }
  return out;
}

export function hire() {
  const box = $('#jobs'), form = $('#h-form'), sun = $('#sun'), big = $$('#h-big i'), sayB = $('#h-say'), grab = $('#h-grab'), badge = $('#badge'), bd = $('#bd'), name = $('#f-name'), pad = $('#f-sign'), P = new Plane(), hank = new Dog('hank'), nood = new Dog('leap');
  $$('#h-yes i').forEach((e, i) => e.style.setProperty('--i', i)); foil($('#bd-foil')); document.fonts?.ready.then(() => foil($('#bd-foil')));
  let st = 'form', G = null, gl = null, tex = null, back = [.949, .647, .255], seenOnce = false, tries = 0, photo = null, pick2 = null;
  const L = { d: 0, cx: 0, cy: 0, W: 0, H: 0, home: [0, 0], s0: 0, s1: 0, hank: [0, 0, 0], lap: [0, 0, 0, 0], letters: [] };

  /* ---------- where things are ---------- */
  const measure = () => {
    L.W = box.clientWidth; L.H = box.clientHeight; L.d = sun.offsetWidth; L.cx = sun.offsetLeft + L.d / 2; L.cy = sun.offsetTop + L.d / 2; L.home = [form.offsetLeft + form.offsetWidth / 2, form.offsetTop + form.offsetHeight / 2 - (L.W > 900 ? form.offsetHeight / 2 : 0)]; L.s0 = form.offsetWidth / 2; L.s1 = L.W > 900 ? clamp(L.W * .070, 78, 112) : 80;
    const h = L.d * 1.16, a = hank.asp; L.lap = [L.cx - L.d * .02, L.cy + L.d * .53, L.d * .80, L.d * .512]; L.hank = [L.cx - h * a * .565, L.lap[1] - h - L.d * .03, h]; const r = box.getBoundingClientRect(); L.letters = big.map(e => { const b = e.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height * .45, b.width]; }); if (st === 'hired') hiredWord();
  };
  // the giant word ends above the text under it: on a low window its letters get wider instead of taller
  const hiredWord = () => { const y = $('#h-yes'), t = $('.h-txt'); if (L.W <= 900) { y.style.fontSize = y.style.fontStretch = ''; return; } const n = (L.W - t.offsetLeft * 2) * .452, fs = min(n, max(120, (t.offsetTop + t.offsetHeight - $('#h-b').offsetHeight - 120) / .784)); y.style.fontSize = fs + 'px'; y.style.fontStretch = clamp(75 + (n / fs - 1) / .0246, 75, 100) + '%'; };
  onSize(() => requestAnimationFrame(measure)); document.fonts?.ready.then(measure);

  /* ---------- Hank talks and types ---------- */
  let hush = 0, typing = 0, tap = 0, down = 0, wide = 0, ears = 0, flee = 0, hop = new Spring(0, 200, 13), lidA = new Spring(.24, 260, 11), jawT = 0, stern = 0;
  const say = (t, s = 3.1) => { if (!t) { sayB.classList.remove('show'); return; } sayB.innerHTML = t; sayB.classList.add('show'); hush = s; jawT = min(.9, t.length * .035); };
  const types = s => { typing = max(typing, s); };
  const first = seen(box, () => { if (st === 'form' && !seenOnce) { seenOnce = true; say('So. Tell me about yourself.'); } }, { at: .45 });

  /* ---------- the form ---------- */
  const val = n => form.elements[n]?.value || '', nm = () => name.value.trim().replace(/\s+/g, ' ').slice(0, 14);
  form.addEventListener('change', e => { const { name: n, value: v } = e.target; if (n === 'skill') { sound('pop'); say(skills[v][2]); types(1.1); } if (n === 'weak') { sound('pop'); say(weak[v][1]); types(1.1); if (v === 'squirrel') { wide = 1.6; hop.v += 5; } if (v === 'vacuum' || v === 'bath') flee = 1.6; } if (n === 'name' && nm()) { const w = nm(); say(pick([`${esc(w)}. Strong name.`, `${esc(w)}. Is that short for something?`, `${esc(w)}. I will remember that until lunch.`])); types(1.4); } });
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); name.addEventListener('input', () => types(.35));
  // a photo, if they want one. it never leaves the page
  const setPhoto = f => { if (!f || !/^image\//.test(f.type)) return; const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { if (photo) URL.revokeObjectURL(photo); photo = u; $('#f-img').src = $('#bd-img').src = u; $('#f-img').hidden = false; $('#f-pt').hidden = true; sound('click'); say('That is a good-looking dog.'); }; i.onerror = () => { URL.revokeObjectURL(u); say('That is not a photo of a dog.'); }; i.src = u; };
  $('#f-file').addEventListener('change', e => setPhoto(e.target.files[0])); $('#h-file2').addEventListener('change', e => { setPhoto(e.target.files[0]); e.target.value = ''; });
  // the signature
  const g = pad.getContext('2d'); let ink = 0, pen = null; const wipe = () => { const k = min(2, devicePixelRatio || 1); pad.width = pad.offsetWidth * k; pad.height = pad.offsetHeight * k; g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#0a0b0d'; ink = 0; $('#f-wipe').hidden = true; }; onSize(() => { if (!ink) wipe(); });
  pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); const [x, y] = [e.offsetX, e.offsetY]; pen = { x, y, mx: x, my: y, w: 2.6 }; g.beginPath(); g.fillStyle = '#0a0b0d'; g.arc(x, y, 1.5, 0, 7); g.fill(); if (!ink) say('Take your time.'); ink++; $('#f-wipe').hidden = false; });
  pad.addEventListener('pointermove', e => { if (!pen) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const r = pad.getBoundingClientRect(), x = q.clientX - r.left, y = q.clientY - r.top, d = hypot(x - pen.x, y - pen.y); if (d < 1) continue; const mx = (x + pen.x) / 2, my = (y + pen.y) / 2; pen.w = lerp(pen.w, clamp(3.7 - d * .13, 1.3, 3.5), .3); g.lineWidth = pen.w; g.beginPath(); g.moveTo(pen.mx, pen.my); g.quadraticCurveTo(pen.x, pen.y, mx, my); g.stroke(); Object.assign(pen, { x, y, mx, my }); ink += d; } });
  for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, () => { if (!pen) return; pen = null; if (ink > 60) say(pick(['Beautiful. What does it say?', 'I have seen worse. From a cat.', 'That is my signature now.'])); });
  $('#f-wipe').addEventListener('click', () => { wipe(); say('Second thoughts. Smart.'); });

  /* ---------- the plane ---------- */
  const A = { x: 0, y: 0, vx: 0, vy: 0, s: 1, head: -.04, roll: 0, pitch: 0, lift: 0, on: false, a: 1 }; let path = null, ft = 0, slow = 1, trail = 0, tailS = 0, dashGeo = null, caught = false, leap = null, hist = [];
  const press = calm ? 0 : 1;
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (st !== 'form') return; name.blur();
    if (!nm() && !tries++) { const n = $('.f-n'); n.classList.remove('nudge'); void n.offsetWidth; n.classList.add('nudge'); say('A name would help. Any name.'); name.focus(); return; }
    if (!nm()) name.value = 'Good Dog'; if (!val('skill')) { form.elements.skill.value = 'nap'; } if (!val('weak')) form.elements.weak.value = 'cheese';
    tries = 0; const r = box.getBoundingClientRect(); if (r.top > 30 || r.top < -20) scrollToY(scrollY + r.top);
    if (!press || !G?.ready) { st = 'read'; box.classList.add('busy'); form.classList.add('gone'); await wait(calm ? 100 : 500); return hired(); }
    st = 'fold';
    form.classList.add('flat'); const pic = await snap(form, min(3, max(2, devicePixelRatio || 1)), '#fff'); form.classList.remove('flat');
    if (tex) gl.deleteTexture(tex); tex = texture(gl, pic); const hh = form.offsetHeight / form.offsetWidth; if (abs(P.h - hh) > .002) { const q = new Plane(hh); Object.assign(P, { h: q.h, F: q.F, f: q.f, n: q.n, d: q.d }); } P.fold(0); measure();
    const rot = parseFloat(getComputedStyle(form).rotate) * PI / 180 || 0, small = L.W <= 900, vy = view.h * .5 - (r.top > 30 || r.top < -20 ? 0 : r.top); Object.assign(A, { x: L.home[0], y: L.home[1], s: L.s0, head: rot, roll: 0, pitch: 0, lift: .06, a: 1, on: true }); box.classList.add('busy'); say(''); requestAnimationFrame(() => requestAnimationFrame(() => form.classList.add('gone')));
    const x1 = small ? L.W * .46 : L.home[0], y1 = small ? clamp(vy + 20, 380, L.H - 330) : clamp(vy, 320, L.H - 300), y0 = A.y, x0 = A.x; await tween(.42, k => { A.s = L.s0 * (1 + .05 * k); A.lift = .06 + .5 * k; A.head = rot * (1 - k); A.y = lerp(y0, y1, k * .35); A.pitch = -.22 * k; }, ease.io);
    say('Careful. That is a legal document.', 2.6); const cue = [.02, .13, .37, .48, .70, .82]; let n = 0; const y2 = A.y;
    await tween(2.5, (k, t) => { while (n < 6 && k > cue[n]) { sound('paper'); n++; buzz(6); } P.fold(k); const z = smooth(.3, 1, k); A.s = lerp(L.s0 * 1.05, L.s1, z); A.pitch = -.22 - .42 * sin(PI * smooth(0, 1, k)) - .1 * z; A.roll = .5 * sin(PI * smooth(.52, 1, k)) + .42 * z; A.head = .62 * smooth(.62, 1, k) - .10 * sin(PI * smooth(0, .6, k)); A.x = lerp(x0, x1, z); A.y = lerp(y2, y1, smooth(0, .8, k)); }, t => t < .5 ? 2 * t * t * .9 + .1 * t : 1 - (2 * (1 - t) * (1 - t) * .9 + .1 * (1 - t)));
    L.wait = [A.x, A.y]; st = 'ready'; grab.hidden = false; grab.style.left = A.x + 'px'; grab.style.top = A.y + 'px'; grab.focus({ preventScroll: true }); idle = 0; say('I do not have all day.', 4);
  });
  let idle = 0, held = null; const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  grab.addEventListener('pointerdown', e => { if (st !== 'ready') return; grab.setPointerCapture(e.pointerId); const [x, y] = at(e); held = { x, y, x0: x, y0: y, t: clock.t }; hist = [[x, y, e.timeStamp]]; grab.classList.add('held'); sound('paper'); });
  grab.addEventListener('pointermove', e => { if (!held) return; const [x, y] = at(e); held.x = x; held.y = y; hist.push([x, y, e.timeStamp]); while (hist.length > 2 && hist.at(-1)[2] - hist[0][2] > 90) hist.shift(); });
  const let_go = e => { if (!held) return; const a = hist[0], b = hist.at(-1), dt = max(8, b[2] - a[2]) / 1000, vx = (b[0] - a[0]) / dt, vy = (b[1] - a[1]) / dt, v = hypot(vx, vy), far = hypot(held.x - held.x0, held.y - held.y0); held = null; grab.classList.remove('held'); if (far < 8) return launch(-.7); if (v < 190 || e.timeStamp - b[2] > 160) { say(pick(['Harder. Like you mean it.', 'That was a drop. I said throw.'])); return; } launch(atan2(vy, vx)); };
  grab.addEventListener('pointerup', let_go); grab.addEventListener('pointercancel', () => { held = null; grab.classList.remove('held'); }); grab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); launch(-.7); } });
  function launch(a) {
    if (st !== 'ready') return; st = 'fly'; grab.hidden = true; say(''); sound('whoosh'); buzz(14); const r = box.getBoundingClientRect(), small = L.W <= 900, y0 = max(0, -r.top) + (small ? 150 : 165), y1 = min(L.H, view.h - r.top) - 40; if (small) a = clamp(a, -2.9, -.25);
    const c = small ? [L.W * .56, y0 + (y1 - y0) * .56] : [L.W * .47, y0 + (y1 - y0) * .46], R = clamp(L.W * .062, 44, 86), sp = clamp(L.W * .66, 380, 940); path = course([A.x, A.y], a, [small ? 44 : 90, y0, L.W - (small ? 40 : 90), y1], c, R, sp);
    dashGeo.put(ribbon(path.filter((_, i) => i % 3 === 0 || i === path.length - 1))); ft = 0; slow = 1; trail = 0; tailS = -200; caught = false; const T = path.length * SIM, gr = 2500, vy = 150, fall = sqrt(2 * (y1 - c[1] + (small ? 260 : 380)) / gr); leap = { c, T, gr, vy, vx: small ? 330 : 640, t0: T - fall - .06, s: small ? 232 : clamp(L.W * .235, 270, 360), bit: 0, mouth: [0, 0], r: 0 };
  }

  /* ---------- you're hired ---------- */
  async function read() { st = 'read'; await wait(350); if (leap) { hop.v -= 9; lidA.v += 7; ears = 1; sound('stamp'); buzz(30); } say('Noodle. We have a door.', 1.7); await wait(1750); types(1.2); down = 1; say('Hm. Hmm.', 1.2); await wait(1300); down = 0; hired(); }
  const fit = () => { const n = $('#bd-n'); n.style.fontSize = ''; const w = badge.offsetWidth - 40, s = parseFloat(getComputedStyle(n).fontSize); n.style.display = 'inline-block'; const r = n.offsetWidth; n.style.display = ''; if (r > w) n.style.fontSize = s * w / r + 'px'; badge.classList.toggle('long', r > w - 80); };
  function hired() {
    st = 'hired'; const w = nm() || 'Good Dog', sk = skills[val('skill') || 'nap'], wk = weak[val('weak') || 'cheese']; say('Hired.', 2.4); ears = 1; $('#h-n').textContent = `${w}, you\u2019re hired.`; $('#h-p').innerHTML = `Nobody has ever failed this. As ${sk[1]} you start now: wait by the front door, then lose your mind.`;
    $('#bd-n').textContent = w; $('#bd-j').textContent = sk[1]; $('#bd-w').textContent = 'Start: now'; $('#bd-warn').innerHTML = wk[2]; $('#bd-bar path').setAttribute('d', bars(w)); if (!photo) $('#bd-img').src = './img/moved.webp';
    const s = $('#bd-sign'), q = s.getContext('2d'); s.width = 292; s.height = 104; if (ink) q.drawImage(pad, 0, 0, pad.width, pad.height, 0, 0, 292, 292 * pad.height / pad.width); else { q.fillStyle = '#8c887f'; q.font = '400 25px Sans, system-ui, sans-serif'; q.fillText('(refused to sign)', 0, 76); }
    const far = max(...[[0, 0], [L.W, 0], [0, L.H], [L.W, L.H]].map(([x, y]) => hypot(x - L.cx, y - L.cy))); sun.style.transform = `scale(${(far * 2 / L.d * 1.04).toFixed(2)})`; box.classList.add('hired', 'busy'); setTimeout(() => { if (st === 'hired') box.dataset.glow = '#f2a541'; }, calm ? 0 : 420); $('#h-b').hidden = false; hiredWord(); sound('ding'); if (!calm) setTimeout(() => { sound('stamp'); buzz(18); lidA.v += 3; }, 640);
    // short phones: once the badge hangs still, bring the buttons up
    setTimeout(() => { const lack = $('#h-more').getBoundingClientRect().bottom + 18 - view.h; if (st === 'hired' && lack > 4 && lack < 260) scrollToY(scrollY + lack); }, calm ? 60 : 2100);
    setTimeout(() => { drop(); fit(); }, calm ? 0 : 620); $('#h-b').focus({ preventScroll: true }); setTimeout(() => { if (st === 'hired') say('Give it a swing. Turn it over.'); }, 4200); bus.emit('hired', { name: w, job: sk[1], weak: val('weak') });
  }
  $('#h-more').addEventListener('click', async () => { if (st !== 'hired') return; st = 'form'; pullUp(); sun.style.transform = ''; box.classList.remove('hired', 'busy'); delete box.dataset.glow; $('#h-b').hidden = true; form.reset(); wipe(); if (photo) { URL.revokeObjectURL(photo); photo = null; } $('#f-img').hidden = true; $('#f-pt').hidden = false; form.classList.remove('gone'); form.classList.add('back'); A.on = false; trail = 0; path = null; leap = null; say('Next.'); setTimeout(() => form.classList.remove('back'), 950); });
  const print = async () => { badge.classList.add('flat'); const s = snap($('#bd-f'), 3, '#fff'); const pic = await s; badge.classList.remove('flat'); return poster(pic, strapPic); };
  $('#h-save').addEventListener('click', async e => {
    const b = e.currentTarget; if (b.disabled) return; b.disabled = true; try {
      await keep(await print(), `${nm().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'dog'}-pawsome.png`, `Staff pass of ${nm() || 'Good Dog'}`, b); say('Frame it.'); sound('ding');
    } catch (x) { console.warn('pass', x); say('The printer ate it. Try again.'); badge.classList.remove('flat'); } b.disabled = false;
  });

  /* ---------- the badge: a rope, a weight, and a card that turns ---------- */
  const strapPic = strap(); document.fonts?.ready.then(() => { const n = strap(); strapPic.getContext('2d').drawImage(n, 0, 0); if (gl && G?.tx) { gl.deleteTexture(G.tx.strap); G.tx.strap = texture(gl, strapPic, { repeat: true }); } });
  const rope = []; let hang = false, up = 0, turn = new Spring(0, 60, 7.5), face = 0, hold = null; const D = { len: 0, x: 0, top: -60, bl: 0 };
  function drop() { badge.hidden = false; measure(); const small = L.W <= 900; D.x = small ? L.W * .40 : L.home[0]; const y = small ? 160 : clamp(L.H * .5 - 232, 150, 260); D.len = (y - D.top) / (ROPE - 1); D.bl = badge.offsetHeight * .8; rope.length = 0; for (let i = 0; i < ROPE; i++) rope.push({ x: D.x + i * 4, y: D.top - i * 14, px: D.x + i * 4, py: D.top - i * 14 }); rope.push({ x: D.x + 48 + D.bl * .42, y: D.top - 180 + D.bl * .9, px: D.x + 48 + D.bl * .42, py: D.top - 180 + D.bl * .9 }); if (calm) rope.forEach((p, i) => { p.x = p.px = D.x; p.y = p.py = i < ROPE ? D.top + D.len * i : y + D.bl; }); hang = true; up = 0; face = 0; turn.set(calm ? 0 : -5); turn.to = 0; }
  function pullUp() { if (!hang) return; tween(.5, k => { up = k * 900; }, ease.in).then(() => { hang = false; badge.hidden = true; }); }
  badge.addEventListener('pointerdown', e => { const [x, y] = at(e), c = rope[ROPE - 1], f = rope[ROPE]; if (!f) return; badge.setPointerCapture(e.pointerId); const ux = (f.x - c.x) / D.bl, uy = (f.y - c.y) / D.bl; hold = { x, y, x0: x, y0: y, t: performance.now(), f: clamp(((x - c.x) * ux + (y - c.y) * uy) / D.bl, 0, 1.1), n: (x - c.x) * uy - (y - c.y) * ux }; });
  badge.addEventListener('pointermove', e => { if (hold) [hold.x, hold.y] = at(e); });
  const off = e => { if (!hold) return; const h = hold; hold = null; if (e.type === 'pointerup' && hypot(h.x - h.x0, h.y - h.y0) < 9 && performance.now() - h.t < 420) flip(); }; badge.addEventListener('pointerup', off); badge.addEventListener('pointercancel', off); const flip = () => { face ^= 1; turn.to = turn.to + PI; sound('flap'); }; badge.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  function swing(dt) {
    const n = max(1, Math.round(dt / .004)), h = dt / n, c = rope[ROPE - 1], f = rope[ROPE]; for (let s = 0; s < n; s++) {
      for (let i = 1; i <= ROPE; i++) { const p = rope[i], vx = (p.x - p.px) * .9966, vy = (p.y - p.py) * .9966; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 2700 * h * h; }
      if (hold) { const ux = (f.x - c.x) / D.bl, uy = (f.y - c.y) / D.bl, gx = c.x + ux * D.bl * hold.f + uy * hold.n, gy = c.y + uy * D.bl * hold.f - ux * hold.n, dx = (hold.x - gx) * .10, dy = (hold.y - gy) * .10, w = 1 / ((1 - hold.f) ** 2 + hold.f ** 2); c.x += dx * (1 - hold.f) * w; c.y += dy * (1 - hold.f) * w; f.x += dx * hold.f * w; f.y += dy * hold.f * w; }
      rope[0].x = D.x; rope[0].y = D.top - up;
      for (let k = 0; k < 10; k++) { for (let i = 0; i < ROPE - 1; i++) { const a = rope[i], b = rope[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = hypot(dx, dy) || 1; if (l <= D.len) continue; const wa = i ? 1 : 0, wb = i === ROPE - 2 ? .12 : 1, q = (l - D.len) / l / (wa + wb); a.x += dx * q * wa; a.y += dy * q * wa; b.x -= dx * q * wb; b.y -= dy * q * wb; } const dx = f.x - c.x, dy = f.y - c.y, l = hypot(dx, dy) || 1, q = (l - D.bl) / l / 2; c.x += dx * q; c.y += dy * q; f.x -= dx * q; f.y -= dy * q; }
    }
    const a = atan2(f.x - c.x, f.y - c.y), v = (f.x - f.px) / h; turn.step(dt); const y = turn.x + clamp(v / 2600, -.5, .5) + sin(clock.t * .7) * .05; badge.style.transform = `translate(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px) rotate(${(-a).toFixed(4)}rad)`; bd.style.transform = `rotateY(${y.toFixed(4)}rad)`; box.style.setProperty('--g', clamp(.5 + sin(y) * .9 + a * .8).toFixed(3));
  }

  /* ---------- Hank does not like to be disturbed ---------- */
  let munch = 0, asks = 0; const busyLines = ['Yes?', 'Do you have an appointment?', 'I am working.', 'The form is right there.', 'I will remember this.', 'Security.']; $('#h-pet').addEventListener('click', () => { hop.v += 4; lidA.v += 3; ears = .6; buzz(10); sound(asks % 3 === 2 ? 'boof' : 'tock', 300); say(busyLines[asks++ % busyLines.length]); });

  /* ---------- the picture ---------- */
  const lets = big.map(() => ({ a: new Spring(0, 70, 5), y: new Spring(0, 90, 8), on: false }));
  const draw = (gl_, dt, t) => {
    const { W, H } = L, R = [W, H]; if (!W) return; gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (hush > 0 && (hush -= dt) <= 0) sayB.classList.remove('show');
    // Hank
    const [px, py] = G.at(), fx = L.hank[0] + L.hank[2] * hank.asp * .68, fy = L.hank[1] + L.hank[2] * .38; let lx = 0, ly = 0; typing = max(0, typing - dt); wide = max(0, wide - dt); flee = max(0, flee - dt); munch = max(0, munch - dt); ears = damp(ears, 0, 2, dt); jawT = max(0, jawT - dt);
    if (typing > 0) { tap -= dt; ly = .9; lx = -.2; if (tap < 0) { tap = rand(.07, .17); lidA.v += rand(-1.1, 1.5); hop.v += rand(-.5, .5); sound('click'); } } else if (wide > 0) { lx = sin(t * 17) * 1; } else if (A.on && (st === 'fold' || st === 'ready' || st === 'fly')) { lx = clamp((A.x - fx) / (L.d * .9), -1, 1); ly = clamp((A.y - fy) / (L.d * .9), -1, 1); } else if (down) { ly = 1; lx = -.3; } else if (clock.t - pointer.at < 4 || !touch) { lx = clamp((px - fx) / 420, -1, 1); ly = clamp((py - fy) / 420, -1, 1); } else { lx = sin(t * .37) * .8; ly = sin(t * .23) * .4; }
    const over = A.on && st === 'fly' ? smooth(L.d * .62, L.d * .2, hypot(A.x - fx, A.y - (fy - L.d * .3))) : 0; hop.to = over * 1.2 + (flee > 0 ? 1 : 0); hop.step(dt); lidA.to = .24 - (flee > 0 ? .12 : 0); lidA.step(dt); stern = damp(stern, typing > 0 || wide > 0 || flee > 0 || st === 'fly' ? 0 : .26, 5, dt); hank.lid = wide > 0 || over > .2 ? 0 : stern;
    hank.live(dt, t, { look: [lx, ly], tilt: sin(t * .5) * .02 + (munch > 0 ? sin(t * 30) * .025 : 0), jaw: munch > 0 ? (.5 + .5 * sin(t * 26)) * .018 : jawT > 0 ? (.5 + .5 * sin(t * 22)) * .012 : 0, ears: over * 1.6 + ears * sin(t * 20) * 1.2 + (flee > 0 ? 1.4 : 0) });
    const [hx, hy0, hs] = L.hank, hy = hy0 + hop.x * hs * .05, m = place(W, H, hx, hy, hs), fl = [.12, .06, .0, .30], [bx, by, bw, bh] = L.lap; G.p.blob.use({ u_r: R, u_b: [bx, by + bh * .02, bw * .78, bh * .20], u_c: [.05, .04, .03, .42] }); G.quad.draw(); if (st !== 'hired') hank.draw(place(W, H, hx + hs * .045, hy + hs * .03, hs), { flat: fl, soft: 3.4, fade: [.62, .9] }); hank.draw(m, { fade: [.86, .93] });
    G.p.blob.use({ u_r: R, u_b: [bx, by - bh * .9, bw * .52, bh * .24], u_c: [.02, .03, .02, .5] }); G.quad.draw(); G.p.lid.use({ u_r: R, u_tex: G.tx.lid, u_b: [bx, by, bw, bh], u_t: [lidA.x, L.d * 3.4], u_l: 1 + (lidA.x - .24) * .5 }); G.quad.draw();
    // the plane
    if (st === 'ready') { idle += dt; if (idle > 7) { idle = -6; say(pick(['Any day now.', 'My arms are short. I cannot help.', 'Pick it up. Swing. Let go.'])); } const [wx, wy] = L.wait, tx = held ? held.x : wx + sin(t * 1.1) * 7, ty = held ? held.y : wy + sin(t * 1.9) * 9, ox = A.x, oy = A.y; A.x = damp(A.x, tx, held ? 24 : 6, dt); A.y = damp(A.y, ty, held ? 24 : 6, dt); const vx = (A.x - ox) / dt, vy = (A.y - oy) / dt, v = hypot(vx, vy); let want = held && v > 90 ? atan2(vx, -vy) : held ? A.head : .62 + sin(t * .9) * .05, d = want - A.head; d = atan2(sin(d), cos(d)); A.head += d * (1 - Math.exp(-(held ? 11 : 5) * dt)); A.roll = damp(A.roll, .42 + sin(t * 1.3) * .10, 5, dt); A.pitch = damp(A.pitch, -.74 + sin(t * 1.7) * .05, 5, dt); A.lift = damp(A.lift, held ? .9 : .56, 6, dt); }
    if (st === 'fly' || (leap && st === 'read')) flight(dt, t);
    if (path && trail > 0 && tailS < trail) { G.p.line.use({ u_r: R, u_w: 4.4, u_h: L.W > 900 ? 2.1 : 1.7, u_c: [.04, .043, .05, 1], u_d: L.W > 900 ? [15, 12, trail, tailS] : [11, 10, trail, tailS] }); dashGeo.draw(); }
    if (A.on && tex) { P.at = [A.x, A.y, A.s]; P.lift = A.lift; P.turn(A.head, A.roll, A.pitch); if (!caught) P.draw(W, H, tex, back, A.a); }
    if (leap && ft > leap.t0) noodle(dt, t, W, H);
    // letters lean out of the way
    const act = st === 'fly' && !caught; lets.forEach((l, i) => { const [x, y, w] = L.letters[i] || [0, 0, 1]; if (act) { const d = hypot(A.x - x, (A.y - y) * .7), k = smooth(w * 1.25, w * .3, d); if (k > 0) { l.a.v += k * clamp(A.dx / 900, -1, 1) * dt * 60; l.y.v -= k * dt * 900; } } else if (!touch && st === 'form') { const d = hypot(px - x, (py - y) * .8); if (d < w * .7 && pointer.at > t - .1) l.a.v += clamp((pointer.x - (l.px ?? pointer.x)) * .05, -1.2, 1.2) * smooth(w * .7, 0, d); l.px = pointer.x; } if (abs(l.a.v) + abs(l.a.x) + abs(l.y.v) + abs(l.y.x) > .002) { l.a.step(dt); l.y.step(dt); big[i].style.transform = `translateY(${l.y.x.toFixed(1)}px) rotate(${l.a.x.toFixed(4)}rad)`; } });
    // the strap
    if (hang) { swing(dt); const c = rope[ROPE - 1], n = ROPE - 1, sw = badge.offsetWidth * .072; gl.disable(gl.DEPTH_TEST); for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= n; i += .5) { const a = rope[Math.floor(i)], b = rope[min(n, Math.floor(i) + 1)], q = i % 1, sp = s * (1 - i / n) * badge.offsetWidth * .16; pts.push([lerp(a.x, b.x, q) + sp, lerp(a.y, b.y, q) + (i === n ? 10 : 0)]); } G.sg.put(ribbon(pts)); G.p.strap.use({ u_r: R, u_w: sw, u_tex: G.tx.strap, u_k: 1 / (sw * 15), u_a: 1 }); G.sg.draw(); } }
  };
  function flight(dt, t) {
    const T = leap.T, near = smooth(.34, .02, abs(ft - T)); slow = lerp(1, .22, near); ft += dt * slow; const f = min(path.length - 1, ft / SIM), i = Math.floor(f), a = path[i], b = path[min(path.length - 1, i + 1)], q = f - i;
    if (ft < T) { const ox = A.x, oy = A.y; A.x = lerp(a[0], b[0], q); A.y = lerp(a[1], b[1], q); A.dx = (A.x - ox) / dt; const dir = a[2] + PI / 2, d = atan2(sin(dir - A.head), cos(dir - A.head)); A.head += d * (1 - Math.exp(-26 * dt)); A.roll = damp(A.roll, clamp(a[3] * .26, -1.05, 1.05) + .30, 9, dt); A.pitch = damp(A.pitch, -.55 + .35 * sin(a[2]), 6, dt); const deep = 1 + .16 * sin(ft * 1.5 + 1); A.s = damp(A.s, L.s1 * deep, 5, dt); A.lift = damp(A.lift, .85, 4, dt); trail = a[4] - A.s * .9; tailS = max(tailS, trail - (L.W > 900 ? 2100 : 1050)); }
    else { if (!caught) { caught = true; leap.bit = 1; sound('bark', 330); sound('crunch'); buzz(26); } tailS += dt * 1500; if (st === 'fly' && leap.gone) { read(); } }
  }
  function noodle(dt, t, W, H) {
    const l = leap, u = ft - l.T, vy = -l.vy + l.gr * u, M = [l.c[0] + l.vx * u, l.c[1] - l.vy * u + .5 * l.gr * u * u], va = atan2(vy, l.vx), r = clamp((va + .70) * .58, -.34, .92), J = nood.j, s = l.s, bite = smooth(-.05, .03, u); if (l.gone) return;
    J.jaw.a = -.52 * bite + .10 * (1 - bite); J.head.a = clamp(-r * .5 + .10, -.4, .3) + .16 * sin(PI * clamp((u + .05) / .3)); J.tail.a = sin(t * 13) * .35 - .2; J.ear.a = clamp(va * .5, -.5, .6); J.hind.a = lerp(-.24, .42, smooth(-.45, .3, u)); J.hock.a = lerp(0, .5, smooth(-.3, .35, u)); J.fore.a = lerp(.32, -.34, smooth(-.4, .25, u)); J.rear.a = lerp(.12, -.16, smooth(-.4, .4, u));
    const [mx, my] = nood.point(.945, .112), c = cos(r), q = sin(r), X = M[0] - (c * mx - q * my) * s, Y = M[1] - (q * mx + c * my) * s, mat = place(W, H, X, Y, s, s, r); l.mouth = M; l.r = r;
    nood.draw(place(W, H, X + 26, Y + 60, s, s, r), { flat: [.04, .04, .05, .18], soft: 4 });
    if (caught) { l.k = min(1, (l.k || 0) + dt * 5); const w = r + .55, d = atan2(sin(w - A.head), cos(w - A.head)); A.head += d * (1 - Math.exp(-10 * dt)); A.roll = damp(A.roll, .75, 8, dt); A.pitch = damp(A.pitch, -.45, 8, dt); A.s = damp(A.s, L.s1 * .86, 6, dt); A.x = M[0] + cos(r - .75) * A.s * .16; A.y = M[1] + sin(r - .75) * A.s * .16; P.at = [A.x, A.y, A.s]; P.lift = .3; P.turn(A.head, A.roll, A.pitch); P.draw(W, H, tex, back, 1); }
    nood.draw(mat); if (u > .12 && (Y > H + 40 || Y > view.h - box.getBoundingClientRect().top + 60)) { l.gone = true; A.on = false; }
  }
  G = new Stage($('#c-hire'), { depth: true, aa: true, px: 2.4e6, load: async () => { await Promise.all([hank.load(), nood.load(), document.fonts?.ready]); return { lid: lid() }; }, init(x) { gl = x; hank.init(gl); nood.init(gl); P.init(gl); this.p = { lid: program(gl, ...LID), blob: program(gl, ...BLOB), line: program(gl, LINE[0], LINE[1]), strap: program(gl, LINE[0], LINE[2]) }; this.quad = geometry(gl, [2], new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1])); dashGeo = geometry(gl, [2, 2, 2], new Float32Array(6)); this.sg = geometry(gl, [2, 2, 2], new Float32Array(6)); this.tx = { lid: texture(gl, this.data.lid), strap: texture(gl, strapPic, { repeat: true }) }; tex = null; gl.disable(gl.DEPTH_TEST); measure(); }, size: measure, draw });
  return { get st() { return st; }, set st(v) { st = v; }, A, P, G, L, say, launch, hired, print, drop, flip, rope, course, form, hank, nood, D, get leap() { return leap; }, get ft() { return ft; }, set ft(v) { ft = v; } };
}
