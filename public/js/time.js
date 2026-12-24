// The clock the whole app reads. The try-out can move it, to show a trip before, during and after.
let shift = 0;
export const now = () => Date.now() + shift;
export const setNow = ms => { shift = ms == null ? 0 : ms - Date.now(); };
const pad = n => String(n).padStart(2, '0');
// The date and minutes since midnight, on this phone or in another time zone.
export function clockIn(tz, ms = now()) {
  if (tz) try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, mins: +p.hour * 60 + +p.minute };
  } catch { /* unknown zone: use the phone's own */ }
  const d = new Date(ms);
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, mins: d.getHours() * 60 + d.getMinutes() };
}

// With a small child along: is there a quiet hour and a half in the middle of the day? Each plan is taken to last an hour.
export function gap(times, from = 690, to = 990) {
  let at = from, best = [0, 0];
  for (const t of [...times].sort((a, b) => a - b).concat(to)) { const end = Math.min(t, to); if (end - at > best[1] - best[0]) best = [at, end]; if (t < to) at = Math.max(at, t + 60); }
  return best[1] - best[0] >= 90 ? best : null;
}
