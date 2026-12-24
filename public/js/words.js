// The app in two languages. The English sentence is the key; marathi.js holds the Marathi for each one.
// {0}, {1} are filled in. Anything after a | only tells two uses of the same English words apart.
import { MR } from './marathi.js';
export const LANGS = { en: 'English', mr: 'मराठी' };
let now = 'en';
export const lang = () => now;
export const setLang = l => { now = l === 'mr' ? 'mr' : 'en'; };
export const missing = new Set(); // sentences without Marathi, for the tests
export function trIn(l, key, ...a) {
  if (!key) return '';
  let s = key;
  if (l === 'mr') { if (key in MR) s = MR[key]; else missing.add(key); }
  if (s === key) s = key.replace(/\|[^|]*$/, '');
  return s.replace(/\{(\d)\}/g, (_, i) => a[i] ?? '');
}
export const tr = (key, ...a) => trIn(now, key, ...a);
export const said = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, tr(v)]));
// Dates in the reader's language, with the digits people know from their phone and from money.
export const dateIn = (d, o, l = now) => d.toLocaleDateString(l === 'mr' ? 'mr-IN-u-nu-latn' : 'en-AU', o);
export function clock(t, l = now) {
  const [h, m] = typeof t === 'number' ? [Math.floor(t / 60), t % 60] : t.split(':').map(Number), c = `${h % 12 || 12}:${String(m).padStart(2, '0')}`;
  if (l !== 'mr') return `${c} ${h < 12 ? 'am' : 'pm'}`;
  return `${h < 4 ? 'रात्री' : h < 6 ? 'पहाटे' : h < 12 ? 'सकाळी' : h < 16 ? 'दुपारी' : h < 20 ? 'संध्या.' : 'रात्री'} ${c}`;
}
