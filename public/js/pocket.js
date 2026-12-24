// Tickets kept on this phone, so they open without a signal. Each one is copied here the first time the
// trip is opened with a signal, and removed again when its booking or the trip is gone, or on signing out.
const NAME = 'tickets', at = (tid, fid) => `/kept/${tid}/${fid}`;
const box = async () => { if (!globalThis.caches) throw new Error('no room'); return caches.open(NAME); };
export async function has(tid, fid) { try { return !!await (await box()).match(at(tid, fid)); } catch { return false; } }
export async function get(tid, fid) { try { const r = await (await box()).match(at(tid, fid)); return r ? await r.blob() : null; } catch { return null; } }
export async function put(tid, fid, blob) { try { await (await box()).put(at(tid, fid), new Response(blob, { headers: { 'Content-Type': blob.type } })); return true; } catch { return false; } }
// keep(tid, fid) says which ones may stay
export async function tidy(keep) {
  try { const b = await box(); for (const r of await b.keys()) { const [, , t, f] = new URL(r.url).pathname.split('/'); if (!keep(t, f)) await b.delete(r); } } catch { /* nothing kept here */ }
}
export async function empty() { try { await caches.delete(NAME); } catch { /* nothing kept here */ } }
