'use strict';

// [singular, plural, English article or German gender]
const ITEMS = {
  car: { en: ['car', 'cars', 'a'], de: ['Auto', 'Autos', 'n'] },
  taxi: { en: ['taxi', 'taxis', 'a'], de: ['Taxi', 'Taxis', 'n'] },
  police: { en: ['police car', 'police cars', 'a'], de: ['Polizeiauto', 'Polizeiautos', 'n'] },
  racer: { en: ['racing car', 'racing cars', 'a'], de: ['Rennauto', 'Rennautos', 'n'] },
  bus: { en: ['bus', 'buses', 'a'], de: ['Bus', 'Busse', 'm'] },
  truck: { en: ['truck', 'trucks', 'a'], de: ['Lastwagen', 'Lastwagen', 'm'] },
  fire: { en: ['fire engine', 'fire engines', 'a'], de: ['Feuerwehrauto', 'Feuerwehrautos', 'n'] },
  ambulance: { en: ['ambulance', 'ambulances', 'an'], de: ['Krankenwagen', 'Krankenwagen', 'm'] },
  icecream: { en: ['ice cream van', 'ice cream vans', 'an'], de: ['Eiswagen', 'Eiswagen', 'm'] },
  tractor: { en: ['tractor', 'tractors', 'a'], de: ['Traktor', 'Traktoren', 'm'] },
  digger: { en: ['digger', 'diggers', 'a'], de: ['Bagger', 'Bagger', 'm'] },
  loco: { en: ['train', 'trains', 'a'], de: ['Lok', 'Loks', 'f'] },
  crate: { en: ['crate', 'crates', 'a'], de: ['Kiste', 'Kisten', 'f'] }
};

const capital = s => s[0].toUpperCase() + s.slice(1);
const NUMS = {
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'],
  de: ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
    'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig']
};
const einNominative = { m: 'ein', n: 'ein', f: 'eine' };
const einAccusative = { m: 'einen', n: 'ein', f: 'eine' };
const jedAccusative = { m: 'jeden', n: 'jedes', f: 'jede' };

const enCount = (n, id) => `${NUMS.en[n]} ${ITEMS[id].en[n === 1 ? 0 : 1]}`;
const deCount = (n, id, article = einNominative) => {
  const [one, many, gender] = ITEMS[id].de;
  return n === 1 ? `${article[gender]} ${one}` : `${NUMS.de[n]} ${many}`;
};
const die = n => `die ${capital(NUMS.de[n])}`;

