// Places people type, and what each travel site calls them. Trip.com ignores a typed name and shows the last
// place someone looked at, so it needs its own number for a place. Agoda opens the right town only by its page.
// trip: Trip.com's number, as in its own listings. agoda: the name of Agoda's page for the town. mmt: MakeMyTrip's page.
// fly: the airport people use for it. also: other spellings. To add a place, search for it on Trip.com and copy the number after "city=".
const IN = 'India', AU = 'Australia', GOA = { goa: 1, fly: 'GOI' }, NORTH = { goa: 1, fly: 'GOX' };
const MMT = 'https://www.makemytrip.com/hotels';
export const TOWNS = [
  { name: 'Goa', in: IN, ...GOA, all: 1, booking: '&dest_id=4127&dest_type=region', also: ['गोवा'] },
  { name: 'South Goa', ...GOA, trip: 536418, south: 1, also: ['दक्षिण गोवा'] },
  { name: 'North Goa', ...NORTH, trip: 536249, also: ['उत्तर गोवा'] },
  { name: 'Colva', in: IN, ...GOA, trip: 36118, south: 1, also: ['कोलवा'] },
  { name: 'Palolem', in: IN, ...GOA, trip: 74980, south: 1, also: ['Pololem', 'पाळोळे'] },
  { name: 'Benaulim', in: IN, ...GOA, trip: 36108, south: 1, also: ['बाणावली'] },
  { name: 'Cavelossim', in: IN, ...GOA, trip: 36115, south: 1 },
  { name: 'Agonda', in: IN, ...GOA, trip: 74972, south: 1 },
  { name: 'Varca', in: IN, ...GOA, trip: 36129, south: 1 },
  { name: 'Margao', in: IN, ...GOA, trip: 60118, south: 1, also: ['Madgaon', 'मडगाव'] },
  { name: 'Panaji', in: IN, ...GOA, trip: 36125, also: ['Panjim', 'पणजी'] },
  { name: 'Calangute', in: IN, ...NORTH, trip: 36112, also: ['कळंगुट'] },
  { name: 'Candolim', in: IN, ...NORTH, trip: 36116 },
  { name: 'Anjuna', in: IN, ...NORTH, trip: 60029 },
  { name: 'Mumbai', in: IN, trip: 724, agoda: 'mumbai-in', mmt: MMT + '/mumbai-hotels.html', fly: 'BOM', also: ['Bombay', 'मुंबई'] },
  { name: 'Navi Mumbai', in: IN, trip: 36123, fly: 'BOM', also: ['New Bombay', 'नवी मुंबई'] },
  { name: 'Thane', in: IN, trip: 60197, agoda: 'thane-in', fly: 'BOM', also: ['ठाणे'] },
  { name: 'Pune', in: IN, trip: 3838, agoda: 'pune-in', mmt: MMT + '-international/en-us/india/pune-hotels/', fly: 'PNQ', also: ['Poona', 'पुणे'] },
  { name: 'Nashik', in: IN, trip: 60143, agoda: 'nashik-in', fly: 'ISK', also: ['Nasik', 'नाशिक'] },
  { name: 'Kolhapur', in: IN, trip: 85681, agoda: 'kolhapur-in', fly: 'KLH', also: ['कोल्हापूर'] },
  { name: 'Aurangabad', in: IN, trip: 7049, agoda: 'aurangabad-in', fly: 'IXU', also: ['Sambhajinagar', 'Sambhaji Nagar', 'Chhatrapati Sambhajinagar', 'Chhatrapati Sambhaji Nagar', 'औरंगाबाद', 'छत्रपती संभाजीनगर', 'संभाजीनगर'] },
  { name: 'Lonavala', in: IN, trip: 36121, agoda: 'lonavala-in', mmt: MMT + '/lonavala-hotels.html', also: ['Lonavla', 'लोणावळा'] },
  { name: 'Shirdi', in: IN, trip: 9049, agoda: 'shirdi-in', also: ['शिर्डी'] },
  { name: 'Alibaug', in: IN, trip: 62616, agoda: 'alibaug-in', also: ['Alibag', 'अलिबाग'] },
  { name: 'Ratnagiri', in: IN, trip: 10165, agoda: 'ratnagiri-in', also: ['रत्नागिरी'] },
  { name: 'Ganpatipule', in: IN, trip: 61327, agoda: 'ganpatipule-in', mmt: MMT + '-international/en-us/india/ganpatipule-hotels/', also: ['Ganapatipule', 'गणपतीपुळे'] },
  { name: 'Sindhudurg', in: IN, trip: 536173, also: ['सिंधुदुर्ग'] },
  { name: 'Nagpur', in: IN, trip: 5391, agoda: 'nagpur-in', fly: 'NAG', also: ['नागपूर'] },
  { name: 'Satara', in: IN, trip: 96372, also: ['सातारा'] },
  { name: 'Sangli', in: IN, trip: 96377, agoda: 'sangli-in', also: ['सांगली'] },
  { name: 'Solapur', in: IN, trip: 87276, agoda: 'solapur-in', also: ['Sholapur', 'सोलापूर'] },
  { name: 'Mahabaleshwar', in: IN, trip: 60119, agoda: 'mahabaleshwar-in', mmt: MMT + '-international/en-sg/india/mahabaleshwar-hotels/', also: ['महाबळेश्वर'] },
  { name: 'Panchgani', in: IN, trip: 60152, agoda: 'panchgani-in', also: ['पाचगणी'] },
  { name: 'Matheran', in: IN, trip: 96340, agoda: 'matheran-in', also: ['माथेरान'] },
  { name: 'Karad', in: IN, agoda: 'karad-in', also: ['कराड'] },
  { name: 'Delhi', in: IN, trip: 495, agoda: 'new-delhi-and-ncr-in', fly: 'DEL', also: ['New Delhi', 'दिल्ली'] },
  { name: 'Gurugram', in: IN, trip: 7734, fly: 'DEL', also: ['Gurgaon'] },
  { name: 'Bengaluru', in: IN, trip: 1355, agoda: 'bangalore-in', fly: 'BLR', also: ['Bangalore', 'बंगळुरू'] },
  { name: 'Chennai', in: IN, trip: 1235, fly: 'MAA', also: ['Madras', 'चेन्नई'] },
  { name: 'Hyderabad', in: IN, trip: 1364, agoda: 'hyderabad-in', fly: 'HYD', also: ['हैदराबाद'] },
  { name: 'Kolkata', in: IN, trip: 756, fly: 'CCU', also: ['Calcutta', 'कोलकाता'] },
  { name: 'Ahmedabad', in: IN, trip: 754, fly: 'AMD', also: ['अहमदाबाद'] },
  { name: 'Vadodara', in: IN, trip: 3981, also: ['Baroda'] },
  { name: 'Jaipur', in: IN, trip: 3288, agoda: 'jaipur-in', fly: 'JAI', also: ['जयपूर'] },
  { name: 'Udaipur', in: IN, trip: 6165 },
  { name: 'Agra', in: IN, trip: 3318, also: ['आग्रा'] },
  { name: 'Varanasi', in: IN, trip: 3622, agoda: 'varanasi-in', also: ['Banaras', 'Benares', 'Kashi', 'वाराणसी'] },
  { name: 'Manali', in: IN, trip: 9903, agoda: 'manali-in', also: ['मनाली'] },
  { name: 'Kochi', in: IN, trip: 3616, agoda: 'kochi-in', fly: 'COK', also: ['Cochin'] },
  { name: 'Munnar', in: IN, trip: 60136, agoda: 'munnar-in', also: ['मुन्नार'] },
  { name: 'Dubai', in: 'United Arab Emirates', trip: 220, agoda: 'dubai-ae', fly: 'DXB', also: ['दुबई'] },
  { name: 'Singapore', trip: 73, agoda: 'singapore-sg', fly: 'SIN', also: ['सिंगापूर'] },
  { name: 'Bali', in: 'Indonesia', trip: 723, agoda: 'bali-id' },
  { name: 'Bangkok', in: 'Thailand', trip: 359, agoda: 'bangkok-th' },
  { name: 'Adelaide', in: AU, trip: 1243, agoda: 'adelaide-au', fly: 'ADL', also: ['ॲडलेड'] },
  { name: 'Melbourne', in: AU, trip: 358, agoda: 'melbourne-au', fly: 'MEL' },
  { name: 'Sydney', in: AU, trip: 501, agoda: 'sydney-au', fly: 'SYD' },
  { name: 'Brisbane', in: AU, trip: 680, agoda: 'brisbane-au', fly: 'BNE' },
  { name: 'Perth', in: AU, trip: 681, agoda: 'perth-au', fly: 'PER' },
  { name: 'Gold Coast', in: AU, trip: 1210, agoda: 'gold-coast-au' },
];

