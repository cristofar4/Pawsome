# PAWSOME

Dogs, taken seriously. A one-page website where every section is a working tool, on a phone or a computer.

| Section | What it does |
| --- | --- |
| Menu | One thin line, the leash, with a steel tag that hangs from it. Pull the tag along the line to move through the page. |
| Start | Tank, Head of Security, in a studio. The light follows your hand. Take his portrait and keep it. |
| Edit | A 34 second film with its own music. Push the plug into the wall and it starts, pull it out and it stops. The cord shows how far it is. |
| Chat | Fourteen dogs in one group chat. Type anything and somebody will answer it. |
| Vision | What your dog sees. Pull a line across a lawn, a market or your own photo: your eyes on the left, his on the right. |
| Food | Can he eat that? Turn the wheel or type a food. The page itself is the answer. |
| Puzzle | A jigsaw of a real dog, in 12, 24 or 48 pieces. When the last one is in, he wakes up. |
| Records | Eight dogs on a black record, barking real songs. Spin it by hand. |
| Jobs | Fill in the form for your dog, fold it, throw it. He gets a staff pass you can save. |
| Footer | Floof. He works nights. You may pet him. |

## Run it

```
npm install
npm run dev
```

`npm run build` writes the finished site to `dist`. It is plain files, so any host can serve it.

On Vercel, import the repository and press Deploy. The settings are in `vercel.json`, and every push to `main` goes online by itself. If this folder is part of a bigger repository, set the root directory to it first.

## Change it

- `site.config.js`: name, description, web address, email and social links.
- `src/data`: everything the dogs say, the foods, the songs and the jobs. A song is one line of notes in `tunes.js`.
- `src/html`, `src/styles`, `src/scenes`: one file per section in each.
- `src/styles/main.css`: the colours, the type and the spacing, all at the top.

## How the chat answers

`src/lib/brain.js` runs in the visitor's browser. It picks out what a message is about and answers that, and it knows the foods, simple sums, the time, and a visitor's name. Questions about a sick dog or a person in trouble get a plain, serious answer.

When the page is opened inside Claude, `src/lib/mind.js` asks Claude for the answer instead, after the visitor has agreed. If that is not possible or takes too long, the brain above answers.

## How it is made

Plain JavaScript and WebGL2, built with Vite. The only library in the page is Lenis (smooth scrolling with a mouse).

- The dogs are photographs. Each one is cut out, laid over a mesh and given joints, so the head turns, the jaw opens and the eyes look at you. Tank also has a relief map, so a lamp can move around him.
- Dog vision is calculated for two kinds of colour cone, with less sharpness. The score under it is the colour difference between ball and lawn (CIEDE2000).
- The edit is drawn by code, frame by frame: photographs of real dogs, lit again, and a vacuum cleaner modelled in 3D. Every close-up in it is a part of that vacuum cleaner. The music is made by code too, and its lead sound is the motor.
- The record writes the song: its angle is the time, so if you slow it down or turn it back, the dogs follow. The barks are one small sound file, made by code and tuned note by note.
- A scene loads when you get close to it, stops when it is off the screen, and draws fewer pixels on a slow phone.
- With "reduce motion" turned on, nothing moves by itself.
- Without scripts, or without WebGL, the text and links still work and each scene is a still picture.
- Your dog's name, your progress and any photo you add stay in your own browser.

`tools` holds the script that prepared the font, and `tools/edit` holds the source of the edit. `src/film.js` in there is the film scene by scene, `audio/score.py` is its music. To make it again you need ffmpeg, Playwright, and Python with numpy and scipy:

```
cd tools/edit
python3 audio/score.py                      # the music
node server.mjs &                           # hands the pictures to the browser and the frames to ffmpeg
node still.cjs look.png p .5 4 32.6 54.4    # look at single beats first (p = upright, l = wide)
node render.cjs p 1 60 30 2                 # the whole film, about 40 minutes on four cores
bash final.sh p                             # joins it, makes the file for the page, the teaser and the poster
```

## Photos and font

The list is on the site, under Credits. It comes from `src/data/credits.js`.

- Frank is from Wikimedia Commons, by Igor Bredikhin (CC BY 3.0), cut out.
- The other dogs, the food, the lawn and the market are from [Unsplash](https://unsplash.com/license).
- The font is Mona Sans, cut down to the letters the site needs, under the SIL Open Font License (`public/fonts/OFL.txt`).
- The songs are old enough to belong to everyone. The arrangements and the barks were made for this site, and so was Floof.

## Where the facts come from

- Foods: [American Kennel Club](https://www.akc.org/expert-advice/nutrition/human-foods-dogs-can-and-cant-eat/), [Pet Poison Helpline](https://www.petpoisonhelpline.com/), [VCA](https://vcahospitals.com/know-your-pet/macadamia-nut-poisoning). Nutmeg, yam and kola nut could not be checked against those pages. The site is careful with all three, and it tells people to call their vet.
- Vision: [Neitz, Geist and Jacobs, Color vision in the dog, 1989](https://scilit.com/publications/af2c0f1b80bb33cb9c940314c1f7b135) and [Miller and Murphy, Vision in dogs, 1995](https://pubmed.ncbi.nlm.nih.gov/7493905/). The night view is an estimate.
