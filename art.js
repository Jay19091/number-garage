'use strict';

const NUM_COLORS = ['#5b6475', '#d93636', '#1f6fd6', '#1d8a4c', '#c2570c', '#7b3fc4', '#0b7f8c', '#c22a78', '#8a5a12', '#3949ab', '#a3301f'];

const DIGITS = [
  { w: 200, s: ['M100 30C45 30 30 85 30 140C30 195 45 250 100 250C155 250 170 195 170 140C170 85 155 30 100 30'] },
  { w: 200, s: ['M60 88L118 34L118 250'] },
  { w: 200, s: ['M40 90C40 50 68 30 102 30C140 30 165 55 165 90C165 135 110 180 40 250L168 250'] },
  { w: 200, s: ['M42 62C55 40 75 30 100 30C138 30 158 55 158 84C158 115 135 134 92 134C138 134 165 158 165 192C165 228 138 250 100 250C70 250 48 238 35 214'] },
  { w: 200, s: ['M112 30L32 178L172 178', 'M132 108L132 250'] },
  { w: 200, s: ['M60 30L52 130C65 115 85 108 105 108C145 108 167 138 167 178C167 222 138 250 98 250C68 250 48 238 35 215', 'M60 30L156 30'] },
  { w: 200, s: ['M140 30C85 50 35 105 35 175C35 222 62 250 100 250C138 250 165 222 165 184C165 146 138 122 102 122C68 122 40 145 35 175'] },
  { w: 200, s: ['M35 30L166 30L85 250'] },
  { w: 200, s: ['M150 70C145 42 122 30 100 30C70 30 48 50 48 80C48 115 80 128 100 138C130 152 162 165 162 200C162 232 135 250 100 250C65 250 38 232 38 200C38 165 72 152 100 138C125 126 152 112 152 80L150 70'] },
  { w: 200, s: ['M160 90C155 52 130 30 100 30C62 30 38 58 38 92C38 128 62 152 98 152C135 152 160 125 160 90C163 150 150 205 112 250'] },
  { w: 330, s: ['M30 88L84 34L84 250', 'M218 30C163 30 148 85 148 140C148 195 163 250 218 250C273 250 288 195 288 140C288 85 273 30 218 30'] }
];

const numColor = n => NUM_COLORS[n > 10 ? n - 10 : n];

// Digit paths hold only absolute x y pairs, so every other number is an x.
const shiftPath = (path, dx) => {
  let i = 0;
  return path.replace(/\d+/g, v => (i++ % 2 ? v : Number(v) + dx));
};
for (let n = 11; n <= 20; n++) {
  const [tens, shift, w] = n < 20 ? [1, -30, 330] : [2, 0, 405];
  DIGITS.push({ w, s: [...DIGITS[tens].s.map(p => shiftPath(p, shift)), ...DIGITS[n % 10].s.map(p => shiftPath(p, w - 206))] });
}

function digit(n, { color = numColor(n), width = 38, attrs = '' } = {}) {
  const d = DIGITS[n];
  return `<svg class="digit" viewBox="0 0 ${d.w} 280" ${attrs} fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d.s.map(p => `<path d="${p}"/>`).join('')}</svg>`;
}

