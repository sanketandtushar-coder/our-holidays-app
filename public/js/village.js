// The village: every drawing in the app, in one style. Nothing here is copied from a game or a picture.
// It follows the time of day at the trip's place, and it fills up with what everyone adds.
import { now, clockIn } from './time.js';
import { findPlace, sun } from './scene.js';

const f1 = n => +n.toFixed(1), safe = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const at = (x, y, k, body, o = '') => `<g transform="translate(${f1(x)} ${f1(y)})${k === 1 ? '' : ` scale(${k})`}"${o}>${body}</g>`;
const p = (d, fill, o = '') => `<path d="${d}" fill="${fill}"${o}/>`, l = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const o = (x, y, r, c) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`, sh = (rx, y = 2, ry = rx * .26) => `<ellipse cy="${y}" rx="${rx}" ry="${f1(ry)}" fill="#1d3d1c" opacity=".2"/>`;
const BARK = '#8c5a2e', DARK = '#6f4420', CREAM = '#fff6e4', RED = '#e2482d', GOLD = '#f7a01d', SUN = '#ffd166', INK = '#2b1712', TEAL = '#1b7f8c';

/* the light: [sea at the top, sea behind the words, sea at the shore, far grass, near grass, sand] */
const LIGHT = {
  day: ['#0a6a83', '#0e7c92', '#5fcdc8', '#b8da76', '#8cc152', '#fbe3b0'], dawn: ['#3f5688', '#7a5a86', '#f0a58c', '#a9c778', '#7fae58', '#f6d8b0'],
  gold: ['#1f6484', '#8a5570', '#f6a066', '#bcc866', '#93ad4c', '#f8d59a'], dusk: ['#27356b', '#6c3f74', '#c9727a', '#6f9160', '#517a4b', '#c9aa93'], night: ['#0b1738', '#152a56', '#2a5380', '#3d6e4b', '#28543a', '#8d8a8f'],
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
export function lightAt(mins, s) {
  const keys = [[0, 'night'], [s.rise - 50, 'night'], [s.rise, 'dawn'], [s.rise + 60, 'day'], [s.set - 100, 'day'], [s.set - 20, 'gold'], [s.set + 25, 'dusk'], [s.set + 75, 'night'], [1440, 'night']];
  let i = keys.findIndex(k => k[0] > mins); if (i < 1) i = keys.length - 1;
  const [a, x] = keys[i - 1], [b, y] = keys[i], k = b > a ? (mins - a) / (b - a) : 0, c = LIGHT[x].map((v, j) => mix(v, LIGHT[y][j], k)), late = { night: 1, dusk: .55, dawn: .15 };
  const shade = Math.round(((late[x] || 0) * (1 - k) + (late[y] || 0) * k) * 20) / 20, dim = v => mix(v, '#0c1440', shade * .45); // what the night does to the ground, for the parts of the page around the drawing
  return { ground: dim(c[4]), path: dim(mix(c[5], '#ffffff', .12)), kerb: dim(mix(c[5], '#a8733c', .35)), top: c[0], mid: c[1], shore: c[2], far: c[3], near: c[4], sand: c[5], shade, dark: mins < s.rise - 25 || mins > s.set + 25 };
}
// `mins` lights the village by another clock, such as the reader's own.
export function light(placeText, ms = now(), mins = null) { const w = findPlace(placeText); return lightAt(mins ?? clockIn(w.tz, ms).mins, sun(w, ms)); }
const fade = (a, b, y1, y2) => { const id = `v${a.slice(1)}${b.slice(1)}${Math.round(y1)}_${Math.round(y2)}`; return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, `url(#${id})`]; };

/* ---------- things that stand in the village ---------- */
const palm = (h = 70, d = 1, move = 1) => `${sh(19)}${p(`M-4 0Q${4 * d} ${-h * .5} ${8 * d} ${-h}h5Q${12 * d} ${-h * .5} 5 0z`, '#a8703f')}${l(Array.from({ length: Math.floor(h / 10) - 1 }, (_, i) => `M${f1(-2 + i * 1.3 * d)} ${-9 - i * 10}h7`).join(''), '#87552c', 1.5)}
  ${at(10 * d, -h, 1, `<g${move ? ' class="sway"' : ''}>${[[-40, 9, '#2f8f4e'], [40, 9, '#2f8f4e'], [-32, -16, '#3fa75c'], [33, -15, '#3fa75c'], [-20, 26, '#23793f'], [21, 26, '#23793f'], [-12, -34, '#4db86b'], [16, -33, '#4db86b']].map(([x, y, c]) => p(`M0 0Q${x * .5} ${y - 14} ${x} ${y}Q${x * .5} ${y - 2} 0 0z`, c)).join('')}</g>${o(-4, 4, 4, '#7a4a23')}${o(5, 5, 4, BARK)}`)}`;
const tree = (r = 26, fruit = '', c = '#4f9d3f', d = '#3b8230') => `${sh(r * .95)}${p(`M-4 0V${-r}h8V0z`, BARK)}<g class="sway slow">${o(0, -r * 1.5, r, d)}${o(-r * .35, -r * 1.65, f1(r * .72), c)}${o(r * .4, -r * 1.4, f1(r * .5), c)}${fruit ? [[-12, 4], [6, -10], [14, 6], [-3, 14]].map(([x, y]) => o(x, -r * 1.5 + y, 3, fruit)).join('') : ''}</g>`;
// the house wakes up when there is somewhere to stay: windows lit, marigolds over the door
export const house = (lived = 1) => { const wall = lived ? '#fff1d6' : '#ecdcbf', roof = lived ? '#d8532f' : '#c77d5e', dark = lived ? '#a83a1e' : '#a05b42', door = lived ? TEAL : '#7d8a80', pane = lived ? '#ffe27a' : '#9fb0a3';
  return `${sh(66)}${p('M-44 0V-48H44V0z', wall)}${p('M20 0V-48H44V0z', '#000', ' opacity=".07"')}${p('M-60-42L-38-90H38L60-42z', roof)}${l(Array.from({ length: 4 }, (_, r) => Array.from({ length: Math.floor((104 - r * 10) / 13) }, (_, i) => `M${-52 + r * 5 + i * 13} ${-46 - r * 11}q6.5 7 13 0`).join('')).join(''), dark, 1.6)}${p('M-38-90H38l3 7H-41zM-60-42H60v5H-60z', dark)}
  <rect x="-11" y="-32" width="22" height="32" rx="3" fill="${door}"/>${l('M0-32V0', '#00000030', 1.5)}${o(4, -15, 1.6, SUN)}<g stroke="${door}" stroke-width="2.5" fill="${pane}"><rect x="-36" y="-30" width="16" height="15" rx="2"/><rect x="20" y="-30" width="16" height="15" rx="2"/></g>${p('M-20 0h40l5 6h-50z', '#d9b88a')}${lived ? Array.from({ length: 7 }, (_, i) => o(-16 + i * 5.3, -34 - (i - 3) ** 2 * .45, 2.6, i % 2 ? SUN : GOLD)).join('') : ''}`; };
// the stall fills with what is packed; a list with nothing on it leaves the baskets empty
export const stall = (all = 0, done = 0) => { const n = all ? Math.max(1, Math.round(done / all * 9)) : 0, C = [GOLD, '#6fae3f', '#c2407a'];
  return `${sh(48)}${l('M-38-2V-50M38-2V-50', BARK, 5)}${[-29, 0, 29].map((x, b) => Array.from({ length: 3 }, (_, i) => b * 3 + i < n ? o(x + [-6, 6, 0][i], -27 - (i > 1) * 6, 5.5, C[b]) : '').join('')).join('')}${p('M-42-24H42V0H-42z', '#b9793f')}${l('M-42-15H42M-14-24V0M14-24V0', BARK)}${all > done ? at(56, 2, 1, `${p('M-11-17H11V0H-11z', '#c98d50')}${l('M-11-17L11 0M11-17L-11 0', BARK, 1.6)}`) : ''}${p('M-48-52l8-14h80l8 14z', '#c43a22')}${Array.from({ length: 6 }, (_, i) => p(`M${-48 + i * 16}-52h16v12a8 7 0 01-16 0z`, i % 2 ? CREAM : RED)).join('')}`; };
const boat = `<ellipse cy="8" rx="50" ry="8" fill="#0a4f66" opacity=".3"/><g class="rock">${p('M-48-14Q0 2 50-16 40 10 22 10H-22Q-40 8-48-14z', '#f2652b')}${p('M-46-9Q0 6 47-10l-3 6Q0 11-43-4z', SUN)}${l('M4-6V-74', '#7a4a23', 4)}${p('M8-72Q48-46 44-16L8-12z', CREAM)}${p('M0-66Q-26-40-26-16L0-12z', '#ffe0a3')}${p('M4-76l14 5-14 5z', RED)}</g>`;
const jetty = p('M-10 4V-88H14V4z', '#b9793f') + l(Array.from({ length: 8 }, (_, i) => `M-10 ${-8 - i * 11}h24`).join(''), BARK);
// photos on a line between two trees: the trip's own, and empty frames until there are some
const SKY = [['#ffb36b', '#fff0b8', '#c4553b'], ['#a9e0f0', SUN, '#2fa0b8'], ['#ffd0dc', '#fff', '#4f9d3f']];
export const photoLine = (thumbs = [], bare = 0) => `${l('M-58-54Q0-34 58-54', '#7a4a23', 1.8)}${[[-34, -45], [0, -41], [34, -45]].map(([x, y], i) => at(x, y, 1, `<rect x="-14" width="28" height="32" rx="2" fill="#fff"/>${thumbs[i] ? `<image href="${safe(thumbs[i])}" x="-11.5" y="2.5" width="23" height="22" preserveAspectRatio="xMidYMid slice"/>` : bare ? `<rect x="-11" y="3" width="22" height="21" fill="#efe3cd"/>${l('M-4 13.5h8M0 9.5v8', '#b99f7c', 2)}` : `<rect x="-11" y="3" width="22" height="21" fill="${SKY[i][0]}"/>${o(4, 9, 4, SKY[i][1])}${p('M-11 24v-6q6-5 12 0t10-2v8z', SKY[i][2])}`}${l('M0-3v6', RED, 3)}`)).join('')}`;
const stumps = (y, k = 1) => at(0, y, k, l('M-5 0v-15M0 0v-15M5 0v-15', CREAM, 2.4) + l('M-6-15.500H6', BARK, 1.6));
const flower = (x, y, c) => at(x, y, 1, `${o(-3, 0, 2.6, c)}${o(3, 0, 2.6, c)}${o(0, -3, 2.6, c)}${o(0, 3, 2.6, c)}${o(0, 0, 2, '#fff3b0')}`);
const tufts = L => l(L.map(([x, y]) => `M${x} ${y}l-3-7M${x} ${y}v-8M${x} ${y}l3-7`).join(''), '#5f9a3a', 1.7);
const auto = `${sh(30)}${p('M-26-8v-18l8-16h30q8 0 10 10l3 14v10z', SUN)}${p('M-20-42h34q6 0 8 6h-46z', '#2f2a26')}${p('M-14-24l5-10h8v14h-13zM5-34h8l5 12H5z', '#bfe3ee')}${p('M-27-12h53v6h-53z', '#2f7d46')}${[-16, 16].map(x => o(x, -4, 6.5, '#2f2a26') + o(x, -4, 2.6, '#d9d2c5')).join('')}`; // a three-wheeler, for getting there
const kite = (c, d) => `${p('M0-14L11 0 0 16-11 0z', c)}${p('M0-14L11 0H-11z', d)}${l('M0 16q-7 7 0 13t-3 10', '#fff', 1.3)}`;
const bird = (x, y) => l(`M${x} ${y}q4-5 8 0 4-5 8 0`, '#fff', 1.6);
const lamp = (x1, y1, x2, y2, n) => Array.from({ length: n }, (_, i) => { const k = (i + .5) / n; return o(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k + Math.sin(Math.PI * k) * 12, 2.6, '#ffe27a'); }).join('');

/* ---------- people: each one picks how their own figure looks ---------- */
export const SKIN = ['#f1c9a0', '#d9a273', '#b87d54', '#9a6240', '#6f432a'];
export const HAIR = ['hat', 'short', 'long', 'bun', 'curly', 'grey', 'greybun', 'none', 'tails'];
export const HAIRS = { hat: 'Sun hat', short: 'Short hair', long: 'Long hair', bun: 'Bun', curly: 'Curly hair', grey: 'Grey hair', greybun: 'Grey bun', none: 'No hair', tails: 'Two ponytails' };
export const WEAR = ['shirt', 'kurta', 'saree', 'dress', 'stripes'];
export const WEARS = { shirt: 'Shirt', kurta: 'Kurta', saree: 'Saree', dress: 'Dress', stripes: 'Striped top' };
export const COLOR = ['#e2482d', '#f7a01d', '#3f8f3a', '#1b7f8c', '#2d6fb3', '#5a4fa3', '#c2407a', '#f4ead6'];
export const EXTRA = ['', 'glasses', 'moustache', 'beard', 'cap', 'flower'];
export const EXTRAS = { '': 'Nothing more', glasses: 'Glasses', moustache: 'Moustache', beard: 'Beard', cap: 'Cap', flower: 'Flower' };
const SIZE = [SKIN, HAIR, WEAR, COLOR, EXTRA].map(x => x.length);
// a figure is five small numbers, such as 2-3-1-4-0. Anything else is not a figure.
export const readFigure = t => { const m = /^Figure (\d)-(\d)-(\d)-(\d)-(\d)$/.exec(t || ''); if (!m) return null; const n = m.slice(1).map(Number); return n.every((x, i) => x < SIZE[i]) ? n : null; };
export const figureWords = n => 'Figure ' + n.join('-');
export const plainLook = i => [2, 0, 0, i % 7, 0]; // before someone has picked: everybody the same, under a sun hat
export function figure(n, { child = false, wave = false } = {}) {
  const [sk, h, w, c, x] = n || plainLook(0), skin = SKIN[sk], cloth = COLOR[c], hair = ['short', 'long', 'bun', 'curly', 'tails', 'hat'].includes(HAIR[h]) ? '#2b1a12' : '#b9b2aa', kind = HAIR[h], wear = WEAR[w], trim = COLOR[c] === '#f4ead6' ? RED : c === 1 ? RED : SUN, k = child ? .66 : 1, head = child ? 11.5 : 9.5, y = child ? -32 : -31;
  const long = wear === 'saree' || wear === 'dress' || wear === 'kurta';
  const back = kind === 'long' ? p(`M${-head - 1} ${y}v15q${head + 1} 7 ${2 * head + 2} 0v-15z`, hair) : kind === 'tails' ? o(-head - 3, y + 4, 4, hair) + o(head + 3, y + 4, 4, hair) : '';
  const legs = wear === 'saree' ? '' : l('M-4-3v5M4-3v5', wear === 'dress' ? skin : '#4a3b52', 5);
  const body = p(wear === 'saree' ? 'M-10 3Q-10-22 0-23 10-22 10 3z' : wear === 'dress' ? 'M-11-1Q-7-22 0-23 7-22 11-1z' : wear === 'kurta' ? 'M-9 0Q-10-22 0-23 10-22 9 0z' : 'M-9-4Q-10-22 0-23 10-22 9-4z', cloth)
    + (wear === 'saree' ? p('M-6-22Q5-14 10 3H4Q-2-14-8-20z', trim) : wear === 'kurta' ? l('M0-22v9', trim, 2) + l('M-8.5-1.5h17', trim, 2) : wear === 'stripes' ? l('M-8.5-17h17M-9-11.5h18M-9-6h18', '#fff', 2.2) : wear === 'dress' ? l('M-10-3h20', trim, 2.4) : l('M0-22v17', '#ffffff88', 1.4));
  const arms = l(`M-8-17l-7${wave ? -9 : ' 8'}M8-17l7${wave ? -9 : ' 8'}`, skin, 3.6);
  const face = o(0, y, head, skin) + o(-3.5, y + 1, 1.3, INK) + o(3.5, y + 1, 1.3, INK) + l(`M-3 ${y + 4.5}q3 3 6 0`, INK, 1.2) + o(-6, y + 4, 1.6, '#e2482d33') + o(6, y + 4, 1.6, '#e2482d33');
  const top = `M${-head - .5} ${y}a${head + .5} ${head + .5} 0 01${2 * head + 1} 0`;
  const crown = kind === 'none' ? '' : kind === 'hat' ? `<ellipse cy="${y - 5}" rx="${head + 7}" ry="4" fill="#d9a95b"/>${p(`M${-head + 1} ${y - 5}q0-11 ${head - 1}-11t${head - 1} 11z`, '#f0c878')}${l(`M${-head + 1} ${y - 6.5}h${2 * head - 2}`, cloth, 2.6)}`
    : kind === 'curly' ? [-9, -5, 0, 5, 9].map((q, i) => o(q, y - [4, 8.5, 10, 8.5, 4][i], 4.6, hair)).join('') : p(`${top}q-4-5-${f1(head + .5)}-5t-${f1(head + .5)} 5z`, hair) + (/bun/.test(kind) ? o(0, y - head - 2, 4.4, hair) : '');
  const more = { glasses: `<g fill="#ffffff66" stroke="${INK}" stroke-width="1.2"><circle cx="-3.8" cy="${y + 1}" r="3.2"/><circle cx="3.8" cy="${y + 1}" r="3.2"/></g>`, moustache: l(`M-4 ${y + 3.6}q2-2 4 0 2-2 4 0`, INK, 1.8), beard: p(`M${-head + 1} ${y + 3}q${head - 1} 14 ${2 * head - 2} 0-1 9-${head - 1} 9t-${head - 1}-9z`, hair) + l(`M-2.5 ${y + 5}h5`, '#fff', 1.2),
    cap: p(`${top}z`, cloth === COLOR[4] ? RED : COLOR[4]) + l(`M2 ${y - .5}h${head + 4}`, cloth === COLOR[4] ? RED : COLOR[4], 3), flower: o(-head + 1, y - 5, 3.6, GOLD) + o(-head + 1, y - 5, 1.4, RED) }[EXTRA[x]] || '';
  return at(0, 0, k, sh(11, 3, 3.5) + back + legs + arms + body + face + crown + more);
}
export const portrait = (n, i = {}) => `<svg class="who1" viewBox="-20 -52 40 58" aria-hidden="true">${figure(n, i)}</svg>`;
export const headshot = (n, child) => `<svg viewBox="${child ? '-11 -33 22 22' : '-15 -47 30 30'}" aria-hidden="true">${figure(n, { child })}</svg>`; // just the face, for the small circles
const row = (people, x, y, step, wave) => people.map((q, i) => at(x + (i - (people.length - 1) / 2) * step, y + Math.sin(i * 1.9) * 4, 1, `<g class="step" style="animation-delay:-${(i * .37 % 1.6).toFixed(2)}s">${figure(q.look, { child: q.child, wave: wave || q.child })}</g>`)).join('');

/* ---------- one small thing for each plan ---------- */
const THING = {
  beach: () => `${p('M-40 2Q-20-8 0-4T40 2z', '#fbe3b0')}${l('M4 0L-6-52', BARK, 3)}${p('M-38-40Q-20-70 6-60 30-50 26-24z', RED)}${p('M-25-54Q-12-62-4-58L-18-34-28-37zM6-60Q20-56 25-40L8-29-3-31z', CREAM)}${p('M8 2l6-9h24l-6 9z', TEAL)}${p('M16-1l3-4h13l-3 4z', SUN)}`,
  boat: () => `${p('M-42 4q21-9 42 0t42 0v3H-42z', '#4fc0c4')}${at(0, -3, .72, boat)}`,
  food: () => `${sh(36)}${p('M-34-16h68v5h-68zM-28-11h5V1h-5zM23-11h5V1h-5z', BARK)}<ellipse cy="-20" rx="28" ry="8" fill="#cfd6d8"/><ellipse cy="-21" rx="24" ry="6" fill="#eef2f2"/>${[[-14, GOLD], [-1, '#c43a22'], [12, '#6fae3f']].map(([x, c]) => `<ellipse cx="${x}" cy="-23" rx="5.5" ry="3" fill="#aab4b6"/><ellipse cx="${x}" cy="-24" rx="4.5" ry="2.2" fill="${c}"/>`).join('')}<ellipse cx="3" cy="-18" rx="9" ry="2.6" fill="#f2cf8c"/><g class="steam">${l('M-14-32q-4-6 0-11t0-11M0-32q-4-6 0-11t0-11M13-32q-4-6 0-11t0-11', '#fff', 2.2)}</g>`,
  temple: () => `${sh(36)}${p('M-34 0h68v-6h-68z', '#c9a878')}${p('M-27-6h54v-24h-54z', '#fff1d6')}${p('M-31-30h62l-6-7h-50z', '#e08a3a')}${p('M-20-37h40l-5-13h-30z', '#fff1d6')}${p('M-22-50h44l-6-7h-32z', '#e08a3a')}${p('M-11-57H11L6-71H-6z', '#fff1d6')}${o(0, -73, 4, SUN)}${p('M-7-6v-13q7-9 14 0v13z', '#7a3b22')}${p('M-20-6v-14h7v14zM13-6v-14h7v14z', '#e6d1a8')}${l('M0-76v-13', DARK, 2)}<g class="flag">${p('M0-89l15 5-15 5z', GOLD)}</g>`,
  spice: () => `${sh(36)}${[-24, 0, 24].map((x, i) => at(x, 0, 1, `${l(`M0 0V${-30 - i % 2 * 12}`, '#5d7a2c', 3)}${[[-14, -16], [14, -16], [-12, -30], [12, -30], [0, -40]].map(([a, b]) => p(`M0 ${b + 10 - i % 2 * 8}Q${a * .4} ${b - 6 - i % 2 * 8} ${a} ${b - i % 2 * 8}Q${a * .7} ${b + 8 - i % 2 * 8} 0 ${b + 10 - i % 2 * 8}z`, i % 2 ? '#3fa75c' : '#2f8f4e')).join('')}${[[-5, -12], [5, -9], [0, -22]].map(([a, b]) => o(a, b, 3, [RED, GOLD, '#c43a22'][i])).join('')}`)).join('')}`,
  market: () => at(0, 0, .78, stall(3, 3)), car: () => auto,
  train: () => `${l('M-46 1h92', DARK, 3)}${p('M-42-40h50v34h-50z', '#2d6fb3')}${p('M8-40h14q14 12 16 34H8z', RED)}${p('M-36-33h11v12h-11zM-20-33h11v12h-11zM-4-33h9v12h-9zM13-34h8q6 6 8 13H13z', '#dff1f7')}${l('M-42-14h78', SUN, 3)}${[-32, -16, 2, 24].map(x => o(x, -4, 4.6, INK)).join('')}`,
  flight: () => `${at(0, -34, 1, `<g class="rock">${p('M-42 4L-34-14h7l4 11 38-6q18-2 20 3t-18 9L-34 14q-8-2-8-10z', '#fff')}${p('M-6 4L-20 26h9L12 1zM-4-8l-12-14h8L10-10z', '#2d6fb3')}${p('M-34-14h7l4 11-14 2z', RED)}${[2, 10, 18].map(x => o(x, -4, 1.8, '#2d6fb3')).join('')}</g>`)}${p('M-36 0q-2-10 9-9 4-10 16-6 9-7 17 2 12-3 12 6 12-1 12 7z', '#fff', ' opacity=".85"')}`,
  stay: () => at(0, 0, .72, house(1)),
  walk: () => `${p('M-42 2Q-18-52 6 2zM-8 2Q18-40 42 2z', '#5fae49')}${p('M-42 2Q-18-52 6 2l-14 0Q-20-20-42 2z', '#4f9d3f')}${l('M-20 2q12-10 2-18t2-16', '#f7deaa', 4)}${l('M24-22V-46', BARK, 3)}${p('M14-50h20l6 5-6 5H14z', CREAM)}`,
  water: () => `${p('M-34 0V-50q12-14 24-6l3 56zM34 0V-50q-12-14-24-6l-3 56z', '#8d8577')}${p('M-13 0V-56h26V0z', '#7fd3e0')}${l('M-7-52V-6M0-54V-4M7-52V-6', '#fff', 2)}${p('M-30 3q7-10 15-3 7-9 15-1 8-8 15 1 8-7 15 3z', '#d9f3f5')}${o(-26, -52, 7, '#4f9d3f')}${o(26, -52, 7, '#3b8230')}`,
  game: () => `${sh(34)}${at(8, 0, 1.7, l('M-5 0v-15M0 0v-15M5 0v-15', CREAM, 2.2) + l('M-6-15.500H6', BARK, 1.4))}${at(-18, 0, 1, `<g transform="rotate(-18)">${p('M-4 0h8v-30h-8z', '#e6bf80')}${l('M0-30v-13', RED, 4)}</g>`)}${o(30, -5, 5.5, RED)}${l('M26-7q4 3 8 0', '#fff', 1)}`,
  sky: () => `${p('M-34-46Q0-90 34-46Q17-54 0-46-17-54-34-46z', RED)}${p('M-12-49Q-10-66 0-68 10-66 12-49 0-54-12-49z', SUN)}${l('M-33-46L0-20 33-46M-12-49L0-20 12-49', '#fff', 1.2)}${at(0, 0, .55, figure([2, 1, 4, 3, 0], { wave: true }))}`,
  nap: () => `${sh(36)}${l('M-32 0L-22-56 22-56 32 0M-22-56l-9 0M22-56h9', BARK, 4)}${l('M-14-54l-6 26M14-54l6 26', '#d9b88a', 2)}<g class="rock">${p('M-22-30q22 10 44 0-3 22-22 22t-22-22z', '#c2407a')}${l('M-20-24q20 9 40 0', SUN, 2.4)}${o(-6, -30, 6, '#b87d54')}${p('M-12-31a6 6 0 0112 0z', '#2b1a12')}</g>${`<text x="18" y="-38" font-size="13" font-weight="700" fill="${TEAL}" font-family="Mukta,sans-serif">z</text>`}`,
  dance: () => `${sh(36)}${l('M-36 0V-60M36 0V-60', BARK, 3)}${l('M-36-58Q0-38 36-58', DARK, 1.6)}${[-26, -13, 0, 13, 26].map((x, i) => p(`M${x - 5} ${f1(-49.5 + (x / 26) ** 2 * -5)}h10l-5 11z`, [RED, SUN, TEAL, GOLD, '#c2407a'][i])).join('')}${p('M-15-4q-6-13 0-24h30q6 11 0 24z', '#c43a22')}<ellipse cx="0" cy="-28" rx="15" ry="4.5" fill="${CREAM}"/>${l('M-15-26l7 20 8-20 8 20 7-20', SUN, 1.8)}`,
};
// which thing suits a plan, from its words in either language
const KNOWN = [['temple', /temple|mandir|church|masjid|mosque|मंदिर|मंदीर|देऊळ|चर्च/i], ['nap', /\bnap\b|slow time|rest time|झोप|आराम/i], ['spice', /spice|plantation|farm|garden|मसाल|बाग|शेत/i], ['market', /market|shop|bazaar|bazar|mall|बाजार|खरेदी/i], ['sky', /parasail|paraglid|balloon|zip ?line|पॅरा/i], ['boat', /boat|kayak|dolphin|cruise|sail|ferry|raft|snorkel|scuba|बोट|कयाक|डॉल्फिन/i], ['water', /water ?fall|falls\b|धबधब/i],
  ['train', /train|railway|रेल्वे|ट्रेन/i], ['flight', /flight|airport|plane|विमान/i], ['car', /\bcar\b|taxi|cab\b|drive|driver|jeep|bus\b|गाडी|जीप|बस\b/i], ['food', /breakfast|lunch|dinner|thali|food|cafe|chai|snack|restaurant|जेवण|नाश्ता|थाळी|चहा/i], ['stay', /check.?in|check.?out|hotel|\brooms?\b|villa|house|हॉटेल|खोली|मुक्काम/i],
  ['beach', /beach|sunset|sunrise|swim|sand\b|sea\b|बीच|समुद्र|किनार|सूर्यास्त/i], ['walk', /walk|trek|hike|fort|hill|view|किल्ला|डोंगर|फिर/i], ['game', /cricket|game|cards|match|क्रिकेट|खेळ|पत्ते/i], ['dance', /dance|music|party|night out|नाच|गाणी/i]];
export const motifOf = q => (KNOWN.find(([, r]) => r.test(q.title || '')) || KNOWN.find(([, r]) => r.test(q.place || '')) || [{ stay: 'stay', food: 'food', travel: 'car', fun: 'dance' }[q.cat] || 'dance'])[0];
export const thing = k => (THING[k] || THING.dance)();
export const badge = k => `<svg class="stamp" viewBox="-46 -84 92 92" aria-hidden="true">${thing(k)}</svg>`;

/* ---------- Home: the village itself, 393 by 470 ---------- */
// Where the wooden signs stand: the middle of the sign in % across, its top in % down.
export const SPOTS = { search: [81, 19.5], bookings: [22, 45.5], lists: [22.5, 84.5], share: [81, 88.5], spend: [88, 43] };
export const CROWD = { x: 48, y: 65.5, w: 53, h: 14 }; // the band of path the people walk on
const crowdStep = n => Math.min(34, 200 / Math.max(1, n));
export function village({ people = [], stay = false, ways = false, all = 0, done = 0, thumbs = [], ideas = 0, light: c }) {
  const [d1, sea] = fade(c.mid, c.shore, 0, 104), [d2, grass] = fade(c.far, c.near, 90, 470), night = c.shade, w = 393, h = 470;
  const kites = Array.from({ length: Math.min(3, ideas) }, (_, i) => at([36, 78, 118][i], [44, 26, 58][i], .82, `<g class="fly" style="animation-delay:-${i * 1.3}s">${kite([RED, SUN, '#c2407a'][i], [GOLD, TEAL, CREAM][i])}</g>`)).join('');
  return `<svg class="village" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs>${d1}${d2}</defs>
  <rect x="-200" width="800" height="${h + 2}" fill="${grass}"/><path d="M-200 40H600V120L393 106Q330 140 250 118T96 102 0 140L-200 150z" fill="${c.sand}"/><path d="M-200 40H600V96L393 80Q330 114 250 90T96 74 0 110L-200 122z" fill="#e9fbf7"/><path class="tide" d="M-200-2H600V88L393 72Q330 106 250 82T96 66 0 102L-200 114z" fill="${sea}"/>
  <g class="ripple">${l('M18 22q8-6 16 0t16 0M168 14q8-6 16 0t16 0M196 56q8-6 16 0t16 0M350 34q8-6 16 0t16 0M110 50q8-6 16 0', '#ffffff80')}</g>${night < .5 ? bird(150, 24) + bird(176, 14) : ''}
  <path d="M196 470V452C196 420 222 400 222 366S196 290 200 250 206 170 250 132" fill="none" stroke="${mix(c.sand, '#a8733c', .35)}" stroke-width="38"/>${o(250, 132, 19, mix(c.sand, '#a8733c', .35))}<path d="M196 470V452C196 420 222 400 222 366S196 290 200 250 206 170 250 132" fill="none" stroke="${mix(c.sand, '#ffffff', .12)}" stroke-width="28"/>${o(250, 132, 14, mix(c.sand, '#ffffff', .12))}<path d="M206 332Q120 326 84 330M200 250Q130 236 92 218M214 390Q270 404 312 432" fill="none" stroke="${mix(c.sand, '#ffffff', .12)}" stroke-width="18" stroke-linecap="round"/>
  <path d="M264 324q70-22 140 0v58h-116z" fill="${mix(c.near, '#4f9d3f', .4)}"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${270 + i * 5} ${333 + i * 10.5}q55-13 130 3" fill="none" stroke="#4f9d3f" stroke-width="5" stroke-dasharray="5 4"/>`).join('')}
  ${tufts([[30, 246], [150, 228], [372, 296], [22, 404], [226, 306], [262, 446], [120, 372], [340, 166], [196, 176], [250, 262]])}${flower(50, 262, '#f06a8b')}${flower(64, 270, '#fff')}${flower(352, 306, GOLD)}${flower(20, 372, GOLD)}${flower(236, 186, '#f06a8b')}${flower(168, 440, '#fff')}${flower(370, 222, '#fff')}
  ${kites}${at(236, 142, 1, jetty)}${at(312, 76, .98, boat)}${at(24, 172, 1, palm(80))}${at(152, 176, .82, palm(58))}
  ${at(84, 213, 1.02, house(stay))}${ways ? at(170, 214, .72, auto) : ''}${at(20, 312, .95, tree(26, GOLD))}
  ${at(280, 246, 1, `${p('M-14 0L-9-62H9L14 0z', mix(c.sand, '#b98a4e', .4))}${stumps(-54, .8)}<g class="ball">${o(0, -50, 3.4, RED)}</g>${stumps(-4)}`)}${at(258, 228, .7, figure([3, 1, 0, 7, 4]))}${at(306, 190, .64, `<g class="bowl">${figure([2, 1, 4, 4, 0], { wave: true })}</g>`)}
  ${at(86, 394, 1.02, stall(all, done))}${at(262, 424, .9, tree(26, '', '#5fae49'))}${at(374, 424, .9, tree(26, '', '#5fae49'))}${at(318, 422, .98, photoLine(thumbs, 1))}
  ${row(people, 193, 312, crowdStep(people.length))}
  ${night ? `<linearGradient id="nightfall" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="90"><stop stop-color="#0c1440" stop-opacity="0"/><stop offset="1" stop-color="#0c1440"/></linearGradient><rect x="-200" width="800" height="${h + 2}" fill="url(#nightfall)" opacity="${(night * .45).toFixed(3)}"/>${night > .4 ? `${stay ? `<g fill="#ffe27a"><rect x="47" y="182" width="17" height="16" rx="2"/><rect x="104" y="182" width="17" height="16" rx="2"/></g><ellipse cx="84" cy="196" rx="62" ry="30" fill="#ffd166" opacity=".13"/>` : ''}${lamp(48, 342, 124, 342, 7)}${lamp(262, 368, 374, 368, 9)}<g class="flies">${[[150, 268], [228, 292], [36, 300], [350, 270], [130, 420], [300, 300], [214, 214]].map(([x, y]) => o(x, y, 1.8, '#fff3a0')).join('')}</g>${o(58, 26, 13, '#fff3cf')}${o(64, 22, 11, c.mid)}` : ''}` : ''}</svg>`;
}
export const crowdAt = (i, n) => ({ left: f1((193 + (i - (n - 1) / 2) * crowdStep(n)) / 3.93), top: f1(252 / 4.7), w: f1(crowdStep(n) / 3.93), h: f1(66 / 4.7) });

/* ---------- the path goes on, one stop for each day ---------- */
const bend = q => `M${50 - q}-2C${50 - q} 22 ${57 - q} 26 ${57 - q} 50S${50 - q} 78 ${50 - q} 102H${50 + q}C${50 + q} 78 ${57 + q} 74 ${57 + q} 50S${50 + q} 22 ${50 + q}-2z`;
export const way = c => `<svg class="way" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${bend(4.83)}" fill="${c.kerb}"/><path d="${bend(3.56)}" fill="${c.path}"/></svg>`;
export function plot(plans, night = 0, walkers = '') { // what is planned for a day, standing beside the path
  const show = plans.slice(0, 3), n = show.length, XY = n > 2 ? [[40, 60, .8], [116, 82, .8], [54, 134, .8]] : n > 1 ? [[46, 70, .95], [108, 132, .95]] : [[80, 112, 1.25]];
  return `<svg class="plot" viewBox="0 0 156 142"${night ? ` style="filter:brightness(${(1 - night * .4).toFixed(2)})"` : ''} aria-hidden="true">${n ? show.map((q, i) => at(...XY[i], `<g${q.done ? ' opacity=".6"' : ''}>${thing(motifOf(q))}</g>`)).join('') : `<g opacity=".75"><path d="M34 96q46-22 92 0v26q-46 14-92 0z" fill="none" stroke="#fff6e4" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/>${l('M80 116V84', BARK, 4)}${p('M60 66h40v20H60z', CREAM)}${l('M80 70v12M74 76h12', TEAL, 3)}</g>${flower(30, 128, '#f06a8b')}${flower(136, 82, GOLD)}`}${plans.length > n ? at(138, 22, 1, `${o(0, 0, 13, CREAM)}<text y="5" text-anchor="middle" font-family="Mukta,sans-serif" font-weight="700" font-size="14" fill="${INK}">+${plans.length - n}</text>`) : ''}${walkers}</svg>`;
}
export const walkers = people => at(74, 138, .66, people.slice(0, 5).map((q, i) => at(i * 25, 0, 1, figure(q.look, { child: q.child }))).join('')); // the group, on today's stop
export function dayStrip(plans, w = 330, h = 92) { // one day as a strip of village, for Plans
  const show = plans.slice(0, 4), n = show.length, step = w / Math.max(1, n), k = n > 3 ? .7 : .78;
  return `<svg class="band" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M0 ${h - 24}q${w / 4}-10 ${w / 2} 0t${w / 2} 0V${h}H0z" fill="#8cc152"/><path d="M0 ${h - 8}q${w / 4}-7 ${w / 2} 0t${w / 2} 0V${h}H0z" fill="#f7deaa"/>${show.map((q, i) => at(step * (i + .5), h - 13, k, thing(motifOf(q)))).join('')}${plans.length > n ? `<text x="${w - 6}" y="16" text-anchor="end" font-family="Mukta,sans-serif" font-weight="700" font-size="15" fill="#fff">+${plans.length - n}</text>` : ''}</svg>`;
}

