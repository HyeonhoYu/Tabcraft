// Everything the person makes lives in IndexedDB, in this browser only.
const DB = 'tabcraft', VER = 1;
let dbp;
const open = () => dbp ||= new Promise((ok, no) => {
  const r = indexedDB.open(DB, VER);
  r.onupgradeneeded = () => { for (const n of ['items', 'voices']) r.result.createObjectStore(n, { keyPath: 'id' }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const run = async (store, mode, fn) => {
  const db = await open();
  return new Promise((ok, no) => { const tx = db.transaction(store, mode), q = fn(tx.objectStore(store));
    tx.oncomplete = () => ok(q?.result); tx.onerror = tx.onabort = () => no(tx.error); });
};
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const put = (store, v) => run(store, 'readwrite', s => s.put(v));
export const get = (store, id) => run(store, 'readonly', s => s.get(id));
export const remove = (store, id) => run(store, 'readwrite', s => s.delete(id));
export const list = async store => (await run(store, 'readonly', s => s.getAll())).sort((a, b) => b.made - a.made);

const urls = new Map();
export function urlOf(item) { if (!urls.has(item.id)) urls.set(item.id, URL.createObjectURL(item.blob)); return urls.get(item.id); }

export function wav(pcm, rate, channels = 1) { // pcm: one Float32Array per channel
  const chans = channels === 1 && !Array.isArray(pcm) ? [pcm] : pcm, n = chans[0].length, c = chans.length;
  const v = new DataView(new ArrayBuffer(44 + n * c * 2));
  const str = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n * c * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, c, true); v.setUint32(24, rate, true); v.setUint32(28, rate * c * 2, true); v.setUint16(32, c * 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, n * c * 2, true);
  for (let i = 0, o = 44; i < n; i++) for (const ch of chans) { v.setInt16(o, Math.max(-1, Math.min(1, ch[i])) * 32767, true); o += 2; }
  return new Blob([v.buffer], { type: 'audio/wav' });
}
