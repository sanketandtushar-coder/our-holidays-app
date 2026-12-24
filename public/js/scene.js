// Where a place is, and when its sun rises and sets. Worked out on the phone; the village takes its light from it (village.js).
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
