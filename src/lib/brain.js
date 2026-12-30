// The dogs' own brain: takes any sentence and returns an answer about it. No network, nothing leaves the page.
// Order: serious things, the dog who is not scared, food, sums and clocks, known words, then the shape of the sentence itself.
import { after, ask, big, care, fear, metyou, named, odd, recall, say, talk, tiny } from '../data/talk.js';
import { foods, WORD } from '../data/foods.js';

const up = s => s.charAt(0).toUpperCase() + s.slice(1), norm = s => s.toLowerCase().replace(/[’`]/g, '\'').replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set(('a an the this that these those some any every each all both no not my your ur his her its our their mine yours i me you u we us he him she it they them who whom whose what which when where why how is am are was were be been being do does did doing done have has had having can could will would shall should may might must of in on at to from by for with without about into onto over under after before between and or but so if then than as because while just very really too also only even still already again ever never always now today tonight tomorrow yesterday here there up down out off away back please pls lol ok okay oh ah hey hi hello yes no maybe thing things stuff something anything nothing everything someone anyone everyone everybody nobody one two lot lots much many more most less few im i\'m ive i\'ve ill i\'ll id i\'d dont don\'t cant can\'t wont won\'t isnt isn\'t arent aren\'t didnt didn\'t doesnt doesn\'t wasnt wasn\'t youre you\'re whats what\'s thats that\'s its it\'s lets let\'s gonna wanna gotta got get gets getting go goes going went come comes came coming make makes made making take takes took say says said tell tells told ask asks asked think thinks thought know knows knew see sees saw look looks looked want wants wanted need needs needed like likes liked love loves loved hate hates hated feel feels felt give gives gave put use used try tried let keep kept start stop wish hope guess mean means bring brought buy bought find found show shows seem seems try trying been because guys abeg dey una wey sef oga pls plz kind sort bit actually basically literally honestly probably maybe right wrong happen happens happened happening explain describe define don na dem e o ooo sha jare jor abi shey omo ehn matter tell called yesterday').split(' '));
const DET = { my: 'your', our: 'your', your: 'my', ur: 'my', his: 'his', her: 'her', their: 'their', a: 'a', an: 'an', the: 'the', this: 'the', that: 'the', these: 'the', those: 'the' };
const FLIP = { i: 'you', me: 'you', my: 'your', mine: 'yours', myself: 'yourself', am: 'are', 'i\'m': 'you’re', im: 'you’re', 'i\'ve': 'you’ve', 'i\'ll': 'you’ll', we: 'you', our: 'your', us: 'you', you: 'me', your: 'my', ur: 'my', yours: 'mine', u: 'me' };

/** the thing a sentence is about: the best run of words that are not glue */
export function thing(text) {
  const raw = text.replace(/[’`]/g, '\'').split(/\s+/).map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean), shout = text === text.toUpperCase(), runs = []; let run = null;
  raw.forEach((w, i) => { const k = w.toLowerCase(); if (STOP.has(k) || k.length < 2) { run = null; return; } if (!run || run.w.length === 3) runs.push(run = { w: [], d: DET[(raw[i - 1] || '').toLowerCase()], i }); run.w.push(shout || (i === 0 && w.length > 1 && w.slice(1) === w.slice(1).toLowerCase()) ? k : w); });
  if (!runs.length) return ''; const n = raw.length, score = r => (r.d ? 2.2 : 0) + r.w.length * .35 + (/^\p{Lu}/u.test(r.w[0]) ? 1.2 : 0) - (/^dogs?$/i.test(r.w.join(' ')) ? 1.5 : 0) + r.i / n * 1.1 - (/(ing|ed|ly)$/.test(r.w[0]) && r.w.length === 1 ? 1.3 : 0);
  const b = runs.reduce((a, r) => (score(r) > score(a) ? r : a)); return ((b.d ? b.d + ' ' : '') + b.w.join(' ')).slice(0, 44);
}
/** "my car" from them is "your car" from us */
export const flip = s => s.split(/\s+/).map(w => FLIP[w.toLowerCase().replace(/’/g, '\'')] || w).join(' ');

