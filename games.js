'use strict';

function el(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

// Reacts on touch-down, since small children often slide their finger; click covers keyboards.
function onPress(node, fn) {
  node.addEventListener('pointerdown', e => { if (e.button === 0) fn(e); });
  node.addEventListener('click', e => { if (e.detail === 0) fn(e); });
}

function replay(node, cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}

function draggable(node, { can, tap, drop }) {
  let id = null;
  let startX = 0;
  let startY = 0;
  let moved = false;
  node.addEventListener('pointerdown', e => {
    if (id !== null || e.button !== 0 || !can()) return;
    id = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    moved = false;
    node.setPointerCapture(id);
    node.classList.add('dragging');
  });
  node.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 12) moved = true;
    node.style.translate = `${dx}px ${dy}px`;
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    node.classList.remove('dragging');
    node.style.translate = '';
    if (e.type === 'pointercancel' || !can()) return;
    if (moved) drop(e.clientX, e.clientY);
    else tap();
  };
  node.addEventListener('pointerup', end);
  node.addEventListener('pointercancel', end);
  node.addEventListener('click', e => { if (e.detail === 0 && can()) tap(); });
}

function near(node, x, y, margin = 30) {
  const r = node.getBoundingClientRect();
  return x > r.left - margin && x < r.right + margin && y > r.top - margin && y < r.bottom + margin;
}

class Game {
  constructor(id, stage, lamps) {
    this.id = id;
    this.stage = stage;
    this.lamps = lamps;
    this.round = 0;
    this.busy = true;
    this.dead = false;
    this.prompt = '';
    this.last = null;
    this.kinds = [];
  }

  // Once the game is closed, wait() and say() never resolve, so its rounds simply stop.
  wait(ms) {
    return new Promise(r => setTimeout(() => { if (!this.dead) r(); }, ms));
  }

  say(text, rate) {
    this.quietIdle();
    return new Promise(r => Voice.say(text, rate).then(() => { if (!this.dead) r(); }));
  }

  ask(text) {
    this.prompt = text;
    this.busy = false;
    this.reminders = 0;
    Voice.say(text);
    this.armIdle();
  }

  repeat() {
    if (this.busy) return;
    Voice.say(this.prompt);
    this.armIdle();
  }

  quietIdle() {
    clearTimeout(this.idle);
  }

  armIdle() {
    this.quietIdle();
    this.idle = setTimeout(() => {
      if (this.dead || this.busy || this.reminders >= 2) return;
      this.reminders++;
      this.repeat();
    }, 14000);
  }

  next() {
    this.last = this.deck[0];
    return this.last;
  }

  vehicleKind() {
    if (!this.kinds.length) this.kinds = shuffle(VEHICLE_IDS);
    return this.kinds.pop();
  }

  praise() {
    return this.say(randomOf(t().praise));
  }

  async countAloud(nodes) {
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].classList.add('shown');
      replay(nodes[i], 'hop');
      Sound.tap();
      await this.say(t().number(i + 1));
    }
  }

  light() {
    this.lamps.forEach(l => l.classList.toggle('lit', !this.deck.includes(Number(l.dataset.n))));
  }

  async run(finish) {
    this.deck = Progress.deck(this.id);
    this.light();
    for (this.round = 0; this.deck.length; this.round++) {
      this.busy = true;
      if (this.id !== 'meet') this.stage.replaceChildren();
      const played = await GAMES[this.id](this);
      this.deck = Progress.finish(this.id, played);
      this.light();
      await this.wait(400);
    }
    finish();
  }

  close() {
    this.dead = true;
    this.quietIdle();
    Voice.stop();
    Mic.cancel();
  }
}

function answer(g, buttons, n) {
  let misses = 0;
  return new Promise(resolve => buttons.forEach(b => onPress(b, async () => {
    if (g.busy) return;
    g.busy = true;
    const picked = Number(b.dataset.n);
    if (picked === n) {
      Progress.record(n, misses === 0);
      resolve(b);
      return;
    }
    misses++;
    Sound.oops();
    replay(b, 'wobble');
    await g.say(t().that(picked));
    if (misses >= 2) {
      buttons.find(x => Number(x.dataset.n) === n).classList.add('glow');
      await g.say(t().look);
    }
    g.ask(g.prompt);
  })));
}

const numberCard = n => el(`<button class="number-card" data-n="${n}" aria-label="${n}">${digit(n)}</button>`);
const columnsFor = n => (n <= 3 ? Math.max(n, 1) : n <= 6 ? 3 : 5);

