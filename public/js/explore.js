// Things to do, places to eat and sights for any place, shown inside the app. They come from Wikivoyage and
// Wikipedia, free guides whose text may be reused with credit (CC BY-SA 4.0). No key, no cost, no copied reviews.
import { GOA } from './places-goa.js';
import { trIn } from './words.js';
const VOY = 'https://en.wikivoyage.org/w/api.php', WIKI = 'https://en.wikipedia.org/w/api.php';

// [id, name, what to type on other sites, words that belong to it, drawing]
export const TOPICS = [
  ['adventure', 'Adventures', 'adventure activities', /adventur|trek|hik|canyon|climb|zip ?lin|kart|bungee|paraglid|parasail|raft|quad|off.?road|cycl|bike tour|caving|sky ?div|balloon|safari/i, '<path d="M3 19l6-11 4 7 2-3 6 7z"/><path d="M9 8V3l4 2-4 2"/>'],
  ['water', 'Water sports', 'water sports', /kayak|surf|paddl|canoe|jet ?ski|parasail|banana|water ?sport|snorkel|windsurf|wakeboard|raft|swimming/i, '<path d="M3 17q3-3 6 0t6 0 6 0M3 21q3-3 6 0t6 0 6 0"/><path d="M5 13l12-7M17 6l3-3"/><circle cx="13" cy="4" r="1.500"/>'],
  ['scuba', 'Scuba diving', 'scuba diving', /scuba|\bdiv(e|es|ing)\b|snorkel|reef/i, '<rect x="4" y="7" width="12" height="7" rx="3.500"/><path d="M10 14v0M16 10h2a2 2 0 012 2v7"/><circle cx="7" cy="19" r="1"/><circle cx="11" cy="20" r="1.500"/>'],
  ['boat', 'Boats and dolphins', 'boat trips', /boat|dolphin|cruise|sail|ferry|fishing|yacht|backwater|whale/i, '<path d="M3 16h18l-3 4H6zM12 14V4l6 8h-6M10 14V7l-4 7z"/>'],
  ['nature', 'Wildlife and waterfalls', 'waterfalls and nature', /wildlife|sanctuary|national park|waterfall|\bfalls\b|forest|jungle|bird|lake|garden|spice|plantation|nature|zoo|cave|viewpoint|gorge|reserve/i, '<path d="M12 21v-8M12 13c-5 0-8-3-8-8 5 0 8 3 8 8zM12 16c4 0 7-2 7-7-4 0-7 3-7 7z"/>'],
  ['beach', 'Beaches', 'beaches', /beach|\bbay\b|lagoon|coast|island/i, '<path d="M4 11a8 8 0 0116 0zM12 11v9M5 20h14"/>'],
  ['sights', 'Forts and sights', 'sightseeing', /fort|palace|castle|ruin|monument|historic|mansion|lighthouse|tower|heritage|old town|archaeolog|statue|bridge|square/i, '<path d="M4 21V8h3v2h3V8h4v2h3V8h3v13zM10 21v-5h4v5"/>'],
  ['faith', 'Temples and churches', 'temples and churches', /temple|church|basilica|cathedral|mosque|monaster|shrine|chapel|gurdwara|ashram|convent|pagoda|synagogue/i, '<path d="M12 3l5 6H7zM6 21V12h12v9zM12 21v-5"/>'],
  ['museum', 'Museums', 'museums', /museum|gallery|exhibit|planetarium|aquarium/i, '<path d="M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"/>'],
  ['food', 'Places to eat', 'restaurants', /restaurant|caf[eé]|food|curry|pizza|seafood|breakfast|bakery|thali|vegetarian|vegan|cook/i, '<path d="M6 3v7M4 3v4a2 2 0 004 0V3M6 10v11M17 3c-2 2-3 5-3 9h3zM17 12v9"/>'],
  ['night', 'Music and nightlife', 'nightlife', /night ?life|\bbar\b|\bpub\b|club|party|live music|cocktail|beer|casino|danc/i, '<path d="M5 4h14l-7 8zM12 12v8M8 20h8"/>'],
  ['calm', 'Yoga and spa', 'yoga and spa', /yoga|\bspa\b|massage|ayurved|meditat|retreat|hot spring/i, '<circle cx="12" cy="5" r="2"/><path d="M12 8v6M5 13l7-3 7 3M4 20q8-6 16 0z"/>'],
  ['market', 'Markets and shops', 'markets', /market|bazaar|shop|handicraft|souvenir/i, '<path d="M4 9h16l-1 12H5zM8 9a4 4 0 018 0"/>'],
  ['kids', 'With little ones', 'things to do with kids', /\bkids?\b|child|famil|playground|theme park|amusement|zoo|aquarium|park\b/i, '<circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 21h6M10.500 8.500v0M13.500 8.500v0M10 11q2 1.500 4 0"/>'],
].map(([id, name, ask, re, art]) => ({ id, name, ask, re, art }));

