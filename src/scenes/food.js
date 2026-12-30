// Can he eat that? A bezel of real food with weight and detents. Whatever stops at twelve o'clock is checked, and the
// page itself gives the answer: paper is safe, amber is careful, black is never.
import { $, $$, Spring, calm, clamp, damp, el, lerp, onSize, scrollToY, seen, tick, touch, view } from '../lib/core.js';
import { buzz, sound } from '../lib/play.js';
import { WORD, foods } from '../data/foods.js';

const BG = ['#0a0b0d', '#3b3833', '#f2a541', '#f3f1ec'], INK = ['#f3f1ec', '#f3f1ec', '#0a0b0d', '#0a0b0d'], WIDE = { 'Never.': 2.02, 'Better not.': 3.26, 'A little.': 2.16, 'Yes.': 1.5, 'Not sure.': 2.82 }, ORDER = ['watermelon', 'grapes', 'egg', 'chocolate', 'strawberry', 'avocado', 'apple', 'pizza', 'banana', 'coffee', 'blueberries', 'burger', 'mango', 'cake', 'cheese', 'fried-rice', 'broccoli', 'bread', 'orange', 'pineapple'];
const up = s => s.charAt(0).toUpperCase() + s.slice(1), norm = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), esc = s => s.replace(/[<>&"]/g, c => `&#${c.charCodeAt(0)};`);

export function food() {
  const box = $('#eat'), wheel = $('#wheel'), hold = $('#eat-i'), cv = $('#c-eat'), x = cv.getContext('2d'), scan = $('#scan'), slot = $('#slot'), q = $('#eat-q'), word = $('#eat-w'), why = $('#eat-y'), vet = $('#eat-vet'), form = $('#eat-f'), inp = $('#eat-n'), sug = $('#eat-l'), wash = $('#eat-c i');
  const byKey = Object.fromEntries(foods.map(f => [f.k, f])), list = ORDER.map(k => byKey[k]).filter(f => f?.img), n = list.length, step = Math.PI * 2 / n; let push = 0, on = false, small = false, W = 1, H = 1, R = 300, cx = 0, cy = 0, S = 190, pos = -2.4, vel = 0, to = 0, drag = null, settled = -1, passed = 0, scanK = 0, typed = null, low = new Spring(0, 90, 15), v0 = 3, k = 1, last = '';
  const els = list.map((f, i) => { const b = el('button', '', `<img src="./img/food/${f.k}.webp" alt="" draggable="false" loading="lazy">`); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', f.n); b.addEventListener('click', () => { if (wheel.dataset.moved) return; turnTo(i); }); hold.append(b); return b; });
  const wrap = d => { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };

  const size = () => { const r = box.getBoundingClientRect(); W = r.width; H = r.height; small = W <= 820; const t = $('.eat-t'), end = t.offsetTop + t.offsetHeight; // what the heading, the longest answer and the field leave free is the food's
    const free = form.offsetTop - q.offsetHeight - 6 - word.offsetHeight; S = small ? clamp(free - 10 - 168 - 48 - 16 - Math.ceil(940 / (W - 40)) * 22.8 - 46, 130, Math.min(220, H * .262)) : clamp((free - 18 - end - 14 - 56 - 16 - 2 * parseFloat(getComputedStyle(why).lineHeight)) / 1.07, 130, Math.min(310, H * .30)); R = small ? Math.max(330, W * .84) : Math.max(620, W * .46); cx = W / 2; const top = small ? 168 + S / 2 : Math.max(H * .215 + S / 2, end + 14 + S * .57); cy = top + R; push = Math.max(0, S * .88 / R - step); k = Math.min(2, devicePixelRatio || 1); cv.width = W * k; cv.height = H * k; box.style.setProperty('--s', S + 'px'); box.style.setProperty('--top', top + 'px'); last = ''; };
  onSize(size);

  /* ---------- the answer ---------- */
  let turn = 0; const letters = s => [...s].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  function answer(f, name) {
    const id = ++turn, v = f ? f.v : 1, label = name || f.n; q.textContent = label + '?'; word.innerHTML = `<span class="sr">${f ? WORD[v] : 'Not sure.'}</span><span aria-hidden="true">${letters(f ? WORD[v] : 'Not sure.')}</span>`; word.style.setProperty('--n', WIDE[f ? WORD[v] : 'Not sure.']); word.classList.remove('go'); void word.offsetWidth; word.classList.add('go'); why.textContent = f ? f.t : 'This one is not in Olive’s book. Until a vet says yes, treat it as a no.'; why.classList.remove('go'); void why.offsetWidth; why.classList.add('go'); vet.hidden = !f?.vet; why.classList.toggle('two', !!f?.vet);
    if (v !== v0) { // the new colour spreads from the food
      const old = BG[v0]; v0 = v; box.style.background = old; wash.style.background = BG[v]; wash.style.animation = 'none'; void wash.offsetWidth; wash.style.animation = calm ? 'none' : ''; wash.style.opacity = 1; box.style.color = INK[v]; box.dataset.v = v; setTimeout(() => { box.dataset.tone = v < 2 ? 'dark' : 'light'; box.dataset.glow = BG[v]; if (id === turn) { box.style.background = BG[v]; } last = ''; }, calm ? 0 : 420);
    }
    sound(v > 1 ? 'ding' : 'tock'); if (v < 2) buzz([10, 50, 10]); else buzz(8);
  }
  const check = async (f, name) => { const id = ++turn; scanK = 0; scan.style.opacity = 1; q.textContent = (name || f.n) + '?'; for (const e of [word, why]) e.classList.remove('go'); vet.hidden = true; const t0 = performance.now(), D = calm ? 1 : 620; const go = () => { if (id !== turn) return; scanK = clamp((performance.now() - t0) / D); if (scanK < 1) requestAnimationFrame(go); else answer(f, name); }; go(); };

  /* ---------- turning ---------- */
  const turnTo = i => { typed = null; const d = wrap(i - pos); to = pos + d; vel = 0; drag = null; settled = -1; };
  wheel.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, p: pos, on: false, h: [] }; delete wheel.dataset.moved; vel = 0; });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (!drag.on) { if (Math.abs(dx) < 7) return; drag.on = true; typed = null; turn++; wheel.dataset.moved = 1; try { wheel.setPointerCapture(e.pointerId); } catch { /* gone */ } } pos = drag.p - dx / (R * (step + push * .5)); drag.h.push([performance.now(), pos]); if (drag.h.length > 6) drag.h.shift(); });
  const up_ = () => { const d = drag; drag = null; if (!d?.on) return; setTimeout(() => delete wheel.dataset.moved, 30); const a = d.h[0], z = d.h.at(-1), dt = (z[0] - a[0]) / 1000; const v = dt > .01 && performance.now() - z[0] < 80 ? clamp((z[1] - a[1]) / dt, -26, 26) : 0; to = Math.round(pos + v * .24); vel = v; settled = -1; }; addEventListener('pointerup', up_); addEventListener('pointercancel', up_);
  wheel.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); typed = null; to = Math.round(to) + d; settled = -1; });

  /* ---------- typing ---------- */
  const find = s => { s = norm(s); if (!s) return []; const T = (f, t) => t(norm(f.n)) || f.a.some(a => t(norm(a))), one = s.replace(/(ies|es|s)$/, m => (m === 'ies' ? 'y' : '')), hit = t => foods.filter(f => T(f, t)); return [...new Set([...hit(a => a === s), ...hit(a => a === one), ...hit(a => a.startsWith(s)), ...(s.length > 2 ? hit(a => a.includes(s) || (a.length > 3 && ` ${s} `.includes(` ${a} `))) : [])])]; };
  const nameFor = (f, s) => { s = norm(s); const a = norm(f.n); if (!s || a.startsWith(s) || a.includes(s)) return f.n; const b = f.a.find(a => norm(a).startsWith(s)) || f.a.find(a => norm(a).includes(s)); return b ? up(b) : f.n; };
  let sel = 0, hits = []; const suggest = () => { hits = inp.value.trim() ? find(inp.value).slice(0, 4) : []; sel = 0; sug.innerHTML = hits.map((f, i) => `<li><button type="button" class="${i ? '' : 'on'}" data-i="${i}">${esc(nameFor(f, inp.value))}</button></li>`).join(''); };
  const ask = (s, f) => { s = s.trim(); f ??= find(s)[0]; if (!f && !s) { inp.focus(); return; } inp.value = ''; suggest(); inp.blur(); const name = f ? (s ? nameFor(f, s) : f.n) : up(s), i = f ? list.indexOf(f) : -1; if (i >= 0 && name === f.n) { turnTo(i); return; } typed = { f, name }; slot.textContent = name; to = Math.round(pos); check(f, name); };
  inp.addEventListener('input', suggest); inp.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d || !hits.length) return; e.preventDefault(); sel = (sel + d + hits.length) % hits.length; $$('button', sug).forEach((b, i) => b.classList.toggle('on', i === sel)); });
  form.addEventListener('submit', e => { e.preventDefault(); ask(inp.value, hits[sel]); }); sug.addEventListener('pointerdown', e => e.preventDefault()); sug.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(inp.value, hits[+b.dataset.i]); });
  $('#eat-b').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const f = byKey[b.dataset.food]; scrollToY(box.getBoundingClientRect().top + scrollY); setTimeout(() => ask('', f), calm ? 0 : 520); });
  const hints = ['jollof rice', 'grapes', 'cheese', 'my homework', 'suya', 'peanut butter', 'socks', 'mango']; let hi = 0, hc = 0, hw = 0;

  let live = false; new IntersectionObserver(([e]) => { live = e.isIntersecting; }, { rootMargin: '10% 0px' }).observe(box);
  tick((dt, t) => {
    if (!live) return;
    if (!drag?.on) { // a heavy wheel that falls into the next notch
      const f = (to - pos) * 74 - vel * 15; vel += f * dt; pos += vel * dt; if (Math.abs(to - pos) < .003 && Math.abs(vel) < .02) { pos = to; vel = 0; } }
    const at = Math.round(pos); if (at !== passed) { passed = at; if (on) { sound('tick'); if (drag?.on) buzz(3); } if (!typed && (drag?.on || Math.abs(vel) > .5)) { q.textContent = list[((at % n) + n) % n].n + '?'; for (const e of [word, why]) e.classList.remove('go'); vet.hidden = true; } }
    if (on && !drag && !typed && settled !== to && Math.abs(to - pos) < .06) { settled = to; check(list[((to % n) + n) % n]); }
    low.to = typed ? 1 : 0; low.step(dt); const L = low.x;
    els.forEach((b, i) => { const d = wrap(i - pos), a = d * step + Math.sign(d) * push * Math.min(1, Math.abs(d)), near = Math.max(0, 1 - Math.abs(d)), sc = lerp(small ? .50 : .56, 1, near * near * (3 - 2 * near)), r = R; if (Math.abs(a) > 1.5) { if (b.style.visibility !== 'hidden') b.style.visibility = 'hidden'; return; } b.style.visibility = ''; b.style.transform = `translate(${(cx + Math.sin(a) * r).toFixed(1)}px,${(cy - Math.cos(a) * r + L * 46).toFixed(1)}px) translate(-50%,-50%) rotate(${(a * .55).toFixed(3)}rad) scale(${(sc * (1 - L * .35 * near)).toFixed(3)})`; b.style.opacity = (1 - L * (.35 + .65 * near)).toFixed(2); });
    slot.style.opacity = L.toFixed(2); slot.style.transform = `translate(-50%,-50%) scale(${(.86 + .14 * L).toFixed(3)})`; scan.firstElementChild.style.strokeDashoffset = 100 - scanK * 100;
    // the bezel
    const sig = pos.toFixed(3) + v0 + box.dataset.tone + L.toFixed(2); if (sig !== last) { last = sig; const c = getComputedStyle(box).color; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); x.strokeStyle = x.fillStyle = c; x.lineWidth = 1; const r0 = R - S * .5 - (small ? 22 : 34); x.globalAlpha = .22; x.beginPath(); x.arc(cx, cy, r0, -Math.PI * .98, -Math.PI * .02); x.stroke(); const M = 6; for (let i = 0; i < n * M; i++) { const d = wrap(i / M - pos), t = d * step + Math.sign(d) * push * Math.min(1, Math.abs(d)), a = t - Math.PI / 2; if (Math.abs(t) > 1.45) continue; const big = i % M === 0, e = Math.exp(-(d * d) * 3), l = big ? 11 + 7 * e : 5; x.globalAlpha = big ? .95 : .3; x.lineWidth = big ? 1.6 : 1; x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l)); x.stroke(); } x.globalAlpha = 1; x.beginPath(); x.moveTo(cx, cy - r0 + 7); x.lineTo(cx - 6, cy - r0 + 17); x.lineTo(cx + 6, cy - r0 + 17); x.fill(); }
    if (on && !inp.value && document.activeElement !== inp && !calm) { hw -= dt; if (hw <= 0) { const s = hints[hi % hints.length]; hc++; if (hc <= s.length) { inp.placeholder = up(s.slice(0, hc)); hw = hc === s.length ? 2.2 : .06 + Math.random() * .06; } else if (hc < s.length * 2) { inp.placeholder = up(s.slice(0, s.length * 2 - hc)) || ' '; hw = .028; } else { hc = 0; hi++; hw = .3; } } }
  });
  inp.addEventListener('focus', () => { inp.placeholder = 'Type any food'; });
  // it arrives turning
  seen(box, () => { on = true; to = 0; settled = -1; if (calm) pos = 0; else vel = 9; }, { at: .3 });
  return { ask, find, turnTo, get pos() { return pos; } };
}
