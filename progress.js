'use strict';

const upTo = max => Array.from({ length: max + 1 }, (_, n) => n);
const LEVEL_ONE = [[1, 2, 3], upTo(5), upTo(10)];
const LEVEL_TWO = upTo(20).slice(11);
const numbersFor = (level, range) => (level === 2 ? LEVEL_TWO : LEVEL_ONE[range]);
const IN_ORDER = ['meet', 'say', 'trace', 'train'];
const STORE_KEY = 'number-garage-v1';

const randomOf = list => list[Math.floor(Math.random() * list.length)];

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const Progress = {
  state: null,

  fresh() {
    return {
      lang: (navigator.language || '').startsWith('de') ? 'de' : 'en',
      sound: true,
      voice: true,
      mic: true,
      level: 1,
      range: '2',
      decks: {},
      stats: Array.from({ length: 21 }, () => ({ seen: 0, ok: 0 })),
      stickers: {}
    };
  },

  load() {
    const s = this.fresh();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { /* storage blocked or damaged */ }
    if (saved && typeof saved === 'object') {
      if (['en', 'de'].includes(saved.lang)) s.lang = saved.lang;
      if (typeof saved.sound === 'boolean') s.sound = saved.sound;
      if (typeof saved.voice === 'boolean') s.voice = saved.voice;
      if (typeof saved.mic === 'boolean') s.mic = saved.mic;
      if (['0', '1', '2'].includes(saved.range)) s.range = saved.range;
      if (saved.level === 2) s.level = 2;
      Object.entries(saved.decks || {}).forEach(([key, deck]) => {
        const allowed = numbersFor(key.endsWith('-2') ? 2 : 1, s.range);
        if (Array.isArray(deck)) s.decks[key] = [...new Set(deck)].filter(n => allowed.includes(n));
      });
      s.stats.forEach((stat, n) => {
        const old = saved.stats?.[n];
        if (!old) return;
        stat.seen = Number(old.seen) || 0;
        stat.ok = Number(old.ok) || 0;
      });
      VEHICLE_IDS.forEach(id => {
        const count = Number(saved.stickers?.[id]);
        if (count > 0) s.stickers[id] = Math.floor(count);
      });
    }
    this.state = s;
  },

  save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(this.state)); } catch { /* private mode: play without saving */ }
  },

  set(key, value) {
    this.state[key] = value;
    if (key === 'range') this.state.decks = {};
    this.save();
  },

  range(level = this.state.level) {
    return numbersFor(level, this.state.range);
  },

  // Each level keeps its own unfinished games.
  deckKey(id) {
    return this.state.level === 2 ? `${id}-2` : id;
  },

  // Numbers still to play in this game; saved, so leaving early does not bring back finished ones.
  deck(id) {
    const { decks } = this.state;
    const key = this.deckKey(id);
    if (!decks[key]?.length) {
      const range = this.range();
      if (IN_ORDER.includes(id)) decks[key] = [...range];
      // Mixed only within small groups, so the numbers still grow.
      else decks[key] = [[0, 5], [6, 10], [11, 15], [16, 20]].flatMap(([a, b]) => shuffle(range.filter(n => n >= a && n <= b)));
    }
    return decks[key];
  },

  finish(id, numbers) {
    const key = this.deckKey(id);
    this.state.decks[key] = this.state.decks[key].filter(n => !numbers.includes(n));
    this.save();
    return this.state.decks[key];
  },

  options(n) {
    const count = this.state.stats[n].ok < 3 ? 2 : 3;
    const others = shuffle(this.range().filter(v => v !== n)).slice(0, count - 1);
    return shuffle([n, ...others]);
  },

  record(n, firstTry) {
    const stat = this.state.stats[n];
    stat.seen++;
    if (firstTry) stat.ok++;
    this.save();
  },

  addSticker() {
    const { stickers } = this.state;
    const missing = VEHICLE_IDS.filter(id => !stickers[id]);
    const id = randomOf(missing.length ? missing : VEHICLE_IDS);
    stickers[id] = (stickers[id] || 0) + 1;
    this.save();
    return id;
  },

  reset() {
    const { lang, sound, voice, mic } = this.state;
    this.state = { ...this.fresh(), lang, sound, voice, mic };
    this.save();
  }
};
