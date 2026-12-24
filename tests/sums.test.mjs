import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { share, balances, settle, sharesOf, spent, ledger } from '../public/js/money.js';
import { siteLinks, dealLinks, funLinks, airport, flyTo, AIRPORTS } from '../public/js/sites.js';
import { TOWNS, town, meant } from '../public/js/towns.js';
import { MR } from '../public/js/marathi.js';
import { readGuide, readWiki, find, saved, guide, short } from '../public/js/explore.js';
test('shares always add up to the cost', () => {
  for (let i = 0; i < 3000; i++) { const total = 1 + Math.floor(Math.random() * 1e7), w = {}; for (let k = 0; k < 1 + i % 9; k++) w['p' + k] = i % 2 ? 1 : 1 + Math.random() * 50; assert.equal(Object.values(share(total, w)).reduce((a, b) => a + b, 0), total); }
  assert.deepEqual(share(1000, { a: 1, b: 1, c: 1 }), { a: 334, b: 333, c: 333 });
});
test('balances cancel out and settling clears them', () => {
  for (let i = 0; i < 500; i++) {
    const P = ['a', 'b', 'c', 'd', 'e'], costs = Array.from({ length: 12 }, () => ({ amount: Math.round(Math.random() * 1e6) / 100 + 0.01, rate: Math.random() < 0.3 ? 66.3 : 1, paidBy: P[Math.floor(Math.random() * 5)], among: P.filter(() => Math.random() < 0.6).concat('a').filter((x, j, a) => a.indexOf(x) === j) }));
    const b = balances(costs); assert.equal(Object.values(b).reduce((x, y) => x + y, 0), 0);
    const pay = settle(b); assert.ok(pay.length <= 4);
    const after = balances([...costs, ...pay.map(p => ({ kind: 'payment', amount: p.n / 100, rate: 1, paidBy: p.from, to: p.to }))]); assert.ok(Object.values(after).every(n => n === 0));
  }
});
test('worked example by hand', () => {
  const c = [{ amount: 900, rate: 1, paidBy: 'a', among: ['a', 'b', 'c'] }, { amount: 10, rate: 66, paidBy: 'b', parts: { b: 4, c: 6 } }];
  assert.equal(spent(c), 156000); assert.deepEqual(sharesOf(c[1]), { b: 26400, c: 39600 }); assert.deepEqual(balances(c), { a: 60000, b: 9600, c: -69600 });
  assert.deepEqual(settle(balances(c)), [{ from: 'c', to: 'a', n: 60000 }, { from: 'c', to: 'b', n: 9600 }]);
});
test('each person\'s line agrees with who owes whom', () => {
  const c = [{ amount: 900, rate: 1, paidBy: 'a', among: ['a', 'b', 'c'] }, { amount: 10, rate: 66, paidBy: 'b', parts: { b: 4, c: 6 } }, { kind: 'payment', amount: 100, rate: 1, paidBy: 'c', to: 'a' }], l = ledger(c), b = balances(c);
  assert.deepEqual(l.a, { paid: 90000, share: 30000, sent: 0, got: 10000, net: 50000 }); for (const i in b) assert.equal(l[i].net, b[i]);
});
test('search addresses match the ones that were opened and checked', () => {
  const s = { kind: 'stay', place: 'South Goa', start: '2027-02-18', end: '2027-02-22', adults: 5, ages: [1], rooms: 2 }, u = Object.fromEntries(siteLinks(s).map(l => [l.name, l.url]));
  assert.equal(u['Booking.com'], 'https://www.booking.com/searchresults.html?ss=South%20Goa&checkin=2027-02-18&checkout=2027-02-22&group_adults=5&no_rooms=2&group_children=1&age=1');
  assert.equal(u['Trip.com'], 'https://www.trip.com/hotels/list?city=536418&checkin=2027-02-18&checkout=2027-02-22&adult=5&children=1&ages=1&crn=2');
  assert.equal(u.Agoda, 'https://www.agoda.com/search?city=11304&checkIn=2027-02-18&checkOut=2027-02-22&rooms=2&adults=5&children=1&childages=1');
  assert.equal(u['Google Hotels'], 'https://www.google.com/travel/search?q=hotels%20in%20South%20Goa%2018%20Feb%202027%20to%2022%20Feb%202027');
  assert.match(u.MakeMyTrip, /checkin=02182027&checkout=02222027&city=CTGOI.*roomStayQualifier=3e0e2e1e1e&/);
  const f = Object.fromEntries(siteLinks({ ...s, kind: 'flight', from: 'BOM', to: 'GOI' }).map(l => [l.name, l.url]));
  assert.equal(f.Skyscanner, 'https://www.skyscanner.com.au/transport/flights/bom/goi/270218/270222/?adultsv2=5&childrenv2=1');
  assert.equal(f.ixigo, 'https://www.ixigo.com/search/result/flight?from=BOM&to=GOI&date=18022027&adults=5&children=0&infants=1&class=e&source=Search%20Form');
  assert.equal(f.Cleartrip, 'https://www.cleartrip.com/flights/results?adults=5&childs=0&infants=1&class=Economy&depart_date=18/02/2027&from=BOM&to=GOI&intl=n');
  assert.equal(airport('nowhere'), ''); assert.equal(airport('Goa Dabolim (south) (GOI)'), 'GOI');
});
test('the place goes along to every site that can take it, however it is typed', () => {
  const ask = place => Object.fromEntries(siteLinks({ kind: 'stay', place, start: '2027-02-18', end: '2027-02-20', adults: 5, ages: [1], rooms: 2 }).map(l => [l.name, l])), tail = '&checkin=2027-02-18&checkout=2027-02-20&adult=5&children=1&ages=1&crn=2';
  for (const typed of ['goa', 'Goa', ' GOA ', 'Goa, India', 'गोवा']) { const u = ask(typed); // "goa" is what lost its place on Trip.com
    assert.equal(u['Trip.com'].url, 'https://www.trip.com/hotels/list?provinceId=10569&countryId=107&cityName=Goa&destName=Goa&searchType=P' + tail, typed);
    assert.equal(u['Booking.com'].url, 'https://www.booking.com/searchresults.html?ss=Goa%2C%20India&dest_id=4127&dest_type=region&checkin=2027-02-18&checkout=2027-02-20&group_adults=5&no_rooms=2&group_children=1&age=1');
    assert.equal(u.Airbnb.url, 'https://www.airbnb.com/s/Goa--India/homes?checkin=2027-02-18&checkout=2027-02-20&adults=5&infants=1&min_bedrooms=2');
    assert.equal(u['Google Hotels'].url, 'https://www.google.com/travel/search?q=hotels%20in%20Goa%2C%20India%2018%20Feb%202027%20to%2020%20Feb%202027'); assert.match(u.Agoda.url, /city=11304&/); assert.equal(u.Agoda.fills, 'place, dates, guests and rooms'); }
  for (const [typed, name, n, page] of [['bombay', 'Mumbai', 724, 'mumbai-in'], ['Pune, Maharashtra', 'Pune', 3838, 'pune-in'], ['ganpatipule', 'Ganpatipule', 61327, 'ganpatipule-in'], ['lonavla', 'Lonavala', 36121, 'lonavala-in']]) { const u = ask(typed);
    assert.equal(u['Trip.com'].url, 'https://www.trip.com/hotels/list?city=' + n + tail); assert.match(u['Booking.com'].url, new RegExp(`ss=${name}%2C%20India&`)); assert.equal(u.Agoda.url, `https://www.agoda.com/city/${page}.html`); assert.equal(u.Agoda.fills, 'the place'); }
  const c = ask('Colva Beach, Goa'); assert.match(c['Trip.com'].url, /city=36118&/); assert.equal(c.Agoda.fills, 'all of Goa, dates, guests and rooms');
});
test('a site that can\'t take a place says so and offers its name to copy, and never pretends', () => {
  const all = place => siteLinks({ kind: 'stay', place, start: '2027-02-18', end: '2027-02-20', adults: 2, ages: [], rooms: 1 });
  for (const l of all('Chiplun & Guhagar')) { assert.ok(!/searchWord|textToSearch/.test(l.url)); if (['Trip.com', 'Agoda', 'MakeMyTrip'].includes(l.name)) { assert.equal(l.copy, 'Chiplun & Guhagar'); assert.ok(!l.fills); assert.match(l.todo, /can't take this place/); } else { assert.ok(l.url.includes('Chiplun') && l.url.includes('Guhagar') && !l.url.includes(' ')); assert.ok(/place/.test(l.fills)); } }
  for (const t of TOWNS) for (const l of all(t.name)) { assert.ok(l.copy ? l.copy === t.name : /place|Goa/.test(l.fills), t.name + ' ' + l.name); assert.equal(new URL(l.url).protocol, 'https:'); assert.ok(!/undefined|null/.test(l.url)); for (const w of [l.fills, l.todo]) assert.ok(!w || w in MR, 'no Marathi for: ' + w); }
  for (const l of [...all('Chiplun'), ...dealLinks({ place: 'Goa', start: '', ages: [], adults: 2, rooms: 1 })]) for (const w of [l.fills, l.todo]) assert.ok(!w || w in MR, 'no Marathi for: ' + w);
});
test('a misspelt place gets the right name offered, and a different place does not', () => {
  for (const [typed, name] of [['Mahabaleshwr', 'Mahabaleshwar'], ['mumabi', 'Mumbai'], ['Goaa', 'Goa'], ['Ganpatiphule', 'Ganpatipule'], ['Calanguta', 'Calangute'], ['Alibagh', 'Alibaug']]) assert.equal(meant(typed)?.name, name, typed);
  for (const typed of ['Goa', 'goa', 'Pune', 'Chiplun', 'Harihareshwar', 'Paris', 'Mum', '', 'Karjat']) assert.equal(meant(typed), null, typed);
  const names = TOWNS.flatMap(t => [t.name, ...(t.also || [])]).map(n => n.toLowerCase()); assert.equal(new Set(names).size, names.length); const n = TOWNS.map(t => t.trip).filter(Boolean); assert.equal(new Set(n).size, n.length);
  for (const t of TOWNS) { assert.equal(town(t.name), t); assert.equal(town(t.name.toUpperCase() + ', India'), t); if (t.fly) assert.ok(Object.values(AIRPORTS).includes(t.fly)); }
  assert.equal(flyTo('goa'), 'Goa Dabolim (south) (GOI)'); assert.equal(flyTo('Calangute'), 'Goa Mopa (north) (GOX)'); assert.equal(flyTo('Chiplun'), ''); assert.equal(airport('Bombay'), 'BOM'); assert.equal(airport('goa'), 'GOI'); assert.equal(airport(flyTo('Pune')), 'PNQ');
});
test('deals and activity addresses match the ones that were opened and checked', () => {
  const s = { place: 'South Goa', start: '2027-02-18', end: '2027-02-22', adults: 5, ages: [1], rooms: 2, from: 'BOM', to: 'GOI' }, d = Object.fromEntries(dealLinks(s).map(l => [l.name, l.url])), f = Object.fromEntries(funLinks('South Goa', 'scuba diving', 'scuba').map(l => [l.name, l.url]));
  assert.equal(d['Booking.com, cheapest first'], 'https://www.booking.com/searchresults.html?ss=South%20Goa&checkin=2027-02-18&checkout=2027-02-22&group_adults=5&no_rooms=2&group_children=1&age=1&order=price');
  assert.equal(d['Skyscanner, cheapest first'], 'https://www.skyscanner.com.au/transport/flights/bom/goi/270218/270222/?adultsv2=5&childrenv2=1&sortby=cheapest'); assert.equal(d['Booking.com deals'], 'https://www.booking.com/dealspage.html'); assert.equal(d['Agoda deals and coupons'], 'https://www.agoda.com/deals');
  assert.equal(f['Google Maps'], 'https://www.google.com/maps/search/?api=1&query=scuba%20diving%20in%20South%20Goa'); assert.equal(f.Thrillophilia, 'https://www.thrillophilia.com/cities/south-goa/tags/water-sports'); assert.equal(f.Viator, 'https://www.viator.com/searchResults/all?text=South%20Goa');
  assert.ok(!funLinks('Adelaide', '', '').some(l => l.name === 'Thrillophilia')); assert.ok(!dealLinks({ ...s, place: 'Adelaide', from: '', start: '' }).some(l => /cheapest|Thrill/.test(l.name)));
});
const PAGE = `{{pagebanner|x.jpg}}\n'''Baytown''' is a place.\n==See==\n* {{see\n| name=Old Fort | url=http://x.example | lat=1 | long=2 | lastedit=2019-11-02\n| content=A ruin on a [[Cliff|cliff]] with '''wide''' views.{{cn}} Free.\n}}\n* {{see | name=Gone Museum | content=Was here.}} {{Dead link|date=June 2026}}\n* '''Hill Temple''' - quiet, <b>high</b> up\n==Do==\n*Scuba diving (near the guest house)\n*Take a boat trip to see dolphins, best at sunrise.\n*{{do | name=Sea kayak <script>alert(1)</script> | content=Rent one [http://x.example here].}}\n==Eat==\n* {{eat\n| name=Fish Place | phone=+1 | price=₹90 | content=Great fish &amp; rice. ${'Very long story. '.repeat(30)}\n}}\n==Sleep==\n* {{sleep | name=Hotel No | content=not shown}}\n* {{see | name=Never closed`;
test('reads a guide page: listings and plain lists, without stays, dead ones, prices or code', () => {
  const r = readGuide('Baytown', PAGE), by = Object.fromEntries(r.map(x => [x.name, x]));
  assert.deepEqual(Object.keys(by).sort(), ['Fish Place', 'Hill Temple', 'Old Fort', 'Scuba diving', 'Sea kayak alert(1)', 'Take a boat trip to see dolphins']);
  assert.equal(by['Old Fort'].text, 'A ruin on a cliff with wide views. Free.'); assert.equal(by['Old Fort'].year, 2019); assert.deepEqual(by['Old Fort'].topics, ['sights']); assert.equal(by['Old Fort'].url, 'https://en.wikivoyage.org/wiki/Baytown');
  assert.deepEqual(by['Fish Place'].topics, ['food']); assert.ok(by['Fish Place'].text.length <= 173); assert.ok(by['Scuba diving'].topics.includes('scuba')); assert.ok(!JSON.stringify(r).includes('₹90'));
  assert.deepEqual(readWiki([{ title: 'Ponda, Goa', description: 'City in Goa, India' }, { title: 'Shanta Durga Temple', description: 'Hindu Temple in Goa', index: 2 }, { title: 'Cuncolim Revolt', description: 'Massacre of priests' }]).map(x => x.name), ['Shanta Durga Temple']); assert.equal(short('a [[File:x.jpg]] b'), 'a b');
});
test('looks a place up in both guides, remembers it, and falls back to what it holds', async () => {
  const box = new Map(), keep = { get: k => box.get(k) ?? null, set: (k, v) => box.set(k, v) }, asked = []; const was = globalThis.fetch;
  globalThis.fetch = async u => { const q = new URL(u), t = q.searchParams.get('titles'); asked.push(q); const page = (title, content, at) => ({ title, revisions: [{ slots: { main: { content } } }], ...(at ? { coordinates: [{ lat: 1, lon: 2 }] } : {}) });
    return { ok: true, json: async () => ({ query: { pages: q.hostname === 'en.wikipedia.org' ? [{ title: 'Sea Cave', description: 'Cave in X', index: 1 }] : t === 'Region' ? [page('Region', '{{marker|type=city|name=[[Baytown]]|lat=1}}', 1)] : t === 'Baytown' ? [page('Baytown', PAGE)] : [{ missing: true }] } }) }; };
  try {
    const r = await guide('Region', null, { live: true, keep }); assert.ok(r.some(x => x.name === 'Old Fort') && r.some(x => x.name === 'Sea Cave' && x.from === 'Wikipedia')); assert.equal(asked.length, 3); assert.ok(asked.every(q => q.searchParams.get('origin') === '*' && /^en\.wiki(voyage|pedia)\.org$/.test(q.hostname)));
    await guide('Region', null, { live: true, keep }); assert.equal(asked.length, 3, 'remembered');
    globalThis.fetch = async () => { throw new Error('offline'); }; assert.equal((await guide('South Goa', null, { live: true, keep })).length, saved().length); await assert.rejects(guide('Elsewhere', null, { live: true, keep }));
  } finally { globalThis.fetch = was; }
});
test('the kept South Goa list is complete and finds what people type', () => {
  const l = saved(); assert.equal(new Set(l.map(x => x.id)).size, l.length); assert.ok(l.every(x => x.name && x.text && x.topics.length && /^https:\/\/en\.wiki(voyage|pedia)\.org\/wiki\/\S+$/.test(x.url)));
  for (const w of ['kayak', 'seafood', 'temples', 'adventure', 'dolphins', 'yoga', 'pizza', 'fort']) assert.ok(find(l, '', w).length, w);
});

// The weather, with an answer as Open-Meteo really gave it on 23 Dec 2026 (its last day came back empty).
const { weather, readForecast, average, skyOf } = await import('../public/js/weather.js');
const REAL = { daily: { time: ['2027-01-05', '2027-01-06', '2027-01-07'], weather_code: [45, 3, 3], temperature_2m_max: [30.6, 30.9, null], temperature_2m_min: [21.8, 22.3, null], precipitation_probability_max: [0, 3, 3] } };
test('a forecast is read day by day, and a day without numbers is left out', () => { const f = readForecast(REAL); assert.deepEqual(Object.keys(f), ['2027-01-05', '2027-01-06']); assert.equal(f['2027-01-06'].hi, 30.9); assert.equal(skyOf(45)[1], 'Fog'); assert.equal(skyOf(82)[1], 'Rain'); assert.equal(average([]), null); assert.equal(average([{ daily: { temperature_2m_max: [30, 32], temperature_2m_min: [20, 22], precipitation_sum: [0, 5] } }]).wet, .5); });
test('weather asks for a forecast only when one can exist, sends only a place and dates, and falls back to the last one', async () => {
  const box = new Map(), keep = { get: k => box.get(k) ?? null, set: (k, v) => box.set(k, v) }, asked = [], real = globalThis.fetch; let down = false;
  globalThis.fetch = async u => { if (down) throw new Error('no signal'); asked.push(new URL(u)); return { ok: true, json: async () => /geocoding/.test(u) ? { results: [{ latitude: 17, longitude: 73.3 }] } : /archive/.test(u) ? { daily: { temperature_2m_max: [31], temperature_2m_min: [19], precipitation_sum: [0] } } : { daily: { ...REAL.daily, time: ['2027-02-18', '2027-02-19', '2027-02-20'] } } }; };
  const goa = { place: 'South Goa', start: '2027-02-18', end: '2027-02-22', name: 'Our secret trip' }, at = d => Date.parse(d + 'T10:00Z');
  try {
    let o = await weather(goa, { live: true, keep, now: at('2026-12-23') }); assert.equal(asked.length, 0, 'seven weeks ahead: nothing to ask'); assert.deepEqual(o.days, {}); assert.equal(o.usual.hi, 31.5);
    o = await weather(goa, { live: true, keep, now: at('2027-02-08') }); assert.equal(asked.length, 1); assert.equal(asked[0].hostname, 'api.open-meteo.com'); assert.equal(o.days['2027-02-19'].hi, 30.9); assert.ok(!decodeURIComponent(asked[0]).includes('secret'));
    await weather(goa, { live: true, keep, now: at('2027-02-08') + 36e5 }); assert.equal(asked.length, 1, 'an hour later the kept one is still good');
    down = true; const e = console.error; console.error = () => {}; o = await weather(goa, { live: true, keep, now: at('2027-02-10') }); console.error = e; assert.equal(o.days['2027-02-19'].hi, 30.9, 'without a signal the last one stays'); assert.equal(o.at, at('2027-02-08'), 'with its own time');
    down = false; asked.length = 0; o = await weather({ place: 'Harihareshwar', start: '2027-06-01', end: '2027-06-04' }, { live: true, keep, now: at('2026-12-23') }); assert.deepEqual([...new Set(asked.map(u => u.hostname))], ['geocoding-api.open-meteo.com', 'archive-api.open-meteo.com']); assert.equal(asked.length, 6); assert.equal(asked[1].searchParams.get('start_date'), '2025-06-01'); assert.equal(o.usual.hi, 31);
    o = await weather(goa, { live: false, keep: { get: () => null, set() {} }, now: at('2027-02-17') }); assert.deepEqual(o.days, {}, 'the try-out asks nobody');
  } finally { globalThis.fetch = real; }
});

// The village: white words have to stay readable on the sea behind them at any minute of the day.
const { light, lightAt, motifOf, village, postcard, dayStrip, plot, SPOTS, readFigure, figureWords, figure, SKIN, HAIR, WEAR, COLOR, EXTRA } = await import('../public/js/village.js');
test('the village follows the clock it is given, and white words can always be read on it', () => {
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0), on = h => 1.05 / (lum(h) + .05);
  for (let m = 0; m < 1440; m += 5) { const c = lightAt(m, { rise: 420, set: 1120 }); assert.ok(on(c.top) >= 4.5, `top at ${m}: ${c.top} ${on(c.top)}`); assert.ok(on(c.mid) >= 4.5, `behind the words at ${m}: ${c.mid} ${on(c.mid)}`); }
  const at = Date.parse('2026-12-25T21:00Z'); assert.equal(light('South Goa', at).dark, true); assert.equal(light('South Goa', at, 750).dark, false);
});
test('a figure is five small numbers, and nothing else is taken for one', () => {
  assert.deepEqual(readFigure('Figure 2-3-1-4-0'), [2, 3, 1, 4, 0]); assert.equal(figureWords([2, 3, 1, 4, 0]), 'Figure 2-3-1-4-0');
  for (const t of ['Figure 9-0-0-0-0', 'Figure 1-2-3', 'Figure 2-3-1-4-0 ', 'figure 2-3-1-4-0', 'Sunscreen', '', null]) assert.equal(readFigure(t), null);
  for (let a = 0; a < 9; a++) for (const child of [false, true]) { const out = figure([a % SKIN.length, a % HAIR.length, a % WEAR.length, a % COLOR.length, a % EXTRA.length], { child }); assert.doesNotMatch(out, /undefined|NaN/); }
});
test('a plan gets a picture that fits its words, in both languages, and a plain one when nothing fits', () => {
  for (const [title, m] of [['Beach at sunset', 'beach'], ['Veg thali dinner', 'food'], ['Temple in the morning', 'temple'], ['Spice farm and lunch', 'spice'], ['Nap and slow time', 'nap'], ['समुद्रकिनारी सूर्यास्त', 'beach'], ['मंदिर दर्शन', 'temple'], ['Something else', 'dance']]) assert.equal(motifOf({ title }), m, title);
});
test('a name or a title can never put code into the drawings', () => {
  const bad = '"><script>x</script>', who = [{ name: bad, look: [2, 0, 0, 0, 0] }], days = [{ label: bad, plans: [{ title: bad }] }];
  const c = lightAt(700, { rise: 420, set: 1120 }); for (const out of [village({ people: who, light: c, thumbs: ['data:image/png;base64,AA" onload="x'] }), postcard({ title: bad, when: bad, people: who, days, light: c }), dayStrip([{ title: bad }]), plot([{ title: bad }])]) { assert.doesNotMatch(out, /<script|" onload="/); assert.doesNotMatch(out, /undefined|NaN/); }
  for (const [x, y] of Object.values(SPOTS)) assert.ok(x > 10 && x < 92 && y > 10 && y < 92);
});
test('the quiet hours for a small child: the longest free stretch around midday, or none', async () => {
  const { gap } = await import('../public/js/time.js');
  assert.deepEqual(gap([510, 645, 1020]), [705, 990]); assert.deepEqual(gap([510, 570, 645, 1020]), [705, 990]); assert.equal(gap([690, 780, 870, 930]), null); assert.deepEqual(gap([]), [690, 990]); assert.deepEqual(gap([720]), [780, 990]);
});

test('the styles: one name, one job', () => { // two parts of the app once shared a name, and the second one's layout broke the first
  const css = readFileSync(new URL('../public/app.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), seen = {}, twice = []; let depth = 0;
  for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}|([^{}]*)\{|\}/g)) {
    if (m[3] !== undefined) { depth++; continue; } if (m[0] === '}') { depth--; continue; } if (depth) continue;
    for (const sel of m[1].split(',').map(x => x.trim())) if (/^\.[\w-]+$/.test(sel)) for (const p of m[2].split(';').map(x => x.split(':')[0].trim()).filter(Boolean)) { const k = `${sel} ${p}`; if (seen[k]) twice.push(k); seen[k] = 1; }
  }
  assert.deepEqual(twice, []); assert.ok(Object.keys(seen).length > 200);
});
