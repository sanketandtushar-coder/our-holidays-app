import { firebaseConfig } from '../config.js';
import { CURRENCIES, money, inMain, sharesOf, balances, settle, spent, ledger } from './money.js';
import { siteLinks, funLinks, dealLinks, AIRPORTS, airport, flyTo } from './sites.js';
import { TOWNS, meant } from './towns.js';
import { SERVICE, askHotels } from './hotels.js';
import { TOPICS, guide, find } from './explore.js';
import { KINDS, inKind, tell, early } from './log.js';
import { shrink, ticket, bill } from './photos.js';
import { now, clockIn, gap } from './time.js';
import { findPlace, sun } from './scene.js';
import { light, village, SPOTS, crowdAt, way, plot, walkers, dayStrip, head, ground, small, shore, postcard, badge, thing, motifOf, portrait, headshot, readFigure, figureWords, plainLook, SKIN, HAIR, HAIRS, WEAR, WEARS, COLOR, EXTRA, EXTRAS } from './village.js';
import { GOAPLAN } from './goa-plan.js';
import { MISSIONS, found } from './missions.js';
import { tr, trIn, said, lang, setLang, LANGS, dateIn, clock } from './words.js';
import { LISTS, READY, isReady } from './lists.js';
import { weather, skyOf, SKY, AHEAD } from './weather.js';
import { storyPages, storySums } from './story.js';

const $ = id => document.getElementById(id);
const app = $('app'), sheet = $('sheet'), viewer = $('viewer'), story = $('story');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newId = () => Math.random().toString(36).slice(2, 10);
// Today, at the trip's own place when a trip is open, so it's right for someone following from home.
const here = t => clockIn(findPlace((t || data?.trip)?.place).tz);
const today = t => here(t).date;
const day = iso => new Date(iso + 'T12:00');
const nice = (iso, o = { weekday: 'short', day: 'numeric', month: 'short' }) => iso ? dateIn(day(iso), o) : '';
const goodUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
const goodImg = s => /^data:image\/(jpeg;base64,[A-Za-z0-9+/=]+|svg\+xml,[\w%.!~*'()-]+)$/.test(s || '') || /^blob:/.test(s || '') ? s : '';

const PATHS = {
  plan: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8 15h4"/>', spend: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M15 15h3"/>',
  share: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-4 3 2 4-5 4 5"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>', back: '<path d="M15 5l-7 7 7 7"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  out: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>', heart: '<path d="M12 20S4 15 4 9.500A4.200 4.200 0 0112 7a4.200 4.200 0 018 2.500C20 15 12 20 12 20z"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  today: '<path d="M4 11l8-7 8 7v9a1 1 0 01-1 1H5a1 1 0 01-1-1z"/><path d="M10 21v-6h4v6"/>', camera: '<path d="M4 8h4l1.500-3h5L16 8h4a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13.500" r="3.500"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', log: '<path d="M4 12a8 8 0 108-8 8 8 0 00-6.500 3.400M5 3v5h5M12 8v4.500l3 2"/>', bill: '<path d="M6 3l2 1.500L10 3l2 1.500L14 3l2 1.500L18 3v18l-2-1.500L14 21l-2-1.500L10 21l-2-1.500L6 21z"/><path d="M9 9h6M9 13h6"/>', chat: '<path d="M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-7l-5 4v-4H5a2 2 0 01-2-2V6a2 2 0 012-2z"/><path d="M8 9h8M8 12.500h5"/>', more: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2.200"/><circle cx="12" cy="12" r="2.200"/><circle cx="19" cy="12" r="2.200"/></g>', list: '<path d="M4 6l1.500 1.500L8 5M4 13l1.500 1.500L8 12M4 19.500h3M11 6.500h9M11 13.500h9M11 19.500h9"/>', flight: '<path d="M3 13l3 1 4-3-5-6 2-.500 7 4.500 4-3c1.500-1 3-.500 3 .500s-1 2-2 2.500l-13 7z"/><path d="M4 21h16"/>', train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M9 13.500v.1M15 13.500v.1M8 17l-2 4M16 17l2 4"/>', bus: '<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M8 14v.1M16 14v.1M7 17v3M17 17v3"/>', stay: '<path d="M3 19v-9M3 15h18v4M21 15v-2a3 3 0 00-3-3h-7v5"/><circle cx="7" cy="11.500" r="1.800"/>', car: '<path d="M4 16v-3l2-5a2 2 0 012-1h8a2 2 0 012 1l2 5v3zM4 13h16M7 16v3M17 16v3"/>', ticket: '<path d="M3 8a1 1 0 011-1h16a1 1 0 011 1v2a2 2 0 000 4v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2a2 2 0 000-4zM14 7v10"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>', tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.500" cy="8.500" r="1.200"/>', go: '<path d="M9 5l7 7-7 7"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3q5.500 9 0 18M12 3q-5.500 9 0 18"/>', fun: '<path d="M12 4v17M4 12a8 8 0 0116 0zM12 4a5 8 0 00-3.500 8M12 4a5 8 0 013.500 8"/>',
};
// Drawn pictures for the opening page.
const ART = {
  bag: '<svg class="art" viewBox="0 0 120 110" aria-hidden="true"><path d="M44 24V12q0-6 6-6h20q6 0 6 6v12" fill="none" stroke="#7a2413" stroke-width="6"/><path d="M12 32q0-10 10-10h76q10 0 10 10v56q0 10-10 10H22q-10 0-10-10z" fill="#ff7a52"/><path d="M12 62h96v26q0 10-10 10H22q-10 0-10-10z" fill="#e4552e"/><path d="M30 22h12v76H30zM78 22h12v76H78z" fill="#ffd27a"/><path d="M30 62h12v36H30zM78 62h12v36H78z" fill="#f0b44e"/><circle cx="60" cy="58" r="11" fill="#fff"/><path d="M60 50l2.500 5.200 5.700.700-4.200 4 1 5.600-5-2.700-5 2.700 1-5.600-4.200-4 5.700-.700z" fill="#1fa7b8"/><path d="M22 98v7M98 98v7" stroke="#7a2413" stroke-width="7" stroke-linecap="round"/></svg>',
  sun: '<svg class="art" viewBox="0 0 120 120" aria-hidden="true"><g stroke="#ffd45e" stroke-width="7" stroke-linecap="round"><path d="M60 8v12M60 100v12M8 60h12M100 60h12M23 23l9 9M88 88l9 9M97 23l-9 9M32 88l-9 9"/></g><circle cx="60" cy="60" r="29" fill="#ffc531"/><path d="M60 31a29 29 0 010 58 34 34 0 000-58z" fill="#ff9f2e"/><circle cx="50" cy="50" r="7" fill="#fff" opacity=".55"/></svg>',
  rain: '<svg class="art" viewBox="0 0 120 120" aria-hidden="true"><path d="M30 74q-18-2-16-20 2-15 18-15 6-21 28-18 20 3 22 20 20-1 21 16 0 16-18 17z" fill="#fff"/><path d="M30 74q-18-2-16-20 8 12 34 11t55-8q0 16-18 17z" fill="#d3e4f0"/><g stroke="#bfeaff" stroke-width="6" stroke-linecap="round"><path d="M38 86l-5 14M60 86l-5 14M82 86l-5 14"/></g></svg>',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
const CATS = { stay: 'Stay', food: 'Food', fun: 'Fun', travel: 'Travel', other: 'Other' };
const TABS = [['today', 'Home'], ['plan', 'Plans'], ['chat', 'Chat'], ['spend', 'Money']]; // always at the bottom
const ROOMS = ['share', 'search', 'lists', 'bookings', 'people', 'log']; // opened from Home, and the arrow at the top leads back
let store, user, trips = null, bin = [], data = null, tid = null, tab = 'today', above = 'today', stopTrip, stopTrips, look = null, since = null;
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: carry on */ } } };

/* ---------- small helpers ---------- */
let toastTimer;
function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 4200); }
const opts = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
const HUES = ['#0f5f86', '#b8351a', '#0c6b4f', '#8a4b00', '#7a2f74', '#3f5a12', '#a02552', '#2d4fa3'];
const T = () => data.trip;
const ids = () => Object.keys(T().people).sort((a, b) => T().people[a].name.localeCompare(T().people[b].name));
const adults = () => ids().filter(i => !T().people[i].child);
const kids = () => ids().filter(i => T().people[i].child);
const meId = () => ids().find(i => T().people[i].email === user.email);
const nameOf = i => T().people[i]?.name || tr('Someone who left');
const called = i => i === meId() ? tr('You') : nameOf(i);
const about = (i, me, them, ...a) => i === meId() ? tr(me, ...a) : tr(them, nameOf(i), ...a); // one sentence for "you", one for a name
const ours = title => isReady(title) ? tr(title) : title; // ready-made list words show in the reader's language
const face = (i, big, name) => { const n = T().people[i]?.name || name || '?', k = ids().indexOf(i); return `<span class="face${big ? ' big' : ''}" style="background:${HUES[Math.max(0, k) % HUES.length]}" title="${esc(n)}" aria-hidden="true">${data?.looks?.[i] ? headshot(data.looks[i].n, !!T().people[i]?.child) : esc([...n][0].toUpperCase())}</span>`; };
const many = (n, one, more) => tr(n === 1 ? one : more, n);
const cash = n => money(n, T().main);
const span = t => `${nice(t.start, { day: 'numeric', month: 'short' })} ${tr('to')} ${nice(t.end, { day: 'numeric', month: 'short', year: 'numeric' })}`;
const phase = t => { const d = today(t); return d < t.start ? 'before' : d > t.end ? 'after' : 'during'; };
const between = (a, b) => Math.round((day(b) - day(a)) / 864e5);
function togo(t) {
  const n = between(today(t), t.start);
  return n > 1 ? tr('{0} days to go', n) : n === 1 ? tr('Tomorrow!') : phase(t) === 'during' ? tr('Day {0} of {1}', 1 - n, between(t.start, t.end) + 1) : tr('Trip done');
}
function ago(at) {
  const m = Math.max(0, (now() - at) / 6e4);
  return m < 1.5 ? tr('Just now') : m < 60 ? tr('{0} min ago', Math.round(m)) : m < 1440 ? tr('{0} h ago', Math.round(m / 60)) : dateIn(new Date(at), { day: 'numeric', month: 'short' });
}

/* ---------- screens ---------- */
// During the trip the cover shows the hour at the place. Before and after, it goes by the reader's own day, so nobody is left in the dark.
const view = (t, ms = Math.floor(now() / 3e5) * 3e5) => tint(light(t.place, ms, phase(t) === 'during' ? null : clockIn('', ms).mins));
const plain = place => tint(light(place || 'beach', now(), clockIn('').mins));
const paint = c => ` style="--top:${c.top};--mid:${c.mid};--ground:${c.ground};--dim:${1 - c.shade * .35}"`;
// How each person's figure looks. It is kept as one ticked entry of theirs on the to-do list ("Figure 2-3-1-4-0"), which the app keeps out of the lists.
const looks = (() => { try { return JSON.parse(localStorage.getItem('looks')) || {}; } catch { return {}; } })(); // remembered for the cards on the first page
function sortLooks(d) {
  if (!d?.items) return d; const found = {}, items = [];
  for (const x of d.items) { const n = readFigure(x.title); if (!n) items.push(x); else if (x.who && !(found[x.who]?.at > x.at)) found[x.who] = { n, id: x.id, at: x.at }; }
  if (d.trip) { const was = JSON.stringify(looks[d.trip.id]); looks[d.trip.id] = Object.fromEntries(Object.entries(found).map(([i, x]) => [i, x.n])); if (was !== JSON.stringify(looks[d.trip.id])) try { localStorage.setItem('looks', JSON.stringify(looks)); } catch { /* full or blocked */ } }
  return { ...d, items, looks: found };
}
const lookOf = (t, i) => looks[t.id]?.[i] || plainLook(Math.max(0, Object.keys(t.people).sort().indexOf(i)));
const kin = t => { const l = Object.entries(t.people).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([id, p]) => ({ id, name: p.name, child: !!p.child, look: lookOf(t, id) })), big = l.filter(p => !p.child), half = Math.ceil(big.length / 2); return [...big.slice(0, half), ...l.filter(p => p.child), ...big.slice(half)]; }; // the little ones walk between the grown-ups
function tint(c) { // the phone's own status bar takes the colour of the sky
  document.documentElement.style.setProperty('--sky', c.top); document.querySelector('meta[name=theme-color]')?.setAttribute('content', c.top); return c;
}
const strip = () => store.mode === 'demo'
  ? `<div class="try"><div class="wrap"><div class="grow"><p>${tr('Sample trip, made-up people. See it:')}</p><div class="when">${[['before', 'Before'], ['during', 'On the trip'], ['after', 'After']].map(([k, n]) => `<button data-do="when" data-v="${k}" aria-pressed="${store.when() === k}">${tr(n)}</button>`).join('')}</div></div><button class="over" data-do="reset">${tr('Start over')}</button></div></div>`
  : navigator.onLine === false ? `<div class="try"><div class="wrap"><p class="grow">${tr('No signal. You can still look around and add things. They go up when you\'re back online.')}</p></div></div>` : '';

// Only the parts that changed are redrawn, so the cover keeps moving and photos don't flicker.
function put(id, html) { const el = $(id); if (el.was !== html) { el.innerHTML = html; el.was = html; } }
const page = html => { app.innerHTML = html; app.kind = ''; };
function draw() {
  if (!user) return page(door());
  if (store.mode === 'cloud' && !user.verified) return page(checkMail());
  if (!tid) return page(home());
  if (!data) return page(`<p class="wait">${tr('Opening the trip')}</p>`);
  if (data.trip && away(data.trip)) return page(goneTrip());
  if (!data.trip) { go(null); return toast(tr('That trip is no longer there.')); }
  if (app.kind !== 'trip') { app.innerHTML = `<div id="strip"></div><div id="cover"></div><main><div class="wrap" id="tab"></div></main><nav aria-label="${tr('Trip')}" id="nav"></nav>`; app.kind = 'trip'; }
  const fresh = news(), part = ROOMS.includes(tab) ? 'today' : tab, dot = k => fresh.some(x => x.tab === k);
  $('nav').setAttribute('aria-label', tr('Trip'));
  put('strip', strip()); put('cover', cover());
  put('tab', { today: opening, plan, lists, bookings, spend, chat, share, search, people, log }[tab]()); if (tab === 'chat') drawTalk();
  put('nav', `<div>${TABS.map(([k, n]) => `<button data-do="tab" data-v="${k}"${k === part ? ` aria-current="${k === tab ? 'page' : 'true'}"` : ''}>${icon(k)}${tr(n)}${k !== part && (k === 'today' ? ROOMS.some(dot) : dot(k)) ? `<i class="dot"></i><span class="sr">, ${tr('new')}</span>` : ''}</button>`).join('')}</div>`);
}

// The other language is always one tap away, written in that language.
const langBtn = () => { const l = lang() === 'mr' ? 'en' : 'mr'; return `<button class="btn glass lang" data-do="lang" data-v="${l}" lang="${l}">${LANGS[l]}</button>`; };
const cheer = w => `<p class="cheer" lang="mr">${w}</p>`; // a word of Marathi for everyone, whichever language they read
const TITLE = { plan: 'What we\'re doing', chat: 'Chat', spend: 'Our money', share: 'Photos and thoughts', lists: 'Who brings what', bookings: 'Bookings', people: 'Who\'s coming', log: 'Who did what' };
const WAYS = { '': 'What are you looking for?', fun: 'Find something to do', deals: 'Cheap deals', stay: 'Find a place to stay', flight: 'Find flights' };
const ADDS = { plan: ['planForm', 'plus', 'Add'], spend: ['costForm', 'plus', 'Add a cost'], share: ['photoForm', 'camera', 'Add'], bookings: ['bookingForm', 'plus', 'Add'], people: ['personForm', 'plus', 'Add'] };
function cover() {
  const t = T(), c = view(t), home = tab === 'today', add = ADDS[tab];
  const bar = `<div class="row"><button class="icon" data-do="${home ? 'home' : 'up'}" aria-label="${tr(home ? 'All trips' : 'Back')}">${icon('back')}</button><span class="grow"></span>${home ? langBtn() : ''}<button class="icon" data-do="find" aria-label="${tr('Find in our trips')}">${icon('search')}</button><button class="icon" data-do="more" aria-label="${tr('More')}">${icon('more')}</button></div>`;
  if (!home) return `<header class="cover"${paint(c)}>${ground(c)}<div class="wrap">${bar}<div class="sign"><div class="grow${add ? '' : ' bare'}"><p class="over">${esc(t.name)}</p><h1>${tr(tab === 'search' ? WAYS[look?.kind || ''] : TITLE[tab])}</h1>${add ? `<button class="btn hot" data-do="${add[0]}">${icon(add[1])}${tr(add[2])}</button>` : ''}</div>${head(tab)}</div></div></header>`;
  const n = between(today(), t.start), ph = phase(t), spot = findPlace(t.place), h = clockIn(spot.tz, Math.floor(now() / 6e4) * 6e4), len = between(t.start, t.end) + 1;
  const big = n > 0 ? [n, tr(n === 1 ? 'day to go' : 'days to go')] : ph === 'during' ? [1 - n, tr('of {0}', len), tr('Day {0}', '').trim()] : null;
  const fresh = news(), pics = data.posts.filter(p => p.type === 'photo'), stay = data.bookings.find(b => b.kind === 'stay'), left = data.items.filter(x => !x.done).length;
  const sub = { bookings: data.bookings.length ? stay ? stay.title : many(data.bookings.length, '{0} booking', '{0} bookings') : tr('Add where we stay'), search: tr('Stays, flights, fun'), lists: !data.items.length || ph === 'after' ? tr('Who brings what') : left ? tr('{0} left to pack', left) : tr('All packed'), share: pics.length ? tr(pics.length === 1 ? '{0} photo' : '{0} photos', pics.length) : tr('Post the first one') };
  const people = kin(t), n1 = Math.min(8, people.length), crowd = people.slice(0, n1), unseen = unread(), days = Array.from({ length: Math.min(14, len) }, (_, i) => new Date(Date.parse(t.start) + i * 864e5).toISOString().slice(0, 10)), d0 = today(), total = data.costs.filter(x => x.kind === 'cost').reduce((a, x) => a + inMain(x), 0);
  const pin = k => `left:${SPOTS[k][0]}%;top:${SPOTS[k][1]}%`, dot = k => fresh.some(x => x.tab === k) ? `<i class="dot"></i><span class="sr">, ${tr('new')}</span>` : '';
  const spotOf = ([k, name]) => `<button class="place plank" style="${pin(k)}" data-do="tab" data-v="${k}"><b>${tr(name)}</b><small>${esc(sub[k])}</small>${dot(k)}</button>`;
  const talker = unseen.length ? Math.max(0, crowd.findIndex(x => x.id === unseen.at(-1).pid)) : 0, end = crowdAt(n1, n1);
  return `<header class="cover tall"${paint(c)}><div class="wrap">${bar}<h1>${esc(t.name)}</h1><p>${esc(t.place)}, ${span(t)}</p><div class="row togo"><b class="chip">${big ? `${big[2] ? big[2] + ' ' : ''}${big[0]} ${big[1]}` : tr('We did it')}</b>${cheer(ph === 'after' ? 'पुन्हा जाऊया!' : ph === 'during' ? 'मजा करूया!' : 'चला!')}</div></div>
  <div class="paint">${village({ people: crowd, stay: !!stay, ways: data.bookings.some(b => ['flight', 'train', 'bus', 'car'].includes(b.kind)), all: data.items.length, done: data.items.length - left, thumbs: [...pics].sort((a, b) => b.at - a.at).slice(0, 3).map(p => goodImg(p.thumb)).filter(Boolean), ideas: data.plans.filter(p => !p.day).length, light: c })}
  ${crowd.map((p, i) => { const q = crowdAt(i, n1); return `<button class="place walker" style="left:${q.left}%;top:${q.top}%;width:${q.w}%;height:${q.h}%" data-do="whois" data-v="${esc(p.id)}" aria-label="${esc(p.name)}"></button>`; }).join('')}<button class="place more" style="left:${end.left}%;top:${end.top + 5}%" data-do="tab" data-v="people"><span class="sr">${many(ids().length, '{0} person', '{0} people')}. ${tr('Add or invite')}</span>${icon('plus')}</button>
  ${unseen.length ? `<button class="place bubble" style="left:${Math.min(70, Math.max(47, crowdAt(talker, n1).left))}%;top:${crowdAt(0, n1).top + 1}%" data-do="tab" data-v="chat">${icon('chat')}<b>${unseen.length}</b><span class="sr">${tr('new')}. ${tr('Chat')}</span></button>` : ''}
  ${[['bookings', 'Bookings'], ['search', 'Explore'], ['lists', 'Lists'], ['share', 'Photos']].map(spotOf).join('')}<button class="place score" style="${pin('spend')}" data-do="tab" data-v="spend"><small>${tr('Money')}</small><b>${cash(total)}</b></button></div>
  <div class="path">${ph === 'after' ? '' : `<div class="wrap">${nextUp()}</div>`}
  <h2 class="sr">${tr('Our days')}</h2>${days.map((d, i) => { const l = data.plans.filter(p => p.day === d).sort(byTime), on = d === d0 && ph === 'during'; return `<button class="stop${i % 2 ? ' far' : ''}${on ? ' on' : ''}" data-do="toDay" data-v="${d}">${way(c)}<span class="plank"><b>${tr('Day {0}', i + 1)}</b>${skyDay(d)}<span class="date">${nice(d, { weekday: 'long', day: 'numeric', month: 'short' })}</span>${l.length ? l.slice(0, 3).map(p => `<span class="to">${p.time ? `<time>${clock(p.time)}</time> ` : ''}${esc(p.title)}</span>`).join('') + (l.length > 3 ? `<span class="to">${tr('and {0} more', l.length - 3)}</span>` : '') : ph === 'after' ? '' : `<span class="to">${tr('Nothing yet. Tap to add.')}</span>`}</span>${plot(l, c.shade, on ? walkers(crowd) : '')}</button>`; }).join('')}
  <div class="wrap last">${data.plans.some(p => p.day) ? `<button class="btn full" data-do="keepsake">${icon('share')}${tr('See our village picture')}</button>` : ''}
  ${spot.tz && ph !== 'after' ? `<p class="now">${ph === 'during' ? tr('It\'s {0} there', clock(h.mins)) + sunset(spot, h.mins) : tr('It\'s {0} there now', clock(h.mins))}</p>` : ''}</div>${edge}</div></header>`;
}
const edge = '<svg class="edge" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path class="pour" d="M0 14Q50 0 100 10T200 9 300 11 400 8V25H0z"/></svg>'; // the village ends in the page's own colour
const byTime = (a, b) => (a.time || '99').localeCompare(b.time || '99') || a.at - b.at;

