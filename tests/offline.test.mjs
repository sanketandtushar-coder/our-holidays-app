// Aeroplane mode: a member opens the trip once with a signal, closes the app, the connection is cut for
// real, and the app is opened again. Codes, tickets, lists and plans have to be there from the phone alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { cpSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import 'fake-indexeddb/auto'; // stands in for the phone's own storage, and outlives the app being closed
import { openApp } from './browser.mjs';
let cut = false; const open = new Set(), connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...a) { if (cut) { process.nextTick(() => this.destroy(Object.assign(new Error('aeroplane mode'), { code: 'ENETUNREACH' }))); return this; } open.add(this); this.once('close', () => open.delete(this)); return connect.apply(this, a); };
const pockets = new Map(); globalThis.caches = { open: async () => ({ match: async k => { const r = pockets.get(String(k.url || k)); return r && r.clone(); }, put: async (k, r) => { pockets.set(k, r); }, keys: async () => [...pockets.keys()].map(k => ({ url: 'https://app.test' + k, key: k })), delete: async r => pockets.delete(r.key) }), delete: async () => pockets.clear() };
const P = 'demo-holiday', config = { apiKey: 'fake', authDomain: 'x', projectId: P, appId: '1:1:web:1' };
const copy = () => { const dir = mkdtempSync(join(tmpdir(), 'off-')); cpSync(resolve('public'), dir, { recursive: true }); writeFileSync(join(dir, 'package.json'), '{"type":"module"}'); writeFileSync(join(dir, 'config.js'), `export const firebaseConfig = ${JSON.stringify(config)};`); return dir; };
const say = b => b.text(), T = { emulator: true, noSky: true };

