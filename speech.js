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
    games: { meet: 'Meet the numbers', say: 'Talk and drive', count: 'Count the cars', trace: 'Draw the numbers', pop: 'Pop the balloons', load: 'Load the truck', train: 'Number train' },
    number: n => `${capital(NUMS.en[n])}!`,
    count: (n, id) => `${capital(enCount(n, id))}!`,
    tapNumber: 'Tap a number!',
    driveHow: 'Say the number and the car will drive!',
    driveTap: 'Tap the car and it will drive!',
    empty: 'The garage is empty!',
    tapEach: id => `Tap every ${ITEMS[id].en[0]}!`,
    howMany: id => `How many ${ITEMS[id].en[1]}?`,
    that: n => `That is ${NUMS.en[n]}.`,
    look: 'Look, here it is!',
    trace: 'Drive along the number!',
    pop: 'Listen, and pop the right balloon!',
    load: n => (n ? `Load ${enCount(n, 'crate')}!` : 'Zero crates! Just press go.'),
    loadWrong: (have, want) => `You have ${enCount(have, 'crate')}. We need ${NUMS.en[want]}.`,
    find: 'Find the number!',
    next: 'What comes next?',
    praise: ['Great!', 'Super!', 'Well done!', 'Fantastic!', 'Yes!'],
    done: 'Hooray! You did it!',
    level: (level, from, to) => `Level ${NUMS.en[level]}! ${capital(NUMS.en[from])} to ${NUMS.en[to]}!`,
    levelUp: 'Do you want to play level two?',
    sticker: id => `You got ${ITEMS[id].en[2]} ${ITEMS[id].en[0]}!`,
    garage: 'This is your garage!',
    garageEmpty: 'Play a game to win a car!',
    ui: {
      title: 'For parents', close: 'Close', hold: 'Hold for 3 seconds', start: 'Start', back: 'Home', repeat: 'Hear it again', next: 'Next game', go: 'Go', garage: 'My garage',
      sound: 'Sound effects', voice: 'Voice', test: 'Test voice', on: 'On', off: 'Off',
      rangeHelp: 'Level 2 is always 11–20. Each game uses every number of its level once. If he stops early, it continues where he left off.',
      mic: 'Microphone',
      micHelp: 'Only for “Talk and drive”: the car starts when it hears him. The microphone is on only while that game is open. Without it, he taps the car. His voice is never saved or sent anywhere.',
      micBlocked: 'The microphone is blocked. Allow it for this app in the iPad settings, then open the app again.',
      progress: 'Right first time', none: 'not played yet', of: (a, b) => `${a} of ${b}`,
      noVoice: 'No English voice was found. Add one in iPad Settings → Accessibility → Spoken Content → Voices.',
      reset: 'Reset progress', confirm: 'Really delete? Tap again', cleared: 'Progress deleted',
      tip: 'Tip: Guided Access (Settings → Accessibility) keeps the iPad in this app.'
    }
  },
  de: {
    hello: 'Hallo! Wir spielen mit Zahlen!',
    home: 'Was möchtest du spielen?',
    games: { meet: 'Zahlen kennenlernen', say: 'Sprich und fahr los', count: 'Autos zählen', trace: 'Zahlen malen', pop: 'Luftballons', load: 'Lastwagen beladen', train: 'Zahlenzug' },
    number: n => `${capital(NUMS.de[n])}!`,
    count: (n, id) => `${capital(deCount(n, id))}!`,
    tapNumber: 'Tippe auf eine Zahl!',
    driveHow: 'Sag die Zahl, dann fährt das Auto los!',
    driveTap: 'Tippe auf das Auto, dann fährt es los!',
    empty: 'Die Garage ist leer!',
    tapEach: id => `Tippe auf ${jedAccusative[ITEMS[id].de[2]]} ${ITEMS[id].de[0]}!`,
    howMany: id => `Wie viele ${ITEMS[id].de[1]} sind das?`,
    that: n => `Das ist ${die(n)}.`,
    look: 'Schau mal, hier ist sie!',
    trace: 'Fahre die Zahl nach!',
    pop: 'Hör gut zu und lass den richtigen Ballon platzen!',
    load: n => (n ? `Lade ${deCount(n, 'crate', einAccusative)} auf!` : 'Null Kisten! Drück einfach auf Los.'),
    loadWrong: (have, want) => `Du hast ${deCount(have, 'crate', einAccusative)}. Wir brauchen ${want === 1 ? 'eine' : NUMS.de[want]}.`,
    find: 'Finde die Zahl!',
    next: 'Was kommt als Nächstes?',
    praise: ['Super!', 'Toll gemacht!', 'Prima!', 'Klasse!', 'Ja, richtig!'],
    done: 'Hurra! Du hast es geschafft!',
    level: (level, from, to) => `Level ${NUMS.de[level]}! ${capital(NUMS.de[from])} bis ${NUMS.de[to]}!`,
    levelUp: 'Willst du Level zwei spielen?',
    sticker: id => `Du bekommst ${deCount(1, id, einAccusative)}!`,
    garage: 'Das ist deine Garage!',
    garageEmpty: 'Spiel ein Spiel und gewinne ein Auto!',
    ui: {
      title: 'Für Eltern', close: 'Schließen', hold: '3 Sekunden halten', start: 'Start', back: 'Startseite', repeat: 'Noch einmal hören', next: 'Nächstes Spiel', go: 'Los', garage: 'Meine Garage',
      sound: 'Geräusche', voice: 'Stimme', test: 'Stimme testen', on: 'An', off: 'Aus',
      rangeHelp: 'Level 2 ist immer 11–20. Jedes Spiel nutzt jede Zahl des Levels genau einmal. Hört er früher auf, geht es dort weiter.',
      mic: 'Mikrofon',
      micHelp: 'Nur für „Sprich und fahr los“: Das Auto fährt, wenn es ihn hört. Das Mikrofon ist nur an, solange dieses Spiel offen ist. Ohne Mikrofon tippt er auf das Auto. Seine Stimme wird nie gespeichert oder verschickt.',
      micBlocked: 'Das Mikrofon ist blockiert. Bitte in den iPad-Einstellungen für diese App erlauben und die App neu öffnen.',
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

  // Each part is [text, rate, pause before it]; anything said in between ends the sequence.
  async sequence(parts) {
    for (const [text, rate, pause = 0] of parts) {
      const before = this.id;
      if (pause) await new Promise(r => setTimeout(r, pause));
      if (before !== this.id) return;
      const spoken = this.say(text, rate);
      const mine = this.id;
      await spoken;
      if (mine !== this.id) return;
    }
  },

  say(text, rate = 0.95) {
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
      u.pitch = 1;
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

const Mic = {
  id: 0,
  session: 0,
  stream: null,
  input: null,
  meter: null,
  opening: null,
  source: null,
  finish: null,
  floor: 0.006,
  blocked: false,
  broken: false,

  available() {
    return Boolean(Progress.state.mic && !this.broken && Sound.ctx && navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  },

  // Opened before the number is announced and kept open, because switching on takes up to a second.
  open() {
    if (this.stream?.getTracks().some(track => track.readyState === 'live')) return Promise.resolve();
    if (!this.opening) {
      const attempt = this.connect().finally(() => { if (this.opening === attempt) this.opening = null; });
      this.opening = attempt;
    }
    return this.opening;
  },

  async connect() {
    const session = this.session;
    // Safari refuses the microphone while the session is set to playback only.
    if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (session !== this.session) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      this.stream = stream;
      Sound.wake();
      this.input = Sound.ctx.createMediaStreamSource(stream);
      this.meter = Sound.ctx.createAnalyser();
      this.meter.fftSize = 1024;
      this.input.connect(this.meter);
    } catch (error) {
      this.broken = true;
      if (error.name === 'NotAllowedError') this.blocked = true;
      if (session === this.session) this.close();
      throw error;
    }
  },

  close() {
    this.session++;
    this.cancel();
    this.input?.disconnect();
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = this.input = this.meter = this.opening = null;
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    Sound.wake();
  },

  // Resolves with { recording } once he has spoken, or null if he stayed quiet.
  async listen({ onLive, onVoice, onLevel }) {
    const id = ++this.id;
    const samples = new Float32Array(1024);
    let timer = null;
    await this.open();
    if (id !== this.id || !this.stream) return null;
    try {
      const meter = this.meter;
      const recorder = new MediaRecorder(this.stream);
      const chunks = [];
      const stopped = new Promise(resolve => {
        recorder.ondataavailable = e => chunks.push(e.data);
        recorder.onstop = recorder.onerror = resolve;
      });
      recorder.start();
      onLive();

      let heardAt = 0;
      await new Promise(resolve => {
        this.finish = resolve;
        const began = performance.now();
        let run = 0;
        let lastLoud = 0;
        timer = setInterval(() => {
          const now = performance.now();
          meter.getFloatTimeDomainData(samples);
          const volume = Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length);
          const loud = volume > Math.max(0.018, this.floor * 2.8);
          // Learns the room's background noise, slowly enough that speech barely changes it.
          if (!heardAt) this.floor += (volume - this.floor) * (loud ? 0.01 : 0.06);
          run = loud ? run + 1 : 0;
          if (loud) lastLoud = now;
          if (!heardAt && run >= 3) {
            heardAt = now;
            onVoice();
          }
          onLevel(Math.min(1, volume / 0.2));
          if (heardAt ? now - lastLoud > 550 || now - heardAt > 2500 : now - began > 7000) resolve();
        }, 40);
      });
      if (recorder.state !== 'inactive') recorder.stop();
      await stopped;
      if (id !== this.id || !heardAt) return null;
      const data = await new Blob(chunks, { type: recorder.mimeType }).arrayBuffer();
      return { recording: await Sound.ctx.decodeAudioData(data).catch(() => null) };
    } catch (error) {
      this.broken = true;
      this.close();
      throw error;
    } finally {
      clearInterval(timer);
      if (id === this.id) this.finish = null;
    }
  },

  stop() {
    this.finish?.();
  },

  cancel() {
    this.id++;
    this.stop();
    this.source?.stop();
  },

  play(buffer, rate) {
    const data = buffer.getChannelData(0);
    const peak = data.reduce((max, v) => Math.max(max, Math.abs(v)), 0.001);
    const first = data.findIndex(v => Math.abs(v) > peak * 0.15);
    const from = Math.max(0, first / buffer.sampleRate - 0.1);
    const source = Sound.ctx.createBufferSource();
    const gain = Sound.ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = Math.min(8, 0.9 / peak);
    source.connect(gain).connect(Sound.ctx.destination);
    this.source = source;
    return new Promise(resolve => {
      const guard = setTimeout(resolve, (buffer.duration - from) / rate * 1000 + 600);
      source.onended = () => { clearTimeout(guard); this.source = null; resolve(); };
      source.start(0, from);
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

  tap() { this.tone(520, 660, 0, 0.09, 'sine', 0.09); },
  place() { this.tone(240, 130, 0, 0.12, 'triangle', 0.14); },
  pop() { this.tone(900, 90, 0, 0.13, 'square', 0.14); this.tone(1500, 300, 0, 0.07, 'triangle', 0.2); },
  oops() { this.tone(330, 220, 0, 0.16, 'triangle', 0.16); this.tone(260, 190, 0.15, 0.2, 'triangle', 0.16); },
  right() { this.tone(660, 660, 0, 0.13); this.tone(880, 880, 0.11, 0.24); },
  honk() { [0, 0.2].forEach(s => { this.tone(392, 392, s, 0.15, 'square', 0.06); this.tone(494, 494, s, 0.15, 'square', 0.06); }); },
  door() { this.tone(110, 210, 0, 0.5, 'sawtooth', 0.05); },
  whistle() { [0, 0.32].forEach(s => { this.tone(740, 700, s, 0.27, 'triangle', 0.12); this.tone(932, 880, s, 0.27, 'triangle', 0.1); }); },
  whee() { this.tone(320, 1250, 0, 0.55, 'triangle', 0.2); this.tone(1250, 420, 0.55, 0.45, 'triangle', 0.16); this.tone(220, 110, 1.02, 0.16, 'triangle', 0.3); },
  bubbles() { for (let i = 0; i < 16; i++) this.tone(400 + Math.random() * 500, 1000 + Math.random() * 700, i * 0.13, 0.09, 'sine', 0.12); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, f, i * 0.13, i === 5 ? 0.5 : 0.16, 'triangle', 0.2)); }
};