/* one thing at a time: what is waiting for this person, the most pressing first */
let nextAt = 0;
function waiting() {
  const t = T(), me = meId(), ph = phase(t), h = here(), d0 = today(), out = [], add = (art, words, sub, acts) => out.push({ art, words, sub, acts });
  const go = (tab, words, line) => `<button class="btn${line ? ' line' : ''}" data-do="tab" data-v="${tab}">${tr(words)}</button>`, mins = p => { const [x, y] = p.time.split(':').map(Number); return x * 60 + y; };
  if (ph === 'during') {
    const p = data.plans.filter(x => x.day === h.date && x.time && !x.done && mins(x) > h.mins).sort(byTime)[0];
    if (p) { const w = mins(p) - h.mins; add(motifOf(p), esc(p.title), `${clock(p.time)}, ${(w < 60 ? tr('In {0} min', w) : w % 60 ? tr('In {0} h {1} min', Math.floor(w / 60), w % 60) : tr('In {0} h', w / 60)).toLowerCase()}${p.place ? `. ${esc(p.place)}` : ''}`, `<button class="btn" data-do="planForm" data-v="${esc(p.id)}">${tr('See the plan')}</button><button class="btn line" data-do="photoForm">${icon('camera')}${tr('Add photos')}</button>`); }
  }
  if (ids().length < 2) add('dance', tr('Who\'s coming?'), tr('Add everyone, then send each person their own invite.'), go('people', 'Add people'));
  if (me && !data.looks[me]) add(portrait(lookOf(t, me)).replace('who1', 'stamp'), tr('Which one is you?'), tr('Pick your figure, and it walks the path with everyone.'), `<button class="btn" data-do="figureForm" data-v="${esc(me)}">${tr('Pick my figure')}</button>`);
  if (ph === 'before' && data.plans.length < 3 && /goa|गोवा/i.test(t.place)) add('beach', tr('Start with a ready-made Goa plan'), tr('Beach, temple, spice farm and quiet time. Keep only what you like.'), `<button class="btn" data-do="goaForm">${tr('See the plan')}</button>`);
  else if (!data.plans.length) add('beach', tr('First, one idea'), tr('A beach, a dinner, a silly game. Add it, and everyone can say if they\'re in.'), `<button class="btn" data-do="planForm">${tr('Add an idea')}</button>`);
  for (const p of data.plans.filter(p => me && !p.done && (!p.day || p.day >= d0) && !(p.votes || []).includes(me) && !(p.nos || []).includes(me)).sort((a, b) => (a.day || '9').localeCompare(b.day || '9') || (b.votes || []).length - (a.votes || []).length).slice(0, 3))
    add(motifOf(p), tr('Are you in for {0}?', esc(p.title)), `${p.day ? nice(p.day, { weekday: 'long', day: 'numeric', month: 'short' }) + (p.time ? ', ' + clock(p.time) : '') : tr('An idea, no day yet')}${(p.votes || []).length ? `. ${esc(names((p.votes || []).filter(v => T().people[v])))}` : ''}`, `<button class="btn" data-do="vote" data-v="${esc(p.id)}">${tr('I\'m in')}</button><button class="btn line" data-do="pass" data-v="${esc(p.id)}">${tr('Not for me')}</button>`);
  if (ph === 'before' && !data.bookings.some(b => b.kind === 'stay')) add('stay', tr('Where are we staying?'), tr('Add the booking, or look for a place.'), `<button class="btn" data-do="bookingForm">${tr('Add a booking')}</button><button class="btn line" data-do="kind" data-v="stay">${tr('Find a stay')}</button>`);
  const x = data.items.filter(i => free(i) && !i.done).sort(byList)[0], open = data.items.filter(i => free(i) && !i.done).length;
  if (x) add('market', tr(x.list === 'do' ? 'Who does this: {0}?' : 'Who brings {0}?', esc(ours(x.title))), open > 1 ? tr('{0} things have nobody yet', open) : tr('Nobody has said yes yet.'), `<button class="btn" data-do="take" data-v="${esc(x.id)}">${tr(x.list === 'do' ? 'I\'ll do it' : 'I\'ll bring it')}</button>${go('lists', 'See the lists', 1)}`);
  const owe = settle(balances(data.costs)).filter(d => d.from === me)[0];
  if (owe) add('market', tr('You owe {0} {1}', esc(nameOf(owe.to)), cash(owe.n)), tr('Tap Paid back once the money has changed hands.'), go('spend', 'See our money'));
  if (!out.length) add('dance', tr('All set'), tr(ph === 'during' ? 'Nothing is waiting for you. Enjoy the day.' : 'Nothing is waiting for you. Enjoy the wait.'), go('plan', 'See our plans', 1));
  return out;
}
const ROWS = [['Skin', SKIN.map(() => '')], ['Hair', HAIR.map(k => HAIRS[k])], ['Clothes', WEAR.map(k => WEARS[k])], ['Colour', COLOR.map(() => '')], ['Something more', EXTRA.map(k => EXTRAS[k])]];
const choice = (n, k, j, child) => k === 0 || k === 3 ? `<i class="swatch" style="background:${(k ? COLOR : SKIN)[j]}"></i>` : portrait(n.map((v, x) => x === k ? j : v), { child });
function refigure(f) { // every choice shows what this person would look like with it
  const n = ROWS.map((_, k) => +f.querySelector(`[name=f${k}]:checked`).value), child = !!T().people[f.dataset.id]?.child; $('fig').innerHTML = portrait(n, { child, wave: true });
  for (const k of [1, 2, 4]) ROWS[k][1].forEach((_, j) => { $(`f${k}-${j}`).innerHTML = choice(n, k, j, child); });
}
function nextUp() {
  const l = waiting(), i = nextAt % l.length, x = l[i];
  return `<section class="upnext" id="next"><div class="row">${x.art[0] === '<' ? x.art : badge(x.art)}<div class="grow"><p class="small soft">${tr('Next for you')}${l.length > 1 ? `, ${tr('{0} of {1}', i + 1, l.length)}` : ''}</p><h2>${x.words}</h2><p>${x.sub}</p></div></div><div class="row wrapr">${x.acts}${l.length > 1 ? `<button class="quiet" data-do="later">${tr('Later')}</button>` : ''}</div></section>`;
}
function sunset(spot, mins) {
  const s = sun(spot), left = s.set - mins; // to the minute would promise too much, so round to five
  return left > 0 && left < 600 ? '. ' + tr('Sunset around {0}', clock(Math.round(s.set / 5) * 5)) : '';
}

/* ---------- opening page ---------- */
// What others added since this person last looked.
function news() {
  if (!data?.trip || (!since && !talk?.list?.length)) return [];
  const me = meId(), late = c => !since ? [] : data[c].filter(x => x.at > since && x.by !== user.uid), all = late('posts');
  const pics = all.filter(p => p.type === 'photo'), words = all.filter(p => p.type !== 'photo'), plans = late('plans'), costs = late('costs'), items = late('items'), books = late('bookings'), fresh = unread();
  const from = [...new Set(pics.map(p => p.pid))].slice(0, 2).map(nameOf), some = (l, one, more) => l.length === 1 ? tr(one, ours(l[0].title)) : tr(more, l.length);
  return [
    fresh.length && { tab: 'chat', words: fresh.length === 1 ? tr('{0} wrote: {1}', nameOf(fresh[0].pid), fresh[0].text) : tr('{0} new chat messages, the last from {1}', fresh.length, nameOf(fresh.at(-1).pid)), face: fresh.at(-1).pid },
    pics.length && { tab: 'share', words: pics.length === 1 ? tr('{0} added a photo', from[0]) : from.length > 1 ? tr('{0} new photos from {1} and {2}', pics.length, ...from) : tr('{0} new photos from {1}', pics.length, from[0]), pic: pics.at(-1).thumb },
    words.length && { tab: 'share', words: tr('{0} said: {1}', nameOf(words.at(-1).pid), words.at(-1).text), face: words.at(-1).pid },
    books.length && { tab: 'bookings', words: some(books, 'New booking: {0}', '{0} new bookings'), icon: 'ticket' },
    plans.length && { tab: 'plan', words: some(plans, 'New plan: {0}', '{0} new plans and ideas'), icon: 'plan' },
    items.length && { tab: 'lists', words: some(items, 'New on the list: {0}', '{0} new things on the lists'), icon: 'list' },
    costs.length && { tab: 'spend', words: some(costs, 'New cost: {0}', '{0} new costs'), icon: 'spend' },
  ].filter(Boolean).filter(x => x.face !== me || !me);
}
const newsList = n => n.length ? `<section><h2>${tr('Since you last looked')}</h2><ul class="list news">${n.map(x => `<li><button data-do="tab" data-v="${x.tab}">${x.pic && goodImg(x.pic) ? `<img src="${esc(goodImg(x.pic))}" alt="">` : x.face ? face(x.face, true) : `<span class="round">${icon(x.icon || 'share')}</span>`}<span class="grow clip">${esc(x.words)}</span>${icon('go')}</button></li>`).join('')}</ul></section>` : '';

function board(words = true) {
  const f = found(data.posts), n = MISSIONS.filter(m => f[m.id].length).length;
  return `<section class="hunt"><div class="head"><div><h2>${tr('Photo hunt')}</h2>${words ? `<p class="soft">${n === 9 ? tr('All nine found. What a team.') : n ? tr('{0} of 9 found. Tap a square to add yours.', n) : tr('Nine photos to find together. Tap a square to post one.')}</p>` : ''}</div><b class="tally">${n}/9</b></div>
  <div class="board">${MISSIONS.map(m => { const p = f[m.id][0], pic = p && goodImg(p.thumb); return `<button class="${pic ? 'got' : ''}" data-do="mission" data-v="${m.id}">${pic ? `<img src="${esc(pic)}" alt="">` : `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${m.art}</svg>`}<span>${esc(tr(m.name))}</span></button>`; }).join('')}</div></section>`;
}

function storyCard() {
  const pics = [...data.posts].filter(p => goodImg(p.thumb)).sort((a, b) => (b.hearts || []).length - (a.hearts || []).length || b.at - a.at).slice(0, 3), done = phase(T()) === 'after';
  if (pics.length < 2) return '';
  return `<section><button class="film" data-do="play"><span class="three">${pics.map(p => `<img src="${esc(goodImg(p.thumb))}" alt="">`).join('')}</span><span class="shade"></span><span class="label"><span class="round play">${icon('play')}</span><span><b>${tr(done ? 'Watch our trip' : 'Our story so far')}</b><br>${tr('{0} photos, one tap', data.posts.filter(p => p.type === 'photo').length)}</span></span></button></section>`;
}

const names = l => l.length > 2 ? tr('{0} and {1} others are in', called(l[0]), l.length - 1) : l.length === 2 ? tr('{0} and {1} are in', called(l[0]), called(l[1])) : l.length ? about(l[0], 'You are in', '{0} is in') : '';

function dayPlans() {
  const h = here(), mine = data.plans.filter(p => p.day === h.date).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')), mins = p => { const [x, y] = p.time.split(':').map(Number); return x * 60 + y; };
  const next = mine.find(p => p.time && !p.done && mins(p) > h.mins), idea = data.plans.filter(p => !p.day && !p.done).sort((a, b) => (b.votes || []).length - (a.votes || []).length)[0];
  const wait = next && mins(next) - h.mins, soon = wait && (wait < 60 ? tr('In {0} min', wait) : wait % 60 ? tr('In {0} h {1} min', Math.floor(wait / 60), wait % 60) : tr('In {0} h', wait / 60));
  return `<section><div class="head"><h2>${tr('{0}\'s plan', nice(h.date, { weekday: 'long' }))}</h2><button class="btn" data-do="planForm">${icon('plus')}${tr('Add')}</button></div>${skyDay(h.date, true)}
  ${mine.length ? `<ul class="line">${mine.map(p => { const past = p.done || (p.time && mins(p) <= h.mins); return `<li class="${past ? 'past' : p === next ? 'next' : ''}"><button data-do="planForm" data-v="${esc(p.id)}"><time>${p.time ? clock(p.time) : tr('Any time')}</time><span class="grow"><b>${esc(p.title)}</b>${p.place ? `<br>${esc(p.place)}` : ''}${p === next ? `<br><span class="chip">${soon}</span>` : ''}</span><span class="faces">${(p.votes || []).filter(v => T().people[v]).slice(0, 4).map(v => face(v)).join('')}</span></button></li>`; }).join('')}</ul>` : `<p class="soft">${tr('Nothing planned today. A slow day counts too.')}</p>`}
  ${idea ? `<div class="empty idea"><p class="soft">${tr('Most wanted idea')}</p><h3>${esc(idea.title)}</h3><button class="btn" data-do="doToday" data-v="${esc(idea.id)}">${tr('Do it today')}</button></div>` : ''}</section>`;
}

function purse() {
  const me = meId(), due = settle(balances(data.costs)).filter(d => d.from === me || d.to === me), net = due.reduce((s, d) => s + (d.to === me ? d.n : -d.n), 0);
  if (!data.costs.length) return '';
  const words = !due.length ? tr('You\'re all square') : net > 0 ? (due.length === 1 ? tr('{0} owes you {1}', nameOf(due[0].from), cash(net)) : tr('Others owe you {0}', cash(net))) : due.length === 1 ? tr('You owe {0} {1}', nameOf(due[0].to), cash(-net)) : tr('You owe {0}', cash(-net));
  const all = ledger(data.costs), top = Object.keys(all).filter(i => all[i].paid).sort((a, b) => all[b].paid - all[a].paid);
  return `<section><h2>${tr('Who spent what')}</h2><button class="purse" data-do="tab" data-v="spend"><span class="grow"><b>${esc(words)}</b><br>${tr(phase(T()) === 'after' ? '{0} spent together' : '{0} spent together so far', cash(spent(data.costs)))}<span class="paid">${top.slice(0, 5).map(i => `<span class="row">${face(i)}<span class="grow">${esc(about(i, 'You paid', '{0} paid'))}</span><b>${cash(all[i].paid)}</b></span>`).join('')}</span></span>${icon('go')}</button></section>`;
}
const homeTip = () => store.mode === 'cloud' && !keep.get('tip-home') && !globalThis.matchMedia?.('(display-mode: standalone)').matches && /iPhone|iPad|Android/.test(navigator.userAgent)
  ? `<section class="empty"><h3>${tr('Keep it on your Home Screen')}</h3><p>${/Android/.test(navigator.userAgent) ? tr('Open the browser\'s menu and tap {0}.', '<b>Add to Home screen</b>') : tr('Tap Share in Safari, then {0}. You sign in there once more, and then it opens like any app.', '<b>Add to Home Screen</b>')}</p><button class="btn line" data-do="tipDone">${tr('Got it')}</button></section>` : '';

function opening() { // under the wall: what is new, and during the trip the day itself
  const ph = phase(T()), snap = `<section><button class="btn hot full big" data-do="photoForm">${icon('camera')}${tr('Add photos')}</button></section>`;
  if (ph === 'after') return storyCard() + recap() + newsList(news()) + purse() + snap;
  if (ph === 'during') return dayPlans() + nextBooking() + newsList(news()) + storyCard() + homeTip();
  return (between(today(), T().start) <= 3 ? nextBooking() : '') + newsList(news()) + storyCard() + homeTip() || `<p class="soft">${tr('What the others add shows up here.')}</p>`;
}
function recap() {
  const s = storySums(data.posts, data.plans, '9999'), days = between(T().start, T().end) + 1, bits = [[days, tr(days === 1 ? 'day' : 'days')], [s.photos, tr(s.photos === 1 ? 'photo' : 'photos')], [s.plans, tr(s.plans === 1 ? 'plan done' : 'plans done')], [s.hearts, tr(s.hearts === 1 ? 'heart' : 'hearts')]];
  return `<section class="recap">${bits.map(([n, w]) => `<div><b>${n}</b>${w}</div>`).join('')}</section>`;
}

/* ---------- the story ---------- */
let film = null;
const dayOf = at => clockIn(findPlace(T().place).tz, at).date;
async function play() {
  const wait = store.allPosts(tid).catch(() => data?.posts || []), posts = await Promise.race([wait, new Promise(r => setTimeout(() => r(data?.posts || []), 4000))]);
  if (!tid || story.open) return;
  film = { pages: storyPages(posts, dayOf), at: 0, on: !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches, big: {}, sums: storySums(posts, data.plans, today()) };
  story.showModal(); showPage();
}
const dayWords = d => { const n = between(T().start, d) + 1; return n >= 1 && d <= T().end ? `${tr('Day {0}', n)}, ${nice(d, { weekday: 'long' })}` : nice(d, { weekday: 'long', day: 'numeric', month: 'short' }); };
function showPage() {
  clearTimeout(film.timer);
  const p = film.pages[film.at], t = T(), s = film.sums;
  let body;
  if (p.kind === 'start') { body = `<div class="mid"><h1>${esc(t.name)}</h1><p>${esc(t.place)}, ${span(t)}</p></div>`; }
  else if (p.kind === 'end') {
    body = `<div class="mid"><h1>${tr(phase(t) === 'after' ? 'That was us' : 'More to come')}</h1><div class="recap">${[[s.photos, tr(s.photos === 1 ? 'photo' : 'photos')], [s.hearts, tr(s.hearts === 1 ? 'heart' : 'hearts')], [`${s.missions}/9`, tr('found')]].map(([n, w]) => `<div><b>${n}</b>${w}</div>`).join('')}</div>${s.loved && (s.loved.hearts || []).length ? `<p>${tr('Most loved: {0}', esc(s.loved.text || tr('a photo from {0}', s.loved.name)))}</p>` : ''}${s.snapper && T().people[s.snapper] ? `<p>${tr('Most photos: {0}', esc(called(s.snapper)))}</p>` : ''}<button class="btn" data-do="again">${tr('Play it again')}</button><button class="btn line" data-do="keepsake">${tr('See our village picture')}</button></div>`;
  } else {
    const o = p.post, who = T().people[o.pid] ? called(o.pid) : o.name, h = (o.hearts || []).length;
    const by = `<p class="by">${face(o.pid)}<b>${esc(who)}</b>${h ? `<span class="love">${icon('heart')}${h}</span>` : ''}</p>`;
    if (p.kind === 'photo') { const src = goodImg(film.big[o.id] || o.thumb); body = `<img class="back" src="${esc(goodImg(o.thumb))}" alt=""><img class="pic" src="${esc(src)}" alt="${esc(o.text || tr('Photo'))}"><div class="say">${by}${o.text ? `<p class="txt">${esc(o.text)}</p>` : ''}</div>`; }
    else { body = `<div class="mid quote"><p class="txt">${esc(o.text)}</p>${by}</div>`; }
  }
  const lit = light(t.place, sunAt(t, p.kind === 'start' ? -140 : p.kind === 'end' ? 60 : -20));
  story.innerHTML = `<div class="page"${paint(lit)}>${p.kind === 'photo' ? '' : `<div class="foot">${small(kin(t), lit)}</div>`}${body}<div class="bars" aria-hidden="true">${film.pages.map((_, i) => `<i class="${i < film.at ? 'full' : i === film.at ? 'now' + (film.on ? '' : ' held') : ''}"></i>`).join('')}</div>${p.newDay ? `<p class="dayname">${dayWords(p.day)}</p>` : ''}
  <button class="side left" data-do="turn" data-v="-1" aria-label="${tr('Back')}"></button><button class="side right" data-do="turn" data-v="1" aria-label="${tr('Next')}"></button><div class="tools"><button class="icon" data-do="hold" aria-label="${tr(film.on ? 'Pause' : 'Play')}">${icon(film.on ? 'pause' : 'play')}</button><button class="icon" data-do="shut" aria-label="${tr('Close')}">${icon('close')}</button></div></div>`;
  if (film.on && film.at < film.pages.length - 1) film.timer = setTimeout(() => turn(1), p.kind === 'thought' ? 5000 : 4500);
  for (const k of [film.at, film.at + 1]) { // fetch the sharp photo for this page and the next
    const o = film.pages[k]?.post; if (film.pages[k]?.kind !== 'photo' || film.big[o.id] !== undefined) continue;
    film.big[o.id] = ''; const f = film;
    store.photo(tid, o).then(u => { f.big[o.id] = u; const im = story.querySelector('img.pic'); if (film === f && f.at === k && im && goodImg(u)) im.src = u; }).catch(() => {});
  }
}
const sunAt = (t, off) => { const spot = findPlace(t.place), base = Date.parse(t.start + 'T00:00Z'), s = sun(spot, base + 432e5), z = clockIn(spot.tz, base); return base + (s.set + off - (z.date < t.start ? z.mins - 1440 : z.mins)) * 6e4; };
function turn(n) { if (!film) return; const to = film.at + n; if (to >= film.pages.length) return shut(); film.at = Math.max(0, to); showPage(); }
function shut() { if (film) clearTimeout(film.timer); film = null; if (story.open) story.close(); story.innerHTML = ''; }

