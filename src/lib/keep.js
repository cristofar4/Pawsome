// Saving a finished picture. On a phone it opens the share sheet, on a computer it downloads.
// Some browsers inside other apps, and pages inside a frame, may not save files: there the picture opens up, to press and hold.
import { $, el, lock, touch } from './core.js';
const boxed = (() => { try { if (self !== top) return true; } catch { return true; } return /Instagram|FBA[NV]|; wv\)|\bLine\/|TikTok|musical_ly|Snapchat|Twitter/i.test(navigator.userAgent); })();
function show(c, file, alt, back) {
  const href = URL.createObjectURL(file), d = el('dialog', 'print', `<img alt=""><p>Press and hold the picture to save it.</p><div class="row"><a class="btn amber">Save it</a><button class="btn" type="button">Close</button></div>`), a = $('a', d); $('img', d).src = c.toDataURL('image/jpeg', .93); $('img', d).alt = alt; a.href = href; a.download = file.name; a.file = file; document.body.append(d);
  const shut = () => { d.close(); d.remove(); lock(false); URL.revokeObjectURL(href); back?.focus({ preventScroll: true }); }; $('button', d).addEventListener('click', shut); d.addEventListener('cancel', e => { e.preventDefault(); shut(); }); d.addEventListener('click', e => { if (e.target === d) shut(); }); d.showModal(); lock(true);
}
/** keep(canvas, 'cup.png', 'what is on it', button to go back to) */
export async function keep(c, name, alt, back) {
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], name, { type: 'image/png' }); let sent = false;
  if (touch && !boxed && navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); sent = true; } catch (x) { sent = x.name === 'AbortError'; }
  if (!sent && boxed) show(c, file, alt, back); else if (!sent) { const u = URL.createObjectURL(blob), a = el('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9e3); }
}
