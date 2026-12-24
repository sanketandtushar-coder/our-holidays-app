// Hotels with prices inside Stays. The app asks a small service (the folder "service"), which holds the key and asks Nuitee.
// SERVICE is that service's address. While it is empty, Stays shows only the links to the other sites. When it is filled in,
// add the same address to connect-src, and the photos' address to img-src, in firebase.json.
import { town } from './towns.js';
export const SERVICE = '';

const GOA = { Goa: { lat: 15.35, lon: 74.02, km: 60 }, 'South Goa': { lat: 15.15, lon: 74.02, km: 32 }, 'North Goa': { lat: 15.58, lon: 73.82, km: 26 } };
// Prices can depend on where guests come from. The trip's main money is the best hint there is.
const FROM = { INR: 'IN', AUD: 'AU', USD: 'US', EUR: 'IE', GBP: 'GB', NZD: 'NZ', AED: 'AE', SGD: 'SG', THB: 'TH', JPY: 'JP', LKR: 'LK', IDR: 'ID' };

// Adults spread evenly, the fuller rooms first. Children go one by one to the emptiest room, so never without an adult.
export function inRooms(adults, ages, rooms) {
  const n = Math.min(rooms, adults), list = Array.from({ length: n }, (_, i) => ({ adults: Math.floor(adults / n) + (i < adults % n ? 1 : 0), children: [] }));
  for (const a of ages) list.reduce((x, r) => (r.adults + r.children.length < x.adults + x.children.length ? r : x)).children.push(a);
  return n < 1 || n > 6 || list.some(r => r.adults > 8 || r.children.length > 6) ? null : list;
}
// Where to look. The middle of the place comes from Open-Meteo's free place finder, which sees only the place's name.
export async function spotFor(place, go = (...a) => fetch(...a)) {
  const t = town(place), name = t?.name || place.split(',')[0].trim(); if (GOA[name]) return GOA[name];
  const r = await go('https://geocoding-api.open-meteo.com/v1/search?' + new URLSearchParams({ name, count: 10, language: 'en', format: 'json' })); if (!r.ok) throw new Error('No connection. Check your internet and try again.');
  const l = (await r.json()).results || [], hit = (t?.in && l.find(x => x.country === t.in)) || l[0];
  return hit ? { lat: hit.latitude, lon: hit.longitude, km: t?.goa ? 6 : 15 } : null;
}
const WRONG = {
  minute: 'That was a lot of searches. Wait a minute and try again.', day: 'Today\'s hotel searches are used up. Try again tomorrow, or use the sites below.',
  login: 'Sign out and sign in again to see hotels here.', off: 'The hotel list isn\'t switched on yet. The sites below still work.',
};
export async function askHotels(s, { at, pass, main, go = (...a) => fetch(...a) }) {
  const rooms = inRooms(s.adults, s.ages, s.rooms); if (!rooms) throw new Error('That\'s a big group for these rooms. Add rooms, or use the sites below.');
  const spot = await spotFor(s.place); if (!spot) throw new Error('No place found with that name. Check the spelling, or use the sites below.');
  let r; try { r = await go(at, { method: 'POST', headers: { authorization: 'Bearer ' + await pass(), 'content-type': 'application/json' }, body: JSON.stringify({ ...spot, start: s.start, end: s.end, rooms, currency: main, nation: FROM[main] || 'IN' }), signal: AbortSignal.timeout?.(30000) }); }
  catch (e) { console.error(e); throw new Error('The hotel list did not answer. Try again, or use the sites below.'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(WRONG[j.error] || 'The hotel list did not answer. Try again, or use the sites below.');
  return j;
}

// Made-up hotels for the try-out. Drawn, not photos.
const pic = (sky, wall, roof) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340"><rect width="600" height="340" fill="${sky}"/><circle cx="500" cy="80" r="38" fill="#ffe9a8"/><path d="M0 250h600v90H0z" fill="#e9c98d"/><path d="M170 130h280v150H170z" fill="${wall}"/><path d="M140 136l170-76 170 76z" fill="${roof}"/><g fill="#29566b"><path d="M200 160h44v44h-44zM288 160h44v44h-44zM376 160h44v44h-44zM200 222h44v36h-44zM376 222h44v36h-44z"/></g><path d="M286 220h48v60h-48z" fill="#7a4a2a"/><path d="M84 300q-6-90 12-150l12 3q-14 60-6 147z" fill="#5a2f1a"/><path d="M100 152q-50-34-90 6 50 10 90-6zm0 0q-24-44-72-40 44 14 72 40zm0 0q12-50 62-52-42 16-62 52zm0 0q50-28 90 14-50-20-90-14z" fill="#0e6a48"/></svg>`);
export function sampleHotels(s, main, now) {
  const nights = Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5), k = nights * Math.min(s.rooms, s.adults) * (main === 'INR' ? 1 : .018), cost = n => Math.round(n * k), until = Date.parse(s.start) - 9 * 864e5;
  const h = (id, name, area, photo, n, o) => ({ id, name, area, photo, names: [], total: cost(n), later: 0, other: [], taxes: true, free: false, until: null, fits: true, ...o });
  return { currency: main, nights, test: true, sample: true, at: now, hotels: [
    h('s1', 'Sample Palm House', 'Near the beach', pic('#bfe8f6', '#fff3dc', '#d8401f'), 2900, { free: until > now, until: until > now ? until : null }),
    h('s2', 'Sample Lagoon Rooms', 'By the lagoon', pic('#ffd9a0', '#e8f3f5', '#0f5f86'), 3400, { later: cost(200), ...(until > now ? { loose: { total: cost(3900), until } } : {}) }),
    h('s3', 'Sample Garden Stay', 'In the village', pic('#cfeedd', '#ffe2c4', '#7a2f74'), 4600, { taxes: false }),
    h('s4', 'Sample Tiny Huts', 'On the beach', pic('#ffc2a8', '#d9b48a', '#5a2f1a'), 1900, { fits: false }),
  ] };
}
