// The trip's log: what each entry holds, and how it reads. In the online version firestore.rules
// checks every entry against the change it was saved with.
import { tr } from './words.js';
import { readFigure } from './village.js';
const pick = (o, skip) => Object.fromEntries(Object.entries(o).filter(([k, v]) => !skip.includes(k) && v !== undefined));
// A plan or cost as the log keeps it: without taps and without the pointer to the log itself.
export const bare = o => pick(o, ['id', 'votes', 'nos', 'last', 'log', 'sample']);
// For a photo or thought the log keeps only what kind it was, whose and from when. Never its words.
export const brief = p => ({ type: p.type, pid: p.pid, at: p.at });
export const details = t => ({ name: t.name, place: t.place, start: t.start, end: t.end, main: t.main, other: t.other || '', rate: t.rate, budget: t.budget || 0 });
// For a booking it keeps what it was, never the code, note, phone, link or tickets.
export const card = b => ({ kind: b.kind, title: b.title, day: b.day || '' });
// For a chat message only whose it was and from when.
export const said1 = m => ({ pid: m.pid, at: m.raw ?? m.at });
export const snap = (coll, o) => coll === 'posts' ? brief(o) : coll === 'bookings' ? card(o) : bare(o);
export const differs = (a, b) => JSON.stringify(a ?? null) !== JSON.stringify(b ?? null);
const sorted = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v;
// which parts of a booking changed, by name only
export const touched = (a, b) => [...new Set([...Object.keys(bare(a)), ...Object.keys(bare(b))])].filter(k => differs(sorted(a[k]), sorted(b[k]))).sort();

export const KINDS = { all: 'Everything', costs: 'Money', plans: 'Plans', items: 'Lists', bookings: 'Bookings', people: 'People', posts: 'Photos', chat: 'Chat' };
export const inKind = (e, k) => k === 'all' || e.coll === k || (k === 'people' && e.coll === 'trip');
const PARTS = { kind: 'Kind', title: 'Name', day: 'Day', time: 'Time', day2: 'End', time2: 'End', place: 'Where', code: 'Booking code', phone: 'Phone', link: 'Link', note: 'Note', files: 'Tickets' };

