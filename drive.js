'use strict';

const SIGN_STOP = 0.6;
const SURPRISES = { 5: 'jump', 10: 'tunnel', 15: 'wash', 20: 'jump' };

// All distances are in screen widths, so rotating the iPad needs no recalculation.
class Road {
  constructor(g, view) {
    this.g = g;
    this.view = view;
    this.offset = 0;
    this.speed = 0;
  }

  put(name, at) {
    this[name] = at;
    this.view.style.setProperty(`--${name}`, at);
  }

  drive(to, speed, { stop = false, hold = () => false, onFrame } = {}) {
    this.view.classList.add('moving');
    return new Promise(resolve => {
      let last = performance.now();
      const step = now => {
        if (this.g.dead) return;
        const seconds = Math.min(0.05, (now - last) / 1000);
        last = now;
        const wanted = stop ? Math.min(speed(), Math.max(0.1, (to - this.offset) * 3)) : speed();
        this.speed += (wanted - this.speed) * Math.min(1, seconds * 7);
        this.offset += this.speed * seconds;
        const arrived = this.offset >= to && !hold();
        if (arrived && stop) {
          this.offset = to;
          this.speed = 0;
          this.view.classList.remove('moving');
        }
        this.view.style.setProperty('--offset', this.offset.toFixed(4));
        onFrame?.();
        if (arrived) resolve();
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
}

async function surprise(g, kind, last) {
  const { view, road, hero, thing } = g.ui;
  const front = (hero.getBoundingClientRect().right - 40) / innerWidth;
  let reached = false;
  thing.className = `thing ${kind}`;
  thing.innerHTML = THINGS[kind]();
  road.put('thing', road.offset + 1.1);
  await road.drive(road.offset + { jump: 1.8, tunnel: 2.5, wash: 2.2 }[kind], () => 0.75, {
    onFrame: () => {
      if (reached || road.thing - road.offset > front) return;
      reached = true;
      if (kind === 'jump') {
        replay(hero, 'jumping');
        Sound.whee();
        if (last) confetti(50);
      } else if (kind === 'tunnel') {
        Sound.honk();
        g.wait(700).then(() => Sound.honk());
      } else {
        view.classList.add('washing');
        Sound.bubbles();
        g.wait(2200).then(() => view.classList.replace('washing', 'shiny'));
      }
    }
  });
  thing.className = 'thing';
  thing.innerHTML = '';
  await g.praise();
  view.classList.remove('shiny');
}

async function driveGame(g) {
  const n = g.next();
  const word = t().number(n);
  const opening = !g.ui;
  if (opening) {
    const view = el(`<div class="drive"><div class="far"></div><div class="bushes"></div><div class="lane"></div>
      <div class="post"><div class="post-sign"></div></div><div class="thing"></div>
      <button class="hero" aria-label="${t().ui.go}"><span class="hero-in">${heroCar()}<span class="waves">${ICONS.waves}</span><span class="sparkles">${ICONS.sparkles}</span></span></button>
      <span class="ear">${ICONS.mic}</span></div>`);
    g.stage.append(view);
    const hero = view.querySelector('.hero');
    g.ui = { view, hero, road: new Road(g, view), sign: view.querySelector('.post-sign'), thing: view.querySelector('.thing'), tap: null };
    onPress(hero, () => g.ui.tap?.());
  }
  const { view, road, sign } = g.ui;
  g.reminders = 0;
  sign.innerHTML = digit(n);
  road.put('sign', road.offset + 1.1);
  await road.drive(road.sign - SIGN_STOP, () => 0.85, { stop: true });
  const ready = async () => {
    await g.visible();
    if (Mic.available()) await g.alive(Mic.open().catch(() => {}));
  };
  await ready();
  if (opening) await g.say(Mic.available() ? t().driveHow : t().driveTap);

  let leaving = null;
  let level = 0;
  let echoing = false;
  const leave = speed => road.drive(road.sign + 0.45, speed, { hold: () => echoing });
  const turn = () => new Promise(resolve => {
    const end = result => {
      g.again = g.ui.tap = null;
      g.busy = true;
      view.classList.remove('listening', 'your-turn');
      resolve(result);
    };
    g.ui.tap = () => {
      if (leaving) return;
      end('tap');
      Mic.cancel();
    };
    g.again = () => {
      if (leaving) return;
      end('again');
      Mic.cancel();
    };
    if (!Mic.available()) {
      view.classList.add('your-turn');
      g.busy = false;
      g.armIdle();
      return;
    }
    const mine = g.again;
    const current = () => g.again === mine;
    Mic.listen({
      onLive: () => { if (current()) view.classList.add('listening'); },
      onLevel: v => {
        level = v;
        view.style.setProperty('--level', v.toFixed(2));
      },
      onVoice: () => {
        if (!current()) return;
        echoing = true;
        leaving = leave(() => 0.45 + level * 1.5);
      }
    }).then(
      heard => { if (current()) end(heard || (leaving ? {} : 'quiet')); },
      () => { if (current()) end(leaving ? {} : 'no-mic'); }
    );
  });

  let quiet = 0;
  let result = null;
  do {
    await ready();
    view.classList.add('talking');
    replay(sign, 'hop');
    await g.say(word, CLEAR);
    view.classList.remove('talking');
    result = await turn();
    if (result === 'no-mic') await g.say(t().driveTap);
    if (result === 'quiet' && !document.hidden) quiet++;
  } while (['again', 'no-mic'].includes(result) || (result === 'quiet' && quiet < 2));

  if (!leaving) {
    if (result === 'tap') Sound.honk();
    leaving = leave(() => (result === 'tap' ? 0.95 : 0.4));
  }
  if (result.recording) {
    view.classList.add('talking');
    await g.alive(Mic.play(result.recording, 1.5));
    view.classList.remove('talking');
  }
  echoing = false;
  await leaving;
  if (SURPRISES[n]) await surprise(g, SURPRISES[n], n === 20);
  return [n];
}