const svg = (box, inner, cls = '') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
const wheel = (x, y = 65, r = 11) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#2c3240"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#cfd6e2"/>`;
const eyes = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/><circle cx="${x + 9}" cy="${y}" r="5" fill="#fff"/><circle cx="${x + 1.5}" cy="${y}" r="2.6" fill="#20242e"/><circle cx="${x + 10.5}" cy="${y}" r="2.6" fill="#20242e"/>`;
const smile = (x, y) =>
  `<path d="M${x} ${y}q5 6 10 0" fill="none" stroke="#20242e" stroke-width="2.4" stroke-linecap="round"/>`;
const GLASS = '#cdeefc';

function carBody(color, extra = '', mouth = smile(94, 54)) {
  return `<path d="M7 64V49Q7 41 17 39L30 21Q33 16 40 16H70Q77 16 81 21L93 38L106 41Q114 43 114 52V64Z" fill="${color}"/>
    <path d="M35 37L43 24H55V37Z" fill="${GLASS}"/><path d="M60 24H70L81 37H60Z" fill="${GLASS}"/>
    ${extra}<circle cx="110" cy="50" r="3.6" fill="#ffe27a"/>${eyes(64, 31)}${mouth}${wheel(30)}${wheel(90)}`;
}

function vanBody(color, extra = '') {
  return `<path d="M6 64V20Q6 12 14 12H82Q88 12 91 17L104 38Q114 41 114 50V64Z" fill="${color}"/>
    <path d="M78 20H84L96 38H78Z" fill="${GLASS}"/>${extra}
    <circle cx="110" cy="50" r="3.6" fill="#ffe27a"/>${eyes(80, 32)}${smile(97, 54)}${wheel(28)}${wheel(90)}`;
}

const VEHICLES = {
  car: () => carBody('#e8453c'),
  taxi: () => carBody('#ffc928', '<rect x="47" y="8" width="20" height="9" rx="2" fill="#20242e"/><path d="M12 47h9v5h-9zM30 47h9v5h-9zM48 47h9v5h-9zM66 47h9v5h-9z" fill="#20242e"/>'),
  police: () => carBody('#f4f7fb', '<path d="M7 46H114V56H7Z" fill="#2467c9"/><rect x="48" y="9" width="16" height="8" rx="3" fill="#2f8bff"/>'),
  racer: () => `<path d="M6 34H22V60H6Z" fill="#20242e"/><path d="M4 28H28V36H4Z" fill="#f2b705"/>
    <path d="M12 64V50L42 42Q50 26 66 30L78 42L108 50Q116 53 116 60V64Z" fill="#17a589"/>
    <path d="M50 42Q55 32 66 35L73 42Z" fill="${GLASS}"/><path d="M12 54H116" stroke="#fff" stroke-width="4"/>
    ${eyes(80, 47)}${smile(100, 59)}${wheel(32, 63, 13)}${wheel(94, 63, 13)}`,
  bus: () => `<rect x="5" y="10" width="110" height="55" rx="11" fill="#f39c12"/><rect x="5" y="44" width="110" height="6" fill="#fff" opacity=".85"/>
    ${[13, 34, 55].map(x => `<rect x="${x}" y="19" width="17" height="18" rx="4" fill="${GLASS}"/>`).join('')}
    <rect x="80" y="19" width="30" height="20" rx="5" fill="${GLASS}"/><circle cx="110" cy="55" r="3.6" fill="#ffe27a"/>
    ${eyes(89, 29)}${smile(96, 56)}${wheel(30)}${wheel(86)}`,
  truck: () => `<path d="M4 20H72L64 50H12Z" fill="#f2a516"/><path d="M20 26L24 45M37 26V45M54 26L51 45" stroke="#c27c06" stroke-width="4" stroke-linecap="round"/>
    <rect x="6" y="50" width="106" height="12" rx="4" fill="#4a5264"/><path d="M76 58V24Q76 18 82 18H98Q103 18 105 23L114 42V58Z" fill="#2980d9"/>
    <path d="M83 25H97L104 40H83Z" fill="${GLASS}"/>${eyes(87, 33)}${smile(98, 51)}${wheel(22)}${wheel(46)}${wheel(94)}`,
  fire: () => `<rect x="5" y="26" width="76" height="38" rx="5" fill="#dc2f2f"/><path d="M78 64V20Q78 15 84 15H102Q114 16 114 28V64Z" fill="#dc2f2f"/>
    <rect x="86" y="22" width="25" height="18" rx="4" fill="${GLASS}"/><rect x="88" y="7" width="12" height="8" rx="3" fill="#2f8bff"/>
    <path d="M6 13H76M6 22H76M14 13V22M26 13V22M38 13V22M50 13V22M62 13V22" stroke="#aeb7c6" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="12" y="33" width="18" height="14" rx="3" fill="#ffd9d2"/><rect x="36" y="33" width="18" height="14" rx="3" fill="#ffd9d2"/>
    <path d="M5 52H114" stroke="#fff" stroke-width="4"/>${eyes(94, 31)}${smile(100, 45)}${wheel(28)}${wheel(92)}`,
  ambulance: () => vanBody('#fbfcff', '<path d="M6 48H114V55H6Z" fill="#e8453c"/><rect x="66" y="5" width="14" height="8" rx="3" fill="#2f8bff"/><path d="M40 42C22 31 27 19 35 20Q39 21 40 25Q41 21 45 20C53 19 58 31 40 42Z" fill="#e8453c"/>'),
  icecream: () => vanBody('#f7a8c9', `<rect x="18" y="22" width="44" height="22" rx="4" fill="#fff6e3"/><path d="M14 22H66V28Q61 33 57 28Q53 33 48 28Q44 33 40 28Q36 33 31 28Q27 33 23 28Q19 33 14 28Z" fill="#5cc6bd"/>
    <path d="M34 35L40 46L46 35Z" fill="#d99440"/><circle cx="40" cy="33" r="6" fill="#fff"/>`),
  tractor: () => `<path d="M40 30H52V8H86" fill="none" stroke="#1f7d3a" stroke-width="5" stroke-linejoin="round"/><path d="M42 11H76V36H42Z" fill="${GLASS}"/><path d="M36 6H82V12H36Z" fill="#1f7d3a"/>
    <path d="M36 34H104Q111 34 111 42V58H36Z" fill="#35a853"/><path d="M96 34V18" stroke="#4a5264" stroke-width="5" stroke-linecap="round"/>
    <path d="M78 44H92" stroke="#1f7d3a" stroke-width="3.5" stroke-linecap="round"/>${eyes(58, 25)}${smile(96, 46)}
    <circle cx="32" cy="54" r="22" fill="#2c3240"/><circle cx="32" cy="54" r="11" fill="#f6c21c"/>${wheel(94, 64, 12)}`,
  digger: () => `<path d="M62 36L88 12L106 34" fill="none" stroke="#dc9200" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M97 34H116Q117 53 101 52Q95 45 97 34Z" fill="#4a5264"/><path d="M8 52V34Q8 28 14 28H30V14Q30 9 35 9H58Q63 9 64 14L69 52Z" fill="#fbb917"/>
    <path d="M36 16H57L61 34H36Z" fill="${GLASS}"/>${eyes(42, 26)}${smile(49, 42)}
    <rect x="6" y="54" width="72" height="22" rx="11" fill="#2c3240"/>${[18, 34, 50, 66].map(x => `<circle cx="${x}" cy="65" r="5.5" fill="#aeb7c6"/>`).join('')}`,
  loco: () => `<rect x="8" y="10" width="40" height="52" rx="4" fill="#c93434"/><rect x="3" y="5" width="50" height="8" rx="4" fill="#7d1f1f"/>
    <rect x="15" y="19" width="27" height="19" rx="4" fill="${GLASS}"/><rect x="44" y="28" width="62" height="34" rx="14" fill="#2a72c8"/>
    <path d="M86 29L83 10H102L99 29Z" fill="#2c3240"/><path d="M60 28V20H70V28" fill="#f6c21c"/><path d="M44 45H104" stroke="#f6c21c" stroke-width="4"/>
    <path d="M100 62H118L108 50Z" fill="#7d1f1f"/>${eyes(24, 28)}${smile(90, 51)}${wheel(24, 63, 13)}${wheel(58, 66, 10)}${wheel(84, 66, 10)}`
};
const VEHICLE_IDS = Object.keys(VEHICLES);

const vehicle = (id, cls = '') => svg('0 0 120 80', VEHICLES[id](), `vehicle ${cls}`);

const WAGON_COLORS = ['#ffd166', '#8fd3ff', '#a8e6a1', '#ffb3a7', '#d9b8ff', '#ffc78a'];
const wagon = n => svg('0 0 100 80',
  `<path d="M0 60H100" stroke="#4a5264" stroke-width="6"/><rect x="6" y="6" width="88" height="54" rx="8" fill="${WAGON_COLORS[n % 6]}" stroke="#4a5264" stroke-width="3"/>
   <rect x="22" y="10" width="56" height="46" rx="8" fill="#fff"/>${digit(n, { attrs: 'x="24" y="13" width="52" height="40"' })}${wheel(26, 67, 10)}${wheel(74, 67, 10)}`);

const BALLOON_COLORS = ['#ff8f8f', '#7cc4ff', '#ffd45c', '#93dd8c'];
const balloon = (n, i = 0) => svg('0 0 120 160',
  `<path d="M60 124Q54 140 60 160" fill="none" stroke="#6b7280" stroke-width="3"/><path d="M60 116L52 128H68Z" fill="${BALLOON_COLORS[i]}"/>
   <ellipse cx="60" cy="62" rx="52" ry="58" fill="${BALLOON_COLORS[i]}"/><ellipse cx="60" cy="62" rx="35" ry="41" fill="#fff" opacity=".92"/>
   <ellipse cx="30" cy="26" rx="7" ry="12" fill="#fff" opacity=".7" transform="rotate(35 30 26)"/>${digit(n, { attrs: 'x="30" y="31" width="60" height="62"' })}`, 'balloon-art');

const crate = () => svg('0 0 80 80',
  `<rect x="3" y="3" width="74" height="74" rx="8" fill="#e0a458" stroke="#9a6326" stroke-width="5"/><path d="M14 14L66 66M66 14L14 66" stroke="#c4853a" stroke-width="9"/>
   <rect x="11" y="11" width="58" height="58" rx="4" fill="none" stroke="#9a6326" stroke-width="4"/>`);

const bigTruck = () => svg('0 0 400 190',
  `<rect x="8" y="128" width="380" height="22" rx="8" fill="#4a5264"/><path d="M8 84V130H258V84" fill="none" stroke="#f2a516" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
   <path d="M274 138V50Q274 36 288 36H334Q346 36 352 47L380 92Q390 96 390 108V138Z" fill="#2980d9"/><path d="M290 52H332L356 92H290Z" fill="${GLASS}"/>
   <g transform="translate(150 6) scale(2.1)">${eyes(74, 31)}</g><path d="M346 112q14 15 28 0" fill="none" stroke="#20242e" stroke-width="5" stroke-linecap="round"/>
   <circle cx="383" cy="118" r="7" fill="#ffe27a"/>${wheel(62, 154, 27)}${wheel(128, 154, 27)}${wheel(326, 154, 27)}`);

const topCar = () =>
  `<rect x="-27" y="-18" width="12" height="36" rx="4" fill="#2c3240"/><rect x="11" y="-18" width="12" height="36" rx="4" fill="#2c3240"/>
   <rect x="-32" y="-15" width="64" height="30" rx="12" fill="#e8453c"/><path d="M8 -11Q15 0 8 11H-2V-11Z" fill="${GLASS}"/><rect x="-22" y="-10" width="10" height="20" rx="3" fill="${GLASS}"/>
   <circle cx="28" cy="-9" r="3.5" fill="#ffe27a"/><circle cx="28" cy="9" r="3.5" fill="#ffe27a"/>`;

const dots = n => svg(`0 0 ${n > 10 ? 430 : 210} 86`, Array.from({ length: n > 10 ? 20 : 10 }, (_, i) =>
  `<circle cx="${23 + (i % 5) * 41 + (i > 9 ? 220 : 0)}" cy="${22 + (Math.floor(i / 5) % 2) * 42}" r="16" fill="${i < n ? numColor(n) : '#fff'}" stroke="${i < n ? numColor(n) : '#c9d2e0'}" stroke-width="3"/>`).join(''), n > 10 ? 'dots wide' : 'dots');

const heroCar = () => svg('0 0 120 80', carBody('#e8453c', '', `<g class="grin">${smile(93, 52)}</g><g class="mouth"><ellipse cx="98" cy="53" rx="9" ry="8" fill="#5d1512"/><ellipse cx="98" cy="58" rx="5" ry="2.6" fill="#ff8f8f"/></g>`));

const THINGS = {
  jump: () => svg('0 0 200 90', '<path d="M0 90L170 14H192V90Z" fill="#f2a516"/><path d="M34 90L66 61V90ZM98 90V46L130 32V90ZM162 90V18L170 14H192V90Z" fill="#d93636"/><path d="M0 90L170 14H192" fill="none" stroke="#4a5264" stroke-width="6" stroke-linejoin="round"/>'),
  tunnel: () => svg('0 0 420 220', '<path fill-rule="evenodd" d="M0 220Q30 70 130 44Q210 -4 290 44Q390 70 420 220ZM48 220H372V150Q372 96 318 96H102Q48 96 48 150Z" fill="#8a7560"/><path d="M130 44Q210 -4 290 44Q268 62 246 50Q228 68 208 52Q188 68 170 50Q150 62 130 44Z" fill="#fff"/><path d="M48 220V150Q48 96 102 96H318Q372 96 372 150V220Z" fill="#20242e" opacity=".6"/><path d="M48 220V150Q48 96 102 96H318Q372 96 372 150V220" fill="none" stroke="#cfd6e2" stroke-width="12"/><g fill="#ffe27a"><circle cx="120" cy="116" r="7"/><circle cx="180" cy="116" r="7"/><circle cx="240" cy="116" r="7"/><circle cx="300" cy="116" r="7"/></g>'),
  wash: () => svg('0 0 300 200', `<rect x="14" y="40" width="272" height="160" fill="#7cc4ff" opacity=".45"/><rect x="6" y="30" width="20" height="170" rx="6" fill="#1f6fd6"/><rect x="274" y="30" width="20" height="170" rx="6" fill="#1f6fd6"/>
    <rect x="0" y="6" width="300" height="38" rx="12" fill="#fff"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${12 + i * 60}" y="6" width="30" height="38" fill="#d93636"/>`).join('')}
    ${[80, 150, 220].map((x, i) => `<g class="brush"><circle cx="${x}" cy="96" r="26" fill="none" stroke="${['#ffd45c', '#ff8f8f', '#93dd8c'][i]}" stroke-width="22" stroke-dasharray="9 5"/></g>`).join('')}
    ${Array.from({ length: 18 }, (_, i) => `<circle class="foam" style="--i:${i}" cx="${36 + (i * 53) % 230}" cy="${180 - (i * 29) % 60}" r="${6 + i % 4 * 3}" fill="#fff" opacity=".85"/>`).join('')}`)
};

const ICONS = {
  home: svg('0 0 60 60', '<path d="M8 30L30 10L52 30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 30V50H45V30L30 17Z" fill="#fff"/><rect x="25" y="35" width="10" height="15" rx="2" fill="#1f6fd6"/>'),
  speaker: svg('0 0 60 60', '<path d="M8 23H19L33 11V49L19 37H8Z" fill="#fff"/><path d="M40 22Q46 30 40 38M46 15Q57 30 46 45" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'),
  next: svg('0 0 60 60', '<path d="M8 30H48M32 13L49 30L32 47" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'),
  star: svg('0 0 60 60', '<path d="M30 5L37.6 21.5L55.7 23.6L42.3 36L45.9 53.8L30 45L14.1 53.8L17.7 36L4.3 23.6L22.4 21.5Z" fill="#ffc928" stroke="#c98a00" stroke-width="3" stroke-linejoin="round"/>'),
  up: svg('0 0 60 60', '<path d="M30 52V12M13 28L30 11L47 28" fill="none" stroke="#20242e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'),
  mic: svg('0 0 60 60', '<rect x="21" y="5" width="18" height="31" rx="9" fill="#fff"/><path d="M12 27Q12 44 30 44Q48 44 48 27M30 44V55M20 55H40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'),
  waves: svg('0 0 60 80', '<path d="M8 28Q18 40 8 52M22 16Q40 40 22 64M37 5Q62 40 37 75" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'),
  sparkles: svg('0 0 120 80', '<g fill="#fff"><path d="M20 4L24 16L36 20L24 24L20 36L16 24L4 20L16 16Z"/><path d="M88 0L91 9L100 12L91 15L88 24L85 15L76 12L85 9Z"/><path d="M58 34L61 43L70 46L61 49L58 58L55 49L46 46L55 43Z"/></g>'),
  go: svg('0 0 60 60', '<path d="M18 11L49 30L18 49Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>'),
  gear: svg('0 0 60 60', `<g fill="#5b6475">${[0, 45, 90, 135].map(a => `<rect x="25" y="6" width="10" height="48" rx="3" transform="rotate(${a} 30 30)"/>`).join('')}<circle cx="30" cy="30" r="17"/></g><circle cx="30" cy="30" r="8" fill="#fff"/>`),
  garage: svg('0 0 60 60', '<path d="M5 26L30 8L55 26V52H5Z" fill="#e8453c"/><rect x="12" y="29" width="36" height="23" fill="#fff"/><path d="M17 47V41L22 34H38L43 41V47Z" fill="#1f6fd6"/><circle cx="23" cy="47" r="4" fill="#20242e"/><circle cx="37" cy="47" r="4" fill="#20242e"/>'),
  en: svg('0 0 60 40', '<rect width="60" height="40" fill="#1f3a80"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#cf2134" stroke-width="3"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="13"/><path d="M30 0V40M0 20H60" stroke="#cf2134" stroke-width="7"/>'),
  de: svg('0 0 60 40', '<rect width="60" height="14" fill="#1b1b1b"/><rect y="13.3" width="60" height="14" fill="#d8232a"/><rect y="26.6" width="60" height="13.4" fill="#f7c600"/>')
};

const at = (x, y, w, h, box, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box}">${inner}</svg>`;
const nested = (n, x, y, w, h) => digit(n, { attrs: `x="${x}" y="${y}" width="${w}" height="${h}"` });

