// Things every scene shares: a message bus, a small memory, and sounds made on the spot (no audio files).
import { rand } from './core.js';

const hear = {}; export const bus = { on: (n, f) => ((hear[n] ??= []).push(f), f), emit: (n, v) => (hear[n] || []).forEach(f => f(v)) };
export const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('pawsome.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('pawsome.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };

/* ---------- sound: off until asked for ---------- */
let ac, out, noise; export let loud = false;
/** the running audio, for scenes that make music */
export const audio = () => ac && { ac, out, noise };
export function setSound(on, quiet) {
  loud = on; bus.emit('sound', on); if (!on) { ac?.suspend(); return; }
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .7; out.connect(g).connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  ac.resume(); if (!quiet) sound('bark');
}
const env = (t, a, d, v) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(out); return g; };
const tone = (t, type, f0, f1, d, v, a = .005) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(env(t, a, d, v)); o.start(t); o.stop(t + d + a + .05); return o; };
const hiss = (t, f0, f1, q, d, v, a = .01, type = 'bandpass') => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); s.connect(b).connect(env(t, a, d, v)); s.start(t, Math.random()); s.stop(t + d + a + .05); };
function woof(t, f, v = .5) { // throat, mouth, breath
  const o = ac.createOscillator(), g = env(t, .012, .15, v), a = ac.createBiquadFilter(), b = ac.createBiquadFilter(), w = ac.createWaveShaper(); w.curve = Float32Array.from({ length: 256 }, (_, i) => Math.tanh((i / 128 - 1) * 4));
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .8, t); o.frequency.linearRampToValueAtTime(f * 1.35, t + .04); o.frequency.exponentialRampToValueAtTime(f * .55, t + .17);
  a.type = b.type = 'bandpass'; a.frequency.setValueAtTime(f * 2.2, t); a.frequency.linearRampToValueAtTime(f * 4.4, t + .05); a.frequency.linearRampToValueAtTime(f * 1.8, t + .16); a.Q.value = 2.2; b.frequency.value = f * 7; b.Q.value = 3; o.connect(w); w.connect(a).connect(g); w.connect(b).connect(g); o.start(t); o.stop(t + .2); hiss(t, f * 6, f * 3, 1, .1, v * .35);
}
const S = {
  tick: t => { tone(t, 'sine', 2100, 1500, .03, .05, .001); }, string: (t, p = .5) => { for (const [m, v] of [[1, .16], [2, .06], [3.01, .03]]) tone(t, 'triangle', (150 + 260 * p) * m, (150 + 260 * p) * m * .997, .5 / m, v, .002); }, shutter: t => { hiss(t, 5200, 2400, 1.2, .03, .34, .001); tone(t, 'square', 210, 90, .03, .10, .001); hiss(t + .075, 3600, 1500, 1.2, .04, .26, .001); },
  bark: (t, f = 260) => { woof(t, f); if (Math.random() < .6) woof(t + .21, f * 1.05); }, yip: t => woof(t, 560, .35), boof: t => woof(t, 150, .6),
  lick: t => { hiss(t, 700, 2300, 3.5, .20, .22, .05); hiss(t + .05, 1500, 500, 6, .13, .16, .02); }, splat: t => { hiss(t, 900, 120, 1, .28, .55, .005, 'lowpass'); hiss(t + .02, 3000, 500, 2, .5, .10, .06); },
  pipe: t => { for (let i = 0; i < 6; i++) hiss(t + i * .155, rand(500, 700), rand(1100, 1500), 2.4, .12, .16, .03); hiss(t + .95, 1600, 300, 1.4, .10, .3, .004); },
  scrib: t => hiss(t, rand(1900, 2600), rand(2800, 3600), 3, rand(.07, .13), .12, .01),
  boing: t => { tone(t, 'sine', 190, 520, .20, .16); tone(t + .1, 'sine', 520, 330, .22, .08); }, pop: t => tone(t, 'sine', 320, 900, .07, .22), click: t => { tone(t, 'triangle', 1500, 600, .035, .22, .001); hiss(t, 2600, 1400, 4, .03, .2, .001); }, tock: t => { tone(t, 'triangle', 520, 300, .06, .3, .001); hiss(t, 1300, 700, 3, .04, .24, .001); },
  crunch: t => { for (let i = 0; i < 5; i++) hiss(t + i * .055 + rand(.02), rand(1400, 3600), 700, 2, .035, .32, .002); }, squeak: t => { for (const i of [0, 1]) { const o = tone(t + i * .14, 'square', i ? 1500 : 1050, i ? 980 : 1720, .10, .05); o.detune.value = 20; } }, whoosh: t => hiss(t, 300, 1700, 1.2, .5, .22, .2),
  flap: t => { for (let i = 0; i < 6; i++) hiss(t + i * .085, 900, 260, 1.6, .045, i % 2 ? .22 : .32, .004); }, ding: t => { tone(t, 'sine', 1320, 1318, .7, .12, .002); tone(t + .09, 'sine', 1760, 1758, .9, .10, .002); }, paper: t => { hiss(t, 3800, 5200, 1.4, .09, .14); hiss(t + .1, 3000, 4200, 1.4, .07, .10); }, snore: t => hiss(t, 180, 90, 5, .9, .5, .35), step: t => hiss(t, 500, 240, 2, .04, .14, .002), stamp: t => { tone(t, 'sine', 160, 60, .12, .6, .002); hiss(t, 900, 300, 1, .06, .3, .002); },
  puff: t => hiss(t, 900, 260, .9, .34, .16, .05), sniff: t => { for (let i = 0; i < 4; i++) { hiss(t + i * .19, 1300, 2700, 2.2, .07, .20, .03); hiss(t + i * .19 + .1, 1500, 800, 2, .05, .09, .02); } }, spray: t => { tone(t, 'triangle', 1900, 900, .03, .10, .001); hiss(t + .01, 7200, 4200, .8, .42, .30, .012); hiss(t + .02, 3200, 2100, 1.4, .26, .12, .01); },
  sneeze: t => { hiss(t, 900, 2600, 1.6, .22, .16, .16); tone(t + .1, 'sawtooth', 260, 420, .12, .05, .05); hiss(t + .46, 5200, 900, .7, .30, .55, .004); woof(t + .455, 430, .4); }, scratch: (t, v = 1) => { const f = 700 + 900 * v; hiss(t, f, f * (v > .5 ? 1.7 : .6), 3.2, .08, .16, .008); },
};
let lastS = {}; export const sound = (n, ...a) => { if (!loud || !ac || document.hidden) return; const now = ac.currentTime; if (now - (lastS[n] || -9) < .05) return; lastS[n] = now; S[n]?.(now + .005, ...a); };
export const buzz = ms => { try { navigator.vibrate?.(ms); } catch { /* not allowed */ } };
