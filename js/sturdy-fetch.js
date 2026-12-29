// A fetch for very large files. When the connection drops it reconnects and carries on from the same byte.
// With `store` (a cache name), finished pieces are kept on disk, so even closing the tab does not start over.
const PIECE = 16 * 1024 * 1024, STALL = 30000, TRIES = 8;
const wait = ms => new Promise(r => setTimeout(r, ms));
const plain = globalThis.fetch.bind(globalThis);
const keyOf = (url, i) => 'https://tabcraft.invalid/piece/' + i + '?' + encodeURIComponent(url);
const refused = r => Object.assign(new Error('download failed: HTTP ' + r.status), { final: r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429 });

async function retry(work) {
  for (let n = 1; ; n++) try { return await work(); } catch (e) {
    if (e.final || e.name === 'AbortError' || n >= TRIES) throw e;
    await wait(Math.min(15000, 800 * 2 ** n));
  }
}

async function meta(cache, url) { try { return (await (await cache?.match(keyOf(url, 'size')))?.json()) ?? null; } catch { return null; } }

// The whole file from disk, if every piece is there.
export async function stored(url, store) {
  const cache = await caches.open(store).catch(() => null), m = await meta(cache, url);
  if (!m) return;
  const n = Math.ceil(m.size / PIECE);
  for (let i = 0; i < n; i++) if (!await cache.match(keyOf(url, i))) return;
  let i = 0;
  return new Response(new ReadableStream({ async pull(c) { if (i >= n) return c.close(); c.enqueue(new Uint8Array(await (await cache.match(keyOf(url, i++))).arrayBuffer())); } }, { highWaterMark: 0 }),
    { headers: { 'content-length': m.size } });
}

export async function sturdyFetch(url, init = {}, store) {
  url = String(url?.url ?? url);
  const asked = /^bytes=(\d+)-(\d*)$/.exec(new Headers(init.headers).get('range') || ''), signal = init.signal;
  if ((init.method || 'GET') !== 'GET') return plain(url, init);
  const first = asked ? +asked[1] : 0, last = asked?.[2] ? +asked[2] : null;
  const open = at => retry(async () => {
    const headers = new Headers(init.headers); if (asked || at || store) headers.set('range', `bytes=${at}-${last ?? ''}`);
    const r = await plain(url, { ...init, headers });
    if (!r.ok) { if (r.status === 404 && at === first) return r; throw refused(r); }
    if (at > first && r.status !== 206) { r.body?.cancel(); throw Object.assign(new Error('download failed: the server cannot resume'), { final: true }); }
    return r;
  });
  const cache = store ? await caches.open(store).catch(() => null) : null;
  let known = await meta(cache, url), at = first, piece = 0, disk = 0;
  if (known) while (disk * PIECE < known.size && await cache.match(keyOf(url, disk))) disk++;
  let res = null, start = Math.min(disk * PIECE, known?.size ?? 0);
  if (!known || start < known.size) {
    res = await open(first + start);
    if (!res.ok) return res;
    if (!known) { const len = +res.headers.get('content-length') || 0; known = { size: len && !res.headers.get('content-encoding') ? len : 0 }; if (cache && known.size) await cache.put(keyOf(url, 'size'), new Response(JSON.stringify(known))).catch(() => {}); }
  }
  const size = known.size, keep = cache && size;
  let reader = null, held = [], heldN = 0, bad = 0; at = 0;
  const save = async () => { const b = new Blob(held); held = []; heldN = 0; await cache.put(keyOf(url, piece++), new Response(b)).catch(() => {}); };
  const body = new ReadableStream({
    async pull(c) {
      if (piece < disk && at < start) { const b = new Uint8Array(await (await cache.match(keyOf(url, piece++))).arrayBuffer()); at += b.length; c.enqueue(b); return; }
      for (;;) {
        if (size && at >= size) { if (keep && heldN) await save(); c.close(); return; }
        let timer;
        try {
          res ||= await open(first + at); reader ||= res.body.getReader();
          const x = await Promise.race([reader.read(), new Promise((_, no) => { timer = setTimeout(() => no(new Error('stalled')), STALL); })]);
          clearTimeout(timer);
          if (x.done) { if (!size) { c.close(); return; } throw new Error('connection closed early'); }
          bad = 0; let v = x.value; at += v.length; c.enqueue(v.slice());
          while (keep && v.length) { const take = Math.min(v.length, PIECE - heldN); held.push(v.slice(0, take)); heldN += take; v = v.subarray(take); if (heldN === PIECE) await save(); }
          return;
        } catch (e) {
          clearTimeout(timer); reader?.cancel().catch(() => {}); reader = res = null;
          if (e.final || signal?.aborted || ++bad >= TRIES || !size) { c.error(signal?.aborted ? e : new Error('download failed: ' + e.message)); return; }
          await wait(500 * 2 ** bad);
        }
      }
    },
    cancel() { reader?.cancel().catch(() => {}); },
  }, { highWaterMark: 0 });
  const h = new Headers(res?.headers); if (size) h.set('content-length', size);
  return new Response(body, { status: asked ? 206 : 200, headers: h });
}
