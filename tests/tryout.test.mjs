// Presses through the try-out version: people, plans, costs, photos, thoughts and search.
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { openApp } from './browser.mjs';
const b = await openApp(resolve(process.env.APP || 'public'));
const { $, $$, press, fill, submit, text, until, w } = b;
// Goes where a person would: the four at the bottom, or Home and then one of its rooms.
const ROOM = { Photos: 'share', Search: 'search', Lists: 'lists', Bookings: 'bookings' };
const tabOn = async (x, n) => { if (n === 'Home') return x.$('nav') && x.press('nav [data-v=today]'); if (!ROOM[n]) return x.press('nav button', n); await x.press('nav [data-v=today]'); await x.press(`.paint [data-v=${ROOM[n]}]`); };
const tab = n => tabOn(b, n);
const kind = async n => { if (!$('.ways')) await press('header [data-do=up]'); await press('.ways [data-do=kind]', n); };

const menu = async n => { await press('header [data-do=more]'); await press('#sheet .news button', n); }; // the three dots

test('opens on the sample trip', async () => { await until(() => /Goa with everyone/.test(text()), 'trip'); assert.match(text(), /made-up people/); });
test('add a person, invite them', async () => {
  await tab('Home'); await press('.paint [data-v=people]'); await press('[data-do=personForm]', 'Add');
  fill('#n-name', 'Dev <b>'); fill('#n-email', 'Dev@Example.com'); await submit('person');
  assert.match($('#sheet').textContent, /Invite Dev/); assert.match($('#inv').textContent, /dev@example.com/);
  assert.match($('#sheet a').href, /^https:\/\/wa\.me\/\?text=/);
  await press('[data-do=copy]'); assert.match(globalThis.copied, /dev@example\.com/);
  await press('#sheet [data-do=close]'); assert.match(text(), /Dev <b>/); assert.equal($$('#app h3 b').length, 0);
  await press('[data-do=personForm]', 'Add'); fill('#n-name', 'Twin'); fill('#n-email', 'dev@example.com'); await submit('person');
  assert.match($('#sheet .err').textContent, /already has that email/); await press('#sheet [data-do=close]');
  await press('[data-do=personForm]', 'Add'); fill('#n-name', 'Bub'); fill('#n-child', true); assert.equal($('#n-email-row').hidden, true); fill('#n-age', '3'); await submit('person');
  assert.match(text(), /Child, age 3/);
});
test('add a plan, join it, edit it, delete it', async () => {
  await tab('Plans'); await press('[data-do=planForm]', 'Add');
  fill('#p-title', 'Night market'); fill('#p-day', '2027-02-20'); fill('#p-time', '18:00'); fill('#p-link', 'javascript:alert(1)'); await submit('plan');
  assert.match($('#sheet .err').textContent, /https/); fill('#p-link', 'https://example.com/m'); await submit('plan');
  const li = () => $$('.plan').find(x => x.textContent.includes('Night market')); assert.ok(li()); assert.equal(li().querySelector('a').href, 'https://example.com/m');
  assert.equal(li().querySelector('.in').getAttribute('aria-pressed'), 'true'); await press(li().querySelector('.in')); assert.equal(li().querySelector('.in').getAttribute('aria-pressed'), 'false');
  await press(li().querySelector('.open')); fill('#p-title', 'Night bazaar'); fill('#p-done', true); await submit('plan'); assert.match(text(), /Night bazaar/); assert.ok($('.plan.done'));
  await press($('.plan.done .open')); await press('[data-do=binPlan]'); await press('[data-do=yes]'); assert.doesNotMatch(text(), /Night bazaar/);
});
test('add a cost, split it evenly and unevenly, settle it', async () => {
  await tab('Money'); const before = text(); await press('[data-do=costForm]', 'Add');
  fill('#c-title', 'Taxi'); fill('#c-amount', '1,200'); const names = $$('[name=in]'); names.forEach((x, i) => { x.checked = i < 2; });
  fill('#c-amount', '1,200'); assert.match($('#each').textContent, /600 each/); await submit('cost'); assert.match(text(), /Taxi/); assert.notEqual(before, text());
  await press('[data-do=costForm]', 'Taxi'); fill('#c-uneven', true); const p = $$('[data-part]').filter(i => !i.hidden); assert.equal(p.length, 2);
  p[0].value = '1000'; fill('#' + p[1].id, '100'); assert.match($('#each').textContent, /100 still/); await submit('cost'); assert.match($('#sheet .err').textContent, /add up to/);
  fill('#' + p[1].id, '200'); assert.match($('#each').textContent, /Adds up/); await submit('cost'); assert.ok(!$('#sheet').hasAttribute('open'));
  await press('[data-do=costForm]', 'Add'); fill('#c-title', 'Sunscreen'); fill('#c-amount', '20.50'); fill('#c-cur', 'AUD'); await submit('cost'); assert.match(text(), /1,353/); assert.match(text(), /\$20\.50/);
  // everyone's line: paid, share and what is left, and the same numbers behind it
  const row = n => $$('.spent li').find(x => x.textContent.includes(n)).textContent; assert.match(row('Rohan'), /owes ₹.*₹1,500/); assert.match($('.sum').textContent, /you paid.*your share.*all of us/);
  await press($$('[data-do=ledgerOf]').find(x => /Rohan/.test(x.textContent))); assert.match($('#sheet').textContent, /Rohan's money[^]*Kayak deposit[^]*Train tickets/); await press('#sheet [data-do=close]');
  // a part paid back leaves the rest open
  await press('[data-do=payForm]'); const full = +$('#y-amount').value; fill('#y-amount', String(full - 100)); await submit('pay'); assert.match($('.owe').parentElement.textContent, /₹100(?!,)/);
  for (let i = 0; i < 12 && $('[data-do=payForm]'); i++) { await press('[data-do=payForm]'); await submit('pay'); }
  assert.match(text(), /All square/); await press('[data-do=undoPay]'); await press('[data-do=yes]'); assert.doesNotMatch(text(), /All square/);
});
test('post a thought and a photo, heart it, open it, delete it', async () => {
  await tab('Photos'); fill('#say-text', 'Can\'t wait <script>'); await submit('say'); assert.match($('.post').textContent, /Can't wait <script>/);
  await press('[data-do=photoForm]'); const f = new w.File(['x'], 'a.jpg', { type: 'image/jpeg' }); Object.defineProperty($('#ph-file'), 'files', { value: [f] }); $('#ph-file').required = false;
  fill('#ph-text', 'Us at the airport'); assert.match($('#ph-words').textContent, /choose photos/i); await submit('photo'); await until(() => /Us at the airport/.test($('.post').textContent), 'photo');
  assert.ok(globalThis.drawn <= 1600); assert.ok($('.post img').src.startsWith('data:image/jpeg'));
  await press('.post .heart'); assert.equal($('.post .heart').getAttribute('aria-pressed'), 'true');
  await press('.post .pic'); assert.ok($('#viewer').hasAttribute('open')); await press('#viewer [data-do=close]');
  await press('.post [data-do=binPost]'); await press('[data-do=yes]'); assert.doesNotMatch(text(), /airport/);
});
test('find something to do: topics, words, one tap into the plans, and other sites filled in', async () => {
  await tab('Search'); await kind('Things to do'); await until(() => $$('.spot').length, 'things to do'); const urls = () => $$('#sites .site').map(a => a.href), names = () => $$('.spot h3').map(x => x.textContent);
  assert.ok($$('.spot a').every(a => a.href.startsWith('https://'))); assert.match($('.spots').parentElement.textContent, /CC BY-SA 4\.0/); assert.equal(urls().length, 5);
  await press('[data-do=topic]', 'Scuba'); assert.deepEqual(names(), ['Scuba diving from Palolem']); assert.match(urls()[0], /maps\/search\/\?api=1&query=scuba%20diving%20in%20South%20Goa/); assert.match(urls()[1], /tripadvisor\.com\/Search\?q=scuba%20diving%20South%20Goa/); assert.match(urls()[2], /tags\/water-sports/);
  assert.equal($$('[data-do=topic]').length, 1); await press('[data-do=topic]', 'Scuba'); assert.ok($$('[data-do=topic]').length > 9); fill('#look-q', 'waterfall'); assert.ok(names().includes('Dudhsagar Falls day trip')); fill('#look-q', 'paragliding'); assert.match(text(), /Nothing in the free guides/); assert.match(urls()[0], /paragliding%20in%20South%20Goa/);
  fill('#look-q', 'kayak'); await press('[data-do=addSpot]'); assert.match($('.spot').textContent, /In our plans/); await tab('Plans'); const li = $$('.plan').find(x => /Kayaks at Palolem/.test(x.textContent)); assert.match(li.textContent, /Wikivoyage/); assert.match(li.querySelector('a').href, /google\.com\/maps/);
  await tab('Search'); await kind('Things to do'); fill('#look-place', 'Lisbon'); await b.wait(900); assert.match(text(), /holds South Goa only/); fill('#look-place', 'South Goa'); await b.wait(900);
});
test('cheap deals: only links, no prices of our own, and what we saved ourselves', async () => {
  await kind('Cheap deals'); const urls = () => $$('#sites .site').map(a => a.href); assert.match(urls()[0], /booking\.com.*order=price/); assert.doesNotMatch($('#sites').textContent, /₹|%|\$/); assert.match(text(), /Type where you fly from/);
  fill('#look-from', 'Mumbai'); assert.ok(urls().some(u => /skyscanner.*\/bom\/goi\/.*sortby=cheapest/.test(u)));
  await press('[data-do=planForm]', 'Save it'); fill('#p-title', 'Guest house near the beach'); fill('#p-price', '18000'); fill('#p-link', 'https://example.com/room'); await submit('plan'); await tab('Search'); await kind('Cheap deals'); assert.match($('#sites').textContent, /Saved by us.*Guest house near the beach.*₹18,000/);
});
test('search opens each stay and flight site with the trip filled in', async () => {
  await kind('Places to stay'); const urls = () => $$('#sites .site').map(a => a.href);
  assert.equal(urls().length, 6); assert.ok(urls().every(u => u.startsWith('https://'))); assert.match(urls()[0], /ss=South%20Goa&checkin=2027-02-18&checkout=2027-02-22&group_adults=\d&no_rooms=2/);
  fill('#look-adults', '5'); fill('#look-ages', '1'); assert.match(urls()[0], /group_adults=5&no_rooms=2&group_children=1&age=1/);
  fill('#look-end', '2027-02-01'); assert.match(text(), /has to be after/); fill('#look-end', '2027-02-22');
  await kind('Flights'); fill('#look-from', ''); assert.match(text(), /Type a city/); fill('#look-from', 'Pune (PNQ)'); assert.match(urls()[0], /\/pnq\/goi\/270218\/270222\//);
  // a place typed any way goes along; a misspelt one gets the right name offered; a site that can't take it offers a copy
  await kind('Places to stay'); fill('#look-place', 'goa'); assert.ok(urls().some(u => /trip\.com\/hotels\/list\?provinceId=10569/.test(u))); assert.match(urls()[0], /ss=Goa%2C%20India&dest_id=4127/); assert.equal($$('.maybe').length, 0); assert.ok($$('#towns option').some(o => o.value === 'Pune'));
  fill('#look-place', 'Mahabaleshwr'); assert.match($('.maybe').textContent, /Did you mean Mahabaleshwar/); await press('[data-do=placeIs]'); assert.equal($('#look-place').value, 'Mahabaleshwar'); assert.equal($$('.maybe').length, 0); assert.ok(urls().some(u => /trip\.com.*city=60119/.test(u)));
  fill('#look-place', 'Chiplun'); assert.equal($$('[data-do=copyPlace]').length, 3); assert.match(text(), /can't take this place/); await press('[data-do=copyPlace]'); assert.equal(globalThis.copied, 'Chiplun');
  fill('#look-place', 'Pune'); await kind('Flights'); assert.equal($('#look-to').value, 'Pune (PNQ)'); fill('#look-to', 'Delhi'); await kind('Places to stay'); fill('#look-place', 'Nagpur'); await kind('Flights'); assert.equal($('#look-to').value, 'Delhi', 'a chosen airport stays');
  await press('[data-do=planForm]', 'Save it'); fill('#p-title', 'Dolphins'); await submit('plan'); assert.match(text(), /Dolphins/);
});
test('the log shows who did what, and puts back what was deleted', async () => {
  await menu('Who did what'); await until(() => $$('.entry').length > 5, 'log'); const log = () => $$('.entry').map(x => x.textContent);
  assert.match(log()[0], /You added the plan "Dolphins"/); assert.ok(log().some(x => /You deleted the plan "Night bazaar".*Put it back/.test(x))); assert.ok(log().some(x => /You added Dev <b>/.test(x))); assert.ok(log().some(x => /You deleted a photo/.test(x)));
  assert.ok(log().some(x => /Asha changed the cost "Travel cot and floaties".*Amount: A\$85.*was A\$65/.test(x))); assert.ok(log().some(x => /Vikram changed the trip.*Budget: ₹60,000, was ₹50,000/.test(x)));
  await press('[data-do=logKind]', 'Money'); assert.ok(log().every(x => /cost|₹|\$/.test(x))); assert.ok(log().some(x => /took back the payment of ₹/.test(x))); assert.ok(log().some(x => /changed the cost "Taxi".*Split between/.test(x)));
  await press('[data-do=logKind]', 'Plans'); const gone = $$('.entry').find(x => /Night bazaar/.test(x.textContent) && x.querySelector('[data-do=putBack]')); await press(gone.querySelector('[data-do=putBack]')); await until(() => /You put back the plan "Night bazaar"/.test(text()), 'put back'); assert.ok(!$$('.entry').some(x => /Night bazaar/.test(x.textContent) && x.querySelector('[data-do=putBack]')));
  await tab('Plans'); assert.match(text(), /Night bazaar/);
});
test('find anything across the trips', async () => {
  await press('header [data-do=find]'); fill('#find-q', 'kayak'); await until(() => /Kayaking/.test($('#hits').textContent) && /Kayak deposit/.test($('#hits').textContent), 'hits'); fill('#find-q', 'zzz'); assert.match($('#hits').textContent, /Nothing found/);
  fill('#find-q', 'kayak deposit'); await press('[data-do=hit]'); await until(() => $('#c-title')?.value === 'Kayak deposit', 'cost opens'); await press('#sheet [data-do=close]');
  await press('header [data-do=find]'); fill('#find-q', 'thali dinner'); assert.match($('#hits').textContent, /Nothing found/); fill('#find-q', 'dreaming'); await press('[data-do=hit]'); await until(() => $('#viewer').hasAttribute('open'), 'photo opens'); await press('#viewer [data-do=close]');
});
test('make a new trip, edit it, delete it; start over', async () => {
  await tab('Home'); await press('[data-do=home]'); await press('[data-do=tripForm]'); fill('#t-name', 'Pune weekend'); fill('#t-place', 'Pune'); fill('#t-start', '2027-02-20'); fill('#t-end', '2027-02-18'); await submit('trip'); assert.match($('#sheet .err').textContent, /last day/);
  fill('#t-end', '2027-02-21'); await submit('trip'); assert.match(text(), /Pune weekend/); assert.match(text(), /Who's coming\?/); await press('[data-do=later]'); await press('[data-do=later]'); assert.match($('.upnext').textContent, /First, one idea/); assert.ok(!$('[data-do=goaForm]'), 'only for Goa');
  await menu('Edit trip'); fill('#t-name', 'Pune week'); await submit('trip'); assert.match(text(), /Pune week(?!end)/);
  await menu('Who did what'); await until(() => /You started the trip/.test(text()) && /You changed the trip.*Name: Pune week, was Pune weekend/.test(text()), 'its own log'); await tab('Home'); await press('[data-do=home]'); await press('[data-do=find]'); fill('#find-q', 'pune'); await until(() => /Pune week/.test($('#hits').textContent), 'found from home'); await press('[data-do=hit]'); await until(() => $('nav'), 'opens');
  await menu('Edit trip'); await press('[data-do=binTrip]'); await press('[data-do=yes]'); assert.match(text(), /This trip is deleted/); await tab('Home'); await press('[data-do=home]'); assert.ok(!$$('.trip').some(x => /Pune week/.test(x.textContent))); assert.match($('.bin').textContent, /Pune week/);
  await press('[data-do=open]'); await press('[data-do=reset]'); await press('[data-do=yes]'); assert.doesNotMatch(text(), /Dolphins/);
});
test('the opening page changes before, during and after the trip', async () => {
  const when = v => press(`[data-do=when][data-v=${v}]`);
  await when('before'); assert.match($('.cover').textContent, /days? to go/); assert.match(text(), /Since you last looked/); assert.equal($$('.stop').length, 5); assert.equal($$('.village').length, 1);
  await when('during'); assert.match($('.cover').textContent, /Day 2 of 5/); assert.match($('.cover').textContent, /3:20 pm there\. Sunset around 6:4\d pm/); assert.match($('.line .next').textContent, /Kayaking.*In 1 h 10 min/); assert.match($('.upnext').textContent, /Next for you, 1 of \d.*Kayaking.*4:30 pm, in 1 h 10 min/); assert.match($('.stop.on').textContent, /Day 2/);
  await press('[data-do=doToday]'); assert.match($('ul.line').textContent, /Card games/);
  await when('after'); assert.match(text(), /We did it/); assert.match($('.recap').textContent, /5days11photos/); assert.ok(!$('.upnext')); await tab('Photos'); assert.match(text(), /9\/9/); await tab('Home');
});
test('say in or not for me from the opening page', async () => {
  await press('[data-do=when][data-v=before]'); await tab('Home'); const all = async () => { const seen = []; for (let i = 0; i < 9; i++) { seen.push($('.upnext h2').textContent); if (!$('[data-do=later]')) break; await press('[data-do=later]'); } return seen; };
  assert.ok((await all()).includes('Are you in for Kayaking?')); while (!/Kayaking/.test($('.upnext').textContent)) await press('[data-do=later]'); await press('.upnext [data-do=pass]'); assert.ok(!(await all()).includes('Are you in for Kayaking?'));
  await tab('Plans'); await press($$('.plan').find(x => /Kayaking/.test(x.textContent)).querySelector('.in')); assert.equal($$('.plan').find(x => /Kayaking/.test(x.textContent)).querySelector('.in').getAttribute('aria-pressed'), 'true');
});
test('a ready-made Goa plan: only what is ticked, on the right days, and never twice', async () => {
  await tab('Home'); await press('header [data-do=home]'); await press('[data-do=tripForm]'); fill('#t-name', 'Three days'); fill('#t-place', 'Goa'); fill('#t-start', '2027-03-05'); fill('#t-end', '2027-03-07'); await submit('trip'); await press('.upnext [data-do=later]'); await press('.upnext [data-do=later]'); await press('.upnext [data-do=goaForm]');
  assert.equal($$('#sheet [name=pick]').length, 7, 'the nap is only offered with a small child along'); $('#g-a2').checked = false; await submit('goa'); await until(() => /Temple in the morning/.test(text()), 'added'); assert.doesNotMatch(text(), /Veg thali dinner/);
  assert.match($$('.stop')[0].textContent, /Day 1.*Beach at sunset/); assert.match($$('.stop')[1].textContent, /Temple.*Spice farm/); assert.match($$('.stop')[2].textContent, /last hour.*Market/); assert.ok(!$('.upnext [data-do=goaForm]'));
  await tab('Plans'); await press('[data-do=goaForm]'); assert.deepEqual($$('#sheet [name=pick]').map(x => x.value), ['a2']); await press('#sheet [data-do=close]'); assert.equal($$('.dayplan .band').length, 3);
  await tab('Home'); await press('.stop'); assert.equal($('nav [aria-current]').dataset.v, 'plan'); await tab('Home'); await press('[data-do=keepsake]'); assert.match(decodeURIComponent($('#keep').src), /Three days[^]*Day 3, Sunday/); await press('#viewer [data-do=close]');
  await menu('Edit trip'); await press('[data-do=binTrip]'); await press('[data-do=yes]'); await press('header [data-do=home]'); await press('[data-do=open]');
  await tab('Plans'); assert.match($('.nap').textContent, /A nap for Tara: 11:30 am to 4:30 pm is free/);
});
test('everyone picks their own figure: it shows on the path, stays out of the lists, and the log tells it', async () => {
  await tab('Home'); await press('[data-do=when][data-v=before]'); assert.equal($$('.walker').length, 6); const left = $('.paint [data-v=lists]').textContent; while (!/Which one is you/.test($('.upnext').textContent)) await press('[data-do=later]');
  await press('.upnext [data-do=figureForm]'); const was = $('#fig').innerHTML; await press('[name=f1][value="2"]'); await press('[name=f2][value="2"]'); assert.notEqual($('#fig').innerHTML, was, 'the picture follows'); await submit('figure');
  assert.ok(!/Which one is you/.test(text())); assert.equal($('.paint [data-v=lists]').textContent, left); const pick = () => JSON.parse(w.localStorage.getItem('looks')).sample; assert.ok(Object.values(pick()).some(n => n.join() === '2,2,2,' + n[3] + ',0'));
  await press($$('.walker').find(x => x.getAttribute('aria-label') === 'Tara')); assert.match($('#sheet').textContent, /Tara.*Child, age 2.*Change the figure/); await press('#sheet [data-do=figureForm]'); await press('[name=f3][value="6"]'); await submit('figure');
  await part('Lists'); assert.ok(!/Figure \d/.test(text())); await menu('Who did what'); assert.match(text(), /You picked a figure\d/); assert.match(text(), /You picked a figure for Tara/); assert.ok(!/Figure \d/.test(text()));
  await press('header [data-do=find]'); fill('#find-q', 'figure'); await b.wait(40); assert.ok(!/Figure \d/.test($('#hits').textContent)); await press('#sheet [data-do=close]');
});
test('find a photo for the hunt, several at once', async () => {
  await press('[data-do=when][data-v=before]'); await tab('Photos'); await press('[data-do=mission][data-v=chai]'); assert.match($('#sheet').textContent, /The best chai/);
  const jpg = n => new w.File(['x'], n + '.jpg', { type: 'image/jpeg' }); Object.defineProperty($('#ph-file'), 'files', { value: [jpg('a')] }); await submit('photo'); await until(() => /1\/9/.test(text()), 'found one');
  assert.ok($('.board .got img')); await press('[data-do=mission][data-v=chai]'); assert.equal($$('.reel button').length, 1); await press('.reel button'); assert.ok($('#viewer').hasAttribute('open')); await press('#viewer [data-do=close]'); assert.ok($('#sheet').hasAttribute('open')); await press('#sheet [data-do=close]');
  await tab('Photos'); const n = $$('.post').length; await press('[data-do=photoForm]'); Object.defineProperty($('#ph-file'), 'files', { value: [jpg('b'), jpg('c'), jpg('d')] }); await submit('photo'); await until(() => $$('.post').length === n + 3, 'three photos');
});
test('watch the story to the end', async () => {
  await press('[data-do=when][data-v=after]'); await press('[data-do=play]'); await until(() => $('#story').hasAttribute('open'), 'story'); assert.match($('#story').textContent, /Goa with everyone/);
  let days = '', n = 0; while (!/That was us/.test($('#story').textContent) && n++ < 60) { await press('.side.right'); days += $('#story').textContent; }
  assert.match(days, /Day 1, Thursday/); assert.match(days, /Day 4, Sunday/); assert.match(days, /She said "sea" today/); assert.match($('#story').textContent, /9\/9found/);
  await press('.side.left'); assert.doesNotMatch($('#story').textContent, /That was us/); await press('[data-do=hold]'); await press('[data-do=shut]'); assert.ok(!$('#story').hasAttribute('open'));
});

const part = tab;
const row = t => $$('.item').find(x => x.textContent.includes(t));
test('the shared lists: who brings what, ticking off, ready-made things', async () => {
  await press('[data-do=when][data-v=before]'); await tab('Home'); assert.match($('.paint [data-v=lists]').textContent, /left to pack/); await part('Lists'); assert.ok($$('.beads i').length > 9); assert.match(text(), /Who brings what/); assert.match(row('Sunscreen').textContent, /Asha brings it/); assert.match(row('Ask the hotel').textContent, /You do it/);
  await press(row('Mosquito').querySelector('[data-do=take]')); assert.match(row('Mosquito').textContent, /You bring it/);
  await press(row('First aid').querySelector('[data-do=tick]')); assert.equal(row('First aid').querySelector('.box').getAttribute('aria-checked'), 'true');
  fill('#q-baby', 'Red bucket'); await $('[data-form=item][data-id=baby]').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await b.wait(40); assert.match(row('Red bucket').textContent, /I'll bring it/);
  await press(row('Red bucket').querySelector('.open')); fill('#i-who', 'rohan'); await submit2('#sheet [data-form=item]'); assert.match(row('Red bucket').textContent, /Rohan brings it/);
  await press($$('[data-do=readyForm]')[1]); assert.ok(!/Nappies$/.test($('#sheet').textContent)); const n = $$('.item').length; $$('#sheet [name=pick]').slice(0, 2).forEach(x => { x.checked = true; }); await submit('ready'); assert.equal($$('.item').length, n + 2);
  await press('[data-do=show]', 'Mine'); assert.ok(row('Mosquito') && !row('Sunscreen')); await press('[data-do=show]', 'Nobody'); assert.ok(!row('Mosquito')); await press('[data-do=show]', 'Everything');
  await press(row('Red bucket').querySelector('.open')); await press('[data-do=binItem]'); await press('[data-do=yes]'); assert.ok(!row('Red bucket'));
  await menu('Who did what'); await press('[data-do=logKind]', 'Lists'); const log = $$('.entry').map(x => x.textContent);
  for (const r of [/You deleted "Red bucket" from the list.*Put it back/, /You ticked off "First aid kit"/, /You changed "Mosquito repellent" on the list.*you has it now|You changed "Mosquito repellent" on the list/, /You added "Red bucket" to the list/, /Rohan ticked off "Speaker"/]) assert.ok(log.some(x => r.test(x)), String(r));
  await press('[data-do=putBack]'); await tab('Plans'); await part('Lists'); assert.ok(row('Red bucket'));
});
const submit2 = async s => { $(s).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await b.wait(40); };
const file = (bytes, name, type) => { const f = new w.File([bytes], name, { type }), u = typeof bytes === 'string' ? new TextEncoder().encode(bytes) : bytes; f.arrayBuffer = async () => u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength); f.slice = (a, z) => ({ arrayBuffer: async () => u.slice(a, z).buffer }); return f; };
test('bookings hold codes and tickets, and refuse ID and card numbers', async () => {
  await tab('Home'); assert.match($('.paint [data-v=bookings]').textContent, /Beach rooms, Palolem/); await press('.paint [data-v=bookings]'); assert.match(text(), /SAMPLE7/); assert.match(text(), /Saved on this phone/); assert.match($('.booking').textContent, /Night train to Goa.*17 Feb.*11:05 pm.*to.*18 Feb.*9:40 am/);
  await press('[data-do=copyCode]'); assert.equal(globalThis.copied, 'SAMPLE7'); await press('.booking [data-do=file]'); await until(() => $('#viewer .paper img'), 'ticket opens'); await press('#viewer [data-do=close]');
  await press('.sign [data-do=bookingForm]'); fill('#b-title', 'Flight home'); fill('#b-day', '2027-02-22'); fill('#b-code', '1234 5678 9012'); await submit('booking'); assert.match($('#sheet .err').textContent, /Aadhaar or card number/);
  fill('#b-code', '4111 1111 1111 1111'); await submit('booking'); assert.match($('#sheet .err').textContent, /Aadhaar or card number/); fill('#b-note', '+91 98765 43210, PNR 4512345678'); fill('#b-code', '098-4512345678'); fill('#b-day2', '2027-02-21'); await submit('booking'); assert.match($('#sheet .err').textContent, /end has to be after/); fill('#b-day2', '');
  Object.defineProperty($('#b-file'), 'files', { configurable: true, value: [file('hello', 'notes.txt', 'text/plain')] }); globalThis.Image = class { set src(_) { setTimeout(() => this.onerror?.(), 1); } }; await submit('booking'); await until(() => /photo, a screenshot or a PDF/.test($('#sheet .err').textContent), 'wrong kind');
  Object.defineProperty($('#b-file'), 'files', { value: [file('%PDF-1.4 pretend', 'boarding_pass.pdf', 'application/pdf')] }); await submit('booking'); await until(() => /Flight home/.test(text()) && /boarding pass/.test(text()), 'saved');
  const mine = () => $$('.booking').find(x => /Flight home/.test(x.textContent)); await press(mine().querySelector('[data-do=file]')); await until(() => /Open the PDF/.test($('#viewer').textContent), 'pdf'); assert.match($('#viewer a').href, /^blob:/); await press('#viewer [data-do=close]');
  await press(mine().querySelector('[data-do=bookingForm]')); fill('#b-code', 'NEW99'); $('[name=drop]').checked = true; await submit('booking'); await until(() => /NEW99/.test(mine().textContent) && !/boarding/.test(mine().textContent), 'changed');
  await press(mine().querySelector('[data-do=bookingForm]')); await press('[data-do=binBooking]'); await press('[data-do=yes]'); assert.ok(!mine());
  await menu('Who did what'); await press('[data-do=logKind]', 'Bookings'); const log = $$('.entry').map(x => x.textContent).join('\n'); assert.match(log, /You deleted the booking "Flight home"/); assert.match(log, /You changed the booking "Flight home"Also changed: Booking code, Tickets/); assert.ok(!/NEW99|098-45|SAMPLE7/.test(log), 'no codes in the log'); assert.equal($$('[data-do=putBack]').length, 0);
  await press('header [data-do=find]'); fill('#find-q', 'try-204'); await until(() => /Beach rooms/.test($('#hits').textContent), 'found by code'); await press('#sheet [data-do=close]');
});
const shoot = async (s = '#c-snap', n = 1) => { Object.defineProperty($(s), 'files', { configurable: true, value: Array.from({ length: n }, (_, i) => new w.File(['x'], `IMG_${i}.jpg`, { type: 'image/jpeg' })) }); $(s).dispatchEvent(new w.Event('input', { bubbles: true })); await b.wait(40); };
test('snap a bill: with a new cost, on one that is already there, swapped, removed, and gone with its cost', async () => {
  globalThis.Image = class { naturalWidth = 1080; naturalHeight = 5400; set src(_) { setTimeout(() => this.onload?.(), 1); } }; globalThis.drawn = 0;
  await tab('Money'); const row = t => $$('li').find(x => x.querySelector('h3')?.textContent === t); await press(row('Kayak deposit').querySelector('.slip')); await until(() => $('#viewer .bills img'), 'sample bill'); assert.match($('#viewer').textContent, /Kayak deposit.*₹1,500, Rohan paid/); await press('#viewer [data-do=close]');
  await press('.sign [data-do=costForm]'); fill('#c-title', 'Groceries'); fill('#c-amount', '640'); await shoot(); await until(() => $('.tile img'), 'shown before saving'); assert.ok(globalThis.drawn > 4000, 'a long slip keeps its width: ' + globalThis.drawn); await submit('cost'); assert.ok(row('Groceries').querySelector('.slip')); assert.ok(!$('#sheet').hasAttribute('open'));
  await press(row('Train tickets').querySelector('.open')); await shoot('#c-pick', 5); await until(() => $$('.tile img').length === 3, 'three at most'); assert.ok(!$('#c-snap')); await press('.tile [data-do=unsnap]'); assert.equal($$('.tile').length, 2); await submit('cost'); await press(row('Train tickets').querySelector('.slip')); await until(() => $$('#viewer .bills img').length === 2, 'both open'); await press('#viewer [data-do=close]');
  await press(row('Groceries').querySelector('.open')); await press('.tile [data-do=dropBill]'); await shoot(); await until(() => $('.tile img'), 'new'); await submit('cost'); await press(row('Train tickets').querySelector('.open')); while ($('[data-do=dropBill]')) await press('[data-do=dropBill]'); await submit('cost'); assert.ok(!row('Train tickets').querySelector('.slip'));
  // opening the form and leaving it changes nothing
  await press(row('Groceries').querySelector('.open')); await press('.tile [data-do=dropBill]'); await press('#sheet [data-do=close]'); assert.ok(row('Groceries').querySelector('.slip')); await press(row('Groceries').querySelector('.open')); assert.equal($$('.tile').length, 1); await submit('cost');
  globalThis.Image = class { set src(_) { setTimeout(() => this.onerror?.(), 1); } }; await press(row('Groceries').querySelector('.open')); await shoot(); await until(() => /could not be opened as a photo/.test($('#toast').textContent), 'not a photo'); assert.equal($$('.tile').length, 1); await press('[data-do=binCost]'); assert.match($('#sheet').textContent, /bill photo goes for good/); await press('[data-do=yes]'); assert.ok(!row('Groceries'));
  await press('[data-do=moneyLog]'); const log = () => $$('.entry').map(x => x.textContent.replace(/\s+/g, ' ')); for (const x of [/You added "Groceries".*Bill photo added/, /You changed the cost "Groceries".*Bill photo swapped/, /You changed the cost "Train tickets".*2 bill photos added/, /You changed the cost "Train tickets".*2 bill photos removed/, /You deleted "Groceries".*The bill photo went too/, /Rohan changed the cost "Kayak deposit".*Bill photo added/]) assert.ok(log().some(l => x.test(l)), String(x));
  await press($$('.entry').find(x => /You deleted "Groceries"/.test(x.textContent)).querySelector('[data-do=putBack]')); await tab('Money'); assert.ok(row('Groceries')); assert.ok(!row('Groceries').querySelector('.slip'), 'back without the photo'); const d = JSON.parse(w.localStorage.getItem('holiday-app-tryout-6')).sample; assert.deepEqual(Object.keys(d.files).filter(k => !/^(tkt|bill)\d/.test(k)), [], 'no photo left behind');
});
test('chat: write, delete anyone\'s, find one, and nothing it said is in the log', async () => {
  await tab('Home'); assert.match(text(), /new chat messages, the last from Vikram/); assert.ok($('nav [data-v=chat] .dot')); await tab('Chat'); assert.match($('#talk').textContent, /Who is on the early train/); assert.ok(!/blue shack/.test($('#talk').textContent), 'not yet'); for (const x of $$('.said:not(.mine):not(.more)')) assert.ok(x.querySelector('b'), 'every sender is named'); fill('#chat-text', '  '); await submit('chat'); const n = $$('.said').length;
  fill('#chat-text', 'See <i>you</i> https://example.com/x there'); await submit('chat'); assert.equal($$('.said').length, n + 1); assert.equal($$('#talk i').length, 0); assert.equal($('.said:last-child a').href, 'https://example.com/x'); await tab('Home'); assert.ok(!$('nav [data-v=chat] .dot'));
  await tab('Chat'); await press($$('.said').find(x => /window seat/.test(x.textContent)).querySelector('[data-do=talkMenu]')); await press('[data-do=copyTalk]'); assert.match(globalThis.copied, /window seat/); await press($$('.said').find(x => /window seat/.test(x.textContent)).querySelector('[data-do=talkMenu]')); await press('[data-do=binTalk]'); await press('[data-do=yes]'); assert.ok(!/window seat/.test($('#talk').textContent));
  await menu('Who did what'); await press('[data-do=logKind]', 'Chat'); assert.match(text(), /You deleted a chat message by Vikram.*Sent /); assert.ok(!/window seat/.test(text())); await press('header [data-do=find]'); fill('#find-q', 'strap'); await until(() => /One with a strap/.test($('#hits').textContent), 'found'); await press('[data-do=hit]'); await until(() => $('.said.hit'), 'shown'); await press('[data-do=when][data-v=during]'); assert.match(text(), /new chat messages/); await press('[data-do=when][data-v=before]');
});
test('everyone can delete a trip and bring it back, remove a person and put them back', async () => {
  await tab('Home'); await press('.paint [data-v=people]'); await press($$('.people [data-do=personForm]').find(x => /Vikram/.test(x.getAttribute('aria-label')))); await press('[data-do=binPerson]'); await press('[data-do=yes]'); assert.match($('.people').textContent, /VikramNo login/); await menu('Who did what'); await press('[data-do=logKind]', 'People'); await press('[data-do=backOn]', 'Put Vikram back'); await tab('Home'); await press('.paint [data-v=people]'); assert.match($('.people').textContent, /vikram@example\.com/); await press($$('.people [data-do=personForm]').find(x => /Tara/.test(x.getAttribute('aria-label')))); await press('[data-do=binPerson]'); await press('[data-do=yes]'); assert.ok(!/Tara/.test($('.people').textContent)); await menu('Who did what'); await press('[data-do=backOn]', 'Put Tara back'); await tab('Home'); await press('.paint [data-v=people]'); assert.match($('.people').textContent, /TaraChild, age 2/);
  const costs = async () => { await tab('Money'); return $('.sum').textContent; }, was = await costs(); await menu('Edit trip'); await press('[data-do=binTrip]'); await press('[data-do=yes]'); assert.match(text(), /This trip is deleted.*You deleted it on/); assert.match(text(), /You deleted the trip/); assert.equal($$('[data-do=putBack],[data-do=backOn]').length, 0); await tab('Home'); await press('[data-do=home]'); await press('header [data-do=find]').catch(() => {}); if ($('#sheet').hasAttribute('open')) { fill('#find-q', 'kayak'); await b.wait(40); assert.ok(!/Kayak deposit/.test($('#hits').textContent)); await press('#sheet [data-do=close]'); }
  assert.match(text(), /Deleted trips, 2/); await press('.bin [data-do=open]', 'Goa with everyone'); await press('[data-do=bringBack]'); assert.ok($('nav')); assert.equal(await costs(), was); await menu('Who did what'); assert.match(text(), /You brought the trip back/);
});
test('hotels with prices: asked for by a press, plainly made up here, and one can be saved for a vote', async () => {
  await tab('Search'); await kind('Places to stay'); fill('#look-place', 'goa'); fill('#look-start', '2027-02-18'); fill('#look-end', '2027-02-20'); fill('#look-adults', '5'); fill('#look-ages', '2'); fill('#look-rooms', '2');
  assert.ok(!/Sample Palm House/.test(text()), 'nothing before the press'); assert.match(text(), /Or look on each site/); await press('[data-do=hotels]'); await until(() => /Sample Palm House/.test(text()), 'hotels'); assert.match(text(), /made up/); assert.equal($$('.hotel').length, 4); assert.equal($$('.hotel img').length, 4);
  const first = () => $('.hotel').textContent.replace(/\s+/g, ' '); assert.match(first(), /₹11,600 in all for 2 nights, 2 rooms/); assert.match(first(), /Taxes are in the price.*The rooms fit everyone/); assert.match($$('.hotel')[3].textContent, /may be too small/); assert.match(text(), /You can't book here/); assert.ok(!/rating|stars/i.test($('.hotels').textContent)); assert.equal($$('#sites a.site').length, 6, 'the site links stay');
  await press('.hotel [data-do=copyPlace]'); assert.equal(globalThis.copied, 'Sample Palm House'); await press('.hotel [data-do=keepHotel]'); await until(() => /In our ideas/.test($('.hotel').textContent), 'saved');
  fill('#look-rooms', '3'); assert.ok(!$('.hotel'), 'a changed search never shows the old prices'); fill('#look-rooms', '2'); assert.ok($('.hotel'));
  await tab('Plans'); assert.match(text(), /Sample Palm House/); assert.match(text(), /About ₹11,600/); assert.match(text(), /Made-up price for .*18 Feb to .*20 Feb, 2 rooms\. Seen on/);
  await press('.plan [data-do=planForm]', 'Sample Palm House'); await press('[data-do=binPlan]'); if ($('[data-do=yes]')) await press('[data-do=yes]');
  await tab('Search'); await kind('Things to do'); fill('#look-place', 'South Goa'); await tab('Home');
});
test('weather: usual until a forecast can exist, and never one dressed up as the other', async () => {
  await tab('Home'); assert.match($('.stop').textContent, /usually 32°/); await tab('Plans'); assert.match(text(), /Usually 32° by day and 21° at night these dates, almost no rain\. ?This is not a forecast/); assert.equal($$('.day .wx').length, 4); assert.match($('.day .wx').textContent, /usually 32°/);
  await tab('Home'); await press('[data-do=when][data-v=during]'); await until(() => /Sunny, 32° by day and 21° at night/.test(text()), 'forecast'); assert.match(text(), /Made-up forecast, for this try-out/); await tab('Plans'); assert.match($$('.day .wx')[3].textContent, /Rain31°22°60%/); await press('[data-do=when][data-v=before]');
});
test('every screen is there in Marathi, and the choice is kept', async () => {
  const { missing } = await import(resolve(process.env.APP || 'public', 'js/words.js')); missing.clear();
  await tab('Home'); await press('header [data-do=lang]'); assert.equal(w.document.documentElement.lang, 'mr'); assert.equal(w.localStorage.getItem('lang'), 'mr'); const seen = []; const look = n => seen.push([n, $('#app').cloneNode(true)], ...($('#sheet').hasAttribute('open') ? [[n + ' sheet', $('#sheet').cloneNode(true)]] : []));
  const nav = i => press($$('nav button')[i]), room = async k => { await nav(0); await press(`.paint [data-v=${k}]`); }, close = () => press('#sheet [data-do=close]'), open = async (s, n) => { await press(s); look(n); await close(); };
  for (const v of ['before', 'during', 'after']) { await press(`[data-do=when][data-v=${v}]`); await b.wait(20); look('today ' + v); for (let i = 0; i < 5 && $('[data-do=later]'); i++) { await press('[data-do=later]'); look(`next ${v} ${i}`); } } await press('[data-do=keepsake]'); seen.push(['picture', $('#viewer').cloneNode(true)]); await press('#viewer [data-do=close]'); await press('[data-do=play]'); await press('[data-do=shut]'); await press('[data-do=when][data-v=before]');
  await nav(1); look('plans'); await open('[data-do=goaForm]', 'goa plan'); await open('.sign [data-do=planForm]', 'plan form'); await room('lists'); look('lists'); assert.match(text(), /सनस्क्रीन/); await open('.item .open', 'item'); await open('[data-do=readyForm]', 'ready'); await room('bookings'); look('bookings'); await open('.sign [data-do=bookingForm]', 'booking form');
  await nav(2); look('chat'); await open('[data-do=talkMenu]', 'message'); await room('share'); look('photos'); await open('.sign [data-do=photoForm]', 'photo form'); await nav(3); look('money'); await open('[data-do=payForm]', 'pay'); await open('[data-do=ledgerOf]', 'ledger'); await open('.sign [data-do=costForm]', 'cost form'); await press('.slip'); await until(() => $('#viewer .bills img'), 'bill'); seen.push(['bill', $('#viewer').cloneNode(true)]); await press('#viewer [data-do=close]'); await open($$('li').find(x => x.querySelector('.slip')).querySelector('.open'), 'cost with a bill');
  await room('search'); look('explore'); await press('.ways [data-v=fun]'); await b.wait(30); look('to do'); assert.match(text(), /पाळोळे बीच/); await press('[data-do=topic]'); look('topic'); for (const k of ['deals', 'stay', 'flight']) { await press('header [data-do=up]'); await press(`.ways [data-v=${k}]`); if (k === 'flight') fill('#look-from', 'Mumbai'); look(k); }
  await press('header [data-do=more]'); look('menu'); await press('#sheet .news button[data-v=log]'); await until(() => $$('.entry').length > 5, 'log'); look('log'); for (const k of ['costs', 'plans', 'items', 'bookings', 'people', 'posts', 'chat']) { await press(`[data-do=logKind][data-v=${k}]`); look('log ' + k); }
  await tab('Home'); await open('.walker', 'someone'); await press('.walker'); await open('#sheet [data-do=figureForm]', 'figure'); await press('.paint [data-v=people]'); look('people'); await press('[data-do=invite]'); look('invite'); assert.match($('#inv').textContent, /नमस्कार .*ट्रिपला/); await press('[data-do=inviteIn][data-v$="|en"]'); assert.match($('#inv').textContent, /^Hi .* 18 Feb to 22 Feb 2027/); await close(); await open('.sign [data-do=personForm]', 'person form'); await press('header [data-do=find]'); fill('#find-q', 'kayak'); await b.wait(40); look('find'); await close();
  await press('header [data-do=more]'); await press('#sheet [data-do=tripForm]'); await press('[data-do=binTrip]'); look('delete trip'); await press('[data-do=yes]'); look('deleted trip'); await tab('Home'); await press('[data-do=home]'); look('home'); await press('.bin [data-do=open]', 'Goa with everyone'); await press('[data-do=bringBack]'); await tab('Home'); await press('[data-do=home]'); await open('[data-do=tripForm]', 'trip form'); assert.deepEqual([...missing], []);
  // what people typed, names, sites and codes stay as they are; nothing else may be left in English
  const typed = JSON.stringify(JSON.parse(w.localStorage.getItem('holiday-app-tryout-6'))), left = new Set(), fine = /^(Booking\.com|Trip\.com|MakeMyTrip|Airbnb|Agoda|Google( Hotels| Flights| Maps)?|Skyscanner|ixigo|Cleartrip|Tripadvisor|Viator|GetYourGuide|Thrillophilia|WhatsApp|English|Wikivoyage|Wikipedia|CC BY-SA 4\.0|Open-Meteo\.com|[A-Z]{3}|BY-SA|https|PDF)$/;
  for (const [n, el] of seen) { const it = w.document.createTreeWalker(el, 4); while (it.nextNode()) { const t = it.currentNode.textContent; for (const x of t.match(/[A-Za-z][A-Za-z.'-]{2,}( [A-Za-z][A-Za-z.'-]+)*/g) || []) if (!fine.test(x) && !typed.includes(x)) left.add(`${n}: ${x}`); } for (const e of el.querySelectorAll('[placeholder],[aria-label]')) for (const a of ['placeholder', 'aria-label']) { const x = (e.getAttribute(a) || '').match(/[A-Za-z]{4,}( [A-Za-z]+)*/)?.[0]; if (x && !fine.test(x) && !typed.includes(x)) left.add(`${n} ${a}: ${x}`); } }
  assert.deepEqual([...left], []); await press('[data-do=lang]'); assert.equal(w.document.documentElement.lang, 'en'); assert.match(text(), /Our holidays/);
});

test('the everyday jobs, as a new person would: four at the bottom, the rest on Home, never more than three taps', async () => {
  if (w.document.documentElement.lang === 'mr') { await tab('Home'); await press('header [data-do=lang]'); }
  await press('[data-do=reset]'); await press('[data-do=yes]'); await until(() => $('nav'), 'the sample trip');   await press('[data-do=when][data-v=before]'); assert.deepEqual($$('nav button').map(x => x.dataset.v), ['today', 'plan', 'chat', 'spend']); assert.equal($$('.seg').length, 0);
  assert.deepEqual($$('.paint b').map(x => x.textContent), ['5', 'Bookings', 'Explore', 'Lists', 'Photos', '₹24,760']); assert.ok($('.paint [data-v=share] .dot') && $('nav [data-v=plan] .dot'), 'what is new is marked in both');
  const at = async (job, seen, ...steps) => { await press('nav [data-v=today]'); for (const x of steps) await press(x); await b.wait(20); assert.ok(steps.length <= 3); assert.match(`${text()} ${$('#sheet').textContent}`, seen, job); if ($('#sheet').open) await press('#sheet [data-do=close]'); };
  await at('the plan', /What we're doing/, 'nav [data-v=plan]'); await at('say in', /./, 'nav [data-v=plan]', '[data-do=vote]'); await at('add a cost', /How much/, 'nav [data-v=spend]', '[data-do=costForm]'); await at('who owes whom', /Who owes whom/, 'nav [data-v=spend]');
  await at('a photo', /photo/i, '.paint [data-v=share]', '[data-do=photoForm]'); await at('the chat, from the bubble', /Send/, '.bubble'); await at('a message', /Send/, 'nav [data-v=chat]'); await at('a stay', /Find a place to stay/, '.paint [data-v=search]', '.ways [data-v=stay]'); await at('a ticket', /SAMPLE7/, '.paint [data-v=bookings]'); await at('invite', /Who's coming/, '.paint [data-v=people]'); await at('money, from the scoreboard', /Our money/, '.score');
  // the arrow goes one step back at a time
  await press('nav [data-v=today]'); await press('.paint [data-v=search]'); await press('.ways [data-v=flight]'); assert.equal($('nav button[aria-current]').dataset.v, 'today'); await press('header [data-do=up]'); assert.ok($('.ways')); await press('header [data-do=up]'); assert.ok($('.paint')); assert.ok($('header [data-do=home]'));
  await press('nav [data-v=spend]'); await press('[data-do=moneyLog]'); await press('header [data-do=up]'); assert.match(text(), /Our money/);
});
