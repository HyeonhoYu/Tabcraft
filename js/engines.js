// Starts and stops the AI models. Only one of the heavy ones stays in memory at a time.
import { sturdyFetch } from './sturdy-fetch.js';
const live = {}; // name -> function that frees it
async function only(name) { for (const k of Object.keys(live)) if (k !== name) { const f = live[k]; delete live[k]; try { await f(); } catch (e) { console.warn(e); } } }
const aborted = () => new DOMException('stopped', 'AbortError');

// ---- speech -------------------------------------------------------------
let vw, cw, jobs = 0;
export const CLONE_LANGS = ['en', 'ko', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'pl', 'sv', 'da', 'fi', 'tr'];
// opts: { text, lang, voice, speed } for the reading voices, or { text, lang, ref, feel } for a cloned one.
export async function speak(opts, { onPhase = () => {}, onChunk = () => {}, signal } = {}) {
  const own = !!opts.ref;
  if (own) await only('clone'); 
  let w = own ? cw : vw;
  if (!w) {
    w = new Worker(new URL(own ? './clone-worker.js' : './voice-worker.js', import.meta.url), { type: 'module' });
    if (own) { cw = w; live.clone = () => { cw?.terminate(); cw = null; }; } else vw = w;
  }
  const job = ++jobs, parts = []; let rate = 44100;
  return new Promise((ok, no) => {
    const end = f => { w.removeEventListener('message', on); w.removeEventListener('error', bad); signal?.removeEventListener('abort', stop); f(); };
    // Stopping ends the worker, because a long sentence cannot be interrupted from inside.
    const stop = () => { w.terminate(); if (own) { cw = null; delete live.clone; } else vw = null; end(() => no(aborted())); };
    const bad = e => { w.terminate(); if (own) { cw = null; delete live.clone; } else vw = null; end(() => no(new Error(e.message || 'download failed: worker'))); };
    const on = ({ data: m }) => {
      if (m.type === 'download') onPhase('getting', m.loaded, m.total);
      else if (m.type === 'starting') onPhase('starting');
      else if (m.job !== job) return;
      else if (m.type === 'progress') onPhase('working', m.done, m.total);
      else if (m.type === 'chunk') { rate = m.rate; parts.push(m.pcm); onChunk(m.pcm, m.rate); }
      else if (m.type === 'aborted') end(() => no(aborted()));
      else if (m.type === 'error') end(() => no(new Error(m.message)));
      else if (m.type === 'done') end(() => ok({ pcm: join(parts, Math.round(rate * 0.25)), rate }));
    };
    if (signal?.aborted) return no(aborted());
    w.addEventListener('message', on); w.addEventListener('error', bad); signal?.addEventListener('abort', stop);
    onPhase('starting');
    w.postMessage({ ...opts, job, hosts: globalThis.TABCRAFT_VOICE_HOSTS });
  });
}
function join(parts, gap) {
  const out = new Float32Array(parts.reduce((a, p) => a + p.length, 0) + gap * Math.max(0, parts.length - 1)); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length + gap; }
  return out;
}

