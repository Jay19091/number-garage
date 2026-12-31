'use strict';

const app = document.getElementById('app');
const overlay = document.getElementById('overlay');
let game = null;

const roundButton = (icon, label, cls = '') => el(`<button class="round-btn ${cls}" aria-label="${label}">${ICONS[icon]}</button>`);

function burst(node) {
  const r = node.getBoundingClientRect();
  confetti(14, r.left + r.width / 2, r.top + r.height / 3);
}

function confetti(count, x, y) {
  const layer = el('<div class="confetti" aria-hidden="true"></div>');
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    const fromTop = x === undefined;
    bit.style.left = fromTop ? `${Math.random() * 100}%` : `${x}px`;
    bit.style.top = fromTop ? '-30px' : `${y}px`;
    bit.style.background = randomOf(NUM_COLORS.slice(1).concat(BALLOON_COLORS));
    bit.style.setProperty('--dx', `${(Math.random() - 0.5) * (fromTop ? 160 : 380)}px`);
    bit.style.setProperty('--dy', fromTop ? '110vh' : `${(Math.random() - 0.4) * 340}px`);
    bit.style.setProperty('--time', `${fromTop ? 2 + Math.random() * 2 : 0.7 + Math.random() * 0.4}s`);
    bit.style.setProperty('--delay', `${fromTop ? Math.random() * 0.9 : 0}s`);
    layer.append(bit);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 5000);
}

function show(name, ...nodes) {
  game?.close();
  game = null;
  overlay.hidden = true;
  overlay.replaceChildren();
  document.querySelectorAll('.confetti').forEach(c => c.remove());
  document.body.dataset.screen = name;
  document.documentElement.lang = Progress.state.lang;
  const screen = el(`<section class="screen ${name}"></section>`);
  screen.append(...nodes);
  app.replaceChildren(screen);
  return screen;
}

function splash() {
  const button = el(`<button class="start" aria-label="${t().ui.start}"><span class="start-numbers">${[1, 2, 3].map(n => digit(n)).join('')}</span>${vehicle('car')}<span class="round-btn go">${ICONS.go}</span></button>`);
  // iOS unlocks audio only in a completed tap, so this one uses click.
  button.addEventListener('click', () => {
    Sound.unlock();
    Voice.unlock();
    Sound.honk();
    home(t().hello);
  });
  show('splash', button);
}

function languageSwitch() {
  const box = el('<div class="flags"></div>');
  [['en', 'English'], ['de', 'Deutsch']].forEach(([lang, label]) => {
    const b = el(`<button class="flag" aria-label="${label}" aria-pressed="${Progress.state.lang === lang}">${ICONS[lang]}</button>`);
    onPress(b, () => {
      Progress.set('lang', lang);
      home(t().hello);
    });
    box.append(b);
  });
  return box;
}

function levelSwitch() {
  const box = el('<div class="levels"></div>');
  [1, 2].forEach(level => {
    const range = Progress.range(level);
    const from = range[0];
    const to = range[range.length - 1];
    const b = el(`<button class="level" aria-label="Level ${level}: ${from}–${to}" aria-pressed="${Progress.state.level === level}"><span class="stars">${ICONS.star.repeat(level)}</span><span>${from}–${to}</span></button>`);
    onPress(b, () => {
      Sound.right();
      Progress.set('level', level);
      home(t().level(level, from, to));
    });
    box.append(b);
  });
  return box;
}

function parentGear() {
  const gear = el(`<button class="gear" aria-label="${t().ui.title}: ${t().ui.hold}">${ICONS.gear}<span class="gear-hint">${t().ui.title}: ${t().ui.hold}</span></button>`);
  let timer = null;
  const stop = () => {
    clearTimeout(timer);
    gear.classList.remove('holding');
  };
  gear.addEventListener('pointerdown', e => {
    gear.setPointerCapture(e.pointerId);
    gear.classList.add('holding');
    timer = setTimeout(() => { if (gear.isConnected) parents(); }, 3000);
  });
  gear.addEventListener('pointerup', stop);
  gear.addEventListener('pointercancel', stop);
  gear.addEventListener('click', e => { if (e.detail === 0) parents(); });
  return gear;
}

