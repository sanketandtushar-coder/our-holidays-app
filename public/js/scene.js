// The drawn cover. Its sky follows the real time of day at the trip's place, worked out on the phone.
import { now, clockIn } from './time.js';

// [name, latitude, longitude, time zone, by the sea]
const IN = 'Asia/Kolkata';
const PLACES = [
  [/goa|palolem|colva|benaulim|agonda|varca|cavelossim|majorda|calangute|baga|anjuna/i, 15.2, 74, IN, 1], [/mumbai|bombay|alibag/i, 19.1, 72.9, IN, 1], [/kochi|cochin|kerala|varkala|kovalam/i, 9.9, 76.3, IN, 1],
  [/chennai|pondi|puducherry/i, 13, 80.3, IN, 1], [/ratnagiri|ganpatipule|malvan|tarkarli|konkan/i, 17, 73.3, IN, 1], [/pune|lonavala|mahabaleshwar|satara/i, 18.5, 73.9, IN, 0], [/kolhapur|sangli/i, 16.7, 74.2, IN, 0],
  [/nashik|shirdi/i, 20, 73.8, IN, 0], [/nagpur/i, 21.1, 79.1, IN, 0], [/aurangabad|sambhaji/i, 19.9, 75.3, IN, 0], [/delhi|agra/i, 28.6, 77.2, IN, 0], [/jaipur|udaipur|rajasthan/i, 26.9, 75.8, IN, 0],
  [/bengaluru|bangalore|mysore|mysuru|coorg|ooty/i, 12.9, 77.6, IN, 0], [/hyderabad/i, 17.4, 78.5, IN, 0], [/kolkata/i, 22.6, 88.4, IN, 0], [/manali|shimla|himachal/i, 32.2, 77.2, IN, 0], [/india|maharashtra/i, 19, 75, IN, 0],
  [/adelaide|glenelg|barossa|kangaroo island/i, -34.9, 138.6, 'Australia/Adelaide', 1], [/melbourne|great ocean/i, -37.8, 145, 'Australia/Melbourne', 1], [/sydney/i, -33.9, 151.2, 'Australia/Sydney', 1],
  [/brisbane|gold coast|cairns/i, -27.5, 153, 'Australia/Brisbane', 1], [/perth/i, -32, 115.9, 'Australia/Perth', 1], [/tasmania|hobart/i, -42.9, 147.3, 'Australia/Hobart', 1],
  [/dubai|abu dhabi/i, 25.2, 55.3, 'Asia/Dubai', 1], [/singapore/i, 1.35, 103.8, 'Asia/Singapore', 1], [/bali/i, -8.6, 115.2, 'Asia/Makassar', 1], [/phuket|krabi|thailand|bangkok/i, 8, 98.4, 'Asia/Bangkok', 1],
  [/sri lanka|colombo/i, 6.9, 79.9, 'Asia/Colombo', 1], [/maldives/i, 4.2, 73.5, 'Indian/Maldives', 1], [/fiji/i, -17.8, 177.4, 'Pacific/Fiji', 1], [/queenstown|auckland|new zealand/i, -45, 168.7, 'Pacific/Auckland', 0], [/london/i, 51.5, -0.1, 'Europe/London', 0],
];
export function findPlace(text) {
  const p = PLACES.find(x => x[0].test(text || ''));
  return p ? { lat: p[1], lon: p[2], tz: p[3], sea: !!p[4] } : { sea: /beach|island|coast|bay|sea|lake/i.test(text || '') };
}

// Sunrise and sunset in minutes since midnight at the place, to within a few minutes.
const R = Math.PI / 180;
export function sun(place, ms = now()) {
  if (place.lat == null) return { rise: 375, set: 1110, known: false };
  const { date, mins } = clockIn(place.tz, ms), [y, m, d] = date.split('-').map(Number), n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5);
  const b = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), dec = 23.45 * Math.sin(b) * R;
  const h = Math.acos(Math.max(-1, Math.min(1, Math.cos(90.833 * R) / (Math.cos(place.lat * R) * Math.cos(dec)) - Math.tan(place.lat * R) * Math.tan(dec)))) / R * 4;
  const u = new Date(ms), zone = ((mins - (u.getUTCHours() * 60 + u.getUTCMinutes()) + 2160) % 1440) - 720, noon = 720 - 4 * place.lon - eot + zone;
  const wrap = x => Math.round((x % 1440 + 1440) % 1440);
  return { rise: wrap(noon - h), set: wrap(noon + h), known: true };
}

// sky top, sky low, sea or field far, sea or field near, far hills, sand light, sand dark, leaves, sun
const LOOKS = {
  night: '0a1440 2c3a7c 173463 0a1f42 1a2350 5d5f7c 494b69 0a2433 fff4d6', dawn: '86b4ea ffd3c0 64a6c8 2e7298 c08698 f5dcb9 e7c698 1c5c4b ff9d6e',
  day: '3aa5ea cdeffc 22b3c9 0a7da6 6bb087 ffecc6 f6d79a 0e7a50 fff2b0', gold: 'ffd488 ff9a62 2a93b5 0f5f86 d9764f f4d29a e8bd7c 0c5b45 ff5f34',
  set: '55327f ff7a58 8b5c9e 2a4683 7c4168 dfa28a c48775 15403f ffb35c', dusk: '1b235c 8a5792 3b4688 15264f 342c5e 86708a 6d5b77 0f2c36 ffb35c',
};
const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => a.split(' ').map((x, i) => { const p = rgb(x), q = rgb(b.split(' ')[i]); return `rgb(${p.map((v, j) => Math.round(v + (q[j] - v) * k)).join(',')})`; });
export function lookAt(mins, s) {
  const keys = [[0, 'night'], [s.rise - 60, 'night'], [s.rise - 12, 'dawn'], [s.rise + 25, 'dawn'], [s.rise + 75, 'day'], [s.set - 125, 'day'], [s.set - 75, 'gold'], [s.set - 18, 'gold'], [s.set + 8, 'set'], [s.set + 32, 'dusk'], [s.set + 75, 'night'], [1440, 'night']];
  let i = keys.findIndex(k => k[0] > mins); if (i < 1) i = keys.length - 1;
  const [a, x] = keys[i - 1], [b, y] = keys[i];
  return { c: mix(LOOKS[x], LOOKS[y], b > a ? (mins - a) / (b - a) : 0), light: mins < s.rise - 30 || mins > s.set - 6, dark: mins < s.rise - 40 || mins > s.set + 25, part: (mins - s.rise) / (s.set - s.rise) };
}

