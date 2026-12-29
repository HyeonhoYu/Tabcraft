// Reads text aloud with Supertonic 3, off the main thread.
import * as ort from '../vendor/ort.wasm.min.mjs';
import { VoiceEngine, splitText, SAMPLE_RATE } from './voice-core.js';

// Model files are published on npm in 12 MB pieces, so two public CDNs carry them.
const HOSTS = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'];
const P = n => `@3sln/donki-lle-voice-multi${n}@0.1.1/c/`;
const A = P(''), B = P('-2'), C = P('-3');
const FILES = {
  'duration_predictor.onnx': [3700147, A + '000.js'],
  'text_encoder.onnx': [36416150, A + '001.js', A + '002.js', A + '003.js', A + '004.js'],
  'vector_estimator.onnx': [78400833, A + '005.js', A + '006.js', A + '007.js', B + '000.js', B + '001.js', B + '002.js', B + '003.js', B + '004.js', B + '005.js'],
  'vocoder.onnx': [25991073, B + '006.js', B + '007.js', C + '000.js'],
  'tts.json': [8253, C + '001.js'], 'unicode_indexer.bin': [262144, C + '002.js'], 'voice.bin': [517168, C + '003.js'],
};
const TOTAL = Object.values(FILES).reduce((a, f) => a + f[0], 0), CACHE = 'tabcraft-voice-1';
let hosts = HOSTS, engine, loading, stopped = 0;

async function piece(path, got) {
  let err;
  for (const h of hosts) for (let tries = 0; tries < 2; tries++) try {
    const r = await fetch(h + path);
    if (!r.ok) throw new Error('download ' + r.status);
    const parts = [], rd = r.body.getReader();
    for (let x; !(x = await rd.read()).done;) { parts.push(x.value); got(path, parts.reduce((a, p) => a + p.length, 0) * 0.75); }
    const s = await new Blob(parts).text(), b64 = s.slice(s.indexOf('"') + 1, s.lastIndexOf('"'));
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b64);
    const bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  } catch (e) { err = e; }
  throw new Error('download failed: ' + err?.message);
}

async function load() {
  const cache = await caches.open(CACHE).catch(() => null), files = {}, seen = {};
  const tell = () => postMessage({ type: 'download', loaded: Math.min(TOTAL, Object.values(seen).reduce((a, b) => a + b, 0)), total: TOTAL });
  for (const [name, [size, ...parts]] of Object.entries(FILES)) {
    const key = new URL('/tabcraft-voice/' + name, location.origin).href, hit = await cache?.match(key);
    if (hit) { const u = new Uint8Array(await hit.arrayBuffer()); if (u.length === size) { files[name] = u; seen[name] = size; tell(); continue; } }
    const bits = [];
    for (let i = 0; i < parts.length; i += 3)
      bits.push(...await Promise.all(parts.slice(i, i + 3).map(p => piece(p, (k, n) => { seen[k] = n; tell(); }))));
    const u = new Uint8Array(size); let o = 0;
    if (bits.reduce((a, b) => a + b.length, 0) !== size) throw new Error('download incomplete: ' + name);
    for (const b of bits) { u.set(b, o); o += b.length; }
    files[name] = u;
    await cache?.put(key, new Response(u)).catch(() => {});
  }
  postMessage({ type: 'starting' });
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(8, Math.max(1, (navigator.hardwareConcurrency || 2) >> 1)) : 1;
  ort.env.wasm.wasmPaths = new URL('../vendor/', import.meta.url).href;
  return VoiceEngine.create(ort, files, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
}

onmessage = async ({ data: m }) => {
  if (m.type === 'stop') { stopped = m.job; return; }
  if (m.hosts) hosts = m.hosts;
  try {
    engine = await (loading ||= load().catch(e => { loading = null; throw e; }));
    const chunks = splitText(m.text, m.lang);
    if (!chunks.length) throw new Error('empty');
    for (let i = 0; i < chunks.length; i++) {
      if (stopped === m.job) return postMessage({ type: 'aborted', job: m.job });
      postMessage({ type: 'progress', job: m.job, done: i, total: chunks.length });
      const pcm = await engine.say(chunks[i], m);
      postMessage({ type: 'chunk', job: m.job, pcm, rate: SAMPLE_RATE }, [pcm.buffer]);
      await new Promise(r => setTimeout(r));
    }
    postMessage({ type: 'done', job: m.job });
  } catch (e) { postMessage({ type: 'error', job: m.job, message: String(e?.message || e) }); }
};
