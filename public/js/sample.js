// The made-up trip in the try-out. Everyone in it is invented and the pictures are drawn, not photos.
import { snap, card, details } from './log.js';
const url = (body, bg) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="${bg}"/>${body}</svg>`);
const SEA = (sky2, sea, sand) => `<rect y="150" width="600" height="180" fill="${sky2}"/><rect y="320" width="600" height="130" fill="${sea}"/><path d="M0 430q160-36 320-10t280-16v200H0z" fill="${sand}"/>`;
const PALM = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 260q-8-140 26-250l14 4Q14 130 20 262z" fill="#5a2f1a"/><path d="M34 12q-76-52-136 10 74-18 136-10zm0 0Q-4-62-76-56-8-34 34 12zm0 0q16-78 94-82-64 26-94 82zm0 0q76-44 138 18-66-30-138-18zm0 0q52 34 48 100-22-64-48-100z" fill="#0e6a48"/></g>`;
// One person: head, hair, shirt. mouth: smile, laugh or sleep.
const WHO = (x, y, k, skin, hair, shirt, long, mouth = 'smile', tall = 330) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-62 ${tall}V${Math.min(150, tall)}q0-86 62-86t62 86v${Math.max(0, tall - 150)}z" fill="${shirt}"/>${long ? `<path d="M-46 70V-6q0-48 46-48t46 48v76q-20 14-92 0z" fill="${hair}"/>` : ''}<path d="M-13 36h26v34q-13 14-26 0z" fill="${skin}"/><ellipse cy="6" rx="36" ry="42" fill="${skin}"/><path d="M-38 2q-4-52 38-52T38 2q-12-28-34-30T-38 2z" fill="${hair}"/>${mouth === 'sleep' ? '<path d="M-20 8q6 6 12 0M8 8q6 6 12 0" stroke="#2a1a12" stroke-width="4" fill="none" stroke-linecap="round"/>' : mouth === 'laugh' ? '<path d="M-22 6q7-10 14 0M8 6q7-10 14 0" stroke="#2a1a12" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-17 18h34q-2 22-17 22T-17 18z" fill="#7c1d1d"/><path d="M-13 18h26v6h-26z" fill="#fff"/>' : '<circle cx="-14" cy="6" r="4" fill="#2a1a12"/><circle cx="14" cy="6" r="4" fill="#2a1a12"/><path d="M-13 22q13 13 26 0" stroke="#7c1d1d" stroke-width="4" fill="none" stroke-linecap="round"/>'}</g>`;
const KID = (x, y, k, m, tall) => WHO(x, y, k, '#c98a5e', '#241510', '#ffb52e', 0, m, tall);
export const PICS = {
  dream: url(`${SEA('#ffb27a', '#1f7fa8', '#f2d3a0')}<circle cx="400" cy="300" r="62" fill="#ff5f34"/><path d="M330 330h140l-26 20h50l-46 18h44l-60 26h-62l-46-26h42l-46-18h36z" fill="#ff7a45" opacity=".6"/>${PALM(110, 250, 1.25)}`, '#ffd9a0'),
  toes: url(`<path d="M0 250q90-46 190-20t200-10 210 4v376H0z" fill="#f0cf96"/><path d="M0 214q100-44 200-16t200-14 200 8v34q-110 26-200 8t-200 18-200-6z" fill="#fff" opacity=".9"/><path d="M190 470q-34-96 6-156 18-24 46-14 30 14 24 74-4 60 8 110-30 44-84-14z" fill="#9a6540"/><path d="M410 470q34-96-6-156-18-24-46-14-30 14-24 74 4 60-8 110 30 44 84-14z" fill="#9a6540"/><g fill="#d8401f"><circle cx="200" cy="316" r="9"/><circle cx="222" cy="304" r="10"/><circle cx="246" cy="306" r="12"/><circle cx="354" cy="306" r="12"/><circle cx="378" cy="304" r="10"/><circle cx="400" cy="316" r="9"/></g><path d="M60 520l20-34 20 34-34-22h40z" fill="#ff8a5c"/>`, '#28b3c4'),
  all: url(`${SEA('#bfe8f6', '#1aa3bd', '#f7d9a2')}${PALM(500, 150, 1)}${WHO(110, 330, 1.15, '#a86f48', '#1d120d', '#0c6b4f', 1)}${WHO(250, 300, 1.2, '#8c5836', '#1d120d', '#d8401f', 0, 'laugh')}${WHO(400, 312, 1.18, '#b87d54', '#2b1a12', '#7a2f74', 1, 'laugh')}${WHO(180, 430, 1.25, '#9c6540', '#17100c', '#ffb52e', 0)}${WHO(440, 440, 1.25, '#8f5b39', '#17100c', '#2d4fa3', 0)}${KID(312, 470, .95, 'laugh')}`, '#7fd0ee'),
  chai: url(`<rect y="380" width="600" height="220" fill="#b8652e"/><path d="M0 420h600M0 500h600" stroke="#9c5222" stroke-width="6"/><circle cx="450" cy="190" r="80" fill="#ffd488"/><path d="M200 250h180l-26 210q-64 26-128 0z" fill="#e8f3f5" opacity=".95"/><path d="M208 312h164l-18 142q-64 24-128 0z" fill="#c67a3a"/><ellipse cx="290" cy="312" rx="82" ry="16" fill="#dd9a58"/><path d="M250 220q-22-36 4-66t0-62M312 220q-22-36 4-66t0-62" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/><g fill="#e9b45f"><circle cx="452" cy="470" r="52"/><circle cx="528" cy="486" r="46"/></g><g fill="#a86a24"><circle cx="438" cy="456" r="5"/><circle cx="462" cy="480" r="5"/><circle cx="520" cy="478" r="5"/><circle cx="540" cy="500" r="5"/></g>`, '#ff9d5c'),
  plate: url(`<path d="M0 0h600v600H0z" fill="#0c5b45"/><circle cx="300" cy="306" r="246" fill="#083f30"/><circle cx="300" cy="296" r="240" fill="#dfe6ea"/><circle cx="300" cy="296" r="212" fill="#f2f6f8"/><ellipse cx="300" cy="330" rx="92" ry="66" fill="#fff"/><path d="M226 336q70-64 148 0-70 44-148 0z" fill="#fff8e6"/><g><circle cx="160" cy="232" r="54" fill="#c9d3d8"/><circle cx="160" cy="232" r="44" fill="#d8551f"/><circle cx="252" cy="148" r="50" fill="#c9d3d8"/><circle cx="252" cy="148" r="40" fill="#ffc23d"/><circle cx="370" cy="152" r="50" fill="#c9d3d8"/><circle cx="370" cy="152" r="40" fill="#6f8f2f"/><circle cx="450" cy="244" r="50" fill="#c9d3d8"/><circle cx="450" cy="244" r="40" fill="#ffe3d5"/></g><path d="M388 402q70-56 118-14l28-22-6 62q-70 40-140-26z" fill="#c4602a"/><circle cx="414" cy="398" r="5" fill="#2a1a12"/><path d="M110 380a62 44 0 10124 0 62 44 0 10-124 0z" fill="#d9a056"/><path d="M330 440l34-12 6 30z" fill="#b7d64a"/>`, '#0c5b45'),
  kayak: url(`<circle cx="470" cy="110" r="56" fill="#fff2b0"/><path d="M0 230q120-70 240-20t220-30 140 40v60H0z" fill="#5fae7a"/><path d="M0 260h600v340H0z" fill="#22b3c9"/><path d="M0 330q70-20 140 0t140 0 140 0 180 0M0 520q70-20 140 0t140 0 140 0 180 0" stroke="#7fdce8" stroke-width="8" fill="none"/>${WHO(220, 300, .95, '#8c5836', '#1d120d', '#0c6b4f', 0, 'laugh', 150)}${WHO(372, 300, .95, '#9c6540', '#17100c', '#ffb52e', 0, 'smile', 150)}<path d="M70 410h470q-60 74-150 74H200q-90 0-130-74z" fill="#d8401f"/><path d="M90 424h430" stroke="#fff" stroke-width="8"/><path d="M130 470L430 330" stroke="#5a2f1a" stroke-width="12" stroke-linecap="round"/><ellipse cx="122" cy="474" rx="38" ry="16" transform="rotate(-25 122 474)" fill="#ffb52e"/><ellipse cx="440" cy="326" rx="38" ry="16" transform="rotate(-25 440 326)" fill="#ffb52e"/>`, '#9fe0f5'),
  nap: url(`${SEA('#cdeffc', '#22b3c9', '#ffe2ac')}${PALM(60, 190, 1.2)}${PALM(500, 190, 1.2)}<path d="M96 330q200 190 420 0-20 170-210 176T96 330z" fill="#d8401f"/><path d="M112 356q190 150 388 0" stroke="#ffb52e" stroke-width="14" fill="none"/><g transform="rotate(12 300 360)">${KID(300, 348, 1.15, 'sleep', 100)}</g><path d="M190 420q110 60 230 0-20 74-116 80t-114-80z" fill="#a82c12"/><g fill="none" stroke="#0f5f86" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M372 250h34l-34 40h34M424 190h26l-26 30h26"/></g>`, '#a9e2f7'),
  sign: url(`<path d="M0 420q150-40 300-14t300-10v204H0z" fill="#d9a066"/><path d="M0 400q150-60 300-30t300-20v70q-150-20-300 10T0 430z" fill="#5fae7a"/><rect x="284" y="300" width="28" height="230" fill="#5a2f1a"/><path d="M110 110h380v210H110z" fill="#ffb52e" stroke="#10232e" stroke-width="12"/><text x="300" y="190" text-anchor="middle" font-family="Mukta,Arial,sans-serif" font-weight="700" font-size="44" fill="#10232e">COW CROSSING</text><text x="300" y="258" text-anchor="middle" font-family="Mukta,Arial,sans-serif" font-weight="700" font-size="36" fill="#10232e">She knows where</text><text x="300" y="298" text-anchor="middle" font-family="Mukta,Arial,sans-serif" font-weight="700" font-size="36" fill="#10232e">she is going</text><g transform="translate(440 400)"><path d="M-70 40q0-50 60-50h70q40 0 40 46v54h-20V56h-90v34h-20z" fill="#fff"/><path d="M-20-8q30 34 60 0z" fill="#3a2a22"/><path d="M-104 6q34-24 56 6 6 40-26 44-36-8-30-50z" fill="#fff"/><path d="M-104 6l-16-16M-60 2l8-20" stroke="#8c6a48" stroke-width="8" stroke-linecap="round"/><circle cx="-84" cy="20" r="5" fill="#2a1a12"/><path d="M-98 42h30" stroke="#d98a8a" stroke-width="10" stroke-linecap="round"/></g>`, '#bfe8f6'),
  sunset: url(`${SEA('#ff7a58', '#5a4a8c', '#a8705f')}<circle cx="300" cy="316" r="84" fill="#ffd488"/><path d="M196 330h208l-34 22h60l-56 20h50l-80 34h-90l-76-34h50l-56-20h50z" fill="#ffd488" opacity=".7"/><g fill="#1f1430">${[[150, 1], [230, 1.12], [330, .62], [402, 1.06], [480, .98]].map(([x, k]) => `<g transform="translate(${x} 500) scale(${k})"><circle cy="-128" r="22"/><path d="M-26-100h52l10 74-16 2v64H4v-54h-8v54h-16v-64l-16-2z"/></g>`).join('')}</g>`, '#6a3f86'),
  laugh: url(`<circle cx="120" cy="110" r="190" fill="#ffd05e"/><circle cx="520" cy="520" r="190" fill="#ff8a5c"/>${WHO(206, 320, 2, '#b87d54', '#2b1a12', '#0f5f86', 1, 'laugh')}${WHO(412, 344, 1.95, '#8c5836', '#17100c', '#0c6b4f', 0, 'laugh')}`, '#ffb52e'),
  dance: url(`<path d="M0 470h600v130H0z" fill="#6d4a36"/><path d="M0 70q150 90 300 20t300 10" stroke="#fff" stroke-width="4" fill="none"/><g fill="#ffd76a">${[[40, 92], [100, 116], [160, 126], [220, 118], [290, 94], [360, 78], [430, 76], [500, 84], [566, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}</g><g transform="rotate(-9 170 400)"><path d="M112 432L48 290M228 432l66-140" stroke="#a86f48" stroke-width="26" stroke-linecap="round"/>${WHO(170, 300, 1.3, '#a86f48', '#1d120d', '#d8401f', 1, 'laugh')}</g><g transform="rotate(9 420 400)"><path d="M372 450l-62-140M488 450l64-150" stroke="#8f5b39" stroke-width="26" stroke-linecap="round"/>${WHO(430, 320, 1.3, '#8f5b39', '#17100c', '#ffb52e', 0, 'laugh')}</g>`, '#1a2350'),
};

