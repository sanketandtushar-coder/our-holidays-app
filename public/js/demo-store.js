// Try-out mode: a made-up trip, kept in this browser only. Same functions as cloud-store.js.
import { now, setNow } from './time.js';
import { sample, WHEN } from './sample.js';
import { sampleHotels } from './hotels.js';
import { snap, said1, bare, card, touched, details, differs } from './log.js';
const KEY = 'holiday-app-tryout-6', OLD = 'holiday-app-tryout-5';
const id = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const ME = { uid: 'me', email: 'you@example.com', name: 'You' };

// What someone added in the last try-out comes along: their own trips, and what they put in the sample one.
function carryOver(db) {
  let old; try { old = JSON.parse(localStorage.getItem(OLD)); } catch { return db; }
  if (!Array.isArray(old?.trips)) return db;
  for (const t of old.trips) {
    const mine = old[t.id] || {};
    if (t.id !== 'sample') { db.trips.push(t); db[t.id] = mine; continue; }
    Object.assign(db.trips[0], t, { people: { ...db.trips[0].people, ...t.people } });
    for (const k of ['plans', 'costs', 'posts', 'items', 'bookings', 'chat', 'log']) db.sample[k].push(...(mine[k] || []).filter(o => !o.sample));
    db.sample.files = { ...mine.files, ...db.sample.files };
  }
  return db;
}