const pageUrl = (host, title) => `https://en.${host}.org/wiki/${encodeURIComponent(title.replaceAll(' ', '_')).replaceAll('%2C', ',')}`;
const source = title => title.startsWith('w:') ? { from: 'Wikipedia', url: pageUrl('wikipedia', title.slice(2)) } : { from: 'Wikivoyage', url: pageUrl('wikivoyage', title) };
const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');
const topicsOf = (kind, text) => [...new Set([...(kind === 'eat' ? ['food'] : kind === 'drink' ? ['night'] : kind === 'buy' ? ['market'] : []), ...TOPICS.filter(t => t.re.test(text) && !(kind === 'eat' && !['food', 'kids', 'calm'].includes(t.id))).map(t => t.id)])];
export const isGoa = place => /south goa|palolem|colva|benaulim|agonda|varca|cavelossim|majorda|canacona|margao|patnem/i.test(place || '');
export const saved = () => GOA.map(([name, kind, town, text, topics, page, year]) => ({ id: slug(name), kept: 1, name, kind, town, text, topics: topics.split(' '), year: year || 0, ...source(page) }));

/* ---------- reading a Wikivoyage page ---------- */
export function clean(s) {
  let t = String(s || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '');
  for (let i = 0; i < 4 && /\{\{[^{}]*\}\}/.test(t); i++) t = t.replace(/\{\{[^{}]*\}\}/g, '');
  return t.replace(/\[\[(?:File|Image):[^\]]*\]\]/gi, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[https?:\S+\s*([^\]]*)\]/g, '$1').replace(/<[^>]+>/g, ' ').replace(/'{2,}/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}
export function short(s, n = 170) {
  const t = clean(s); if (t.length <= n) return t;
  const cut = t.slice(0, n), stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
  return stop > 60 ? cut.slice(0, stop + 1) : cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '') + '...';
}
function* templates(text) { // {{see|name=...|content=...}}, which can hold other templates and links inside
  const re = /\{\{\s*(see|do|eat|drink|buy|listing)\s*(?=[|\n])/gi; let m;
  while ((m = re.exec(text))) {
    let deep = 0, square = 0, i = m.index, from = 0; const parts = [];
    for (; i < text.length; i++) {
      const two = text.slice(i, i + 2);
      if (two === '{{') { deep++; i++; } else if (two === '}}') { deep--; i++; if (!deep) break; } else if (two === '[[') { square++; i++; } else if (two === ']]') { square--; i++; }
      else if (text[i] === '|' && deep === 1 && square <= 0) { if (from) parts.push(text.slice(from, i)); from = i + 1; }
    }
    if (i >= text.length) continue; // never closed
    parts.push(text.slice(from, i - 1));
    const o = Object.fromEntries(parts.map(p => { const k = p.indexOf('='); return [p.slice(0, k).trim().toLowerCase(), p.slice(k + 1).trim()]; }));
    yield { kind: m[1].toLowerCase() === 'listing' ? (o.type || '').toLowerCase() : m[1].toLowerCase(), o, dead: /^\s*\{\{\s*dead link/i.test(text.slice(i + 1, i + 40)) };
  }
}
export function readGuide(title, text) {
  const out = [], put = (kind, name, words, o = {}) => {
    name = clean(name).replace(/[.,:;\s]+$/, ''); words = short(words); if (name.length < 3 || name.length > 70 || !['see', 'do', 'eat', 'drink', 'buy'].includes(kind)) return;
    const topics = topicsOf(kind, `${name} ${words}`); if (!topics.length && kind !== 'see') return;
    out.push({ id: slug(name), name, kind, town: title, text: words === name ? '' : words, topics: topics.length ? topics : ['sights'], year: +(/^(20\d\d)/.exec(o.lastedit || '')?.[1] || 0), ...source(title) });
  };
  for (const { kind, o, dead } of templates(text)) if (!dead && o.name) put(kind, o.name, o.content || '', o);
  const kinds = { see: 'see', do: 'do', eat: 'eat', drink: 'drink', buy: 'buy' };
  for (const part of text.split(/^(?===[^=])/m)) { // plain lists under See, Do, Eat, Drink and Buy
    const kind = kinds[/^==\s*(\w+)\s*==/.exec(part)?.[1]?.toLowerCase()]; if (!kind) continue;
    for (const [, line] of part.matchAll(/^\*+\s*(?!\s*\{\{)(.+)$/gm)) {
      const bold = /^'''(.+?)'''\s*[:,–-]?\s*(.*)$/.exec(line);
      if (bold) put(kind, bold[1], bold[2]); else if (kind === 'do') { const t = clean(line), name = t.split(/[.,;:(]| - /)[0].trim(); if (name.length <= 60 && name.split(' ').length > 1) put(kind, name, t); }
    }
  }
  return out;
}
const GOOD = /temple|mosque|church|basilica|cathedral|monaster|shrine|\bfort|palace|castle|museum|gallery|beach|waterfall|sanctuary|national park|\blake|island|\bcave|lighthouse|garden|\bzoo|historic|monument|archaeolog|amusement|aquarium|viewpoint|heritage|market|theatre/i;
const DULL = /village|\bcity\b|\btown\b|taluk|suburb|railway|station|constituenc|hospital|school|college|universit|airport|company|battle|massacre|revolt|district|census|person|born|language|dynasty|stadium|newspaper|municipal/i;
export const readWiki = pages => (pages || []).filter(p => GOOD.test(p.description || '') && !DULL.test(p.description)).sort((a, b) => (a.index || 0) - (b.index || 0))
  .map(p => { const kind = 'see', name = p.title.replace(/,.*$/, '').replace(/\s*\(.*\)$/, ''), topics = topicsOf(kind, `${p.title} ${p.description}`); return { id: slug(name), name, kind, town: '', text: p.description, topics: topics.length ? topics : ['sights'], year: 0, ...source('w:' + p.title) }; });

/* ---------- looking a place up ---------- */
async function ask(base, o) {
  const r = await fetch(`${base}?${new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', ...o })}`, { signal: AbortSignal.timeout?.(12000) });
  if (!r.ok) throw new Error('The guide did not answer.');
  return (await r.json()).query?.pages || [];
}
const body = p => p.revisions?.[0]?.slots?.main?.content || '', PAGE = { prop: 'revisions|coordinates', rvprop: 'content', rvslots: 'main', redirects: 1 };
export async function lookUp(place, spot) {
  let [page] = await ask(VOY, { titles: place, ...PAGE });
  if (!page || page.missing || !body(page)) [page] = await ask(VOY, { generator: 'search', gsrsearch: place, gsrlimit: 1, ...PAGE });
  const items = [], at = page?.coordinates?.[0] || spot;
  if (page && body(page)) {
    items.push(...readGuide(page.title, body(page)));
    const towns = [...new Set([...body(page).matchAll(/name\s*=\s*\[\[([^\]|]+)/g)].map(m => m[1].trim()))].slice(0, 12); // a region's page points to its towns
    if (towns.length) for (const t of await ask(VOY, { titles: towns.join('|'), ...PAGE }).catch(() => [])) if (body(t)) items.push(...readGuide(t.title, body(t)));
  }
  if (at) items.push(...readWiki(await ask(WIKI, { generator: 'search', gsrsearch: `nearcoord:30km,${at.lat},${at.lon} (temple OR church OR fort OR palace OR museum OR beach OR waterfall OR sanctuary OR cave OR lighthouse)`, gsrlimit: 50, prop: 'description' }).catch(() => [])));
  return merge(items);
}
export function merge(list) { const seen = new Map(); for (const x of list) if (x.id && !seen.has(x.id)) seen.set(x.id, x); return [...seen.values()].slice(0, 160); }

// What the app shows: the kept South Goa list at once, then the live guides, remembered for two weeks.
export async function guide(place, spot, { live, keep }) {
  const base = isGoa(place) ? saved() : [], key = 'guide-' + slug(place);
  if (!live) return base;
  try { const c = JSON.parse(keep.get(key)); if (c && Date.now() - c.at < 12096e5) return merge([...base, ...c.items]); } catch { /* look again */ }
  try { const items = await lookUp(place, spot); if (items.length) keep.set(key, JSON.stringify({ at: Date.now(), items })); return merge([...base, ...items]); }
  catch (e) { if (base.length) return base; throw e; }
}
const ALSO = { seafood: 'fish', dive: 'diving', dolphins: 'dolphin', trek: 'trekking', hike: 'trekking', hiking: 'trekking', dinner: 'restaurants', lunch: 'restaurants', cafe: 'coffee', party: 'nightlife', swim: 'beach' };
export function find(items, topic, words) {
  const w = slugWords(words), kinds = Object.fromEntries(TOPICS.map(t => [t.id, `${t.name} ${t.ask}`]));
  const near = (a, b) => b.startsWith(a) || (a.length > 4 && b.length > 3 && a.startsWith(b)), rows = items.filter(x => !topic || x.topics.includes(topic)).map(x => { const t = slugWords(`${x.name} ${x.town} ${x.text} ${x.kept ? `${trIn('mr', x.name)} ${trIn('mr', x.text)}` : ''} ${x.topics.map(i => `${kinds[i]} ${trIn('mr', TOPICS.find(k => k.id === i)?.name)}`).join(' ')}`); return { x, n: w.filter(a => t.some(b => near(a, b) || near(ALSO[a] || a, b))).length }; });
  const all = rows.filter(r => r.n === w.length); // everything typed, or else the closest
  return (all.length ? all : rows.filter(r => r.n).sort((a, b) => b.n - a.n)).map(r => r.x);
}
const slugWords = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
