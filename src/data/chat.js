// What the dogs say when nobody asks, as short conversations. [who, text]. A line with no name is the app talking. ~ in front = voice note.
// What they answer lives in src/data/talk.js.
export const idle = [
  [['radar', 'the cupboard door just moved'], ['tank', 'It did not.'], ['doug', 'Nobody opened the cupboard, Tank.'], ['tank', 'I know. I checked. Twice. From here.']],
  [['frank', 'Somebody is standing on my middle.'], ['moose', 'Sorry']],
  [['cloud', 'has anyone seen my hair'], ['doug', 'It’s on everything, Cloud.']],
  [['pickles', '~I have a theory about doors. They are walls that can change their mind.'], ['doug', 'Write it down, Pickles.']],
  [['noodle', 'went out. came back. what did i miss'], ['doug', 'Four seconds.']],
  [['bingo', 'Una dey sleep? Gate don open.'], ['miso', 'GATE'], ['biscuit', 'gate'], ['doug', 'Nobody is going through the gate.'], ['noodle', 'im already back from the gate']],
  [['hank', 'Be honest. How does the jacket look?'], ['biscuit', 'wet'], ['hank', 'It wasn’t wet before you came.']],
  [['radar', '~Someone is at the door. It’s the wind. But it could be someone.'], ['moose', 'I will go and look. Who is coming with me'], ['olive', 'You weigh 70 kilos, Moose.'], ['moose', 'So who is coming with me']],
  [['doug', 'Morning. Who ate the agenda?'], ['biscuit', 'whats an agenda'], ['doug', 'The paper that was on the table.'], ['biscuit', 'oh no']],
  [['walnut', 'New record tonight. Eight dogs, one note each.'], ['cloud', 'the loud one or the very loud one'], ['walnut', 'The very loud one.']],
  [['tank', 'For the record, I was behind the sofa to protect it.'], ['pickles', 'From what?'], ['tank', 'Next question.']],
];
export const poke = {
  doug: ['What.', 'I’m working.', 'Do you have an appointment?'], tank: ['State your business.', 'I didn’t jump. I repositioned.', 'Hands where I can see them.'], miso: ['AAAAAAAA', 'DON’T TOUCH THE CHEEKS', 'ok touch the cheeks'], olive: ['Clean hands?', 'Your finger smells like bread.', 'Checked. You’re fine.'], frank: ['Careful, I’m long.', 'It’ll reach my tail by Thursday.', 'Which half do you need?'], biscuit: ['hi', 'hi again', 'im so happy youre here'], radar: ['I heard you coming.', 'Your phone is at 40 percent. I can hear it.', 'SHH'], pickles: ['I was thinking.', 'Now I have to start again.', 'Interesting.'], moose: ['Hello small person', 'Was that you or the wind', 'I am sitting. This is sitting.'], cloud: ['you have hair on you now', 'its everywhere', 'soft, right'], bingo: ['Wetin?', 'I dey.', 'Next time, knock.'], noodle: ['missed', 'missed again', 'im behind you'], hank: ['Mind the jacket.', 'Fingerprints.', 'Fine. One photo.'], walnut: ['Wait for the drop.', 'Shh, it’s the good bit.', 'You need glasses too?'],
};
export const album = { toller: ['frank', 'My cousin. He found a rock and now it’s his.'], samoyed: ['cloud', 'me on my chair. it was grey before'], boxer: ['radar', 'New guy. He heard the word “outside” and sat down on it.'], dachs2: ['frank', 'Team meeting. It ran long.'], choco: ['olive', 'He says there was no sandwich. Look at his face.'], shiba: ['miso', 'ME AT THE BEACH. SAND IS A SCAM'], jrt: ['pickles', 'Exhibit C. The duck is innocent.'], bernese2: ['moose', 'My friend. He is cold and he likes it'], chihua2: ['hank', 'He runs reception. Don’t laugh, he can tell.'], dobe: ['doug', 'Our lawyer.'] };
// things worth typing. The first few are on show, the rest come up as the old ones get used.
export const chips = ['Who’s the scared dog?', 'Scared of what?', 'Who is Bruno?', 'Walk?', 'Are you real?', 'Can I eat chocolate?', 'Tell me a joke', 'I had a bad day', 'Which breed should I get?', 'Bath time', 'What is 17 × 23?', 'Why do dogs smell each other?', 'I bought a vacuum', 'There’s a cat outside', 'How far?', 'Who is the boss here?', 'What should I name my dog?'];
// said while somebody is still thinking
export const hold = [['moose', 'I am reading it. Slowly.'], ['pickles', 'Give me a second. It’s a good one.'], ['frank', 'The question is still travelling to my back legs.'], ['doug', 'We’re discussing it.'], ['radar', 'I HEARD YOU. im thinking']];
