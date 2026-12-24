# Our holidays

A shared app for group trips: a small drawn village that fills up with what everyone adds, by day, evening and night, plans everyone can say yes to, who spent what and who owes whom in two currencies, photos of the bills kept with their costs, things to do with one tap into the plans, cheap deals opened with the trip filled in, a search over every trip, shared packing and to-do lists, bookings and tickets that open without a signal, weather for each day, a group chat, equal powers for everyone on a trip, deleted trips that can come back, a log of who did what, a hunt for nine photos and a trip story. In English and Marathi. Plain JavaScript with no build step.

- `PUT-IT-ONLINE.md`: the first time, step by step
- `UPDATES.md`: how new versions go online through GitHub, and what a public repository shows
- `public/`: the app. With `config.js` set to null it runs as a try-out, saved on one device
- `public/sw.js`: the phone's own copy, for weak signal and for noticing new versions
- `public/js/village.js`: every drawing in the app: the village, the figures people pick, and one small thing for each kind of plan. `goa-plan.js` is the ready-made plan. A picked figure is stored as a ticked to-do entry of that person, such as "Figure 2-3-1-4-0", so it needs no access rule of its own
- `public/js/missions.js`: the nine photos to find. Change the words freely, keep the ids
- `public/js/sites.js`: the travel, activity and deals links, with what each site was seen to do on 23 and 24 Dec 2026. `towns.js` holds the places people type, their other spellings and each site's own number or page for them, because Trip.com ignores a typed name. Add a place there. The app shows no prices of its own
- `public/js/hotels.js`, `service/`: hotels with prices inside Stays. Off until `SERVICE` holds the service's address. `HOTELS.md` has the steps. Both join this repository when the list is switched on. The key lives only in the service's settings
- `public/js/explore.js`, `places-goa.js`: things to do. South Goa is kept in the app. Other places are looked up on Wikivoyage and Wikipedia (CC BY-SA 4.0), which see the place name that was typed and nothing about the trip
- `public/js/marathi.js`: the Marathi for every sentence. Change the right side freely
- `public/js/lists.js`: the ready-made packing and to-do lists
- `public/js/pocket.js`: tickets kept on each phone
- `public/js/weather.js`: Open-Meteo, free for private apps without ads, no key, CC BY 4.0. It is sent a place and dates only
- `public/js/log.js`: what a log entry holds and how it reads
- `firestore.rules`: who may see and change what. A change is refused without its true log entry, so new code that writes must go through `cloud-store.js`
- `setup.sh`, `link-github.sh`: put the app online, and let GitHub send the next versions
- `tests/`: `sums`, `hotels`, `update` and `tryout` run with `node --test`. `access`, `online` and `offline` run against Google's Firebase emulators
