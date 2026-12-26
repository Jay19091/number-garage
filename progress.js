'use strict';

const STAGES = [[1, 2, 3], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]];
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
      range: 'auto',
      stage: 0,
      stats: Array.from({ length: 11 }, () => ({ seen: 0, ok: 0, recent: [] })),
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
      if (['auto', '0', '1', '2'].includes(saved.range)) s.range = saved.range;
      if ([0, 1, 2].includes(saved.stage)) s.stage = saved.stage;
      s.stats.forEach((stat, n) => {
        const old = saved.stats?.[n];
        if (!old) return;
        stat.seen = Number(old.seen) || 0;
        stat.ok = Number(old.ok) || 0;
        stat.recent = Array.isArray(old.recent) ? old.recent.slice(-6).map(v => (v ? 1 : 0)) : [];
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
    this.save();
  },

  stage() {
    return this.state.range === 'auto' ? this.state.stage : Number(this.state.range);
  },

  range() {
    return STAGES[this.stage()];
  },

  pick(previous) {
    const pool = this.range().filter(n => n !== previous);
    const weights = pool.map(n => {
      const { recent, ok } = this.state.stats[n];
      const misses = recent.filter(v => !v).length;
      return 1 + misses * 1.5 + (ok < 3 ? 2 : 0);
    });
    let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
    return pool.find((_, i) => (roll -= weights[i]) < 0) ?? pool[pool.length - 1];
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
    stat.recent = [...stat.recent, firstTry ? 1 : 0].slice(-6);
    this.save();
  },

  tryAdvance() {
    const s = this.state;
    if (s.range !== 'auto' || s.stage >= 2) return false;
    const ready = STAGES[s.stage].every(n => {
      const { ok, recent } = s.stats[n];
      return ok >= 3 && recent.slice(-4).filter(Boolean).length >= 3;
    });
    if (ready) {
      s.stage++;
      this.save();
    }
    return ready;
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