// ---- songs ----------------------------------------------------------------
const SONG_CACHE = 'tabcraft-song-1';
const cacheStore = {
  key: k => new Request(location.origin + '/tabcraft-song/' + encodeURIComponent(k)),
  async get(k) { return (await (await caches.open(SONG_CACHE)).match(this.key(k)))?.arrayBuffer(); },
  async set(k, d) { await (await caches.open(SONG_CACHE)).put(this.key(k), new Response(d)); },
  async delete(k) { await (await caches.open(SONG_CACHE)).delete(this.key(k)); },
  async clear() { await caches.delete(SONG_CACHE); },
  async keys() { return []; },
};
let song, songBytes = 0, songTell = () => {};
export async function makeSong(o, { onPhase, signal }) {
  await only('song');
  songBytes = 0; songTell = n => onPhase('getting', n, 6.3e9);
  onPhase('starting');
  const { AceStepWebGpu, requestAceDevice, huggingFaceSource, CachedModelSource } = await import('../vendor/ace.js');
  if (!song) {
    const counted = async (u, i) => { const r = await sturdyFetch(u, i); if (!r.ok || !r.body) return r;
      return new Response(r.body.pipeThrough(new TransformStream({ transform(c, x) { songBytes += c.length; songTell(songBytes); x.enqueue(c); } })), r); };
    const src = subdirectory => new CachedModelSource(huggingFaceSource({ repo: 'ACE-Step/Ace-Step1.5', revision: '19671f406d603126926c1b7e2adc169acbcade22', subdirectory, fetch: counted }), { cache: cacheStore });
    const ctx = await requestAceDevice({ powerPreference: 'high-performance', requiredLimits: l => ({ maxBufferSize: l.maxBufferSize, maxStorageBufferBindingSize: l.maxStorageBufferBindingSize }) });
    const free = () => { try { song?.engine.dispose(); } catch {} ctx.destroy(); song = null; delete live.song; };
    ctx.lost.then(() => { song = null; delete live.song; });
    live.song = free;
    try { song = { engine: await AceStepWebGpu.create({ device: ctx.device, sources: { qwen: src('Qwen3-Embedding-0.6B'), ace: src('acestep-v15-turbo'), vae: src('vae') } }) }; }
    catch (e) { free(); throw e; }
  }
  try {
    const r = await song.engine.generate({ prompt: o.prompt, lyrics: o.lyrics || '[Instrumental]', language: o.lang, durationSeconds: o.seconds, seed: o.seed, ...(o.bpm ? { bpm: o.bpm } : {}), signal,
      onProgress: (stage, done, total) => {
        if (stage === 'conditioning') onPhase('starting');
        else if (stage.startsWith('dit.step.')) onPhase('working', (parseInt(stage.slice(9)) - 1) * total + done, 8 * total);
        else if (stage === 'vae') onPhase('finishing');
      } });
    return r.toBlob(16);
  } catch (e) { if (signal?.aborted) throw aborted(); live.song?.(); throw e; }
}

// ---- pictures ---------------------------------------------------------------
let klein, kleinLoad = () => {};
export async function makePicture(o, { onPhase, onPreview, signal }) {
  await only('picture');
  onPhase('starting');
  const { createKleinApp } = await import('../vendor/klein.js');
  if (!klein) {
    klein = await createKleinApp({ load: false });
    live.picture = async () => { const k = klein; klein = null; delete live.picture; await k?.destroy(); };
  }
  kleinLoad = p => onPhase('getting', p.loadedBytes, p.totalBytes);
  const stop = () => { const f = live.picture; f?.(); };
  if (signal?.aborted) throw aborted();
  signal?.addEventListener('abort', stop);
  const gone = new Promise((_, no) => signal?.addEventListener('abort', () => no(aborted())));
  gone.catch(() => {});
  try {
    await Promise.race([klein.load((part, file, p) => kleinLoad(p)), gone]);
    return await Promise.race([klein.generate({ prompt: o.prompt, width: o.width, height: o.height, steps: o.steps, seed: o.seed,
      onPhase: p => onPhase(p === 'decode' ? 'finishing' : p === 'denoise' ? 'working' : 'starting', 0, o.steps),
      onStep: (s, n) => onPhase('working', s, n), onPreview }), gone]);
  } catch (e) { if (signal?.aborted) throw aborted(); live.picture?.(); throw e; }
  finally { signal?.removeEventListener('abort', stop); }
}

// ---- what this browser can do -------------------------------------------------
export async function inspect() {
  const phone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  let gpu = false, f16 = false;
  try { const a = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }); gpu = !!a && !a.info?.isFallbackAdapter; f16 = gpu && a.features.has('shader-f16'); } catch {}
  const s = yes => yes ? (phone ? 'heavy' : 'ok') : 'no';
  return { voice: typeof WebAssembly === 'object' && !!window.Worker ? 'ok' : 'no', own: s(gpu), song: s(gpu), picture: s(gpu && f16), movie: window.MediaRecorder && HTMLCanvasElement.prototype.captureStream ? 'ok' : 'no' };
}
const OURS = ['tabcraft-voice-1', 'tabcraft-clone-1', SONG_CACHE, 'flux2-klein-weights-v1'];
export async function modelBytes() { try { return (await navigator.storage.estimate()).usageDetails?.caches ?? (await navigator.storage.estimate()).usage ?? 0; } catch { return 0; } }
export async function clearModels() {
  await only(''); vw?.terminate(); vw = null;
  for (const n of OURS) await caches.delete(n);
  // The transformers.js cache may be shared with other sites on this address, so remove only our model.
  if (await caches.has('transformers-cache')) { const c = await caches.open('transformers-cache'); for (const r of await c.keys()) if (r.url.includes('chatterbox')) await c.delete(r); }
}