const svg = (cls, box, body, fill) => `<svg class="${cls}" viewBox="${box}"${fill ? ' preserveAspectRatio="none"' : ''} aria-hidden="true">${body}</svg>`;
const STARS = [[8, 12], [17, 30], [26, 9], [34, 41], [43, 17], [52, 33], [59, 8], [68, 24], [77, 44], [84, 13], [92, 31], [12, 52], [47, 55], [71, 60], [96, 57], [30, 62]];

// A cover for a place at a moment. `ink` says whether words on it should be light or dark.
export function scene(placeText, ms = now()) {
  const place = findPlace(placeText), s = sun(place, ms), { mins } = clockIn(place.tz, ms), L = lookAt(mins, s), [top, low, far, near, hill, sand, sand2, leaf, ball] = L.c;
  const up = L.part > -0.02 && L.part < 1.02, high = up ? Math.sin(Math.PI * Math.min(1, Math.max(0, L.part))) : 0, lamp = L.dark ? '#ffd76a' : 'none';
  const orb = up ? `<i class="orb" style="background:${ball};left:${62 + 14 * L.part}%;bottom:${33 + 47 * high}%"></i>` : L.dark ? `<i class="orb moon" style="left:84%;bottom:58%"></i>` : '';
  const stars = L.dark ? STARS.map(([x, y]) => `<i class="star" style="left:${x}%;top:${y}%"></i>`).join('') : '';
  const front = place.sea
    ? `${svg('far', '0 0 400 40', `<path d="M0 40V24q60-22 120-10t90 26z" fill="${hill}"/>`, 1)}<i class="sea" style="background:linear-gradient(${far},${near})"></i>${up && high < .75 ? svg('glint', '0 0 120 60', `<path d="M14 2h92L88 12h26L82 24h24L74 38H46L18 24h24L6 12h26z" fill="${ball}" opacity=".6"/>`) : ''}
      ${svg('boat', '388 190 82 76', `<path d="M392 246h74l-14 17h-46z" fill="#8c2b18"/><path d="M428 242v-46l31 46z" fill="#fff"/><path d="M423 242v-34l-20 34z" fill="#ffe2b8"/>`)}
      ${svg('land', '0 0 400 80', `<path d="M0 26Q90 0 190 18t210-4v66H0z" fill="${sand}"/><path d="M0 46q120-18 230-4t170-6v44H0z" fill="${sand2}"/>`, 1)}
      ${svg('palms', '586 108 190 206', `<g fill="none" stroke="#5a2f1a" stroke-width="9" stroke-linecap="round"><path d="M650 306q4-84 34-138"/><path d="M706 310q-6-70 6-114" stroke-width="7"/></g><g fill="${leaf}"><path d="M684 168q-50-36-92 6 50-12 92-6zM684 168q-26-50-74-46 44 14 74 46zM684 168q10-52 62-56-42 18-62 56zM684 168q50-30 92 12-44-20-92-12zM684 168q34 22 32 66-14-42-32-66zM684 168q-40 14-50 56 20-36 50-56z"/><path d="M712 196q-34-22-62 6 34-8 62-6zM712 196q14-36 50-34-30 10-50 34zM712 196q36-14 58 18-30-18-58-18zM712 196q18 20 12 48-6-30-12-48z" opacity=".85"/></g>`)}`
    : `${svg('ridge', '0 0 400 110', `<path d="M0 110V58l62-44 52 40 66-54 74 62 52-30 94 52v26z" fill="${hill}"/>`, 1)}
      ${L.dark ? '' : svg('kite', '0 0 70 110', `<path d="M35 4l24 27-24 33L11 31z" fill="#d8401f"/><path d="M35 4v60M11 31h48" stroke="#fff" stroke-width="2"/><path d="M35 64q-16 14 0 24t-6 20" fill="none" stroke="#fff" stroke-width="2"/>`)}
      ${svg('land', '0 0 400 80', `<path d="M0 20Q110-8 210 16t190-6v70H0z" fill="${leaf}"/><path d="M0 48q130-24 240-6t160-8v46H0z" fill="${sand2}"/>`, 1)}
      ${svg('house', '0 0 190 130', `<path d="M18 128V66h84v62z" fill="#fff3df"/><path d="M8 70l52-40 52 40z" fill="#b8351a"/><path d="M50 128V94h22v34z" fill="#7a3b22"/><path d="M28 78h16v16H28zM78 78h16v16H78z" fill="${lamp === 'none' ? '#8fc3d8' : lamp}"/><path d="M146 128V82" stroke="#5a2f1a" stroke-width="8"/><circle cx="146" cy="60" r="32" fill="${leaf}"/><circle cx="128" cy="76" r="18" fill="${leaf}"/><circle cx="166" cy="78" r="18" fill="${leaf}"/>`)}`;
  return { light: L.light, html: `<div class="scene" aria-hidden="true" style="background:linear-gradient(${top} 0,${low} 64%)">${stars}${orb}${front}</div>` };
}
