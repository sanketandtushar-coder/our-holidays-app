// The real thing: email login and shared trips on Firebase. Access is decided by firestore.rules.
// Every add, change and delete is saved in one go with its entry in the trip's log; the rules refuse one without the other.
import { initializeApp } from '../vendor/firebase-app.js';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, updateProfile, signOut, connectAuthEmulator,
} from '../vendor/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache, connectFirestoreEmulator, collection, doc, query, where, orderBy, limit,
  onSnapshot, setDoc, updateDoc, getDoc, getDocFromCache, getDocFromServer, getDocs, writeBatch, arrayUnion, arrayRemove, deleteField, serverTimestamp, Bytes, terminate, clearIndexedDbPersistence,
} from '../vendor/firebase-firestore.js';
import { details, said1, snap, bare, card, touched, differs } from './log.js';
import * as pocket from './pocket.js';

const SAY = {
  'auth/email-already-in-use': 'There is already an account with that email. Sign in instead, or use "Forgot password".',
  'auth/invalid-credential': 'That email and password don\'t match. Check them, or use "Forgot password".',
  'auth/wrong-password': 'That email and password don\'t match. Check them, or use "Forgot password".',
  'auth/user-not-found': 'That email and password don\'t match. Check them, or use "Forgot password".',
  'auth/invalid-email': 'That email address doesn\'t look right.',
  'auth/weak-password': 'Use a password of at least 8 characters.',
  'auth/password-does-not-meet-requirements': 'Use a longer password with a mix of letters and numbers.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'permission-denied': 'That wasn\'t saved. Someone may have changed it at the same moment. Close the app, open it again and have another look.',
  'too-big': 'Those files are too big together. Add fewer at a time.',
  'resource-exhausted': 'The free daily limit has been reached. It starts again tomorrow.',
  'no-bill': 'This bill isn\'t on this phone yet. Open it once with a signal.',
  'bill-gone': 'That bill photo is no longer there.',
  'no-ticket': 'This ticket isn\'t on this phone yet. Open it once with a signal.',
};
export const plain = e => new Error(SAY[e?.code] || 'That didn\'t work. Please try again.');
const wrap = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); throw plain(e); } };