// A drawn ticket with nothing on it that could be scanned.
const TICKET = (kind, a, b, code) => url(`<rect x="40" y="90" width="520" height="420" rx="26" fill="#fff"/><path d="M40 116a26 26 0 0126-26h468a26 26 0 0126 26v64H40z" fill="#0f5f86"/><text x="70" y="148" font-family="Mukta,Arial,sans-serif" font-weight="700" font-size="30" fill="#fff">${kind}</text><text x="70" y="250" font-family="Mukta,Arial,sans-serif" font-weight="700" font-size="44" fill="#10232e">${a}</text><text x="70" y="300" font-family="Mukta,Arial,sans-serif" font-size="28" fill="#4c626e">${b}</text><text x="70" y="390" font-family="Mukta,Arial,sans-serif" font-size="24" fill="#4c626e">Code</text><text x="70" y="440" font-family="Mukta,Arial,sans-serif" font-weight="700" font-size="46" fill="#10232e">${code}</text><text x="300" y="560" text-anchor="middle" font-family="Mukta,Arial,sans-serif" font-size="24" fill="#4c626e">Made up for this try-out, not a real ticket</text>`, '#e9f1f4');

// A drawn bill. The shop, the lines and the prices are all made up.
const BILL = (shop, day, rows, total) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${430 + rows.length * 52}"><rect width="600" height="100%" fill="#8b6b4e"/><path d="M50 40h500v${350 + rows.length * 52}H50z" fill="#fffdf6"/><g font-family="Mukta,Arial,sans-serif" fill="#10232e"><g text-anchor="middle"><text x="300" y="105" font-weight="700" font-size="40">${shop}</text><text x="300" y="145" font-size="25" fill="#4c626e">${day}</text><text x="300" y="${345 + rows.length * 52}" font-size="22" fill="#4c626e">Made up for this try-out, not a real bill</text></g><path d="M80 172h440M80 ${200 + rows.length * 52}h440" stroke="#10232e" stroke-width="2" stroke-dasharray="8 7"/>${rows.map(([n, p], i) => `<text x="80" y="${216 + i * 52}" font-size="28">${n}</text><text x="520" y="${216 + i * 52}" text-anchor="end" font-size="28">${p}</text>`).join('')}<text x="80" y="${262 + rows.length * 52}" font-weight="700" font-size="36">Total</text><text x="520" y="${262 + rows.length * 52}" text-anchor="end" font-weight="700" font-size="36">${total}</text></g></svg>`);