export function demoStore() {
  let db, trips = new Set(), open = new Map(), when = 'before';
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage is off: carry on in memory */ }
  if (!db?.trips) db = carryOver(sample());
  const chats = new Map(), readChat = (tid, n) => { const l = list(tid, 'chat').filter(m => !m.sample || m.at <= now()).sort((a, b) => b.at - a.at); return [structuredClone(l.slice(0, n)), l.length < n]; };
  const tell = () => { chats.forEach((x, f) => f(...readChat(...x))); logs.forEach((x, f) => f(...readLog(...x))); trips.forEach(f => f(structuredClone(db.trips))); open.forEach((tid, f) => f(view(tid))); };
  const save = () => { let ok = true; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { ok = false; } tell(); return ok; };
  const view = tid => { // the sample's later days stay hidden until the try-out's clock gets there
    const trip = db.trips.find(t => t.id === tid), t = now();
    if (!trip) return { trip: null };
    const { log, files, ...rest } = db[tid] || {}, v = { trip, plans: [], costs: [], posts: [], items: [], bookings: [], chat: [], ...rest };
    return structuredClone({ ...v, costs: v.costs.filter(c => !c.sample || c.at <= t), posts: v.posts.filter(p => !p.sample || p.at <= t), chat: v.chat.filter(m => !m.sample || m.at <= t) });
  };
  const list = (tid, coll) => ((db[tid] ||= {})[coll] ||= []), trip = tid => db.trips.find(t => t.id === tid);
  // the same entries as the online version writes
  const logs = new Map(), readLog = (tid, n) => { const all = list(tid, 'log').filter(e => !e.sample || e.at <= now()).sort((a, b) => b.at - a.at); return [structuredClone(all.slice(0, n)), all.length <= n]; };
  const note = (tid, act, coll, ref, was, now1) => {
    const t = trip(tid), pid = Object.keys(t.people).find(i => t.people[i].email === ME.email), e = { id: id(), by: ME.uid, email: ME.email, pid, name: t.people[pid]?.name || 'You', at: Math.max(now(), ...list(tid, 'log').map(x => x.at + 1).filter(x => x < now() + 1000)), act, coll, ref, was: structuredClone(was), now: structuredClone(now1) };
    list(tid, 'log').push(e); return e.id;
  };
  return {
    mode: 'demo', kept: () => true,
    start(cb) { cb(ME); },
    when: () => when,
    hotels: async (s, main) => sampleHotels(s, main, now()), // the try-out asks nobody
    setWhen(v) { when = v; setNow(WHEN[v]); tell(); },
    seen: tid => tid === 'sample' ? now() - 30 * 36e5 : null, // so the try-out has some news to show
    reset() { db = sample(); save(); },
    watchTrips(f) { trips.add(f); f(structuredClone(db.trips)); return () => trips.delete(f); },
    watchTrip(tid, f) { open.set(f, tid); f(view(tid)); return () => open.delete(f); },
    async allPosts(tid) { return view(tid).posts; },
    watchLog(tid, n, f) { logs.set(f, [tid, n]); setTimeout(() => logs.has(f) && f(...readLog(tid, n))); return () => logs.delete(f); },
    async everything() { return db.trips.filter(t => !t.gone).map(t => view(t.id)); },
    async createTrip(t) { const tid = id(); db.trips.push({ ...t, id: tid }); db[tid] = {}; trip(tid).log = note(tid, 'add', 'trip', tid, null, details(t)); save(); return tid; },
    async updateTrip(tid, patch) { const t = trip(tid), was = details(t); if (!differs(was, details({ ...t, ...patch }))) return; Object.assign(t, patch); t.log = note(tid, 'edit', 'trip', tid, was, details(t)); save(); },
    async addPerson(tid, pid, person) { const t = trip(tid); t.people[pid] = person; if (person.email) t.emails.push(person.email); note(tid, 'add', 'people', pid, null, person); save(); },
    async editPerson(tid, pid, person) { const t = trip(tid), was = t.people[pid]; if (!differs(was, person)) return; t.people[pid] = person; t.emails = Object.values(t.people).map(p => p.email).filter(Boolean); note(tid, 'edit', 'people', pid, was, person); save(); },
    async removePerson(tid, pid, keep) { const t = trip(tid), was = t.people[pid], left = keep ? { ...was, email: '' } : null; if (keep) t.people[pid] = left; else delete t.people[pid]; t.emails = t.emails.filter(e => e !== was.email); note(tid, 'delete', 'people', pid, was, left); save(); },
    async deleteTrip(tid) { const t = trip(tid); t.log = note(tid, 'delete', 'trip', tid, details(t), null); t.gone = { by: ME.uid, name: Object.values(t.people).find(p => p.email === ME.email).name, at: now() }; save(); },
    async restoreTrip(tid) { const t = trip(tid); delete t.gone; t.log = note(tid, 'back', 'trip', tid, null, details(t)); save(); },
    async clearTrip(tid) { const t = trip(tid); t.log = note(tid, 'purge', 'trip', tid, details(t), null); t.closing = t.cleared = true; db[tid] = { log: list(tid, 'log') }; save(); },
    watchChat(tid, n, f) { chats.set(f, [tid, n]); f(...readChat(tid, n)); return () => chats.delete(f); },
    async say(tid, m) { list(tid, 'chat').push({ ...m, id: id(), by: ME.uid, at: Math.max(now(), ...list(tid, 'chat').filter(x => x.at <= now() + 1000).map(x => x.at + 1)) }); save(); },
    async unsay(tid, m) { db[tid].chat = list(tid, 'chat').filter(x => x.id !== m.id); note(tid, 'delete', 'chat', m.id, said1(m), null); save(); },
    async add(tid, coll, o) { const x = { ...o, id: id(), by: ME.uid, at: now() }; x.log = note(tid, 'add', coll, x.id, null, snap(coll, x)); list(tid, coll).push(x); save(); },
    async update(tid, coll, oid, patch) { const o = list(tid, coll).find(x => x.id === oid), was = snap(coll, o); if (!differs(was, snap(coll, { ...o, ...patch }))) return; Object.assign(o, patch); o.log = note(tid, 'edit', coll, oid, was, snap(coll, o)); save(); },
    async mark(tid, coll, oid, field, pid, on) { const o = list(tid, coll).find(x => x.id === oid); o[field] = (o[field] || []).filter(x => x !== pid); if (on) o[field].push(pid); save(); },
    async remove(tid, coll, oid) { const o = list(tid, coll).find(x => x.id === oid); if (!o) return; for (const k in o.bills || {}) delete db[tid].files?.[k]; db[tid][coll] = list(tid, coll).filter(x => x !== o); note(tid, 'delete', coll, oid, snap(coll, o), null); save(); },
    async restore(tid, coll, oid, { bills, ...was }) { const x = { ...was, id: oid, by: ME.uid, at: now(), ...(coll === 'plans' ? { votes: ['you'] } : {}) }; x.log = note(tid, 'add', coll, oid, null, snap(coll, x)); list(tid, coll).push(x); save(); },
    async saveCost(tid, oid, o, files, drop) {
      const old = list(tid, 'costs').find(x => x.id === oid), all = db[tid].files ||= {}, was = old && structuredClone(old), bills = { ...(old?.bills || {}) };
      for (const k of drop) delete bills[k]; for (const f of files) { bills[f.id] = { type: f.type, parts: 1 }; all[f.id] = `data:${f.type};base64,${btoa(f.bytes.reduce((s, c) => s + String.fromCharCode(c), ''))}`; }
      const x = old || { id: id(), by: ME.uid, at: now() }; Object.assign(x, o); if (Object.keys(bills).length) x.bills = bills; else delete x.bills;
      if (old && !differs(bare(was), bare(x))) return;
      x.log = note(tid, old ? 'edit' : 'add', 'costs', x.id, old ? bare(was) : null, bare(x)); if (!old) list(tid, 'costs').push(x);
      if (!save()) for (const f of files) all[f.id] = f.small; // full size as in the real app while there is room, smaller after that
      if (!save()) { for (const f of files) delete all[f.id]; list(tid, 'costs').splice(list(tid, 'costs').indexOf(x), 1, ...(old ? [was] : [])); list(tid, 'log').pop(); save(); throw new Error('This try-out has no room for more photos. Delete one and try again.'); }
      for (const k of drop) delete all[k]; save();
    },
    async bill(tid, cid, fid) { const u = db[tid].files?.[fid]; if (!u) throw new Error('That bill photo is no longer there.'); return { url: u }; },
    async saveBooking(tid, oid, o, files, drop) {
      const old = list(tid, 'bookings').find(x => x.id === oid), all = db[tid].files ||= {}, was = old && structuredClone(old), fl = { ...(old?.files || {}) }, b64 = f => f.small || `data:${f.type};base64,${btoa(f.bytes.reduce((s, c) => s + String.fromCharCode(c), ''))}`;
      if (files.some(f => !f.small && f.bytes.length > 6e5)) throw new Error('This try-out only has room for small PDFs, up to 600 KB. The real app takes up to 3 MB.');
      for (const k of drop) { delete fl[k]; } for (const f of files) { fl[f.id] = { name: f.name, type: f.type, parts: 1 }; all[f.id] = b64(f); }
      const x = old || { id: id(), by: ME.uid, at: now() }; Object.assign(x, o, { files: fl });
      if (!old) { x.log = note(tid, 'add', 'bookings', x.id, null, card(x)); list(tid, 'bookings').push(x); }
      else { const what = touched(was, x); if (!what.length) return; x.log = note(tid, 'edit', 'bookings', oid, card(was), { ...card(x), touched: what }); }
      if (!save()) { for (const f of files) delete all[f.id]; if (old) Object.assign(old, was); else list(tid, 'bookings').pop(); list(tid, 'log').pop(); save(); throw new Error('This try-out has no room for more files. Delete one and try again.'); }
      for (const k of drop) delete all[k]; save();
    },
    async dropBooking(tid, oid) { const o = list(tid, 'bookings').find(x => x.id === oid); if (!o) return; for (const k in o.files || {}) delete db[tid].files?.[k]; db[tid].bookings = list(tid, 'bookings').filter(x => x !== o); note(tid, 'delete', 'bookings', oid, card(o), null); save(); },
    async file(tid, bid, fid) {
      const u = db[tid].files?.[fid]; if (!u) throw new Error('That ticket is no longer there.');
      if (!u.startsWith('data:application/pdf')) return { url: u };
      const blob = new Blob([Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0))], { type: 'application/pdf' }); return { url: URL.createObjectURL(blob), blob };
    },
    async addPhoto(tid, post, img) {
      const o = { ...post, thumb: img.thumb, full: img.small, id: id(), by: ME.uid, at: now() };
      o.log = note(tid, 'add', 'posts', o.id, null, snap('posts', o)); list(tid, 'posts').push(o);
      if (!save()) { delete o.full; if (!save()) { list(tid, 'posts').pop(); list(tid, 'log').pop(); save(); throw new Error('This try-out has no room for more photos. Delete one and try again.'); } }
    },
    async photo(tid, post) { return post.full || post.thumb; },
  };
}
