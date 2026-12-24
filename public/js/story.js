// The trip story: turns a trip's posts into full-screen pages, oldest first.
import { MISSIONS } from './missions.js';
const MOST = 40;
export function storyPages(posts, dayOf) {
  const love = p => (p.hearts || []).length, all = posts.filter(p => p.type === 'photo' ? p.thumb : p.text).sort((a, b) => a.at - b.at);
  let keep = all;
  if (all.length > MOST) { // a long trip: every day keeps its best, loved ones first
    const best = [...all].sort((a, b) => love(b) - love(a) || (b.type === 'photo') - (a.type === 'photo') || a.at - b.at), days = new Set(), pick = new Set();
    for (const p of best) if (!days.has(dayOf(p.at))) { days.add(dayOf(p.at)); if (pick.size < MOST) pick.add(p); }
    for (const p of best) if (pick.size < MOST) pick.add(p);
    keep = all.filter(p => pick.has(p));
  }
  const pages = [{ kind: 'start' }]; let last = '';
  for (const p of keep) { const d = dayOf(p.at); pages.push({ kind: p.type, post: p, day: d, newDay: d !== last }); last = d; }
  pages.push({ kind: 'end' });
  return pages;
}
export function storySums(posts, plans, endedBefore) {
  const photos = posts.filter(p => p.type === 'photo'), by = {};
  for (const p of photos) by[p.pid] = (by[p.pid] || 0) + 1;
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  return {
    photos: photos.length, hearts: posts.reduce((n, p) => n + (p.hearts || []).length, 0), plans: plans.filter(p => p.done || (p.day && p.day < endedBefore && (p.votes || []).length)).length,
    missions: MISSIONS.filter(m => photos.some(p => p.mission === m.id)).length, loved: [...photos].sort((a, b) => (b.hearts || []).length - (a.hearts || []).length || a.at - b.at)[0], snapper: top?.[0], snaps: top?.[1],
  };
}