function trackPoint(path, length, s) {
  const p = path.getPointAtLength(s);
  const a = path.getPointAtLength(Math.max(0, s - 3));
  const b = path.getPointAtLength(Math.min(length, s + 3));
  return { x: p.x, y: p.y, angle: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI };
}

const GAMES = {
  async meet(g) {
    const range = Progress.range();
    const opening = !g.ui;
    if (opening) {
      const garage = el(`<button class="garage" aria-label="${t().ui.go}"><span class="roof"><span class="plate"></span></span><span class="bay"><span class="parked"></span><span class="door"></span></span></button>`);
      const strip = el('<div class="strip"></div>');
      g.ui = { garage, strip, cards: range.map(numberCard), pick: null };
      strip.append(...g.ui.cards);
      g.ui.cards.forEach(c => onPress(c, () => { if (!c.classList.contains('seen')) g.ui.pick?.(Number(c.dataset.n)); }));
      onPress(garage, () => g.ui.pick?.(g.ui.hint));
      g.stage.append(garage, strip);
    }
    const { garage, cards } = g.ui;
    const plate = garage.querySelector('.plate');
    const door = garage.querySelector('.door');
    const parked = garage.querySelector('.parked');

    g.ui.hint = g.deck[0];
    cards.forEach(c => {
      const n = Number(c.dataset.n);
      c.classList.toggle('glow', n === g.ui.hint);
      c.classList.toggle('seen', !g.deck.includes(n));
    });
    if (opening) {
      plate.innerHTML = door.innerHTML = digit(g.ui.hint);
      g.ask(t().tapNumber);
    } else {
      g.prompt = t().tapNumber;
      g.busy = false;
      g.reminders = 0;
      g.armIdle();
    }

    const n = await new Promise(resolve => { g.ui.pick = resolve; });
    g.ui.pick = null;
    g.busy = true;
    g.last = n;
    cards.forEach(c => {
      c.classList.remove('glow');
      c.classList.toggle('chosen', Number(c.dataset.n) === n);
    });
    if (garage.classList.contains('open')) {
      garage.classList.remove('open');
      Sound.door();
      await g.wait(600);
    }
    const kind = g.vehicleKind();
    parked.style.setProperty('--cols', columnsFor(n));
    parked.innerHTML = Array.from({ length: n }, () => `<span class="spot-car">${vehicle(kind)}</span>`).join('');
    plate.innerHTML = door.innerHTML = digit(n);
    replay(door, 'nudge');
    await g.say(t().number(n));
    garage.classList.add('open');
    Sound.door();
    await g.wait(650);
    await g.countAloud([...parked.children]);
    if (n) Sound.honk();
    await g.say(n ? t().count(n, kind) : `${t().count(0, 'car')} ${t().empty}`);
    cards.forEach(c => c.classList.remove('chosen'));
    return [n];
  },

  async say(g) {
    const n = g.next();
    const view = el(`<div class="speaking"><div class="speaking-row">${talker()}<button class="bubble" aria-label="${t().ui.repeat}">${digit(n)}</button></div>
      <div class="speaking-row"><div class="sign">${dots(n)}</div><button class="round-btn go said" aria-label="${t().ui.said}">${ICONS.check}</button></div></div>`);
    g.stage.append(view);
    const word = t().number(n);
    const said = view.querySelector('.said');
    const mic = Mic.available() ? el(`<button class="round-btn mic" aria-label="${t().ui.record}">${ICONS.mic}</button>`) : null;
    if (mic) said.before(mic);
    const speak = async rate => {
      view.classList.add('talking');
      await g.say(word, rate);
      view.classList.remove('talking');
    };
    const yourTurn = () => {
      view.classList.add('your-turn');
      g.prompt = word;
      g.busy = false;
      g.armIdle();
    };
    g.reminders = 0;

    if (g.round === 0) await g.say(t().listen);
    await speak(0.6);
    await g.wait(250);
    await speak();
    await g.say(mic ? t().useMic : t().yourTurn);
    onPress(view.querySelector('.bubble'), async () => {
      if (g.busy) return;
      g.busy = true;
      view.classList.remove('your-turn');
      await speak(0.6);
      yourTurn();
    });
    if (mic) onPress(mic, async () => {
      if (Mic.recorder) {
        Mic.stop();
        return;
      }
      if (g.busy) return;
      g.busy = true;
      g.quietIdle();
      Voice.stop();
      view.classList.remove('your-turn', 'heard');
      let recording = null;
      try {
        recording = await Mic.record(() => view.classList.add('recording'));
      } catch {
        mic.remove();
      }
      if (g.dead) return;
      view.classList.remove('recording');
      if (recording && Mic.peak(recording) < 0.01) {
        await g.say(t().notHeard);
      } else if (recording) {
        await speak();
        view.classList.add('playing');
        await Mic.play(recording);
        if (g.dead) return;
        view.classList.remove('playing');
        view.classList.add('heard');
      }
      yourTurn();
    });
    const finished = new Promise(resolve => onPress(said, () => { if (!g.busy) resolve(); }));
    yourTurn();
    await finished;
    g.busy = true;
    view.classList.remove('your-turn');
    Sound.right();
    replay(view.querySelector('.bubble'), 'cheer');
    await speak();
    await g.praise();
    return [n];
  },

  async count(g) {
    const n = g.next();
    const max = Math.max(...Progress.range());
    const spots = max <= 3 ? 3 : max <= 5 ? 6 : n <= 10 ? 10 : 20;
    const kind = g.vehicleKind();
    const lot = el(`<div class="lot${spots === 20 ? ' twenty' : ''}" style="--cols:${columnsFor(spots)}">${Array.from({ length: spots }, (_, i) =>
      `<div class="spot">${i < n ? `<button class="parked-car" aria-label="${ITEMS[kind][Progress.state.lang][0]}">${vehicle(kind)}<span class="badge"></span></button>` : ''}</div>`).join('')}</div>`);
    const choices = el('<div class="choices"></div>');
    g.stage.append(lot, choices);

    if (n) {
      let counted = 0;
      const cars = [...lot.querySelectorAll('.parked-car')];
      g.ask(t().tapEach(kind));
      await new Promise(resolve => cars.forEach(car => onPress(car, async () => {
        if (g.busy) return;
        if (car.classList.contains('counted')) {
          Sound.honk();
          return;
        }
        const mine = ++counted;
        car.classList.add('counted');
        car.querySelector('.badge').innerHTML = digit(mine, { color: '#fff', width: 44 });
        replay(car, 'hop');
        Sound.place();
        if (mine === n) g.busy = true;
        await g.say(t().number(mine));
        if (mine === n) resolve();
        else if (!g.busy) g.armIdle();
      })));
    }

    const cards = Progress.options(n).map(numberCard);
    choices.append(...cards);
    g.ask(t().howMany(kind));
    const right = await answer(g, cards, n);
    cards.filter(c => c !== right).forEach(c => c.classList.add('gone'));
    right.classList.add('win');
    Sound.right();
    await g.say(t().count(n, kind));
    await g.praise();
    return [n];
  },

  async trace(g) {
    const n = g.next();
    const { w, s: strokes } = DIGITS[n];
    const board = el(`<div class="trace"><svg class="road-map" viewBox="-14 -14 ${w + 28} 308" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      ${strokes.map(d => `<path d="${d}" stroke="#4a5264" stroke-width="58"/>`).join('')}
      ${strokes.map(d => `<path d="${d}" stroke="#fff" stroke-width="4" stroke-dasharray="13 15" opacity=".85"/>`).join('')}
      ${strokes.map(d => `<path class="done" d="${d}" stroke="${numColor(n)}" stroke-width="42" visibility="hidden"/>`).join('')}
      <circle class="goal" r="15" fill="#ffd45c" stroke="#fff" stroke-width="5"/><circle class="guide" r="10" fill="#fff" stroke="#e8453c" stroke-width="4"/>
      <g class="driver"><g class="driver-in">${topCar()}</g></g></svg><div class="tray${n > 10 ? ' two-rows' : ''}"></div></div>`);
    g.stage.append(board);
    const map = board.querySelector('svg');
    const paths = [...board.querySelectorAll('.done')];
    const driver = board.querySelector('.driver');
    const guide = board.querySelector('.guide');
    const goal = board.querySelector('.goal');
    g.ask(t().trace(n));

    for (const path of paths) {
      await new Promise(resolve => {
        const length = path.getTotalLength();
        let pos = 0;
        let pointer = null;
        let lastFinger = null;
        const end = path.getPointAtLength(length);
        goal.setAttribute('cx', end.x);
        goal.setAttribute('cy', end.y);
        path.setAttribute('stroke-dasharray', `0 ${length + 60}`);

        const draw = () => {
          const p = trackPoint(path, length, pos);
          driver.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.angle})`);
          path.setAttribute('visibility', pos > 1 ? 'visible' : 'hidden');
          path.setAttribute('stroke-dasharray', `${pos} ${length + 60}`);
        };
        draw();

        const started = performance.now();
        const showGuide = now => {
          if (g.dead || pos >= length) return;
          const ahead = pos + (((now - started) / 1000 * 110) % Math.max(length - pos, 60));
          const p = path.getPointAtLength(Math.min(ahead, length));
          guide.setAttribute('cx', p.x);
          guide.setAttribute('cy', p.y);
          guide.setAttribute('visibility', pointer === null ? 'visible' : 'hidden');
          requestAnimationFrame(showGuide);
        };
        requestAnimationFrame(showGuide);

        const toMap = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse());
        // Looking only a short way ahead stops shortcuts where a digit crosses itself.
        const follow = finger => {
          let best = pos;
          let bestDistance = 48;
          for (let s = pos; s <= Math.min(length, pos + 56); s += 4) {
            const p = path.getPointAtLength(s);
            const distance = Math.hypot(p.x - finger.x, p.y - finger.y);
            if (distance < bestDistance) {
              bestDistance = distance;
              best = s;
            }
          }
          pos = best;
          if (length - pos < 30) pos = length;
        };

        const down = e => {
          if (pointer !== null) return;
          const finger = toMap(e);
          const p = path.getPointAtLength(pos);
          if (Math.hypot(p.x - finger.x, p.y - finger.y) > 75) {
            replay(driver.firstElementChild, 'honking');
            Sound.honk();
            return;
          }
          pointer = e.pointerId;
          lastFinger = finger;
          map.setPointerCapture(pointer);
          g.quietIdle();
        };
        const move = e => {
          if (e.pointerId !== pointer) return;
          const finger = toMap(e);
          const steps = Math.max(1, Math.ceil(Math.hypot(finger.x - lastFinger.x, finger.y - lastFinger.y) / 10));
          for (let i = 1; i <= steps && pos < length; i++) {
            follow({ x: lastFinger.x + (finger.x - lastFinger.x) * i / steps, y: lastFinger.y + (finger.y - lastFinger.y) * i / steps });
          }
          lastFinger = finger;
          draw();
          if (pos >= length) {
            map.removeEventListener('pointerdown', down);
            map.removeEventListener('pointermove', move);
            map.removeEventListener('pointerup', up);
            map.removeEventListener('pointercancel', up);
            Sound.place();
            resolve();
          }
        };
        const up = e => {
          if (e.pointerId !== pointer) return;
          pointer = null;
          g.armIdle();
        };
        map.addEventListener('pointerdown', down);
        map.addEventListener('pointermove', move);
        map.addEventListener('pointerup', up);
        map.addEventListener('pointercancel', up);
      });
    }

    g.busy = true;
    [driver, guide, goal].forEach(x => x.remove());
    Sound.right();
    replay(map, 'cheer');
    const kind = g.vehicleKind();
    const tray = board.querySelector('.tray');
    tray.innerHTML = Array.from({ length: n }, () => `<span class="spot-car">${vehicle(kind)}</span>`).join('');
    for (const car of tray.children) {
      car.classList.add('shown');
      replay(car, 'hop');
      Sound.tap();
      await g.wait(170);
    }
    await g.say(t().count(n, kind));
    return [n];
  },

  async pop(g) {
    const n = g.next();
    const kind = g.vehicleKind();
    const colors = shuffle([0, 1, 2, 3]);
    const sky = el(`<div class="sky"><div class="sign">${dots(n)}</div><div class="balloons"></div></div>`);
    const balloons = Progress.options(n).map((v, i) =>
      el(`<button class="balloon" data-n="${v}" aria-label="${v}" style="--i:${i}"><span class="bob">${balloon(v, colors[i])}<span class="basket">${vehicle(kind)}</span></span></button>`));
    sky.querySelector('.balloons').append(...balloons);
    g.stage.append(sky);
    g.ask(t().pop(n));
    const right = await answer(g, balloons, n);
    Sound.pop();
    right.classList.add('popped');
    burst(right);
    await g.wait(250);
    Sound.right();
    await g.say(t().number(n));
    await g.praise();
    return [n];
  },

  async load(g) {
    const n = g.next();
    const total = Math.max(4, n + 2);
    const yard = el(`<div class="yard${n > 10 ? ' heap' : ''}"><div class="sign big">${digit(n)}</div>
      <div class="big-truck">${bigTruck()}<div class="bed ghosts"></div><div class="bed real"></div></div>
      <div class="stock"></div><button class="round-btn go" aria-label="${t().ui.go}">${ICONS.go}</button></div>`);
    const lorry = yard.querySelector('.big-truck');
    const bed = yard.querySelector('.real');
    const stock = yard.querySelector('.stock');
    const go = yard.querySelector('.go');
    let misses = 0;
    let lastMove = 0;

    const move = (box, target) => {
      lastMove = performance.now();
      target.append(box);
      Sound.place();
      replay(box, 'hop');
      g.say(bed.childElementCount ? t().number(bed.childElementCount) : t().number(0)).then(() => { if (!g.busy) g.armIdle(); });
    };
    for (let i = 0; i < total; i++) {
      const box = el(`<button class="crate" aria-label="${ITEMS.crate[Progress.state.lang][0]}">${crate()}</button>`);
      draggable(box, {
        // A double tap would otherwise also grab the crate that slides into place.
        can: () => !g.busy && performance.now() - lastMove > 300,
        tap: () => move(box, box.parentElement === bed ? stock : bed),
        drop: (x, y) => {
          const onTruck = near(lorry, x, y);
          if (onTruck !== (box.parentElement === bed)) move(box, onTruck ? bed : stock);
        }
      });
      stock.append(box);
    }
    g.stage.append(yard);
    g.ask(t().load(n));

    await new Promise(resolve => onPress(go, async () => {
      if (g.busy) return;
      g.busy = true;
      const have = bed.childElementCount;
      if (have === n) {
        resolve();
        return;
      }
      misses++;
      Sound.oops();
      replay(lorry, 'wobble');
      await g.say(t().loadWrong(have, n));
      if (misses >= 2) yard.querySelector('.ghosts').innerHTML = '<span class="ghost"></span>'.repeat(n);
      g.ask(t().load(n));
    }));
    Progress.record(n, misses === 0);
    Sound.right();
    await g.say(t().count(n, 'crate'));
    Sound.honk();
    lorry.classList.add('drive-right');
    await g.praise();
    await g.wait(500);
    return [n];
  },

  async train(g) {
    // Trains of three or four wagons that together use every number once.
    const numbers = g.deck.slice(0, g.deck.length % 3 ? 4 : 3);
    const length = numbers.length;
    const columns = length + 1;
    const view = el(`<div class="station" style="--cols:${columns}"><div class="train"><div class="cell engine">${vehicle('loco')}</div>${numbers.map(() => '<div class="cell slot"></div>').join('')}</div><div class="siding"></div></div>`);
    const slots = [...view.querySelectorAll('.slot')];
    const siding = view.querySelector('.siding');
    const train = view.querySelector('.train');
    let at = 0;
    let misses = 0;
    let turn = 0;

    const mark = () => slots.forEach((s, i) => s.classList.toggle('wanted', i === at));
    const question = () => (at ? t().next : t().find(numbers[0]));

    await new Promise(resolve => {
      const place = async (node, index) => {
        const mine = ++turn;
        const n = numbers[index];
        slots[index].append(node);
        node.classList.add('placed');
        node.classList.remove('glow');
        Sound.place();
        if (index === at) {
          Progress.record(n, misses === 0);
          misses = 0;
        }
        while (at < length && slots[at].firstElementChild) at++;
        mark();
        if (at === length) g.busy = true;
        await g.say(t().number(n));
        if (mine !== turn) return;
        if (at === length) resolve();
        else g.ask(question());
      };
      const refuse = async (node, n) => {
        turn++;
        g.busy = true;
        misses++;
        Sound.oops();
        replay(node, 'wobble');
        await g.say(t().that(n));
        if (misses >= 2) {
          siding.querySelector(`[data-n="${numbers[at]}"]`)?.classList.add('glow');
          await g.say(t().look);
        }
        g.ask(t().find(numbers[at]));
      };

      shuffle(numbers).forEach(n => {
        const node = el(`<button class="wagon" data-n="${n}" aria-label="${n}">${wagon(n)}</button>`);
        draggable(node, {
          can: () => !g.busy && !node.classList.contains('placed'),
          tap: () => (n === numbers[at] ? place(node, at) : refuse(node, n)),
          drop: (x, y) => {
            const own = numbers.indexOf(n);
            if (near(slots[own], x, y, 24)) place(node, own);
            else if (near(train, x, y)) (n === numbers[at] ? place(node, at) : refuse(node, n));
          }
        });
        siding.append(node);
      });
      g.stage.append(view);
      mark();
      g.ask(question());
    });

    await g.wait(200);
    for (const slot of slots) {
      replay(slot.firstElementChild, 'hop');
      Sound.tap();
      await g.say(t().number(Number(slot.firstElementChild.dataset.n)));
    }
    Sound.whistle();
    train.classList.add('drive-left');
    await g.praise();
    await g.wait(600);
    return numbers;
  }
};
