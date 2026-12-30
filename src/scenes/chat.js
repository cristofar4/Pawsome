// The group chat, stepping out of a tilted wall of cards. Whatever the visitor types gets an answer about it: from
// Claude where the page can reach it (lib/mind.js), from the dogs' own brain everywhere else (lib/brain.js).
import { $, $$, Spring, calm, clamp, ease, el, goTo, lerp, onSize, pick, pointer, rand, seen, smooth, tick, touch, tween, view, wait } from '../lib/core.js';
import { reply } from '../lib/brain.js';
import { mind } from '../lib/mind.js';
import { bus, buzz, sound } from '../lib/play.js';
import { album, chips, hold, idle, poke } from '../data/chat.js';
import { icon } from '../data/icons.js';
import { face, staff } from '../data/staff.js';

const A = -24 * Math.PI / 180, ICON = { play: icon('play'), heart: 'M12 20S3.800 15 3.800 9.200A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8.200 2.200C20.200 15 12 20 12 20z' };
const bars = n => Array.from({ length: n }, (_, i) => `<i style="--h:${(24 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53 + n))).toFixed(0)}%"></i>`).join('');

export function chat() {
  const sec = $('#chat'), stage = $('#chat-stage'), wall = $('#wall'), tilt = $('.tilt', wall), cols = $$('.col', wall), phone = $('#phone'), log = $('#log'), form = $('#c-form'), inp = $('#c-in'), who = $('#c-who'), note = $('#c-note'), tips = $('#tips');
  let on = false, small = false, W = 1, H = 1, K = 1, mids = [], q = [], busy = false, last = 'olive', next = 2, part = [], rest = 1.6, quiet = 0, mood = '', moodT = 0, kick = 0, met = ''; const subtitle = who.textContent, n = {};

  const said = [['doug', 'Morning. Has anyone seen the vacuum cleaner?'], ['tank', 'No.'], ['doug', 'There’s a cable coming out of the flower bed, Tank.'], ['tank', 'That’s a root.'], ['radar', 'I HEARD THE DIGGING']], guest = {}; let call = null, waiting = 0;
  /* ---------- messages ---------- */
  log.scrollTop = 1e6; const down = () => log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
  function add(w, text, o = {}) {
    if (w) { said.push([w, text.replace(/^~/, '')]); if (said.length > 40) said.shift(); }
    const li = el('li', !w ? 'sys' : `m${w === 'you' ? ' you' : ''}${w === last && w !== 'you' && !o.pic ? ' same' : ''} new`); if (!w) li.textContent = text; else { const vn = text[0] === '~', shout = !vn && text.length < 34 && text === text.toUpperCase() && /[A-Z]{3}/.test(text); if (shout && w !== 'you') li.classList.add('loud');
      if (w !== 'you') { li.innerHTML = face(w) + `<div><b>${staff[w].n}</b></div>`; } const d = w === 'you' ? li : li.lastChild; if (o.pic) { const i = el('img', 'snap'); i.src = `./img/wall/${o.pic}.webp`; i.alt = ''; d.append(i); } if (vn) { const v = el('div', 'voice', `<button class="play" type="button" data-do="play" aria-label="Play">${ICON.play}</button><span class="wave">${bars(20)}</span><p>Voice note</p>`); v.dataset.id = w; v.dataset.says = text.slice(1); d.append(v); } else { const p = el('p'); p.textContent = text; d.append(p); } }
    const old = $('.wait', log); if (old && w !== 'you') old.remove(); log.append(li); if (w === 'you' && old) log.append(old); while (log.children.length > 70) log.firstChild.remove(); last = w || last; if (!w) last = ''; down(); if (w && w !== 'you') sound(Math.random() < .4 ? 'bark' : 'pop', staff[w].f); else sound('pop');
  }
  const typing = w => { $('.wait', log)?.remove(); if (!w) return; const li = el('li', `m wait new${w === last ? ' same' : ''}`, face(w) + `<div><b>${staff[w].n}</b><p><i></i><i></i><i></i></p></div>`); log.append(li); down(); who.textContent = `${staff[w].n} is typing…`; };
  async function pump() {
    if (busy) return; busy = true;
    while (q.length) { const [w, text, fast, o] = q.shift(), id = q.id; if (!on) await wait(400); if (w && !fast) { typing(w); await wait(calm ? 200 : Math.min(1700, 420 + text.length * 26)); } else await wait(fast ? rand(110, 260) : 520); if (id !== q.id) { $('.wait', log)?.remove(); continue; } add(w, text, o); who.textContent = subtitle; }
    who.textContent = subtitle; busy = false; rest = part.length ? rand(.5, 1.8) : rand(5, 9); if (performance.now() < quiet) quiet = performance.now() + 15e3;
  }
  const push = (list, fast) => { for (const l of list) q.push([l[0], l[1], fast, l[2]]); pump(); }, clear = () => { q.length = 0; q.id = (q.id || 0) + 1; part = []; quiet = performance.now() + 20e3; };
  // the visitor writes: moods and facts come from the dogs' own brain at once, everything else is worth thinking about
  function send(text) {
    text = text.trim().slice(0, 240); if (!text) return ''; call?.abort(); call = null; clear(); add('you', text); inp.value = ''; buzz(8); used(text); const r = reply(text, guest); if (r.mood) setTimeout(() => feel(r.mood), 380);
    if (mind.on && !r.mood && !/^(care|eat|sum|time|day|mine|link|marks|dots)$/.test(r.kind)) live(r.lines); else push(r.lines, r.mood === 'mad'); return r.mood || r.kind;
  }
  async function live(local) {
    const me = call = new AbortController(), pool = [...new Set([local[0][0], 'doug', 'pickles', 'olive', 'tank'].filter(Boolean))]; let got = 0, turn = 0; waiting = 1; const show = () => { if (call !== me || got) return; if (busy) { setTimeout(show, 150); return; } typing(pool[turn++ % pool.length]); }; show();
    const spin = setInterval(show, 2600), slow = setTimeout(() => { if (call === me && !got) { typing(); add(...pick(hold)); setTimeout(show, 900); } }, 9000), late = setTimeout(() => me.abort(), 32000); note.hidden = false;
    await mind.think(said.slice(-22), (id, t) => { if (call !== me) return; if (!got++) { clearInterval(spin); typing(); } push([[id, t]]); }, me.signal); clearInterval(spin); clearTimeout(slow); clearTimeout(late); if (call !== me) return; call = null; waiting = 0; if (!got) { typing(); push(local); note.hidden = !mind.on; }
  }
  const nice = { cheese: ['olive', 'Lock the fridge.'], squirrel: ['miso', 'DID SOMEONE SAY SQUIRREL'], vacuum: ['radar', 'We do not speak of it.'], hats: ['radar', 'Finally. Somebody who gets it.'], bath: ['cloud', 'nobody told me there were baths'] };
  bus.on('hired', ({ name, job, weak }) => { met = name; clear(); push([['', `Hank added ${name}`], ['hank', `New ${job}. Be nice.`], ['biscuit', `hello ${name} i love you`], nice[weak], ['doug', 'Number 15 already? Who is paying for this?']].filter(Boolean)); });
  const toPhone = () => goTo(stage, phone.offsetTop - (small ? 0 : phone.offsetHeight / 2) - 90);   // from the layout: until it slides in, the card itself hangs lower
  form.addEventListener('submit', e => { e.preventDefault(); send(inp.value); }); tips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) send(b.textContent); });
  // suggestions: a used one makes room for the next
  let nextTip = 0; const tip = () => { if (nextTip >= chips.length) return; const b = el('button', nextTip > 4 ? 'new' : ''); b.type = 'button'; b.textContent = chips[nextTip++]; tips.append(b); }, used = t => { const b = $$('button', tips).find(b => b.textContent === t); if (b) { b.remove(); tips.scrollTo({ left: 0, behavior: 'smooth' }); tip(); } }; for (let i = 0; i < 5; i++) tip();

  /* ---------- moods: what a word does to the whole wall ---------- */
  function feel(m) {
    sec.classList.remove('mad', 'hide', 'look', 'look2', 'jump'); mood = m; moodT = { mad: 5.2, hide: 6.4, look: 3.4, jump: 1.8 }[m] || 0;
    if (m === 'mad') { sec.classList.add('mad'); buzz([20, 40, 20, 40, 60]); for (let i = 0; i < 16; i++) setTimeout(() => sound(pick(['bark', 'yip', 'bark', 'boof'])), i * 170); bus.emit('walk'); }
    if (m === 'hide') { sec.classList.add('hide'); sound('whoosh'); } if (m === 'look') { sec.classList.add('look'); setTimeout(() => sec.classList.contains('look') && (sec.classList.remove('look'), sec.classList.add('look2')), 1500); ang.v += 1.1; }
    if (m === 'jump') hopAll(); if (m === 'hearts') { const r = phone.getBoundingClientRect(), s = stage.getBoundingClientRect(); for (let i = 0; i < 18; i++) setTimeout(() => puff(r.left - s.left + rand(r.width), r.top - s.top + r.height * .8), i * 70); }
  }
  const hopFace = f => { if (!f) return; f.classList.remove('jig'); void f.offsetWidth; f.classList.add('jig'); setTimeout(() => f.classList.remove('jig'), 650); }, hopAll = () => $$('.face', wall).forEach(f => setTimeout(() => hopFace(f), rand(500)));
  function puff(x, y) { const s = rand(20, 42), e = el('i', 'puff', `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="${ICON.heart}" fill="${pick(['#f2a541', '#0a0b0d', '#f2a541'])}"/></svg>`), dx = rand(-50, 50), up = rand(150, 300), w = rand(2, 5); stage.append(e); tween(rand(1.1, 1.9), (k, t) => { e.style.transform = `translate(${x + dx * k + Math.sin(t * w * 2) * 12 - s / 2}px,${y - up * k}px) scale(${smooth(0, .15, t)})`; e.style.opacity = 1 - t ** 3; }).then(() => e.remove()); }
  let yapE = null; function yap(f, text) { yapE?.remove(); const e = yapE = el('div', 'yap'); e.textContent = text; stage.append(e); const s = stage.getBoundingClientRect(), r = f.getBoundingClientRect(), x = clamp(r.left + r.width * .62 - s.left, 10, s.width - e.offsetWidth - 10), y = Math.max(r.top - s.top - e.offsetHeight - 2, 98 - s.top); tween(.42, k => { e.style.transform = `translate(${x}px,${y}px) scale(${k})`; }, ease.back); setTimeout(() => { e.style.transition = 'opacity .25s'; e.style.opacity = 0; setTimeout(() => e.remove(), 260); }, 1500 + text.length * 34); }

  /* ---------- the wall works too ---------- */
  function play(v) {
    if (v.busy) return; v.busy = true; const b = $$('.wave i', v), p = $('p', v), id = v.dataset.id, f = staff[id].f, face_ = $('.face', v) || v.closest('.m')?.querySelector('.face'); let k = -1, beat = 0; p.textContent = 'Woof. Woof woof.'; hopFace(face_);
    tween(calm ? .1 : 2.4, (_, t) => { const i = Math.min(b.length - 1, Math.floor(t * b.length)); if (i === k) return; k = i; b.forEach((x, j) => { x.classList.toggle('p', j <= i); x.classList.toggle('here', Math.abs(j - i) < 2); }); if (i >= beat) { beat = i + 5 + rand(3); sound('bark', f); hopFace(face_); } }, t => t).then(() => { v.busy = false; b.forEach(x => x.classList.remove('here')); p.innerHTML = `Translation: &ldquo;${v.dataset.says}&rdquo;`; if (v.closest('#log')) down(); setTimeout(() => b.forEach(x => x.classList.remove('p')), 900); });
  }
  function share(img, id) { const [w, text] = album[id], r = img.getBoundingClientRect(), t = log.getBoundingClientRect(), g = img.cloneNode(); g.className = 'flypic'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px'; g.style.objectFit = 'cover'; document.body.append(g); sound('whoosh'); const s = 200 / r.width; tween(.72, (k, u) => { g.style.transform = `translate(${lerp(r.left, t.left + 50, k)}px,${lerp(r.top, t.bottom - 220, k) - Math.sin(Math.PI * u) * 60}px) scale(${lerp(1, s, k)}) rotate(${lerp(-24, 0, k)}deg)`; g.style.opacity = 1 - smooth(.86, 1, u); }, ease.io).then(() => { g.remove(); clear(); add(w, text, { pic: id }); rest = 4; }); }
  const DO = {
    bark(b, id) { const f = b.closest('.card').querySelector('.face'); sound(id === 'moose' ? 'boof' : 'bark', staff[id].f); hopFace(f); yap(f, id === 'moose' ? 'WOOF.' : 'Woof. Happy?'); kick = 1; }, sniff(b, id) { const f = b.closest('.card').querySelector('.face'); hopFace(f); yap(f, pick(['You smell like bread.', 'You petted another dog.', 'Lunch was fish.', 'New soap. Why?'])); },
    like(b) { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); if (v) { const r = b.getBoundingClientRect(), s = stage.getBoundingClientRect(); for (let i = 0; i < 7; i++) puff(r.left - s.left + 14, r.top - s.top); sound('pop'); buzz(8); } }, hearts() { feel('hearts'); sound('pop'); }, woofs() { clear(); push([['biscuit', 'ball'], ['biscuit', 'ball'], ['miso', 'BALL'], ['biscuit', 'ball'], ['cloud', 'ball'], ['doug', 'Ball.']], true); hopAll(); },
    share(b) { const c = b.closest('.card'); share($('img', c), c.dataset.pic); }, play(b) { play(b.closest('.voice')); }, home() { goTo('#top'); }, look() { inp.focus({ preventScroll: true }); toPhone(); }, ring(b) { sound('ding'); b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(18deg)' }, { transform: 'rotate(-15deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(0)' }], { duration: 620 }); hopAll(); clear(); push([['radar', 'WHO IS IT']], true); }, anyone() { const f = pick($$('button.face', wall).filter(f => f.offsetParent)); jab(f); },
    'cat-yes'(b) { const c = b.closest('.card'); $('p', c).textContent = 'is in the group now'; $$('.btn', c).forEach(x => x.remove()); feel('look'); clear(); push([['', 'You let The Cat in'], ['miso', 'WHO LET HIM IN'], ['radar', 'I HEAR PURRING'], ['doug', 'Who has admin rights here?'], ['biscuit', 'hello cat i love you'], ['', 'The Cat pushed Doug off the table'], ['doug', 'I saw that coming.']], true); }, 'cat-no'(b) { const c = b.closest('.card'); $('p', c).textContent = 'will remember this'; $$('.btn', c).forEach(x => x.remove()); clear(); push([['doug', 'Good human.'], ['biscuit', 'i wanted to meet him']]); },
    run(b) { const f = b.closest('.card').querySelector('.face'); yap(f, 'Other side.'); f.animate([{ transform: 'none' }, { transform: 'translateX(420px) rotate(20deg)', offset: .4 }, { transform: 'translateX(-420px) rotate(-10deg)', offset: .401 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }); sound('whoosh'); $('h3+p', b.closest('.card')).textContent = 'was behind you'; },
  };
  const jab = f => { const id = f.dataset.who, l = poke[id]; n[id] = (n[id] ?? -1) + 1; const t = l[n[id] % l.length]; const ic = f.classList.contains('face') ? f : $('.face', f); hopFace(ic); yap(ic, t); sound('bark', staff[id].f); buzz(8); $('em', f)?.remove(); };
  sec.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.closest('#tips') || b.closest('form')) { const im = e.target.closest('.post > img'); if (im) share(im, im.parentElement.dataset.pic); return; } if (b.dataset.do) DO[b.dataset.do](b, b.dataset.id); else if (b.dataset.pic) share($('img', b), b.dataset.pic); else if (b.dataset.who) jab(b); });

  /* ---------- movement ---------- */
  const ang = new Spring(0, 40, 7), rx = new Spring(0, 30, 8), ry = new Spring(0, 30, 8), out = new Spring(calm ? 1 : 0, 46, 8.5), Y = cols.map(() => new Spring(0, 60, 7)), rect = { t: 0 };
  onSize(() => { small = innerWidth <= 820; W = wall.clientWidth; H = wall.clientHeight; K = small ? clamp(W / 500, .72, 1.1) : clamp(W / 1440, .72, 1.6); const c = Math.cos(-A), s = Math.sin(-A), hw = W / 2 / K, hh = H / 2 / K; mids = cols.map((_, i) => { const x = cols[i].offsetLeft + 153 - tilt.clientWidth / 2, lo = [], hi = []; for (const [sx, sy, dx, dy] of [[-hw, -hh, 1, 0], [-hw, hh, 1, 0], [-hw, -hh, 0, 1], [hw, -hh, 0, 1]]) { const den = dx * c - dy * s; if (Math.abs(den) < .01) continue; const u = (x - (sx * c - sy * s)) / den, X = sx + dx * u, Z = sy + dy * u; if (X >= -hw - 1 && X <= hw + 1 && Z >= -hh - 1 && Z <= hh + 1) lo.push(X * s + Z * c); } return lo.length > 1 ? (Math.min(...lo) + Math.max(...lo)) / 2 : 0; }); });
  // on a wide window the wall is bigger than its place: no card may slide under the heading, so every column has a highest point
  let lows = []; const floors = () => {
    if (small) { lows = []; return; } const S = stage.getBoundingClientRect(), c = Math.cos(A), s = Math.sin(A), words = [...$('.chat-head', sec).children].map(e => { const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(); return [b.right - S.left + 28, b.bottom - S.top + 22]; });
    lows = cols.map(col => { const h = col.offsetHeight, m = col.offsetLeft + 153 - tilt.clientWidth / 2, free = t => { const v = t - h / 2; for (let u = m - 153; u <= m + 153; u += 9) { const X = W / 2 + K * (u * c - v * s), Z = H / 2 + K * (u * s + v * c); if (words.some(w => X < w[0] && Z < w[1])) return false; } return true; }; let t = -h; while (t < h && !free(t)) t += 4; return t; });
  };
  const soft = d => (d > 110 ? d : 30 * Math.log(1 + Math.exp(d / 30))), place = (i, y) => (lows[i] === undefined ? y : lows[i] + soft(y - lows[i])); onSize(floors); document.fonts?.ready.then(floors);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) floors(); }, { rootMargin: '-8% 0px' }).observe(stage); seen(phone, () => { out.to = 1; mind.wake(); setTimeout(() => sound('whoosh'), 80); }, { at: small ? .2 : .35 });
  tick((dt, t) => {
    if (!on) return; const r = stage.getBoundingClientRect(), p = (r.top + r.height / 2 - view.h / 2) / (r.height / 2 + view.h / 2); moodT -= dt; if (mood && moodT <= 0) { mood = ''; sec.classList.remove('mad', 'hide', 'look', 'look2'); }
    if (mood === 'mad' && Math.random() < dt * 14) { Y[(Math.random() * 5) | 0].v += rand(-900, 900); ang.v += rand(-.5, .5); } if (kick) { ang.v += .35; Y.forEach(y => { y.v += rand(-260, 260); }); kick = 0; }
    ang.step(dt); out.step(dt); const px = !touch && t - pointer.at < 6 ? (pointer.x / view.w - .5) : 0, py = !touch && t - pointer.at < 6 ? (pointer.y / view.h - .5) : 0; rx.to = -py * 5; ry.to = px * 6; rx.step(dt); ry.step(dt);
    if (!calm) { tilt.style.transform = `rotateX(${rx.x.toFixed(2)}deg) rotateY(${ry.x.toFixed(2)}deg) scale(${K.toFixed(3)}) rotate(${(-24 + ang.x * 6).toFixed(3)}deg)`; cols.forEach((c, i) => { const s = Y[i]; s.step(dt); c.style.transform = `translateY(${place(i, mids[i] + p * (i % 2 ? 190 : -190) + s.x).toFixed(1)}px)`; }); } else { tilt.style.transform = `scale(${K}) rotate(-24deg)`; cols.forEach((c, i) => { c.style.transform = `translateY(${place(i, mids[i]).toFixed(1)}px)`; }); }
    const o = out.x, sh = mood === 'mad' ? Math.sin(t * 46) * 2.2 : 0; phone.style.transform = small ? `translateY(${((1 - o) * 70).toFixed(1)}px) rotate(${((1 - o) * -10 + sh * .3).toFixed(2)}deg)` : `translate(${sh.toFixed(1)}px,-50%) translateY(${((1 - o) * 60).toFixed(1)}px) rotate(${((1 - o) * -24 + sh * .25).toFixed(2)}deg) scale(${(.74 + .26 * o).toFixed(3)})`;
    if (!busy && !q.length && !waiting && !document.hidden && o > .7 && performance.now() > quiet) { rest -= dt; if (rest < 0 && !(document.activeElement === inp && inp.value)) { if (!part.length) part = idle[next++ % idle.length].slice(); push([part.shift()]); } }
  });
  return { send, feel, add, get busy() { return busy; } };
}
