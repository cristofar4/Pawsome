// The dogs. One list for the chat, the wall and the passes. c = the paper behind the portrait, f = how deep he barks.
export const staff = {
  doug: { n: 'Doug', job: 'Manager', c: '#d8d1c4', f: 200, seen: 'On your side of the bed' },
  tank: { n: 'Tank', job: 'Head of Security', c: '#e9b364', f: 110, seen: 'Watching the cupboard' },
  miso: { n: 'Miso', job: 'Screaming', c: '#b9c1c2', f: 430, seen: 'Under the car' },
  olive: { n: 'Olive', job: 'Food safety', c: '#c9cdc0', f: 300, seen: 'In the kitchen' },
  biscuit: { n: 'Biscuit', job: 'Front desk', c: '#a9b6c1', f: 235, seen: 'At the window' },
  frank: { n: 'Frank', job: 'Logistics', c: '#d9cfc0', f: 350, seen: 'In two rooms at once' },
  radar: { n: 'Radar', job: 'Listening', c: '#cdbfb2', f: 520, seen: 'He heard you looking' },
  pickles: { n: 'Pickles', job: 'Research', c: '#cfccc4', f: 380, seen: 'Under the table, thinking' },
  moose: { n: 'Moose', job: 'Heavy lifting', c: '#c4b7a6', f: 120, seen: 'On your sofa. All of it.' },
  cloud: { n: 'Cloud', job: 'Hair', c: '#7d8790', f: 280, seen: 'On your black trousers' },
  bingo: { n: 'Bingo', job: 'Outside', c: '#aeb7a4', f: 260, seen: 'On every street' },
  noodle: { n: 'Noodle', job: 'Speed', c: '#b7b2bd', f: 330, seen: 'Too late, he&rsquo;s gone' },
  hank: { n: 'Hank', job: 'Hiring', c: '#d2b9a8', f: 180, seen: 'In front of a mirror' },
  walnut: { n: 'Walnut', job: 'Music', c: '#b3bdb8', f: 210, seen: 'Behind the record player' },
};
export const face = (id, tag = 'span') => `<${tag} class="face"${tag === 'button' ? ` type="button" data-who="${id}" aria-label="Poke ${staff[id].n}"` : ''} style="--c:${staff[id].c}"><i><img src="./img/face/${id}.webp" alt="" width="160" height="160" loading="lazy" draggable="false"></i></${tag}>`;
