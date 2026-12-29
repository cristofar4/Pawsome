// Who took the photos. Everything from Wikimedia Commons is named here; the rest is on Unsplash.
const L = 'https://creativecommons.org/licenses/', LIC = { by2: ['CC BY 2.0', L + 'by/2.0/'], by3: ['CC BY 3.0', L + 'by/3.0/'], by4: ['CC BY 4.0', L + 'by/4.0/'], sa3: ['CC BY-SA 3.0', L + 'by-sa/3.0/'], sa4: ['CC BY-SA 4.0', L + 'by-sa/4.0/'], zero: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'], pd: ['Public domain', ''] };
// picture on this site, who it is, file on Commons, photographer, licence
export const photos = [
  ['face/frank', 'Frank', 'Short-haired-Dachshund.jpg', 'Igor Bredikhin', 'by3'],
];
const a = (u, t) => (u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t);
export const credits = () => photos.map(([img, who, f, by, l]) => `<li><span><img src="./img/${img}.webp" alt="" loading="lazy" decoding="async"></span><div><b>${who}</b><p>${a('https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f).replace(/%2C/g, ','), by)}, ${a(LIC[l][1], LIC[l][0])}</p></div></li>`).join('');