export const WHEN = { before: null, during: Date.parse('2027-02-19T15:20:00+05:30'), after: Date.parse('2027-02-24T19:10:00+05:30') };
const at = (d, t) => Date.parse(`2027-02-${d}T${t}:00+05:30`);
const id = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export function sample() {
  const T = 'sample', real = Date.now(), H = 36e5;
  const people = {
    you: { name: 'You', email: 'you@example.com' }, asha: { name: 'Asha', email: 'asha@example.com' }, vikram: { name: 'Vikram', email: 'vikram@example.com' },
    meera: { name: 'Meera', email: 'meera@example.com' }, rohan: { name: 'Rohan' }, tara: { name: 'Tara', child: true, age: 2 },
  };
  const adults = ['you', 'asha', 'vikram', 'meera', 'rohan'], name = i => people[i].name;
  const c = (title, cat, amount, cur, day, paidBy, among = adults, when = real - 2 * H) => ({ id: id(), sample: 1, kind: 'cost', title, cat, amount, cur, rate: cur === 'AUD' ? 66 : 1, day, paidBy, among, by: paidBy === 'you' ? 'me' : 'x', at: when });
  const post = (pid, when, text, pic, hearts, mission) => ({ id: id(), sample: 1, type: pic ? 'photo' : 'thought', text, ...(pic ? { thumb: pic } : {}), ...(mission ? { mission } : {}), pid, name: name(pid), by: pid === 'you' ? 'me' : 'x', at: when, hearts });
  const db = {
    trips: [{ id: T, name: 'Goa with everyone', place: 'South Goa', start: '2027-02-18', end: '2027-02-22', owner: 'me', main: 'INR', other: 'AUD', rate: 66, budget: 60000,
      people, emails: Object.values(people).map(p => p.email).filter(Boolean), at: real - 90 * H }],
    [T]: {
      plans: [
        { title: 'Check in and first swim', cat: 'stay', day: '2027-02-18', time: '14:00', place: '', note: 'Ask for the cot when we arrive.', votes: adults, by: 'me' },
        { title: 'Breakfast on the beach', cat: 'food', day: '2027-02-19', time: '09:00', place: 'Palolem Beach', note: '', votes: ['you', 'asha', 'meera'] },
        { title: 'Kayaking', cat: 'fun', day: '2027-02-19', time: '16:30', place: 'Palolem Beach', note: 'Two boats. Someone stays with Tara.', votes: ['vikram', 'rohan'] },
        { title: 'Dinner with our feet in the sand', cat: 'food', day: '2027-02-19', time: '19:30', place: 'Agonda', note: '', votes: ['you', 'asha', 'vikram', 'meera', 'rohan'] },
        { title: 'Spice plantation tour', cat: 'fun', day: '2027-02-20', time: '10:00', place: '', note: 'Lunch is on the way back.', votes: ['you', 'asha', 'vikram', 'meera'] },
        { title: 'Big veg thali lunch', cat: 'food', day: '2027-02-21', time: '13:00', place: '', note: '', votes: adults },
        { title: 'Sunset boat trip', cat: 'fun', day: '', time: '', place: '', note: 'Who gets seasick?', votes: ['asha', 'rohan'] },
        { title: 'Card games, losers wash up', cat: 'fun', day: '', time: '', place: '', note: '', votes: ['vikram', 'meera', 'rohan'] },
      ].map((p, i) => ({ id: id(), sample: 1, link: '', price: 0, by: 'x', at: real - (i ? 9 : 80) * H + i, ...p })),
      costs: [
        c('Rooms, first two nights', 'stay', 12400, 'INR', '2026-12-20', 'you'), c('Train tickets', 'travel', 5250, 'INR', '2026-12-18', 'vikram'),
        c('Travel cot and floaties', 'other', 85, 'AUD', '2026-12-15', 'asha', ['you', 'asha']), c('Kayak deposit', 'fun', 1500, 'INR', '2026-12-21', 'rohan', ['vikram', 'rohan']),
        c('Breakfast', 'food', 1840, 'INR', '2027-02-19', 'meera', adults, at(19, '10:05')), c('Dinner at Agonda', 'food', 4300, 'INR', '2027-02-19', 'vikram', adults, at(19, '22:10')),
        c('Spice tour', 'fun', 3200, 'INR', '2027-02-20', 'you', adults, at(20, '12:00')), c('Rooms, last two nights', 'stay', 12400, 'INR', '2027-02-21', 'asha', adults, at(21, '09:00')),
      ],
      posts: [
        post('rohan', real - 50 * H, 'I can bring the speaker and the card games.', '', []),
        post('asha', real - 26 * H, 'Dreaming of this already', PICS.dream, ['you']),
        post('meera', real - 3 * H, 'Can we keep one morning with no plans at all?', '', ['you', 'asha', 'rohan']),
        post('asha', at(18, '16:40'), 'First thing we did', PICS.toes, ['you', 'meera', 'vikram'], 'toes'),
        post('vikram', at(18, '17:15'), 'All six of us, first try!', PICS.all, ['you', 'asha', 'meera', 'rohan'], 'all'),
        post('meera', at(19, '09:20'), 'Ginger, extra strong', PICS.chai, ['you', 'rohan'], 'chai'),
        post('rohan', at(19, '13:50'), 'Tara is out cold', PICS.nap, ['you', 'asha', 'meera', 'vikram'], 'nap'),
        post('asha', at(19, '14:35'), 'She said "sea" today. Twice!', '', ['you', 'meera', 'rohan', 'vikram']),
        post('rohan', at(19, '17:30'), 'We only fell in once', PICS.kayak, ['vikram', 'you']),
        post('you', at(20, '11:10'), 'Best sign of the trip', PICS.sign, ['asha', 'rohan', 'meera'], 'sign'),
        post('meera', at(20, '18:40'), 'Nobody said a word for ten minutes', PICS.sunset, ['you', 'asha', 'vikram', 'rohan'], 'sunset'),
        post('vikram', at(21, '13:25'), 'I finished it. All of it.', PICS.plate, ['rohan', 'you', 'asha'], 'plate'),
        post('rohan', at(21, '19:05'), 'Meera told the train story again', PICS.laugh, ['you', 'meera'], 'laugh'),
        post('asha', at(21, '21:30'), 'Last night, no shoes', PICS.dance, ['you', 'meera', 'rohan', 'vikram'], 'dance'),
        post('meera', at(22, '11:20'), 'Same time next year?', '', ['you', 'asha', 'vikram', 'rohan']),
      ],
    },
  };
  const it = (title, list, who = '', done = false, h = 30) => ({ id: id(), sample: 1, title, list, who, done, by: 'x', at: real - h * H });
  db[T].items = [it('Sunscreen', 'pack', 'asha'), it('First aid kit', 'pack', 'you'), it('Mosquito repellent', 'pack', '', false, 29), it('Speaker', 'pack', 'rohan', true), it('Playing cards', 'pack', 'rohan'), it('Beach towels', 'pack', 'meera', false, 28),
    it('Nappies', 'baby', 'asha'), it('Swim nappies', 'baby', '', false, 29), it('Baby food and spoons', 'baby', 'you'), it('Sun hat for the baby', 'baby', 'asha', true), it('Medicines the doctor advised', 'baby', 'asha', false, 28), it('Light blanket', 'baby', 'meera'),
    it('Ask the hotel for a cot', 'do', 'you'), it('Book the airport car', 'do', 'vikram'), it('Tell everyone the meeting time', 'do', '', false, 29)].map((x, i) => ({ ...x, at: x.at + i }));
  db[T].items.push(...[['asha', '2-3-2-6-5'], ['vikram', '3-1-1-1-1'], ['meera', '1-2-1-3-0'], ['rohan', '2-4-4-4-4'], ['tara', '2-8-3-1-0']].map(([who, n], i) => it('Figure ' + n, 'do', who, true, 40 - i)));
  const book = (kind, title, day, o, h) => ({ id: id(), sample: 1, kind, title, day, time: '', day2: '', time2: '', place: '', code: '', phone: '', link: '', note: '', files: {}, by: 'x', at: real - h * H, ...o });
  db[T].files = { tkt1: TICKET('Train', 'Mumbai to Madgaon', '17 Feb 2027, 11:05 pm', 'SAMPLE7'), tkt2: TICKET('Stay', 'Beach rooms, Palolem', '18 to 22 Feb 2027, 2 rooms', 'TRY-204') };
  const paid = Object.fromEntries(db[T].costs.map(x => [x.title, x])), slip = (title, k, svg) => { db[T].files[k] = svg; paid[title].bills = { [k]: { type: 'image/svg+xml', parts: 1 } }; };
  slip('Kayak deposit', 'bill1', BILL('Sample Kayaks', '21 Dec 2026', [['2 kayaks, deposit', '1,200'], ['4 life jackets', '300']], 'Rs 1,500'));
  slip('Breakfast', 'bill2', BILL('Sample Beach Cafe', '19 Feb 2027', [['5 breakfast plates', '1,250'], ['6 chai', '240'], ['2 fresh juices', '260'], ['Banana for Tara', '90']], 'Rs 1,840'));
  slip('Dinner at Agonda', 'bill3', BILL('Sample Shack', '19 Feb 2027', [['Big thali, 3', '1,350'], ['Small thali, 2', '700'], ['Paneer to share', '1,450'], ['Drinks', '800']], 'Rs 4,300'));
  const pic = { name: 'Ticket', type: 'image/svg+xml', parts: 1 };
  db[T].bookings = [book('train', 'Night train to Goa', '2027-02-17', { time: '23:05', day2: '2027-02-18', time2: '09:40', place: 'Mumbai CSMT', code: 'SAMPLE7', note: 'Coach B2. Vikram has the snacks.', files: { tkt1: pic } }, 60),
    book('stay', 'Beach rooms, Palolem', '2027-02-18', { time: '14:00', day2: '2027-02-22', time2: '11:00', place: 'Palolem Beach', code: 'TRY-204', files: { tkt2: pic } }, 50),
    book('car', 'Car to the station', '2027-02-22', { time: '15:30', place: 'Palolem Beach', note: 'The driver calls when he is outside.' }, 6)];
  const line = (pid, when, text) => ({ id: id(), sample: 1, text, pid, name: name(pid), by: pid === 'you' ? 'me' : 'x', at: when });
  db[T].chat = [
    line('asha', real - 27 * H, 'Who is on the early train?'), line('vikram', real - 26.8 * H, 'Me. Coach B2, window seat, do not even ask.'), line('you', real - 26.5 * H, 'We come from the airport and meet you there.'),
    line('meera', real - 4 * H, 'Tara needs a hat that stays on. Any ideas?'), line('asha', real - 3.9 * H, 'One with a strap. I have a spare, I will bring it.'), line('vikram', real - 1.2 * H, 'Kayak man says 4:30 is best, the sea is flat then.'),
    line('meera', at(19, '08:20'), 'Breakfast is at the blue shack, the one with the swing.'), line('vikram', at(19, '08:22'), 'Running. Order me two chai.'), line('asha', at(19, '14:50'), 'Tara is asleep. Whispering only please.'), line('vikram', at(19, '15:05'), 'Kayaks are booked. Meet at the red flag at 4:15.'),
    line('you', at(22, '12:10'), 'Everyone at the station by 3. Check under the beds!'), line('meera', at(23, '19:30'), 'Home. There is sand in everything I own.'),
  ];
  // The log as it would stand: who added each thing, and a few changes since.
  const by = ['you', 'asha', 'vikram', 'meera', 'rohan'], box = db[T], log = box.log = [], t = db.trips[0];
  const note = (pid, when, act, coll, ref, was, now) => { const e = { id: id(), sample: 1, by: pid === 'you' ? 'me' : 'x', email: people[pid].email || '', pid, name: people[pid].name, at: when, act, coll, ref, was, now }; log.push(e); return e.id; };
  t.log = note('you', real - 90 * H, 'add', 'trip', T, null, { ...details(t), budget: 50000 });
  ['asha', 'vikram', 'meera', 'rohan', 'tara'].forEach((i, k) => note(k < 3 ? 'you' : 'asha', real - (89.8 - k * .1) * H, 'add', 'people', i, null, people[i]));
  box.plans.forEach((p, i) => { p.log = note(i ? by[1 + i % 4] : 'you', p.at, 'add', 'plans', p.id, null, snap('plans', p)); });
  box.costs.forEach(x => { x.log = note(x.paidBy, x.at, 'add', 'costs', x.id, null, snap('costs', x)); });
  box.posts.forEach(x => { x.log = note(x.pid, x.at, 'add', 'posts', x.id, null, snap('posts', x)); });
  box.items.forEach((x, i) => { x.log = note(['asha', 'you', 'meera'][i % 3], x.at, 'add', 'items', x.id, null, { ...snap('items', x), who: '', done: false }); });
  const speaker = box.items[3]; speaker.log = note('rohan', real - 2.5 * H, 'edit', 'items', speaker.id, { ...snap('items', speaker), done: false }, snap('items', speaker));
  box.bookings.forEach((x, i) => { x.log = note(['vikram', 'you', 'asha'][i], x.at, 'add', 'bookings', x.id, null, card(x)); });
  const stay = box.bookings[1]; stay.log = note('asha', real - 2.2 * H, 'edit', 'bookings', stay.id, card(stay), { ...card(stay), touched: ['files', 'time2'] });
  const cot = box.costs[2], thali = box.plans[5], jeep = { title: 'Jeep to Dudhsagar Falls', cat: 'fun', day: '2027-02-20', time: '06:00', place: 'Mollem', link: '', price: 9000, note: '', by: 'x', at: real - 20 * H };
  cot.log = note('asha', real - 1.7 * H, 'edit', 'costs', cot.id, { ...snap('costs', cot), amount: 65 }, snap('costs', cot)); log.find(e => e.ref === cot.id).now.amount = 65;
  const kayak = box.costs[3], { bills, ...plainKayak } = snap('costs', kayak); log.find(e => e.ref === kayak.id).now = plainKayak; kayak.log = note('rohan', real - 1.6 * H, 'edit', 'costs', kayak.id, plainKayak, snap('costs', kayak));
  thali.log = note('meera', real - 1.4 * H, 'edit', 'plans', thali.id, { ...snap('plans', thali), day: '2027-02-20', title: 'Big veg thali dinner', time: '20:00' }, snap('plans', thali)); Object.assign(log.find(e => e.ref === thali.id).now, { day: '2027-02-20', title: 'Big veg thali dinner', time: '20:00' });
  t.log = note('vikram', real - 1.1 * H, 'edit', 'trip', T, { ...details(t), budget: 50000 }, details(t));
  note('rohan', jeep.at, 'add', 'plans', 'jeep', null, jeep); note('vikram', real - .8 * H, 'delete', 'plans', 'jeep', jeep, null);
  return db;
}
