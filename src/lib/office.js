// Things on Hank's desk, drawn once: his laptop, the strap of the staff pass, the hologram, and the picture you can save.
const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const fade = (g, x0, y0, x1, y1, list) => { const q = g.createLinearGradient(x0, y0, x1, y1); list.forEach((c, i) => q.addColorStop(i / (list.length - 1), c)); return q; };
const BIG = s => `800 condensed ${s}px Sans, "Arial Narrow", sans-serif`, TEXT = (s, w = 400) => `${w} ${s}px Sans, system-ui, sans-serif`;
/** the mark: a tag on a ring */
export function mark(g, x, y, s, c, w = .11) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, -.36, .19, 0, 7); g.stroke(); g.beginPath(); g.roundRect(-.52, -.17, 1.04, .66, .15); g.fill(); g.restore(); }

export function lid() {
  const W = 1000, H = 640, [c, g] = make(W, H), p = new Path2D(); p.roundRect(5, 5, W - 10, H - 10, [46, 46, 12, 12]);
  g.fillStyle = fade(g, 0, 0, W * .9, H, ['#4b4d52', '#3a3c41', '#2c2e32', '#222428']); g.fill(p); g.save(); g.clip(p);
  g.fillStyle = fade(g, 150, 0, 760, H, ['#ffffff00', '#ffffff00', '#ffffff26', '#ffffff0a', '#ffffff00']); g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff55'; g.lineWidth = 5; g.stroke(p); g.fillStyle = '#0c0d0f'; g.fillRect(W * .13, H - 18, W * .74, 8); g.restore();
  g.strokeStyle = '#131417'; g.lineWidth = 2.5; g.stroke(p); mark(g, W / 2, 296, 128, '#f3f1ec', .12);
  // the asset label every office laptop has
  g.save(); g.translate(806, 520); g.rotate(-.015); g.fillStyle = '#f3f1ec'; g.beginPath(); g.roundRect(-128, -44, 256, 88, 9); g.fill(); g.fillStyle = '#0a0b0d'; g.textAlign = 'left'; g.font = TEXT(25, 600); g.fillText('Property of HR', -110, -8); g.font = TEXT(21); g.fillText('Do not pet', -110, 22); let x = 42, h = 9; while (x < 112) { h = (h * 1103515245 + 12345) >>> 0; const w = 2 + (h >>> 16) % 4; g.fillRect(x, 0, w, 28); x += w + 2 + (h >>> 20) % 3; } g.restore(); return c;
}
export function strap() {
  const W = 512, H = 64, [c, g] = make(W, H); g.fillStyle = '#0a0b0d'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff1f'; g.fillRect(0, 5, W, 2); g.fillRect(0, H - 7, W, 2);
  g.font = BIG(38); g.textBaseline = 'middle'; g.fillStyle = '#f3f1ec'; g.textAlign = 'center'; g.fillText('PAWSOME', 160, 34); mark(g, 384, 34, 30, '#f2a541', .13); return c;
}
export function foil(c) {
  const W = c.width, g = c.getContext('2d'), r = W / 2; g.clearRect(0, 0, W, W); g.save(); g.translate(r, r);
  const k = ['#f1efe9', '#c8d2d6', '#f6eddc', '#cfcbd8', '#e2e7e0', '#e9d6c2'], f = g.createConicGradient ? g.createConicGradient(.4, 0, 0) : fade(g, -r, -r, r, r, k); if (g.createConicGradient) for (let i = 0; i <= 18; i++) f.addColorStop(i / 18, k[i % 6]); g.fillStyle = f; g.beginPath(); g.arc(0, 0, r * .97, 0, 7); g.fill();
  g.strokeStyle = '#ffffffd9'; g.lineWidth = r * .018; g.beginPath(); g.arc(0, 0, r * .86, 0, 7); g.moveTo(r * .53, 0); g.arc(0, 0, r * .53, 0, 7); g.stroke();
  const t = 'VERY GOOD DOG  \u2022  VERY GOOD DOG  \u2022  '; g.font = BIG(r * .235); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0a0b0d'; for (let i = 0; i < t.length; i++) { g.save(); g.rotate(i / t.length * Math.PI * 2); g.fillText(t[i], 0, -r * .69); g.restore(); }
  mark(g, 0, 0, r * .52, '#0a0b0d', .12); g.restore(); return c;
}
/** a barcode only a dog can read */
export const bars = name => { let h = 7, x = 0, d = ''; for (const c of name + 'pawsome') h = (h * 33 + c.codePointAt(0)) >>> 0; while (x < 94) { h = (h * 1103515245 + 12345) >>> 0; const w = 1 + (h >>> 16) % 4, s = 1 + (h >>> 20) % 3; if (x + w > 96) break; d += `M${x} 0h${w}v34h-${w}z`; x += w + s; } return d; };

/** the pass on its strap, on amber: 1080 x 1350 */
export function poster(badge, sheet) {
  const W = 1080, H = 1350, [c, g] = make(W, H); g.fillStyle = '#f2a541'; g.fillRect(0, 0, W, H); g.fillStyle = '#0a0b0d'; g.textBaseline = 'alphabetic';
  g.font = BIG(400); const w = g.measureText('HIRED').width, s = (W - 110) / w; g.save(); g.translate(W / 2, 0); g.scale(s, s); g.textAlign = 'center'; g.fillText('HIRED', 0, 344 / s + 60 / s); g.restore();
  const bw = 610, bh = bw * badge.height / badge.width, x = W / 2, y = 226; g.save(); g.translate(x, y); g.rotate(.035);
  for (const s of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(-23, 0); g.lineTo(23, 0); g.lineTo(23 + s * 60, -330); g.lineTo(-23 + s * 60, -330); g.closePath(); g.fillStyle = '#0a0b0d'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#f2a541'; g.stroke(); g.clip(); g.rotate(-Math.PI / 2 + s * .18); g.drawImage(sheet, -20, -23, 368, 46); g.restore(); }
  const steel = fade(g, -30, 0, 30, 0, ['#77797d', '#f1f0ec', '#8b8d91']); g.fillStyle = steel; g.beginPath(); g.roundRect(-34, -34, 68, 40, 10); g.fill(); g.beginPath(); g.roundRect(-13, 0, 26, 62, 13); g.fill();
  g.shadowColor = '#0a0b0d66'; g.shadowBlur = 90; g.shadowOffsetY = 46; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-bw / 2, 40, bw, bh, 40); g.fill(); g.shadowColor = 'transparent'; g.save(); g.clip(); g.drawImage(badge, -bw / 2, 40, bw, bh); g.restore();
  g.fillStyle = '#d99236'; g.beginPath(); g.roundRect(-46, 58, 92, 19, 10); g.fill(); g.fillStyle = steel; g.beginPath(); g.roundRect(-13, 0, 26, 74, 13); g.fill(); g.restore();
  g.fillStyle = '#0a0b0d'; g.textAlign = 'left'; g.font = BIG(54); g.fillText('PAWSOME', 60, H - 58); g.font = TEXT(29); g.textAlign = 'right'; g.fillText('Dogs, taken seriously.', W - 60, H - 60); return c;
}