const CARD_ART = {
  say: () => svg('0 0 200 130', `<rect y="96" width="200" height="30" rx="10" fill="#5a6273"/><path d="M8 112H196" stroke="#fff" stroke-width="4" stroke-dasharray="18 14"/>${at(2, 34, 114, 76, '0 0 120 80', VEHICLES.car())}<path d="M116 70Q122 78 116 86M125 62Q136 78 125 94" fill="none" stroke="#1f6fd6" stroke-width="5" stroke-linecap="round"/><rect x="162" y="60" width="8" height="44" fill="#8a6a4a"/><rect x="138" y="4" width="56" height="62" rx="12" fill="#fff" stroke="#1f6fd6" stroke-width="5"/>${nested(5, 147, 11, 38, 48)}`),
  meet: () => svg('0 0 200 130', `<path d="M14 48L100 6L186 48V126H14Z" fill="#e8453c"/><rect x="30" y="54" width="140" height="72" fill="#fff"/>${nested(1, 36, 64, 40, 54)}${nested(2, 80, 64, 40, 54)}${nested(3, 124, 64, 40, 54)}`),
  count: () => svg('0 0 200 130', at(4, 4, 96, 62, '0 0 120 80', VEHICLES.car()) + at(100, 4, 96, 62, '0 0 120 80', VEHICLES.taxi()) + at(52, 66, 96, 62, '0 0 120 80', VEHICLES.police())),
  trace: () => svg('0 0 200 130', `<svg x="50" y="2" width="100" height="126" viewBox="0 0 200 280" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${DIGITS[2].s[0]}" stroke="#4a5264" stroke-width="54"/><path d="${DIGITS[2].s[0]}" stroke="#fff" stroke-width="5" stroke-dasharray="16 16"/><g transform="translate(163 102) rotate(100)">${topCar()}</g></svg>`),
  pop: () => svg('0 0 200 130', [[3, 0, 6], [5, 1, 66], [1, 2, 126]].map(([n, i, x]) => `<svg x="${x}" y="${i === 1 ? 2 : 16}" width="68" height="110" viewBox="0 0 120 160">${balloon(n, i)}</svg>`).join('')),
  load: () => svg('0 0 200 130', at(0, 26, 200, 100, '0 0 400 190', bigTruck()) + [18, 54, 90].map(x => at(x, 55, 34, 34, '0 0 80 80', crate())).join('')),
  train: () => svg('0 0 200 130', `<path d="M0 104H200" stroke="#8a6a4a" stroke-width="7"/><g transform="translate(78 0) scale(-1 1)">${at(0, 46, 78, 58, '0 0 120 80', VEHICLES.loco())}</g>${at(76, 50, 62, 54, '0 0 100 80', wagon(1))}${at(136, 50, 62, 54, '0 0 100 80', wagon(2))}`)
};
