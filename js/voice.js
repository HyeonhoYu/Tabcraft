import { $, S, keep, esc, opt, field, start, toast, toolPage, addItem, onLeave, draw } from './app.js';
import { t, lang, langName } from './i18n.js';
import { speak, CLONE_LANGS } from './engines.js';
import { VOICE_LANGS } from './voice-core.js';
import * as store from './store.js';

const MAX = 5000;
let mine = [], loaded = false;
export const readers = () => [...[0, 1, 2, 3, 4].map(i => ['b' + i, `${t('woman')} ${i + 1}`]), ...[5, 6, 7, 8, 9].map(i => ['b' + i, `${t('man')} ${i - 4}`])];
export const readerOptions = v => `<optgroup label="${t('reader')}">${opt(readers(), v)}</optgroup>` + (mine.length ? `<optgroup label="${t('myVoices')}">${opt(mine.map(m => ['m' + m.id, m.name]), v)}</optgroup>` : '');
export const loadMine = async () => { mine = await store.list('voices').catch(() => []); loaded = true; return mine; };
// Turns a saved choice (voice, language, speed, feel) into what the engine needs.
export function voiceOpts(text, o) {
  const own = o.voice?.[0] === 'm' && mine.find(m => 'm' + m.id === o.voice);
  return own ? { text, lang: CLONE_LANGS.includes(o.lang) ? o.lang : 'en', ref: own.ref, feel: +o.feel || 0.7 } : { text, lang: o.lang, voice: +(o.voice?.slice(1)) || 0, speed: 1.05 * (+o.speed || 1) };
}

// Plays pieces of sound one after another while the rest is still being made.
function player() { const ctx = new AudioContext(); let at = 0;
  return { add(pcm, rate) { const b = ctx.createBuffer(1, pcm.length, rate); b.copyToChannel(pcm, 0); const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); at = Math.max(at, ctx.currentTime + 0.05); s.start(at); at += b.duration + 0.25; }, stop() { ctx.close().catch(() => {}); } }; }
let play = null;

export function voiceView() {
  const o = S.voice = Object.assign({ text: t('scriptEx'), lang: VOICE_LANGS.includes(lang()) ? lang() : 'en', voice: 'b0', speed: 1, feel: 0.7, live: true }, S.voice);
  if (!loaded) loadMine().then(m => m.length && draw());
  const own = o.voice[0] === 'm' && mine.some(m => 'm' + m.id === o.voice);
  if (o.voice[0] === 'm' && loaded && !own) o.voice = 'b0';
  const langs = own ? CLONE_LANGS : VOICE_LANGS; if (!langs.includes(o.lang)) o.lang = 'en';
  $('#main').innerHTML = toolPage('voice', 'vDesc', `
  <div><div class="lab"><label for="vText">${t('script')}</label><button type="button" class="btn quiet small" id="ex">${t('example')}</button></div>
  <textarea class="tallbox" id="vText" maxlength="${MAX}" placeholder="${esc(t('scriptPh'))}">${esc(o.text)}</textarea><div class="under"><span></span><span id="n"></span></div></div>
  <div class="row">${field('vLang', t('readIn'), langs.map(l => [l, langName(l)]), o.lang)}<label class="fld"><span>${t('reader')}</span><select id="vWho">${readerOptions(o.voice)}</select></label>
  <label class="fld"><span>${own ? t('feel') : t('speed')} <b id="sv"></b></span><input type="range" id="vRange" ${own ? `min="0.25" max="1" step="0.05" value="${o.feel}"` : `min="0.7" max="1.4" step="0.05" value="${o.speed}"`}></label></div>
  ${own ? `<p class="note" style="margin:0">${t('feelNote')} ${t('ownNote')}</p>` : ''}
  <label class="check"><input type="checkbox" id="vLive"${o.live ? ' checked' : ''}>${t('live')}</label>
  <button type="button" class="btn go" id="go">${t('makeVoice')}</button>
  <div id="own"><div class="scene" style="display:flex;flex-wrap:wrap;align-items:center"><button type="button" class="btn small" id="add">${t('addVoice')}</button>${mine.map(m => `<span class="btn small" style="cursor:default">${esc(m.name)}<button type="button" class="quiet btn sq" style="width:auto;min-height:0" data-rm="${m.id}">${t('del')}</button></span>`).join('')}</div></div>`);
  const count = () => { $('#n').textContent = `${o.text.length.toLocaleString()} / ${MAX.toLocaleString()} ${t('chars')}`; }; count();
  const sv = () => { $('#sv').textContent = own ? Math.round(o.feel * 100) + '%' : o.speed + '×'; }; sv();
  $('#vText').oninput = e => { o.text = e.target.value; count(); keep(); };
  $('#ex').onclick = () => { o.text = t('scriptEx'); if (langs.includes(lang())) o.lang = lang(); else o.lang = 'en'; if (!langs.includes(lang())) o.text = 'Good morning, everyone. Today we are going to look at the sky and ask one question: why do clouds float?'; keep(); draw(); };
  $('#vLang').onchange = e => { o.lang = e.target.value; keep(); };
  $('#vWho').onchange = e => { o.voice = e.target.value; keep(); draw(); };
  $('#vRange').oninput = e => { o[own ? 'feel' : 'speed'] = +e.target.value; sv(); keep(); };
  $('#vLive').onchange = e => { o.live = e.target.checked; keep(); };
  $('#add').onclick = addVoice;
  $('#own').onclick = async e => { const id = e.target.dataset?.rm; if (!id) return; if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = t('clearAsk'); return; } await store.remove('voices', id); await loadMine(); draw(); };
  $('#go').onclick = () => {
    if (!o.text.trim()) return toast(t('needText'));
    const text = o.text, set = { ...o }; play?.stop(); play = o.live ? player() : null; const p = play;
    start('voice', async ({ signal, onPhase }) => {
      signal.addEventListener('abort', () => p?.stop());
      const { pcm, rate } = await speak(voiceOpts(text, set), { signal, onPhase, onChunk: (c, r) => p?.add(c, r) });
      await addItem('voice', store.wav(pcm, rate), text, set);
    });
  };
  onLeave(() => { rec?.stop(); });
}