/* ---------- small helpers with one right answer ---------- */
const singular = q => q.replace(/(ies|es|s)$/, m => (m === 'ies' ? 'y' : ''));
export function food(q) {
  q = norm(q).replace(/^(a|an|some|the|raw|cooked|plain|my|your|little|bit of|piece of|of)\s+/g, ''); if (q.length < 3) return null; const all = f => [norm(f.n), ...f.a.map(norm)];
  return foods.find(f => all(f).some(n => n === q || n === singular(q))) || foods.flatMap(f => all(f).filter(n => n.length > 3 && new RegExp(`\\b${n}\\b`).test(q)).map(n => [n.length, f])).sort((a, b) => b[0] - a[0])[0]?.[1] || null; // the longest name wins: fried rice is not plain rice
}
function sum(text) {
  const s = text.toLowerCase().replace(/\bplus\b/g, '+').replace(/\bminus\b/g, '-').replace(/\b(times|multiplied by)\b/g, '*').replace(/\b(divided by|over)\b/g, '/').replace(/[×x](?=\s*[\d(])/g, '*').replace(/÷/g, '/').replace(/,(?=\d{3})/g, ''), m = s.match(/[-(]?\s*\d[\d.\s()+\-*/%^]*[\d)]/);
  if (!m || !/\d\s*\)?\s*[-+*/%^]\s*\(?\s*-?\d/.test(m[0]) || /\d{4}-\d\d?-\d/.test(m[0])) return null; const t = m[0].match(/\d+\.?\d*|[-+*/%^()]/g); let i = 0, bad = false;
  const atom = () => { const k = t[i++]; if (k === '(') { const v = low(); if (t[i++] !== ')') bad = true; return v; } if (k === '-') return -atom(); const v = parseFloat(k); if (Number.isNaN(v)) bad = true; return v; }, pow = () => { const a = atom(); if (t[i] === '^') { i++; return a ** pow(); } return a; };
  const high = () => { let a = pow(); while ('*/%'.includes(t[i]) && t[i]) { const o = t[i++], b = pow(); a = o === '*' ? a * b : o === '/' ? a / b : a % b; } return a; }, low = () => { let a = high(); while (t[i] === '+' || t[i] === '-') a = t[i++] === '+' ? a + high() : a - high(); return a; };
  const v = low(); return bad || i < t.length || Number.isNaN(v) ? null : Number.isFinite(v) ? String(+v.toFixed(4)) : 'Infinity';
}
const EMO = /^[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f\s!?.]+$/u, PIDGIN = /\bnepa\b|\bdon (take|come|go|finish|die|chop|spoil|reach|tire)\b|\b(abeg|wetin|dey|una|wahala|oga|sabi|comot|chop|no be|wey|sef|omo|shey|abi|how far|e don|don dey|make we|na so|na me|na you|na him|pikin|gist|japa|sapa|ehn|oya|biko|nko)\b/i;
const mash = s => { const w = s.toLowerCase().replace(/[^a-z]/g, ''); return !/\s\S+\s/.test(s) && w.length > 4 && (/[bcdfghjklmnpqrstvwxz]{5,}/.test(w) || /asdf|sdfg|dfgh|fghj|hjkl|qwer|wert|zxcv|xcvb/.test(w) || !/[aeiouy]/.test(w)); };

/** ctx is this visitor's memory: { name, used, topics, wait } */
export function reply(text, ctx = {}, now = new Date()) {
  text = text.trim().replace(/\s+/g, ' '); ctx.used ??= {}; ctx.topics ??= []; ctx.n = (ctx.n || 0) + 1;
  const low = text.toLowerCase().replace(/[’`]/g, '\''), bare = low.replace(/^[¿¡\s]+|[\s!?.,]+$/g, ''), letters = text.replace(/[^\p{L}]/gu, ''), shout = letters.length > 3 && letters === letters.toUpperCase() && letters !== letters.toLowerCase(), q = /\?\s*$/.test(text) || /^(who|what|when|where|why|how|which|can|could|will|would|do|does|did|are|is|am|should|shall|has|may|explain|describe|define|tell me about|what about|how about)\b/.test(low);
  let x = thing(text), extra = {}, mood = '', kind = '', wait = ctx.wait, out = null; ctx.wait = '';
  const from = (key, list) => { if (!x && key[1] === '-') { const plain = list.filter(l => !l.some(([, t]) => /\{(x|X|XX)\}/.test(t))); if (plain.length) { list = plain; key += '0'; } } let left = (ctx.used[key] || []).filter(i => i < list.length); if (!left.length) left = list.map((_, i) => i); const at = (Math.random() * left.length) | 0, i = left.splice(at, 1)[0]; ctx.used[key] = left; kind = key; return list[i]; };
  const rule = (list, k) => { for (const [key, re, lines, m, w] of list) if (re.test(low)) { const hit = low.match(re)[0].trim(); if (!x || k) x = x || hit; mood = m || ''; ctx.wait = w || ''; extra.hit = hit; return from(key, lines); } return null; };
  const speak = (lines, o = {}) => { const X = o.x ?? (x || 'that'), v = { x: X, X: up(X), XX: X.toUpperCase(), name: ctx.name || 'you', NAME: (ctx.name || 'you').toUpperCase(), old: ctx.topics[0] || 'that', ...o }; return lines.map(([w, t]) => [w, t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '')]); };

  for (const k of ['human', 'dog']) if (care[k][0].test(low)) return { lines: care[k][1][0], mood: '', kind: 'care' };
  // an answer to something a dog asked
  if (wait && after[wait]) { const a = after[wait].find(([re]) => re.test(low)); if (a && low.split(' ').length < 9) { out = speak(from('after-' + wait, a[1])); } }
  if (!out && !letters && !/\d/.test(text) && !/\p{Extended_Pictographic}/u.test(text)) out = speak(from(/!/.test(text) ? 'marks' : 'dots', odd[/!/.test(text) ? 'marks' : 'dots']));
  if (!out && /\S+@\S+\.\S+|(\+?\d[\d ()-]{8,}\d)/.test(text)) out = speak(from('mine', odd.mine));
  if (!out && /https?:|www\.|\b[\w-]+\.(com|net|org|ng|io|co|app|dev)\b/i.test(text)) out = speak(from('link', odd.link));
  // names
  if (!out) { const m = text.match(/\b(?:my name(?:'s|’s| is)|call me|i am called|name is|this is)\s+([\p{L}][\p{L}'-]{1,15})\b/iu) || text.match(/^(?:[Ii]['’]?m|[Ii] am)\s+(\p{Lu}\p{Ll}{1,14})[.! ]*$/u); if (m && !STOP.has(m[1].toLowerCase()) && !/^(happy|sad|tired|hungry|bored|angry|sick|fine|good|back|here|home|sorry|ready|lost|late|new|busy)$/i.test(m[1])) { ctx.name = up(m[1]); out = speak(from('metyou', metyou)); mood = 'jump'; } }
  // the dog who is not scared
  if (!out) { const e = rule(fear); if (e) out = speak(e); }
  // food
  if (!out && !(q && /\w\s+or\s+\w/.test(low) && !/\b(safe|poison|toxic)\b/.test(low))) {
    const eat = low.match(/\b(?:eat|eating|have|drink|give|feed|taste|chew|share)\b\s*(?:him|her|my dog|the dog|a dog|dogs?|you|them|us)?\s*(?:a|an|some|the|any)?\s*([a-z' -]{3,40})/), may = low.match(/\bis\s+(?:a |an |the )?([a-z' -]{3,30}?)\s+(?:safe|ok|okay|bad|good|poison\w*|toxic|dangerous|healthy)\b/), asks = /\b(can|could|may|should|is it|allowed|safe|bad for|good for|poison|toxic)\b/.test(low), known = food(eat?.[1] || may?.[1] || (low.split(' ').length < 3 ? low : '')) || (asks && food(low));
    if (known && (asks || low.split(' ').length < 3)) { kind = 'eat'; const no = known.v === 0; out = [['olive', `${known.n}: ${WORD[known.v].toLowerCase()} ${known.t}`]]; if (known.vet) out.push(['doug', 'And if it’s already gone down: call a vet. Now, not after the match.']); else out.push(no ? ['biscuit', 'i was asking for a friend'] : known.v === 1 ? ['miso', 'SO THAT’S A YES'] : ['cloud', 'olive always gets the fun job']); }
    else if (eat && asks && /\b(eat|eating|feed|taste|chew)\b/.test(low) && x) { kind = 'eat'; const f = thing(eat[1]) || x; out = [['olive', `${up(f)}? It isn’t in my book. Ask a vet before you share it.`], ['biscuit', 'put it in the book. with a photo of me']]; x = f; }
  }
  // something he should not have had, already gone: no jokes
  if (/\b(ate|eaten|swallowed|chewed|licked|drank|stole|finished)\b/.test(low) && !/^(i|we)\b|\bi (ate|drank|finished)\b/.test(low)) { const f = food(low); if (f && (f.vet || f.v === 0)) return { lines: [['olive', `${f.n}: never. ${f.t}`], ['olive', 'Call your vet now and tell them how much and when. Don’t wait to see if he’s fine.'], ['doug', 'Go. We’ll be here.']], mood: '', kind: 'care' }; }
  // sums, clocks
  if (!out) { const s = sum(text); if (s != null) out = speak(from('sum', odd.sum), { x: s }); }
  if (!out && /\bwhat('?s| is)?\s*(the\s*)?time\b|\btime is it\b/.test(low)) out = speak(from('time', odd.time), { x: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) });
  if (!out && /\bwhat\s*(day|date)\b|\bwhat('?s| is)\s*(the\s*|today'?s\s*)?(day|date)\b|\bwhich day\b/.test(low)) out = speak(from('day', odd.day), { x: now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }) });
  if (!out && /^[$€£₦]?\d+([.,:]\d+)*[%km]?$/.test(bare)) out = speak(from('number', odd.number), { x: bare });
  // words we know
  if (!out) { const t = tiny.findIndex(([re]) => re.test(bare)); if (t >= 0) out = speak(from('tiny' + t, tiny[t][1])); }
  if (!out && !rule(big)) { const f = low.split(' ').length > 2 && !/\b(colou?r|laptop|phone|music|series)\b/.test(low) && food(low); if (f) { kind = 'meal'; x = f.n; const n = f.n.toLowerCase(); out = speak(from('meal', [[['biscuit', `${n}? are you going to finish that`], ['olive', `For dogs: ${WORD[f.v].toLowerCase()} ${f.t}`]], [['olive', `${f.n}, for dogs: ${WORD[f.v].toLowerCase()} ${f.t}`], ['biscuit', f.v > 1 ? `i heard yes. i always hear yes` : `i only wanted to hold the ${n}`]], [['doug', `You had to say ${n}. Now look at him.`], ['biscuit', 'im fine. im just standing here. next to you'], ['olive', `${up(WORD[f.v].toLowerCase())} ${f.t}`]]])); } }
  if (!out) { const r = rule(big) || rule(talk, 1); if (r) out = speak(r, { X: up(/^(naija|sport|dogs)$/.test(kind) ? extra.hit.replace(/^\w/, c => c.toUpperCase()) : x || extra.hit) }); }
  if (!out && EMO.test(text)) out = speak(from(/\ud83d\udd25/.test(text) ? 'fire' : /[\ud83d][\udc36\udc15\udc29\udc3e]|\ud83e\uddae/.test(text) ? 'dogface' : 'emoji', odd[/\ud83d\udd25/.test(text) ? 'fire' : /[\ud83d][\udc36\udc15\udc29\udc3e]|\ud83e\uddae/.test(text) ? 'dogface' : 'emoji']));
  if (!out && mash(text)) out = speak(from('mash', odd.mash));
  if (!out && PIDGIN.test(low)) out = speak(from('pidgin', x ? odd.pidgin : odd.pidgin.slice(0, 1)), { x: x || 'this', X: up(x || 'this') });
  // the shape of the sentence
  if (!out && q) {
    const or = text.match(/^(.*?)\s+or\s+(.*?)[?!.\s]*$/i); let A = or && (thing(or[1].split(/[,:]/).pop()) || ''), B = or && (thing(or[2]) || '');
    if (or && A && B) { const last = A.split(' '); if (last.length > 2) A = last.slice(-2).join(' '); if (Math.random() < .5) [A, B] = [B, A]; out = speak(from('q-or', ask.or), { a: A, b: B, A: up(A), B: up(B), AA: A.toUpperCase() }); }
    else { const k = /^what if\b|^wh?at would\b|^imagine\b/.test(low) ? 'whatif' : /^(what|wetin)('?s| is| are| was| were)?\b(?!.*\b(you|u|your)\b)/.test(low) || /\btell me about|\bmeaning of|\bdefine\b|\bexplain\b/.test(low) ? 'whatis' : /^who/.test(low) ? 'who' : /^where/.test(low) ? 'where' : /^when/.test(low) ? 'when' : /^why/.test(low) ? 'why' : /^how\s*(many|much|long|far|big)/.test(low) ? 'howmany' : /^how\s*(to|do|can|should|would)/.test(low) ? 'howto' : /\b(do (you|u) want to|(you|u) wanna|want to come|shall we|let'?s)\b/.test(low) ? 'wantto' : /^(can|could|will|would)\s*(you|u|we|i|they)\b/.test(low) ? 'can' : /\b(do|does|did)\s*(you|u|they|he|she)\s*(like|love|want|prefer|enjoy|hate)|\bfavou?rite/.test(low) ? 'like' : /^should\b|\bshould (i|we)\b/.test(low) ? 'should' : /^(is|are|am|do|does|did|has|have|was|were|will|may|shall)\b/.test(low) ? 'yesno' : 'any'; out = speak(from('q-' + k, ask[k])); }
  }
  if (!out) {
    const g = low.match(/\b(?:i'?m|i am|we'?re|we are)\s+(?:going|about|planning|trying|off)\s+(?:to|for)\s+(.{3,60})$/), am = low.match(/^(?:.*\b)?(?:i'?m|i am|am)\s+(?:a |an |the |so |very |really )?([\p{L}' -]{2,30})$/u);
    if (g) { const v = flip(g[1].replace(/[.!]+$/, '')); kind = 'say-going'; out = [['noodle', `${v}? wait for me`], ['noodle', 'im there already. where are you'], ['doug', 'Close the gate, both of you.']]; }
    else { const k = am ? 'iam' : /\bi\s*(hate|dislike|can'?t stand)|\bi (don'?t|do not) like\b/.test(low) ? 'hate' : /\bi\s*(\w+\s)?(love|like|enjoy|adore)\b/.test(low) ? 'love' : /\bi\s*(\w+\s)?(want|need|wish|would like|could use)\b/.test(low) ? 'want' : /\bi\s*('ve|have|got|own|bought|made|found|built|saw)\b/.test(low) ? 'have' : /\b(should|must|ought)\b/.test(low) ? 'should' : /^(you|u|you're|youre|ur)\b/.test(low) ? 'you' : x ? 'thing' : 'none', X = am ? am[1].trim() : null; out = speak(from('s-' + (x || X || k === 'should' || k === 'you' ? k : 'none'), say[x || X || k === 'should' || k === 'you' ? k : 'none']), X ? { x: X, X: up(X), XX: X.toUpperCase() } : {}); }
  }
  // manners: shouting is answered by Miso, long letters by whoever reads slowest, and somebody may remember an old topic
  if (shout && !/^(big|tiny|sum|marks)/.test(kind) && !mood && Math.random() < .7) out = [...speak(from('shout', odd.shout)), ...out.slice(0, 2)];
  else if (text.length > 170) out = [...speak(from('long', odd.long)), ...out];
  if (/^(q-|s-)/.test(kind) && ctx.topics[1] && Math.random() < .14) { const r = recall[(Math.random() * recall.length) | 0]; out = [...out.slice(0, 2), ...speak([r], { old: ctx.topics[1] })]; }
  else if (ctx.name && ctx.n - (ctx.said || 0) > 5 && !/metyou|care|food|grief|sad/.test(kind) && Math.random() < .2) { ctx.said = ctx.n; out = [...out, ...speak([named[(Math.random() * named.length) | 0]])]; }
  if (/^(q-|s-|pidgin|sport|naija|travel|car|school)/.test(kind) && x && x.length > 2 && !/[\d:/@]/.test(x) && x !== ctx.topics[0]) ctx.topics = [x, ...ctx.topics].slice(0, 5);
  return { lines: out, mood, kind };
}