export function cloudStore(config, opts = {}) {
  const app = initializeApp(config);
  const auth = initializeAuth(app, { persistence: opts.persistence || [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = initializeFirestore(app, { localCache: opts.memory ? memoryLocalCache() : persistentLocalCache({ tabManager: persistentMultipleTabManager(), cacheSizeBytes: 200 * 1048576 }), ...(opts.fs || {}) });
  if (opts.emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  const col = (tid, c) => collection(db, 'trips', tid, c);
  const email = () => auth.currentUser.email.toLowerCase();
  const who = u => u && { uid: u.uid, email: u.email.toLowerCase(), name: u.displayName || '', verified: u.emailVerified };
  let tell = () => {};
  // Saving works without a signal: the change shows at once and is sent when the phone is back online.
  const send = (p, lid) => { p.catch(async e => {
    // a save whose answer got lost is sent again and then refused as a repeat: if its entry is in the log, all is well
    if (lid && e.code === 'permission-denied') try { if ((await getDocFromServer(doc(db, ...lid))).exists()) return; } catch { /* no access: say so */ }
    console.error(e); store.onError(plain(e));
  }); };
  let live = {}, all = []; // the open trip as last seen, and the list of trips
  const tripOf = tid => live.trip?.id === tid ? live.trip : all.find(t => t.id === tid);
  const meIn = t => Object.keys(t.people).find(i => t.people[i].email === email());
  const thing = async (tid, c, oid) => (live.trip?.id === tid && live[c]?.find(o => o.id === oid)) || (await getDoc(doc(col(tid, c), oid))).data();
  // Wait for the server's answer, but not without a signal: then it goes up by itself later.
  const settle = ([p, lid]) => globalThis.navigator?.onLine === false ? send(p, lid) : p;
  // One save: the change itself plus the entry that says who did it and what it was before and after.
  function noted(tid, t, act, coll, ref, was, now, change, last) {
    const b = writeBatch(db), lid = act === 'delete' && !['people', 'trip'].includes(coll) ? 'x_' + (last || ref) : doc(col(tid, 'log')).id, pid = meIn(t);
    b.set(doc(col(tid, 'log'), lid), { by: auth.currentUser.uid, email: email(), pid, name: t.people[pid].name, at: serverTimestamp(), act, coll, ref, was, now });
    change(b, lid);
    return [b.commit(), ['trips', tid, 'log', lid]];
  }
  const put = (tid, c, ref, o, more) => noted(tid, tripOf(tid), 'add', c, ref.id, null, snap(c, o), (b, log) => { b.set(ref, { ...o, log }); more?.(b); });
  const person = (tid, act, pid, now, keep) => { // one person added, changed or removed, with the list of emails kept in step
    const t = tripOf(tid), was = t.people[pid] || null, mail = p => p?.email || '', gone = act === 'delete' && !keep;
    const emails = [...new Set([...t.emails.filter(e => e !== mail(was)), mail(now)])].filter(Boolean);
    const next = { ...t, people: { ...t.people, [pid]: now || was } };
    return settle(noted(tid, next, act, 'people', pid, was, now, (b, log) => b.update(doc(db, 'trips', tid), { ['people.' + pid]: gone ? deleteField() : now, emails, log })));
  };

  // The email's own page ends with a button back to the app, where the address allows it.
  const verifyMail = async u => {
    try { await sendEmailVerification(u, { url: location.origin + '/' }); }
    catch (e) { if (!/continue-uri/.test(e.code || '')) throw e; await sendEmailVerification(u); }
  };

  // Tickets are kept in pieces that fit the database, and copied to this phone as soon as they are seen.
  const PIECE = 900000, kept = new Set(), ofTrip = (tid, fid) => `${tid}/${fid}`; let packing = Promise.resolve();
  const cut = (b, tid, k, f) => { for (let i = 0; i < f.parts; i++) b.delete(doc(col(tid, 'files'), `${k}_${i}`)); };
  async function fetchFile(tid, b, fid) {
    const f = b.files[fid], got = await Promise.all(Array.from({ length: f.parts }, (_, i) => getDoc(doc(col(tid, 'files'), `${fid}_${i}`))));
    if (got.some(d => !d.exists())) throw Object.assign(new Error('gone'), { code: 'no-ticket' });
    return new Blob(got.map(d => d.data().data.toUint8Array()), { type: f.type });
  }
  function pack(tid, list) { // one after the other, so a slow hotel signal is not flooded
    packing = packing.then(async () => {
      let news = false;
      for (const b of list) for (const fid of Object.keys(b.files || {})) {
        if (kept.has(ofTrip(tid, fid))) continue;
        let ok = await pocket.has(tid, fid);
        if (!ok) try { ok = await pocket.put(tid, fid, await fetchFile(tid, b, fid)); } catch { /* no signal: next time */ }
        if (ok) { kept.add(ofTrip(tid, fid)); news = true; }
      }
      const now = new Set(list.flatMap(b => Object.keys(b.files || {}))); await pocket.tidy((t, f) => t !== tid || now.has(f));
      if (news) store.onKept();
    }).catch(e => console.error(e));
  }
  const pieces = files => files.flatMap(f => Array.from({ length: Math.ceil(f.bytes.length / PIECE) }, (_, i) => [`${f.id}_${i}`, f.id, f.bytes.slice(i * PIECE, (i + 1) * PIECE)]));

  // Clearing a deleted trip for good empties it bit by bit. It is marked first, so any phone on it can finish the rest later. The log stays.
  const busy = new Set();
  async function clear(tid) {
    if (busy.has(tid)) return; busy.add(tid);
    try { await empty(tid); } finally { busy.delete(tid); }
  }
  async function empty(tid) {
    for (const c of ['photos', 'files', 'posts', 'chat', 'costs', 'plans', 'items', 'bookings']) {
      const s = await getDocs(col(tid, c));
      for (let i = 0; i < s.docs.length; i += 20) { const b = writeBatch(db); s.docs.slice(i, i + 20).forEach(d => b.delete(d.ref)); await b.commit(); }
    }
    await updateDoc(doc(db, 'trips', tid), { cleared: true });
  }
  const away = t => !!(t.gone || t.closing); // deleted, but its name and log are still there
  const tripAt = d => { const t = { ...d.data({ serverTimestamps: 'estimate' }), id: d.id }; if (t.gone) t.gone = { ...t.gone, at: t.gone.at.toMillis() }; return t; };
  const line = d => { const m = d.data({ serverTimestamps: 'estimate' }); return { ...m, id: d.id, at: m.at.toMillis(), raw: m.at, wait: d.metadata.hasPendingWrites }; };

  const store = {
    mode: 'cloud',
    onError() {}, onKept() {},
    kept: (tid, fid) => kept.has(ofTrip(tid, fid)),
    hotels: (s, main, { ask, at }) => ask(s, { at, main, pass: () => auth.currentUser.getIdToken() }),
    async readLang() { return (await getDoc(doc(db, 'prefs', auth.currentUser.uid))).data()?.lang; },
    saveLang(lang) { if (auth.currentUser?.emailVerified) setDoc(doc(db, 'prefs', auth.currentUser.uid), { lang }).catch(e => console.error(e)); },
    start(cb) { tell = cb; onAuthStateChanged(auth, u => cb(who(u))); },
    signUp: wrap(async (name, mail, password) => {
      const { user } = await createUserWithEmailAndPassword(auth, mail, password);
      await updateProfile(user, { displayName: name });
      await verifyMail(user);
      tell(who(user));
    }),
    signIn: wrap((mail, password) => signInWithEmailAndPassword(auth, mail, password)),
    resend: wrap(() => verifyMail(auth.currentUser)),
    forgot: wrap(mail => sendPasswordResetEmail(auth, mail)),
    recheck: wrap(async () => { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); tell(who(auth.currentUser)); return auth.currentUser.emailVerified; }),
    async signOut() { // also clears the copy of the trips and tickets kept on this phone
      await signOut(auth); await pocket.empty();
      try { await terminate(db); await clearIndexedDbPersistence(db); } catch (e) { console.error(e); }
    },
    watchTrips(f, fail) {
      return onSnapshot(query(collection(db, 'trips'), where('emails', 'array-contains', email())),
        s => {
          all = s.docs.map(tripAt); f(all);
          if (!s.metadata.fromCache) pocket.tidy(t => all.some(x => x.id === t && !away(x))); // deleted, or no longer on it: its tickets leave this phone
          for (const t of all) if (t.closing && !t.cleared && !s.metadata.fromCache) clear(t.id).catch(e => console.error(e)); // finish clearing that was cut short
        }, e => fail?.(plain(e)));
    },
    watchTrip(tid, f, fail) {
      const v = { trip: undefined, plans: [], costs: [], posts: [], items: [], bookings: [] };
      const heard = new Set(); let late = false; const slow = setTimeout(() => { late = true; out(); }, 1500); // show the trip once every part is in, so nothing looks empty for a moment
      const out = () => { if (v.trip === undefined || (v.trip && !late && heard.size < 5)) return; live = { ...v }; f({ ...v }); };
      const bad = e => { console.error(e); fail?.(e.code === 'permission-denied' ? new Error('You\'re no longer on that trip. Someone on it can put you back.') : plain(e)); };
      const stop = [
        onSnapshot(doc(db, 'trips', tid), d => { if (!d.exists() && d.metadata.fromCache) return; v.trip = d.exists() ? tripAt(d) : null; out(); }, bad),
        ...['plans', 'costs', 'posts', 'items', 'bookings'].map(c => onSnapshot(c === 'posts' ? query(col(tid, c), orderBy('at', 'desc'), limit(150)) : col(tid, c),
          s => { heard.add(c); v[c] = s.docs.map(d => ({ ...d.data(), id: d.id })); if (c === 'posts') v.more = s.size >= 150; if (c === 'bookings' && !(v.trip && away(v.trip))) pack(tid, v.bookings); out(); }, bad)),
      ];
      return () => { clearTimeout(slow); stop.forEach(x => x()); };
    },
    async allPosts(tid) { const s = await getDocs(query(col(tid, 'posts'), orderBy('at', 'desc'), limit(1000))); return s.docs.map(d => ({ ...d.data(), id: d.id })); },
    // The log itself, newest first.
    watchLog(tid, n, f, fail) {
      return onSnapshot(query(col(tid, 'log'), orderBy('at', 'desc'), limit(n)), s => f(s.docs.map(d => { const o = d.data({ serverTimestamps: 'estimate' }); if (o.was?.at?.toMillis) o.was = { ...o.was, at: o.was.at.toMillis() }; return { ...o, id: d.id, at: o.at.toMillis() }; }), s.size < n), e => fail?.(plain(e)));
    },
    // The group's chat: the newest n messages, newest first, and each new one as it comes in.
    watchChat(tid, n, f, fail) {
      return onSnapshot(query(col(tid, 'chat'), orderBy('at', 'desc'), limit(n)), s => f(s.docs.map(line), s.size < n), e => fail?.(plain(e)));
    },
    async say(tid, m) { const r = doc(col(tid, 'chat')); send(setDoc(r, { ...m, by: auth.currentUser.uid, at: serverTimestamp() }), ['trips', tid, 'chat', r.id]); },
    async unsay(tid, m) { send(...noted(tid, tripOf(tid), 'delete', 'chat', m.id, said1(m), null, b => b.delete(doc(col(tid, 'chat'), m.id)))); },
    // Every trip with what's in it, for the search across trips.
    everything: wrap(async () => Promise.all(all.filter(t => !away(t)).map(async trip => {
      const chat = (await getDocs(query(col(trip.id, 'chat'), orderBy('at', 'desc'), limit(300)))).docs.map(line);
      const [plans, costs, posts, items, bookings] = await Promise.all(['plans', 'costs', 'posts', 'items', 'bookings'].map(async c => (await getDocs(c === 'posts' ? query(col(trip.id, c), orderBy('at', 'desc'), limit(300)) : col(trip.id, c))).docs.map(d => ({ ...d.data(), id: d.id }))));
      return { trip, plans, costs, posts, items, bookings, chat };
    }))),
    createTrip: wrap(async t => {
      const r = doc(collection(db, 'trips')), o = { ...t, owner: auth.currentUser.uid };
      await noted(r.id, o, 'add', 'trip', r.id, null, details(o), (b, log) => b.set(r, { ...o, log }))[0];
      return r.id;
    }),
    updateTrip: wrap(async (tid, patch) => {
      const t = tripOf(tid), was = details(t), now = details({ ...t, ...patch }); if (!differs(was, now)) return;
      await settle(noted(tid, t, 'edit', 'trip', tid, was, now, (b, log) => b.update(doc(db, 'trips', tid), { ...patch, log })));
    }),
    addPerson: wrap((tid, pid, p) => person(tid, 'add', pid, p)),
    editPerson: wrap(async (tid, pid, p) => { if (differs(tripOf(tid).people[pid], p)) await person(tid, 'edit', pid, p); }),
    // keep: the name stays in the cost split, without a login
    removePerson: wrap((tid, pid, keep) => person(tid, 'delete', pid, keep ? { ...tripOf(tid).people[pid], email: '' } : null, keep)),
    // Deleting puts the trip away for everyone and keeps all of it. From 30 days on it can be cleared for good.
    deleteTrip: wrap(async tid => { const t = tripOf(tid), pid = meIn(t); await settle(noted(tid, t, 'delete', 'trip', tid, details(t), null, (b, log) => b.update(doc(db, 'trips', tid), { gone: { by: auth.currentUser.uid, name: t.people[pid].name, at: serverTimestamp() }, log }))); }),
    restoreTrip: wrap(async tid => { const t = tripOf(tid); await settle(noted(tid, t, 'back', 'trip', tid, null, details(t), (b, log) => b.update(doc(db, 'trips', tid), { gone: deleteField(), log }))); }),
    clearTrip: wrap(async tid => { const t = tripOf(tid); busy.add(tid); try { await noted(tid, t, 'purge', 'trip', tid, details(t), null, (b, log) => b.update(doc(db, 'trips', tid), { closing: true, log }))[0]; await empty(tid); } finally { busy.delete(tid); } }),
    async add(tid, c, o) { send(...put(tid, c, doc(col(tid, c)), { ...o, by: auth.currentUser.uid, at: Date.now() })); },
    async update(tid, c, oid, patch) {
      const o = await thing(tid, c, oid), now = { ...o, ...patch }; if (!differs(snap(c, o), snap(c, now))) return;
      send(...noted(tid, tripOf(tid), 'edit', c, oid, snap(c, o), snap(c, now), (b, log) => b.update(doc(col(tid, c), oid), { ...patch, log })));
    },
    async mark(tid, c, oid, field, pid, on) { send(updateDoc(doc(col(tid, c), oid), { [field]: on ? arrayUnion(pid) : arrayRemove(pid), last: pid })); },
    async remove(tid, c, oid, hasPhoto) {
      const o = await thing(tid, c, oid);
      send(...noted(tid, tripOf(tid), 'delete', c, oid, snap(c, o), null, b => { b.delete(doc(col(tid, c), oid)); if (hasPhoto) b.delete(doc(col(tid, 'photos'), oid)); for (const k in o.bills || {}) cut(b, tid, k, o.bills[k]); }, o.log));
    },
    // A cost and the photos of its bill are saved and changed together, or not at all. Without a signal they wait on this phone.
    saveCost: wrap(async (tid, oid, o, files, drop) => {
      const by = auth.currentUser.uid, ref = oid ? doc(col(tid, 'costs'), oid) : doc(col(tid, 'costs')), was = oid ? await thing(tid, 'costs', oid) : null, had = was?.bills || {}, bills = { ...had }, parts = pieces(files);
      drop = drop.filter(k => had[k]); for (const k of drop) delete bills[k]; for (const f of files) bills[f.id] = { type: f.type, parts: Math.ceil(f.bytes.length / PIECE) };
      const any = Object.keys(bills).length > 0, more = b => { for (const k of drop) cut(b, tid, k, had[k]); for (const [id, fid, bytes] of parts) b.set(doc(col(tid, 'files'), id), { data: Bytes.fromUint8Array(bytes), by, cost: ref.id, fid }); };
      if (!oid) return send(...put(tid, 'costs', ref, { ...o, ...(any ? { bills } : {}), by, at: Date.now() }, more));
      const now = { ...was, ...o, ...(any ? { bills } : {}) }; if (!any) delete now.bills;
      if (!differs(bare(was), bare(now))) return;
      send(...noted(tid, tripOf(tid), 'edit', 'costs', oid, bare(was), bare(now), (b, log) => { b.update(ref, { ...o, ...(files.length || drop.length ? { bills: any ? bills : deleteField() } : {}), log }); more(b); }));
    }),
    // A bill photo never changes, so a copy already on this phone is as good as a new one.
    bill: wrap(async (tid, cid, fid) => {
      const f = (await thing(tid, 'costs', cid))?.bills?.[fid]; if (!f) throw Object.assign(new Error('gone'), { code: 'bill-gone' });
      const refs = Array.from({ length: f.parts }, (_, i) => doc(col(tid, 'files'), `${fid}_${i}`)); let got;
      try { got = await Promise.all(refs.map(r => getDocFromCache(r))); if (got.some(d => !d.exists())) throw 0; } catch { try { got = await Promise.all(refs.map(r => getDoc(r))); } catch { throw Object.assign(new Error('gone'), { code: 'no-bill' }); } }
      if (got.some(d => !d.exists())) throw Object.assign(new Error('gone'), { code: got.some(d => d.metadata.fromCache) ? 'no-bill' : 'bill-gone' });
      const blob = new Blob(got.map(d => d.data().data.toUint8Array()), { type: f.type }); return { url: URL.createObjectURL(blob), blob };
    }),
    // A booking and its tickets are saved, changed and deleted together, or not at all.
    saveBooking: wrap(async (tid, oid, o, files, drop) => {
      const by = auth.currentUser.uid, ref = oid ? doc(col(tid, 'bookings'), oid) : doc(col(tid, 'bookings')), was = oid ? await thing(tid, 'bookings', oid) : null, list = { ...(was?.files || {}) }, parts = pieces(files);
      for (const k of drop) delete list[k]; for (const f of files) list[f.id] = { name: f.name, type: f.type, parts: Math.ceil(f.bytes.length / PIECE) };
      if (parts.length > 8) throw Object.assign(new Error('big'), { code: 'too-big' });
      const more = b => { for (const k of drop) cut(b, tid, k, was.files[k]); for (const [id, fid, bytes] of parts) b.set(doc(col(tid, 'files'), id), { data: Bytes.fromUint8Array(bytes), by, booking: ref.id, fid }); };
      for (const f of files) if (await pocket.put(tid, f.id, new Blob([f.bytes], { type: f.type }))) kept.add(ofTrip(tid, f.id));
      const next = { ...o, files: list };
      if (!oid) return send(...put(tid, 'bookings', ref, { ...next, by, at: Date.now() }, more));
      const now = { ...was, ...next }, what = touched(was, now); if (!what.length) return;
      send(...noted(tid, tripOf(tid), 'edit', 'bookings', oid, card(was), { ...card(now), touched: what }, (b, log) => { b.update(ref, { ...Object.fromEntries(what.map(k => [k, now[k]])), log }); more(b); }));
    }),
    dropBooking: wrap(async (tid, oid) => {
      const o = await thing(tid, 'bookings', oid);
      send(...noted(tid, tripOf(tid), 'delete', 'bookings', oid, card(o), null, b => { b.delete(doc(col(tid, 'bookings'), oid)); for (const k in o.files || {}) cut(b, tid, k, o.files[k]); }, o.log));
    }),
    // A ticket: from this phone first, so it opens without a signal.
    file: wrap(async (tid, bid, fid) => {
      let blob = await pocket.get(tid, fid);
      if (!blob) try { blob = await fetchFile(tid, await thing(tid, 'bookings', bid), fid); if (await pocket.put(tid, fid, blob)) { kept.add(ofTrip(tid, fid)); store.onKept(); } } catch { throw Object.assign(new Error('gone'), { code: 'no-ticket' }); }
      return { url: URL.createObjectURL(blob), blob };
    }),
    // Puts a deleted plan, cost or list item back as the log remembers it. A bill photo is gone for good.
    async restore(tid, c, oid, { bills, ...was }) { send(...put(tid, c, doc(col(tid, c), oid), { ...was, ...(c === 'plans' ? { votes: [meIn(tripOf(tid))] } : {}), by: auth.currentUser.uid, at: Date.now() })); },
    addPhoto: wrap(async (tid, post, img) => { // the small copy goes in the list, the big one is only fetched when opened
      const r = doc(col(tid, 'posts')), by = auth.currentUser.uid;
      send(...put(tid, 'posts', r, { ...post, thumb: img.thumb, by, at: Date.now() }, b => b.set(doc(col(tid, 'photos'), r.id), { data: Bytes.fromUint8Array(img.bytes), by })));
    }),
    photo: wrap(async (tid, post) => {
      const d = await getDoc(doc(col(tid, 'photos'), post.id));
      return d.exists() ? URL.createObjectURL(new Blob([d.data().data.toUint8Array()], { type: 'image/jpeg' })) : post.thumb;
    }),
  };
  return store;
}