let rec = null;
function addVoice() {
  let ref = null;
  $('#own').innerHTML = `<div class="box"><b>${t('addVoice')}</b><p>${t('cloneHelp')}</p><p class="note" style="margin:0">${t('readThis')}</p>
  <div class="chips"><button type="button" id="rec">${t('record')}</button><button type="button" id="pickf">${t('upload')}</button><input type="file" id="file" accept="audio/*,video/*" hidden></div>
  <audio id="ra" controls hidden></audio><label class="fld"><span>${t('vname')}</span><input type="text" id="vn" maxlength="40"></label>
  <label class="check"><input type="checkbox" id="ok">${t('consent')}</label>
  <div class="chips"><button type="button" class="btn go" style="width:auto;min-height:44px;font-size:16px" id="sv2" disabled>${t('save')}</button><button type="button" id="no">${t('cancel')}</button></div></div>`;
  const ready = () => { $('#sv2').disabled = !(ref && $('#vn').value.trim() && $('#ok').checked); };
  const take = async blob => {
    try {
      const raw = await blob.arrayBuffer(), dc = new OfflineAudioContext(1, 1, 24000), b = await dc.decodeAudioData(raw);
      if (b.duration < 3) return toast(t('short'));
      const oc = new OfflineAudioContext(1, Math.floor(Math.min(15, b.duration) * 24000), 24000), s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start();
      const pcm = (await oc.startRendering()).getChannelData(0); let top = 0; for (const x of pcm) top = Math.max(top, Math.abs(x));
      ref = top > 0.01 ? pcm.map(x => x * 0.9 / top) : pcm;
      const a = $('#ra'); a.hidden = false; a.src = URL.createObjectURL(store.wav(ref, 24000)); ready();
    } catch (e) { console.error(e); toast(t('fail')); }
  };
  $('#rec').onclick = async () => {
    if (rec) { rec.stop(); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
      const bits = [], r = rec = new MediaRecorder(st), t0 = Date.now();
      const tick = setInterval(() => { const n = Math.floor((Date.now() - t0) / 1000), b = $('#rec'); if (b) b.textContent = `${t('stopRec')} (${n}s)`; if (n >= 15) r.stop(); }, 250);
      r.ondataavailable = e => bits.push(e.data);
      r.onstop = () => { clearInterval(tick); rec = null; st.getTracks().forEach(x => x.stop()); const b = $('#rec'); if (b) { b.textContent = t('record'); b.setAttribute('aria-pressed', 'false'); take(new Blob(bits, { type: r.mimeType })); } };
      r.start(); $('#rec').setAttribute('aria-pressed', 'true'); $('#rec').textContent = t('stopRec');
    } catch { toast(t('noMic')); }
  };
  $('#pickf').onclick = () => $('#file').click(); $('#file').onchange = e => e.target.files[0] && take(e.target.files[0]);
  $('#vn').oninput = $('#ok').onchange = ready; $('#no').onclick = () => { rec?.stop(); draw(); };
  $('#sv2').onclick = async () => { const v = { id: store.newId(), name: $('#vn').value.trim(), ref, made: Date.now() }; await store.put('voices', v); await loadMine(); S.voice.voice = 'm' + v.id; keep(); draw(); };
}
