// Now barking: eight dogs ride a record and sing. The tune is written on the disc, so the disc is the conductor: spin it
// faster and they sing higher, hold it and they stop, turn it back and the song runs backwards. Too fast and they fly off.
import { $, Spring, Stage, calm, clamp, clock, damp, ease, el, pointer, rand, smooth, touch, view } from '../lib/core.js';
import { FULL, full, image, place, program, texture } from '../lib/gl.js';
import { Dog } from '../lib/dog.js';
import { band, bark, bend, groove, rub, volume } from '../lib/band.js';
import { audio, bus, buzz, loud, setSound, sound } from '../lib/play.js';
import { tunes } from '../data/tunes.js';

const TAU = Math.PI * 2, N = 8, RING = .70, PITCH = .640, S = Math.sin(PITCH), C = Math.cos(PITCH), D = 4.2, RATE = [.733, 1, 1.733], AHEAD = .14, mod = (a, n) => ((a % n) + n) % n;
// big dogs sing low. h: how tall on the record (the record is 2 wide), at: which seat, foot: where the weight is, up: where the words come out
const CHOIR = [
  { n: 'sSamoyed', h: .64, at: 0, say: 'BOOF', foot: .52 }, { n: 'sGolden', h: .62, at: 4, say: 'WOOF', foot: .52 }, { n: 'sToller', h: .60, at: 2, say: 'MMPH', foot: .50, dull: 900 }, { n: 'sLab', h: .54, at: 6, say: 'ROOF', foot: .50 },
  { n: 'sCorgi', h: .47, at: 5, say: 'BORK', foot: .50 }, { n: 'sJack', h: .39, at: 1, say: 'ARF', foot: .50 }, { n: 'sShih', h: .43, at: 7, say: 'YAP', foot: .47 }, { n: 'sMaltese', h: .37, at: 3, say: 'YIP', foot: .42 },
];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), css = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`, dim = h => hex(h).reduce((a, b) => a + b, 0) < 1;
/** the written tunes, unpacked: which dog sings what, and when */
const songs = tunes.map(t => {
  const read = s => { let b = 0; const r = s.split(' ').flatMap(x => { const [n, l] = x.replace('!', '').split('/'), at = b; b += +(l || 1); return n === '-' ? [] : [{ b: at, n: +n + (t.up || 0), l: +(l || 1), howl: x.endsWith('!') }]; }); return [r, b]; };
  const [m, len] = read(t.m), all = t.h ? [...m, ...read(t.h)[0].map(x => ({ ...x, soft: 1 }))] : m, P = [...new Set(all.map(x => x.n))].sort((a, b) => a - b), who = i => (P.length > N ? Math.floor(i * N / P.length) : P.length < 2 ? 0 : Math.round(i * (N - 1) / (P.length - 1)));
  all.forEach(x => (x.i = who(P.indexOf(x.n)))); if (t.say) t.say.split(' ').forEach((w, i) => (m[i].say = w.toUpperCase())); all.sort((a, b) => a.b - b.b); const own = CHOIR.map((_, i) => P[P.findIndex((_, j) => who(j) === i)]), idle = own.flatMap((n, i) => (n == null ? [i] : [])); own.forEach((n, i) => (own[i] ??= (own[i - 1] ?? 60) + 1));
  return { ...t, notes: all, len, own, idle, chords: t.c.split(' ').map(x => { const [b, r] = x.split(':'); return { b: +b, r: parseInt(r) + (t.up || 0), m: r.endsWith('m') }; }) };
});
const chordAt = (s, b) => { let k = s.chords.at(-1); for (const c of s.chords) if (c.b <= b + .01) k = c; return k; };

const DISC = `in vec2 v; out vec4 o; const float TH=.040;
uniform vec2 u_box; uniform vec4 u_cam; uniform vec2 u_sc; uniform float u_ox; uniform float u_turn; uniform vec3 u_lo; uniform sampler2D u_label; uniform vec4 u_dog[8]; uniform vec4 u_wave[8]; uniform float u_beat;
float h(float n){ return fract(sin(n*91.345)*47453.5453); } float vn(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
vec3 ray(vec2 p){ vec2 q=(p-u_cam.xy)/u_cam.z; return vec3(q.x,-q.y*u_sc.y-u_sc.x,q.y*u_sc.x-u_sc.y); }
vec2 hit(vec3 d,float y){ float t=(y-u_cam.w*u_sc.x)/d.y; return vec2(d.x*t-u_ox,u_cam.w*u_sc.y+d.z*t); }
void main(){
  vec2 p=vec2(v.x,1.-v.y)*u_box; vec3 d=ray(p); vec2 F=hit(d,-.17)-vec2(.05,.09); vec4 c=vec4(0.,0.,0.,.86*(1.-smoothstep(.62,1.32,length(F)))); // its shadow on the floor
  vec2 P=hit(d,0.); float r=length(P),aa=fwidth(r)*1.1,ca=cos(u_turn),sa=sin(u_turn); vec4 tag=texture(u_label,.5+.5/.345*vec2(P.x*ca+P.y*sa,P.y*ca-P.x*sa));
  float lo=min(min(length(hit(d,-TH*.34)),length(hit(d,-TH*.67))),length(hit(d,-TH))),side=1.-smoothstep(1.-aa,1.+aa,lo),top=1.-smoothstep(1.-aa,1.+aa,r);
  if(side>.001||top>.001){
    vec2 ra=P/max(r,1e-4); vec3 V=normalize(-d),T=vec3(-ra.y,0.,ra.x),key=vec3(1.,.90,.77),sky=vec3(.66,.78,1.),amb=vec3(1.,.62,.20);
    float g=vn(r*150.)*.6+vn(r*61.)*.4,gap=0.; for(int i=0;i<5;i++){ float R=.455+.118*float(i)+.02*h(float(i)+3.); gap=max(gap,1.-smoothstep(.0045,.0095+aa,abs(r-R))); } float play=smoothstep(.412,.420,r)*(1.-smoothstep(.962,.970,r)); gap=max(gap,1.-play);
    float wv=0.,wl=0.; for(int i=0;i<8;i++){ if(u_wave[i].w<=0.) continue; float e=length(P-u_wave[i].xy)-u_wave[i].z*1.5,q=u_wave[i].w*exp(-e*e/.0034); wv+=q*e*24.; wl+=q; }
    // black vinyl: the grooves catch two lamps in long wedges, and every note runs through them as warm light
    vec3 L1=normalize(vec3(-.62,1.05,-.80)),L2=normalize(vec3(.95,.80,.55)); float a1=dot(normalize(V+L1),T)+wv*.05,a2=dot(normalize(V+L2),T)+wv*.05,gr=(.26+1.05*g)*mix(1.,.30,gap)*smoothstep(.34,.56,r);
    vec3 b=vec3(.019,.020,.024)+.012*g*play; b+=key*(exp(-a1*a1*24.)*.20+exp(-a1*a1*360.)*.40)*gr; b+=sky*(exp(-a2*a2*60.)*.17+exp(-a2*a2*700.)*.16)*gr; b+=amb*wl*(.16+.62*g)*play*.75; b+=key*.05*pow(1.-V.y,2.); b+=key*.34*smoothstep(.978,.994,r)*(.35+.65*exp(-a1*a1*9.));
    vec3 lb=tag.rgb*(.80+.26*exp(-a1*a1*7.)); b=mix(b,lb,1.-smoothstep(.345-aa,.345+aa,r)); b*=1.-.34*exp(-pow((r-.350)/.010,2.)); b=mix(b,vec3(.02),1.-smoothstep(.020-aa,.020+aa,r)); b+=vec3(.75)*(1.-smoothstep(.006,.013,length(P-vec2(-.005,-.007))));
    float dk=0.; for(int i=0;i<8;i++){ vec4 q=u_dog[i]; if(q.w<=0.) continue; vec2 e=(P-q.xy-vec2(.035,.020))/vec2(q.z,q.z*.46); dk+=q.w*exp(-dot(e,e)*1.25); } b*=1.-.80*min(dk,1.);
    vec3 rim=vec3(.05,.052,.058)+key*.20*exp(-pow((ra.x+.35)*1.6,2.))*max(0.,F.y)+key*.05; vec4 k=vec4(rim*side,side); k=mix(k,vec4(b,1.),top); c=k+c*(1.-k.a);
  }
  o=c;
}`;

/** the paper in the middle: a face around the hole, so the hole is the nose */
async function label(c, s) {
  const x = c.getContext('2d'), R = 320, face = await image(`./img/sing/label-${s.face}.webp`).catch(() => 0), ink = dim(s.tag) ? '#f3f1ec' : '#0a0b0d';
  const arc = (t, r, low, size) => { x.font = `800 condensed ${size}px Sans, sans-serif`; const air = size * .035, k = [...t].map(l => x.measureText(l).width + air), d = low ? -1 : 1; let a = -d * k.reduce((a, b) => a + b, 0) / r / 2; [...t].forEach((l, i) => { a += d * k[i] / r / 2; x.save(); x.translate(R, R); x.rotate(a); x.fillText(l, 0, low ? r + size * .70 : -r); x.restore(); a += d * k[i] / r / 2; }); };
  const name = s.name.join(' '), big = Math.min(66, 900 / (name.length * .52)); x.clearRect(0, 0, 640, 640); x.fillStyle = s.tag; x.beginPath(); x.arc(R, R, R, 0, 7); x.fill(); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; arc(name, 244 - (big - 50) * .3, false, big); arc('PAWSOME RECORDS', 246, true, 34);
  x.save(); x.beginPath(); x.arc(R, R, 212, 0, 7); x.fillStyle = s.disc; x.fill(); x.clip(); if (face) x.drawImage(face, R - 216, R - 216, 432, 432); x.restore(); return c;
}

export function record() {
  const sec = $('#record'); if (!sec) return; const says = $('#re-says'), wordBox = $('#re-word'), by = $('#re-by'), note = $('#re-note'), head = $('#re-top'), bar = $('#re-bar'), hint = $('#re-hint'), playB = $('#re-play'), speedB = $('#re-speed'), crate = $('#re-crate'), L = {};
  let song = songs[0], si = 0, on = !calm, speed = 1, turn = 0, zero = 0, w = 0, was = 0, sched = 0, push = 1, letters = [], swap = null, grab = null, kick = 1, empty = 0, live = false, tapped = false, lit = false, vol = -1, key = 0; const queue = [];
  const now = { lo: hex(song.lo) }, want = {}, paint = s => { want.lo = hex(s.lo); }; paint(song); let still = 0;
  const dogs = CHOIR.map((c, i) => { const b = el('b', '', c.say); says.append(b); return { ...c, i, d: new Dog(c.n), seat: c.at / N * TAU, st: 'on', y: 0, vy: 0, grip: 1, sq: new Spring(0, 420, 15), b: 0, tip: new Spring(0, 160, 9), age: 9, amp: 0, el: b, wt: 9, x: 0, z: 0, X: 0, Y: 0, K: 1, rot: 0, look: [0, 0] }; });

  /* ---------- where everything stands ---------- */
  function layout(W, H) {
    const small = W <= 820 || W < H, a = small ? Math.min(W * .545, H * .282) : Math.min(H * .455, W * .285), cy = small ? H * .582 : H * .585, cx = small ? W / 2 : W * .700; Object.assign(L, { W, H, small, a, cx, cy, F: a * D }); const top = cy - a * .90, x0 = parseFloat(getComputedStyle($('#re-crate')).left);
    L.wx = x0; L.ww = small ? W - x0 * 2 : Math.min(W * .40, cx - a - x0 - 22); L.rh = small ? clamp((top - 145) / 2, 40, 128) : clamp(H * .155, 70, 170); L.wy = 146; L.y1 = L.y0 = 0;
    // on a computer the name stands between the text above it and the buttons below it. If that gets tight, the note goes first, then the letters get smaller
    if (!small) { const free = () => { L.y0 = head.offsetTop + head.offsetHeight + clamp(H * .026, 14, 30); L.y1 = bar.offsetTop - clamp(H * .032, 18, 34); return L.y1 - L.y0; }; note.hidden = false; if (free() < L.rh * 2.1) { note.hidden = true; free(); } } title();
    hint.style.left = cx + 'px'; hint.style.top = Math.min(proj(0, 0, .93)[1], small ? H - 210 : H) + 'px'; hint.style.transform = 'translate(-50%,-50%)';
  }
  /** the name of the song, as big as the space allows: letters rise out of their own baseline */
  function title(drop) {
    wordBox.innerHTML = ''; key = 0; const rows = (empty ? ['EVERYONE', 'FELL OFF.'] : song.name).map(t => { const d = el('div', '', [...t].map(c => `<i>${c === ' ' ? '&nbsp;' : c}</i>`).join('')); wordBox.append(d); return d; }); wordBox.style.fontSize = '100px'; const wide = Math.max(...rows.map(d => d.offsetWidth)); L.fs = Math.min(L.ww / wide * 100, L.rh / .72, L.small ? 1e3 : (L.y1 - L.y0) / rows.length / .88); wordBox.style.fontSize = L.fs + 'px'; wordBox.style.top = (L.small ? L.wy : L.y1 - wordBox.offsetHeight) + 'px'; wordBox.style.left = L.wx - L.fs * .02 + 'px'; L.name = [L.wx + wide * L.fs / 100, wordBox.offsetTop, wordBox.offsetTop + wordBox.offsetHeight];
    letters = rows.flatMap((d, r) => [...d.children].map((e, i) => { const y = new Spring(0, drop ? 120 : 210, drop ? 19 : 11); if (drop) { y.set(L.fs * (1 + i * .16 + r * .22)); y.to = 0; e.style.translate = `0 ${y.x}px`; } return { e, y, up: !!drop }; }));
  }
  document.fonts?.load('800 100px Sans').then(() => L.W && title());
  const proj = (x, y, z) => { const q = D - S * y - C * z; return [L.cx + L.F * x / q, L.cy - L.F * (C * y - S * z) / q, L.F / q]; };
  const under = (px, py) => { const qx = (px - L.cx) / L.F, qy = (py - L.cy) / L.F, t = (-D * S) / (-qy * C - S); return [qx * t, D * C + (qy * S - C) * t]; };

  /* ---------- singing ---------- */
  function sing(q, n, o = {}) { // one dog, one note, right now on the screen
    if (q.st !== 'on') return; q.vy = Math.max(q.vy, o.soft ? .85 : 1.45); q.b = 1; q.len = n.howl ? .55 : .16; q.age = 0; q.amp = o.soft ? .5 : 1; q.wt = 0; q.el.textContent = n.say || (n.howl ? 'AROOO' : q.say); if (o.soft) return; const l = letters[key++ % (letters.length || 1)]; if (l) l.y.v -= L.fs * 1.9;
  }
  /** everything written between two places on the record */
  function read(from, to, bps, quick) {
    const s = song, r = clamp(w / base(), .5, 2.7), A = loud && live && tapped && audio(), t0 = A ? A.ac.currentTime + .012 : 0, late = A ? Math.min(.22, A.ac.outputLatency || A.ac.baseLatency || 0) : 0, back = to < from, lo = Math.min(from, to), hi = Math.max(from, to);
    const each = (list, len, f) => { for (let k = Math.floor(lo / len); k <= Math.floor(hi / len); k++) for (const n of list) { const b = n.b + k * len; if (b >= lo && b < hi) f(n, quick ? 0 : Math.max(0, (b - beat()) / bps)); } };
    each(s.notes, s.len, (n, dt) => { const q = dogs[n.i]; queue.push({ at: clock.t + dt + late, q, n }); if (A && q.st === 'on') bark(n.i, n.n, t0 + dt, { v: n.soft ? .5 : .95, howl: n.howl && !quick, pan: q.x, rate: quick ? clamp(Math.abs(w) / base(), .45, 2.7) : r, dull: q.dull }); }); if (quick || back) return;
    for (let g = Math.ceil((lo - s.at) * 2 - 1e-6); g < (hi - s.at) * 2 - 1e-6; g++) { const b = s.at + g / 2, dt = Math.max(0, (b - beat()) / bps), k = chordAt(s, mod(b, s.len)), m = mod(g, s.meter * 2); if (A) groove(s.id === 'elise' ? 'six' : '', s.meter, g, t0 + dt, r, k.r, k.m); if (m === 0) queue.push({ at: clock.t + dt + late, kick: 1 });
      if (s.idle.length && m % 4 === 2) for (const i of s.idle) { queue.push({ at: clock.t + dt + late, q: dogs[i], n: { b, soft: 1 } }); if (A && dogs[i].st === 'on') bark(i, k.r + (i ? 0 : -5) + (k.r < 60 ? 12 : 0), t0 + dt, { v: .4, pan: dogs[i].x, rate: r, dull: dogs[i].dull }); } }
  }
  const beat = () => (turn - zero) / TAU * song.rev; // how far the needle is in the song
  const hold = i => 2.5 - i * .24; // small dogs let go first
  const base = () => song.bpm / 60 / song.rev * TAU;
    const press = () => { playB.classList.toggle('on', on && tapped && loud); playB.setAttribute('aria-label', on && tapped && loud ? 'Pause' : 'Play'); };
  function hear() { tapped = true; if (!loud) setSound(true, 1); return band().then(() => { vol = -1; press(); }); }
  function pickSong(i) { if (swap) return; if (i === si) return play(true); swap = { t: 0, i, half: false }; push = 1; sound('whoosh'); buzz(12); [...crate.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); if (!on) { on = true; } press(); }
  function rewind() { zero = turn; sched = -1e-6; queue.length = 0; push = 1; }
  function play(top) { const first = !(tapped && loud); if (first || top) { hear().then(() => { rewind(); on = true; press(); }); on = true; w = Math.max(w, .1); } else on = !on; if (!on) buzz(8); press(); }
  playB.addEventListener('click', () => { buzz(10); dogs.forEach(q => (q.sq.v += 5)); play(); });
  const setSpeed = (i, quiet) => { speed = i; speedB.style.setProperty('--n', i); [...speedB.querySelectorAll('button')].forEach((b, j) => b.setAttribute('aria-checked', j === i)); if (!quiet) { sound('click'); buzz(8); on = true; press(); } };
  [...speedB.querySelectorAll('button')].forEach((b, i) => b.addEventListener('click', () => setSpeed(i)));
  songs.forEach((s, i) => { const b = el('button', 're-sleeve', `<span><img src="./img/face/${s.face}.webp" alt="" width="160" height="160" loading="lazy" draggable="false"></span>`); b.type = 'button'; b.setAttribute('aria-label', s.name.join(' ')); b.setAttribute('aria-pressed', i === 0); b.style.setProperty('--s', s.tag === '#0a0b0d' ? '#2a2c31' : s.tag); b.style.setProperty('--t', s.tag === '#0a0b0d' ? s.disc : s.tag); b.addEventListener('click', () => { hear(); pickSong(i); }); crate.append(b); });
  bus.on('sound', () => press());

  /* ---------- hands ---------- */
  const spot = e => { const r = sec.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const dogAt = (x, y) => [...dogs].filter(q => q.st === 'on').sort((a, b) => b.z - a.z).find(q => { const h = q.h * q.K, ww = h * q.d.asp; return Math.abs(x - q.X) < Math.max(20, ww * .42) && y < q.Y + 4 && y > q.Y - h * 1.02; });
  sec.addEventListener('pointerdown', e => { if (!L.W || e.target.closest('button')) return; const [x, y] = spot(e), P = under(x, y), q = dogAt(x, y); if (q) { hear(); poke(q); } if (q || Math.hypot(...P) < 1.06) { grab = { id: e.pointerId, a: Math.atan2(P[1], P[0]), x, y, moved: 0, v: 0, t: clock.t }; if (!q) { hear(); rub(.5); dogs.forEach(d => (d.sq.v += 2)); } try { sec.setPointerCapture(e.pointerId); } catch { /* gone already */ } } });
  sec.addEventListener('pointermove', e => { if (!grab || e.pointerId !== grab.id) return; const [x, y] = spot(e), P = under(x, y); let a = Math.atan2(P[1], P[0]), d = a - grab.a; d -= Math.round(d / TAU) * TAU; grab.a = a; grab.moved += Math.hypot(x - grab.x, y - grab.y); grab.x = x; grab.y = y; if (grab.moved > 7) { if (!grab.go) { grab.go = true; hint.classList.add('off'); } grab.d = (grab.d || 0) + clamp(d, -.9, .9); } });
  const drop = e => { if (!grab || e.pointerId !== grab.id) return; const g = grab; grab = null; rub(0); if (g.go) { w = clamp(g.v, -15, 15); sched = beat(); if (Math.abs(w) > 4) { sound('whoosh'); buzz(14); } } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) sec.addEventListener(n, drop);
  function poke(q) { sing(q, { b: Math.random() * 9 }); q.vy = 2.1; buzz(12); const A = audio(), n = song.own[q.i], go = () => bark(q.i, n, audio().ac.currentTime + .005, { v: 1, pan: q.x, dull: q.dull }); if (A) band().then(go); }

  /* ---------- the stage ---------- */
  const st = new Stage($('#re-gl'), {
    dpr: touch ? 1.7 : 1.6, px: 2.4e6,
    load: async () => { await Promise.all([...dogs.map(q => q.d.load()), document.fonts?.load('800 60px Sans').catch(() => 0)]); return {}; },
    async init(gl) { dogs.forEach(q => q.d.init(gl)); this.tri = full(gl); this.disc = program(gl, FULL, DISC); this.lc = el('canvas'); this.lc.width = this.lc.height = 640; this.lab = texture(gl, await label(this.lc, song)); }, size: (W, H) => layout(W, H),
    draw(gl, dt, t) {
      if (!L.W) return; const R = sec.getBoundingClientRect(), seen = clamp((Math.min(R.bottom, view.h) - Math.max(R.top, 0)) / Math.min(R.height, view.h)); live = seen > .30; const V = smooth(.25, .6, seen) * .95; if (Math.abs(V - vol) > .02) volume(vol = V); if (live && !lit) { lit = true; swap ??= { t: .5, i: si, half: true, first: 1 }; }
      /* the motor */
      const W45 = base(), last = beat(); if (grab?.go) { const d = grab.d || 0; grab.d = 0; turn += d; grab.v = damp(grab.v, d / dt, 16, dt); w = grab.v; rub(d / dt); } else if (grab && !dogAt(grab.x, grab.y)) { w = damp(w, 0, 16, dt); turn += w * dt; if (Math.abs(w) < .1) rub(0); } else { w = damp(w, on && live && !swap ? W45 * RATE[speed] * push : 0, Math.abs(w) > W45 * 2.4 ? .9 : 3.2, dt); turn += w * dt; }
      if (tapped) bend(clamp(Math.abs(w) / W45, .05, 3)); const pos = beat(), bps = w / TAU * song.rev; if (!swap && live) { if (grab || bps < .25) { if (Math.abs(pos - last) > 1e-5) read(last, pos, 1, true); sched = pos; } else { if (sched < pos - .5 || sched > pos + 2) sched = pos; const to = pos + bps * AHEAD; if (to > sched) { read(sched, to, bps); sched = to; } } } else sched = pos;
      if (song.faster && on && !swap && Math.floor(pos / song.len) > Math.floor(last / song.len) && pos > 1) push = Math.min(3.2, push * song.faster); for (let i = queue.length; i--;) if (queue[i].at <= t) { const [x] = queue.splice(i, 1); if (x.kick) kick = 0; else sing(x.q, x.n, { soft: x.n.soft }); } kick = Math.min(1, kick + dt * 1.9);
      /* another record */
      let ox = 0, lift = 0; if (swap) { swap.t = Math.min(1, swap.t + dt / (swap.first ? 1.0 : 1.25)); const k = swap.t; ox = k < .5 ? -ease.in(k * 2) * 3.6 : 3.6 * (1 - ease.out(k * 2 - 1)); lift = Math.sin(Math.PI * clamp((k - .04) / .90)) ** .8 * .62; if (k >= .5 && !swap.half) { swap.half = true; si = swap.i; song = songs[si]; paint(song); still = 0; empty = 0; by.textContent = song.by; note.textContent = song.note; title(true); const id = si; label(this.lc, song).then(c => { if (id === si && this.gl === gl) { gl.deleteTexture(this.lab); this.lab = texture(gl, c); } }); zero = turn; queue.length = 0; } if (k > .5 && swap.first && !swap.t0) { swap.t0 = 1; title(true); } if (k === 1) { swap = null; rewind(); dogs.forEach(q => { q.sq.v += 9; }); sound('stamp'); buzz(16); } }
      if (still < 1.6) { still += dt; for (const k in now) now[k] = now[k].map((x, i) => damp(x, want[k][i], 6, dt)); sec.style.setProperty('--lo', css(now.lo)); }
      /* the dogs */
      const over = Math.abs(w) / W45 - 1.5; let gone = 0; const aim = clock.t - pointer.at < 2.5 ? st.at() : null; dogs.forEach(q => {
        const th = q.seat + turn; q.b = Math.max(0, q.b - dt / (q.len || .16)); q.age += dt; q.wt += dt; q.sq.step(dt);
        if (q.st === 'on') {
          if (over > 0 && !swap) { q.grip -= (.16 + over) * .72 * dt; } else q.grip = Math.min(q.grip + dt * .8, hold(q.i)); q.vy -= 10.5 * dt; q.y += q.vy * dt; if (q.y < 0) { if (q.vy < -.7) q.sq.v += -q.vy * 3.2; q.y = 0; q.vy = 0; }
          q.x = RING * Math.cos(th); q.z = RING * Math.sin(th); q.up = q.y + lift * (.8 + .2 * Math.sin(q.i * 2.1)); q.tip.to = clamp(w * Math.abs(w) * .052 * Math.cos(th), -.5, .5) + (lift ? Math.sin(q.i + t * 9) * .10 : 0); q.rot = q.tip.step(dt);
          if (q.grip <= 0) { q.st = 'fly'; const s = Math.max(1.5, Math.abs(w) * RING) * Math.sign(w); q.v = [-Math.sin(th) * s + Math.cos(th) * 1.1, rand(2.4, 3.2), Math.cos(th) * s * .6 + Math.sin(th) * .6]; q.y = q.up; q.spin = rand(5, 9) * (Math.random() < .5 ? -1 : 1); sound('yip'); buzz(10); q.el.textContent = 'WHEEE'; q.wt = 0; q.age = 9; }
        } else if (q.st === 'fly') { q.v[1] -= 5.2 * dt; q.x += q.v[0] * dt; q.y += q.v[1] * dt; q.z += q.v[2] * dt; q.up = q.y; q.rot += q.spin * dt; const [X, Y, K] = proj(q.x, q.y, q.z); if (X < -K * .6 || X > L.W + K * .6 || Y > L.H + K * .8 || Y < -K) { q.st = 'gone'; q.t = rand(.5, 1.6); } }
        else if (q.st === 'gone') { gone++; if (over <= 0 && (q.t -= dt) < 0) { q.st = 'back'; q.t = 0; q.from = [(Math.cos(th) < 0 ? -1 : 1) * (L.W / L.F * D * .5 + .5), .25]; } }
        else { q.t = Math.min(1, q.t + dt / 1.0); const k = ease.sine(q.t), x = RING * Math.cos(th), z = RING * Math.sin(th); q.x = q.from[0] + (x - q.from[0]) * k; q.z = q.from[1] + (z - q.from[1]) * k; q.up = Math.abs(Math.sin(q.t * Math.PI * 3)) * .24; q.rot = Math.sin(q.t * Math.PI * 6) * .14 * (1 - q.t); if (q.t === 1) { q.st = 'on'; q.y = q.vy = 0; q.grip = hold(q.i); q.sq.v += 9; q.rot = 0; sound('step'); } }
        const [X, Y, K] = proj(q.x, q.up || 0, q.z); q.X = X; q.Y = Y; q.K = K; const h = q.h * K, side = -w * Math.sin(th) * RING, look = aim ? [clamp((aim[0] - X) / 160, -1, 1), clamp((aim[1] - Y + h * .8) / 160, -1, 1)] : [Math.sin(t * .4 + q.i) * .5, 0];
        q.d.live(dt, t + q.i, { look, tilt: q.b * (q.i % 2 ? .10 : -.10) + clamp(side * .05, -.12, .12), hy: -q.b * .022, ears: q.b * .8, jaw: q.b * .030 }); const j = q.d.j, blow = clamp(-side * .16, -.7, .7), fall = q.st === 'fly' ? Math.sin(t * 31 + q.i) * .5 : 0; if (j.earL) j.earL.a += blow + fall; if (j.earR) j.earR.a += blow - fall; if (j.tail) j.tail.a = Math.sin(t * 13) * .22;
      });
      if (gone === N) { if (!empty) { empty = dt; title(true); by.textContent = 'Too fast'; sound('stamp'); } empty += dt; if (empty > 1.9) { if (speed === 2) setSpeed(1, true); push = 1; w = Math.min(w, W45 * 1.2); } } else { if (empty && gone < 3) { empty = 0; title(true); by.textContent = song.by; } }
      /* draw */
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const sh = [], wv = []; dogs.forEach(q => { const near = q.st === 'on' ? Math.exp(-(q.up || 0) * 5) : q.st === 'back' && Math.hypot(q.x, q.z) < 1 ? Math.exp(-q.up * 5) : 0; sh.push(q.x - ox, q.z, q.h * q.d.asp * .47 * (1 + (q.up || 0) * .8), near * (swap ? .5 : 1)); const a = q.amp * Math.exp(-q.age * 3.2); wv.push(q.x, q.z, q.age, a > .02 && q.age < 1.2 ? a : 0); });
      const y0 = proj(0, -.17, -1.36)[1], y1 = proj(0, -.17, 1.5)[1], k = this.c.height / L.H; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.max(0, Math.floor((L.H - y1) * k)), this.c.width, Math.ceil((y1 - y0) * k)); this.disc.use({ u_box: [L.W, L.H], u_cam: [L.cx, L.cy, L.F, D], u_sc: [S, C], u_ox: ox, u_turn: turn - zero, u_lo: now.lo, u_label: this.lab, u_dog: new Float32Array(sh), u_wave: new Float32Array(wv), u_beat: kick }); this.tri.draw(); gl.disable(gl.SCISSOR_TEST);
      const order = [...dogs].filter(q => q.st !== 'gone').sort((a, b) => a.z - b.z), at = (q, flip) => { const h = q.h * q.K, sq = clamp(q.sq.x, -.35, .35), sx = h * (1 + sq * .5), sy = h * (1 - sq * .62) * (flip ? -1 : 1), ax = q.foot * q.d.asp, r = flip ? -q.rot : q.rot, c = Math.cos(r), s = Math.sin(r), [X, Y] = flip ? proj(q.x, -(q.up || 0), q.z) : [q.X, q.Y]; return place(L.W, L.H, X - (c * sx * ax - s * sy), Y - (s * sx * ax + c * sy), sx, sy, r); };
      for (const q of order) if (q.st === 'on' && !swap && q.up < .3) q.d.draw(at(q, true), { a: .20 * (1 - q.up / .3), fade: [.50, 1.02, 1], light: .7 }); for (const q of order) { const k = smooth(-.8, .8, q.z); q.d.draw(at(q), { light: .70 + .28 * k }); }
      /* words over their heads, and the dancing name */
      for (const q of dogs) { const k = q.wt / (q.len > .3 ? .85 : .46); if (k > 1.1) continue; const f = clamp(q.K * .10, 15, 38), y = q.Y - q.h * q.K - f * .9 - ease.out(clamp(k)) * f * .9; const o = q.X - f < L.name[0] && y + f > L.name[1] && y < L.name[2]; if (o !== q.over) q.el.classList.toggle('over', q.over = o); q.el.style.opacity = k < 1 ? Math.min(1, (1 - k) * 3) : 0; q.el.style.transform = `translate(${q.X}px,${y}px) translate(-50%,0) scale(${f / 26 * (k < .16 ? .8 + ease.out(k / .16) * .2 : 1)})`; }
      for (const l of letters) { const y = l.y.step(dt); if (Math.abs(y) + Math.abs(l.y.v) > .05 || l.up) { l.up = Math.abs(y) > .05; l.e.style.translate = `0 ${y}px`; } }
    },
  });
  return { st, L, dogs, songs, get w() { return w; }, set w(v) { w = v; }, get turn() { return turn; }, get song() { return song; }, get busy() { return !!swap; }, play, pick: pickSong, speed: setSpeed, poke, get pos() { return beat(); } };
}
