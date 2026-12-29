// The records. m = the tune as note/beats (- is a rest, ! is a howl), up = moved by so many half steps, at = the first downbeat,
// c = chords as beat:root, a small m makes it minor, meter = beats in a bar, rev = beats in one turn, bpm at 45, tag and disc = the two colours of the label, lo = the light on the floor.
export const tunes = [
  { id: 'barkday', name: ['HAPPY', 'BARKDAY'], by: 'Hill, 1893', note: 'Sung to you, whether you like it or not.', face: 'biscuit', tag: '#f2a541', disc: '#f3f1ec', lo: '#3a2a16', bpm: 138, meter: 3, rev: 12, at: 1,
    m: '60/.75 60/.25 62 60 65 64/2! 60/.75 60/.25 62 60 67 65/2! 60/.75 60/.25 72 69 65 64 62 70/.75 70/.25 69 65 67 65/2!', c: '1:65 4:60 7:60 10:65 13:65 16:58 19:65 21:60 22:65' },
  { id: 'elise', name: ['FUR', 'ELISE'], by: 'Beethoven, 1810', note: 'Nobody knows who Elise was. Probably a poodle.', face: 'cloud', tag: '#f3f1ec', disc: '#d9d4ca', lo: '#2c2f38', bpm: 214, meter: 3, rev: 24, at: 1, up: -3,
    m: '76/.5 75/.5 76/.5 75/.5 76/.5 71/.5 74/.5 72/.5 69 -/.5 60/.5 64/.5 69/.5 71 -/.5 64/.5 68/.5 71/.5 72 -/.5 64/.5 76/.5 75/.5 76/.5 75/.5 76/.5 71/.5 74/.5 72/.5 69 -/.5 60/.5 64/.5 69/.5 71 -/.5 64/.5 72/.5 71/.5 69/2!', c: '4:69m 7:64 10:69m 16:69m 19:64 22:69m' },
  { id: 'cancan', name: ['CAN CAN', 'I EAT THIS?'], by: 'Offenbach, 1858', note: 'See: Food. The answer is mostly no.', face: 'olive', tag: '#0a0b0d', disc: '#f2a541', lo: '#40210f', bpm: 156, meter: 2, rev: 16, at: 0,
    m: '60/2! 62/.5 65/.5 64/.5 62/.5 67 67 67/.5 69/.5 64/.5 65/.5 62 62 62/.5 65/.5 64/.5 62/.5 60/.5 72/.5 71/.5 69/.5 67/.5 65/.5 64/.5 62/.5', c: '0:60 2:67 4:60 6:60 8:67 10:67 12:60 14:67' },
  { id: 'howl', name: ['HOWL OF THE', 'MOUNTAIN KING'], by: 'Grieg, 1875', note: 'It gets faster. Hold on to something.', face: 'miso', tag: '#e4e0d8', disc: '#0a0b0d', lo: '#1b2b3f', bpm: 116, meter: 4, rev: 16, at: 0, up: 1, faster: 1.24,
    m: '59/.5 61/.5 62/.5 64/.5 66/.5 62/.5 66 65/.5 61/.5 65 64/.5 60/.5 64 59/.5 61/.5 62/.5 64/.5 66/.5 62/.5 66/.5 71/.5 69/.5 66/.5 62/.5 66/.5 69/2!', c: '0:59m 4:59m 8:59m 12:62 14:59m' },
  { id: 'toy', name: ['ODE', 'TO TOY'], by: 'Beethoven, again, 1824', note: 'For orchestra, choir and one toy that squeaks.', face: 'walnut', tag: '#f2a541', disc: '#15171b', lo: '#37301d', bpm: 144, meter: 4, rev: 16, at: 0, up: 5,
    m: '64 64 65 67 67 65 64 62 60 60 62 64 64/1.5 62/.5 62/2! 64 64 65 67 67 65 64 62 60 60 62 64 62/1.5 60/.5 60/2!', h: '60 60 62 64 64 62 60 59 55 55 59 60 60/1.5 59/.5 59/2 60 60 62 64 64 62 60 59 55 55 59 60 59/1.5 55/.5 55/2', c: '0:60 4:67 8:60 12:67 16:60 20:67 24:60 28:67 30:60' },
  { id: 'bingo', name: ['B-I-N', 'G-O'], by: 'Nobody knows, 1780', note: 'The only song here that is about a dog.', face: 'bingo', tag: '#f3f1ec', disc: '#f2a541', lo: '#362a20', bpm: 126, meter: 4, rev: 12, at: .5,
    m: '62/.5 67/.5 67/.5 62/.5 62/.5 64/.5 64/.5 62/.5 62/.5 67/.5 67/.5 69/.5 69/.5 71 67 71 71 72/.5 72/.5 72 69 69 71/.5 71/.5 71 67 67 69/.5 69/.5 69/.5 67/.5 66/.5 62/.5 64/.5 66/.5 67 67/.5!', c: '.5:67 2.5:60 3.5:67 4.5:62 6.5:67 8.5:67 10.5:60 12.5:62 14.5:67 16.5:64m 18.5:69m 20.5:62 22.5:67',
    say: 'There was a farm er had a dog and Bin go was his name O B I N G O B I N G O B I N G O and Bin go was his name O' },
];
