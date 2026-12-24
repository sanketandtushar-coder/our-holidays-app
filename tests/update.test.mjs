// The phone's copy of the app: works without a signal, swaps to a new version whole, leaves logins and trips alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const src = readFileSync('public/sw.js', 'utf8'), stores = new Map();
let online = true, site = 'one';
class Req { constructor(u, o = {}) { this.url = new URL(typeof u === 'string' ? u : u.url, 'https://app.test/').href; Object.assign(this, { method: 'GET', mode: 'cors' }, o); } }
const fetch = async r => { if (!online) throw new TypeError('offline'); return { ok: true, body: site + ' ' + new URL(new Req(r).url).pathname }; };
const caches = {
  keys: async () => [...stores.keys()], delete: async n => stores.delete(n),
  open: async n => { if (!stores.has(n)) stores.set(n, new Map()); const m = stores.get(n); return { addAll: async rs => { const got = await Promise.all(rs.map(async r => [new URL(r.url).pathname, await fetch(r)])); got.forEach(([k, v]) => m.set(k, v)); }, match: async r => m.get(new URL(new Req(r).url).pathname) }; },
};
function phone(version) {
  const on = {}; vm.runInNewContext(src.replace(/^const VERSION = .*/m, `const VERSION = '${version}';`), { self: { addEventListener: (k, f) => { on[k] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } }, caches, fetch, Request: Req, URL, location: { origin: 'https://app.test' }, Promise });
  const run = async (k, extra = {}) => { let p, done; await new Promise(r => { done = r; on[k]({ waitUntil: x => { p = x; }, respondWith: x => { p = x; }, ...extra }); r(); }); return p; };
  return { install: () => run('install'), activate: () => run('activate'), get: (u, o) => run('fetch', { request: new Req(u, o) }) };
}
test('every file the app loads is in the phone copy, and every listed file exists', () => {
  const list = [...src.match(/FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).filter(f => f !== '/');
  for (const f of list) assert.ok(existsSync('public/' + f), f);
  for (const d of ['js', 'vendor']) for (const f of readdirSync('public/' + d)) if (f.endsWith('.js')) assert.ok(list.includes(`${d}/${f}`), f);
});
test('opens without a signal, and a new version replaces the old one whole', async () => {
  const a = phone('1'); await a.install(); await a.activate(); online = false;
  assert.equal((await a.get('/', { mode: 'navigate' })).body, 'one /'); assert.equal((await a.get('/js/app.js')).body, 'one /js/app.js');
  await assert.rejects(phone('2').install()); assert.equal((await a.get('/js/app.js')).body, 'one /js/app.js'); // half a download changes nothing
  online = true; site = 'two'; const b = phone('2'); await b.install(); await b.activate();
  assert.deepEqual([...stores.keys()], ['app-2']); assert.equal((await b.get('/js/app.js')).body, 'two /js/app.js');
});
test('login pages, other sites and saving are left alone', async () => {
  const b = phone('2'); assert.equal(await b.get('/__/auth/action?mode=verifyEmail', { mode: 'navigate' }), undefined); assert.equal(await b.get('https://firestore.googleapis.com/x'), undefined); assert.equal(await b.get('/x', { method: 'POST' }), undefined);
});