function home(greeting) {
  const bar = el('<header class="bar"></header>');
  const garageButton = el(`<button class="garage-btn" aria-label="${t().ui.garage}">${ICONS.garage}</button>`);
  onPress(garageButton, stickers);
  const right = el('<div class="bar-group"></div>');
  right.append(languageSwitch(), parentGear());
  bar.append(garageButton, levelSwitch(), right);

  const cards = el('<div class="cards"></div>');
  Object.keys(GAMES).forEach((id, i) => {
    const card = el(`<button class="card" style="--i:${i}">${CARD_ART[id]()}<span>${t().games[id]}</span></button>`);
    onPress(card, () => play(id));
    cards.append(card);
  });
  show('home', bar, cards);
  Voice.say(greeting || t().home);
}

function play(id) {
  Sound.tap();
  const bar = el('<header class="bar"></header>');
  const back = roundButton('home', t().ui.back);
  const repeat = roundButton('speaker', t().ui.repeat, 'speak');
  const numbers = Progress.range();
  const lights = el(`<div class="lights${Progress.state.level === 2 ? ' teens' : ''}">${numbers.map(n => `<span class="lamp" data-n="${n}">${digit(n, { color: 'currentColor', width: 44 })}</span>`).join('')}</div>`);
  const stage = el('<div class="stage"></div>');
  bar.append(back, lights, repeat);
  show('game', bar, stage);
  const current = new Game(id, stage, [...lights.children]);
  game = current;
  onPress(back, () => { Sound.tap(); home(); });
  onPress(repeat, () => { replay(repeat, 'hop'); current.repeat(); });
  stage.addEventListener('pointerdown', () => { if (!current.busy) current.armIdle(); });
  current.run(() => celebrate(id));
}

async function celebrate(id) {
  const current = game;
  const sticker = Progress.addSticker();
  const panel = el(`<div class="prize"><div class="rays"></div><div class="prize-car">${vehicle(sticker)}</div></div>`);
  const actions = el('<div class="prize-actions"></div>');
  const ids = Object.keys(GAMES);
  const nextId = ids[(ids.indexOf(id) + 1) % ids.length];
  const next = el(`<button class="next-game" aria-label="${t().ui.next}: ${t().games[nextId]}"><span class="next-art">${CARD_ART[nextId]()}</span><span class="next-arrow">${ICONS.next}</span></button>`);
  const back = roundButton('home', t().ui.back);
  onPress(next, () => play(nextId));
  onPress(back, () => home());
  actions.append(back, next);
  const canLevelUp = Progress.state.level === 1;
  if (canLevelUp) {
    const up = el(`<button class="level-up" aria-label="Level 2: 11–20"><span class="stars">${ICONS.star.repeat(2)}</span><span class="up">${ICONS.up}</span></button>`);
    onPress(up, () => {
      Progress.set('level', 2);
      play(id);
    });
    actions.append(up);
  }
  overlay.replaceChildren(panel, actions);
  overlay.hidden = false;
  Sound.fanfare();
  confetti(60);
  await current.say(t().done);
  await current.say(t().sticker(sticker));
  if (canLevelUp) await current.say(t().levelUp);
}

function stickers() {
  Sound.door();
  const bar = el('<header class="bar"></header>');
  const back = roundButton('home', t().ui.back);
  onPress(back, () => { Sound.tap(); home(); });
  bar.append(back);
  const owned = Progress.state.stickers;
  const shelf = el('<div class="shelf"></div>');
  VEHICLE_IDS.forEach(id => {
    const count = Math.min(owned[id] || 0, 20);
    if (!count) {
      shelf.append(el(`<div class="bay-slot empty">${vehicle(id)}</div>`));
      return;
    }
    const slot = el(`<button class="bay-slot" aria-label="${t().count(count, id)}">${vehicle(id)}<span class="badge">${digit(count, { color: '#fff', width: 44 })}</span></button>`);
    onPress(slot, () => {
      replay(slot, 'hop');
      Sound.honk();
      Voice.say(t().count(count, id));
    });
    shelf.append(slot);
  });
  show('stickers', bar, shelf);
  Voice.say(Object.keys(owned).length ? t().garage : t().garageEmpty);
}

