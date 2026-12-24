// Shrinks a photo on the phone before it is saved, so it uploads fast on hotel wifi and fits the free storage.
// Redrawing it also drops the hidden details phones add, such as where it was taken.
const load = file => new Promise((ok, no) => {
  const i = new Image(), u = URL.createObjectURL(file);
  i.onload = () => { URL.revokeObjectURL(u); ok(i); };
  i.onerror = () => { URL.revokeObjectURL(u); no(new Error('That file could not be opened as a photo.')); };
  i.src = u;
});
function draw(img, max, quality) {
  const w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', quality);
}
const bytes = url => Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0));
export async function shrink(file) {
  const img = await load(file);
  let big, max = 1600, quality = 0.8;
  for (let i = 0; i < 8; i++) { big = bytes(draw(img, max, quality)); if (big.length < 450000) break; if (quality > 0.6) quality -= 0.1; else max *= 0.8; }
  let thumb, side = 560; // the small copy is what lists and the story show first, so it has to be quick on a weak signal
  do { thumb = draw(img, side, 0.6); side *= 0.8; } while (thumb.length > 60000 && side > 80);
  if (big.length > 940000) throw new Error('That photo is too big to save.');
  return { bytes: big, thumb, small: draw(img, 900, 0.6) };
}
// A bill: kept big enough to read the small print. It goes by the size of the whole picture and not by its longest
// side, so a long, narrow till slip or screenshot stays readable too.
export async function bill(file) {
  const img = await load(file), w = img.naturalWidth, h = img.naturalHeight, long = Math.max(w, h);
  let out, max = Math.min(6000, long * Math.min(1, Math.sqrt(4e6 / (w * h)))), quality = 0.86;
  for (let i = 0; i < 9; i++) { out = draw(img, max, quality); if (out.length < 1150000) break; if (quality > 0.65) quality -= 0.07; else max *= 0.88; }
  if (out.length > 3500000) throw new Error('That photo is too big to save.');
  return { type: 'image/jpeg', bytes: bytes(out), small: draw(img, Math.min(max, 1300), 0.65) };
}
// A ticket: a photo or screenshot kept sharp enough to scan, or a PDF as it is.
export async function ticket(file) {
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer()), pdf = String.fromCharCode(...head) === '%PDF-', plain = (file.name || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').trim().slice(0, 60);
  if (pdf) {
    if (file.size > 3e6) throw new Error('That PDF is over 3 MB. Take a screenshot of the ticket and add that.');
    return { name: plain || 'PDF', type: 'application/pdf', bytes: new Uint8Array(await file.arrayBuffer()) };
  }
  let img; try { img = await load(file); } catch { throw new Error('Tickets can be a photo, a screenshot or a PDF.'); }
  let out, max = 2200, quality = 0.88;
  for (let i = 0; i < 9; i++) { out = draw(img, max, quality); if (out.length < 1150000) break; if (quality > 0.7) quality -= 0.08; else max *= 0.85; }
  return { name: plain && !/^(img|image|screenshot|photo|dsc|pxl)[\s\d-]*/i.test(plain) ? plain : 'Ticket', type: 'image/jpeg', bytes: bytes(out), small: draw(img, 1100, 0.7) };
}