/* the whole trip as one picture of the village, to look at, save or send */
function keepsake() {
  if (story.open) shut(); const t = T(), len = Math.min(14, between(t.start, t.end) + 1), c = view(t);
  const svg = postcard({ title: t.name, when: `${t.place}, ${span(t)}`, people: kin(t), light: c, days: Array.from({ length: len }, (_, i) => { const d = new Date(Date.parse(t.start) + i * 864e5).toISOString().slice(0, 10); return { label: `${tr('Day {0}', i + 1)}, ${nice(d, { weekday: 'long' })}`, plans: data.plans.filter(p => p.day === d).sort(byTime) }; }) });
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  viewer.className = 'keep'; viewer.innerHTML = `<div class="row"><p class="grow"><b>${tr('Our village')}</b></p><button class="icon" data-do="close" aria-label="${tr('Close')}">${icon('close')}</button></div><div class="paper"><img id="keep" src="${esc(src)}" alt="${tr('A picture of our days and everyone on the trip')}"></div><div class="row"><p class="small grow">${tr('It grows with every plan you add. Press and hold the picture to save it.')}</p><button class="btn hot" id="share-keep" hidden>${tr('Share or save')}</button></div>`; viewer.showModal();
  const im = new Image(); im.onload = () => { try { // a real picture file, so it can go to the family chat or into a video
    const w = im.naturalWidth || 1170, h = im.naturalHeight || 1500, cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h);
    cv.toBlob(b => { if (!b || !viewer.open || !$('keep')) return; $('keep').src = URL.createObjectURL(b); const files = globalThis.File ? [new File([b], 'our-village.png', { type: 'image/png' })] : []; if (navigator.canShare?.({ files })) { $('share-keep').hidden = false; $('share-keep').onclick = () => navigator.share({ files }).catch(() => {}); } }, 'image/png');
  } catch (e) { console.error(e); } }; im.src = src;
}

function confetti() {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#ffb52e', '#d8401f', '#22b3c9', '#0c6b4f', '#fff'][i % 5]};animation-delay:${(i * 53) % 700}ms;animation-duration:${1900 + (i * 97) % 1300}ms"></i>`).join('');
  document.body.append(box); setTimeout(() => box.remove(), 4200);
}

function home() {
  const cards = trips?.length ? [...trips].sort((a, b) => (phase(a) === 'after') - (phase(b) === 'after') || a.start.localeCompare(b.start)).map(t => { const k = view(t); return `<button class="trip" data-do="open" data-v="${esc(t.id)}"${paint(k)}>${small(kin(t), k)}<span class="meta"><b>${esc(t.name)}</b>${esc(t.place)}, ${span(t)}<br>${many(Object.keys(t.people).length, '{0} person', '{0} people')}<span class="chip">${togo(t)}</span></span></button>`; }).join('') : '', c = plain(trips?.[0]?.place);
  return `${strip()}<header class="cover"${paint(c)}>${ground(c)}<div class="wrap"><div class="row"><span class="grow"></span>${langBtn()}${trips?.length ? `<button class="icon" data-do="find" aria-label="${tr('Find in our trips')}">${icon('search')}</button>` : ''}${store.mode === 'cloud' ? `<button class="btn glass" data-do="signOut">${tr('Sign out')}</button>` : ''}</div><h1>${tr('Our holidays')}</h1><p>${store.mode === 'cloud' ? esc(user.email) : tr('Plan it, split it, remember it')}</p></div></header>
  <main><div class="wrap">${trips === null ? `<p class="soft">${tr('Looking for your trips')}</p>` : trips.length ? cards : `<div class="empty"><h2>${tr('No trips yet')}</h2><p>${tr('Make the first one. If someone added you to a trip, check that they used the email you signed in with.')}</p></div>`}
  <p style="margin-top:18px"><button class="btn hot full" data-do="tripForm" data-v="new">${icon('plus')}${tr('New trip')}</button></p>
  ${bin.length ? `<details class="bin"><summary>${tr('Deleted trips')}, ${bin.length}</summary><ul class="list news">${bin.map(t => `<li><button data-do="open" data-v="${esc(t.id)}"><span class="round">${icon('bin')}</span><span class="grow"><b class="clip">${esc(t.name)}</b><span class="soft small">${goneWords(t)}</span></span>${icon('go')}</button></li>`).join('')}</ul></details>` : ''}</div></main>`;
}

/* ---------- a deleted trip: put away, with everything in it ---------- */
const away = t => !!(t.gone || t.closing), KEEP_DAYS = 30;
const goneWords = t => t.closing ? tr('Deleted for good. Only its log is left.') : tr('{0} deleted it, {1}', esc(t.gone.name), nice(clockIn('', t.gone.at).date));
function goneTrip() {
  const t = T(), c = view(t), from = t.gone ? t.gone.at + KEEP_DAYS * 864e5 : 0, mine = t.gone?.by === user.uid;
  return `${strip()}<header class="cover"${paint(c)}>${ground(c)}<div class="wrap"><div class="row"><button class="icon" data-do="home" aria-label="${tr('All trips')}">${icon('back')}</button><span class="grow"></span>${langBtn()}</div><h1>${esc(t.name)}</h1><p>${esc(t.place)}, ${span(t)}</p></div></header>
  <main><div class="wrap"><section class="empty">${t.closing ? `<h2>${tr('This trip was deleted for good')}</h2><p>${tr('Everything in it is gone. Only its log is left.')}</p>` : `<h2>${tr('This trip is deleted')}</h2><p>${mine ? tr('You deleted it on {0}. Everything in it is kept.', nice(clockIn('', t.gone.at).date)) : tr('{0} deleted it on {1}. Everything in it is kept.', esc(t.gone.name), nice(clockIn('', t.gone.at).date))} ${tr('Anyone who was on it can bring it back.')}</p><button class="btn hot full big" data-do="bringBack">${tr('Bring it back')}</button>
  ${now() > from ? `<button class="btn bad full" style="margin-top:10px" data-do="binForGood">${tr('Delete it for good')}</button>` : `<p class="soft small" style="margin:12px 0 0">${tr('From {0} it can be deleted for good, to free its space.', nice(clockIn('', from).date))}</p>`}`}</section><section>${log()}</section></div></main>`;
}