/* ---------- the strip of village at the top of every other page ---------- */
const people1 = [[2, 3, 2, 6, 5], [3, 1, 0, 0, 0], [1, 2, 1, 3, 0], [2, 5, 1, 7, 1]];
const HEADS = {
  plan: () => `${at(46, 96, .92, THING.beach())}${at(128, 98, .86, THING.temple())}`,
  chat: () => `${at(98, 98, 1.2, tree(30, GOLD))}${p('M56 92h84v10H56z', '#c9a878')}${at(74, 92, .72, figure(people1[0], { wave: true }))}${at(122, 92, .72, figure(people1[3]))}${at(152, 102, .8, figure(people1[1], { wave: true }))}${at(38, 48, 1, `${p('M-18-13h36v20H-4l-8 8v-8h-6z', CREAM)}${o(-8, -3, 2.4, RED)}${o(0, -3, 2.4, RED)}${o(8, -3, 2.4, RED)}`)}`,
  spend: () => `${l('M96 100V60M152 100V60', BARK, 5)}<rect x="86" y="24" width="76" height="46" rx="5" fill="#25402f" stroke="${BARK}" stroke-width="4"/>${[0, 1, 2].map(i => `<rect x="${96 + i * 20}" y="38" width="16" height="22" rx="3" fill="#0f1f16"/><text x="${104 + i * 20}" y="54.5" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="700" font-size="16" fill="${SUN}">${[1, 8, 3][i]}</text>`).join('')}${at(38, 100, 1, THING.game())}`,
  share: () => `${at(26, 100, .9, tree(26, '', '#5fae49'))}${at(150, 100, .9, tree(26, '', '#5fae49'))}${at(88, 104, 1.12, photoLine())}`,
  search: () => `<ellipse cx="94" cy="97" rx="80" ry="13" fill="#5fcdc8"/>${at(94, 92, .98, boat)}`,
  lists: () => at(88, 100, 1.12, stall(9, 9)), bookings: () => at(100, 100, 1.02, house(1)) + at(20, 102, .8, palm(66)),
  people: () => people1.map((n, i) => at(30 + i * 38, 100, 1.2, figure(n, { wave: i % 2 }))).join(''), log: () => at(90, 100, 1.05, THING.walk()),
};
export const head = k => `<svg class="mural" viewBox="0 0 176 112" aria-hidden="true">${(HEADS[k] || HEADS.people)()}</svg>`;
export const ground = c => `<svg class="ground" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22Q60 2 150 18T300 14 400 20V60H0z" fill="${c.far}"/><path d="M0 40Q90 20 200 36T400 32V60H0z" fill="${c.near}"/><path class="pour" d="M0 56Q50 46 100 54T200 53 300 54 400 52V61H0z"/></svg>`; // the last line is the page's own colour
export const small = (people = [], c, stay = true) => { const [d, sea] = fade(c.mid, c.shore, 0, 60); return `<svg class="mini" viewBox="0 0 330 112" aria-hidden="true"><defs>${d}</defs><rect y="-1" width="330" height="70" fill="${sea}"/><path d="M0 54Q90 34 190 50T330 44V112H0z" fill="${c.sand}"/><path d="M0 64Q90 44 190 60T330 54V112H0z" fill="${c.far}"/><path d="M110 112Q190 92 176 58" fill="none" stroke="${mix(c.sand, '#ffffff', .12)}" stroke-width="18"/>${at(284, 48, .62, boat)}${at(50, 98, .72, house(stay))}${at(108, 84, .62, palm(64))}${row(people.slice(0, 5), 214, 102, 27)}${c.shade ? `<rect width="330" height="112" fill="#0c1440" opacity="${f1(c.shade * 4) / 10}"/>` : ''}</svg>`; };
export const shore = c => { const [d, sea] = fade(c.mid, c.shore, 0, 70); return `<svg class="mini" viewBox="0 0 393 150" aria-hidden="true"><defs>${d}</defs><rect y="-1" width="393" height="90" fill="${sea}"/><path d="M0 74Q110 46 230 68T393 58V150H0z" fill="${c.sand}"/><path d="M0 88Q110 60 230 82T393 72V150H0z" fill="${c.far}"/><path d="M150 152Q230 118 206 76" fill="none" stroke="${mix(c.sand, '#ffffff', .12)}" stroke-width="24"/>${at(328, 60, .8, boat)}${at(76, 132, .84, house(1))}${at(26, 100, .7, palm(74))}${row(people1.map((look, i) => ({ look, child: i === 2 })), 262, 134, 32)}${c.shade ? `<rect y="-1" width="393" height="152" fill="#0c1440" opacity="${f1(c.shade * 4) / 10}"/>` : ''}</svg>`; }; // the front door