// "  colva beach, Goa " and "Colva" are the same place. A country, state or "city" at the end is dropped, but never the whole name.
const EXTRA = /\s(india|australia|maharashtra|goa|beach|city|indonesia|thailand|uae|south australia|victoria|queensland)$/;
const tidy = text => {
  let t = String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/[.,/()-]+/g, ' ').replace(/\s+/g, ' ').trim();
  while (!known.has(t) && EXTRA.test(t)) t = t.replace(EXTRA, '');
  return t;
};
const known = new Map();
for (const t of TOWNS) for (const n of [t.name, ...(t.also || [])]) known.set(n.normalize('NFC').toLowerCase(), t);
export const town = text => known.get(tidy(text)) || null;

// How many letters to add, drop, change or swap to turn one word into the other.
function apart(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// The place someone most likely meant, when what they typed is one or two letters off. Nothing when it could be two places.
export function meant(text) {
  const t = tidy(text); if (t.length < 4 || known.has(t)) return null;
  const off = t.length < 7 ? 1 : 2; let best = off + 1, hits = new Set();
  for (const [n, x] of known) { if (Math.abs(n.length - t.length) > off || n.length < 3) continue; const k = apart(t, n); if (k < best) { best = k; hits = new Set([x]); } else if (k === best && k <= off) hits.add(x); }
  return hits.size === 1 ? [...hits][0] : null;
}
