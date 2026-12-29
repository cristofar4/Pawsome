// The application form. what it says on the chip, the job you get, what Hank thinks of it.
export const skills = {
  bark: ['Barking', 'Head of Doorbells', 'At what? Never mind. At everything.'],
  dig: ['Digging', 'Garden Architect', 'We had a garden once.'],
  smell: ['Smelling', 'Senior Sniffer', 'So what did I have for lunch?'],
  nap: ['Napping', 'Sofa Manager', 'We have eleven of those. We need twelve.'],
  run: ['Running', 'Zoomies Coordinator', 'Towards something, or away from it?'],
  stare: ['Staring', 'Dinner Supervisor', 'Please stop.'],
};
export const weak = {
  cheese: ['Cheese', 'That is a strength.', 'Do not leave alone with cheese.'],
  squirrel: ['Squirrels', 'WHERE?', 'Do not say the S word.'],
  vacuum: ['The vacuum', 'We don&rsquo;t say that word here.', 'Fears nothing. Except the vacuum.'],
  hats: ['Hats', 'Nobody trusts a hat.', 'Will bark at hats.'],
  bath: ['Baths', 'I just went cold.', 'Not seen since bath day.'],
};
export const chips = (name, list) => Object.entries(list).map(([k, v]) => `<label class="chip"><input type="radio" name="${name}" value="${k}"><span>${v[0]}</span></label>`).join('');