// Goes where a person would: the four at the bottom, or Home and then one of its rooms.
const ROOM = { Photos: 'share', Search: 'search', Lists: 'lists', Bookings: 'bookings' };
const tabOn = async (x, n) => { if (n === 'Home') return x.$('nav') && x.press('nav [data-v=today]'); if (!ROOM[n]) return x.press('nav button', n); await x.press('nav [data-v=today]'); await x.press(`.paint [data-v=${ROOM[n]}]`); };
test('after one visit with a signal, bookings and tickets open in aeroplane mode', async () => {
  await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${P}/accounts`, { method: 'DELETE' }); await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${P}/databases/(default)/documents`, { method: 'DELETE' });
  const dir = copy(), b = await openApp(dir, { test: T }), { $, press, fill, submit, until, w } = b;
  await until(() => $('[data-form=door]'), 'login'); await press('[data-do=door]', "I'm new here"); fill('#d-name', 'Asha'); fill('#d-email', 'asha@example.org'); fill('#d-pass', 'beach-days-27'); await submit('door'); await until(() => /One last step/.test(say(b)), 'confirm');
  let mail; for (let i = 0; i < 80 && !mail; i++) { await b.wait(50); mail = ((await (await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${P}/oobCodes`)).json()).oobCodes || []).filter(m => m.email === 'asha@example.org' && m.requestType === 'VERIFY_EMAIL').at(-1); } await fetch(mail.oobLink, { redirect: 'manual' }); await press('[data-do=recheck]'); await until(() => /No trips yet/.test(say(b)), 'home');
  await press('[data-do=tripForm]'); fill('#t-name', 'Goa'); fill('#t-place', 'South Goa'); fill('#t-start', '2027-02-18'); fill('#t-end', '2027-02-22'); await submit('trip'); await until(() => $('nav'), 'trip');
  await tabOn(b, 'Bookings'); await press('[data-do=bookingForm]'); fill('#b-title', 'Flight to Goa'); fill('#b-day', '2027-02-18'); fill('#b-code', 'QWE123');
  const pdf = new TextEncoder().encode('%PDF-1.7 ticket'); Object.defineProperty($('#b-file'), 'files', { value: [{ name: 'pass.pdf', type: 'application/pdf', size: pdf.length, slice: (a, z) => new Blob([pdf.slice(a, z)]), arrayBuffer: async () => pdf.buffer }] }); await submit('booking'); await until(() => /QWE123/.test(say(b)) && /Saved on this phone/.test(say(b)), 'booking'); await b.wait(1200);
  // someone else's cost with a bill that this phone has never opened
  const base = `http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`, admin = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }, S = v => ({ stringValue: v }), N = v => ({ integerValue: v }), trips = (await (await fetch(base + '/trips', { headers: admin })).json()).documents, me = Object.keys(trips[0].fields.people.mapValue.fields)[0]; const tripUrl = 'http://127.0.0.1:8080/v1/' + trips[0].name;
  await fetch(`${tripUrl}/costs?documentId=other`, { method: 'POST', headers: admin, body: JSON.stringify({ fields: { kind: S('cost'), title: S('Lunch'), amount: N(50), cur: S('INR'), rate: N(1), cat: S('food'), day: S('2027-02-18'), paidBy: S(me), among: { arrayValue: { values: [S(me)] } }, parts: { nullValue: null }, bills: { mapValue: { fields: { zz: { mapValue: { fields: { type: S('image/jpeg'), parts: N(1) } } } } } }, by: S('x'), at: N(5) } }) });
  await press('nav button', 'Money'); await until(() => /Lunch/.test(say(b)), 'the cost arrives'); await b.wait(500); await press('nav button', 'Chat'); fill('#chat-text', 'Sent with a signal'); await submit('chat'); await until(() => /Sent with a signal/.test($('#talk').textContent), 'chat'); await b.wait(500);

  // the app is closed: everything it held in memory is gone, only the phone's storage stays
  const { getApp, deleteApp } = await import(join(dir, 'vendor/firebase-app.js')); await deleteApp(getApp()); w.close();
  cut = true; for (const s of open) s.destroy(); await assert.rejects(fetch('http://127.0.0.1:8080/')); // no way out any more

  const again = await openApp(copy(), { test: T }); Object.defineProperty(globalThis.navigator, 'onLine', { value: false, configurable: true });
  await again.until(() => again.$('nav'), 'the trip opens by itself, still signed in', 20000); assert.match(say(again), /No signal/); await again.until(() => /1 booking/.test(say(again)), 'the booking is counted on the opening page');
  await tabOn(again, 'Bookings'); await again.until(() => /Saved on this phone/.test(say(again)), 'says it is on the phone'); await again.press('.booking [data-do=file]'); await again.until(() => /Open the PDF/.test(again.$('#viewer').textContent), 'ticket opens');
  assert.equal(await [...pockets.values()][0].clone().text(), '%PDF-1.7 ticket');
  await again.press('#viewer [data-do=close]'); await tabOn(again, 'Lists'); again.fill('#q-pack', 'Torch'); again.$('[data-form=item][data-id=pack]').dispatchEvent(new again.w.Event('submit', { bubbles: true, cancelable: true })); await again.until(() => /Torch/.test(again.$('.item')?.textContent), 'things can still be added');
  // a bill snapped without a signal opens at once, waits on this phone, and goes up when the signal is back
  await again.press('nav button', 'Money'); await again.press('.slip'); await again.until(() => /isn't on this phone yet/.test(again.$('#viewer').textContent), 'says a bill it never opened is not here'); await again.press('#viewer [data-do=close]');
  await again.press('.sign [data-do=costForm]'); again.fill('#c-title', 'Coconuts'); again.fill('#c-amount', '120'); Object.defineProperty(again.$('#c-snap'), 'files', { value: [new again.w.File(['x'], 'IMG_1.jpg', { type: 'image/jpeg' })] }); again.$('#c-snap').dispatchEvent(new again.w.Event('input', { bubbles: true })); await again.until(() => again.$('.tile img'), 'photo'); await again.submit('cost');
  const row = () => again.$$('li').find(x => x.querySelector('h3')?.textContent === 'Coconuts'); await again.until(() => row()?.querySelector('.slip'), 'saved without a signal'); await again.press(row().querySelector('.slip')); await again.until(() => again.$('#viewer .bills img')?.src.startsWith('blob:'), 'its bill opens without a signal'); await again.press('#viewer [data-do=close]');
  await again.press('nav button', 'Chat'); await again.until(() => /Sent with a signal/.test(again.$('#talk').textContent), 'older messages can be read'); again.fill('#chat-text', 'From the train'); await again.submit('chat'); await again.until(() => /From the train.*Waiting for a signal/.test(again.$('#talk').textContent), 'and one can be written');
  cut = false; Object.defineProperty(globalThis.navigator, 'onLine', { value: true, configurable: true }); again.w.dispatchEvent(new again.w.Event('online')); let up; for (let i = 0; i < 300 && !up; i++) { await again.wait(250); up = ((await (await fetch(`${tripUrl}/files`, { headers: admin })).json()).documents || []).find(d => d.fields.cost); } assert.ok(up, 'the bill is in the shared trip after the signal came back'); await again.until(() => !/Waiting for a signal/.test(again.$('#talk').textContent), 'the message went up', 20000); const lines = (await (await fetch(`${tripUrl}/chat`, { headers: admin })).json()).documents.map(d => d.fields.text.stringValue); assert.equal(lines.filter(x => x === 'From the train').length, 1);
});
