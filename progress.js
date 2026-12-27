'use strict';

const RANGES = [[1, 2, 3], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]];
const IN_ORDER = ['meet', 'say', 'trace', 'train'];
const TO_TWENTY = Array.from({ length: 21 }, (_, n) => n);
const SAVE_VERSION = 2;

const rangeFor = (id, range) => (id === 'count' && range === '2' ? TO_TWENTY : RANGES[range]);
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
      version: SAVE_VERSION,
      lang: (navigator.language || '').startsWith('de') ? 'de' : 'en',
      sound: true,
      voice: true,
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
      if (['0', '1', '2'].includes(saved.range)) s.range = saved.range;
      // Decks from older versions stop at 10, so counting would end too early.
      const decks = saved.version === SAVE_VERSION ? saved.decks : null;
      Object.entries(decks || {}).forEach(([id, deck]) => {
        if (Array.isArray(deck)) s.decks[id] = [...new Set(deck)].filter(n => rangeFor(id, s.range).includes(n));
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

  range(id) {
    return rangeFor(id, this.state.range);
  },

  // Numbers still to play in this game; saved, so leaving early does not bring back finished ones.
  deck(id) {
    const { decks } = this.state;
    if (!decks[id]?.length) {
      const range = this.range(id);
      if (IN_ORDER.includes(id)) decks[id] = [...range];
      // Counting mixes small groups, so the numbers still grow from 0 to 20.
      else if (id === 'count') decks[id] = [[0, 5], [6, 10], [11, 15], [16, 20]].flatMap(([a, b]) => shuffle(range.filter(n => n >= a && n <= b)));
      else decks[id] = shuffle(range);
    }
    return decks[id];
  },

  finish(id, numbers) {
    this.state.decks[id] = this.state.decks[id].filter(n => !numbers.includes(n));
    this.save();
    return this.state.decks[id];
  },

  options(n, id) {
    const count = this.state.stats[n].ok < 3 ? 2 : 3;
    const others = shuffle(this.range(id).filter(v => v !== n)).slice(0, count - 1);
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
    const { lang, sound, voice } = this.state;
    this.state = { ...this.fresh(), lang, sound, voice };
    this.save();
  }
};
