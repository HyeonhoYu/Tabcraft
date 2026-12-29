// Reads text in the person's own voice with Chatterbox Multilingual, on the graphics card.
import { AutoConfig, AutoTokenizer, ChatterboxModel, Tensor, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js';
import { splitSentences, trimSilence } from './voice-core.js';
import { sturdyFetch, stored } from './sturdy-fetch.js';

const MODEL = 'onnx-community/chatterbox-multilingual-ONNX';
const CONFIG = 'onnx-community/chatterbox-ONNX'; // same architecture; the multilingual repository has no config file
const RATE = 24000;

// Big files arrive in pieces that are kept on disk, so a dropped connection or a closed tab does not start over.
const STORE = 'tabcraft-clone-1', big = u => /\.onnx(_data)?(\?|$)/.test(u) && u.startsWith('http');
env.allowLocalModels = false;
env.fetch = (u, i) => sturdyFetch(u, i, big(String(u)) ? STORE : undefined);
env.useCustomCache = true;
env.customCache = {
  async match(u) { u = String(u?.url ?? u); if (!u.startsWith('http')) return; // files saved by the first version still count
    return await (await caches.open('transformers-cache')).match(u) || (big(u) ? stored(u, STORE) : undefined); },
  async put(u, r) { u = String(u?.url ?? u); if (!big(u)) await (await caches.open('transformers-cache')).put(u, r).catch(() => {}); },
};
let model, tok, loading, stopped = 0;

// The tokenizer expects Hangul split into single letters.
const jamo = s => s.replace(/[\uAC00-\uD7A3]/g, c => { const b = c.charCodeAt(0) - 0xAC00, f = b % 28;
  return String.fromCharCode(0x1100 + Math.floor(b / 588), 0x1161 + Math.floor(b % 588 / 28)) + (f ? String.fromCharCode(0x11A7 + f) : ''); });

// The model makes 25 pieces of sound a second. A limit that fits the sentence stops it from running on in silence.
const limit = (s, lang) => Math.min(1000, 80 + s.length * (lang === 'ko' || lang === 'ja' ? 14 : 4) + (s.match(/\d/g)?.length || 0) * 20);

async function load(device) {
  const seen = {}; let done = false;
  const progress_callback = p => {
    if (done || p.status !== 'progress' || !p.total) return;
    seen[p.file] = [p.loaded, p.total];
    const v = Object.values(seen), loaded = v.reduce((a, x) => a + x[0], 0);
    if (loaded > 1.55e9 && v.every(x => x[0] >= x[1])) { done = true; postMessage({ type: 'starting' }); }
    else postMessage({ type: 'download', loaded, total: Math.max(1.555e9, v.reduce((a, x) => a + x[1], 0)) });
  };
  const config = await AutoConfig.from_pretrained(CONFIG);
  tok = await AutoTokenizer.from_pretrained(MODEL);
  model = await ChatterboxModel.from_pretrained(MODEL, { config, device, progress_callback,
    dtype: { embed_tokens: 'fp32', speech_encoder: 'fp32', language_model: 'q4', conditional_decoder: 'fp32' } });
  postMessage({ type: 'starting' });
}

onmessage = async ({ data: m }) => {
  if (m.type === 'stop') { stopped = m.job; return; }
  try {
    await (loading ||= load(m.device || 'webgpu').catch(e => { loading = null; throw e; }));
    const speaker = await model.encode_speech(new Tensor('float32', m.ref, [1, m.ref.length]));
    const chunks = splitSentences(m.text, m.lang);
    if (!chunks.length) throw new Error('empty');
    for (let i = 0; i < chunks.length; i++) {
      if (stopped === m.job) return postMessage({ type: 'aborted', job: m.job });
      postMessage({ type: 'progress', job: m.job, done: i, total: chunks.length });
      const text = `[${m.lang}]` + (m.lang === 'ko' ? jamo(chunks[i]) : chunks[i]);
      const out = await model.generate({ ...tok(text), ...speaker, exaggeration: m.feel, max_new_tokens: limit(chunks[i], m.lang), repetition_penalty: 1.2 });
      const pcm = trimSilence(new Float32Array(out.data), RATE);
      postMessage({ type: 'chunk', job: m.job, pcm, rate: RATE }, [pcm.buffer]);
      await new Promise(r => setTimeout(r));
    }
    postMessage({ type: 'done', job: m.job });
  } catch (e) { postMessage({ type: 'error', job: m.job, message: String(e?.message || e) }); }
};
