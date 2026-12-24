// Builds the search address for each travel site. Nothing is fetched or copied from these sites:
// the app only opens them. "fills" says what was seen filled in when the addresses were opened on 23 and 24 Dec 2026
// with made-up groups and dates, for several places in India. "copy" is the
// place's name to copy, for a site that can't take it. MakeMyTrip turned the checking browser away, so it is marked.
import { town } from './towns.js';
const q = encodeURIComponent;
const [Y, M, D] = [0, 1, 2];
const p = iso => iso.split('-');
const dmy = (iso, sep = '') => { const d = p(iso); return [d[D], d[M], d[Y]].join(sep); };
const mdy = iso => { const d = p(iso); return d[M] + d[D] + d[Y]; };
const yymmdd = iso => iso.slice(2).replaceAll('-', '');

export const AIRPORTS = {
  Adelaide: 'ADL', Ahmedabad: 'AMD', Aurangabad: 'IXU', Bengaluru: 'BLR', Brisbane: 'BNE', Chennai: 'MAA', Delhi: 'DEL', Dubai: 'DXB',
  'Goa Dabolim (south)': 'GOI', 'Goa Mopa (north)': 'GOX', Hyderabad: 'HYD', Jaipur: 'JAI', Kochi: 'COK', Kolhapur: 'KLH',
  Kolkata: 'CCU', Melbourne: 'MEL', Mumbai: 'BOM', Nagpur: 'NAG', Nashik: 'ISK', Perth: 'PER', Pune: 'PNQ', Singapore: 'SIN', Sydney: 'SYD',
};
const AIRPORT_CODES = new Set(Object.values(AIRPORTS));
export function airport(text) {
  const t = (text || '').trim();
  const code = t.match(/\(([A-Za-z]{3})\)\s*$/);
  if (code) return code[1].toUpperCase();
  if (Object.values(AIRPORTS).includes(t.toUpperCase())) return t.toUpperCase();
  if (AIRPORT_CODES.has(town(t)?.fly)) return town(t).fly;
  const hit = Object.keys(AIRPORTS).find(n => t && n.toLowerCase().startsWith(t.toLowerCase()));
  return hit ? AIRPORTS[hit] : /^[A-Za-z]{3}$/.test(t) ? t.toUpperCase() : '';
}

// What a place is called on the sites: a known place goes with its country, so it can't be mistaken for another one.
const full = (t, typed) => t ? t.name + (t.in ? ', ' + t.in : '') : typed.trim();
const inGoa = place => /\bgoa\b/i.test(place || '') || !!town(place)?.south;
// The airport for a place, as it stands in the airport list. Empty when it has none.
export const flyTo = place => { const c = town(place)?.fly, n = Object.keys(AIRPORTS).find(k => AIRPORTS[k] === c); return n ? `${n} (${c})` : ''; };

function rooms(s) { // spreads adults and children over the rooms
  const n = Math.max(1, s.rooms), out = Array.from({ length: n }, () => ({ a: 0, k: [] }));
  for (let i = 0; i < s.adults; i++) out[i % n].a++;
  s.ages.forEach((age, i) => out[(n - 1 - i % n)].k.push(age));
  return out;
}
const flyers = s => {
  const inf = s.ages.filter(a => a < 2).length, kid = s.ages.filter(a => a >= 2 && a < 12).length;
  return { inf, kid, ad: s.adults + s.ages.length - inf - kid };
};

