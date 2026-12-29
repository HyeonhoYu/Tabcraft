// Reads text in the person's own voice with Chatterbox Multilingual, on the graphics card.
import { AutoConfig, AutoTokenizer, ChatterboxModel, Tensor } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js';
import { splitText } from './voice-core.js';

const MODEL = 'onnx-community/chatterbox-multilingual-ONNX';
const CONFIG = 'onnx-community/chatterbox-ONNX'; // same architecture; the multilingual repository has no config file
const RATE = 24000;
let model, tok, loading, stopped = 0;

// The tokenizer expects Hangul split into single letters.
const jamo = s => s.replace(/[\uAC00-\uD7A3]/g, c => { const b = c.charCodeAt(0) - 0xAC00, f = b % 28;
  return String.fromCharCode(0x1100 + Math.floor(b / 588), 0x1161 + Math.floor(b % 588 / 28)) + (f ? String.fromCharCode(0x11A7 + f) : ''); });

async function load() {
  const seen = {};
  const progress_callback = p => { if (p.status !== 'progress' || !p.total) return; seen[p.file] = [p.loaded, p.total];
    const v = Object.values(seen); postMessage({ type: 'download', loaded: v.reduce((a, x) => a + x[0], 0), total: Math.max(1.55e9, v.reduce((a, x) => a + x[1], 0)) }); };
  const config = await AutoConfig.from_pretrained(CONFIG);
  tok = await AutoTokenizer.from_pretrained(MODEL);
  model = await ChatterboxModel.from_pretrained(MODEL, { config, device: 'webgpu', progress_callback,
    dtype: { embed_tokens: 'fp32', speech_encoder: 'fp32', language_model: 'q4', conditional_decoder: 'fp32' } });
  postMessage({ type: 'starting' });
}

onmessage = async ({ data: m }) => {
  if (m.type === 'stop') { stopped = m.job; return; }
  try {
    await (loading ||= load().catch(e => { loading = null; throw e; }));
    const speaker = await model.encode_speech(new Tensor('float32', m.ref, [1, m.ref.length]));
    const chunks = splitText(m.text, m.lang);
    if (!chunks.length) throw new Error('empty');
    for (let i = 0; i < chunks.length; i++) {
      if (stopped === m.job) return postMessage({ type: 'aborted', job: m.job });
      postMessage({ type: 'progress', job: m.job, done: i, total: chunks.length });
      const text = `[${m.lang}]` + (m.lang === 'ko' ? jamo(chunks[i]) : chunks[i]);
      const out = await model.generate({ ...tok(text), ...speaker, exaggeration: m.feel, max_new_tokens: 1000, repetition_penalty: 1.2 });
      const pcm = new Float32Array(out.data);
      postMessage({ type: 'chunk', job: m.job, pcm, rate: RATE }, [pcm.buffer]);
      await new Promise(r => setTimeout(r));
    }
    postMessage({ type: 'done', job: m.job });
  } catch (e) { postMessage({ type: 'error', job: m.job, message: String(e?.message || e) }); }
};
