// What the dogs know how to say. A line is [who, text]; a line with no name is the app talking.
// {x} is the thing the human wrote about ("your car"), {X} the same with a capital, {XX} shouted, {name} the human.
// Every rule holds a few answers. None is used twice before all of them have been used once.

/* ---------- the two rules that are not funny ---------- */
export const care = {
  human: [/\b(kill|hurt|harm|cut)(ing)?\s*(my\s*self|me)\b|suicid|\bwant(ed)? to die\b|\bend (it all|my life)\b|don'?t want to (live|be alive)|self.?harm|\bno reason to live/i, [[['doug', 'Jokes off for a moment. That sounds really heavy.'], ['cloud', 'please talk to someone you trust today, or call your local emergency number. you matter. really.']]]],
  dog: [/\b(my|our|the)\s+(dog|puppy|pup|doggy)\b.*\b(sick|vomit|throwing up|won'?t eat|not eating|blood|bleed|limp|seizure|shaking badly|poison|swallow|choking|breath|collaps|hit by|dying)|\b(dog|puppy)\b.*\bate\b/i, [[['doug', 'Jokes off. Call a vet now. Tell them what happened and what time.'], ['olive', 'If he ate something, keep the packet. They will ask for it.']]]],
};

/* ---------- the edit, and the dog who is not scared ---------- */
export const edit = [
  ['vacuum', /\bvac+u+m|\bhoover|\bvac\b/i, [
    [['tank', 'WHERE'], ['', 'Tank left the group'], ['doug', 'Every time.'], ['', 'Tank is listening from another room']],
    [['tank', 'Is it plugged in. Answer the question.'], ['radar', 'the cupboard door moved'], ['', 'Tank is no longer at his desk']],
    [['tank', 'We don’t say its name in here.'], ['cloud', 'it ate my hair. i was still using it'], ['tank', 'You see? It has tasted dog.']],
  ], 'hide'],
  ['who', /\b(who|which)\b.{0,40}\b(scared|afraid|frightened|coward|hiding|shaking|scary)\b(?!.*\b(of|by)\b)|\bscared dog\b(?!.*\bof\b)|\bdog.{0,24}\bscared\b(?!.*\bof\b)/i, [
    [['tank', 'Not me.'], ['radar', 'his heart is doing 140. i can hear it from here'], ['tank', 'I was warming up.']],
    [['tank', 'No comment.'], ['olive', 'It was Tank.'], ['tank', 'I said no comment, Olive.']],
    [['pickles', 'Define “scared”.'], ['tank', 'Exactly. Thank you.'], ['miso', 'HE HID BEHIND ME. I COME UP TO HIS KNEE']],
    [['doug', 'The big one. Black suit. Head of Security.'], ['tank', 'I was protecting the back of the sofa.']],
  ], 'look'],
  ['what', /\b(scared|afraid|frightened|terrified|running|hiding)\b.{0,16}\b(of|from|by)\b|\bwhat\b.{0,30}\b(scares?|afraid|scared)\b|\bwho\b.{0,24}\b(scares?|scared)\b.{0,12}\b(him|tank|the dog|of)\b|\bwhy\b.{0,30}\b(scared|afraid|hiding|shaking)\b/i, [
    [['tank', 'Nobody. I was giving it space.'], ['radar', 'THE VACUUM CLEANER'], ['tank', 'It has no face, Radar. You tell me where to look.']],
    [['doug', 'The vacuum cleaner.'], ['tank', 'It eats the floor. THE FLOOR, Doug.'], ['moose', 'I don’t like it either. I was behind Tank']],
    [['tank', 'It came out of the cupboard. By itself.'], ['biscuit', 'a human was holding it'], ['tank', 'That’s what it wants you to think.']],
    [['tank', 'It’s loud, it’s low and it has never once blinked.'], ['olive', 'He guards a whole building. It weighs four kilos.']],
  ], 'look'],
  ['you', /\b(are|r|is|was)\s+(you|u|he|tank|she|they)\b.{0,16}\b(scared|afraid)\b|\btank\b/i, [
    [['tank', 'I’m Head of Security. I’m not scared. I’m early to leave.'], ['doug', 'He left before the noise started.']],
    [['tank', 'State your business.'], ['biscuit', 'he likes you. he only says that when his tail is moving'], ['tank', 'It moves on its own.']],
    [['tank', 'Present.'], ['noodle', 'he answered from under the bed'], ['tank', 'I’m checking the bed.']],
  ]],
  ['edit', /\bedits?\b|\b(the|this|that|your|ur)\s+(video|film|movie|clip|trailer)\b|\bthe drop\b/i, [
    [['walnut', 'I did the sound. The low note is the vacuum itself.'], ['tank', 'Don’t play it near me.'], ['doug', 'He heard it through two doors.']],
    [['doug', 'Five dogs said it wasn’t them. One of them was lying.'], ['tank', 'We may never know which one.'], ['radar', 'WE KNOW WHICH ONE']],
    [['hank', 'I’m not in it. That’s the only mistake in it.'], ['tank', 'Skip the part with the sofa.'], ['olive', 'The part with the sofa is the best part.']],
  ]],
  ['cast', /\b(bruno|kaiser)\b|\bwho\b.{0,12}\b(wolf|ice)\b(?!\s*-?\s*cream)/i, [
    [['doug', 'Bruno, Kaiser, Wolf and Ice. Night shift. They don’t talk much.'], ['tank', 'Two words each. I trained them.']],
    [['tank', 'My team. Nobody on my team is scared.'], ['radar', 'bruno is sitting in the car. with the doors locked'], ['tank', 'He is guarding the car.']],
  ]],
];

/* ---------- words that move the whole room ---------- */
export const big = [
  ['walk', /\bw\s*a+\s*l+\s*k|\bwalkies|\bgo(ing)? outs?ide\b|\bw[- ]word/i, [
    [['miso', 'WALK'], ['biscuit', 'WALK??'], ['radar', 'SOMEBODY SAID WALK'], ['noodle', 'im at the door'], ['cloud', 'WALK WALK WALK'], ['frank', 'Front half is ready. Back half is coming.'], ['moose', 'WALK'], ['pickles', 'Technically it was only typed.'], ['bingo', 'I don go. I don come back. Una too slow.'], ['tank', 'I’ll go first. Is it dark.'], ['doug', 'Fine. Get the leads.']],
  ], 'mad'],
  ['bath', /\bbath|\bshower|\bsoap|\bshampoo|\bgroom/i, [
    [['doug', 'Nobody panic.'], ['', 'Miso left the group'], ['', 'Cloud left the group'], ['', 'Radar left before you typed it'], ['', 'Moose is behind a plant. We can see him.'], ['doug', 'I’m in a meeting.'], ['', 'Doug left the group'], ['moose', 'I was the plant']],
    [['cloud', 'i am clean. i was clean in march'], ['', 'Cloud changed her number'], ['noodle', 'im in another city'], ['doug', 'You heard nothing. You saw nobody.']],
  ], 'hide'],
  ['vet', /\bvet\b|\bvets\b|\binjection|\bneedle|\bvaccin/i, [
    [['', 'Everyone is offline'], ['doug', 'We don’t use that word in here.'], ['miso', 'MY LEG IS FINE. BOTH LEGS. ALL LEGS'], ['moose', 'Tell him I moved to another town']],
    [['tank', 'I have nothing to declare.'], ['olive', 'It’s one needle and then everyone says well done.'], ['tank', 'Everyone?'], ['olive', 'Everyone, Tank.']],
  ], 'hide'],
  ['cat', /\bcats?\b|\bkitten|\bme+o+w|\bmiau|\bpurr/i, [
    [['miso', 'WHERE'], ['noodle', 'WHERE'], ['pickles', 'Statistically, behind you.'], ['doug', 'There is no cat.'], ['', 'The cat is typing…'], ['doug', 'There is a cat.']],
    [['radar', 'four of them. one is judging me'], ['biscuit', 'i want to meet her'], ['doug', 'Last time you met her you needed a plaster.']],
  ], 'look'],
  ['squirrel', /\bsquirrel|\bbirds?\b|\bpigeon|\blizard|\brats?\b|\bchicken outside/i, [
    [['radar', 'LEFT'], ['noodle', 'NO, RIGHT'], ['miso', 'IT’S ON THE FENCE'], ['biscuit', 'it was a leaf'], ['doug', 'Good work, everyone.']],
    [['tank', 'I have eyes on it.'], ['olive', 'It has eyes on you.'], ['tank', 'We’ve agreed to respect each other.']],
  ], 'look'],
  ['ball', /\bballs?\b(?!.*\bfoot)|\bfetch|\bthrow\b|\bfrisbee/i, [
    [['biscuit', 'BALL'], ['miso', 'THROW IT'], ['cloud', 'you didnt throw it. i looked'], ['noodle', 'got it'], ['doug', 'Noodle. Drop it.'], ['noodle', 'no']],
    [['biscuit', 'which one'], ['biscuit', 'the round one?'], ['biscuit', 'i love the round one']],
  ], 'jump'],
  ['good', /\bgood\s*(boy|girl|dog|boi)|who'?s?\s+(is\s+)?(a\s+|the\s+)?(good|best)\s*(boy|girl|dog)/i, [
    [['biscuit', 'me'], ['miso', 'ME'], ['moose', 'Me?'], ['hank', 'Obviously me.'], ['bingo', 'Na me.'], ['doug', 'That’s a management decision. It’s me.']],
    [['tank', 'I don’t need to hear that.'], ['tank', '…'], ['tank', 'Say it again.']],
  ], 'jump'],
  ['door', /\bdoor ?bell|\bknock knock|\bpostman|\bmailman|\bdelivery|\bparcel|\bpackage/i, [
    [['radar', 'WHO IS IT'], ['miso', 'WHO IS IT'], ['biscuit', 'WHO IS IT i love them'], ['tank', 'I’ll handle it. Can someone come with me']],
    [['doug', 'He comes every day at ten. He never says what he wants.'], ['tank', 'I have a file on him.']],
  ], 'jump'],
];

/* ---------- things people say ---------- */
export const talk = [
  ['h-miso', /\bmiso\b/i, [[['miso', 'WHAT'], ['miso', 'WHO SAID MY NAME'], ['doug', 'Inside voice, Miso.'], ['miso', 'this is my inside voice']], [['miso', 'I DIDN’T DO IT'], ['olive', 'Nobody said you did it.'], ['miso', 'GOOD. BECAUSE I DID IT']]], 'jump'],
  ['h-frank', /\bfrank\b/i, [[['frank', 'Present. The rest of me is arriving.'], ['noodle', 'im already bored of waiting for his legs']], [['frank', 'Longer than you think. I get two postcodes.']]]],
  ['h-doug', /\bdoug\b/i, [[['doug', 'Do you have an appointment?'], ['biscuit', 'you don’t do appointments'], ['doug', 'Exactly.']], [['doug', 'Speaking. Barely.']]]],
  ['h-biscuit', /\bbiscuit\b/i, [[['biscuit', 'ME'], ['biscuit', 'you said me'], ['doug', 'That’s his week made.']], [['biscuit', 'hi. hi. hi. hi'], ['olive', 'He does this for as long as you let him.']]], 'jump'],
  ['h-radar', /\bradar\b/i, [[['radar', 'i heard you think it before you typed it'], ['pickles', 'What am I thinking?'], ['radar', 'nothing right now'], ['pickles', 'Incredible.']]]],
  ['h-moose', /\bmoose\b/i, [[['moose', 'Hello small person'], ['moose', 'Everyone is a small person']], [['moose', 'I’m here. I’m the thing you thought was a table']]]],
  ['h-cloud', /\bcloud\b/i, [[['cloud', 'hi. check your sleeve'], ['cloud', 'that’s from me']]]],
  ['h-olive', /\bolive\b/i, [[['olive', 'Yes? Is it food? No? Then I’ll be quick.']]]],
  ['h-pickles', /\bpickles\b/i, [[['pickles', 'I was in the middle of a thought.'], ['pickles', 'Now I have to go back to the beginning.'], ['doug', 'Tuesday.']]]],
  ['h-noodle', /\bnoodle\b/i, [[['noodle', 'yes'], ['noodle', 'no'], ['noodle', 'sorry i answered before the question']]]],
  ['h-hank', /\bhank\b/i, [[['hank', 'Mind the jacket.'], ['doug', 'He’s in HR. HR has a jacket.']]]],
  ['h-walnut', /\bwalnut\b/i, [[['walnut', 'One second, I’m on the good part.'], ['walnut', 'OK. Yes?']]]],
  ['h-bingo', /\bbingo\b/i, [[['bingo', 'My person! Who dey call me? Come outside.'], ['doug', 'He never comes inside. We’ve asked.']]]],
  ['meet', /\bnice to meet|\bpleased to meet/i, [[['hank', 'It is, isn’t it.'], ['biscuit', 'nice to meet YOU'], ['biscuit', 'nice to meet you again'], ['doug', 'He’ll do that until you leave.']]]],
  ['fight', /\bfight\b|\bi (will|can|could) beat|\bslap\b|\bwar with/i, [[['tank', 'Name the time and place.'], ['radar', 'he’s booked that day'], ['tank', 'I’m booked that day.']], [['miso', 'COME ON THEN'], ['moose', 'I’ll hold everyone’s coats']]], 'jump'],
  ['police', /\bpolice\b|\breport you|\barrest|\bjail|\bprison|\blawyer|\bsue\b/i, [[['tank', 'I know a few of them. Shepherds. Very serious.'], ['doug', 'Our lawyer is a Dobermann. He has never lost a stare.']]]],
  ['guess', /\bguess what\b/i, [[['biscuit', 'WHAT'], ['miso', 'WHAT'], ['radar', 'i already know but i’ll act surprised']]]],
  ['question', /\b(i have|i'?ve got|can i ask|quick)\b.{0,10}\bquestion/i, [[['doug', 'Go on. We have thirteen opinions and one answer.'], ['pickles', 'Fourteen opinions.']]]],
  ['join', /\bjoin\b|\badd me\b|\blet me in\b/i, [[['doug', 'You’re already in. Frank added you.'], ['frank', 'I leaned on the button. But I stand by it.']]]],
  ['photo', /\b(send|share|show|take|got)\b.{0,16}\b(photo|pic|pics|picture|selfie)\b|\bselfie/i, [[['hank', 'Which side? They’re both the good side.'], ['doug', 'Tap one of the pictures behind this chat. He’s been dying to be asked.']]]],
  ['smell', /\bsmells?\b|\bsniff|\bstinks?\b/i, [[['olive', 'You had bread this morning. And you’ve met another dog.'], ['biscuit', 'WHO'], ['biscuit', 'who is he']], [['radar', 'my thing is ears'], ['olive', 'My thing is noses. You smell like Tuesday.']]]],
  ['wake', /\b(just )?(woke|wake|waking) up\b|\balarm\b/i, [[['biscuit', 'YOU’RE BACK'], ['cloud', 'you were gone all night. we thought it was over'], ['doug', 'He was in bed. We were on the bed.']]]],
  ['wrong', /\bwhat('?s| is)?\s*wrong with (you|u)|\bare (you|u) (mad|crazy|serious)\b|\bnot serious\b/i, [[['doug', 'It’s a long list. HR keeps it.'], ['hank', 'It’s alphabetical.'], ['miso', 'WHY AM I ON EVERY PAGE']], [['cloud', 'we’re fine. are you fine'], ['moose', 'I bumped my head on the moon but I’m fine']]]],
  ['fine', /\bare (you|u|they|we) (all )?(ok|okay|alright|fine)\b/i, [[['cloud', 'we’re fine. are you fine'], ['tank', 'All clear. Mostly clear. Who’s asking?']], [['moose', 'I bumped my head on the lamp but I’m fine'], ['doug', 'The lamp isn’t.']]], '', 'mood'],
  ['wear', /\bwear(ing)?\b|\boutfit|\bclothes|\bshoes\b|\bjacket|\bfashion|\bhaircut|\bmy hair\b/i, [[['hank', 'At last, a serious topic. Shoulders first, then shoes.'], ['cloud', 'i’m wearing me']], [['hank', 'Send it to me before you wear it outside.'], ['doug', 'He once sent back a sunset.']]]],
  ['game', /\b(play|let'?s play)\b.{0,16}\bgames?\b|\bgame\b|\bplay with (me|us)/i, [[['biscuit', 'YES'], ['miso', 'YES'], ['doug', 'Nobody asked which game.'], ['pickles', 'The puzzle’s just up there. I’ll time you. No pressure.']]], 'jump'],
  ['ghost', /\bghost|\bmonster|\bhaunted|\bhorror|\bzombie|\bvampire/i, [[['tank', 'Did it have a long neck and a plug.'], ['radar', 'he means the vacuum'], ['tank', 'I MEAN A GHOST, RADAR']]], 'look'],
  ['knowme', /\bdo (you|u) (know|remember) (me|who i am|my name)|\bwhat('?s| is) my name/i, [[['radar', 'i know your footsteps, your fridge and your ringtone'], ['doug', 'He means yes.'], ['biscuit', 'you’re {name}']]]],
  ['joke', /\bjokes?\b|make me laugh|say something funny|\bfunny one\b/i, [
    [['radar', 'KNOCK KNOCK'], ['biscuit', 'WHO IS IT WHO IS IT WHO IS IT'], ['radar', 'that’s the whole joke']],
    [['olive', 'Two dogs walk into a bar.'], ['moose', 'I’ve done that. It hurts']],
    [['pickles', 'What do you call a dog who does magic?'], ['pickles', 'A labracadabrador.'], ['doug', 'You’re fired.']],
    [['doug', 'Why did the dog sit in the shade?'], ['biscuit', 'because of the sun'], ['doug', 'He didn’t want to be a hot dog. You ruined it, Biscuit.']],
    [['frank', 'I’ve got a long one.'], ['doug', 'We know, Frank.']],
    [['walnut', 'What’s a dog’s favourite part of the house?'], ['walnut', 'The woof.'], ['miso', 'GET OUT']],
  ]],
  ['story', /\b(tell|write|give).{0,14}\bstory|\bstory time|\bonce upon/i, [
    [['pickles', 'Once there was a dog who caught the car.'], ['biscuit', 'and then'], ['pickles', 'He had no plan. He works in insurance now.']],
    [['tank', 'It was dark. There was a hum.'], ['doug', 'It was two in the afternoon.'], ['tank', 'It was dark in the cupboard, Doug.']],
  ]],
  ['sing', /\bsing\b|\brap\b|\bfreestyle/i, [
    [['walnut', 'One, two.'], ['cloud', 'awoooooo'], ['moose', 'awoo, quietly'], ['doug', 'The neighbours have joined in.']],
    [['miso', 'YO'], ['miso', 'WOOF'], ['miso', 'THAT’S THE ALBUM']],
  ], 'jump'],
  ['how', /\bhow\s*(are|r|is)\s*(you|u|ya|it going|everyone|everybody|life|the dogs)|\bhow'?s it going|\bhow do you do|\bhow body|\bhow far|\bhow una dey|\byou good\b|\bu good\b|\bhow was (your|ur|the)\b/i, [
    [['biscuit', 'best day of my life. same as yesterday'], ['doug', 'Busy. I’ve slept twice already.'], ['cloud', 'how are YOU']],
    [['frank', 'Front is fine. I’ll hear from the back tomorrow.'], ['bingo', 'We dey. You nko?']],
    [['tank', 'Calm. Completely calm. Why, did something happen?'], ['cloud', 'we’re good. are you good']],
  ], '', 'mood'],
  ['hello', /^\s*(hi+|hello+|hey+|yo+|hiya|howdy|sup|wass?up|what'?s up|good\s*(morning|evening|afternoon|day)|morning|evening|greetings|salam|as-?salaam.*|hola|bonjour|salut|hallo|ciao|namaste|konnichiwa|sannu|bawo( ni)?|kedu|ekaro|e ?kaa?ro|ndewo|sawubona|jambo|ol[aá]|привет|你好|こんにちは|안녕|مرحبا|नमस्ते|שלום|merhaba|xin chào)(?![\p{L}])[\s!.,?]*((guys|everyone|everybody|dogs?|all|there|doggies|team|boys|people|friends)[\s!.,?]*)?$/iu, [
    [['biscuit', 'HELLO'], ['doug', 'New person. Everybody act normal.'], ['biscuit', 'im acting so normal']],
    [['cloud', 'hello human'], ['tank', 'Name and reason for visit.'], ['cloud', 'he means hello']],
    [['miso', 'HI'], ['miso', 'HI'], ['miso', 'OK I’M DONE. HI']],
    [['bingo', 'You are welcome! Sit down. Not there, that’s Moose.'], ['moose', 'It’s ok I can move a bit']],
  ]],
  ['name', /\bwhat('?s| is| are)?\s*(your|ur|the dogs?'?|all your)\s*names?|\bwho\s*(are|r)\s*(you|u|these)|\bwho is this|\bintroduce/i, [
    [['doug', 'Doug. Manager. The flat one at the front.'], ['tank', 'Tank. Security.'], ['biscuit', 'im biscuit i think']],
    [['olive', 'Olive, food safety. Miso is the noise. Frank is the long one. Cloud is on your trousers.'], ['cloud', 'hello']],
  ]],
  ['ai', /\b(are|r)\s*(you|u|these|they)\b.{0,18}\b(real|robots?|bots?|ai|human|fake|dogs?|alive)\b|\bchat ?gpt|\bartificial|\bis this (real|ai|a bot)/i, [
    [['pickles', 'Are you?'], ['doug', 'The faces are real dogs. The words are made up. The hair is real, check your trousers.']],
    [['doug', 'We’re characters on a website. Real photos, invented jobs.'], ['biscuit', 'WAIT WHAT']],
  ]],
  ['age', /\bhow old\b|\byour age\b/i, [
    [['biscuit', 'four'], ['pickles', 'And forget “times seven”. A one-year-old dog is already a teenager.'], ['biscuit', 'you’re not my dad']],
  ]],
  ['doing', /\bwhat\s*(are|r|is)\s*(you|u|ya|everyone|he|they)\s*(all\s*)?(doing|up to)|\bwyd\b|\bwetin una dey do/i, [
    [['doug', 'Meeting.'], ['moose', 'He’s asleep. The meeting is under him']],
    [['noodle', 'three laps. you?'], ['cloud', 'shedding'], ['tank', 'Watching the cupboard.']],
  ]],
  ['where', /\bwhere\s*(are|r)\s*(you|u|ya)\b/i, [
    [['frank', 'Which half?'], ['bingo', 'Outside. Always outside.']],
    [['radar', 'behind you'], ['radar', 'no, other side']],
  ]],
  ['grief', /\b(died|passed away|funeral|lost my (mum|mom|mother|dad|father|brother|sister|friend|dog|cat|grand\w+|son|daughter|wife|husband)|i miss (my|him|her)|in heaven|rest in peace)\b/i, [
    [['cloud', 'that one hurts. come and sit with us'], ['biscuit', 'tell me one good thing about them. i’m listening']],
    [['doug', 'No jokes for this one. We’re sorry.'], ['moose', 'I can sit very close and say nothing. I’m good at that']],
  ]],
  ['sad', /\b(i'?m|i am|im|feeling|feel|so|very)\s*(\w+\s+)?(sad|down|lonely|depressed|heartbroken|crying|stressed|anxious|worried|upset|hurt|broken|not ok(ay)?|unhappy)\b|\bbad day\b|\ud83d\ude2d|\ud83d\ude22|\ud83e\udd7a|\b(she|he|they|girlfriend|boyfriend|wife|husband|ex)\b.{0,12}\bleft me|\bbroke up|\bdumped me/i, [
    [['cloud', 'come here. i’ll sit on your feet until it’s better'], ['biscuit', 'whatever happened, im on your side'], ['moose', 'I can sit on whoever did it']],
    [['doug', 'Close the laptop. Go outside for ten minutes. That’s an order from a pug.'], ['cloud', 'and tell a person. we’re good at listening, bad at phones']],
  ]],
  ['marry', /\bmarry|\bdate me|\bbe my\b|\bgirlfriend|\bboyfriend|\bhusband|\bwife\b|\bwedding/i, [
    [['cloud', 'i went to a wedding. white dress, white dog. nobody could find me'], ['doug', 'They’re still finding hair in the photos.']],
    [['hank', 'Bring them here. We’ll sniff them and vote.'], ['tank', 'I’ll check the bags.']],
  ]],
  ['love', /\b(i|we)\s*(really\s*|so\s*)?(love|like|adore|miss)\s*(you|u|this|it|dogs?|these|the dogs?|them|all of you)\b|\b(so )?(cute|adorable|beautiful|handsome|sweet)\b|<3|\u2764|\ud83e\udd70|\ud83d\ude0d|\bhug\b|\bkiss/i, [
    [['cloud', 'i love you more. i started earlier'], ['doug', 'Keep it professional.'], ['biscuit', 'too late']],
    [['hank', 'I know.'], ['biscuit', 'i love you too. i love everyone. i loved a bin today']],
    [['tank', 'Noted.'], ['radar', 'his tail is hitting the wall. can you hear that'], ['tank', 'That’s the heating.']],
  ], 'hearts'],
  ['rude', /\b(stupid|dumb|idiots?|fools?|ugly|useless|trash|rubbish|mumu|olodo|ode|nonsense|hate (you|dogs|this|u)|shut up|get lost|childish|wack|sucks?)\b/i, [
    [['biscuit', 'ok. do you want to play'], ['doug', 'HR has been told. HR is Hank.'], ['hank', 'I’m not crying. It’s the collar.']],
    [['tank', 'Say that again.'], ['tank', 'Slowly. I’m writing it down. I have feelings and a pen.']],
    [['pickles', 'Interesting. Who hurt you? Was it a cat?'], ['cloud', 'come here. sit. it’s fine']],
  ]],
  ['swear', /\bf+u+c+k|\bsh[i1]+t|\bbitch|\bbastard|\basshole|\bdamn|\bwtf\b|\bthunder fire/i, [
    [['doug', 'Language. There’s a puppy reading this.'], ['miso', 'I KNOW THAT WORD. I SAY IT TO THE POSTMAN']],
    [['radar', 'my ears are very big. everything goes in'], ['doug', 'Say sorry to Radar.']],
  ]],
  ['laugh', /\b(ha|he|hi|ja|kk){2,}h?\b|\blo+l+\b|\blmf?ao|\brofl|\blwkm|\ud83d\ude02|\ud83e\udd23|\ud83d\ude39|\ud83d\ude06/i, [
    [['miso', 'WHAT. WHAT IS FUNNY. IS IT ME'], ['doug', 'It’s usually you.']],
    [['pickles', 'I don’t get it.'], ['biscuit', 'me neither but im laughing']],
    [['walnut', 'Nice laugh. Slightly flat. Again.']],
  ]],
  ['bored', /\bbored|\bboring|\bnothing to do/i, [
    [['noodle', 'say the w word'], ['doug', 'Do not say the W word.'], ['noodle', 'say it']],
    [['pickles', 'There’s a puzzle on this page. I made it. Twelve pieces, no picture, no mercy.']],
  ]],
  ['angry', /\b(i'?m|i am|im|so)\s*(\w+\s+)?(angry|mad|furious|annoyed|pissed|vexed?)\b|\ud83d\ude21|\ud83d\ude20/i, [
    [['miso', 'GOOD. SCREAM WITH ME'], ['miso', 'AAAAAA'], ['doug', 'Better?']],
    [['tank', 'Who. Give me a name and a smell.']],
  ]],
  ['happy', /\b(i'?m|i am|im|feeling|so)\s*(\w+\s+)?(happy|excited|great|amazing|blessed|proud)\b|\bgood news|\bi (won|passed|made it|got (the|a) job|did it)\b|\ud83e\udd73|\ud83c\udf89/i, [
    [['biscuit', 'I KNEW IT'], ['biscuit', 'what did i know'], ['cloud', 'im so proud of you i fell over']],
    [['doug', 'Well done. Take the afternoon off.'], ['miso', 'CAN WE ALL TAKE IT OFF'], ['doug', 'You weren’t working.']],
  ], 'jump'],
  ['tired', /\btired|\bsleepy|\bsleep\b|\bnap\b|\bzzz|\bexhausted|\bcan'?t sleep/i, [
    [['doug', 'Approved. Lie down.'], ['moose', 'I need most of the bed'], ['miso', 'IM NOT TIRED'], ['miso', 'zzz']],
    [['walnut', 'Turn three times, then drop. Works every night.'], ['frank', 'I only manage half a turn.']],
  ]],
  ['bye', /\b(bye+|goodbye|good\s?night|see (you|ya)|later|gotta go|i'?m leaving|have to go|ttyl|o ?dabo|ciao ciao)\b/i, [
    [['biscuit', 'NO'], ['cloud', 'COME BACK'], ['miso', 'IT’S BEEN FOUR SECONDS. I THOUGHT YOU MOVED ABROAD']],
    [['doug', 'Close the gate properly.'], ['tank', 'I’ll be at the window. Not because I miss you. Security.']],
  ]],
  ['thanks', /\bthank|\bthx\b|\bthanks\b|\bappreciate|\bgracias|\bmerci/i, [
    [['doug', 'You’re welcome. That will be one ear scratch.'], ['biscuit', 'both ears']],
    [['hank', 'We know. But it’s nice to hear it written down.']],
  ]],
  ['sorry', /\bsorry\b|\bapolog|\bforgive/i, [
    [['cloud', 'ok'], ['biscuit', 'i already forgot. what are we talking about']],
    [['doug', 'Forgiven. It’s in the file, but forgiven.']],
  ]],
  ['birthday', /\bbirth ?day|\bbday/i, [
    [['cloud', 'HAPPY BIRTHDAY'], ['walnut', 'I’ll do the song. Miso, no.'], ['miso', 'YES'], ['moose', 'Which year. In dog please']],
  ], 'jump'],
  ['boss', /\bwho('?s| is)?\s*(the\s*|your\s*|in\s*)?(boss|leader|manager|oga|in charge|charge|owner)/i, [
    [['doug', 'Me.'], ['miso', 'WHO VOTED'], ['doug', 'I was asleep on the chair and it became my office.']],
  ]],
  ['fast', /\bwho('?s| is)?\s*(the\s*)?(fastest|quickest)|\bhow fast/i, [
    [['noodle', 'me'], ['noodle', 'i answered before you asked'], ['pickles', 'A greyhound can do about 72 km/h. He does it indoors.']],
  ]],
  ['strong', /\bwho('?s| is)?\s*(the\s*)?(strongest|biggest|tallest|heaviest)/i, [
    [['moose', 'Me, I think. Is that bad'], ['tank', 'I’m the strongest.'], ['radar', 'psst. vacuum'], ['tank', 'STOP IT']],
  ]],
  ['smart', /\bwho('?s| is)?\s*(the\s*)?(smartest|cleverest|most intelligent)/i, [
    [['pickles', 'I’d say it’s close.'], ['olive', 'Between who?'], ['pickles', 'Me yesterday and me today.']],
  ]],
  ['type', /\bhow\s*(can|do|did|are)\s*(you|u|dogs)\s*(even\s*)?(type|typing|write|talk|talking|text|speak)/i, [
    [['frank', 'One key per paw. I do the long words.'], ['miso', 'I USE MY FACE'], ['doug', 'It shows.']],
  ]],
  ['bite', /\b(do|does|will|can)\s*(you|u|he|she|they|tank)\s*bite/i, [
    [['doug', 'Only into meetings.'], ['tank', 'Officially, yes.'], ['cloud', 'he bit a cushion once and said sorry to it']],
  ]],
  ['breed', /\b(which|what)\b.{0,30}\b(breed|dog)\b.{0,30}\b(get|buy|adopt|best|for me|choose|should)|\bbest (dog|breed)/i, [
    [['doug', 'Depends on your day, your stairs and your sofa. How far do you walk when it rains? Be honest, he will be.'], ['bingo', 'And check the shelter first. Fine dogs dey there.']],
  ]],
  ['adopt', /\badopt|\bget a (dog|puppy)|\bwant a (dog|puppy)|\bbuy a (dog|puppy)/i, [
    [['bingo', 'Look for shelter dog first. We dey loyal, we no dey form.'], ['doug', 'It’s ten to fifteen years. Read that twice. Then yes.']],
    [['olive', 'Budget for food, a vet and one pair of shoes.'], ['biscuit', 'two pairs. sorry']],
  ]],
  ['train', /\btrain(ing)?\b.{0,20}\b(dog|puppy|him|her|it)|\b(sit|stay|heel|roll over|lie down|paw|shake)\b[\s!.]*$/i, [
    [['olive', 'What’s in it for me?'], ['doug', 'Short sessions, same word every time, pay on time. That’s all training is.']],
    [['biscuit', 'done. i sat. did you see'], ['frank', 'I’m always down.'], ['hank', 'No.']],
  ]],
  ['sport', /\bfoot ?ball|\bsoccer|\barsenal|\bchelsea|\bman(chester)? ?(u|utd|united|city)\b|\bliverpool|\bbarca|\bbarcelona|\breal madrid|\bmessi\b|\bronaldo|\bworld cup|\bafcon|\bsuper eagles|\bbasket ?ball|\bnba\b|\bpremier league/i, [
    [['biscuit', 'there is a BALL'], ['noodle', 'twenty two humans and one ball. buy more balls'], ['miso', 'RED CARD']],
    [['doug', '{X}. We support whoever drops the snacks.'], ['tank', 'I’d be a goalkeeper. Nothing gets past me. Nothing that isn’t plugged in.']],
  ]],
  ['school', /\bschool|\bexams?\b|\bhomework|\bstudy|\bassignment|\buniversity|\bcollege|\bteacher|\blecture|\bjamb|\bwaec/i, [
    [['biscuit', 'i can eat the homework if it helps'], ['doug', 'That excuse is ours. Use it once a year.'], ['pickles', 'Read the question twice. That’s my whole method.']],
    [['frank', 'I did two years of school. My front did. The back never got in.']],
  ]],
  ['colour', /\bcolou?rs?\b/i, [
    [['miso', 'RED'], ['pickles', 'Dogs see mostly blue and yellow. You can’t see red, Miso.'], ['miso', 'THEN WHO HAVE I BEEN SHOUTING AT']],
    [['cloud', 'white'], ['doug', 'That’s your colour, Cloud. And now it’s the sofa’s.']],
  ]],
  ['favourite', /\bfavou?rite/i, [
    [['hank', 'Mine changes with the season.'], ['biscuit', 'all of them'], ['biscuit', 'especially the last one']],
    [['olive', 'Dinner.'], ['doug', 'That wasn’t the question.'], ['olive', 'It’s always the answer.']],
  ]],
  ['dogsout', /\bwho let the dogs/i, [
    [['doug', 'We’re not allowed to talk about that night.'], ['noodle', 'it was me'], ['noodle', 'the gate was open'], ['doug', 'It was not open, Noodle.']],
  ], 'jump'],
  ['food', /\bfood\b|\bhungry|\b(i|we|you|u)\b.{0,16}\b(eat|ate|cook|cooked|cooking|eating)\b|\bdinner|\blunch|\bbreakfast|\bsnacks?\b|\b(pizza|burger|jollof|suya|chicken|cheese|noodles|indomie|shawarma|fish|egusi|fufu|amala|eba|plantain)\b/i, [
    [['olive', '{X}? I’d like to test that. For safety.'], ['moose', 'Me too. For more safety'], ['doug', 'One spoon each. We’re professionals.']],
    [['cloud', 'i haven’t eaten since four minutes ago'], ['olive', 'Three. I keep the records.']],
    [['biscuit', 'are you going to finish that'], ['doug', 'He hasn’t seen your plate. He asks everyone, all day.']],
  ]],
  ['money', /\bmoney|\bsalary|\brich\b|\b(i'?m|am|so|always) broke\b|\bnaira|\bdollars?|\bcash|\bbitcoin|\bcrypto|\brent\b|\bbills?\b/i, [
    [['doug', 'We have no pockets. It keeps things simple.'], ['pickles', 'Bury it. In one place. Remember the place.'], ['biscuit', 'i didnt remember the place']],
    [['bingo', 'Money no dey? Same here. But see sun, see street, see life.']],
  ]],
  ['job', /\bjobs?\b|\bhiring|\bhire me|\bapply|\bcv\b|\bresume\b|\binterview/i, [
    [['hank', 'We’re hiring. Bottom of this page. Bring a nose.'], ['doug', 'The pay is naps.']],
  ]],
  ['work', /\bwork(ing)?\b|\boffice|\bmy boss|\bmeeting|\bdeadline|\bmonday/i, [
    [['doug', 'Tell them you’re busy. Then lie on something warm.'], ['biscuit', 'take us with you. we’re good at mondays']],
    [['miso', 'WHO IS YOUR BOSS. WHERE DO THEY PARK']],
  ]],
  ['site', /\b(web ?site|this page|this site|the design|web design|u(i|x)\b|web developer|html|css|javascript|java\b|python|coding|code\b|programm|developer|designer)/i, [
    [['doug', 'Thank you. We did it without thumbs.'], ['pickles', 'I found a bug. Miso ate it.'], ['miso', 'PROTEIN']],
    [['frank', 'I test the scrolling. Nobody has ever scrolled further than me.'], ['doug', 'He means he’s long.']],
  ]],
  ['phone', /\bphone|\bbattery|\bwi-?fi|\binternet|\bdata\b|\bnetwork|\blaptop|\bcomputer|\biphone|\bandroid/i, [
    [['radar', 'i can hear your phone. it’s tired'], ['cloud', 'put it down and scratch something'], ['miso', 'SCRATCH ME']],
    [['pickles', 'I tried the internet. Too many cats.']],
  ]],
  ['rain', /\brain|\bstorm|\bthunder|\bumbrella|\bsnow|\b(so|very|it'?s|really) cold\b|\bcold (outside|today|weather)|\bfreezing|\bwinter|\bharmattan/i, [
    [['miso', 'IT’S WET OUT THERE. I’LL HOLD IT UNTIL THURSDAY'], ['cloud', 'cold is good. this is a coat. i am the coat']],
    [['tank', 'If it’s thunder I’ll be in the bath. For tactical reasons.'], ['doug', 'It’s the only time he goes in willingly.']],
  ]],
  ['hot', /\b(so|very|it'?s|really|too) hot\b|\bhot (outside|today|weather)|\bheat\b|\bsummer|\bsunny|\bsweat|\bthe sun\b/i, [
    [['moose', 'Put your hand on the road for five seconds. If you can’t, I can’t. Walk me later'], ['olive', 'That one’s real advice. Water too.']],
  ]],
  ['weather', /\bweather\b/i, [
    [['radar', 'i looked outside. it’s still there'], ['frank', 'It’s raining on my back half. I’m sending it a message.']],
  ]],
  ['music', /\bmusic|\bsongs?\b|\balbum|\bafrobeats?|\bplaylist|\bwizkid|\bburna|\bdavido|\brema\b|\bdance/i, [
    [['walnut', 'I like it low, warm and slightly scratched. The record, I mean.'], ['miso', 'I LIKE IT LOUD'], ['doug', 'We know. The neighbours know.']],
    [['walnut', 'Fourteen dogs, one note each. We call it jazz.'], ['cloud', 'awooo']],
  ]],
  ['car', /\bcars?\b|\bdrive\b|\bdriving|\btraffic|\bdanfo|\buber\b|\btaxi/i, [
    [['biscuit', 'WINDOW SEAT'], ['doug', 'Who’s driving? Not Miso.'], ['miso', 'WHY NOT MISO'], ['doug', 'You barked at the brake.']],
    [['moose', 'I sat in the front once. It was a five seat car. Then it was a one seat car'], ['frank', 'I take the back seat. All of it, sideways.']],
    [['tank', '{X}? Is it parked. Is it locked. Is anything plugged into it.'], ['noodle', 'i can run faster than traffic'], ['doug', 'In this town everyone can.']],
  ]],
  ['travel', /\btravel|\bholiday|\bvacation|\bbeach|\bairport|\bplane\b|\bflight|\bhotel|\btrip\b/i, [
    [['frank', 'I need the window seat and the two behind it.'], ['biscuit', 'are we coming'], ['biscuit', 'say we’re coming']],
    [['miso', 'I WENT TO THE BEACH. SAND IS A SCAM'], ['moose', 'I liked it. I sat down and the tide came in']],
  ]],
  ['family', /\b(my|your)\s+(mum|mom|mother|dad|father|brother|sister|baby|son|daughter|kids?|child|grandma|grandmother|uncle|auntie|aunt|family|friend|bestie|neighbou?r)\b/i, [
    [['radar', '{x}? i know that voice. good footsteps'], ['biscuit', 'tell them hi from biscuit. they dont know me. tell them anyway']],
    [['cloud', 'bring {x}. there’s room on the floor'], ['moose', 'There was room on the floor']],
  ]],
  ['god', /\bgod\b|\bjesus|\ballah|\bchurch|\bmosque|\bpray|\breligio|\bbible|\bquran/i, [
    [['doug', 'We keep out of the big questions.'], ['cloud', 'we just try to be kind and close the gate']],
  ]],
  ['politics', /\bpolitic|\bpresident|\belection|\bgovernment|\bminister|\bvote\b|\bwar\b/i, [
    [['doug', 'No politics in the group. We lost a good carpet that way.'], ['biscuit', 'i vote for everyone']],
  ]],
  ['naija', /\bnigeria|\blagos|\babuja|\bibadan|\bport ?harcourt|\bnaija|\bbenin\b|\bkano\b|\benugu|\baccra|\bghana\b|\bkenya|\bnairobi/i, [
    [['bingo', '{X}! My people. The sun there no dey joke.'], ['doug', 'Bingo has been smiling for ten minutes now.']],
    [['bingo', 'I sabi {x} well. Every corner, every bin.']],
  ]],
  ['who-likes', /\bwho\b.{0,12}\b(eats?|farted|did it|broke|stole|ate)\b|\bwho did/i, [
    [['olive', 'It was Biscuit.'], ['biscuit', 'it was me'], ['doug', 'That’s the fastest case we’ve ever closed.']],
  ], 'look'],
  ['dogs', /^\s*dogs?\W*$|\bpupp(y|ies)|\bdoggo|\bpug\b|\bhusky|\bbulldog|\bpoodle|\bshepherd|\blabrador|\bretriever|\bdachshund|\bchihuahua|\brottweiler|\bpitbull|\bbeagle|\bshiba|\bsamoyed|\bdob(b)?erman/i, [
    [['doug', '{X}. Good people.'], ['tank', 'I know one. We nodded at each other for an hour.']],
    [['hank', '{X}? Strong look. Who does the ears?'], ['cloud', 'can we meet them. can we meet them now']],
  ]],
  ['woof', /\bbark\b|^\s*(w+o+f+|bark|arf|ruff|grr+|awo+|aw+oo+)[\s!.wofarf]*$/i, [
    [['miso', 'YOUR ACCENT IS TERRIBLE'], ['biscuit', 'they said something about a lamp'], ['tank', 'I felt threatened by the lamp part.']],
    [['radar', 'WHO SAID THAT'], ['radar', 'oh it’s you'], ['cloud', 'your grammar is so good now']],
  ], 'jump'],
];

/* ---------- one little word ---------- */
export const tiny = [
  [/^(yes+|yeah+|yep|yup|sure|of course|ye|ya|y)$/i, [[['biscuit', 'YES'], ['biscuit', 'what did we agree to']], [['doug', 'Good. Sign here with your nose.']]]],
  [/^(no+|nope|nah|never|n)$/i, [[['biscuit', 'ok. how about now'], ['biscuit', 'and now']], [['miso', 'NO? TO ME?'], ['doug', 'To all of us, Miso.']]]],
  [/^(ok(ay)?|k+|alright|fine|cool|nice|great|good|wow|perfect)$/i, [[['miso', 'OK? OK WHAT'], ['doug', 'It’s human for “I read it and I’m tired”.']], [['hank', 'That’s what I said when I saw the jacket.']], [['frank', 'Glad you like it. The rest of me will be told.']]]],
  [/^(maybe|perhaps|idk|i don'?t know|dunno|not sure|hmm+|um+|uh+)$/i, [[['pickles', 'The honest answer. I live there.'], ['noodle', 'decide faster']], [['moose', 'Same. I don’t know most things and I’m doing fine']]]],
  [/^(why|why not)$/i, [[['pickles', 'Nobody has ever asked me that and stayed for the answer.'], ['doug', 'Don’t. It takes him until Friday.']], [['biscuit', 'because'], ['pickles', 'He’s not wrong.']]]],
  [/^(what|huh|eh|pardon|come again|wetin)$/i, [[['moose', 'What'], ['frank', 'What?'], ['frank', 'Sorry, that second one was my back half.']], [['radar', 'I HEARD YOU THE FIRST TIME'], ['doug', 'You hear everyone the first time.']]]],
  [/^(really|seriously|for real|are you sure|sure\?)$/i, [[['doug', 'Would this face lie to you?'], ['olive', 'Yes.']], [['tank', 'I’d testify.']]]],
  [/^(stop|enough|quiet|silence|shh+)$/i, [[['', 'Everyone is quiet'], ['miso', 'IS IT OVER'], ['doug', 'That was three seconds. A record.']]]],
  [/^(please|pls|abeg)$/i, [[['hank', 'Manners. Finally.'], ['doug', 'Granted. What was it?']]]],
  [/^(help|sos|help me)$/i, [[['doug', 'What happened? Is it the gate?'], ['tank', 'On my way. Is it dark there']]]],
  [/^(test|testing|check|1 ?2 ?3|mic check)$/i, [[['radar', 'RECEIVED. TWICE'], ['walnut', 'Levels are good. Miso is in the red.'], ['miso', 'I AM ALWAYS IN THE RED']]]],
  [/^(boo+)$/i, [[['', 'Tank left the group'], ['doug', 'You can’t do that to him.']]]],
  [/^(brb|wait|hold on|one sec(ond)?)$/i, [[['noodle', 'waited. done. next'], ['cloud', 'i’ll wait. i’ll wait right here. on your coat']]]],
  [/^(me|i|you|us|we|he|she|they)$/i, [[['pickles', 'That’s where it always starts.'], ['doug', 'Don’t encourage him.']]]],
  [/^(start|go|play|begin|next|again|more)$/i, [[['noodle', 'finished'], ['noodle', 'sorry. you go']]]],
];

/* ---------- question words, when nothing above fits ---------- */
export const ask = {
  or: [[['doug', '{B}.'], ['miso', '{AA}. OBVIOUSLY. WHO HIRED DOUG']], [['biscuit', 'both'], ['doug', 'You have to choose, Biscuit.'], ['biscuit', '{b}. no. {a}. no']], [['olive', '{A}. I’ve tested {b} and I’m still thinking about it.']], [['pickles', 'Third option: neither.'], ['noodle', '{a}. too slow pickles']]],
  whatis: [[['pickles', '{X}? I read three pages about it. Then I ate the fourth.'], ['doug', 'So nobody knows how it ends.']], [['biscuit', 'is it a kind of dog'], ['pickles', 'Everything is a kind of dog if you’re patient.']], [['doug', '{X}. Above our pay grade.'], ['bingo', 'Na you we dey ask!']], [['hank', '{X} is one of those things you nod at.'], ['moose', 'I nodded']]],
  who: [[['radar', '{x}? i know the footsteps'], ['tank', 'I have a file. It’s mostly drawings.']], [['hank', '{X}? Never seen them at a fitting.'], ['miso', 'ARE THEY COMING HERE']], [['doug', 'Not me. I was in a meeting.'], ['olive', 'It’s always Biscuit.'], ['biscuit', 'its always me']]],
  where: [[['moose', 'Under the sofa. Everything is under the sofa'], ['frank', 'I’ve looked. It’s dark, but it’s home.']], [['bingo', 'Two streets down, near the bin. Trust me.'], ['doug', 'Everything he knows is near the bin.']], [['noodle', 'i passed {x} twice today'], ['noodle', 'three times']]],
  when: [[['radar', 'soon. i can hear it coming'], ['doug', 'He’s said that since Tuesday.']], [['olive', 'After dinner. All good things are after dinner.']], [['frank', 'My front says today. My back says Thursday.']]],
  why: [[['pickles', 'I have a theory about {x}. How long do you have?'], ['doug', 'Say “none”.']], [['biscuit', 'because of the wind'], ['pickles', 'Annoyingly, that explains most of it.']], [['miso', 'WHY {XX}? WHY NOT {XX}'], ['tank', 'I’d like {x} kept away from the cupboard.']]],
  howto: [[['pickles', 'Step one: sit. Step two: stare at it. Step three: wait until somebody does it for you.'], ['noodle', 'step four. run']], [['olive', 'Slowly, with a plan and a snack.'], ['miso', 'OR FAST WITH NO PLAN'], ['doug', 'We’ve tried it Miso’s way. We lost a door.']]],
  howmany: [[['pickles', 'Seven.'], ['doug', 'He says seven to everything.'], ['pickles', 'And one day I’ll be right.']], [['biscuit', 'i counted. it was more than one'], ['olive', 'He stops at one.']]],
  wantto: [[['biscuit', 'YES'], ['miso', 'YES'], ['doug', 'Nobody asked what it is.']], [['noodle', 'when'], ['noodle', 'now?'], ['noodle', 'i’m already wearing the lead']], [['frank', 'I’d love to. Give me a run-up.'], ['moose', 'Can I come. I’ll walk slowly behind']]],
  can: [[['hank', 'I can. The question is whether I should be seen doing it.'], ['biscuit', 'i can i can i can'], ['biscuit', 'what is it']], [['tank', 'I’m trained for {x}.'], ['radar', 'he is not'], ['tank', 'I’ve watched a video.']], [['frank', 'Half of me can.']], [['noodle', 'done'], ['noodle', 'you said {x} right']]],
  like: [[['biscuit', 'i love {x}'], ['doug', 'You don’t know what it is.'], ['biscuit', 'i love it anyway']], [['miso', '{XX}? YES. NO. ASK ME AGAIN'], ['hank', 'It depends what you wear with it.']], [['cloud', '{x} is ok. does it shed'], ['pickles', 'Everything sheds, Cloud.']]],
  should: [[['doug', 'Sleep on it. That’s my advice for everything and it’s never been wrong.'], ['moose', 'It was wrong about the glass table']], [['pickles', 'Ask what you’d do if nobody was watching.'], ['radar', 'i’m always watching']], [['miso', 'YES'], ['olive', 'You haven’t heard the whole question.'], ['miso', 'STILL YES']]],
  whatif: [[['pickles', 'Stop. I need to sit down for this one.'], ['doug', 'That’s him gone until Thursday.']], [['miso', 'THEN WE RUN'], ['tank', 'Then I want it on record that I warned you.']], [['biscuit', 'then it would be a good day'], ['olive', 'He says that about every day.'], ['biscuit', 'and am i wrong']]],
  yesno: [[['doug', 'Yes.'], ['pickles', 'No.'], ['doug', 'We’ll send you a letter.']], [['biscuit', 'yes'], ['olive', 'He says yes to everything. Ask him if he’s a chair.'], ['biscuit', 'yes']], [['tank', 'I can neither confirm nor deny that.'], ['radar', 'he can. he just likes saying it']], [['frank', 'Yes at this end. Checking the other end.']]],
  any: [[['pickles', 'Good question. I’ve been up since four thinking about {x}.'], ['doug', 'He was asleep. I have photos.']], [['biscuit', 'yes'], ['doug', 'It wasn’t a yes or no question.'], ['biscuit', 'no then']], [['moose', '{X}… can you ask it slower']]],
};

/* ---------- sentences, when nothing above fits ---------- */
export const say = {
  iam: [[['biscuit', 'hi {x}. im biscuit'], ['doug', 'He does that to everyone. Sorry.']], [['miso', 'SINCE WHEN'], ['pickles', 'Give them room. It takes courage to be {x}.']], [['tank', '{X}. I’ll add it to your file.'], ['cloud', 'it’s a nice file. it has a heart on it']]],
  have: [[['olive', 'Bring {x} closer. I need to smell it.'], ['miso', 'SHE SAYS THAT ABOUT EVERYTHING']], [['radar', 'i know about {x}. i heard it arrive']], [['biscuit', 'you have {x}?? you’re so lucky'], ['biscuit', 'what does it do']]],
  want: [[['doug', 'Put {x} in writing.'], ['cloud', 'i wanted something once. i got a hat']], [['noodle', 'i can get {x}. give me a minute'], ['noodle', 'they were closed']], [['pickles', 'Do you want {x}, or do you want to be asked about it?'], ['hank', 'Both. It’s always both.']]],
  love: [[['biscuit', 'i love {x} too'], ['biscuit', 'i love everything on your list']], [['hank', '{X}. Good taste. I had you down as something else.']], [['miso', '{XX} IS FINE. IT’S NOT A WALK BUT IT’S FINE']]],
  hate: [[['miso', 'WE HATE {XX} TOO NOW'], ['moose', 'Should I sit on it']], [['tank', '{X}. Say no more. I’ll stand near it and look disappointed.']], [['cloud', 'i’ll shed on {x}. leave it with me']]],
  should: [[['doug', 'Agreed. Who’s going to tell them?'], ['moose', 'Not me']], [['pickles', '“Should” is a heavy word. Have you tried “might”?']]],
  you: [[['hank', 'That’s the nicest thing anyone has typed at me today.'], ['doug', 'It’s nine in the morning, Hank.']], [['tank', 'Is that a compliment or a warning.'], ['biscuit', 'its a compliment. i checked with nobody']], [['miso', 'ME? YOU MEAN ME?'], ['doug', 'They mean all of us. Mostly you.']]],
  thing: [
    [['doug', '{X}. I’ll raise it at the next meeting.'], ['moose', 'We have meetings?']],
    [['olive', 'First question about {x}: is it food?'], ['pickles', 'Second question: are you sure?']],
    [['miso', '{XX}??'], ['miso', 'WHY IS NOBODY ELSE WORRIED ABOUT {XX}']],
    [['biscuit', 'i like {x}'], ['doug', 'You don’t know what it is.'], ['biscuit', 'i like it anyway']],
    [['radar', 'i heard {x} last night. behind the fridge'], ['tank', 'Behind the WHAT']],
    [['frank', 'My front half agrees about {x}. Waiting on the back.'], ['doug', 'We’ll come back to it on Thursday.']],
    [['noodle', '{x}? did it. twice'], ['noodle', 'whats next']],
    [['cloud', 'is {x} washable. asking because of the hair'], ['doug', 'Whose hair, Cloud.'], ['cloud', 'the hair']],
    [['pickles', 'If you take {x} apart, what’s left?'], ['biscuit', 'two bits of it']],
    [['hank', '{X} is fine. But with those shoes?'], ['olive', 'He can’t see your shoes.'], ['hank', 'I can feel them.']],
    [['bingo', '{X}? In this economy?'], ['doug', 'Fair point.']],
    [['walnut', '{X}. Good rhythm. Say it again, slower.'], ['miso', 'SAY IT AGAIN, FASTER']],
    [['tank', 'Where is {x} now. Is it moving.'], ['doug', 'Tank.'], ['tank', 'I’m asking for security reasons.']],
    [['moose', 'I sat on {x} once. By accident. It was fine after'], ['olive', 'It was not fine after.']],
    [['radar', 'the neighbours are also talking about {x}'], ['doug', 'Stop listening to the neighbours.'], ['radar', 'i can’t. look at these ears']],
    [['pickles', 'I dreamed about {x}. In the dream I had thumbs.'], ['cloud', 'what did you do with them'], ['pickles', 'Opened everything.']],
  ],
  none: [[['radar', 'i heard that before you typed it'], ['doug', 'And you understood it?'], ['radar', 'no']], [['moose', 'I read that slowly'], ['moose', 'I’ll read it again']], [['doug', 'Noted. Everybody nod.'], ['biscuit', 'im nodding']], [['frank', 'Hold on, the message hasn’t reached my back legs yet.']], [['hank', 'Say it again, but with style.']], [['bingo', 'I hear you. Oya, next.']]],
};

/* ---------- odd messages ---------- */
export const odd = {
  mash: [[['miso', 'THAT’S HOW I TYPE'], ['doug', 'Somebody’s paw is on the keyboard.']], [['pickles', 'Read it backwards.'], ['pickles', 'No. Still nothing. Brilliant.']], [['biscuit', 'i understood all of it'], ['doug', 'That worries me.']]],
  dots: [[['moose', 'Are you ok'], ['radar', 'i can hear you thinking']], [['pickles', 'Say more.'], ['doug', 'Please don’t.']]],
  marks: [[['miso', '!!!'], ['biscuit', '!!'], ['doug', 'What are we shouting about?']]],
  link: [[['doug', 'We don’t click links. Miso clicked one once and now we own a boat.'], ['miso', 'IT’S A GOOD BOAT']]],
  mine: [[['tank', 'Careful. Never leave numbers or addresses lying around in a chat.'], ['radar', 'i already forgot it. on purpose']]],
  emoji: [[['biscuit', 'i like that one. do it again']], [['pickles', 'A picture. Bold. I’ll need an hour with it.'], ['hank', 'It’s about me.']]],
  fire: [[['walnut', 'That’s what I say when the bass comes in.'], ['tank', 'Is something burning.']]],
  dogface: [[['hank', 'Who drew this. The ears are wrong.'], ['frank', 'It stops too early.']]],
  number: [[['pickles', '{x}. Strong number. I’d trust it with my lunch.'], ['doug', 'That’s the highest thing he can say.']], [['noodle', '{x} what'], ['noodle', 'laps? done']]],
  sum: [[['pickles', '{x}. I ran out of toes and used Moose’s.'], ['moose', 'You can keep using them']], [['pickles', '{x}.'], ['biscuit', 'i was going to say that'], ['doug', 'You were going to say “ball”.']]],
  time: [[['olive', '{x}. So, nearly dinner.'], ['doug', 'She says that at breakfast.']], [['radar', '{x}. i heard it change']]],
  day: [[['doug', '{x}.'], ['biscuit', 'is that the good one'], ['doug', 'They’re all the good one for you.']]],
  shout: [[['miso', 'FINALLY SOMEBODY WHO SPEAKS PROPERLY']], [['miso', 'YES. LOUD. GOOD.']]],
  long: [[['moose', 'I’m still on the second line. It’s good so far']], [['frank', 'Long message. I respect that.']]],
  pidgin: [[['bingo', 'I hear you well well. {X} matter, abi?'], ['doug', 'Bingo, translate.'], ['bingo', 'They say you should relax.']], [['bingo', 'My person! {X}? No wahala, we go handle am.'], ['biscuit', 'i love when bingo talks']], [['bingo', 'You sabi talk. {X}, ehn? I dey with you.']]],
};

/* ---------- answers to a question a dog asked ---------- */
export const after = {
  mood: [
    [/\b(not|no|bad|sad|tired|stress|terrible|awful|sick|rough|down)\b/i, [[['cloud', 'oh no. come here'], ['doug', 'Take the good cushion. We’ll cover for you.']], [['biscuit', 'do you want to hold my ball'], ['doug', 'He’s never offered that to anyone.']]]],
    [/\b(good|fine|great|ok(ay)?|well|happy|amazing|alright|cool|blessed|dey|kampe|perfect|not bad)\b/i, [[['cloud', 'good. i was worried for four seconds'], ['doug', 'She’d already packed a bag.']], [['biscuit', 'IM SO HAPPY FOR YOU'], ['doug', 'Inside voice.']]]],
  ],
};

/* ---------- now and then somebody remembers what you said before ---------- */
export const recall = [['pickles', 'Is this still about {old}?'], ['moose', 'I was still thinking about {old}'], ['radar', 'i told the neighbours about {old}. they were surprised'], ['olive', 'I’d like to go back to {old} for a second.']];
export const named = [['biscuit', 'hi {name}'], ['cloud', '{name} is my favourite. dont tell the others'], ['tank', '{name}. You’re on the list. The good list.']];
export const metyou = [[['biscuit', 'HI {NAME}'], ['doug', '{name}. Noted. Access level: ball.']], [['tank', '{name}. Let me check the list.'], ['tank', 'You’re on it. I added you just now.'], ['cloud', 'hi {name}']], [['radar', '{name}. i knew. your phone said it yesterday'], ['doug', 'Welcome, {name}.']]];
