// Nine photos to find together on any trip. The ids are saved with photos, so keep them if you change the words.
export const MISSIONS = [
  { id: 'all', name: 'All of us in one photo', art: '<circle cx="9" cy="9" r="3"/><circle cx="16.500" cy="8" r="2.500"/><path d="M3 20c.4-4 2.700-6 6-6s5.600 2 6 6M16 13c3 0 4.700 2 5 5"/>' },
  { id: 'chai', name: 'The best chai', art: '<path d="M5 9h12l-1.500 11h-9zM17 11h2a2 2 0 010 5h-2.600M9 6c-1-1.500 1-2 0-3.500M13 6c-1-1.500 1-2 0-3.500"/>' },
  { id: 'toes', name: 'Bare feet somewhere nice', art: '<path d="M8 21c-3-1-3-6-2-9 .7-2 4-2 4.500 0 .6 3 .5 8-2.500 9zM16 17c-3-1-3-6-2-9 .7-2 4-2 4.500 0 .6 3 .5 8-2.500 9z"/><path d="M5.500 7.500v.1M8 6.500v.1M10.500 7.500v.1M13.500 3.500v.1M16 2.500v.1M18.500 3.500v.1"/>' },
  { id: 'sunset', name: 'A sunset', art: '<path d="M6 16a6 6 0 0112 0M2 16h20M5 20h14M12 3v4M4 8l2 2M20 8l-2 2"/>' },
  { id: 'nap', name: 'Somebody asleep', art: '<path d="M19 14.500A8 8 0 119.500 5 6.500 6.500 0 0019 14.500zM15 3h5l-5 5h5"/>' },
  { id: 'plate', name: 'The fullest plate', art: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M2 5v5M22 5v14"/>' },
  { id: 'sign', name: 'A funny sign', art: '<path d="M4 4h13l4 4-4 4H4zM11 12v9M8 8h5"/>' },
  { id: 'laugh', name: 'A proper belly laugh', art: '<circle cx="12" cy="12" r="9"/><path d="M7 13h10c-.5 3.500-2.500 5-5 5s-4.500-1.500-5-5zM8 9c.6-1 1.800-1 2.400 0M13.600 9c.6-1 1.800-1 2.400 0"/>' },
  { id: 'dance', name: 'Somebody dancing', art: '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>' },
];
// The photo that stands for each mission: the most loved, then the first.
export const found = posts => Object.fromEntries(MISSIONS.map(m => [m.id, posts.filter(p => p.mission === m.id && p.thumb).sort((a, b) => (b.hearts || []).length - (a.hearts || []).length || a.at - b.at)]));
