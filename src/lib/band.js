// The band behind the singing dogs. The barks come from one small recording and are tuned by playing them faster or
// slower, like on tape. Drums, bass and chords are made on the spot. Times are the audio clock, notes are MIDI numbers.
import { clamp } from './core.js';
import { audio } from './play.js';

let buf, bank, lag = 0, job, main, dry, dogs, hand; const singing = [];
const hz = n => 440 * 2 ** ((n - 69) / 12);
/** decode the voices and build the room, once, after somebody asked for sound */
export const band = () => job ??= (async () => {
  const { ac, out } = audio(), v = await import('../data/voices.js'), b = atob(v.sound), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i);
  const B = await ac.decodeAudioData(u.buffer), d = B.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .03) i++; lag = i / B.sampleRate - v.bark[0][2]; // every decoder adds its own bit of silence in front
  main = ac.createGain(); dry = ac.createGain(); main.connect(out); dry.connect(out);
  const n = Math.round(ac.sampleRate * .6), ir = ac.createBuffer(2, n, ac.sampleRate), room = ac.createConvolver(), wet = ac.createGain(); for (const c of [0, 1]) { const x = ir.getChannelData(c); for (let j = 0; j < n; j++) x[j] = (Math.random() * 2 - 1) * Math.exp(-j / n * 6) * Math.min(1, j / 300); }
  room.buffer = ir; wet.gain.value = .20; main.connect(room); room.connect(wet).connect(out); dogs = filter('highpass', 190, .7, main); buf = B; bank = v;
})().catch(() => (job = null));
export const volume = v => { if (main) { const t = audio().ac.currentTime; for (const g of [main, dry]) g.gain.setTargetAtTime(v, t, .08); } };

const env = (t, a, d, v, to = main) => { const g = audio().ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(to); return g; };
const osc = (t, type, f0, f1, slide, end, to) => { const o = audio().ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + slide); o.connect(to); o.start(t); o.stop(t + end); return o; };
const filter = (type, f, q, to) => { const b = audio().ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
const air = (t, d, to) => { const s = audio().ac.createBufferSource(); s.buffer = audio().noise; s.loop = true; s.connect(to); s.start(t, Math.random() * .9); s.stop(t + d); };

/** dog i sings a note. rate: the speed of the record, dull: something is in his mouth */
export function bark(i, note, t, { v = 1, howl = false, pan = 0, rate = 1, dull = 0 } = {}) {
  if (!buf) return; const { ac } = audio(), e = howl ? bank.howl.reduce((a, b) => (Math.abs(b[1] - note) < Math.abs(a[1] - note) ? b : a)) : bank.bark[i], s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner?.();
  s.buffer = buf; s.playbackRate.value = clamp(2 ** ((note - e[1]) / 12) * rate, .3, 4); g.gain.value = v * .95; s.connect(dull ? filter('lowpass', dull, .8, g) : g); if (p) { p.pan.value = clamp(pan, -1, 1) * .65; g.connect(p).connect(dogs); } else g.connect(dogs);
  const x = { s, k: 2 ** ((note - e[1]) / 12), from: t }; singing.push(x); s.onended = () => singing.splice(singing.indexOf(x), 1); s.start(t, Math.max(0, e[2] + lag - .003), e[3] + .02);
}
/** the record slows down or speeds up under a note that is still sounding: the note bends with it */
export function bend(r) { if (!singing.length) return; const t = audio().ac.currentTime; for (const x of singing) if (x.from < t) x.s.playbackRate.setTargetAtTime(clamp(x.k * r, .06, 4), t, .025); }
const kick = (t, r, v = .85) => { osc(t, 'sine', 165 * r, 47 * r, .085, .32, env(t, .002, .24, v, dry)); air(t, .02, filter('highpass', 2600, .7, env(t, .001, .012, v * .25, dry))); };
const clap = (t, v = .34) => { for (const o of [0, .011, .022]) air(t + o, .16, filter('bandpass', 1750, .9, env(t + o, .001, o === .022 ? .11 : .010, v))); };
const hat = (t, v = .10, d = .035) => air(t, d + .02, filter('highpass', 7600, .8, env(t, .001, d, v)));
const bass = (t, n, r, d = .20, v = .42) => { const g = filter('lowpass', 640, 1.2, env(t, .006, d, v, dry)), f = hz(n) * r; osc(t, 'triangle', f, f, 0, d + .05, g); osc(t, 'square', f, f, 0, d + .05, env(t, .004, d * .5, .16, g)); };
const stab = (t, root, minor, r, d = .12, v = .085) => { const f = audio().ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(3400, t); f.frequency.exponentialRampToValueAtTime(500, t + d); f.connect(env(t, .004, d, v)); for (const k of [0, minor ? 3 : 4, 7, 12]) for (const c of [.997, 1.003]) osc(t, 'sawtooth', hz(root + k) * r * c, hz(root + k) * r * c, 0, d + .05, f); };

/** everything but the dogs, for one half beat. g counts half beats from the first bar line, root and minor are the chord right now */
export function groove(kind, meter, g, t, r, root, minor) {
  if (!buf) return; const m = ((g % (meter * 2)) + meter * 2) % (meter * 2), beat = m / 2, on = m % 2 === 0, bar = Math.floor(g / (meter * 2)), low = root - 12 * Math.ceil((root - 50) / 12), up = root - 12 * Math.ceil((root - 66) / 12);
  if (kind === 'six') { if (on && beat === 0) { if (bar % 2 === 0) kick(t, r); else clap(t); bass(t, low, r, .3); } else if (on) stab(t, up, minor, r, .10, .05); if (on) hat(t, beat ? .06 : .11); return; } // three quick beats to the bar
  if (meter === 3) { if (m === 0) { kick(t, r); bass(t, low, r, .34); } else if (on) { stab(t, up, minor, r, .13); hat(t, .12); if (beat === 2) clap(t, .2); } else hat(t, .05); return; }
  if (on) { if (beat % 2 === 0) { kick(t, r); bass(t, low, r); } else { clap(t); bass(t, low + (beat % 4 === 3 ? 7 : -5), r); } hat(t, .05); } else { stab(t, up, minor, r); hat(t, .12, .05); }
}

/** a hand on the record: v is how fast it slides under the needle, 0 lets go */
export function rub(v) {
  if (!buf) return; const { ac, noise } = audio(), t = ac.currentTime;
  if (!hand) { hand = { s: ac.createBufferSource(), f: filter('bandpass', 900, 2.6, env(t, .001, .001, .001)), g: ac.createGain() }; hand.f.disconnect(); hand.s.buffer = noise; hand.s.loop = true; hand.s.connect(hand.f).connect(hand.g).connect(main); hand.g.gain.value = 0; hand.s.start(); }
  const a = Math.min(1, Math.abs(v) / 7); hand.g.gain.setTargetAtTime(a * .5, t, .018); hand.f.frequency.setTargetAtTime(320 + 2600 * a ** .8, t, .015);
}
