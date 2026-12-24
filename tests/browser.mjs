// A stand-in browser page (jsdom) so the real app code can be pressed and typed into from a script.
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
export async function openApp(dir, { url = 'https://app.test/', test } = {}) {
  const dom = new JSDOM(readFileSync(dir + '/index.html', 'utf8'), { url, pretendToBeVisual: true });
  const w = dom.window;
  for (const k of ['window', 'document', 'location', 'localStorage', 'Image', 'FormData', 'HTMLElement', 'Event', 'File', 'history', 'sessionStorage']) Object.defineProperty(globalThis, k, { value: k === 'window' ? w : w[k], configurable: true, writable: true });
  Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText: async t => { globalThis.copied = t; } }, onLine: true, userAgent: 'test' }, configurable: true });
  w.scrollTo = () => {};
  w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  URL.createObjectURL = b => 'blob:' + (b.size ?? 'x'); URL.revokeObjectURL = () => {};
  // photos: a fake picture the size of a phone photo, and a canvas that hands back a tiny real JPEG
  const JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
  globalThis.Image = class { naturalWidth = 4032; naturalHeight = 3024; set src(_) { setTimeout(() => this.onload?.(), 1); } };
  w.HTMLCanvasElement.prototype.getContext = () => ({ drawImage() {} });
  w.HTMLCanvasElement.prototype.toDataURL = function () { globalThis.drawn = Math.max(globalThis.drawn || 0, this.width, this.height); return JPG; };
  globalThis.HOLIDAY_TEST = test;
  await import(dir + '/js/app.js');
  const $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const text = () => $('#app').textContent.replace(/\s+/g, ' ') + ' | ' + ($('#sheet').hasAttribute('open') ? $('#sheet').textContent.replace(/\s+/g, ' ') : '');
  const until = async (f, what, ms = 8000) => { for (let t = 0; t < ms; t += 25) { const v = f(); if (v) return v; await wait(25); } throw new Error(`Never happened: ${what}\nOn screen: ${text().slice(0, 700)}`); };
  const press = async (s, label) => { const el = typeof s === 'string' ? $$(s).find(e => !label || e.textContent.includes(label)) : s; if (!el) throw new Error(`No button ${s} ${label || ''}\n${text().slice(0, 500)}`); el.click(); await wait(20); };
  const fill = (s, v) => { const el = $(s); if (!el) throw new Error('No field ' + s); if (el.type === 'checkbox') el.checked = v; else el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const submit = async form => { $(`[data-form=${form}]`).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await wait(30); };
  return { w, $, $$, wait, text, until, press, fill, submit };
}