const TEXT = {
  en: {
    hello: "Hello! Let's play with numbers!",
    home: 'What do you want to play?',
    games: { meet: 'Meet the numbers', say: 'Say the numbers', count: 'Count the cars', trace: 'Draw the numbers', pop: 'Pop the balloons', load: 'Load the truck', train: 'Number train' },
    number: n => `${capital(NUMS.en[n])}!`,
    count: (n, id) => `${capital(enCount(n, id))}!`,
    tapNumber: 'Tap a number!',
    listen: 'Listen!',
    yourTurn: 'Now you say it!',
    empty: 'The garage is empty!',
    tapEach: id => `Tap every ${ITEMS[id].en[0]}!`,
    howMany: id => `How many ${ITEMS[id].en[1]}?`,
    that: n => `That is ${NUMS.en[n]}.`,
    look: 'Look, here it is!',
    trace: n => `Drive along the number ${NUMS.en[n]}!`,
    pop: n => `Pop number ${NUMS.en[n]}!`,
    load: n => (n ? `Load ${enCount(n, 'crate')}!` : 'Zero crates! Just press go.'),
    loadWrong: (have, want) => `You have ${enCount(have, 'crate')}. We need ${NUMS.en[want]}.`,
    find: n => `Find number ${NUMS.en[n]}!`,
    next: 'What comes next?',
    praise: ['Great!', 'Super!', 'Well done!', 'Fantastic!', 'Yes!'],
    done: 'Hooray! You did it!',
    sticker: id => `You got ${ITEMS[id].en[2]} ${ITEMS[id].en[0]}!`,
    garage: 'This is your garage!',
    garageEmpty: 'Play a game to win a car!',
    ui: {
      title: 'For parents', close: 'Close', hold: 'Hold for 3 seconds', start: 'Start', back: 'Home', repeat: 'Hear it again', next: 'Next game', said: 'I said it', go: 'Go', garage: 'My garage',
      numbers: 'Numbers', sound: 'Sound effects', voice: 'Voice', test: 'Test voice', on: 'On', off: 'Off',
      rangeHelp: 'Each game uses every number once. If he stops early, it continues where he left off. With 0–10, Count the cars goes up to 20.',
      progress: 'Right first time', none: 'not played yet', of: (a, b) => `${a} of ${b}`,
      noVoice: 'No English voice was found. Add one in iPad Settings → Accessibility → Spoken Content → Voices.',
      reset: 'Reset progress', confirm: 'Really delete? Tap again', cleared: 'Progress deleted',
      tip: 'Tip: Guided Access (Settings → Accessibility) keeps the iPad in this app.'
    }
  },
  de: {
    hello: 'Hallo! Wir spielen mit Zahlen!',
    home: 'Was möchtest du spielen?',
    games: { meet: 'Zahlen kennenlernen', say: 'Zahlen sprechen', count: 'Autos zählen', trace: 'Zahlen malen', pop: 'Luftballons', load: 'Lastwagen beladen', train: 'Zahlenzug' },
    number: n => `${capital(NUMS.de[n])}!`,
    count: (n, id) => `${capital(deCount(n, id))}!`,
    tapNumber: 'Tippe auf eine Zahl!',
    listen: 'Hör zu!',
    yourTurn: 'Jetzt sagst du es!',
    empty: 'Die Garage ist leer!',
    tapEach: id => `Tippe auf ${jedAccusative[ITEMS[id].de[2]]} ${ITEMS[id].de[0]}!`,
    howMany: id => `Wie viele ${ITEMS[id].de[1]} sind das?`,
    that: n => `Das ist ${die(n)}.`,
    look: 'Schau mal, hier ist sie!',
    trace: n => `Fahre ${die(n)} nach!`,
    pop: n => `Lass ${die(n)} platzen!`,
    load: n => (n ? `Lade ${deCount(n, 'crate', einAccusative)} auf!` : 'Null Kisten! Drück einfach auf Los.'),
    loadWrong: (have, want) => `Du hast ${deCount(have, 'crate', einAccusative)}. Wir brauchen ${want === 1 ? 'eine' : NUMS.de[want]}.`,
    find: n => `Finde ${die(n)}!`,
    next: 'Was kommt als Nächstes?',
    praise: ['Super!', 'Toll gemacht!', 'Prima!', 'Klasse!', 'Ja, richtig!'],
    done: 'Hurra! Du hast es geschafft!',
    sticker: id => `Du bekommst ${deCount(1, id, einAccusative)}!`,
    garage: 'Das ist deine Garage!',
    garageEmpty: 'Spiel ein Spiel und gewinne ein Auto!',
    ui: {
      title: 'Für Eltern', close: 'Schließen', hold: '3 Sekunden halten', start: 'Start', back: 'Startseite', repeat: 'Noch einmal hören', next: 'Nächstes Spiel', said: 'Ich habe es gesagt', go: 'Los', garage: 'Meine Garage',
      numbers: 'Zahlen', sound: 'Geräusche', voice: 'Stimme', test: 'Stimme testen', on: 'An', off: 'Aus',
      rangeHelp: 'Jedes Spiel nutzt jede Zahl genau einmal. Hört er früher auf, geht es dort weiter. Bei 0–10 geht „Autos zählen“ bis 20.',
      progress: 'Beim ersten Mal richtig', none: 'noch nicht gespielt', of: (a, b) => `${a} von ${b}`,
      noVoice: 'Keine deutsche Stimme gefunden. In den iPad-Einstellungen unter Bedienungshilfen → Gesprochene Inhalte → Stimmen hinzufügen.',
      reset: 'Fortschritt löschen', confirm: 'Wirklich löschen? Noch einmal tippen', cleared: 'Fortschritt gelöscht',
      tip: 'Tipp: Der Geführte Zugriff (Einstellungen → Bedienungshilfen) hält das iPad in dieser App.'
    }
  }
};
const t = () => TEXT[Progress.state.lang];