/* ---------- the group's chat ---------- */
let talk = null, stopTalk = null, talkSeen = 0; // { list: oldest first, whole, n }
function openTalk(n = 40) {
  stopTalk?.(); const id = tid; talk = { list: talk?.list || [], whole: false, n };
  stopTalk = store.watchChat(id, n, (list, whole) => {
    if (!talk || tid !== id) return; Object.assign(talk, { list: [...list].reverse(), whole, ready: true });
    if (tab === 'chat' && $('talk')) drawTalk(); else if (data) fresh();
    if (talk.then?.()) talk.then = null;
  }, e => { if (tid === id) console.error(e); });
}
function closeTalk() { stopTalk?.(); stopTalk = talk = null; }
const unread = () => tab === 'chat' ? [] : (talk?.list || []).filter(m => m.by !== user.uid && m.at > talkSeen);
const linked = s => String(s).split(/(https?:\/\/[^\s<>"']+)/).map((x, i) => i % 2 && goodUrl(x) ? `<a href="${esc(goodUrl(x))}" target="_blank" rel="noopener noreferrer">${esc(x)}</a>` : esc(x)).join('');
// The box to write in stays put while messages come in, so nobody loses what they are typing.
const chat = () => `<div class="talk" id="talk"></div><form class="say chatbar" data-form="chat"><label class="grow"><span class="sr">${tr('Write a message')}</span><textarea id="chat-text" name="text" maxlength="2000" rows="1" enterkeyhint="send" placeholder="${tr('Write a message')}"></textarea></label><button class="btn">${tr('Send')}</button></form>`;
function talkRows() {
  const l = talk?.list || []; let html = '', day0 = '', last = null;
  if (!talk?.ready) return `<p class="soft">${tr('Opening the chat')}</p>`;
  if (!l.length) return `<div class="empty"><h3>${tr('Say hello')}</h3><p>${tr('Only the people on this trip can read this chat. Your phone doesn\'t ring for new messages. A red dot on Chat shows them when you open the app.')}</p></div>`;
  if (!talk.whole) html += `<button class="btn line full" data-do="olderTalk">${tr('Show older ones')}</button>`;
  for (const m of l) {
    const d = clockIn('', m.at), mine = m.by === user.uid, on = T().people[m.pid], more = last && last.by === m.by && last.pid === m.pid && m.at - last.at < 3e5 && d.date === day0;
    if (d.date !== day0) { day0 = d.date; html += `<p class="talkday">${d.date === clockIn('').date ? tr('Today|day') : nice(d.date, { weekday: 'long', day: 'numeric', month: 'short' })}</p>`; }
    html += `<div class="said${mine ? ' mine' : ''}${more ? ' more' : ''}" id="m-${esc(m.id)}">${mine ? '' : more ? '<span class="face"></span>' : face(m.pid, false, m.name)}<div class="bub">${mine || more ? '' : `<b>${esc(on?.name || m.name)}</b>`}<p>${linked(m.text)}</p><time>${m.wait && navigator.onLine === false ? tr('Waiting for a signal') : clock(d.mins)}</time></div>${m.wait ? '' : `<button class="icon" data-do="talkMenu" data-v="${esc(m.id)}" aria-label="${tr('More about this message')}">${icon('more')}</button>`}</div>`;
    last = m;
  }
  return html;
}
const page0 = () => document.scrollingElement || document.documentElement, toEnd = () => window.scrollTo(0, page0().scrollHeight);
function drawTalk() {
  const el = $('talk'), p = page0(), low = p.scrollHeight - window.scrollY - window.innerHeight < 160, high = p.scrollHeight, first = !el.was, grew = talk?.list[0]?.id !== el.top && el.top;
  put('talk', talkRows()); el.top = talk?.list[0]?.id;
  if (talk?.list.length && !document.hidden) { talkSeen = Math.max(talkSeen, talk.list.at(-1).at); keep.set('chat-' + tid, talkSeen); }
  if (first || low) toEnd(); else if (grew) window.scrollTo(0, window.scrollY + p.scrollHeight - high);
}
function showLine(id) { // from the search: older messages are fetched until this one is there
  const look = () => {
    const el = $('m-' + id); if (el) { el.scrollIntoView?.({ block: 'center' }); el.classList.add('hit'); return true; }
    if (!talk || talk.whole || talk.n > 300) return !!talk?.ready; return false;
  };
  if (look()) return; openTalk(400); if (!look()) talk.then = look;
}

/* ---------- plans, lists and bookings share one place ---------- */

/* weather: a forecast once the days are close enough, and until then what these dates are usually like */
let sky = null, skyKey = '', skyAsked = 0;
function askSky() {
  const t = T(), key = [t.place, t.start, t.end, store.mode === 'demo' && store.when()].join('|'), first = key !== skyKey;
  if (first) { sky = null; skyKey = key; }
  if (!first && Date.now() - skyAsked < 9e5) return sky;
  skyAsked = Date.now();
  weather(t, { live: store.mode === 'cloud' && !globalThis.HOLIDAY_TEST?.noSky, keep, now: now() }).then(o => {
    if (skyKey !== key) return; sky = o;
    if (store.mode === 'demo' && phase(t) === 'during' && t.id === 'sample') { sky.madeUp = true; sky.days = Object.fromEntries([[33, 22, 0, 0], [32, 21, 1, 0], [32, 22, 2, 10], [31, 22, 61, 60], [31, 21, 2, 10]].map(([hi, lo, code, rain], i) => [`2027-02-${18 + i}`, { hi, lo, code, rain }])); }
    if (tab === 'today' || tab === 'plan') fresh();
  }).catch(e => console.error(e));
  return sky;
}
const deg = n => `${Math.round(n)}°`, skyIcon = c => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${skyOf(c)[2]}</svg>`;
const usually = u => tr('Usually {0} by day and {1} at night these dates, {2}.', deg(u.hi), deg(u.lo), tr(u.wet < .05 ? 'almost no rain' : u.wet < .3 ? 'some rain' : 'often rain'));
const soonDate = () => nice(new Date(day(T().start) - (AHEAD - 1) * 864e5).toISOString().slice(0, 10), { day: 'numeric', month: 'short' });
function skyDay(d, long) { // beside a day's plans
  const s = askSky(), x = s?.days[d]; if (!s || (!x && !s.usual)) return '';
  if (long) return x ? `<p class="skyline">${skyIcon(x.code)}<span>${tr('{0}, {1} by day and {2} at night.', tr(skyOf(x.code)[1]), deg(x.hi), deg(x.lo))}${x.rain >= 20 ? ' ' + tr('Chance of rain {0}%.', x.rain) : ''}</span></p>${skyFrom(s)}` : `<p class="soft small">${usually(s.usual)}</p>`;
  return x ? `<span class="wx"><span class="sr">${tr(skyOf(x.code)[1])}</span>${skyIcon(x.code)}<b>${deg(x.hi)}</b><span>${deg(x.lo)}</span>${x.rain >= 20 ? `<i>${x.rain}%<span class="sr"> ${tr('rain')}</span></i>` : ''}</span>` : `<span class="wx">${tr('usually {0}', deg(s.usual.hi))}</span>`;
}
const skyFrom = s => `<p class="soft small">${s.madeUp ? tr('Made-up forecast, for this try-out.') : tr('Forecast from {0}, checked {1}.', '<a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a>', ago(s.at).toLowerCase())}</p>`;
const skyKnown = s => Object.keys(s.days).filter(d => d >= T().start && d <= T().end);
function skyNote() { // one line above the plans
  const s = askSky(); if (!s || phase(T()) === 'after') return '';
  if (skyKnown(s).length) return `<div class="skynote">${skyFrom(s)}</div>`;
  return s.usual ? `<p class="soft small skynote">${usually(s.usual)} ${tr('This is not a forecast. The forecast shows here from about {0}.', soonDate())}</p>` : '';
}
function skyTrip() { // on the opening page, before the trip
  const s = askSky(), known = s ? skyKnown(s) : []; if (!s || (!known.length && !s.usual)) return '';
  const usual = !known.length && s.usual;
  if (usual) return `<section class="poster sky${usual.wet < .3 ? '' : ' wet'}">${usual.wet < .3 ? ART.sun : ART.rain}<h2>${tr('Weather')}</h2><p class="temp" aria-hidden="true"><b>${deg(usual.hi)}</b>${deg(usual.lo)}</p><p>${usually(usual)}</p><p class="small">${tr('This is not a forecast. The forecast shows here from about {0}.', soonDate())}</p></section>`;
  return `<section><h2>${tr('Weather')}</h2>${known.length ? `<ul class="skies">${known.map(d => { const x = s.days[d]; return `<li>${nice(d, { weekday: 'short' })}<span class="sr">, ${tr(skyOf(x.code)[1])}</span>${skyIcon(x.code)}<b>${deg(x.hi)}</b>${deg(x.lo)}</li>`; }).join('')}</ul>${skyFrom(s)}` : ''}</section>`;
}

/* lists: who brings what, and what's still to do */
let listShow = 'all';
const free = x => !x.who || !T().people[x.who];
const byList = (a, b) => !!a.done - !!b.done || a.at - b.at;
function itemRow(x) {
  const job = x.list === 'do', who = free(x) ? '' : about(x.who, job ? 'You do it' : 'You bring it', job ? '{0} does it' : '{0} brings it');
  return `<li class="item${x.done ? ' done' : ''}"><button class="box" data-do="tick" data-v="${esc(x.id)}" role="checkbox" aria-checked="${!!x.done}" aria-label="${tr(job ? 'Done' : 'Packed')}: ${esc(ours(x.title))}">${x.done ? icon('check') : ''}</button><button class="open grow" data-do="itemForm" data-v="${esc(x.id)}"><h3>${esc(ours(x.title))}</h3>${who ? `<p class="soft small">${esc(who)}</p>` : ''}</button>${free(x) ? (x.done ? '' : `<button class="in" data-do="take" data-v="${esc(x.id)}">${tr(job ? 'I\'ll do it' : 'I\'ll bring it')}</button>`) : face(x.who)}</li>`;
}
function lists() {
  const me = meId(), all = data.items, fits = x => listShow === 'mine' ? x.who === me : listShow === 'free' ? free(x) && !x.done : true, open = all.filter(x => free(x) && !x.done).length;
  const show = Object.keys(LISTS).filter(k => k !== 'baby' || kids().length || all.some(x => x.list === 'baby'));
  return `  ${all.length ? `<div class="picks">${[['all', tr('Everything')], ['mine', tr('Mine')], ['free', tr('Nobody yet') + (open ? `, ${open}` : '')]].map(([k, n]) => `<button data-do="show" data-v="${k}" aria-pressed="${k === listShow}">${n}</button>`).join('')}</div>` : `<div class="poster kit">${ART.bag}<span>${tr('One shared list, so nothing comes twice and nothing stays at home.')}</span></div>`}
  ${show.map(k => { const mine = all.filter(x => x.list === k), l = mine.filter(fits).sort(byList), n = mine.filter(x => x.done).length; if (listShow !== 'all' && !l.length) return '';
    return `<section><div class="head"><h2>${tr(LISTS[k])}</h2>${mine.length ? `<span class="soft">${tr('{0} of {1} done', n, mine.length)}</span>` : ''}</div>${mine.length ? `<p class="beads" aria-hidden="true">${mine.map((_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</p>` : ''}${l.length ? `<ul class="list">${l.map(itemRow).join('')}</ul>` : ''}${listShow === 'all' ? `<form class="quick" data-form="item" data-id="${k}"><label class="grow"><span class="sr">${tr('Add to {0}', tr(LISTS[k]))}</span><input id="q-${k}" name="title" maxlength="120" autocomplete="off" placeholder="${tr('Add something')}"></label><button class="btn">${tr('Add')}</button></form><button class="quiet" data-do="readyForm" data-v="${k}">${tr('Pick from a ready-made list')}</button>` : ''}</section>`; }).join('')}
  ${listShow !== 'all' && !all.some(fits) ? `<p class="soft">${tr(listShow === 'mine' ? 'Nothing here is yours yet. Tap "I\'ll bring it" on something.' : 'Everything has someone. Well done.')}</p>` : ''}`;
}
/* bookings: codes and tickets, kept on the phone */
const BOOK = { flight: 'Flight', train: 'Train', bus: 'Bus', stay: 'Stay', car: 'Car', ticket: 'Other ticket' };
// An Aadhaar number written the usual way, or a real card number: neither belongs here.
function private1(v) {
  if (/(^|\D)\d{4}[ -]\d{4}[ -]\d{4}(\D|$)/.test(v || '')) return true;
  return (String(v || '').match(/\d(?:[ -]?\d){14,18}/g) || []).some(m => { const d = m.replace(/\D/g, ''); return [...d].reverse().reduce((s, c, i) => s + (i % 2 ? (c * 2 > 9 ? c * 2 - 9 : c * 2) : +c), 0) % 10 === 0; });
}
const when = (d, t) => [d && nice(d), t && clock(t)].filter(Boolean).join(', ');
const byDay = (a, b) => (a.day || '9').localeCompare(b.day || '9') || (a.time || '99').localeCompare(b.time || '99') || a.at - b.at;
const over = b => !!b.day && (b.day2 || b.day) < today();
const fileName = (b, k) => { const same = Object.entries(b.files || {}).filter(([, f]) => f.name === 'Ticket'), n = same.findIndex(x => x[0] === k); return n < 0 ? b.files[k].name : tr('Ticket') + (same.length > 1 ? ` ${n + 1}` : ''); };
function bookingRow(b, small) {
  const files = Object.entries(b.files || {}), url = goodUrl(b.link), tel = (b.phone || '').replace(/[^\d+]/g, '');
  return `<li class="booking"><span class="round">${icon(BOOK[b.kind] ? b.kind : 'ticket')}</span><div><h3>${esc(b.title)}</h3>${b.day || b.time ? `<p>${when(b.day, b.time)}${b.day2 || b.time2 ? ` ${tr('to')} ${when(b.day2, b.time2)}` : ''}</p>` : ''}${b.place ? `<p class="soft">${esc(b.place)}</p>` : ''}${b.note && !small ? `<p class="soft">${esc(b.note)}</p>` : ''}
  ${b.code ? `<button class="code" data-do="copyCode" data-v="${esc(b.id)}" aria-label="${tr('Copy the code {0}', esc(b.code))}"><b>${esc(b.code)}</b>${icon('copy')}</button>` : ''}
  ${files.length ? `<div class="row wrapr">${files.map(([k]) => `<button class="btn" data-do="file" data-v="${esc(b.id)}|${esc(k)}">${icon('ticket')}<span class="clip">${esc(fileName(b, k))}</span></button>`).join('')}</div>` : ''}
  ${small ? '' : `<div class="row wrapr links">${b.place ? `<a class="in" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.place)}" target="_blank" rel="noopener noreferrer">${tr('Map')}</a>` : ''}${tel.length > 5 ? `<a class="in" href="tel:${esc(tel)}">${tr('Call')}</a>` : ''}${url ? `<a class="in" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${tr('Open link')}</a>` : ''}<button class="in" data-do="bookingForm" data-v="${esc(b.id)}">${tr('Edit')}</button></div>`}</div></li>`;
}
function savedWords() { // whether the tickets are really on this phone
  const all = data.bookings.flatMap(b => Object.keys(b.files || {})), left = all.filter(k => !store.kept(tid, k)).length;
  return !data.bookings.length ? '' : !left ? tr('Saved on this phone. Codes and tickets open without a signal.') : navigator.onLine === false ? many(left, '{0} ticket isn\'t on this phone yet. Open this page once with a signal.', '{0} tickets aren\'t on this phone yet. Open this page once with a signal.') : tr('Saving the tickets on this phone.');
}
function bookings() {
  const all = [...data.bookings].sort(byDay), next = all.filter(b => !over(b)), past = all.filter(over);
  return `  ${all.length ? `<p class="soft small">${savedWords()}</p>` : `<div class="empty"><h3>${tr('Tickets, rooms and codes')}</h3><p>${tr('Add a flight, train or room with its code and a photo or PDF of the ticket. Everyone on the trip can open it, also without a signal.')}</p></div>`}
  ${next.length ? `<ul class="list">${next.map(b => bookingRow(b)).join('')}</ul>` : ''}
  ${past.length ? `<section><h2 class="day">${tr('Already used')}</h2><ul class="list">${past.map(b => bookingRow(b)).join('')}</ul></section>` : ''}
  <p class="soft small" style="margin-top:18px">${tr('Everyone on this trip can open these. Never put a passport, Aadhaar or card number here.')}</p>`;
}
function nextBooking() {
  const b = [...data.bookings].filter(x => x.day && !over(x)).sort(byDay)[0]; if (!b) return '';
  return `<section><div class="head"><h2>${tr('Next booking')}</h2><button class="quiet" data-do="tab" data-v="bookings">${tr('All bookings')}</button></div><ul class="list">${bookingRow(b, true)}</ul></section>`;
}
async function openFile(v) {
  const [bid, fid] = v.split('|'), b = data.bookings.find(x => x.id === bid), f = b?.files?.[fid] && { ...b.files[fid], name: fileName(b, fid) }; if (!f) return;
  const top = `<div class="row"><p class="grow clip"><b>${esc(f.name)}</b></p><button class="icon" data-do="close" aria-label="${tr('Close')}">${icon('close')}</button></div>`;
  viewer.className = 'ticket'; viewer.innerHTML = `${top}<p class="wait">${tr('Opening')}</p>`; viewer.showModal();
  let url, blob; try { ({ url, blob } = await store.file(tid, bid, fid)); } catch (e) { if (viewer.open) viewer.innerHTML = `${top}<p class="wait">${esc(tr(e.message))}</p>`; return; }
  if (!viewer.open) return;
  const share = blob && globalThis.File && navigator.canShare?.({ files: [new File([blob], f.name, { type: f.type })] });
  viewer.innerHTML = `${top}${f.type === 'application/pdf' ? `<div class="wait">${icon('ticket')}<p><a class="btn big" href="${esc(url)}" target="_blank" rel="noopener">${tr('Open the PDF')}</a></p></div>` : `<div class="paper"><img src="${esc(goodImg(url))}" alt="${esc(f.name)}"></div>`}${share ? `<div class="row"><button class="btn line grow" id="share-file">${tr('Share or save')}</button></div>` : ''}`;
  if (share) $('share-file').onclick = () => navigator.share({ files: [new File([blob], f.name, { type: f.type })] }).catch(() => {});
}

function quiet(plans) {
  const small = kids().filter(k => (T().people[k].age ?? 9) <= 3), on = plans.filter(p => p.time && !p.done); if (!small.length || on.length < 2 || on.some(p => motifOf(p) === 'nap')) return '';
  const g = gap(on.map(p => { const [h, m] = p.time.split(':').map(Number); return h * 60 + m; })), who = esc(small.map(nameOf).join(', '));
  return `<p class="nap${g ? '' : ' none'}"><svg viewBox="-42 -62 84 68" aria-hidden="true">${thing('nap')}</svg><span>${g ? tr('A nap for {0}: {1} to {2} is free.', who, clock(g[0]), clock(g[1])) : tr('No quiet time for {0} in the middle of this day.', who)}</span></p>`;
}
function plan() {
  const byDay = {};
  for (const p of data.plans) (byDay[p.day || ''] ||= []).push(p);
  const days = Object.keys(byDay).filter(Boolean).sort(), ideas = byDay[''] || [];
  const row = p => { const votes = (p.votes || []).filter(v => T().people[v]), on = votes.includes(meId()), url = goodUrl(p.link);
    return `<li class="plan${p.done ? ' done' : ''}"><time>${p.time ? esc(clock(p.time)) : ''}</time><div class="body"><button class="open" data-do="planForm" data-v="${esc(p.id)}"><h3>${esc(p.title)}</h3>${p.place ? `<p>${esc(p.place)}</p>` : ''}${p.note ? `<p class="soft">${esc(p.note)}</p>` : ''}${p.price ? `<p class="soft">${tr('About {0}', cash(Math.round(p.price * 100)))}</p>` : ''}</button>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${tr('Open link')}</a>` : ''}<div class="faces" role="img" aria-label="${tr('Going: {0}', esc(votes.map(called).join(', ') || tr('nobody yet')))}">${votes.map(v => face(v)).join('')}</div></div><button class="in" data-do="vote" data-v="${esc(p.id)}" aria-pressed="${on}">${tr('I\'m in')}</button></li>`; };
  return `${days.length ? skyNote() : skyTrip()}
  ${data.plans.length ? '' : `<div class="empty"><h3>${tr('Nothing planned yet')}</h3><p>${tr('Add a beach, a dinner or a wild idea, and let everyone say if they\'re in.')}</p></div>`}
  ${days.map(d => `<section class="dayplan" id="d-${d}"><div class="skybox"><h2 class="day"><span class="grow">${nice(d, { weekday: 'long', day: 'numeric', month: 'short' })}</span>${skyDay(d)}</h2>${dayStrip(byDay[d].sort(byTime))}</div><ul class="list">${byDay[d].map(row).join('')}</ul>${quiet(byDay[d])}</section>`).join('')}
  ${/goa|गोवा/i.test(T().place) && phase(T()) === 'before' ? `<section><button class="purse" data-do="goaForm"><span class="round">${icon('plan')}</span><span class="grow"><b>${tr('Ready-made Goa plan')}</b><br>${tr('Pick what you like')}</span>${icon('go')}</button></section>` : ''}
  ${ideas.length ? `<section><h2 class="day">${tr('Ideas without a day')}</h2><ul class="list">${ideas.sort((a, b) => (b.votes || []).length - (a.votes || []).length || a.at - b.at).map(row).join('')}</ul></section>` : ''}
  <section><button class="purse" data-do="kind" data-v="fun"><span class="round">${icon('compass')}</span><span class="grow"><b>${tr('Find something to do')}</b></span>${icon('go')}</button></section>`;
}

const wide = i => `<b class="wide">${esc(nameOf(i))}</b>`;
const plates = s => [...s].map(c => /\d/.test(c) ? `<i>${c}</i>` : `<span>${c}</span>`).join(''); // numbers on plates, like an old cricket scoreboard
function spend() {
  const total = spent(data.costs), t = T(), all = ledger(data.costs), due = settle(balances(data.costs)), cats = {}, me = all[meId()] || { paid: 0, share: 0, net: 0 };
  for (const c of data.costs) if (c.kind !== 'payment') cats[c.cat] = (cats[c.cat] || 0) + inMain(c);
  const top = Math.max(1, ...Object.values(cats)), budget = Math.round((t.budget || 0) * 100);
  const rows = [...data.costs].sort((x, y) => y.day.localeCompare(x.day) || y.at - x.at), who = Object.keys(all).filter(i => all[i].paid || all[i].share || all[i].net).concat(adults().filter(i => !all[i])).sort((x, y) => (all[y]?.paid || 0) - (all[x]?.paid || 0));
  const mine = due.filter(d => d.from === meId() || d.to === meId()), others = due.filter(d => !mine.includes(d));
  const owe = d => `<li class="owe">${face(d.from)}<p>${d.from === meId() ? tr('You owe {0} {1}', wide(d.to), `<b>${cash(d.n)}</b>`) : d.to === meId() ? tr('{0} owes you {1}', wide(d.from), `<b>${cash(d.n)}</b>`) : tr('{0} owes {1} {2}', wide(d.from), esc(nameOf(d.to)), `<b>${cash(d.n)}</b>`)}</p><button class="in" data-do="payForm" data-v="${esc(d.from)}|${esc(d.to)}|${d.n}">${tr('Paid back')}</button></li>`;
  return `  <section class="sum"><p class="innings"><span class="grow">${esc(t.name)}</span><span>${cash(total)}${budget ? ` / ${cash(budget)}` : ''}</span></p><p>${tr(!data.costs.length ? 'Nothing spent yet' : me.net > 0 ? 'You get back' : me.net < 0 ? 'You owe' : 'You\'re all square')}</p><b class="n">${plates(cash(Math.abs(me.net)))}</b>${t.other && me.net ? `<p>${tr('About {0}', money(Math.round(Math.abs(me.net) / t.rate), t.other))}</p>` : ''}<div class="trio"><div><b>${cash(me.paid)}</b>${tr('you paid')}</div><div><b>${cash(me.share)}</b>${tr('your share')}</div><div><b>${cash(total)}</b>${tr('all of us')}</div></div>${budget ? `<div class="bar${total > budget ? ' over' : ''}"><i style="width:${Math.min(100, total / budget * 100)}%"></i></div><p>${total > budget ? tr('{0} over the {1} budget', cash(total - budget), cash(budget)) : tr('{0} left of our {1} budget', cash(budget - total), cash(budget))}</p>` : ''}</section>
  <section><h2>${tr('Who owes whom')}</h2>${due.length ? `<ul class="list">${mine.map(owe).join('')}${others.map(owe).join('')}</ul><p class="soft small">${tr('These few payments settle everything. Tap Paid back once the money has changed hands.')}</p>` : `<p class="soft">${tr(data.costs.length ? 'All square. Nobody owes anything.' : 'Add the first cost and the app works out the split.')}</p>`}</section>
  ${data.costs.length ? `<section><h2>${tr('Who spent how much')}</h2><div class="sheetboard"><p class="tr th"><span>${tr('Name')}</span><span>${tr('Paid')}</span><span>${tr('Share')}</span></p><ul class="spent">${who.map(i => { const x = all[i] || { paid: 0, share: 0, net: 0 }; return `<li><button class="tr" data-do="ledgerOf" data-v="${esc(i)}"><span class="who">${face(i)}<span><b>${esc(called(i))}</b><small class="${x.net > 0 ? 'plus' : x.net < 0 ? 'minus' : ''}">${x.net > 0 ? tr('gets back {0}', cash(x.net)) : x.net < 0 ? tr('owes {0}', cash(-x.net)) : tr('all square')}</small></span></span><b>${cash(x.paid)}</b><span>${cash(x.share)}</span></button></li>`; }).join('')}</ul></div></section>` : ''}
  ${Object.keys(cats).length > 1 ? `<section><h2 style="margin-bottom:10px">${tr('Where it went')}</h2><div class="cats">${Object.entries(cats).sort((x, y) => y[1] - x[1]).map(([k, n]) => `<div class="cat"><span>${esc(tr(CATS[k] || 'Other'))}</span><div><i style="width:${Math.max(3, n / top * 100)}%"></i></div><b>${cash(n)}</b></div>`).join('')}</div></section>` : ''}
  ${rows.length ? `<section><h2>${tr('Every cost')}</h2><ul class="list">${rows.map(c => c.kind === 'payment' ? `<li class="cost"><div><h3>${esc(backWords(c))}</h3><p class="soft small">${nice(c.day)}</p></div><div><b>${cash(inMain(c))}</b></div><button class="small soft" style="text-align:left;min-height:44px" data-do="undoPay" data-v="${esc(c.id)}">${tr('Undo')}</button></li>` : `<li><button class="open cost" style="display:grid" data-do="costForm" data-v="${esc(c.id)}"><div><h3>${esc(c.title)}</h3><p class="soft small">${nice(c.day)}. ${esc(about(c.paidBy, 'You paid', '{0} paid'))}, ${splitWords(c)}</p></div><div><b>${cash(inMain(c))}</b>${c.cur !== t.main ? `<p class="soft small" style="text-align:right">${money(Math.round(c.amount * 100), c.cur)}</p>` : ''}</div></button>${billsOf(c).length ? `<button class="in slip" data-do="seeBill" data-v="${esc(c.id)}" aria-label="${tr('Open the bill for {0}', esc(c.title))}">${icon('bill')}${tr('Bill')}</button>` : ''}</li>`).join('')}</ul></section>` : ''}
  <section><button class="btn line full" data-do="moneyLog">${icon('log')}${tr('Every change to our money')}</button></section>`;
}
/* photos of the bill, kept with the cost */
const billsOf = c => Object.keys(c?.bills || {}), MOST = 3;
let slip = { add: [], drop: [], of: null }; // what the open form is about to add and remove
function slips() { // the bill photos inside the cost form
  const had = billsOf(slip.of).filter(k => !slip.drop.includes(k)), n = had.length + slip.add.length;
  const tile = (inner, act, v, words) => `<div class="tile">${inner}<button type="button" class="icon" data-do="${act}" data-v="${esc(v)}" aria-label="${words}">${icon('close')}</button></div>`;
  return `${n ? `<div class="tiles">${had.map((k, i) => tile(`<button type="button" class="look" data-do="seeBill" data-v="${esc(slip.of.id)}|${esc(k)}">${icon('bill')}${tr('See bill')}${had.length > 1 ? ` ${i + 1}` : ''}</button>`, 'dropBill', k, tr('Remove this bill photo'))).join('')}${slip.add.map(x => tile(x.url ? `<img src="${esc(goodImg(x.url))}" alt="${tr('New bill photo')}">` : `<span class="look">${tr('One moment')}</span>`, 'unsnap', x.id, tr('Remove this bill photo'))).join('')}</div>` : ''}
  ${n < MOST ? `<div class="two"><label class="drop low">${icon('camera')}<span>${tr('Take a photo')}</span><input id="c-snap" type="file" accept="image/*" capture="environment"></label><label class="drop low">${icon('share')}<span>${tr('Choose a photo')}</span><input id="c-pick" type="file" accept="image/*" multiple></label></div>` : ''}
  <p class="soft small">${tr(slip.drop.length ? 'The bill photo you removed goes for everyone when you save.' : n >= MOST ? 'That\'s the most one cost can hold.' : n ? 'A long bill? Add a second photo, so the small print stays readable.' : 'Lay it flat, get close and keep the whole bill in the picture. Everyone on the trip can open it.')}</p>`;
}
const drawSlips = () => { if ($('slips')) $('slips').innerHTML = slips(); };
function snapped(files) {
  const mine = slip, room = MOST - mine.add.length - billsOf(mine.of).filter(k => !mine.drop.includes(k)).length;
  if (files.length > room) toast(tr('A cost can hold up to 3 bill photos.'));
  for (const file of files.slice(0, Math.max(0, room))) {
    const x = { id: newId() }; mine.add.push(x);
    x.ready = bill(file).then(b => { Object.assign(x, b, { url: URL.createObjectURL(new Blob([b.bytes], { type: b.type })) }); }, e => { console.error(e); mine.add = mine.add.filter(y => y !== x); toast(tr(e.message)); }).then(() => { if (slip === mine) drawSlips(); });
  }
  drawSlips();
}
let seeing = 0;
async function seeBill(v) {
  const [cid, only] = v.split('|'), c = data.costs.find(x => x.id === cid), keys = billsOf(c).filter(k => !only || k === only), turn = ++seeing; if (!keys.length) return;
  const top = `<div class="row"><p class="grow"><b class="clip">${esc(c.title)}</b><span class="small" style="display:block">${money(Math.round(c.amount * 100), c.cur)}, ${esc(about(c.paidBy, 'You paid', '{0} paid'))}</span></p><button class="icon" data-do="close" aria-label="${tr('Close')}">${icon('close')}</button></div>`;
  viewer.className = 'ticket'; viewer.innerHTML = `${top}<p class="wait">${tr('Opening')}</p>`; viewer.showModal();
  const got = await Promise.all(keys.map(k => store.bill(tid, cid, k).catch(e => ({ bad: e.message })))), good = got.filter(x => goodImg(x.url)); if (!viewer.open || turn !== seeing) return;
  const files = globalThis.File ? good.filter(x => x.blob).map((x, i) => new File([x.blob], `bill-${i + 1}.jpg`, { type: x.blob.type })) : [], can = files.length > 0 && navigator.canShare?.({ files });
  viewer.innerHTML = !good.length ? `${top}<p class="wait">${esc(tr(got[0].bad))}</p>` : `${top}<div class="paper bills">${got.map(x => x.bad ? `<p class="soft" style="padding:16px">${esc(tr(x.bad))}</p>` : `<button data-do="zoom" aria-label="${tr('Bigger or smaller')}"><img src="${esc(goodImg(x.url))}" alt="${tr('Bill for {0}', esc(c.title))}"></button>`).join('')}</div><div class="row"><p class="small grow">${tr('Tap the bill to make it bigger.')}</p>${can ? `<button class="btn line" id="share-file">${tr('Share or save')}</button>` : ''}</div>`;
  if (can) $('share-file').onclick = () => navigator.share({ files }).catch(() => {});
}
const backWords = c => c.paidBy === meId() ? tr('You paid {0} back', nameOf(c.to)) : c.to === meId() ? tr('{0} paid you back', nameOf(c.paidBy)) : tr('{0} paid {1} back', nameOf(c.paidBy), nameOf(c.to));
function splitWords(c) {
  const who = Object.keys(sharesOf(c)), all = adults();
  return who.length === all.length && all.every(a => who.includes(a)) ? tr(kids().length ? 'for all adults' : 'for everyone') : tr('for {0}', esc(who.map(i => i === meId() ? tr('you') : called(i)).join(', ')));
}

function share() {
  const posts = [...data.posts].sort((a, b) => b.at - a.at), what = id => tr(MISSIONS.find(m => m.id === id)?.name);
  return `  <form class="say" data-form="say"><label class="grow"><span class="sr">${tr('A thought for our trip story')}</span><textarea id="say-text" name="text" maxlength="2000" rows="1" placeholder="${tr('A thought for our trip story')}"></textarea></label><button class="btn">${tr('Post')}</button></form>
  ${posts.length ? `${storyCard()}${board()}<ul class="list posts">${posts.map(p => { const h = (p.hearts || []).filter(i => T().people[i]), on = h.includes(meId()), pic = goodImg(p.thumb); return `<li class="post">${face(p.pid, true)}<div><p><b>${esc(T().people[p.pid] ? called(p.pid) : p.name)}</b> <span class="soft small">${ago(p.at)}</span></p>${pic ? `<button class="pic" data-do="view" data-v="${esc(p.id)}" aria-label="${tr('Open photo')}"><img src="${esc(pic)}" alt="${esc(p.text || tr('Photo from {0}', p.name || tr('the trip')))}">${what(p.mission) ? `<span class="chip">${icon('check')}${esc(what(p.mission))}</span>` : ''}</button>` : ''}${p.text ? `<p class="txt">${esc(p.text)}</p>` : ''}<div class="acts"><button class="heart" data-do="heart" data-v="${esc(p.id)}" aria-pressed="${on}" aria-label="${tr('Heart, {0}', h.length)}">${icon('heart')}${h.length || ''}</button><button class="icon" data-do="binPost" data-v="${esc(p.id)}" aria-label="${tr('Delete')}">${icon('bin')}</button></div></div></li>`; }).join('')}</ul>${data.more ? `<button class="btn line full" data-do="older">${tr('Show older ones')}</button>` : ''}` : `<div class="empty"><h3>${tr('Nothing here yet')}</h3><p>${tr('Post the first photo or thought. Only people on this trip can see it.')}</p></div>${board()}`}`;
}

const LOOK = [['stay', 'stay', 'Places to stay', 'Hotels, homes and resorts'], ['flight', 'flight', 'Flights', 'Both ways, for all of you'], ['fun', 'fun', 'Things to do', 'Beaches, boats, food, little ones'], ['deals', 'tag', 'Cheap deals', 'The lowest prices first']];
function lookNow() {
  const t = T();
  return look ||= { kind: '', q: '', topic: '', more: 1, place: t.place, start: t.start, end: t.end, adults: adults().length || 1, ages: kids().map(k => t.people[k].age ?? 5).join(', '), rooms: Math.max(1, Math.ceil(adults().length / 3)), from: '', to: flyTo(t.place) || (/goa/i.test(t.place) ? flyTo('Goa') : '') };
}
function search() {
  const s = lookNow(), k = s.kind, place = `<label><span>${tr('Place')}</span><input id="look-place" name="place" list="towns" value="${esc(s.place)}" autocomplete="off"></label><datalist id="towns">${TOWNS.map(t => `<option value="${esc(t.name)}">`).join('')}</datalist>`;
  const fly = `<div class="two"><label><span>${tr(k === 'deals' ? 'Flying from' : 'From')}</span><input id="look-from" name="from" list="airports" value="${esc(s.from)}" placeholder="Mumbai" autocomplete="off"></label><label><span>${tr('To')}</span><input id="look-to" name="to" list="airports" value="${esc(s.to)}" placeholder="Goa" autocomplete="off"></label></div><datalist id="airports">${Object.entries(AIRPORTS).map(([n, c]) => `<option value="${esc(n)} (${c})">`).join('')}</datalist>`;
  const when = `<div class="two"><label><span>${tr(k === 'flight' ? 'Going' : 'Check in')}</span><input id="look-start" type="date" name="start" value="${esc(s.start)}"></label><label><span>${tr(k === 'flight' ? 'Coming back' : 'Check out')}</span><input id="look-end" type="date" name="end" value="${esc(s.end)}"></label></div>
  <div class="${k === 'flight' ? 'two' : 'three'}"><label><span>${tr('Adults')}</span><input id="look-adults" type="number" inputmode="numeric" min="1" max="20" name="adults" value="${esc(s.adults)}"></label><label><span>${tr('Kids\' ages')}</span><input id="look-ages" name="ages" value="${esc(s.ages)}" placeholder="1, 6" inputmode="numeric"></label>${k === 'flight' ? '' : `<label><span>${tr('Rooms')}</span><input id="look-rooms" type="number" inputmode="numeric" min="1" max="10" name="rooms" value="${esc(s.rooms)}"></label>`}</div>`;
  if (!k) return `<div class="ways">${LOOK.map(([v, i, n, w]) => `<button data-do="kind" data-v="${v}"><span class="pic">${icon(i)}</span><span class="grow"><b>${tr(n)}</b>${tr(w)}</span>${icon('go')}</button>`).join('')}</div>`;
  if (k === 'fun') askGuide();
  return `  <form id="look" data-form="look">${k === 'fun' ? `<label><span>${tr('What do you feel like?')}</span><input id="look-q" name="q" type="search" value="${esc(s.q)}" placeholder="${tr('Kayak, fort, seafood')}" autocomplete="off"></label>${place}` : k === 'flight' ? fly + when : k === 'deals' ? place + when + fly : place + when}</form>
  <section id="sites" style="margin-top:${k === 'fun' ? 16 : 22}px">${sites()}</section>
  ${k === 'fun' ? '' : `<section><div class="empty"><h3>${tr('Found a good one?')}</h3><p>${tr('Paste its link and price, so everyone can compare and vote on it.')}</p><button class="btn" data-do="planForm" data-cat="${k === 'flight' ? 'travel' : 'stay'}">${tr('Save it to our ideas')}</button></div></section>`}`;
}

// Things to do for the place typed in, from the app's own list and the free guides.
let book = { place: '', items: [], state: 'idle' }, asking;
function askGuide(wait = 0) {
  const place = (look?.place || '').trim(); if (!place || (book.place === place && book.state !== 'idle')) return;
  clearTimeout(asking);
  const run = async () => {
    const mine = book = { place, items: [], state: 'busy' }, spot = findPlace(place), done = o => { if (book !== mine) return; Object.assign(mine, o); if (tab === 'search' && look?.kind === 'fun' && $('sites')) $('sites').innerHTML = sites(); };
    try { const first = await guide(place, null, { live: false }); if (first.length) mine.items = first; const live = store.mode === 'cloud'; done({ items: await guide(place, spot.lat ? { lat: spot.lat, lon: spot.lon } : null, { live, keep }), state: 'ready' }); }
    catch (e) { console.error(e); done({ state: 'failed' }); }
  };
  if (wait) asking = setTimeout(run, wait); else run();
}
const mapUrl = x => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([x.name, x.town, look.place].filter(Boolean).join(', '))}`;
const inOurs = (x, k) => x.kept ? tr(x[k]) : x[k]; // the South Goa list is ours, so it comes in both languages; other guides are in English
const planned = x => data.plans.some(p => [x.name, x.kept && trIn('mr', x.name)].some(n => n && p.title.toLowerCase() === n.toLowerCase()));
function fun(s) {
  const topic = TOPICS.find(t => t.id === s.topic), hits = find(book.items, s.topic, s.q), shown = hits.slice(0, 8 * (s.more || 1)), words = s.q.trim() || topic?.ask || '';
  const spot = x => `<li class="spot"><span class="round"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${(TOPICS.find(t => t.id === (x.topics.includes(s.topic) ? s.topic : x.topics[0])) || TOPICS[0]).art}</svg></span><div><h3>${esc(inOurs(x, 'name'))}</h3>${x.town ? `<p class="soft small">${esc(inOurs(x, 'town'))}</p>` : ''}${x.text ? `<p>${esc(inOurs(x, 'text'))}</p>` : ''}<p class="soft small"><a href="${esc(goodUrl(x.url))}" target="_blank" rel="noopener noreferrer">${esc(x.from)}</a>, ${x.year ? tr('last dated {0}', x.year) : tr('no date given')}</p><div class="row wrapr">${planned(x) ? `<span class="chip">${icon('check')}${tr('In our plans')}</span>` : `<button class="btn" data-do="addSpot" data-v="${esc(x.id)}">${icon('plus')}${tr('Add to plans')}</button>`}<a class="btn line" href="${esc(mapUrl(x))}" target="_blank" rel="noopener noreferrer">${tr('Map')}</a></div></div></li>`;
  const none = tr(book.state === 'busy' || book.state === 'idle' ? 'Looking in the guides' : book.state === 'failed' ? 'The guides can\'t be reached right now. The sites below still work.' : store.mode === 'demo' && !book.items.length ? 'This try-out holds South Goa only. The real app looks up any place.' : 'Nothing in the free guides for that. The sites below have more.');
  const art = x => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${x.art}</svg>${esc(tr(x.name))}`; // once something is picked or typed, its results come straight under the search
  const picks = topic ? `<div class="row wrapr one"><button class="chip" data-do="topic" data-v="${topic.id}" aria-label="${tr('{0}, show all kinds', esc(tr(topic.name)))}">${art(topic)}${icon('close')}</button></div>` : s.q.trim() ? '' : `<div class="topics">${TOPICS.map(x => `<button data-do="topic" data-v="${x.id}">${art(x)}</button>`).join('')}</div><h2 style="margin:28px 0 12px">${tr('Around {0}', esc(s.place))}</h2>`;
  return `${picks}${shown.length ? `<ul class="list spots">${shown.map(spot).join('')}</ul>${hits.length > shown.length ? `<button class="btn line full" data-do="moreSpots">${tr('Show more, {0} left', hits.length - shown.length)}</button>` : ''}<p class="soft small" style="margin-top:12px">${tr('From free guides that travellers write, used under {0}. Places close and move, so look on the map before you go.', '<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>')}${lang() === 'mr' && shown.some(x => !x.kept) ? ' ' + tr('Outside South Goa these guides are in English.') : ''}</p>` : `<p class="soft">${none}</p>`}
  <section><h2>${words ? tr('More for "{0}"', esc(topic && !s.q.trim() ? tr(topic.name) : words)) : tr('Reviews and bookings')}</h2>${links(funLinks(s.place, words, s.topic))}</section>`;
}
const links = l => `<ul class="list">${l.map(x => `<li><a class="site" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><div><h3>${esc(x.group ? tr(x.name) : x.name)}</h3>${x.fills ? `<p class="small">${tr('Fills in {0}', esc(tr(x.fills)))}</p>` : ''}${x.todo ? `<p class="small ${x.unchecked ? 'warn' : 'soft'}">${esc(tr(x.todo))}</p>` : ''}</div>${icon('out')}</a>${x.copy ? `<button class="btn line copy" data-do="copyPlace" data-v="${esc(x.copy)}">${tr('Copy "{0}"', esc(x.copy))}</button>` : ''}</li>`).join('')}</ul>`;
function deals(s) {
  const list = dealLinks(s), groups = [...new Set(list.map(l => l.group))], ours = data.plans.filter(p => p.price > 0 && goodUrl(p.link) && !p.done).sort((a, b) => a.price - b.price);
  return `<p class="soft">${tr('Real prices live on each site, so these open there with your trip filled in where the site allows it.')}</p>
  ${ours.length ? `<section><h2>${tr('Saved by us')}</h2><ul class="list">${ours.map(p => `<li><button class="open cost" style="display:grid" data-do="planForm" data-v="${esc(p.id)}"><div><h3>${esc(p.title)}</h3><p class="soft small">${esc(tr(CATS[p.cat] || 'Other'))}, ${many((p.votes || []).length, '{0} vote', '{0} votes')}</p></div><b>${cash(Math.round(p.price * 100))}</b></button></li>`).join('')}</ul></section>` : ''}
  ${groups.map(g => `<section><h2>${esc(tr(g))}</h2>${links(list.filter(l => l.group === g))}</section>`).join('')}
  ${dealFlight(s)}<p class="soft small" style="margin-top:14px">${tr('Before you book, compare the last price with taxes, and check if you can cancel for free.')}</p>`;
}
const dealFlight = s => airport(s.from) && airport(s.to) && airport(s.from) !== airport(s.to) ? '' : `<p class="soft small" style="margin-top:14px">${tr('Type where you fly from to add Skyscanner\'s cheapest flights.')}</p>`;
function readLook() {
  const s = look;
  const ages = String(s.ages).split(/[^0-9]+/).filter(Boolean).map(Number).filter(a => a < 18).slice(0, 10);
  return { ...s, place: s.place.trim(), ages, adults: Math.min(20, Math.max(1, parseInt(s.adults) || 1)), rooms: Math.min(10, Math.max(1, parseInt(s.rooms) || 1)) };
}
// One or two letters off a place we know: offer the right name, because the sites guess wrong or find nothing.
const maybe = s => { const t = s.kind === 'flight' ? null : meant(s.place); return t ? `<p class="maybe">${tr('Did you mean')} <button class="btn line" data-do="placeIs" data-v="${esc(t.name)}">${esc(t.name)}</button></p>` : ''; };
function placed(v) { // a new place: the airport follows it, unless someone chose one
  look.place = v; look.more = 1; book = { place: '', items: [], state: 'idle' };
  if (!look.ownTo) { look.to = flyTo(v); if ($('look-to')) $('look-to').value = look.to; }
}
const sites = () => { const s = readLook(); return maybe(s) + siteList(s); };
function siteList(s) {
  if (s.kind === 'fun') return s.place ? fun(s) : `<p class="soft">${tr('Type a place first.')}</p>`;
  if (s.kind === 'deals') return deals(s);
  if (s.kind === 'flight' && (!airport(s.from) || !airport(s.to))) return `<p class="soft">${tr('Type a city or a 3-letter airport code in both boxes, such as Mumbai and Goa.')}</p>`;
  if (s.kind === 'flight' && airport(s.from) === airport(s.to)) return `<p class="err">${tr('Pick two different airports.')}</p>`;
  if (s.kind !== 'flight' && !s.place) return `<p class="soft">${tr('Type a place first.')}</p>`;
  if (!(s.start && s.end && s.end > s.start)) return `<p class="err">${tr(s.kind === 'flight' ? 'The return date has to be after the first one.' : 'The check-out date has to be after the first one.')}</p>`;
  if (s.kind === 'stay' && canHotels()) return `${hotelBox(s)}<section><h2>${tr('Or look on each site')}</h2>${links(siteLinks(s))}</section>`;
  return links(siteLinks(s));
}

// Hotels with prices, asked for only when someone presses the button, because each search counts.
let inn = { key: '', state: '', got: null, more: 1, bad: '' };
const canHotels = () => !!store.hotels && (store.mode === 'demo' || !!SERVICE);
const innKey = s => [s.place.toLowerCase(), s.start, s.end, s.adults, s.ages.join(), s.rooms, T().main].join('|');
const inIdeas = h => data.plans.some(p => p.title === h.name && p.cat === 'stay');
const lastMoment = (ms, place) => { const c = clockIn(findPlace(place).tz, ms); return `${nice(c.date)}, ${clock(c.mins)}`; };
function hotelBox(s) {
  const box = body => `<section class="inn"><h2>${tr('Hotels with prices')}</h2>${body}</section>`, button = `<button class="btn full" data-do="hotels">${icon('search')}${tr('Show hotels here')}</button>`;
  if (inn.key !== innKey(s) || !inn.state) return box(`<p class="soft" style="margin-bottom:12px">${tr('See prices for your dates and group without leaving the app.')}</p>${button}`);
  if (inn.state === 'busy') return box(`<p class="soft" role="status">${tr('Looking for hotels. This can take 20 seconds.')}</p>`);
  if (inn.state === 'bad') return box(`<p class="err" style="margin-bottom:12px">${esc(tr(inn.bad))}</p>${button}`);
  const g = inn.got, cur = g.currency, whole = n => money(Math.round(n * 100), cur), note = g.sample ? tr('These hotels and prices are made up, to show how it will look.') : g.test ? tr('Test prices from Nuitee. They may not be real, so don\'t book or budget on them.') : tr('Prices from Nuitee, seen {0}. Other sites can ask more or less.', ago(g.at));
  if (!g.hotels.length) return box(`<p class="soft" style="margin-bottom:12px">${tr('No hotel here has room for all of you on these dates. Try fewer rooms, or the sites below.')}</p>${button}`);
  const stay = `${many(g.nights, '{0} night', '{0} nights')}, ${many(Math.min(s.rooms, s.adults), '{0} room', '{0} rooms')}`;
  const card = h => `<li class="hotel">${innPic(h.photo) ? `<img src="${esc(innPic(h.photo))}" alt="" loading="lazy" width="600" height="340">` : ''}<h3>${esc(h.name)}</h3>${h.area ? `<p class="soft small">${esc(h.area)}</p>` : ''}
  <p class="cost"><b>${esc(whole(h.total))}</b> ${tr('in all for {0}', stay)}</p>
  <p class="small">${h.taxes ? tr('Taxes are in the price.') : tr('Nuitee doesn\'t say if taxes are in the price.')}${h.later ? ' ' + tr('{0} of it is paid at the hotel.', esc(whole(h.later))) : ''}${h.other?.length ? ' ' + tr('Also {0} at the hotel.', esc(h.other.join(', '))) : ''}</p>
  <p class="small ${h.free ? 'good' : ''}">${h.free ? h.until ? tr('Free to cancel until {0}.', lastMoment(h.until, s.place)) : tr('Free to cancel. Ask until when.') : tr('No free cancelling at this price.')}${h.loose ? ' ' + (h.loose.until ? tr('{0} with free cancelling until {1}.', esc(whole(h.loose.total)), lastMoment(h.loose.until, s.place)) : tr('{0} with free cancelling.', esc(whole(h.loose.total)))) : ''}</p>
  <p class="small ${h.fits ? '' : 'warn'}">${tr(h.fits ? 'The rooms fit everyone.' : 'The rooms may be too small for all of you.')}</p>
  <div class="row wrapr">${inIdeas(h) ? `<span class="chip">${icon('check')}${tr('In our ideas')}</span>` : `<button class="btn" data-do="keepHotel" data-v="${esc(h.id)}">${icon('plus')}${tr('Save for a vote')}</button>`}<button class="btn line" data-do="copyPlace" data-v="${esc(h.name)}">${tr('Copy name')}</button></div></li>`;
  const n = 5 * inn.more;
  return box(`<p class="${g.test ? 'warn' : 'soft'} small">${note}</p><ul class="list hotels">${g.hotels.slice(0, n).map(card).join('')}</ul>${g.hotels.length > n ? `<button class="btn line full" data-do="moreHotels">${tr('Show more, {0} left', g.hotels.length - n)}</button>` : ''}<p class="soft small" style="margin-top:12px">${tr('You can\'t book here. Copy the name, look it up on a site below or with the hotel, and compare the last price.')}</p>`);
}
const innPic = u => goodImg(u) || (/^https:\/\//.test(goodUrl(u)) ? goodUrl(u) : '');

/* ---------- who did what ---------- */
let diary = null, stopDiary = null; // { list, whole, n, kind }
function openDiary(n = 60) {
  stopDiary?.(); const kind = diary?.kind || 'all', id = tid; diary = { list: diary?.list || null, whole: false, n, kind };
  stopDiary = store.watchLog(id, n, (list, whole) => { if (!diary || tid !== id) return; Object.assign(diary, { list, whole }); if (tab === 'log' || (data?.trip && away(data.trip))) fresh(); }, e => toast(tr(e.message)));
}
// A removed person, or one whose login email was changed, can be put back from the log, as long as that is still how things stand.
function personBack(e, list) {
  if (e.coll !== 'people' || !e.was || e.ref === meId() || !['edit', 'delete'].includes(e.act) || (e.now && (e.now.email || '') === (e.was.email || ''))) return null;
  const p = T().people[e.ref], mail = p?.email || '';
  if (!e.now && !p && !list.some(x => x.coll === 'people' && x.ref === e.ref && x.act === 'delete' && x.at > e.at)) return Object.values(T().people).some(x => x.email && x.email === e.was.email) ? null : { pid: e.ref, was: null, next: e.was };
  if (!e.was.email) return null;
  if (mail !== (e.now?.email || '') || Object.values(T().people).some(x => x.email === e.was.email)) return null;
  return list.some(x => x.coll === 'people' && x.ref === e.ref && x.at > e.at && (x.was?.email || '') !== (x.now?.email || '')) ? null : { pid: e.ref, was: p, next: p ? { ...p, email: e.was.email } : e.was };
}
function closeDiary() { stopDiary?.(); stopDiary = diary = null; }
const says = () => ({ cash: c => c.cur === T().main ? cash(inMain(c)) : `${money(Math.round(c.amount * 100), c.cur)} (${cash(inMain(c))})`, when: at => `${nice(clockIn('', at).date)}, ${stamp(at)}`, money: (n, cur) => money(Math.round(n * 100), cur || T().main), me: i => i === meId(), name: nameOf, day: d => nice(d), clock, cats: said(CATS), title: ours, books: said(BOOK), lists: said(LISTS) });
function log() {
  if (!diary) openDiary();
  const d = diary, f = says(), old = d.whole ? early(data) : [], people = {};
  for (const p of data.posts) people[p.by] ||= p.pid; for (const e of d.list || []) people[e.by] ||= e.pid; people[user.uid] = meId();
  const line = e => {
    const pid = e.pid || people[e.uid], mine = pid === meId(), name = mine ? tr('You') : e.name || T().people[pid]?.name || tr('Someone'), before = d.list.some(x => x.ref === e.ref && x.act === 'delete' && x.at < e.at), w = tell(e, f, before && (e.act === 'add' || (e.coll === 'people' && e.act === 'edit' && !e.was?.email && !!e.now?.email)));
    const gone = !away(T()) && e.act === 'delete' && ['plans', 'costs', 'items'].includes(e.coll) && !data[e.coll].some(o => o.id === e.ref) && !d.list.some(x => x.ref === e.ref && x.act === 'delete' && x.at > e.at);
    return `<li class="entry">${face(pid, false, name)}<div><p>${mine ? tr('{0}|did, you', `<b>${esc(name)}</b>`) : tr('{0}|did', `<b>${esc(name)}</b>`)} ${esc(w.words)}</p>${w.lines.map(l => `<p class="small soft">${esc(l)}</p>`).join('')}<p class="small soft">${e.early ? nice(clockIn('', e.at).date) + ', ' : ''}${stamp(e.at)}</p>${gone ? `<button class="in" data-do="putBack" data-v="${esc(e.id)}">${tr('Put it back')}</button>` : !away(T()) && personBack(e, d.list) ? `<button class="in" data-do="backOn" data-v="${esc(e.id)}">${esc(tr(e.act === 'delete' ? 'Put {0} back' : 'Undo this', e.was.name))}</button>` : ''}</div></li>`;
  };
  const list = (d.list || []).filter(e => inKind(e, d.kind)), was = old.filter(e => inKind(e, d.kind));
  const days = {}; for (const e of list) (days[clockIn('', e.at).date] ||= []).push(e);
  return `${away(T()) ? `<h2>${tr('Who did what')}</h2>` : ''}<p class="soft" style="margin-bottom:14px">${tr('Every add, change and delete on this trip. Nobody can edit or remove a line, and only the people on this trip can read it.')}</p>
  <div class="picks">${Object.entries(KINDS).map(([k, n]) => `<button data-do="logKind" data-v="${k}" aria-pressed="${k === d.kind}">${tr(n)}</button>`).join('')}</div>
  ${d.list === null ? `<p class="soft">${tr('Opening the log')}</p>` : list.length || was.length ? '' : `<p class="soft">${tr('Nothing here yet.')}</p>`}
  ${Object.keys(days).map(k => `<section><h2 class="day">${nice(k, { weekday: 'long', day: 'numeric', month: 'short' })}</h2><ul class="list">${days[k].map(line).join('')}</ul></section>`).join('')}
  ${d.list && !d.whole ? `<button class="btn line full" data-do="moreLog" style="margin-top:16px">${tr('Show older ones')}</button>` : ''}
  ${was.length ? `<section><h2 class="day">${tr('Before the log began')}</h2><p class="soft small">${tr('For these the app only knows who added them and when, not what changed.')}</p><ul class="list">${was.slice(0, 80).map(line).join('')}</ul></section>` : ''}
  <p class="soft small" style="margin-top:18px">${tr('"I\'m in" taps and hearts aren\'t listed. They show their own names. For photos and thoughts the log says who posted or deleted one, not what was in it. For the chat it says who deleted a message.')}</p>`;
}
const stamp = at => clock(clockIn('', at).mins); // this phone's own clock, under a heading with the day

function people() {
  return `  <ul class="list people">${ids().map(i => { const p = T().people[i]; return `<li><button class="fig" data-do="figureForm" data-v="${esc(i)}" aria-label="${tr('Pick a figure for {0}', esc(p.name))}">${portrait(lookOf(T(), i), { child: !!p.child })}</button><div class="grow"><h3>${esc(p.name)}${i === meId() && p.name !== 'You' ? ` (${tr('you')})` : ''}</h3><p class="soft small" style="overflow-wrap:anywhere">${p.child ? (p.age != null ? tr('Child, age {0}', esc(p.age)) : tr('Child')) : p.email ? esc(p.email) : tr('No login, only in the cost split')}</p></div>${p.email && i !== meId() ? `<button class="in" data-do="invite" data-v="${esc(i)}">${tr('Invite')}</button>` : ''}<button class="icon" data-do="personForm" data-v="${esc(i)}" aria-label="${tr('Edit {0}', esc(p.name))}">${icon('edit')}</button></li>`; }).join('')}</ul>
  <section><p class="soft">${tr('Only the people listed here with an email can open this trip. Everyone here can do everything on it, also remove people or delete the trip. The log shows who did what.')}</p><p class="soft small" style="margin-top:8px">${tr('You can\'t remove yourself or change your own login email. That way there is always someone who can open the trip.')}</p><p style="margin-top:12px"><button class="btn line full" data-do="tab" data-v="log">${icon('log')}${tr('See who did what')}</button></p></section>`;
}

/* ---------- login (online version only) ---------- */
// An invite link carries the trip's name and the person's email after the #, which browsers never send to a server.
const pack = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = x => { try { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return Object.fromEntries(['i', 'e', 'n', 't', 'f', 'l'].map(k => [k, String(o[k] ?? '').slice(0, 120)])); } catch { return null; } };
let invited = null;
function readInvite() {
  const m = /^#join=([\w-]+)$/.exec(location.hash);
  try { const tab = sessionStorage; if (m) { tab.setItem('invite', m[1]); history.replaceState(null, '', location.pathname); } invited = unpack((m && m[1]) || tab.getItem('invite') || ''); } catch { invited = m && unpack(m[1]); }
  if (invited) { doorMode = 'up'; if (invited.l && !keep.get('lang')) useLang(invited.l); }
}
let doorMode = 'in', doorMail = '';
function door() {
  const up = doorMode === 'up', f = doorMode === 'forgot', v = invited, c = plain(v?.t), mail = doorMail || v?.e || '';
  return `<div class="door"><header class="cover tall"${paint(c)}>${shore(c)}<div class="wrap"><div class="row"><span class="grow"></span>${langBtn()}</div>${cheer('चला!')}<h1>${v && !f ? esc(v.t) : tr('Our holiday')}</h1><p class="lead">${f ? tr('We\'ll email you a link to set a new password') : v ? `${v.n && up ? tr('{0} saved you a place, {1}.', esc(v.f || tr('Someone')), esc(v.n)) : tr('{0} saved you a place.', esc(v.f || tr('Someone')))} ${tr(up ? 'Choose a password to come in.' : 'Sign in to come in.')}` : tr(up ? 'Make your login with any email address' : 'Plans, photos and who owes what, for everyone on the trip')}</p></div></header>
  <form data-form="door">${up ? `<label><span>${tr('Your name')}</span><input id="d-name" name="name" required maxlength="40" autocomplete="name" value="${esc(v?.n || '')}"></label>` : ''}<label><span>${tr('Email')}</span><input id="d-email" type="email" name="email" required autocomplete="email" autocapitalize="off" value="${esc(mail)}"></label>${f ? '' : `<label><span>${tr(up ? 'Password, at least 8 characters' : 'Password')}</span><span class="peek"><input id="d-pass" type="password" name="password" required ${up ? 'minlength="8" ' : ''}autocomplete="${up ? 'new-password' : 'current-password'}"><button type="button" data-do="peek">${tr('Show')}</button></span></label>`}
  <p class="err" id="door-err" role="alert"></p><button class="btn hot full big">${tr(up ? (v ? 'Join the trip' : 'Create login') : f ? 'Email me the link' : 'Sign in')}</button>
  <button type="button" class="btn line" data-do="door" data-v="${up || f ? 'in' : 'up'}">${tr(up || f ? 'I have a login' : 'I\'m new here')}</button>${up || f ? '' : `<button type="button" class="quiet" data-do="door" data-v="forgot">${tr('Forgot password')}</button>`}</form></div>`;
}
const checkMail = () => { const c = plain(invited?.t); return `<div class="door"><header class="cover tall"${paint(c)}>${shore(c)}<div class="wrap"><div class="row"><span class="grow"></span>${langBtn()}</div><h1>${tr('One last step')}</h1><p class="lead">${tr('Check your email and tap the link in it')}</p></div></header><form data-form="none"><p>${tr('We sent it to {0}. Then come back here, and this page opens your trips by itself.', `<b style="overflow-wrap:anywhere">${esc(user.email)}</b>`)}${lang() === 'mr' ? ' ' + tr('The email is in English.') : ''}</p><p class="soft">${tr('Can\'t see it? Look in spam or junk.')}</p><button type="button" class="btn hot full big" data-do="recheck">${tr('I\'ve tapped the link')}</button><button type="button" class="btn line" data-do="resend">${tr('Send it again')}</button><button type="button" class="quiet" data-do="signOut">${tr('Use a different email')}</button></form></div>`; };
// While that page is showing, look every few seconds whether the link was tapped.
let watching, first = false; // first: still waiting for the first list of trips after signing in
function watchMail() {
  clearInterval(watching); let left = 150;
  watching = setInterval(() => { if (!user || user.verified || !left--) return clearInterval(watching); if (!document.hidden) store.recheck().catch(() => {}); }, 4000);
}

/* ---------- pop-up forms ---------- */
function openSheet(title, html) {
  sheet.innerHTML = `<div class="row" style="margin-bottom:12px"><h2 class="grow" id="sheet-title">${esc(title)}</h2><button class="icon" data-do="close" aria-label="${tr('Close')}">${icon('close')}</button></div>${html}`;
  if (!sheet.open) sheet.showModal();
}
const closeSheet = () => { if (sheet.open) sheet.close(); };
const showing = form => sheet.open && form.isConnected; // false once they close the form or open another while it saves
const foot = (id, what, words = tr('Delete')) => `<p class="err" data-err role="alert"></p><button class="btn hot full">${tr('Save')}</button>${id ? `<button type="button" class="btn bad full" data-do="${what}" data-v="${esc(id)}">${words}</button>` : ''}`;

const rateWords = (a, b) => tr('1 {0} is how many {1}?', esc(a || tr('unit')), esc(b));
const forms = {
  tripForm(id) {
    const t = id === 'new' || !data?.trip ? { name: '', place: '', start: '', end: '', main: 'INR', other: 'AUD', rate: 66, budget: '' } : T(), fresh = t !== data?.trip;
    const cur = Object.fromEntries(CURRENCIES.map(c => [c, c]));
    openSheet(tr(fresh ? 'New trip' : 'Edit trip'), `<form data-form="trip" data-id="${fresh ? '' : esc(t.id)}"><label><span>${tr('Trip name')}</span><input id="t-name" name="name" required maxlength="80" value="${esc(t.name)}" placeholder="${tr('Goa with everyone')}"></label><label><span>${tr('Place')}</span><input id="t-place" name="place" required maxlength="80" value="${esc(t.place)}" placeholder="South Goa"></label><div class="two"><label><span>${tr('First day')}</span><input id="t-start" type="date" name="start" required value="${esc(t.start)}"></label><label><span>${tr('Last day')}</span><input id="t-end" type="date" name="end" required value="${esc(t.end)}"></label></div>
    ${fresh ? `<label><span>${tr('Your name')}</span><input id="t-me" name="me" required maxlength="40" value="${esc(store.mode === 'demo' ? tr('You') : user.name)}"></label>` : ''}<div class="two"><label><span>${tr('Count money in')}</span><select id="t-main" name="main"${!fresh && data.costs.length ? ' disabled' : ''}>${opts(cur, t.main)}</select></label><label><span>${tr('We also pay in')}</span><select id="t-other" name="other"${!fresh && data.costs.length ? ' disabled' : ''}><option value="">${tr('Nothing else')}</option>${opts(cur, t.other)}</select></label></div>
    <div class="two"><label><span id="rate-words">${rateWords(t.other, t.main)}</span><input id="t-rate" name="rate" inputmode="decimal" value="${esc(t.rate)}"></label><label><span>${tr('Budget (optional)')}</span><input id="t-budget" name="budget" inputmode="decimal" value="${esc(t.budget || '')}"></label></div><p class="soft small">${tr('Check today\'s rate and type it in. Costs already added keep the rate they were saved with.')}</p>${foot(fresh ? '' : t.id, 'binTrip', tr('Delete trip'))}${fresh ? '' : `<p class="soft small">${tr('Everyone on the trip can change this, and the log shows who did.')}</p>`}</form>`);
  },
  planForm(id, el) {
    const p = data.plans.find(x => x.id === id) || { title: '', cat: el?.dataset.cat || 'fun', day: '', time: '', place: '', note: '', link: '', price: '' }, days = { '': tr('No day yet') };
    for (let d = day(T().start), n = 0; d <= day(T().end) && n < 60; d.setDate(d.getDate() + 1), n++) { const k = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); days[k] = nice(k); }
    if (p.day && !days[p.day]) days[p.day] = nice(p.day);
    openSheet(tr(id ? 'Edit plan' : 'Add a plan or idea'), `<form data-form="plan" data-id="${esc(id || '')}"><label><span>${tr('What is it?')}</span><input id="p-title" name="title" required maxlength="120" value="${esc(p.title)}" placeholder="${tr('Dinner by the beach')}"></label><div class="two"><label><span>${tr('Day')}</span><select id="p-day" name="day">${opts(days, p.day)}</select></label><label><span>${tr('Time')}</span><input id="p-time" type="time" name="time" value="${esc(p.time)}"></label></div><label><span>${tr('Where')}</span><input id="p-place" name="place" maxlength="120" value="${esc(p.place)}"></label><div class="two"><label><span>${tr('Kind')}</span><select id="p-cat" name="cat">${opts(said(CATS), p.cat)}</select></label><label><span>${tr('Rough price, {0}', esc(T().main))}</span><input id="p-price" name="price" inputmode="decimal" value="${esc(p.price || '')}"></label></div><label><span>${tr('Link')}</span><input id="p-link" name="link" inputmode="url" autocapitalize="off" maxlength="1500" value="${esc(p.link)}" placeholder="https://"></label><label><span>${tr('Note')}</span><textarea id="p-note" name="note" maxlength="1000">${esc(p.note)}</textarea></label>${id ? `<label class="tick"><input id="p-done" type="checkbox" name="done"${p.done ? ' checked' : ''}>${tr('We\'ve done this')}</label>` : ''}${foot(id, 'binPlan')}</form>`);
  },
  costForm(id) {
    const c = data.costs.find(x => x.id === id), t = T();
    const v = c || { title: '', amount: '', cur: t.main, cat: 'food', day: today(), paidBy: meId(), among: adults(), parts: null }, curs = Object.fromEntries([t.main, t.other].filter(Boolean).map(x => [x, x]));
    if (!curs[v.cur]) curs[v.cur] = v.cur;
    const known = Object.fromEntries(ids().map(i => [i, called(i)])), inIt = i => v.parts ? v.parts[i] > 0 : (v.among || []).includes(i);
    if (!known[v.paidBy]) known[v.paidBy] = called(v.paidBy);
    slip = { add: [], drop: [], of: c || null };
    openSheet(tr(id ? 'Edit cost' : 'Add a cost'), `<form data-form="cost" data-id="${esc(id || '')}"><label><span>${tr('What was it?')}</span><input id="c-title" name="title" required maxlength="120" value="${esc(v.title)}" placeholder="${tr('Dinner')}"></label><div class="two"><label><span>${tr('How much')}</span><input id="c-amount" name="amount" inputmode="decimal" required value="${esc(v.amount)}"></label><label><span>${tr('Currency')}</span><select id="c-cur" name="cur">${opts(curs, v.cur)}</select></label></div><fieldset><legend>${tr('Photo of the bill (optional)')}</legend><div id="slips">${slips()}</div></fieldset><div class="two"><label><span>${tr('Who paid')}</span><select id="c-by" name="paidBy">${opts(known, v.paidBy)}</select></label><label><span>${tr('Day')}</span><input id="c-day" type="date" name="day" required value="${esc(v.day)}"></label></div><label><span>${tr('Kind')}</span><select id="c-cat" name="cat">${opts(said(CATS), v.cat)}</select></label>
    <fieldset><legend>${tr('Split between')}</legend>${ids().map(i => `<label class="tick"><input type="checkbox" id="c-in-${esc(i)}" name="in" value="${esc(i)}"${inIt(i) ? ' checked' : ''}><span class="grow" style="margin:0">${esc(called(i))}</span><input data-part="${esc(i)}" id="c-part-${esc(i)}" inputmode="decimal" aria-label="${tr('Amount for {0}', esc(called(i)))}" value="${esc(v.parts?.[i] || '')}"${v.parts ? '' : ' hidden'}></label>`).join('')}</fieldset><label class="tick"><input type="checkbox" id="c-uneven" name="uneven"${v.parts ? ' checked' : ''}>${tr('Not an even split')}</label><p class="soft" id="each"></p>${foot(id, 'binCost')}</form>`);
    each();
  },
  personForm(id) {
    const p = T().people[id] || { name: '', email: '', child: false };
    openSheet(tr(id ? 'Edit person' : 'Add someone'), `<form data-form="person" data-id="${esc(id || '')}"><label><span>${tr('Name')}</span><input id="n-name" name="name" required maxlength="40" value="${esc(p.name)}" autocomplete="off"></label><label class="tick"><input type="checkbox" id="n-child" name="child"${p.child ? ' checked' : ''}>${tr('This is a child')}</label><label id="n-age-row"${p.child ? '' : ' hidden'}><span>${tr('Age')}</span><input id="n-age" name="age" inputmode="numeric" value="${esc(p.age ?? '')}"></label><label id="n-email-row"${p.child ? ' hidden' : ''}><span>${tr('Their email, so they can log in')}</span><input id="n-email" type="email" name="email" autocapitalize="off" autocomplete="off" value="${esc(p.email || '')}"${id && id === meId() ? ' disabled' : ''}></label><p class="soft small">${tr(id && id === meId() ? 'Your own login email can only be changed by someone else on the trip.' : id && p.email ? 'With another email here, only that one can open the trip. Anyone can undo it from the log.' : 'No email? Leave it empty. They still count in the cost split.')}</p><p class="err" data-err role="alert"></p><button class="btn hot full">${tr('Save')}</button>${id && id !== meId() ? `<button type="button" class="btn bad full" data-do="binPerson" data-v="${esc(id)}">${tr('Remove from trip')}</button>` : ''}</form>`);
  },
  payForm(v) {
    const [from, to, n] = v.split('|');
    openSheet(tr('Paid back'), `<form data-form="pay" data-id="${esc(from)}|${esc(to)}"><p>${from === meId() ? tr('You gave {0} this money.', esc(nameOf(to))) : to === meId() ? tr('{0} gave you this money.', esc(nameOf(from))) : tr('{0} gave {1} this money.', esc(nameOf(from)), esc(nameOf(to)))} ${tr('The app only writes it down, it doesn\'t send any.')}</p><div class="two"><label><span>${tr('How much, {0}', esc(T().main))}</span><input id="y-amount" name="amount" inputmode="decimal" required value="${esc(+n / 100)}"></label><label><span>${tr('Day')}</span><input id="y-day" type="date" name="day" required value="${today()}"></label></div><p class="soft small">${tr('Paid only a part? Type the part, and the rest stays open.')}</p><p class="err" data-err role="alert"></p><button class="btn hot full big">${tr('Mark as paid back')}</button></form>`);
  },
  ledgerOf(i) { // where one person's numbers come from
    const x = ledger(data.costs)[i] || { paid: 0, share: 0, sent: 0, got: 0, net: 0 }, paid = data.costs.filter(c => c.kind !== 'payment' && c.paidBy === i), part = data.costs.filter(c => c.kind !== 'payment' && sharesOf(c)[i]), pays = data.costs.filter(c => c.kind === 'payment' && (c.paidBy === i || c.to === i)), by = (a, b) => b.day.localeCompare(a.day);
    const rows = (l, amount, words) => `<ul class="list">${l.sort(by).map(c => `<li class="row"><span class="grow">${esc(words(c))}</span><b>${amount(c)}</b></li>`).join('')}</ul>`;
    openSheet(about(i, 'Your money', '{0}\'s money'), `<div class="trio dark"><div><b>${cash(x.paid)}</b>${tr('paid')}</div><div><b>${cash(x.share)}</b>${tr('share')}</div><div><b>${cash(Math.abs(x.net))}</b>${tr(x.net > 0 ? 'gets back' : x.net < 0 ? 'owes' : 'all square')}</div></div>
    ${paid.length ? `<section><h3>${tr('Paid for')}</h3>${rows(paid, c => cash(inMain(c)), c => c.title)}</section>` : ''}${part.length ? `<section><h3>${tr('Share of')}</h3>${rows(part, c => cash(sharesOf(c)[i]), c => c.title)}</section>` : ''}
    ${pays.length ? `<section><h3>${tr('Paid back')}</h3>${rows(pays, c => cash(inMain(c)), c => c.paidBy === i ? about(c.to, 'To you', 'To {0}') : about(c.paidBy, 'From you', 'From {0}'))}</section>` : ''}`);
  },
  find() {
    pool = null; openSheet(tr('Find in our trips'), `<form data-form="find"><label><span class="sr">${tr('What are you looking for?')}</span><input id="find-q" name="q" type="search" placeholder="${tr('Dinner, kayak, Asha, 4300')}" autocomplete="off"></label></form><div id="hits" style="margin-top:14px"><p class="soft">${tr('Looks through every trip you\'re on: plans, lists, bookings, costs, photos, thoughts, the chat and people.')}</p></div>`);
    $('find-q').focus?.(); const mine = pool = { all: null }; store.everything().then(all => { mine.all = all; if (pool === mine) hits(); }).catch(e => { if (pool === mine) $('hits').innerHTML = `<p class="err">${esc(tr(e.message))}</p>`; });
  },
  more() {
    const row = (act, v, pic, words, sub) => `<li><button data-do="${act}" data-v="${v}"><span class="round">${icon(pic)}</span><span class="grow"><b>${words}</b><span class="soft small">${sub}</span></span>${icon('go')}</button></li>`;
    openSheet(T().name, `<ul class="list news">${row('tab', 'people', 'people', tr('Who\'s coming'), tr('Add people and send invites'))}${row('tab', 'log', 'log', tr('Who did what'), tr('Every add, change and delete'))}${row('tripForm', '', 'edit', tr('Edit trip'), tr('Name, dates, money and budget'))}${row('lang', lang() === 'mr' ? 'en' : 'mr', 'globe', LANGS[lang() === 'mr' ? 'en' : 'mr'], tr('Change the language'))}${row('home', '', 'today', tr('All trips'), tr('Open or start another trip'))}</ul>`);
  },
  itemForm(id) {
    const x = data.items.find(i => i.id === id), who = { '': tr('Nobody yet'), ...Object.fromEntries(adults().map(i => [i, called(i)])) }; if (!x) return; if (x.who && !who[x.who]) who[x.who] = called(x.who);
    openSheet(ours(x.title), `<form data-form="item" data-id="${esc(id)}"><label><span>${tr('What is it?')}</span><input id="i-title" name="title" required maxlength="120" value="${esc(ours(x.title))}"></label><label><span>${tr(x.list === 'do' ? 'Who does it' : 'Who brings it')}</span><select id="i-who" name="who">${opts(who, x.who || '')}</select></label><label><span>${tr('Which list')}</span><select id="i-list" name="list">${opts(said(LISTS), x.list)}</select></label><label class="tick"><input id="i-done" type="checkbox" name="done"${x.done ? ' checked' : ''}>${tr(x.list === 'do' ? 'Done' : 'Packed')}</label>${foot(id, 'binItem')}</form>`);
  },
  readyForm(list) {
    const have = new Set(data.items.map(x => x.title.toLowerCase())), left = READY[list].filter(x => !have.has(x.toLowerCase()));
    openSheet(tr(LISTS[list]), left.length ? `<form data-form="ready" data-id="${esc(list)}"><p class="soft">${tr('Tick what you need. You can say who brings it afterwards.')}</p><div>${left.map((x, i) => `<label class="tick"><input type="checkbox" id="r-${i}" name="pick" value="${esc(x)}">${esc(tr(x))}</label>`).join('')}</div><p class="err" data-err role="alert"></p><button class="btn hot full big">${tr('Add these')}</button></form>` : `<p>${tr('Everything from this list is already there.')}</p>`);
  },
  goaForm() { // a plan to start from. Nothing is added by itself.
    const have = new Set(data.plans.map(p => p.title.toLowerCase())), t = T(), len = between(t.start, t.end) + 1, small = kids().some(k => (t.people[k].age ?? 9) <= 5);
    const list = GOAPLAN.filter(p => (!p.small || small) && (p.on !== 'mid' || len > 2) && !have.has(tr(p.title).toLowerCase()) && !have.has(p.title.toLowerCase())), onDay = p => new Date(Date.parse(t.start) + (p.on === 'first' ? 0 : p.on === 'last' ? len - 1 : 1) * 864e5).toISOString().slice(0, 10);
    openSheet(tr('Ready-made Goa plan'), list.length ? `<form data-form="goa"><p class="soft">${tr('Untick what you don\'t want. Everyone can vote on each one, and change it later.')}</p>${['first', 'mid', 'last'].filter(o => list.some(p => p.on === o)).map(o => { const l = list.filter(p => p.on === o), d = onDay(l[0]); return `<fieldset><legend>${nice(d, { weekday: 'long', day: 'numeric', month: 'short' })}</legend>${l.map(p => `<label class="tick"><input type="checkbox" name="pick" id="g-${p.id}" value="${p.id}" data-day="${d}" checked><span class="grow" style="margin:0">${tr(p.title)}</span><span class="soft">${clock(p.time)}</span></label>`).join('')}</fieldset>`; }).join('')}<p class="err" data-err role="alert"></p><button class="btn hot full big">${tr('Add to our plans')}</button></form>` : `<p>${tr('Everything from this list is already there.')}</p>`);
  },
  whois(i) { // someone on the path was tapped
    const p = T().people[i], me = i === meId(); if (!p) return;
    openSheet(esc(p.name), `<div class="whois">${portrait(lookOf(T(), i), { child: !!p.child, wave: true })}</div>${p.child && p.age != null ? `<p class="soft mid2">${tr('Child, age {0}', esc(p.age))}</p>` : ''}<div class="stack"><button class="btn full big" data-do="figureForm" data-v="${esc(i)}">${tr(data.looks[i] ? 'Change the figure' : me ? 'Pick my figure' : 'Pick a figure')}</button><button class="btn line full" data-do="tab" data-v="people">${tr('Everyone on the trip')}</button></div>`);
  },
  figureForm(i) {
    const p = T().people[i]; if (!p) return; const n = lookOf(T(), i);
    openSheet(i === meId() ? tr('Which one is you?') : tr('Pick a figure for {0}', esc(p.name)), `<form data-form="figure" data-id="${esc(i)}"><div class="whois" id="fig">${portrait(n, { child: !!p.child, wave: true })}</div>${ROWS.map(([name, words], k) => `<fieldset><legend>${tr(name)}</legend><div class="looks">${words.map((w, j) => `<label><input type="radio" name="f${k}" value="${j}"${n[k] === j ? ' checked' : ''}><span class="sr">${w ? tr(w) : `${tr(name)} ${j + 1}`}</span><span id="f${k}-${j}">${choice(n, k, j, !!p.child)}</span></label>`).join('')}</div></fieldset>`).join('')}<p class="err" data-err role="alert"></p><button class="btn hot full big stick">${tr('That\'s it')}</button></form>`);
  },
  bookingForm(id) {
    const b = data.bookings.find(x => x.id === id) || { kind: 'flight', title: '', day: '', time: '', day2: '', time2: '', place: '', code: '', phone: '', link: '', note: '', files: {} }, more = b.day2 || b.time2 || b.phone || b.link || b.note, own = Object.entries(b.files || {});
    openSheet(tr(id ? 'Edit booking' : 'Add a booking'), `<form data-form="booking" data-id="${esc(id || '')}"><p class="soft small">${tr('Everyone on this trip can open this. Never put a passport, Aadhaar or card number here.')}</p><label><span>${tr('Kind')}</span><select id="b-kind" name="kind">${opts(said(BOOK), b.kind)}</select></label><label><span>${tr('Name')}</span><input id="b-title" name="title" required maxlength="120" value="${esc(b.title)}" placeholder="${tr('Flight to Goa')}"></label><div class="two"><label><span>${tr('Day')}</span><input id="b-day" type="date" name="day" value="${esc(b.day)}"></label><label><span>${tr('Time')}</span><input id="b-time" type="time" name="time" value="${esc(b.time)}"></label></div><label><span>${tr('Booking code')}</span><input id="b-code" name="code" maxlength="60" autocapitalize="characters" autocomplete="off" value="${esc(b.code)}" placeholder="ABC123"></label><label><span>${tr('Where')}</span><input id="b-place" name="place" maxlength="200" value="${esc(b.place)}"></label>
    ${own.length ? `<fieldset><legend>${tr('Tickets')}</legend>${own.map(([k]) => `<label class="tick"><input type="checkbox" id="b-drop-${esc(k)}" name="drop" value="${esc(k)}">${tr('Remove {0}', esc(fileName(b, k)))}</label>`).join('')}</fieldset>` : ''}<label class="drop">${icon('ticket')}<span id="tk-words">${tr('Add a photo, screenshot or PDF')}</span><input id="b-file" type="file" name="file" accept="image/*,application/pdf" multiple></label>
    <details${more ? ' open' : ''}><summary>${tr('More details')}</summary><div class="two"><label><span>${tr('Until')}</span><input id="b-day2" type="date" name="day2" value="${esc(b.day2)}"></label><label><span>${tr('Time')}</span><input id="b-time2" type="time" name="time2" value="${esc(b.time2)}"></label></div><label><span>${tr('Phone')}</span><input id="b-phone" name="phone" type="tel" maxlength="40" value="${esc(b.phone)}"></label><label><span>${tr('Link')}</span><input id="b-link" name="link" inputmode="url" autocapitalize="off" maxlength="1500" value="${esc(b.link)}" placeholder="https://"></label><label><span>${tr('Note')}</span><textarea id="b-note" name="note" maxlength="1000">${esc(b.note)}</textarea></label></details>${foot(id, 'binBooking')}</form>`);
  },
  photoForm(mission) {
    const m = MISSIONS.find(x => x.id === mission);
    openSheet(tr(m ? m.name : 'Add photos'), `<form data-form="photo" data-id="${esc(m?.id || '')}">${m ? `<p class="soft">${tr('A photo for the hunt. Take one now, or pick one you have.')}</p>` : ''}<label class="drop">${icon('camera')}<span id="ph-words">${tr(m ? 'Take or choose a photo' : 'Take or choose photos')}</span><input id="ph-file" type="file" name="file" accept="image/*"${m ? '' : ' multiple'} required></label><label><span>${tr('Say something (optional)')}</span><input id="ph-text" name="text" maxlength="500"></label><p class="err" data-err role="alert"></p><button class="btn hot full big">${tr('Post')}</button><p class="soft small">${tr('Photos are made smaller before they\'re saved, so keep the originals on your phone.')}</p></form>`);
  },
  mission(id) {
    const got = found(data.posts)[id];
    if (!got.length) return forms.photoForm(id);
    openSheet(tr(MISSIONS.find(m => m.id === id).name), `<div class="reel">${got.map(p => `<button data-do="view" data-v="${esc(p.id)}"><img src="${esc(goodImg(p.thumb))}" alt="${esc(p.text || tr('Photo'))}"><span>${esc(T().people[p.pid] ? called(p.pid) : p.name)}</span></button>`).join('')}</div><button class="btn hot full" data-do="photoForm" data-v="${esc(id)}" style="margin-top:14px">${icon('camera')}${tr('Add yours')}</button>`);
  },
  invite(id, _, l = lang()) {
    const p = T().people[id], text = inviteText(p, id, l);
    openSheet(tr('Invite {0}', p.name), `<div class="seg">${Object.entries(LANGS).map(([k, n]) => `<button data-do="inviteIn" data-v="${esc(id)}|${k}" lang="${k}" aria-pressed="${k === l}">${n}</button>`).join('')}</div><p style="margin-bottom:12px">${tr('Send this however you like. The link already knows their email, {0}, so they only choose a password.', `<b style="overflow-wrap:anywhere">${esc(p.email)}</b>`)}</p><p class="msg" id="inv" lang="${l}">${esc(text)}</p><div class="row wrapr" style="margin-top:14px"><button class="btn grow" data-do="copy">${tr('Copy message')}</button><a class="btn hot grow" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>${store.mode === 'demo' ? `<p class="soft small" style="margin-top:12px">${tr('This is a try-out. The real web address appears in this message once the app is online.')}</p>` : ''}`);
  },
};
// The search across every trip this person is on.
let pool = null, then = null;
const plainWords = v => String(v ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function hits() {
  const box = $('hits'), words = plainWords($('find-q')?.value).split(/\s+/).filter(Boolean); if (!box) return;
  if (!words.length) { box.innerHTML = `<p class="soft">${tr('Looks through every trip you\'re on: plans, lists, bookings, costs, photos, thoughts, the chat and people.')}</p>`; return; }
  if (!pool?.all) { box.innerHTML = `<p class="soft">${tr('Opening your trips')}</p>`; return; }
  const out = [], test = (...v) => { const t = plainWords(v.join(' ')); return words.every(w => t.includes(w)); }, sorted = [...pool.all].sort((a, b) => (b.trip.id === tid) - (a.trip.id === tid) || b.trip.start.localeCompare(a.trip.start));
  for (const { trip: t, plans, costs, posts, items = [], bookings = [], chat = [] } of sorted) {
    const n = i => t.people[i]?.name || '', add = (kind, id, title, sub, pic) => out.push({ v: `${t.id}|${kind}|${id}`, title, sub: `${sub}${t.id === tid ? '' : `${sub ? '. ' : ''}${t.name}`}`, kind, pic });
    if (test(t.name, t.place)) add('trip', '', t.name, `${t.place}, ${span(t)}`);
    for (const i in t.people) if (test(n(i))) add('people', i, n(i), tr(t.people[i].child ? 'Child on the trip' : 'On the trip'));
    for (const p of plans) if (test(p.title, p.place, p.note, CATS[p.cat], tr(CATS[p.cat]), p.day && nice(p.day, { weekday: 'long', day: 'numeric', month: 'long' }))) add('plan', p.id, p.title, p.day ? nice(p.day) + (p.time ? ', ' + clock(p.time) : '') : tr('Idea without a day'));
    for (const b of bookings) if (test(b.title, b.place, b.code, b.note, BOOK[b.kind], tr(BOOK[b.kind]), b.day && nice(b.day, { weekday: 'long', day: 'numeric', month: 'long' }))) add('bookings', b.id, b.title, [b.day && nice(b.day), tr('Booking')].filter(Boolean).join(', '));
    for (const x of items) if (!readFigure(x.title) && test(x.title, ours(x.title), n(x.who))) add('lists', x.id, ours(x.title), `${tr(LISTS[x.list])}${n(x.who) ? `, ${n(x.who)}` : ''}`);
    for (const c of costs) if (test(c.kind === 'payment' ? 'paid back ' + tr('Paid back') : c.title, n(c.paidBy), n(c.to), c.amount, CATS[c.cat], tr(CATS[c.cat]))) add('spend', c.id, c.kind === 'payment' ? tr('{0} paid {1} back', n(c.paidBy), n(c.to)) : c.title, `${money(Math.round(c.amount * 100), c.cur)}, ${tr('{0} paid', n(c.paidBy) || tr('Someone'))}`);
    for (const m of chat) if (test(m.text, m.name)) add('chat', m.id, m.text, `${m.name}, ${dateIn(new Date(m.at), { day: 'numeric', month: 'short' })}`);
    for (const p of posts) if (test(p.text, p.name, p.type)) add('share', p.id, p.text || tr('Photo from {0}', p.name), `${p.name}, ${dateIn(new Date(p.at), { day: 'numeric', month: 'short' })}`, p.thumb);
  }
  box.innerHTML = out.length ? `<ul class="list news">${out.slice(0, 40).map(x => `<li><button data-do="hit" data-v="${esc(x.v)}">${goodImg(x.pic) ? `<img src="${esc(goodImg(x.pic))}" alt="">` : `<span class="round">${icon({ trip: 'today', people: 'people', plan: 'plan', spend: 'spend', share: 'share', lists: 'list', bookings: 'ticket', chat: 'chat' }[x.kind])}</span>`}<span class="grow"><b class="clip">${esc(x.title)}</b><span class="soft small">${esc(x.sub)}</span></span>${icon('go')}</button></li>`).join('')}</ul>${out.length > 40 ? `<p class="soft small">${tr('Showing the first 40. Type another word to narrow it down.')}</p>` : ''}` : `<p class="soft">${tr('Nothing found. Try fewer or other words.')}</p>`;
}
const inviteLink = (id, p, l) => `${location.origin}/#join=${pack({ i: tid, e: p.email, n: p.name, t: T().name, f: T().people[meId()]?.name || '', l })}`;
function inviteText(p, id, l) {
  const t = T(), d = (x, o) => dateIn(day(x), o, l), dates = `${d(t.start, { day: 'numeric', month: 'short' })} ${trIn(l, 'to')} ${d(t.end, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  return `${trIn(l, 'Hi {0}, you\'re in for "{1}", {2}! Plans, photos and who owes what are all here:', p.name, t.name, dates)}\n\n${store.mode === 'demo' ? trIn(l, '(your app\'s web address)') : inviteLink(id, p, l)}\n\n${trIn(l, 'Tap it, choose a password, and use this email: {0}', p.email)}`;
}
function ask(title, words, yes, fn) {
  openSheet(title, `<p style="margin-bottom:16px">${esc(words)}</p><button class="btn hot full" data-do="yes">${esc(yes)}</button><button class="btn line full" style="margin-top:10px" data-do="close">${tr('Keep it')}</button>`);
  ask.fn = fn;
}

/* ---------- what the buttons do ---------- */
function useLang(l) { setLang(l); document.documentElement.lang = lang(); document.title = tr('Our holiday'); }
const num = v => { const n = parseFloat(String(v ?? '').replace(/[,\s₹$]/g, '')); return Number.isFinite(n) ? n : NaN; };
const acts = {
  lang(v) { useLang(v); keep.set('lang', lang()); store.saveLang?.(lang()); closeSheet(); draw(); if (tab === 'search' && $('sites')) $('sites').innerHTML = sites(); },
  inviteIn(v) { const [id, l] = v.split('|'); forms.invite(id, null, l); },
  show(v) { listShow = v; draw(); },
  tick(v) { const x = data.items.find(i => i.id === v); return store.update(tid, 'items', v, { done: !x.done }); },
  take: v => store.update(tid, 'items', v, { who: meId() }),
  binItem: v => ask(tr('Delete this from the list?'), tr('It goes for everyone on the trip. The log keeps it, so anyone can put it back.'), tr('Delete'), () => store.remove(tid, 'items', v)),
  binBooking: v => ask(tr('Delete this booking?'), tr('The booking and its tickets go for everyone on the trip, and from every phone the next time it opens the trip. They can\'t be brought back.'), tr('Delete'), () => store.dropBooking(tid, v)),
  async copyCode(v) { const b = data.bookings.find(x => x.id === v); try { await navigator.clipboard.writeText(b.code); toast(tr('Copied.')); } catch { toast(b.code); } },
  file: openFile, seeBill,
  zoom(_, b) { const p = b.closest('.paper'), at = (p.scrollTop + p.clientHeight / 2) / p.scrollHeight; p.classList.toggle('near'); p.scrollTop = at * p.scrollHeight - p.clientHeight / 2; },
  dropBill(v) { slip.drop.push(v); drawSlips(); },
  unsnap(v) { slip.add = slip.add.filter(x => x.id !== v); drawSlips(); },
  home() { first = false; invited = null; go(null); }, open: v => go(v),
  tab(v) { closeSheet(); if (v !== 'log') closeDiary(); else if (tab !== 'log') above = tab; if (v === 'search' && look) look.kind = ''; tab = v; draw(); if (v === 'chat') toEnd(); else window.scrollTo(0, 0); },
  later() { nextAt++; draw(); },
  toDay(v) { const has = data.plans.some(p => p.day === v); acts.tab('plan'); if (has) $('d-' + v)?.scrollIntoView?.({ block: 'start' }); else forms.planForm(); if (!has && $('p-day')) $('p-day').value = v; },
  keepsake,
  up() { if (tab === 'search' && look?.kind) acts.kind(''); else acts.tab(tab === 'log' ? above : 'today'); }, // one step back
  moneyLog() { closeDiary(); openDiary(); diary.kind = 'costs'; acts.tab('log'); },
  logKind(v) { diary.kind = v; draw(); }, moreLog() { openDiary(diary.n + 120); draw(); },
  putBack: async v => { const e = diary.list.find(x => x.id === v); await store.restore(tid, e.coll, e.ref, e.was); toast(tr(e.coll === 'costs' ? 'Back again. The split is updated.' : e.coll === 'items' ? 'Back on the list.' : 'Back in our plans.')); },
  topic(v) { look.topic = look.topic === v ? '' : v; look.more = 1; $('sites').innerHTML = sites(); },
  moreSpots() { look.more++; $('sites').innerHTML = sites(); },
  async addSpot(v) {
    const x = book.items.find(i => i.id === v); if (!x || planned(x)) return;
    await store.add(tid, 'plans', { title: inOurs(x, 'name'), day: '', time: '', place: inOurs(x, 'town'), cat: x.kind === 'eat' || x.kind === 'drink' ? 'food' : 'fun', link: mapUrl(x), price: 0, note: `${inOurs(x, 'text')}${x.text ? ' ' : ''}(${x.from}, CC BY-SA 4.0)`, votes: [meId()] });
    toast(tr('Added to our ideas. Everyone can vote on it now.'));
  },
  async hit(v) {
    const [t, kind, id] = v.split('|'), open = () => {
      closeDiary(); tab = kind === 'trip' ? 'today' : kind; draw(); window.scrollTo(0, 0);
      if (kind === 'plan' && data.plans.some(p => p.id === id)) forms.planForm(id);
      if (kind === 'chat') showLine(id);
      if (kind === 'lists' && data.items.some(p => p.id === id)) forms.itemForm(id);
      if (kind === 'spend') { const c = data.costs.find(x => x.id === id); if (c && c.kind !== 'payment') forms.costForm(id); }
      if (kind === 'share') { const show = () => { if (goodImg(data.posts.find(p => p.id === id)?.thumb)) acts.view(id); }; if (data.posts.some(p => p.id === id)) show(); else acts.older().then(show).catch(() => {}); }
    };
    closeSheet(); if (t === tid && data?.trip) return open(); first = false; go(t); if (data?.trip) open(); else then = open;
  },
  reset: () => ask(tr('Start over?'), tr('This clears your changes and brings back the sample trip.'), tr('Start over'), () => { store.reset(); tab = 'today'; go('sample'); }),
  close: () => { if (viewer.open) return viewer.close(); closeSheet(); }, yes: async () => { const f = ask.fn; closeSheet(); await f?.(); },
  door(v) { doorMail = $('d-email')?.value || ''; doorMode = v; draw(); },
  signOut: async () => { closeSheet(); await store.signOut(); location.reload(); },
  resend: async () => { await store.resend(); toast(tr('Sent. Give it a minute.')); },
  recheck: async () => { if (!await store.recheck()) toast(tr('Not confirmed yet. Open the link in the email first.')); },
  async vote(v) {
    const p = data.plans.find(x => x.id === v), me = meId(), on = !(p.votes || []).includes(me), grown = adults();
    if (on && (p.nos || []).includes(me)) await store.mark(tid, 'plans', v, 'nos', me, false);
    await store.mark(tid, 'plans', v, 'votes', me, on);
    if (on && grown.length > 2 && grown.every(a => a === me || (p.votes || []).includes(a))) { confetti(); toast(tr('Everyone\'s in for {0}!', p.title)); }
  },
  pass: v => store.mark(tid, 'plans', v, 'nos', meId(), true),
  doToday(v) { const p = data.plans.find(x => x.id === v); return store.update(tid, 'plans', v, { day: today() }).then(() => toast(tr('{0} is on for today.', p.title))); },
  play, turn: v => turn(+v), shut, again() { film.at = 0; showPage(); }, hold() { film.on = !film.on; showPage(); },
  when(v) { closeSheet(); store.setWhen(v); tab = 'today'; nextAt = 0; since = store.seen(tid); talkSeen = since || 0; draw(); window.scrollTo(0, 0); },
  peek(_, b) { const i = $('d-pass'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.textContent = tr(show ? 'Hide' : 'Show'); },
  tipDone() { keep.set('tip-home', '1'); draw(); },
  async older() { old = await store.allPosts(tid); data = sortLooks(withOld(data)); draw(); },
  heart(v) { const p = data.posts.find(x => x.id === v), me = meId(); return store.mark(tid, 'posts', v, 'hearts', me, !(p.hearts || []).includes(me)); },
  kind(v) { closeSheet(); Object.assign(lookNow(), { kind: v, q: '', topic: '', more: 1 }); tab = 'search'; draw(); window.scrollTo(0, 0); },
  undoPay: v => ask(tr('Undo this payment?'), tr('The debt opens again.'), tr('Undo'), () => store.remove(tid, 'costs', v)),
  binPlan: v => ask(tr('Delete this plan?'), tr('It goes for everyone on the trip. The log keeps it, so anyone can put it back.'), tr('Delete'), () => store.remove(tid, 'plans', v)),
  binCost: v => ask(tr('Delete this cost?'), tr(billsOf(data.costs.find(c => c.id === v)).length ? 'Everyone\'s balance changes. Anyone can put the cost back from the log, but the bill photo goes for good.' : 'Everyone\'s balance changes. The log keeps it, so anyone can put it back.'), tr('Delete'), () => store.remove(tid, 'costs', v)),
  binPost: v => ask(tr('Delete this post?'), tr('It goes for everyone on the trip and can\'t be brought back. The log says who deleted it.'), tr('Delete'), () => store.remove(tid, 'posts', v, data.posts.find(p => p.id === v)?.type === 'photo')),
  binTrip: v => ask(tr('Delete the whole trip?'), tr('It closes for everyone on it. Nothing is lost: anyone who was on it can bring it back from "Deleted trips".'), tr('Delete trip'), async () => { await store.deleteTrip(v); window.scrollTo(0, 0); toast(tr('Trip deleted. Anyone who was on it can bring it back.')); }),
  async bringBack() { await store.restoreTrip(tid); tab = 'today'; closeDiary(); window.scrollTo(0, 0); toast(tr('The trip is back, for everyone.')); },
  binForGood: () => ask(tr('Delete it for good?'), tr('Its plans, costs, photos, tickets, bills and chat go for everyone and can\'t be brought back. Only the log stays.'), tr('Delete for good'), () => store.clearTrip(tid)),
  async backOn(v) {
    const e = diary.list.find(x => x.id === v), b = personBack(e, diary.list); if (!b) return;
    await (b.was ? store.editPerson(tid, b.pid, b.next) : store.addPerson(tid, b.pid, b.next)); toast(tr(b.next.email ? '{0} can open the trip again.' : '{0} is back on the trip.', b.next.name));
  },
  olderTalk() { openTalk(talk.n + 100); },
  talkMenu(v) {
    const m = talk.list.find(x => x.id === v); if (!m) return;
    openSheet(tr('Message'), `<p class="msg" style="margin-bottom:14px">${esc(m.text)}</p><button class="btn full" data-do="copyTalk" data-v="${esc(v)}">${tr('Copy message')}</button><button class="btn bad full" style="margin-top:10px" data-do="binTalk" data-v="${esc(v)}">${tr('Delete message')}</button>`);
  },
  async hotels() {
    const s = readLook(), key = innKey(s), mine = inn = { key, state: 'busy', got: null, more: 1, bad: '' }, show = () => { if (inn === mine && tab === 'search' && look?.kind === 'stay' && $('sites')) $('sites').innerHTML = sites(); }; show();
    try { mine.got = await store.hotels(s, T().main, { ask: askHotels, at: SERVICE }); mine.state = 'ready'; } catch (e) { mine.bad = e.message; mine.state = 'bad'; }
    show();
  },
  moreHotels() { inn.more++; $('sites').innerHTML = sites(); },
  async keepHotel(v) {
    const h = inn.got?.hotels.find(x => x.id === v), g = inn.got, s = readLook(); if (!h || inIdeas(h)) return;
    const seen = tr(g.sample ? 'Made-up price for {0} to {1}, {2}.' : g.test ? 'Test price from Nuitee for {0} to {1}, {2}. It may not be real.' : 'Price from Nuitee for {0} to {1}, {2}.', nice(s.start), nice(s.end), many(Math.min(s.rooms, s.adults), '{0} room', '{0} rooms')), day = tr('Seen on {0}.', nice(clockIn(null, g.at).date));
    await store.add(tid, 'plans', { title: h.name, day: '', time: '', place: h.area, cat: 'stay', link: '', price: Math.round(h.total), note: `${seen} ${day} ${h.free && h.until ? tr('Free to cancel until {0}.', lastMoment(h.until, s.place)) : h.free ? tr('Free to cancel. Ask until when.') : tr('No free cancelling at this price.')}`, votes: [meId()] });
    if ($('sites')) $('sites').innerHTML = sites(); toast(tr('Added to our ideas. Everyone can vote on it now.'));
  },
  async copyPlace(v) { try { await navigator.clipboard.writeText(v); toast(tr('Copied.')); } catch { toast(v); } },
  placeIs(v) { placed(v); $('look-place').value = v; if (look.kind === 'fun') askGuide(); $('sites').innerHTML = sites(); },
  async copyTalk(v) { try { await navigator.clipboard.writeText(talk.list.find(x => x.id === v).text); closeSheet(); toast(tr('Copied.')); } catch { toast(tr('Press and hold the message to copy it.')); } },
  binTalk: v => ask(tr('Delete this message?'), tr('It goes for everyone and can\'t be brought back. The log says who deleted it, not what it said.'), tr('Delete'), () => { const m = talk.list.find(x => x.id === v); return m && store.unsay(tid, m); }),
  binPerson(v) {
    const p = T().people[v], used = data.costs.some(c => c.paidBy === v || c.to === v || sharesOf(c)[v]);
    ask(tr('Remove {0}?', p.name), used ? tr('{0} is in some costs, so the name stays in the split, but they can no longer open the trip.', p.name) + ' ' + tr('Anyone on the trip can put them back from the log.') : tr('They can no longer open the trip.') + ' ' + tr('Anyone on the trip can put them back from the log.'), tr('Remove'), () => {
      return store.removePerson(tid, v, used);
    });
  },
  async copy() { try { await navigator.clipboard.writeText($('inv').textContent); toast(tr('Copied.')); } catch { toast(tr('Press and hold the message to copy it.')); } },
  async view(v) {
    const p = data.posts.find(x => x.id === v);
    viewer.className = ''; viewer.innerHTML = `<div class="row"><p class="grow"><b>${esc(p.name)}</b></p><button class="icon" data-do="close" aria-label="${tr('Close')}">${icon('close')}</button></div><img src="${esc(goodImg(p.thumb))}" alt="${esc(p.text || tr('Photo'))}"><div class="row"><p>${esc(p.text)}</p></div>`;
    viewer.showModal();
    const src = goodImg(await store.photo(tid, p)); if (src && viewer.open) viewer.querySelector('img').src = src;
  },
  ...forms,
};

const saves = {
  none() {},
  look() { document.activeElement?.blur?.(); },
  find() { $('find-q')?.blur(); },
  async door(f) {
    const mail = f.email.trim().toLowerCase();
    if (doorMode === 'forgot') { await store.forgot(mail); doorMail = mail; doorMode = 'in'; draw(); return toast(tr('If that email has a login, the link is on its way.')); }
    await (doorMode === 'up' ? store.signUp(f.name.trim(), mail, f.password) : store.signIn(mail, f.password));
  },
  async trip(f, id, el) {
    const rate = num(f.rate || 1), budget = f.budget ? num(f.budget) : 0;
    if (f.end < f.start) throw new Error('The last day has to be after the first day.');
    if (!(rate > 0)) throw new Error('Type the exchange rate as a number.');
    if (!(budget >= 0)) throw new Error('Type the budget as a number, or leave it empty.');
    const t = { name: f.name.trim(), place: f.place.trim(), start: f.start, end: f.end, rate, budget };
    if (f.main) Object.assign(t, { main: f.main, other: f.other === f.main ? '' : f.other });
    if (id) await store.updateTrip(id, t);
    else { first = false; const nid = await store.createTrip({ ...t, owner: user.uid, emails: [user.email], people: { [newId()]: { name: f.me.trim(), email: user.email } }, at: Date.now() }); tab = 'today'; go(nid); }
    if (showing(el)) closeSheet();
  },
  async plan(f, id) {
    const link = f.link.trim(), price = f.price ? num(f.price) : 0;
    if (link && !goodUrl(link)) throw new Error('The link has to start with https://');
    if (!(price >= 0)) throw new Error('Type the price as a number, or leave it empty.');
    const p = { title: f.title.trim(), day: f.day, time: f.time, place: f.place.trim(), cat: f.cat, link, price, note: f.note.trim() };
    if (!p.title) throw new Error('Give it a name.');
    await (id ? store.update(tid, 'plans', id, { ...p, done: !!f.done }) : store.add(tid, 'plans', { ...p, votes: [meId()] }));
    if (tab !== 'plan' && tab !== 'today') tab = 'plan';
    closeSheet(); draw();
  },
  async cost(f, id, el) {
    const amount = num(f.amount), among = [...el.querySelectorAll('[name=in]:checked')].map(i => i.value), t = T();
    if (!(amount > 0)) throw new Error('Type how much it was.');
    if (!among.length) throw new Error('Tick at least one person to split it with.');
    let parts = null;
    if (f.uneven) {
      parts = {};
      for (const i of among) { const n = num(el.querySelector(`[data-part="${i}"]`).value || 0); if (!(n >= 0)) throw new Error('Type each amount as a number.'); if (n) parts[i] = n; }
      const sum = Object.values(parts).reduce((a, b) => a + b, 0);
      if (Math.abs(sum - amount) > 0.005) throw new Error(tr('The amounts add up to {0}, but the cost is {1}.', money(Math.round(sum * 100), f.cur), money(Math.round(amount * 100), f.cur)));
    }
    const old = data.costs.find(c => c.id === id);
    const c = { kind: 'cost', title: f.title.trim(), amount, cur: f.cur, rate: f.cur === t.main ? 1 : old?.cur === f.cur ? old.rate : t.rate, cat: f.cat, day: f.day, paidBy: f.paidBy, among, parts };
    const mine = slip; await Promise.all(mine.add.map(x => x.ready)); // a photo may still be getting ready
    await store.saveCost(tid, id, c, mine.add.map(({ id, type, bytes, small }) => ({ id, type, bytes, small })), mine.drop);
    if (showing(el)) closeSheet();
  },
  async person(f, id, el) {
    const t = T(), name = f.name.trim(), child = !!f.child, old = t.people[id], locked = id && id === meId(), email = locked ? old.email : child ? '' : (f.email || '').trim().toLowerCase();
    if (!name) throw new Error('Type a name.');
    if (email && Object.entries(t.people).some(([i, p]) => i !== id && p.email === email)) throw new Error('Someone on this trip already has that email.');
    const p = { name, email }; if (child) { p.child = true; const a = parseInt(f.age); if (a >= 0 && a < 18) p.age = a; }
    if (!id) { const nid = newId(); await store.addPerson(tid, nid, p); if (!showing(el)) return; closeSheet(); return email ? forms.invite2(nid) : undefined; }
    await store.editPerson(tid, id, p);
    if (showing(el)) closeSheet();
  },
  async item(f, id, el) {
    const title = f.title.trim(); if (!title) return toast(tr('Type something first.'));
    if (!el.querySelector('[name=who]')) { el.reset(); el.querySelector('[name=title]').blur(); await store.add(tid, 'items', { title, list: id, who: '', done: false }); return draw(); }
    await store.update(tid, 'items', id, { title, list: f.list, who: f.who, done: !!f.done }); closeSheet();
  },
  async figure(f, i) {
    const title = figureWords(ROWS.map((_, k) => +f['f' + k] || 0)), was = data.looks[i]; closeSheet();
    if (was) { if (figureWords(was.n) !== title) await store.update(tid, 'items', was.id, { title }); } else await store.add(tid, 'items', { title, list: 'do', who: i, done: true });
    nextAt = 0;
  },
  async goa(f, id, el) {
    const pick = [...el.querySelectorAll('[name=pick]:checked')]; if (!pick.length) throw new Error('Tick at least one thing.');
    for (const i of pick) { const p = GOAPLAN.find(x => x.id === i.value); await store.add(tid, 'plans', { title: tr(p.title), day: i.dataset.day, time: p.time, place: '', cat: p.cat, link: '', price: 0, note: p.note ? tr(p.note) : '', votes: [meId()] }); }
    closeSheet(); nextAt = 0; toast(many(pick.length, '{0} plan added.', '{0} plans added.')); if (!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) confetti();
  },
  async ready(f, list, el) {
    const pick = [...el.querySelectorAll('[name=pick]:checked')].map(i => i.value); if (!pick.length) throw new Error('Tick at least one thing.');
    for (const title of pick) await store.add(tid, 'items', { title, list, who: '', done: false });
    closeSheet(); toast(many(pick.length, '{0} thing added.', '{0} things added.'));
  },
  async booking(f, id, el) {
    const b = data.bookings.find(x => x.id === id), picked = [...(el.querySelector('[type=file]')?.files || [])], drop = [...el.querySelectorAll('[name=drop]:checked')].map(i => i.value), link = f.link.trim(), btn = el.querySelector('.btn.hot');
    if (!f.title.trim()) throw new Error('Give it a name.');
    if (link && !goodUrl(link)) throw new Error('The link has to start with https://');
    if (f.day2 && f.day && f.day2 < f.day) throw new Error('The end has to be after the start.');
    if ([f.title, f.code, f.note].some(private1)) throw new Error('That looks like an Aadhaar or card number. Please leave it out, because everyone on the trip can see this.');
    const have = Object.keys(b?.files || {}).filter(k => !drop.includes(k)); if (have.length + picked.length > 6) throw new Error('A booking can hold up to 6 files.');
    const files = []; for (const [i, file] of picked.entries()) { if (picked.length > 1) btn.textContent = tr('Getting {0} of {1} ready', i + 1, picked.length); files.push({ ...await ticket(file), id: newId() }); }
    await store.saveBooking(tid, id, { kind: f.kind, title: f.title.trim(), day: f.day, time: f.time, day2: f.day2, time2: f.time2, place: f.place.trim(), code: f.code.trim(), phone: f.phone.trim(), link, note: f.note.trim() }, files, drop);
    if (showing(el)) closeSheet(); if (tab !== 'today') tab = 'bookings'; draw();
  },
  async pay(f, id, el) {
    const [from, to] = id.split('|'), amount = num(f.amount); if (!(amount > 0)) throw new Error('Type how much was paid.');
    await store.add(tid, 'costs', { kind: 'payment', title: 'Settling up', cat: 'other', amount, cur: T().main, rate: 1, day: f.day, paidBy: from, to });
    if (showing(el)) closeSheet(); setTimeout(() => { if (data?.trip && !settle(balances(data.costs)).length) confetti(); }, 300);
  },
  chat(f) {
    const el = $('chat-text'), text = f.text.trim(); el.value = ''; el.focus(); if (!text) return;
    toEnd(); return store.say(tid, { text, pid: meId(), name: T().people[meId()].name });
  },
  async say(f) { const text = f.text.trim(); if (!text) return toast(tr('Type something first.')); $('say-text').value = ''; $('say-text').blur(); await store.add(tid, 'posts', { type: 'thought', text, pid: meId(), name: T().people[meId()].name, hearts: [] }); draw(); },
  async photo(f, mission, el) {
    const files = [...el.querySelector('[type=file]').files].slice(0, 20), btn = el.querySelector('.btn'), before = Object.values(found(data.posts)).filter(x => x.length).length;
    if (!files.length) throw new Error('Choose a photo first.');
    let bad = 0;
    for (const [i, file] of files.entries()) {
      if (files.length > 1) btn.textContent = tr('Getting {0} of {1} ready', i + 1, files.length);
      let img; try { img = await shrink(file); } catch (e) { if (files.length === 1) throw e; bad++; continue; }
      await store.addPhoto(tid, { type: 'photo', text: i ? '' : f.text.trim(), pid: meId(), name: T().people[meId()].name, hearts: [], ...(mission ? { mission } : {}) }, img);
    }
    if (bad === files.length) throw new Error('Those files could not be opened as photos.');
    if (showing(el)) closeSheet();
    const n = Object.values(found(data.posts)).filter(x => x.length).length;
    if (mission && n > before) { confetti(); toast(n === 9 ? tr('All nine found! What a team.') : tr('Found it! {0} of 9.', n)); }
    else toast(bad ? tr('Posted {0}. {1} could not be opened.', files.length - bad, bad) : files.length > 1 ? tr('{0} photos posted.', files.length) : tr('Photo posted.'));
  },
};
forms.invite2 = id => { if (T().people[id]) forms.invite(id); };

function each() { // the line under "Split between"
  const f = sheet.querySelector('[data-form=cost]'); if (!f) return;
  const el = f.elements, uneven = el.namedItem("uneven").checked, on = [...f.querySelectorAll('[name=in]:checked')].map(i => i.value), n = num(el.namedItem("amount").value), cur = el.namedItem("cur").value;
  f.querySelectorAll('[data-part]').forEach(i => { i.hidden = !uneven || !on.includes(i.dataset.part); });
  if (uneven) { const sum = on.reduce((s, i) => s + (num(f.querySelector(`[data-part="${i}"]`).value) || 0), 0), left = Math.round((n - sum) * 100); $('each').textContent = !(n > 0) ? '' : left ? tr(left > 0 ? '{0} still to share out' : '{0} too much', money(Math.abs(left), cur)) : tr('Adds up.'); }
  else $('each').textContent = n > 0 && on.length ? tr('{0} each', money(Math.round(n * 100 / on.length), cur)) : '';
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  if (e.target === sheet) return closeSheet();
  const b = e.target.closest('[data-do]'); if (!b) return;
  e.preventDefault();
  try { await acts[b.dataset.do](b.dataset.v, b); } catch (x) { console.error(x); toast(tr(x.message)); }
});
document.addEventListener('submit', async e => {
  const f = e.target; if (!f.dataset.form) return;
  e.preventDefault(); if (f.dataset.busy) return;
  const btn = f.querySelector('button:not([type=button])'), err = f.querySelector('.err'); f.dataset.busy = 1;
  if (btn) btn.disabled = true; if (err) err.textContent = '';
  try { await saves[f.dataset.form](Object.fromEntries(new FormData(f)), f.dataset.id, f); }
  catch (x) { if (err) err.textContent = tr(x.message); else toast(tr(x.message)); }
  finally { delete f.dataset.busy; if (btn) btn.disabled = false; }
});
document.addEventListener('input', e => {
  const f = e.target.form;
  if (f?.dataset.form === 'look' && look) { if (e.target.name === 'place') { placed(e.target.value); if (look.kind === 'fun') askGuide(700); } else { look[e.target.name] = e.target.value; look.more = 1; if (e.target.name === 'to') look.ownTo = 1; } $('sites').innerHTML = sites(); }
  if (f?.dataset.form === 'figure') refigure(f);
  if (f?.dataset.form === 'find') hits();
  if (f?.dataset.form === 'cost') each();
  if (e.target.id === 'ph-file') { const n = e.target.files.length; $('ph-words').textContent = n ? tr(n === 1 ? '{0} photo ready' : '{0} photos ready', n) : tr('Take or choose photos'); }
  if (e.target.id === 'c-snap' || e.target.id === 'c-pick') { const l = [...e.target.files]; if (l.length) snapped(l); }
  if (e.target.id === 'b-file') { const n = e.target.files.length; $('tk-words').textContent = n ? many(n, '{0} file ready', '{0} files ready') : tr('Add a photo, screenshot or PDF'); }
  if (e.target.id === 'n-child') { $('n-age-row').hidden = !e.target.checked; $('n-email-row').hidden = e.target.checked; }
  if (e.target.id === 't-main' || e.target.id === 't-other') $('rate-words').textContent = rateWords($('t-other').value, $('t-main').value);
});

document.addEventListener('keydown', e => { if (e.target.id === 'chat-text' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); } });

/* ---------- start ---------- */
let later = false;
function fresh() { // new data came in: don't pull the page from under someone who is typing
  const a = document.activeElement;
  if (a && app.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { later = true; return; }
  const y = window.scrollY; draw(); window.scrollTo(0, y);
}
document.addEventListener('focusout', () => setTimeout(() => { if (later && !app.contains(document.activeElement)) { later = false; fresh(); } }, 200));
let old = null; // posts beyond the newest 150, once someone asked for them
const withOld = d => { if (!old || !d.trip) return d; const have = new Set(d.posts.map(p => p.id)); return { ...d, posts: [...d.posts, ...old.filter(p => !have.has(p.id))], more: false }; };
function go(id) { nextAt = 0;
  old = null; then = null; closeDiary(); closeTalk(); stopTrip?.(); stopTrip = null; tid = id; data = null; look = null;
  if (!id) { tab = 'today'; since = null; }
  draw(); window.scrollTo(0, 0);
  if (id) { const k = 'seen-' + id, was = store.seen ? store.seen(id) : +keep.get(k); since = was || null; keep.set(k, now()); talkSeen = +keep.get('chat-' + id) || (store.seen ? store.seen(id) || 0 : 0); openTalk(); }
  if (id) stopTrip = store.watchTrip(id, d => { data = sortLooks(withOld(d)); if (data.trip && away(data.trip)) { if (sheet.open && app.kind === 'trip') closeSheet(); } else keepPlace(); fresh(); if (then && data.trip) { const f = then; then = null; f(); } }, e => { if (tid === id) { go(null); toast(tr(e.message)); } });
}
// Remember the trip and page, so a refresh or a new version comes back to the same spot.
function keepPlace() { try { sessionStorage.setItem('place', JSON.stringify([tid, tab])); } catch { /* fine without */ } }
function firstTrip() { // straight into the trip: the one from the invite, the one that was open, or the only one
  let was = []; try { was = JSON.parse(sessionStorage.getItem('place')) || []; } catch { /* none */ }
  const has = id => id && trips.some(t => t.id === id);
  if (has(invited?.i)) { const i = invited.i; invited = null; try { sessionStorage.removeItem('invite'); } catch { /* fine */ } return go(i); }
  if (has(was[0])) { if (TABS.some(t => t[0] === was[1]) || ROOMS.includes(was[1])) tab = was[1]; return go(was[0]); }
  if (trips.length === 1) return go(trips[0].id);
}
async function begin() {
  store = firebaseConfig ? (await import('./cloud-store.js')).cloudStore(firebaseConfig, globalThis.HOLIDAY_TEST) : (await import('./demo-store.js')).demoStore();
  store.onError = e => toast(tr(e.message)); store.onKept = () => { if (tid && data && (tab === 'bookings' || tab === 'today')) fresh(); };
  useLang(keep.get('lang') || (/^mr\b/i.test(navigator.language || '') ? 'mr' : 'en'));
  readInvite();
  store.start(u => {
    if (user && !u) { stopTrip?.(); stopTrip = null; closeDiary(); closeTalk(); bin = []; tid = data = null; tab = 'today'; doorMode = 'in'; closeSheet(); shut(); try { sessionStorage.removeItem('place'); } catch { /* fine */ } }
    if (u && user && u.uid === user.uid && u.verified === user.verified && (stopTrips || !u.verified)) { user = u; return; }
    user = u; stopTrips?.(); stopTrips = null; trips = null;
    if (u && !u.verified && store.mode === 'cloud') watchMail();
    first = true;
    if (u && (store.mode === 'demo' || u.verified)) store.readLang?.().then(l => { if (l && l !== lang()) { useLang(l); keep.set('lang', l); if (!sheet.open) draw(); } else if (!l && keep.get('lang')) store.saveLang(lang()); }).catch(() => {});
    if (u && (store.mode === 'demo' || u.verified)) stopTrips = store.watchTrips(all => { const t = trips = all.filter(x => !away(x)); bin = all.filter(away).sort((a, b) => (b.gone?.at || 0) - (a.gone?.at || 0)); if (!tid && t.length && (first || invited)) { first = false; if (store.mode === 'cloud') firstTrip(); } if (!tid) fresh(); }, e => toast(tr(e.message)));
    if (store.mode === 'demo') go(trips?.some(t => t.id === 'sample') ? 'sample' : null); else if (!tid) draw();
  });
  setInterval(() => { if (tid && data && !document.hidden) fresh(); }, 6e4); // the clock, the sky and "next up" move on
  window.addEventListener('hashchange', () => { readInvite(); if (!user) draw(); else if (invited && trips) firstTrip(); });
  for (const e of ['online', 'offline']) window.addEventListener(e, () => { if (user) fresh(); });
  if (store.mode === 'cloud' && !globalThis.HOLIDAY_TEST) newVersions();
}

/* ---------- new versions ---------- */
// sw.js keeps a copy of the app on the phone, so it opens without a signal. When a newer version is
// online the phone fetches it quietly, then this page swaps over as soon as nobody is in the middle of something.
function newVersions() {
  const sw = navigator.serviceWorker; if (!sw) return;
  let had = !!sw.controller;
  sw.addEventListener('controllerchange', () => { if (!had) { had = true; return; } swap(); });
  sw.register('sw.js').then(reg => {
    const look = () => reg.update().catch(() => {}); let last = Date.now();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 6e4) { last = Date.now(); look(); } });
    setInterval(look, 18e5);
  }).catch(e => console.error(e));
}
function swap() {
  const a = document.activeElement, midway = sheet.open || story.open || viewer.open || /^(INPUT|TEXTAREA|SELECT)$/.test(a?.tagName || '') || $('say-text')?.value || $('chat-text')?.value;
  if (midway) return setTimeout(swap, 3000);
  keepPlace(); location.reload();
}
begin().catch(e => { console.error(e); app.innerHTML = `<p class="wait">${tr('The app could not start. Check your connection and reload the page.')}</p>`; });
document.addEventListener('keydown', e => { if (!film) return; if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
story.addEventListener('close', () => { if (film) shut(); });
