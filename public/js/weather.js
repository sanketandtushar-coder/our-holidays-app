// Weather for a trip's days. Forecasts reach about two weeks ahead. Before that the app shows what these
// dates are usually like, and says so. From Open-Meteo: free for private apps without ads, no key, CC BY 4.0.
// It is asked for a place and dates only, never anything else about the trip.
import { findPlace } from './scene.js';
import { isGoa } from './explore.js';
const DAYS = 864e5, iso = ms => new Date(ms).toISOString().slice(0, 10);
export const AHEAD = 15; // days a forecast reaches

// Long-term February averages for Goa's own weather station: 31.5 and 20.5 degrees, 0.1 mm of rain
// (World Meteorological Organization figures, read on 23 Dec 2026).
const goaFebruary = (place, start) => (isGoa(place) || /\bgoa\b/i.test(place || '')) && start.slice(5, 7) === '02' ? { hi: 31.5, lo: 20.5, wet: 0 } : null;

export const SKY = [ // [codes, words, drawing]
  [[0, 1], 'Sunny', '<circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200L19 19M5 19l1.800-1.800M17.200 6.800L19 5"/>'],
  [[2], 'Some cloud', '<path d="M8 4v1.500M2.500 9.500H4M4 5.500l1 1M12 6.500l1-1"/><path d="M5.500 11.500A3.500 3.500 0 0112 9"/><path d="M8 20h9a3.500 3.500 0 000-7 5 5 0 00-9.500 1.200A3 3 0 008 20z"/>'],
  [[3], 'Cloudy', '<path d="M7 19h10a4 4 0 000-8 5.500 5.500 0 00-10.500 1.300A3.400 3.400 0 007 19z"/>'],
  [[45, 48], 'Fog', '<path d="M4 9h16M6 13h12M4 17h16"/>'],
  [[51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], 'Rain', '<path d="M7 15h10a4 4 0 000-8 5.500 5.500 0 00-10.500 1.300A3.400 3.400 0 007 15zM8 18l-1 3M12.500 18l-1 3M17 18l-1 3"/>'],
  [[71, 73, 75, 77, 85, 86], 'Snow', '<path d="M7 14h10a4 4 0 000-8 5.500 5.500 0 00-10.500 1.300A3.400 3.400 0 007 14zM8 18v0M12 20v0M16 18v0"/>'],
  [[95, 96, 97, 99], 'Thunderstorm', '<path d="M7 14h10a4 4 0 000-8 5.500 5.500 0 00-10.500 1.300A3.400 3.400 0 007 14zM12.500 14l-2.500 4h4l-2.500 4"/>'],
];
export const skyOf = code => SKY.find(s => s[0].includes(code)) || SKY[2];

async function ask(url, o) {
  const r = await fetch(`${url}?${new URLSearchParams(o)}`, { signal: AbortSignal.timeout?.(12000) });
  if (!r.ok) throw new Error('The weather did not answer.');
  return r.json();
}
async function spotOf(place) {
  const p = findPlace(place); if (p.lat != null) return p;
  const hit = (await ask('https://geocoding-api.open-meteo.com/v1/search', { name: place.split(',')[0], count: 1, language: 'en', format: 'json' })).results?.[0];
  return hit ? { lat: hit.latitude, lon: hit.longitude } : null;
}
export const readForecast = j => Object.fromEntries((j.daily?.time || []).map((d, i) => [d, { hi: j.daily.temperature_2m_max[i], lo: j.daily.temperature_2m_min[i], code: j.daily.weather_code[i], rain: j.daily.precipitation_probability_max?.[i] ?? null }]).filter(([, x]) => x.hi != null && x.lo != null));
export function average(years) { // several years of the same dates
  const all = k => years.flatMap(y => y.daily?.[k] || []).filter(n => n != null), mean = l => l.reduce((a, b) => a + b, 0) / l.length;
  const hi = all('temperature_2m_max'), lo = all('temperature_2m_min'), wet = all('precipitation_sum');
  return hi.length && lo.length ? { hi: mean(hi), lo: mean(lo), wet: wet.length ? wet.filter(n => n >= 1).length / wet.length : 0 } : null;
}

// { days: { date: {hi, lo, code, rain} }, usual: {hi, lo, wet}, at }
export async function weather(trip, { live, keep, now, old }) {
  const { place, start, end } = trip, out = { days: {}, usual: goaFebruary(place, start), at: now }, key = `sky-${place}-${start}-${end}`;
  let kept = null; try { kept = JSON.parse(keep.get(key)); } catch { /* look again */ }
  const today = Date.parse(iso(now)), soon = Date.parse(start) - today <= AHEAD * DAYS && Date.parse(end) >= today;
  if (kept) { out.days = kept.days || {}; out.usual ||= kept.usual; out.at = kept.at; }
  if (!live || (kept && now - kept.at < (soon ? 3 * 36e5 : 7 * DAYS) && (!soon || kept.soon))) return out;
  if (old) return out;
  try {
    const spot = await spotOf(place); if (!spot) return out;
    const at = { latitude: spot.lat, longitude: spot.lon, timezone: 'auto' };
    if (soon) out.days = readForecast(await ask('https://api.open-meteo.com/v1/forecast', { ...at, daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max', forecast_days: 16 }));
    if (!out.usual) {
      const s = Date.parse(start), n = Math.min(9, Math.round((Date.parse(end) - s) / DAYS)), y0 = Math.min(+start.slice(0, 4), +iso(now).slice(0, 4)) - 1;
      out.usual = average((await Promise.allSettled([0, 1, 2, 3, 4].map(k => { const a = Date.parse(`${y0 - k}-${start.slice(5) === '02-29' ? '02-28' : start.slice(5)}`); return ask('https://archive-api.open-meteo.com/v1/archive', { ...at, start_date: iso(a), end_date: iso(a + n * DAYS), daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum' }); }))).filter(x => x.status === 'fulfilled').map(x => x.value));
    }
    out.at = now; keep.set(key, JSON.stringify({ ...out, soon }));
  } catch (e) { console.error(e); } // without a signal the last one stays, with its time
  return out;
}