export function siteLinks(s) {
  const t = town(s.place), name = full(t, s.place || ''), short = t ? t.name : name, kids = s.ages.length, ages = s.ages.join(',');
  if (s.kind === 'stay') return [
    { name: 'Booking.com', fills: 'place, dates, guests and rooms',
      url: `https://www.booking.com/searchresults.html?ss=${q(name)}${t?.booking || ''}&checkin=${s.start}&checkout=${s.end}&group_adults=${s.adults}&no_rooms=${s.rooms}&group_children=${kids}${s.ages.map(a => '&age=' + a).join('')}` },
    t?.trip || t?.all
      ? { name: 'Trip.com', fills: 'place, dates, guests and rooms',
          url: `https://www.trip.com/hotels/list?${t.all ? 'provinceId=10569&countryId=107&cityName=Goa&destName=Goa&searchType=P' : 'city=' + t.trip}&checkin=${s.start}&checkout=${s.end}&adult=${s.adults}&children=${kids}${kids ? '&ages=' + ages : ''}&crn=${s.rooms}` }
      : { name: 'Trip.com', copy: short, todo: 'It can\'t take this place from here. Copy the name, paste it there and pick it from the list.', url: 'https://www.trip.com/hotels/' },
    t?.goa
      ? { name: 'MakeMyTrip', unchecked: true, copy: short, todo: 'Not checked. It should open on Goa with your dates. If it doesn\'t, copy the name and paste it there.',
          url: `https://www.makemytrip.com/hotels/hotel-listing/?checkin=${mdy(s.start)}&checkout=${mdy(s.end)}&city=CTGOI&country=IN&locusId=CTGOI&locusType=city&roomStayQualifier=${rooms(s).map(r => `${r.a}e${r.k.length}e${r.k.map(a => a + 'e').join('')}`).join('')}&searchText=Goa` }
      : t?.mmt
        ? { name: 'MakeMyTrip', unchecked: true, copy: short, todo: 'Not checked. It should open on this place, without your dates. If it doesn\'t, copy the name and paste it there.', url: t.mmt }
        : { name: 'MakeMyTrip', copy: short, todo: 'It can\'t take this place from here. Copy the name, paste it there and set your dates.', url: 'https://www.makemytrip.com/hotels/' },
    { name: 'Airbnb', fills: 'place, dates, guests and bedrooms',
      url: `https://www.airbnb.com/s/${q(name.replace(/\s*,\s*/g, '--').replace(/[\s/]+/g, '-'))}/homes?checkin=${s.start}&checkout=${s.end}&adults=${s.adults}${s.ages.filter(a => a >= 2).length ? '&children=' + s.ages.filter(a => a >= 2).length : ''}${s.ages.filter(a => a < 2).length ? '&infants=' + s.ages.filter(a => a < 2).length : ''}&min_bedrooms=${s.rooms}` },
    t?.goa
      ? { name: 'Agoda', fills: `${t.all ? 'place' : 'all of Goa'}, dates, guests and rooms`,
          url: `https://www.agoda.com/search?city=11304&checkIn=${s.start}&checkOut=${s.end}&rooms=${s.rooms}&adults=${s.adults}&children=${kids}${kids ? '&childages=' + ages : ''}` }
      : t?.agoda
        ? { name: 'Agoda', fills: 'the place', todo: 'Set your dates and guests there.', url: `https://www.agoda.com/city/${t.agoda}.html` }
        : { name: 'Agoda', copy: short, todo: 'It can\'t take this place from here. Copy the name, paste it there and set your dates.', url: 'https://www.agoda.com/' },
    { name: 'Google Hotels', fills: 'place and dates', todo: 'Set the number of guests there.',
      url: `https://www.google.com/travel/search?q=${q(`hotels in ${name} ${human(s.start)} to ${human(s.end)}`)}` },
  ];
  if (s.kind === 'flight') {
    const f = flyers(s), a = airport(s.from), b = airport(s.to);
    if (!a || !b || a === b) return [];
    return [
      { name: 'Skyscanner', fills: 'both flights, dates and travellers',
        url: `https://www.skyscanner.com.au/transport/flights/${a.toLowerCase()}/${b.toLowerCase()}/${yymmdd(s.start)}/${yymmdd(s.end)}/?adultsv2=${s.adults}${kids ? '&childrenv2=' + s.ages.join('%7C') : ''}` },
      { name: 'ixigo', fills: 'the way there, date and travellers', todo: 'Add the return date there.',
        url: `https://www.ixigo.com/search/result/flight?from=${a}&to=${b}&date=${dmy(s.start)}&adults=${f.ad}&children=${f.kid}&infants=${f.inf}&class=e&source=Search%20Form` },
      { name: 'Cleartrip', fills: 'the way there, date and travellers', todo: 'Add the return date there.',
        url: `https://www.cleartrip.com/flights/results?adults=${f.ad}&childs=${f.kid}&infants=${f.inf}&class=Economy&depart_date=${dmy(s.start, '/')}&from=${a}&to=${b}&intl=n` },
      { name: 'Google Flights', fills: 'dates', todo: 'Type both cities in there.',
        url: `https://www.google.com/travel/flights?q=${q(`Flights to ${b} from ${a} on ${s.start} through ${s.end}`)}` },
    ];
  }
  return [];
}