function parents() {
  const ui = t().ui;
  const s = Progress.state;
  const segments = (key, options) => {
    const group = el('<div class="segments"></div>');
    options.forEach(([value, label]) => {
      const b = el(`<button aria-pressed="${s[key] === value}">${label}</button>`);
      b.addEventListener('click', () => {
        Progress.set(key, value);
        [...group.children].forEach(x => x.setAttribute('aria-pressed', x === b));
      });
      group.append(b);
    });
    return group;
  };
  const row = (label, ...controls) => {
    const r = el(`<div class="setting"><h2>${label}</h2></div>`);
    r.append(...controls);
    return r;
  };

  const bar = el(`<header class="bar"><h1>${ui.title}</h1></header>`);
  const close = el(`<button class="text-btn">${ui.close}</button>`);
  close.addEventListener('click', () => home());
  bar.append(close);

  const test = el(`<button class="text-btn">${ui.test}</button>`);
  test.addEventListener('click', () => Voice.say(t().hello));
  const numbers = row('Level 1', segments('range', [['2', '0–10'], ['1', '0–5'], ['0', '1–3']]), el(`<p>${ui.rangeHelp}</p>`));
  const voice = row(ui.voice, segments('voice', [[true, ui.on], [false, ui.off]]), test);
  if (!Voice.find(s.lang)) voice.append(el(`<p class="warn">${ui.noVoice}</p>`));
  const mic = row(ui.mic, segments('mic', [[true, ui.on], [false, ui.off]]), el(`<p>${ui.micHelp}</p>`));
  if (Mic.blocked) mic.append(el(`<p class="warn">${ui.micBlocked}</p>`));

  const table = el(`<div class="results">${s.stats.map(({ seen, ok }, n) =>
    `<div class="result"><span class="result-n">${digit(n)}</span><span class="track"><i style="width:${seen ? Math.round(ok / seen * 100) : 0}%"></i></span><span>${seen ? ui.of(ok, seen) : ui.none}</span></div>`).join('')}</div>`);

  const reset = el(`<button class="text-btn danger">${ui.reset}</button>`);
  let armed = false;
  reset.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      reset.textContent = ui.confirm;
      setTimeout(() => {
        if (!armed) return;
        armed = false;
        reset.textContent = ui.reset;
      }, 4000);
      return;
    }
    Progress.reset();
    parents();
  });

  const body = el('<div class="parent-body"></div>');
  body.append(numbers, row(ui.sound, segments('sound', [[true, ui.on], [false, ui.off]])), voice, mic, row(ui.progress, table), reset, el(`<p>${ui.tip}</p>`));
  show('parents', bar, body);
  Voice.stop();
}

Progress.load();
document.querySelector('.passing').innerHTML = vehicle('bus');
// iOS loads its voice list lazily; asking early means it is ready for the first prompt.
if ('speechSynthesis' in window) speechSynthesis.getVoices();

['gesturestart', 'contextmenu', 'dragstart', 'selectstart'].forEach(type => document.addEventListener(type, e => e.preventDefault()));
document.addEventListener('pointerup', () => Sound.wake());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    Voice.stop();
    Mic.close();
  } else Sound.wake();
});

splash();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const worker = navigator.serviceWorker;
  const updating = Boolean(worker.controller);
  let ready = false;
  // Reload only outside a game, so an update never interrupts him.
  const apply = screens => { if (ready && screens.includes(document.body.dataset.screen)) location.reload(); };
  worker.addEventListener('controllerchange', () => {
    ready = updating;
    apply(['splash']);
  });
  worker.register('sw.js').then(registration => {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      apply(['splash', 'home']);
      registration.update().catch(() => {});
    });
  }).catch(() => {});
}