// f holds the app's own ways of writing things: cash(cost), money(n, cur), me(person id), name(person id), day(iso), clock(time), cats, title(list words), books, lists.
export function tell(e, f, back) {
  const { act, coll } = e, was = e.was || {}, now = e.now || {}, o = act === 'delete' ? was : now, lines = [];
  const say = (label, a, b, show = v => v) => { if (differs(a || '', b || '')) { const to = b || b === 0 ? show(b) : tr('empty'); lines.push(a || a === 0 ? tr('{0}: {1}, was {2}', tr(label), to, show(a)) : tr('{0}: {1}', tr(label), to)); } };
  const N = i => f.me(i) ? tr('you') : f.name(i), from = i => f.me(i) ? tr('you|from') : tr('{0}|from', f.name(i)), to = i => f.me(i) ? tr('you|to') : tr('{0}|to', f.name(i));
  const out = (key, ...a) => ({ words: tr(key, ...a), lines });
  if (coll === 'trip') {
    if (act === 'add') return out('started the trip');
    if (act !== 'edit') return out(act === 'back' ? 'brought the trip back' : act === 'purge' ? 'deleted the trip for good' : 'deleted the trip');
    say('Name', was.name, now.name); say('Place', was.place, now.place); say('First day', was.start, now.start, f.day); say('Last day', was.end, now.end, f.day);
    say('Budget', was.budget, now.budget, n => f.money(n, now.main)); say('Money in', was.main, now.main); say('Also paying in', was.other, now.other);
    if (was.rate !== now.rate) lines.push(tr('{0}: {1}, was {2}', tr('Rate'), now.rate, was.rate));
    return out('changed the trip');
  }
  if (coll === 'people') {
    if (act === 'add') return out(back ? 'put {0} back on the trip' : 'added {0}', now.name);
    if (act === 'delete') { if (e.now) lines.push(tr('The name stays in the cost split')); return out('removed {0}', was.name); }
    say('Name', was.name, now.name); say('Login email', was.email, now.email); say('Age', was.age, now.age);
    if (!!was.child !== !!now.child) lines.push(tr(now.child ? 'Now marked as a child' : 'No longer marked as a child'));
    return out(back ? 'put {0} back on the trip' : 'changed {0}', was.name);
  }
  if (coll === 'posts') {
    const photo = o.type === 'photo'; if (act === 'add') return out(photo ? 'posted a photo' : 'posted a thought');
    return o.pid !== e.pid ? out(photo ? 'deleted a photo by {0}' : 'deleted a thought by {0}', N(o.pid)) : out(photo ? 'deleted a photo' : 'deleted a thought');
  }
  if (coll === 'chat') { lines.push(tr('Sent {0}', f.when(was.at))); return o.pid !== e.pid ? out('deleted a chat message by {0}', N(o.pid)) : out('deleted a chat message'); }
  if (coll === 'items') {
    if (readFigure(o.title)) return o.who === e.pid ? out('picked a figure') : out('picked a figure for {0}', N(o.who));
    const t = f.title(o.title);
    if (act === 'add') return out(back ? 'put "{0}" back on the list' : 'added "{0}" to the list', t);
    if (act === 'delete') return out('deleted "{0}" from the list', t);
    if (was.title !== now.title) say('Name', was.title, now.title, f.title);
    if (was.list !== now.list) say('List', was.list, now.list, v => f.lists[v] || v);
    if ((was.who || '') !== (now.who || '')) lines.push(!now.who ? tr('Nobody has it now') : tr('{0} has it now', N(now.who)));
    if (!!was.done !== !!now.done) { if (!lines.length) return out(now.done ? 'ticked off "{0}"' : 'unticked "{0}"', t); lines.push(tr(now.done ? 'Ticked off' : 'Unticked')); }
    return out('changed "{0}" on the list', f.title(was.title));
  }
  if (coll === 'bookings') {
    if (act === 'add') { if (o.day) lines.push(f.day(o.day)); return out('added the booking "{0}"', o.title); }
    if (act === 'delete') return out('deleted the booking "{0}"', o.title);
    say('Kind', was.kind, now.kind, v => f.books[v] || v); say('Name', was.title, now.title); say('Day', was.day, now.day, f.day);
    const rest = [...new Set((now.touched || []).filter(k => PARTS[k] && !['kind', 'title', 'day'].includes(k)).map(k => tr(PARTS[k])))]; if (rest.length) lines.push(tr('Also changed: {0}', rest.join(', ')));
    return out('changed the booking "{0}"', was.title);
  }
  if (coll === 'costs' && o.kind === 'payment') {
    const a = [f.cash(o), from(o.paidBy), to(o.to)];
    return act === 'add' ? out(back ? 'marked {0} from {1} to {2} as paid again' : 'marked {0} from {1} to {2} as paid', ...a) : out(act === 'delete' ? 'took back the payment of {0} from {1} to {2}' : 'changed the payment of {0} from {1} to {2}', ...a);
  }
  if (coll === 'costs') {
    const has = x => Object.keys(x.bills || {}), came = has(now).filter(k => !has(was).includes(k)).length, went = act === 'edit' ? has(was).filter(k => !has(now).includes(k)).length : 0;
    const bill = came && went ? 'Bill photo swapped' : came ? (came > 1 ? '{0} bill photos added' : 'Bill photo added') : went ? (went > 1 ? '{0} bill photos removed' : 'Bill photo removed') : act === 'delete' && has(was).length ? 'The bill photo went too' : ''; if (bill) lines.push(tr(bill, came || went));
    if (act !== 'edit') return out(act === 'delete' ? 'deleted "{0}", {1}, paid by {2}' : back ? 'put back "{0}", {1}, paid by {2}' : 'added "{0}", {1}, paid by {2}', o.title, f.cash(o), N(o.paidBy));
    const split = c => (c.parts ? Object.entries(c.parts).map(([i, n]) => `${N(i)} ${f.money(n, c.cur)}`) : (c.among || []).map(N)).join(', ');
    say('Name', was.title, now.title); if (was.amount !== now.amount || was.cur !== now.cur) lines.push(tr('{0}: {1}, was {2}', tr('Amount'), f.cash(now), f.cash(was)));
    say('Paid by', was.paidBy, now.paidBy, N); say('Split between', split(was), split(now)); say('Day', was.day, now.day, f.day); say('Kind', was.cat, now.cat, v => f.cats[v] || v);
    return out('changed the cost "{0}"', was.title);
  }
  if (act !== 'edit') { if (act === 'add' && o.day) lines.push(f.day(o.day) + (o.time ? ', ' + f.clock(o.time) : '')); return out(act === 'delete' ? 'deleted the plan "{0}"' : back ? 'put back the plan "{0}"' : 'added the plan "{0}"', o.title); }
  say('Name', was.title, now.title); say('Day', was.day, now.day, f.day); say('Time', was.time, now.time, f.clock); say('Where', was.place, now.place); say('Kind', was.cat, now.cat, v => f.cats[v] || v);
  say('Rough price', was.price, now.price, n => f.money(n)); if (differs(was.note || '', now.note || '')) lines.push(tr('Note changed')); if (differs(was.link || '', now.link || '')) lines.push(tr('Link changed'));
  if (!!was.done !== !!now.done) { if (!lines.length) return out(now.done ? 'ticked off "{0}"' : 'unticked "{0}"', now.title); lines.push(tr(now.done ? 'Ticked off' : 'Unticked')); }
  return out('changed the plan "{0}"', was.title);
}

// Things from before there was a log know only who added them and when.
export function early(d) {
  const out = [], add = (coll, o, now) => out.push({ id: 'early-' + coll + o.id, act: 'add', coll, ref: o.id, uid: o.by || o.owner, pid: o.pid, at: o.at, was: null, now, early: 1 });
  if (!d.trip.log) add('trip', d.trip, details(d.trip));
  for (const c of ['plans', 'costs', 'posts']) for (const o of d[c]) if (!o.log) add(c, o, snap(c, o));
  return out.sort((a, b) => b.at - a.at);
}