// Sites with bookable things to do. What each address does was seen on 23 Dec 2026 with "scuba diving" in South Goa.
// topic is one of the app's own (explore.js), words is what someone typed or the topic's name.
const THRILL = { water: 'water-sports', scuba: 'water-sports', boat: 'boating', adventure: 'adventure', sights: 'sightseeing', faith: 'sightseeing', nature: 'sightseeing' };
export function funLinks(place, words, topic) {
  const at = town(place)?.name || place.trim(), what = words.trim();
  return [
    { name: 'Google Maps', fills: what ? 'what you want and the place' : 'the place', todo: 'Photos, ratings, opening hours and phone numbers.', url: `https://www.google.com/maps/search/?api=1&query=${q(what ? `${what} in ${at}` : `things to do in ${at}`)}` },
    { name: 'Tripadvisor', fills: what ? 'what you want and the place' : 'the place', todo: 'Traveller reviews.', url: `https://www.tripadvisor.com/Search?q=${q(`${what} ${at}`.trim())}` },
    inGoa(place) ? { name: 'Thrillophilia', fills: 'South Goa', todo: 'Tours and water sports with prices in rupees.', url: `https://www.thrillophilia.com/cities/south-goa/${THRILL[topic] ? 'tags/' + THRILL[topic] : 'things-to-do'}` } : null,
    { name: 'Viator', fills: 'the place', todo: `Tours you can book. ${what ? 'Type what you want there.' : 'Set your dates there.'}`, url: `https://www.viator.com/searchResults/all?text=${q(at)}` },
    { name: 'GetYourGuide', todo: 'Tours you can book. Type the place in there.', url: 'https://www.getyourguide.com/' },
  ].filter(Boolean);
}

// Cheap deals: each site's own cheapest-first list for this trip, and its own deals page. The app shows no prices of its own.
export function dealLinks(s) {
  const by = (kind, name) => siteLinks({ ...s, kind }).find(l => l.name === name), dates = s.start && s.end && s.end > s.start, out = [];
  if (s.place && dates) out.push({ group: 'Stays', name: 'Booking.com, cheapest first', fills: 'place, dates, guests and rooms', url: by('stay', 'Booking.com').url + '&order=price' });
  out.push({ group: 'Stays', name: 'Booking.com deals', todo: 'Opens all its offers, not your place. Check that one covers your place and dates.', url: 'https://www.booking.com/dealspage.html' }, { group: 'Stays', name: 'Agoda deals and coupons', todo: 'Opens all its coupons, not your place. They often have a last day and a lowest spend.', url: 'https://www.agoda.com/deals' });
  const fly = dates && by('flight', 'Skyscanner');
  if (fly) out.push({ group: 'Flights', name: 'Skyscanner, cheapest first', fills: 'both flights, dates and travellers', url: fly.url + (fly.url.includes('?') ? '&' : '?') + 'sortby=cheapest' });
  out.push({ group: 'Flights', name: 'Google flight deals', todo: 'Type where you fly from and when.', url: 'https://www.google.com/travel/flights/deals' });
  if (inGoa(s.place)) out.push({ group: 'Things to do', name: 'Thrillophilia, South Goa', todo: 'Shows its own offers beside the prices.', url: 'https://www.thrillophilia.com/cities/south-goa/things-to-do' });
  return out;
}
function human(iso) {
  const d = p(iso);
  return `${+d[D]} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d[M] - 1]} ${d[Y]}`;
}
