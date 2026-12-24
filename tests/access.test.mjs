// Who can see and change what, checked against Google's own Firestore emulator with firestore.rules.
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc, collection, query, where, orderBy, limit, writeBatch, serverTimestamp, Timestamp, arrayUnion, arrayRemove, deleteField, Bytes, setLogLevel } from 'firebase/firestore';
import { bare, brief, card, details } from '../public/js/log.js';
setLogLevel('silent');
const env = await initializeTestEnvironment({ projectId: 'demo-rules', firestore: { host: '127.0.0.1', port: 8080, rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') } });
const said = async (p, w) => { try { return await p; } catch (e) { e.message = w + ': ' + e.message; throw e; } };
const yes = (p, w = 'should be allowed') => said(assertSucceeds(p), w), no = (p, w = 'should be refused') => said(assertFails(p), w);
const as = (uid, email, ok = true) => env.authenticatedContext(uid, { email, email_verified: ok }).firestore();
const own = as('u1', 'Owner@x.com'), mem = as('u2', 'mem@x.com'), out = as('u3', 'stranger@x.com'), fake = as('u4', 'mem@x.com', false), anon = env.unauthenticatedContext().firestore();
const O = { by: 'u1', email: 'owner@x.com', pid: 'a', name: 'O' }, M = { by: 'u2', email: 'mem@x.com', pid: 'b', name: 'M' };
const trip = { name: 'T', place: 'P', start: '2027-01-01', end: '2027-01-02', owner: 'u1', main: 'INR', other: 'AUD', rate: 66, budget: 0, at: 1, emails: ['owner@x.com', 'mem@x.com'], people: { a: { name: 'O', email: 'owner@x.com' }, b: { name: 'M', email: 'mem@x.com' }, k: { name: 'Kid', email: '', child: true, age: 1 } } };
const plan = { title: 'x', day: '', time: '', place: '', cat: 'fun', link: '', price: 0, note: '', votes: [], by: 'u1', at: 5 }, cost = { kind: 'cost', title: 'Dinner', amount: 5, cur: 'INR', rate: 1, cat: 'food', day: '2027-01-01', paidBy: 'a', among: ['a', 'b'], parts: null, by: 'u1', at: 6 };
const thought = { type: 'thought', text: 'hi', pid: 'a', name: 'O', hearts: [], by: 'u1', at: 7 }, photo = { type: 'photo', text: '', thumb: 'data:', pid: 'a', name: 'O', hearts: [], by: 'u1', at: 8 }, blob = n => Bytes.fromUint8Array(new Uint8Array(n));
const item = { title: 'Sunscreen', list: 'pack', who: '', done: false, by: 'u1', at: 9 }, ride = { kind: 'flight', title: 'Flight', day: '2027-01-01', time: '', day2: '', time2: '', place: '', code: 'SECRET', phone: '', link: '', note: '', files: { tk: { name: 'Ticket', type: 'image/jpeg', parts: 1 } }, by: 'u1', at: 10 };
const R = (db, ...p) => doc(db, 'trips', 't', ...p);
// a trip as version 1 left it: no log, no pointers
const seed = () => env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(R(d), trip); await setDoc(R(d, 'plans', 'p'), plan); await setDoc(R(d, 'costs', 'c'), cost); await setDoc(R(d, 'posts', 's'), thought); await setDoc(R(d, 'posts', 'f'), photo); await setDoc(R(d, 'photos', 'f'), { data: blob(9), by: 'u1' }); await setDoc(R(d, 'items', 'i'), item); await setDoc(R(d, 'bookings', 'b'), ride); await setDoc(R(d, 'files', 'tk_0'), { data: blob(9), by: 'u1', booking: 'b', fid: 'tk' }); await setDoc(R(d, 'chat', 'm'), { text: 'hello', pid: 'a', name: 'O', by: 'u1', at: Timestamp.fromMillis(5000) }); });
const peek = async (...p) => { let v; await env.withSecurityRulesDisabled(async c => { v = (await getDoc(R(c.firestore(), ...p))).data(); }); return v; };
test.beforeEach(async () => { await env.clearFirestore(); await seed(); });
const mine = (db, e) => getDocs(query(collection(db, 'trips'), where('emails', 'array-contains', e)));
// A change with its log entry, the way the app saves it. `bend` lets a test tell a lie in the entry; lid null leaves the entry out.
let n = 0;
function save(db, who, act, coll, ref, was, now, change, { bend = {}, lid, last } = {}) {
  const b = writeBatch(db), id = lid !== undefined ? lid : act === 'delete' && coll !== 'people' ? 'x_' + (last || ref) : 'L' + ++n;
  if (id) b.set(R(db, 'log', id), { ...who, at: serverTimestamp(), act, coll, ref, was, now, ...bend });
  change(b, id || 'none'); return b.commit();
}
const addPlan = (db, who, id, o = {}, opt) => { const p = { ...plan, by: who.by, ...o }; return save(db, who, 'add', 'plans', id, null, bare(p), (b, log) => b.set(R(db, 'plans', id), { ...p, log }), opt); };
const addCost = (db, who, id, o = {}, opt) => { const p = { ...cost, by: who.by, ...o }; return save(db, who, 'add', 'costs', id, null, bare(p), (b, log) => b.set(R(db, 'costs', id), { ...p, log }), opt); };
const say = (db, who, id, o = {}, opt) => { const p = { ...thought, by: who.by, pid: who.pid, name: who.name, ...o }; return save(db, who, 'add', 'posts', id, null, brief(p), (b, log) => b.set(R(db, 'posts', id), { ...p, log }), opt); };
const snap1 = (db, who, id, size = 50, opt) => { const p = { ...photo, by: who.by, pid: who.pid, name: who.name }; return save(db, who, 'add', 'posts', id, null, brief(p), (b, log) => { b.set(R(db, 'posts', id), { ...p, log }); if (size) b.set(R(db, 'photos', id), { data: blob(size), by: who.by }); }, opt); };
const edit = (db, who, coll, id, was, patch, opt) => save(db, who, 'edit', coll, id, bare(was), bare({ ...was, ...patch }), (b, log) => b.update(R(db, coll, id), { ...patch, log }), opt);
const bin = (db, who, coll, id, was, opt) => save(db, who, 'delete', coll, id, coll === 'posts' ? brief(was) : bare(was), null, b => { b.delete(R(db, coll, id)); if (was.type === 'photo') b.delete(R(db, 'photos', id)); }, opt);
const editTrip = (db, who, patch, opt) => save(db, who, 'edit', 'trip', 't', details(trip), details({ ...trip, ...patch }), (b, log) => b.update(R(db), { ...patch, log }), opt);
const person = (db, who, act, id, was, now, emails, opt) => save(db, who, act, 'people', id, was, now, (b, log) => b.update(R(db), { ['people.' + id]: now ?? deleteField(), emails, log }), opt);

test('someone who is not invited sees and changes nothing, the log included', async () => {
  await yes(addPlan(mem, M, 'seen'));
  for (const [db, who] of [[out, { ...M, by: 'u3', email: 'stranger@x.com' }], [fake, { ...M, by: 'u4' }], [anon, M]]) {
    await no(getDoc(R(db))); await no(getDocs(collection(db, 'trips')));
    for (const [c, i] of [['plans', 'p'], ['costs', 'c'], ['posts', 's'], ['photos', 'f'], ['log', 'L1'], ['items', 'i'], ['bookings', 'b'], ['files', 'tk_0'], ['chat', 'm']]) { await no(getDoc(R(db, c, i))); await no(getDocs(collection(db, 'trips', 't', c))); await no(deleteDoc(R(db, c, i))); await no(updateDoc(R(db, c, i), { x: 1 })); await no(setDoc(R(db, c, 'new'), { by: 'u3', title: 'x', text: 'x', amount: 1, data: blob(2) })); }
    await no(addPlan(db, who, 'n')); await no(addCost(db, who, 'n')); await no(say(db, who, 'n')); await no(edit(db, who, 'plans', 'p', plan, { title: 'y' })); await no(bin(db, who, 'plans', 'p', plan)); await no(editTrip(db, who, { name: 'Mine' }));
    await no(person(db, who, 'add', 'z', null, { name: 'Z', email: 'stranger@x.com' }, [...trip.emails, 'stranger@x.com']));
    await no(updateDoc(R(db), { emails: arrayUnion('stranger@x.com') })); await no(deleteDoc(R(db))); await no(write(db, who, 'w')); await no(unsay(db, who, 'm', hello)); await no(putAway(db, who)); await no(person(db, who, 'delete', 'b', trip.people.b, null, ['owner@x.com'])); await no(mine(db, 'mem@x.com'));
  }
  const r = await yes(mine(out, 'stranger@x.com')); if (r.size) throw new Error('stranger was given trips');
});
const hello = { pid: 'a', at: Timestamp.fromMillis(5000) }, write = (db, who, id, o = {}) => setDoc(R(db, 'chat', id), { text: 'hi', pid: who.pid, name: who.name, by: who.by, at: serverTimestamp(), ...o });
const unsay = (db, who, id, m, opt) => save(db, who, 'delete', 'chat', id, { pid: m.pid, at: m.at }, null, b => b.delete(R(db, 'chat', id)), opt);
const putAway = (db, who, o = {}, opt = {}) => save(db, who, 'delete', 'trip', 't', details(trip), null, (b, log) => b.update(R(db), { gone: { by: who.by, name: who.name, at: serverTimestamp() }, ...o, log }), { lid: 'D' + ++n, ...opt });
const start = (db, who, id, t = {}, opt = {}) => { const b = writeBatch(db), o = { ...trip, owner: who.by, emails: [who.email], people: { [who.pid]: { name: who.name, email: who.email } }, ...t }; if (!opt.bare) b.set(doc(db, 'trips', id, 'log', 'first'), { ...who, at: serverTimestamp(), act: 'add', coll: 'trip', ref: id, was: null, now: details(o) }); b.set(doc(db, 'trips', id), { ...o, log: 'first' }); return b.commit(); };
test('a new trip needs a confirmed email, starts with its maker alone, and starts its log', async () => {
  await no(start(fake, { ...M, by: 'u4' }, 'n1')); await yes(start(mem, M, 'n2')); await no(start(mem, M, 'n3', {}, { bare: true }), 'no entry');
  await no(start(mem, M, 'n4', { emails: ['mem@x.com', 'spy@x.com'] }), 'hidden email'); await no(start(mem, M, 'n5', { owner: 'u1' }), 'someone else as maker');
});
test('an invited person sees everything and can add plans, costs, thoughts and photos', async () => {
  await yes(getDoc(R(mem))); const r = await yes(mine(mem, 'mem@x.com')); if (r.size !== 1) throw new Error('missing trip');
  for (const c of ['plans', 'costs', 'posts', 'photos', 'log']) await yes(getDocs(collection(mem, 'trips', 't', c)));
  await yes(addPlan(mem, M, 'q', { votes: ['b'] })); await yes(addCost(mem, M, 'd', { amount: 9.5, parts: { a: 4.5, b: 5 } })); await yes(addCost(mem, M, 'pay', { kind: 'payment', title: 'Settling up', paidBy: 'b', to: 'a' })); await yes(say(mem, M, 'z')); await yes(snap1(mem, M, 'y', 400000));
  const l = await yes(getDocs(query(collection(mem, 'trips', 't', 'log'), orderBy('at', 'desc'), limit(10)))); if (l.size !== 5) throw new Error('log has ' + l.size);
});
test('everyone on the trip can change its details, plans and costs, also ones from version 1', async () => {
  await yes(editTrip(mem, M, { name: 'New name', place: 'Goa', budget: 900 }));
  await yes(edit(mem, M, 'plans', 'p', plan, { title: 'Later', time: '09:00' })); await yes(edit(mem, M, 'costs', 'c', cost, { amount: 7 }));
  const p = { ...plan, title: 'Later', time: '09:00', log: (await peek('plans', 'p')).log }; await yes(edit(own, O, 'plans', 'p', p, { done: true }));
  await yes(bin(mem, M, 'costs', 'c', { ...cost, amount: 7 }, { last: (await peek('costs', 'c')).log }));
  await yes(bin(mem, M, 'plans', 'p', { ...p, done: true }, { last: (await peek('plans', 'p')).log }));
  await yes(addPlan(mem, M, 'p', { title: 'Later' }), 'put back'); await yes(bin(own, O, 'plans', 'p', { ...plan, by: 'u2', title: 'Later' }, { last: (await peek('plans', 'p')).log }), 'deleted again');
});
test('no change gets through without its entry in the log', async () => {
  await no(setDoc(R(mem, 'plans', 'q'), { ...plan, by: 'u2' }), 'plan as an old copy of the app would send it'); await no(addPlan(mem, M, 'q', {}, { lid: null })); await no(addCost(mem, M, 'q', {}, { lid: null })); await no(say(mem, M, 'q', {}, { lid: null })); await no(snap1(mem, M, 'q', 50, { lid: null }));
  await no(updateDoc(R(mem, 'plans', 'p'), { title: 'y' })); await no(edit(mem, M, 'plans', 'p', plan, { title: 'y' }, { lid: null })); await no(edit(own, O, 'costs', 'c', cost, { amount: 1 }, { lid: null })); await no(editTrip(own, O, { name: 'y' }, { lid: null })); await no(updateDoc(R(own), { name: 'y' }));
  for (const [c, i] of [['plans', 'p'], ['costs', 'c'], ['posts', 's'], ['posts', 'f'], ['photos', 'f']]) await no(deleteDoc(R(own, c, i)), 'delete ' + c);
  await no(updateDoc(R(own), { 'people.c': { name: 'N', email: 'n@x.com' }, emails: arrayUnion('n@x.com') })); await no(updateDoc(R(own), { emails: arrayUnion('n@x.com') })); await no(updateDoc(R(own), { 'people.b': deleteField(), emails: arrayRemove('mem@x.com') }));
  // an entry from an earlier change can't be used again
  await yes(edit(mem, M, 'plans', 'p', plan, { title: 'one' }, { lid: 'E1' })); await no(updateDoc(R(mem, 'plans', 'p'), { title: 'two' })); await no(updateDoc(R(mem, 'plans', 'p'), { title: 'two', log: 'E1' })); await no(updateDoc(R(mem, 'costs', 'c'), { amount: 1, log: 'E1' }));
});
test('an entry has to tell the truth: who, when, what it was and what it is', async () => {
  const was = bare(plan), now = bare({ ...plan, title: 'y' });
  for (const [w, bend] of Object.entries({ 'another login': { by: 'u1' }, 'another email': { email: 'owner@x.com' }, 'another person': { pid: 'a', name: 'O' }, 'another name': { name: 'O' }, 'an earlier time': { at: Timestamp.fromMillis(1) }, 'the wrong plan': { ref: 'other' }, 'the wrong kind': { coll: 'costs' }, 'the wrong act': { act: 'add' }, 'a false before': { was: { ...was, title: 'never' } }, 'a false after': { now: was }, 'a missing before': { was: null }, 'an extra field': { extra: 1 } })) await no(edit(mem, M, 'plans', 'p', plan, { title: 'y' }, { bend }), w);
  await no(bin(mem, M, 'costs', 'c', cost, { bend: { was: { ...bare(cost), amount: 1 } } })); await no(bin(mem, M, 'costs', 'c', cost, { lid: 'elsewhere' })); await no(addCost(mem, M, 'n', {}, { bend: { now: { ...bare(cost), by: 'u2', amount: 1 } } })); await no(editTrip(mem, M, { name: 'y' }, { bend: { was: { ...details(trip), name: 'z' } } }));
  // no entry without its change, alone or slipped in beside a true one
  await no(setDoc(R(mem, 'log', 'lie'), { ...M, at: serverTimestamp(), act: 'edit', coll: 'plans', ref: 'p', was, now })); await no(setDoc(R(mem, 'log', 'x_c'), { ...M, at: serverTimestamp(), act: 'delete', coll: 'costs', ref: 'c', was: bare(cost), now: null })); await no(setDoc(R(mem, 'log', 'lie'), { ...M, at: serverTimestamp(), act: 'edit', coll: 'trip', ref: 't', was: details(trip), now: details(trip) }));
  const b = writeBatch(mem); b.set(R(mem, 'log', 'x_c'), { ...M, at: serverTimestamp(), act: 'delete', coll: 'costs', ref: 'c', was: bare(cost), now: null }); b.set(R(mem, 'log', 'second'), { ...M, at: serverTimestamp(), act: 'delete', coll: 'costs', ref: 'c', was: { ...bare(cost), amount: 1 }, now: null }); b.delete(R(mem, 'costs', 'c')); await no(b.commit());
  await yes(edit(mem, M, 'plans', 'p', plan, { title: 'y' }), 'and the honest one goes through');
});
test('nobody can change or remove an entry, not even the maker', async () => {
  await yes(edit(mem, M, 'costs', 'c', cost, { amount: 50 }, { lid: 'E' }));
  for (const db of [own, mem]) { await yes(getDoc(R(db, 'log', 'E'))); await no(updateDoc(R(db, 'log', 'E'), { name: 'O' })); await no(setDoc(R(db, 'log', 'E'), { ...M, at: serverTimestamp(), act: 'add', coll: 'plans', ref: 'p', was: null, now: null })); await no(deleteDoc(R(db, 'log', 'E'))); }
});
test('an invited person cannot pretend to be someone else', async () => {
  await no(say(mem, M, 'k', { by: 'u1' })); await no(say(mem, M, 'k', { pid: 'a', name: 'O' })); await no(say(mem, M, 'k', { name: 'O' })); await no(addPlan(mem, M, 'k', { by: 'u1' })); await no(edit(mem, M, 'plans', 'p', plan, { by: 'u2' })); await no(edit(mem, M, 'costs', 'c', cost, { by: 'u2' })); await no(edit(mem, M, 'costs', 'c', cost, { at: 99 }));
  // taps: only your own
  await yes(updateDoc(R(mem, 'plans', 'p'), { votes: arrayUnion('b'), last: 'b' })); await yes(updateDoc(R(mem, 'posts', 's'), { hearts: arrayUnion('b'), last: 'b' })); await yes(updateDoc(R(mem, 'plans', 'p'), { votes: arrayRemove('b'), last: 'b' })); await yes(updateDoc(R(own, 'plans', 'p'), { nos: arrayUnion('a'), last: 'a' }));
  await no(updateDoc(R(mem, 'plans', 'p'), { votes: arrayUnion('a'), last: 'b' })); await no(updateDoc(R(mem, 'plans', 'p'), { votes: arrayUnion('a'), last: 'a' })); await no(updateDoc(R(mem, 'plans', 'p'), { nos: arrayRemove('a'), last: 'b' })); await no(updateDoc(R(mem, 'posts', 's'), { hearts: arrayUnion('a'), last: 'a' })); await no(addPlan(mem, M, 'k', { votes: ['a', 'b'] })); await no(say(mem, M, 'k', { hearts: ['a'] }));
  await no(edit(mem, M, 'plans', 'p', plan, { title: 'z', votes: ['a'] }), 'a tap for someone else hidden in an edit');
});
test('photos and thoughts: everyone on the trip can delete any of them, with an entry; nobody can rewrite one', async () => {
  await no(updateDoc(R(own, 'posts', 's'), { text: 'changed' })); await no(updateDoc(R(mem, 'posts', 's'), { text: 'changed' })); await no(deleteDoc(R(mem, 'posts', 's')), 'silently'); await no(deleteDoc(R(mem, 'photos', 'f')), 'the photo without its post'); await no(bin(mem, M, 'posts', 's', { ...thought, pid: 'b' }), 'a lie about whose it was');
  await yes(bin(mem, M, 'posts', 's', thought), "a member deletes the maker's thought"); await yes(bin(mem, M, 'posts', 'f', photo), "and the maker's photo"); if (await peek('photos', 'f')) throw new Error('big photo left behind'); if ((await peek('log', 'x_f')).by !== 'u2') throw new Error('the log does not say who');
  await yes(say(mem, M, 'm', {}, { lid: 'A1' })); await yes(bin(own, O, 'posts', 'm', { ...thought, pid: 'b' }, { last: 'A1' }), 'the maker'); await yes(snap1(mem, M, 'n', 50, { lid: 'A2' })); await yes(bin(mem, M, 'posts', 'n', { ...photo, pid: 'b' }, { last: 'A2' }), 'your own');
  await no(snap1(mem, M, 'half', 0), 'a photo post without its photo'); await no(setDoc(R(mem, 'photos', 'loose'), { data: blob(5), by: 'u2' })); await no(snap1(mem, M, 'big', 960000));
  // the same photo sent twice (a dropped signal) is fine; swapping a photo for another is not
  await yes(snap1(mem, M, 'twice', 50)); await yes(setDoc(R(mem, 'photos', 'twice'), { data: blob(50), by: 'u2' })); await no(setDoc(R(mem, 'photos', 'twice'), { data: blob(60), by: 'u2' }));
  await no(addCost(mem, M, 'neg', { amount: -5 })); await no(addPlan(mem, M, 'odd', { extra: 1 }));
});
test('people: everyone adds, corrects, removes and changes a login, the maker included, and nobody can lock everyone out', async () => {
  const N = { name: 'N', email: 'n@x.com' }, [a, b] = trip.emails, { b: ben, a: maker, k: kid } = trip.people;
  await no(person(mem, M, 'add', 'c', null, N, [a, b]), 'person without their email in the list'); await no(person(mem, M, 'add', 'c', null, N, [a, b, 'n@x.com', 'spy@x.com']), 'a hidden extra email'); await no(person(mem, M, 'add', 'c', null, { name: 'Two', email: b }, [a, b]), 'same email twice');
  await yes(person(mem, M, 'add', 'c', null, N, [a, b, 'n@x.com'])); await yes(getDoc(R(as('u9', 'n@x.com')))); await yes(person(mem, M, 'edit', 'k', kid, { ...kid, age: 2 }, [a, b, 'n@x.com']));
  await yes(person(mem, M, 'edit', 'c', N, { name: 'Nina', email: 'new@x.com' }, [a, b, 'new@x.com']), 'a member changes a login'); await no(getDoc(R(as('u9', 'n@x.com'))), 'the old login'); await yes(getDoc(R(as('u8', 'new@x.com'))), 'the new login'); await yes(person(mem, M, 'delete', 'c', { name: 'Nina', email: 'new@x.com' }, null, [a, b]), 'a member removes someone');
  // yourself: neither the only one on it nor anyone else can walk out and leave it shut
  await no(person(mem, M, 'delete', 'b', ben, null, [a]), 'removing yourself'); await no(person(mem, M, 'edit', 'b', ben, { ...ben, email: 'typo@x.com' }, [a, 'typo@x.com']), 'changing your own login'); await no(updateDoc(R(mem), { people: {} })); await no(updateDoc(R(mem), { emails: [] })); await no(updateDoc(R(mem), { owner: 'u2' })); await no(deleteDoc(R(mem))); await no(deleteDoc(R(own)));
  await no(updateDoc(R(mem), { 'people.a': deleteField(), emails: [b] }), 'removing the maker without an entry'); await yes(person(mem, M, 'delete', 'a', maker, { ...maker, email: '' }, [b]), 'a member removes the maker'); await no(getDoc(R(own)), 'the maker is out'); await no(getDoc(R(own, 'chat', 'm'))); await no(person(own, O, 'edit', 'a', { ...maker, email: '' }, maker, [b, a]), 'the maker letting themselves back in'); await no(putAway(own, O), 'the maker deleting it from outside');
  await no(person(mem, M, 'delete', 'b', ben, null, []), 'the last one leaving'); await yes(person(mem, M, 'edit', 'a', { ...maker, email: '' }, maker, [b, a]), 'the maker put back'); await yes(getDoc(R(own)));
  await yes(person(mem, M, 'edit', 'a', maker, { ...maker, email: 'other@x.com' }, [b, 'other@x.com']), "a member changes the maker's login"); await no(getDoc(R(own))); await yes(person(mem, M, 'edit', 'a', { ...maker, email: 'other@x.com' }, maker, [b, a]), 'and it is undone');
  await yes(person(own, O, 'delete', 'b', ben, { ...ben, email: '' }, [a]), 'kept in the split, without a login'); await no(getDoc(R(mem))); await no(getDoc(R(mem, 'photos', 'f'))); await no(getDocs(collection(mem, 'trips', 't', 'log')));
});
const back = (db, who, opt = {}) => save(db, who, 'back', 'trip', 't', null, details(trip), (b, log) => b.update(R(db), { gone: deleteField(), log }), opt), purge = (db, who, opt = {}) => save(db, who, 'purge', 'trip', 't', details(trip), null, (b, log) => b.update(R(db), { closing: true, log }), { lid: 'P' + ++n, ...opt });
const oldGone = days => env.withSecurityRulesDisabled(async c => { await updateDoc(R(c.firestore()), { gone: { by: 'u2', name: 'M', at: Timestamp.fromMillis(Date.now() - days * 864e5) } }); });
test('a deleted trip keeps everything, takes no changes, and anyone who was on it can bring it back', async () => {
  await no(updateDoc(R(mem), { gone: { by: 'u2', name: 'M', at: serverTimestamp() } }), 'without an entry'); await no(putAway(mem, M, { gone: { by: 'u1', name: 'O', at: serverTimestamp() } }), "in someone else's name"); await no(putAway(mem, M, { gone: { by: 'u2', name: 'M', at: Timestamp.fromMillis(1) } }), 'with a false time'); await no(putAway(mem, M, {}, { bend: { was: { ...details(trip), name: 'z' } } }), 'with a lie');
  await yes(putAway(mem, M), 'a member deletes the trip'); for (const db of [own, mem]) { await yes(getDoc(R(db))); for (const c of ['plans', 'costs', 'posts', 'photos', 'items', 'bookings', 'files', 'chat', 'log']) if (!(await yes(getDocs(collection(db, 'trips', 't', c)))).size) throw new Error(c + ' is empty'); }
  await no(addPlan(mem, M, 'r')); await no(addCost(own, O, 'r')); await no(write(own, O, 'r')); await no(bin(own, O, 'costs', 'c', cost)); await no(unsay(own, O, 'm', hello)); await no(editTrip(own, O, { name: 'x' })); await no(person(own, O, 'delete', 'b', trip.people.b, null, ['owner@x.com']), 'keeping someone from bringing it back'); await no(updateDoc(R(own), { closing: true })); await no(purge(own, O), 'for good, too soon'); await no(deleteDoc(R(own))); await no(deleteDoc(R(own, 'log', (await peek()).log)));
  await no(updateDoc(R(own), { gone: deleteField() }), 'back without an entry'); await no(back(out, { ...M, by: 'u3', email: 'stranger@x.com' }), 'a stranger'); await yes(back(own, O), 'someone else brings it back'); if ((await peek()).gone) throw new Error('still gone'); await yes(addPlan(mem, M, 'r'), 'and it works again'); await yes(putAway(own, O)); await yes(back(mem, M), 'a second time');
});
test('after 30 days a deleted trip can be cleared for good; its name and log stay', async () => {
  await yes(addPlan(mem, M, 'q', {}, { lid: 'Q' })); await oldGone(29); await no(purge(mem, M), '29 days'); await oldGone(31); await no(purge(out, { ...M, by: 'u3', email: 'stranger@x.com' })); await no(updateDoc(R(mem), { closing: true }), 'without an entry'); await no(deleteDoc(R(mem, 'plans', 'p')), 'before it is marked'); await yes(purge(mem, M));
  await no(back(own, O), 'back after that'); await no(addPlan(own, O, 'z')); await no(deleteDoc(R(out, 'plans', 'p'))); for (const [c, i] of [['photos', 'f'], ['posts', 's'], ['posts', 'f'], ['chat', 'm'], ['costs', 'c'], ['plans', 'p'], ['plans', 'q'], ['files', 'tk_0'], ['bookings', 'b'], ['items', 'i']]) await yes(deleteDoc(R(own, c, i)), c);
  await no(updateDoc(R(own), { cleared: true, name: 'x' })); await yes(updateDoc(R(own), { cleared: true })); for (const db of [own, mem]) { await no(deleteDoc(R(db))); await no(deleteDoc(R(db, 'log', 'Q'))); await yes(getDoc(R(db, 'log', 'Q'))); } await no(updateDoc(R(own), { cleared: true, closing: deleteField() }));
});
test('the chat: everyone on the trip writes and deletes, in their own name and by the server clock', async () => {
  await yes(write(mem, M, 'a')); await yes(write(own, O, 'b')); await yes(getDocs(query(collection(mem, 'trips', 't', 'chat'), orderBy('at', 'desc'), limit(40))));
  await no(write(mem, M, 'c', { pid: 'a', name: 'O' }), "in the maker's name"); await no(write(mem, M, 'c', { by: 'u1' })); await no(write(mem, M, 'c', { name: 'Boss' })); await no(write(mem, M, 'c', { at: Timestamp.fromMillis(1) }), 'back-dated'); await no(write(mem, M, 'c', { at: 5 })); await no(write(mem, M, 'c', { text: '' })); await no(write(mem, M, 'c', { text: 'x'.repeat(2001) })); await no(write(mem, M, 'c', { photo: 'x' }));
  await no(updateDoc(R(mem, 'chat', 'a'), { text: 'other words' }), 'your own words later'); await no(updateDoc(R(own, 'chat', 'a'), { text: 'other words' }), "someone else's words"); await no(deleteDoc(R(mem, 'chat', 'a')), 'silently'); await no(unsay(mem, M, 'm', { ...hello, pid: 'b' }), 'a lie about whose it was'); await no(unsay(mem, M, 'm', hello, { bend: { was: { pid: 'a', at: hello.at, text: 'hello' } } }), 'the words in the log');
  await yes(unsay(mem, M, 'm', hello), "a member deletes the maker's message"); await yes(unsay(own, O, 'a', await peek('chat', 'a')), "the maker deletes a member's"); const e = await peek('log', 'x_m'); if (e.by !== 'u2' || JSON.stringify(e).includes('hello')) throw new Error('log entry'); await no(setDoc(R(mem, 'log', 'fake'), { ...M, at: serverTimestamp(), act: 'add', coll: 'chat', ref: 'b', was: null, now: null }));
});
test('nobody can read outside trips', async () => { await no(getDoc(doc(own, 'other', 'x'))); await no(setDoc(doc(own, 'other', 'x'), { a: 1 })); });
test.after(async () => { await env.cleanup(); });
const addItem = (db, who, id, o = {}, opt) => { const p = { ...item, by: who.by, ...o }; return save(db, who, 'add', 'items', id, null, bare(p), (b, log) => b.set(R(db, 'items', id), { ...p, log }), opt); };
test('the shared lists: everyone on the trip adds, takes, ticks and deletes, always with the entry', async () => {
  await yes(addItem(mem, M, 'n1')); await yes(edit(mem, M, 'items', 'i', item, { who: 'b' })); await yes(edit(own, O, 'items', 'i', { ...item, who: 'b' }, { done: true }));
  await no(addItem(mem, M, 'n2', { who: 'nobody' }), 'someone not on the trip'); await no(addItem(mem, M, 'n3', { list: 'other' }), 'unknown list'); await no(addItem(mem, M, 'n4', { by: 'u1' }), 'in another name'); await no(addItem(mem, M, 'n5', { more: 1 }), 'extra field');
  await no(updateDoc(R(mem, 'items', 'i'), { done: false }), 'a tick without an entry'); await no(edit(mem, M, 'items', 'i', { ...item, who: 'b', done: true }, { done: false }, { bend: { was: bare(item) } }), 'a lie about before');
  await no(deleteDoc(R(mem, 'items', 'i')), 'deleted silently'); const now = await peek('items', 'i'); await yes(bin(mem, M, 'items', 'i', now, { last: now.log }));
});
// A booking saved the way the app does it: the booking, its entry and the pieces of its tickets in one go.
const F = (n, parts = 1) => ({ [n]: { name: 'Ticket', type: 'image/jpeg', parts } }), piece = (db, who, id, fid, bk, size = 20) => b => b.set(R(db, 'files', id), { data: blob(size), by: who.by, booking: bk, fid });
const addRide = (db, who, id, o = {}, more = [], opt) => { const p = { ...ride, files: {}, by: who.by, ...o }; return save(db, who, 'add', 'bookings', id, null, card(p), (b, log) => { b.set(R(db, 'bookings', id), { ...p, log }); more.forEach(f => f(b)); }, opt); };
const editRide = (db, who, id, was, patch, touched, more = [], opt) => save(db, who, 'edit', 'bookings', id, card(was), { ...card({ ...was, ...patch }), touched }, (b, log) => { b.update(R(db, 'bookings', id), { ...patch, log }); more.forEach(f => f(b)); }, opt);
test('bookings: everyone on the trip can read and change them; the log names what changed but never the code', async () => {
  await yes(getDoc(R(mem, 'bookings', 'b'))); await yes(getDoc(R(mem, 'files', 'tk_0'))); await yes(getDocs(collection(mem, 'trips', 't', 'files')));
  await yes(addRide(mem, M, 'n1', { code: 'ABC' })); await yes(addRide(mem, M, 'n2', { files: F('q', 2) }, [piece(mem, M, 'q_0', 'q', 'n2', 900000), piece(mem, M, 'q_1', 'q', 'n2', 900000)]));
  await yes(editRide(mem, M, 'b', ride, { code: 'NEW', title: 'Flight home' }, ['code', 'title'])); const l = (await getDocs(collection(mem, 'trips', 't', 'log'))).docs.map(d => JSON.stringify(d.data())).join(); if (/SECRET|NEW|ABC/.test(l)) throw new Error('a code is in the log');
  await no(editRide(mem, M, 'n1', { ...ride, files: {} }, { code: 'X' }, ['note']), 'the wrong part named'); await no(editRide(mem, M, 'n1', { ...ride, files: {} }, { code: 'X', note: 'y' }, ['code']), 'a part left out'); await no(editRide(mem, M, 'n1', { ...ride, files: {} }, { code: 'X' }, ['code', 'note']), 'a part made up');
  await no(updateDoc(R(mem, 'bookings', 'b'), { code: 'Z' }), 'changed silently'); await no(addRide(mem, M, 'n3', { by: 'u1' }), 'in another name'); await no(addRide(mem, M, 'n4', { passport: 'P1' }), 'extra field'); await no(addRide(mem, M, 'n5', {}, [], { bend: { now: { kind: 'flight', title: 'Other', day: '' } } }), 'a lie in the entry');
});
test('tickets come and go only with their booking', async () => {
  await no(setDoc(R(mem, 'files', 'x_0'), { data: blob(5), by: 'u2', booking: 'b', fid: 'x' }), 'a loose ticket'); await no(setDoc(R(mem, 'files', 'tk_1'), { data: blob(5), by: 'u2', booking: 'b', fid: 'tk' }), 'a piece added to a ticket already there');
  await no(setDoc(R(mem, 'files', 'tk_0'), { data: blob(5), by: 'u2', booking: 'b', fid: 'tk' }), 'a ticket swapped'); await no(updateDoc(R(own, 'files', 'tk_0'), { data: blob(6) }), 'a ticket changed by its owner'); await no(deleteDoc(R(mem, 'files', 'tk_0')), 'a ticket deleted alone');
  await no(addRide(mem, M, 'n1', { files: F('z') }, [piece(mem, M, 'z_0', 'z', 'n1', 960000)]), 'a piece too big');
  await yes(editRide(mem, M, 'b', ride, { files: { ...ride.files, ...F('w') } }, ['files'], [piece(mem, M, 'w_0', 'w', 'b')])); await yes(editRide(mem, M, 'b', { ...ride, files: { ...ride.files, ...F('w') } }, { files: F('w') }, ['files'], [b => b.delete(R(mem, 'files', 'tk_0'))]));
  const now = await peek('bookings', 'b'), drop = (db, who, o) => save(db, who, 'delete', 'bookings', 'b', card(now), null, b => { b.delete(R(db, 'bookings', 'b')); b.delete(R(db, 'files', 'w_0')); }, { last: now.log, ...o });
  await no(deleteDoc(R(mem, 'bookings', 'b')), 'a booking deleted silently'); await no(drop(mem, M, { bend: { was: { ...card(now), title: 'Nothing' } } }), 'a lie about what was deleted'); await yes(drop(mem, M)); if (await peek('files', 'w_0')) throw new Error('ticket left behind');
});
// A bill photo saved the way the app does it: the cost, its entry and the pieces of the photo in one go.
const G = (...ids) => Object.fromEntries(ids.map(i => [i, { type: 'image/jpeg', parts: 1 }])), slip = (db, who, id, fid, cid, size = 20) => b => b.set(R(db, 'files', id), { data: blob(size), by: who.by, cost: cid, fid });
const costWith = (db, who, id, bills, more = [], o = {}, opt) => { const p = { ...cost, by: who.by, ...o, bills }; return save(db, who, 'add', 'costs', id, null, bare(p), (b, log) => { b.set(R(db, 'costs', id), { ...p, log }); more.forEach(f => f(b)); }, opt); };
const billEdit = (db, who, id, was, patch, more = [], opt) => { const now = { ...was, ...patch }; for (const k in now) if (now[k] === undefined) delete now[k]; return save(db, who, 'edit', 'costs', id, bare(was), bare(now), (b, log) => { b.update(R(db, 'costs', id), { ...Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v === undefined ? deleteField() : v])), log }); more.forEach(f => f(b)); }, opt); };
test('a bill photo opens for everyone on the trip and for nobody else', async () => {
  await yes(billEdit(mem, M, 'c', cost, { bills: G('g') }, [slip(mem, M, 'g_0', 'g', 'c', 900000)]), 'added to a cost from version 1'); await yes(getDoc(R(own, 'files', 'g_0')), 'the maker'); await yes(getDoc(R(mem, 'files', 'g_0')), 'a member');
  for (const [db, who] of [[out, { ...M, by: 'u3', email: 'stranger@x.com' }], [fake, { ...M, by: 'u4' }], [anon, M]]) {
    await no(getDoc(R(db, 'files', 'g_0')), 'a stranger opens it'); await no(getDocs(collection(db, 'trips', 't', 'files'))); await no(getDocs(query(collection(db, 'trips', 't', 'files'), where('cost', '==', 'c')))); await no(getDoc(R(db, 'costs', 'c'))); await no(deleteDoc(R(db, 'files', 'g_0'))); await no(setDoc(R(db, 'files', 'g_0'), { data: blob(9), by: who.by, cost: 'c', fid: 'g' }));
    await no(costWith(db, who, 's', G('h'), [slip(db, who, 'h_0', 'h', 's')])); await no(billEdit(db, who, 'c', { ...cost, bills: G('g') }, { bills: undefined }, [b => b.delete(R(db, 'files', 'g_0'))]));
  }
  await yes(person(own, O, 'delete', 'b', trip.people.b, { ...trip.people.b, email: '' }, [trip.emails[0]])); await no(getDoc(R(mem, 'files', 'g_0')), 'someone taken off the trip');
});
test('a bill photo comes and goes only with a save of its cost, and the log says so', async () => {
  await yes(costWith(mem, M, 'n', G('g', 'h', 'i'), ['g', 'h', 'i'].map(k => slip(mem, M, k + '_0', k, 'n', 860000)))); await no(costWith(mem, M, 'n4', G('1', '2', '3', '4')), 'four on one cost'); await no(costWith(mem, M, 'n0', {}), 'an empty list'); await no(costWith(mem, M, 'pay', G('p'), [slip(mem, M, 'p_0', 'p', 'pay')], { kind: 'payment', to: 'a' }), 'on a payment');
  await no(setDoc(R(mem, 'files', 'x_0'), { data: blob(5), by: 'u2', cost: 'n', fid: 'x' }), 'a loose photo'); await no(setDoc(R(mem, 'files', 'g_1'), { data: blob(5), by: 'u2', cost: 'n', fid: 'g' }), 'a piece added later'); await no(setDoc(R(mem, 'files', 'g_0'), { data: blob(5), by: 'u2', cost: 'n', fid: 'g' }), 'swapped silently'); await no(updateDoc(R(own, 'files', 'g_0'), { data: blob(5) }), 'changed by the maker'); await no(deleteDoc(R(mem, 'files', 'g_0')), 'deleted alone');
  await no(costWith(mem, M, 'big', G('z'), [slip(mem, M, 'z_0', 'z', 'big', 960000)]), 'too big'); await no(costWith(mem, M, 'as', G('z'), [slip(mem, O, 'z_0', 'z', 'as')]), 'in another name'); await no(costWith(mem, M, 'two', G('z'), [b => b.set(R(mem, 'files', 'z_0'), { data: blob(5), by: 'u2', cost: 'two', booking: 'b', fid: 'z' })]), 'tied to two things');
  const was = await peek('costs', 'n'); await no(updateDoc(R(mem, 'costs', 'n'), { bills: G('g') }), 'removed silently'); await no(billEdit(own, O, 'n', was, { bills: G('g', 'h') }, [b => b.delete(R(own, 'files', 'i_0'))], { bend: { now: bare(was) } }), 'removed with an entry that hides it');
  await yes(billEdit(own, O, 'n', was, { bills: G('g', 'j') }, [b => b.delete(R(own, 'files', 'h_0')), b => b.delete(R(own, 'files', 'i_0')), slip(own, O, 'j_0', 'j', 'n')]), 'swapped'); await yes(billEdit(mem, M, 'n', await peek('costs', 'n'), { bills: undefined }, [b => b.delete(R(mem, 'files', 'g_0')), b => b.delete(R(mem, 'files', 'j_0'))]), 'removed');
  await yes(billEdit(mem, M, 'c', cost, { bills: G('k') }, [slip(mem, M, 'k_0', 'k', 'c')])); const now = await peek('costs', 'c'); await yes(edit(own, O, 'costs', 'c', now, { amount: 6 }), 'the cost still changes as before'); const then = await peek('costs', 'c');
  await no(deleteDoc(R(mem, 'costs', 'c'))); await yes(save(mem, M, 'delete', 'costs', 'c', bare(then), null, b => { b.delete(R(mem, 'costs', 'c')); b.delete(R(mem, 'files', 'k_0')); }, { last: then.log })); if (await peek('files', 'k_0')) throw new Error('bill left behind');
});
test('each person sets only their own language', async () => {
  await yes(setDoc(doc(mem, 'prefs', 'u2'), { lang: 'mr' })); await yes(getDoc(doc(mem, 'prefs', 'u2'))); await no(getDoc(doc(own, 'prefs', 'u2'))); await no(setDoc(doc(own, 'prefs', 'u2'), { lang: 'en' })); await no(setDoc(doc(mem, 'prefs', 'u2'), { lang: 'mr', note: 'x' })); await no(setDoc(doc(anon, 'prefs', 'u2'), { lang: 'en' }));
});
