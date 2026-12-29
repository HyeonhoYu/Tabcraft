// Supertonic 3 text to speech. Runs on ONNX Runtime; the caller passes `ort` and the model files.
export const SAMPLE_RATE = 44100;

// Languages the reading voices can speak.
export const VOICE_LANGS = ['en','ko','es','ja','fr','de','it','pt','ru','ar','hi','id','vi','tr','nl','pl','sv','da','fi','cs','el','hu','ro','uk','bg','hr','sk','sl','et','lt','lv'];

export function cleanText(text, lang) {
  let t = text.normalize('NFKD')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]+/gu, '')
    .replace(/[\u2013\u2011\u2014]/g, '-').replace(/[_|/\\#\u2192\u2190\[\]]/g, ' ')
    .replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019\u00B4`]/g, "'")
    .replace(/[\u2665\u2606\u2661\u00A9]/g, '')
    .replace(/@/g, ' at ').replace(/e\.g\.,/g, 'for example, ').replace(/i\.e\.,/g, 'that is, ')
    .replace(/ ([,.!?;:'])/g, '$1').replace(/\s+/g, ' ').trim();
  if (!/[.!?;:,'")\]}\u2026\u3002\u300D\u300F\u3011\u3009\u300B\u203A\u00BB]$/.test(t)) t += '.';
  return `<${lang}>${t}</${lang}>`;
}

// Split into sentences, then pack them into chunks short enough for one pass.
export function splitText(text, lang) {
  const max = lang === 'ko' || lang === 'ja' ? 120 : 260, out = [];
  for (const para of text.split(/\n+/)) {
    if (!para.trim()) continue;
    let cur = '';
    let parts;
    try { parts = [...new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(para)].map(s => s.segment); }
    catch { parts = para.match(/[^.!?\u3002\uFF01\uFF1F]+[.!?\u3002\uFF01\uFF1F]*\s*/g) || [para]; }
    for (let p of parts) {
      while (p.length > max) {
        const head = p.slice(0, max);
        const at = Math.max(...[',', ';', ':', '\u3001', '\uFF0C', ' '].map(c => head.lastIndexOf(c)));
        const cut = at > max * 0.4 ? at + 1 : max;
        if (cur.trim()) { out.push(cur.trim()); cur = ''; }
        out.push(p.slice(0, cut).trim()); p = p.slice(cut);
      }
      if (cur && cur.length + p.length > max) { out.push(cur.trim()); cur = ''; }
      cur += p;
    }
    if (cur.trim()) out.push(cur.trim());
  }
  return out.filter(s => /[\p{L}\p{N}]/u.test(s));
}

// For a cloned voice: one sentence at a time, because that model can skip words or fall silent when it gets several at once.
const ABBR = /(?:^|[\s("'])(?:Dr|Mr|Mrs|Ms|Prof|St|Jr|Sr|vs|No|Vol|Fig|Inc|e\.g|i\.e|[A-Z])\.\s*$/;
export function splitSentences(text, lang) {
  const cjk = lang === 'ko' || lang === 'ja', short = cjk ? 5 : 12, max = cjk ? 120 : 260, out = [];
  for (const para of text.split(/\n+/)) {
    if (!para.trim()) continue;
    let parts;
    try { parts = [...new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(para)].map(s => s.segment); }
    catch { parts = para.match(/[^.!?\u3002\uFF01\uFF1F]+[.!?\u3002\uFF01\uFF1F]*\s*/g) || [para]; }
    // "Dr. Yu" is not two sentences, and a very short piece such as "Yes." reads better with its neighbor.
    const join = (list, when) => list.reduce((a, p) => { if (a.length && a.at(-1).length + p.length <= max && when(a.at(-1), p)) a[a.length - 1] += p; else a.push(p); return a; }, []);
    const whole = join(join(parts, a => ABBR.test(a)), (a, p) => a.trim().length < short || p.trim().length < short);
    for (const w of whole) out.push(...(w.length > max ? splitText(w, lang) : [w.trim()]));
  }
  return out.filter(s => /[\p{L}\p{N}]/u.test(s));
}

// Cuts the silence before and after speech, leaving a short breath on each side.
export function trimSilence(pcm, rate, keep = 0.12) {
  const step = Math.round(rate * 0.02), pad = Math.round(rate * keep); let a = -1, b = -1;
  for (let i = 0; i < pcm.length; i += step) {
    const n = Math.min(step, pcm.length - i); let e = 0;
    for (let k = i; k < i + n; k++) e += pcm[k] * pcm[k];
    if (Math.sqrt(e / n) > 0.003) { if (a < 0) a = i; b = i + n; }
  }
  return a < 0 ? pcm.slice(0, 0) : pcm.slice(Math.max(0, a - pad), Math.min(pcm.length, b + pad));
}

export class VoiceEngine {
  static async create(ort, files, opts) {
    const e = new VoiceEngine();
    e.ort = ort;
    e.cfg = JSON.parse(new TextDecoder().decode(files['tts.json']));
    const ix = files['unicode_indexer.bin'];
    e.index = new Int32Array(ix.buffer.slice(ix.byteOffset, ix.byteOffset + ix.byteLength));
    const vb = files['voice.bin'];
    const v = vb.buffer.slice(vb.byteOffset, vb.byteOffset + vb.byteLength);
    const d = new BigInt64Array(v, 0, 6);
    e.count = Number(d[0]); e.ttl = [Number(d[1]), Number(d[2])]; e.dp = [Number(d[4]), Number(d[5])];
    const f = new Float32Array(v, 48), nt = e.ttl[0] * e.ttl[1], nd = e.dp[0] * e.dp[1];
    e.voices = Array.from({ length: e.count }, (_, i) => ({
      ttl: f.slice(i * nt, (i + 1) * nt), dp: f.slice(e.count * nt + i * nd, e.count * nt + (i + 1) * nd) }));
    for (const n of ['duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder'])
      e[n] = await ort.InferenceSession.create(files[n + '.onnx'], opts);
    return e;
  }
  ids(text) {
    const out = [];
    for (const ch of text) { const id = this.index[ch.codePointAt(0)] ?? -1; if (id >= 0) out.push(BigInt(id)); }
    return out;
  }
  async say(text, { lang = 'en', voice = 0, speed = 1.05, steps = 8 } = {}) {
    const { Tensor } = this.ort, ids = this.ids(cleanText(text, lang)), n = ids.length;
    const text_ids = new Tensor('int64', BigInt64Array.from(ids), [1, n]);
    const text_mask = new Tensor('float32', new Float32Array(n).fill(1), [1, 1, n]);
    const s = this.voices[voice];
    const style_ttl = new Tensor('float32', s.ttl, [1, ...this.ttl]), style_dp = new Tensor('float32', s.dp, [1, ...this.dp]);
    const seconds = (await this.duration_predictor.run({ text_ids, style_dp, text_mask })).duration.data[0] / speed;
    const { text_emb } = await this.text_encoder.run({ text_ids, style_ttl, text_mask });
    const ccf = this.cfg.ttl.chunk_compress_factor, dim = this.cfg.ttl.latent_dim * ccf, hop = this.cfg.ae.base_chunk_size * ccf;
    const samples = Math.floor(seconds * SAMPLE_RATE), L = Math.ceil(samples / hop);
    let x = new Float32Array(dim * L);
    for (let i = 0; i < x.length; i++) x[i] = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    const latent_mask = new Tensor('float32', new Float32Array(L).fill(1), [1, 1, L]);
    const total_step = new Tensor('float32', [steps], [1]);
    let lat = new Tensor('float32', x, [1, dim, L]);
    for (let i = 0; i < steps; i++)
      lat = (await this.vector_estimator.run({ noisy_latent: lat, text_emb, style_ttl, latent_mask, text_mask,
        current_step: new Tensor('float32', [i], [1]), total_step })).denoised_latent;
    const { wav_tts } = await this.vocoder.run({ latent: lat });
    return wav_tts.data.slice(0, samples);
  }
}