/* ---------- the finished village: one picture of the whole trip, to keep ---------- */
const cut = (t, n) => [...t].length > n ? [...t].slice(0, n - 1).join('').replace(/[\s,]+$/, '') + '...' : t;
export function postcard({ title, when, people, days, light: c, foot = '' }) {
  const W = 393, top = 250, row1 = 128, H = top + days.length * row1 + 96, [d1, sea] = fade(c.top, c.shore, 0, 170), [d2, grass] = fade(c.far, c.near, 150, H), path = mix(c.sand, '#ffffff', .12);
  const word = (x, y, s, t, col = '#fff', more = '') => `<text x="${x}" y="${y}" font-family="'Baloo 2',Mukta,'Noto Sans Devanagari',sans-serif" font-weight="700" font-size="${s}" fill="${col}"${more}>${safe(t)}</text>`;
  let d = `M196 206V${top}`; days.forEach((_, i) => { const y = top + i * row1, x = i % 2 ? 172 : 220; d += ` C196 ${y + 30} ${x} ${y + 34} ${x} ${y + 64} S196 ${y + 98} 196 ${y + 128}`; }); d += ` V${H}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 3}" height="${H * 3}"><defs>${d1}${d2}</defs><rect width="${W}" height="${H}" fill="${grass}"/><path d="M0 0H393V190Q330 220 250 200T96 186 0 222z" fill="${c.sand}"/><path d="M0 0H393V170Q330 202 250 180T96 164 0 200z" fill="${sea}"/>
  ${word(W / 2, 48, title.length > 20 ? 23 : 31, title, '#fff', ' text-anchor="middle"')}${word(W / 2, 72, 14.5, when, '#fff', ' text-anchor="middle"')}<path d="${d}" fill="none" stroke="${mix(c.sand, '#a8733c', .35)}" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${path}" stroke-width="25" stroke-linecap="round"/>
  ${at(326, 164, .86, boat)}${at(30, 244, .9, palm(78, 1, 0))}${at(78, 246, .7, house(1))}
  ${days.map((q, i) => { const y = top + i * row1, left = i % 2 === 0, sx = left ? 18 : 222; return `${at(left ? 250 : 14, y - 12, .84, plot(q.plans).replace(/^<svg[^>]*>|<\/svg>$/g, ''))}<rect x="${sx}" y="${y + 24}" width="153" height="58" rx="9" fill="${BARK}"/><rect x="${sx + 3}" y="${y + 27}" width="147" height="52" rx="7" fill="#fff1d2"/>${word(sx + 11, y + 46, 14.5, q.label, '#3a2110')}<text x="${sx + 11}" y="${y + 66}" font-family="Mukta,'Noto Sans Devanagari',sans-serif" font-size="12" fill="#6e5238">${safe(cut(q.plans.map(z => z.title).join(', '), 21))}</text>`; }).join('')}
  ${row(people.slice(0, 9), W / 2, H - 42, Math.min(42, 350 / Math.max(1, people.length)), 1)}${people.slice(0, 9).map((q, i, a) => word(W / 2 + (i - (a.length - 1) / 2) * Math.min(42, 350 / a.length), H - 20, 11, q.name.split(' ')[0].slice(0, 8), '#1f3313', ' text-anchor="middle"')).join('')}${foot ? word(W / 2, H - 5, 9, foot, '#1f3313', ' text-anchor="middle"') : ''}</svg>`;
}