const PREFERRED_VOICES = { en: ['Samantha', 'Ava', 'Allison', 'Karen', 'Serena', 'Daniel', 'Moira'], de: ['Anna', 'Petra', 'Helena', 'Markus', 'Viktor'] };

const Voice = {
  id: 0,
  current: null,

  find(lang) {
    if (!('speechSynthesis' in window)) return null;
    const all = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang));
    const local = all.filter(v => v.localService);
    const pool = local.length ? local : all;
    const named = PREFERRED_VOICES[lang].flatMap(name => pool.filter(v => v.name.startsWith(name)));
    return named.find(v => /premium|enhanced|erweitert/i.test(v.name)) || named[0] || pool.find(v => v.default) || pool[0] || null;
  },

  unlock() {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  },

  stop() {
    this.id++;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  },

  say(text, rate = 0.88) {
    this.stop();
    const id = this.id;
    const { lang, voice } = Progress.state;
    const chosen = voice ? this.find(lang) : null;
    if (!chosen) return new Promise(r => setTimeout(r, Math.max(550, text.length * 45)));
    return new Promise(resolve => {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = chosen;
      u.lang = chosen.lang;
      u.rate = rate;
      u.pitch = 1.1;
      // iOS sometimes never fires onend.
      const guard = setTimeout(resolve, 1800 + text.length * 110);
      u.onend = u.onerror = () => { clearTimeout(guard); resolve(); };
      this.current = u;
      // Safari drops an utterance queued in the same tick as cancel().
      setTimeout(() => {
        if (id === this.id) speechSynthesis.speak(u);
        else { clearTimeout(guard); resolve(); }
      }, 40);
    });
  }
};

const Sound = {
  ctx: null,

  unlock() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    // Keeps effects audible when the iPad is in silent mode.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    this.ctx ||= new Ctx();
    this.wake();
  },

  wake() {
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },

  tone(from, to, start, length, type = 'sine', volume = 0.18) {
    if (!this.ctx || !Progress.state.sound) return;
    const at = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(at);
    osc.stop(at + length + 0.02);
  },

  tap() { this.tone(520, 660, 0, 0.09); },
  place() { this.tone(240, 130, 0, 0.14, 'triangle', 0.3); },
  pop() { this.tone(900, 90, 0, 0.13, 'square', 0.14); this.tone(1500, 300, 0, 0.07, 'triangle', 0.2); },
  oops() { this.tone(330, 220, 0, 0.16, 'triangle', 0.16); this.tone(260, 190, 0.15, 0.2, 'triangle', 0.16); },
  right() { this.tone(660, 660, 0, 0.13); this.tone(880, 880, 0.11, 0.24); },
  honk() { [0, 0.2].forEach(s => { this.tone(392, 392, s, 0.15, 'square', 0.06); this.tone(494, 494, s, 0.15, 'square', 0.06); }); },
  door() { this.tone(110, 210, 0, 0.5, 'sawtooth', 0.05); },
  whistle() { [0, 0.32].forEach(s => { this.tone(740, 700, s, 0.27, 'triangle', 0.12); this.tone(932, 880, s, 0.27, 'triangle', 0.1); }); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, f, i * 0.13, i === 5 ? 0.5 : 0.16, 'triangle', 0.2)); }
};
