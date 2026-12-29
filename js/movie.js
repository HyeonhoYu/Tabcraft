import { $, S, keep, esc, opt, field, start, toast, toolPage, addItem, onLeave, job } from './app.js';
import { t, lang, langName } from './i18n.js';
import { speak } from './engines.js';
import { voiceOpts, readerOptions, loadMine } from './voice.js';
import { VOICE_LANGS } from './voice-core.js';
import * as store from './store.js';

const SIZE = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [1080, 1080] };
const GROUND = ['#ff6b4a', '#57c4e5', '#ffc93c', '#b99cff'];
const FADE = 0.5, pics = new Map(), spoken = new Map();
let playing = null;

const bitmap = async id => { if (!id) return null; if (!pics.has(id)) { const it = await store.get('items', id); if (!it) return null; pics.set(id, await createImageBitmap(it.blob)); } return pics.get(id); };
function wrapText(g, text, max) {
  let words; try { words = [...new Intl.Segmenter(lang(), { granularity: 'word' }).segment(text)].map(x => x.segment); } catch { words = text.split(/(\s+)/); }
  const lines = ['']; for (const w of words) { const l = lines[lines.length - 1]; if (l && !/^[\s.,!?;:。、，！？]+$/.test(w) && g.measureText(l + w).width > max) lines.push(w.trimStart()); else lines[lines.length - 1] = l + w; }
  return lines.map(l => l.trim()).filter(Boolean);
}
function paintScene(g, W, H, sc, i, p, caps) { // p goes from 0 to 1 through the scene
  const im = sc.im; g.fillStyle = im ? '#17151f' : GROUND[i % 4]; g.fillRect(0, 0, W, H);
  if (im) {
    const z = { in: 1 + 0.14 * p, out: 1.14 - 0.14 * p, left: 1.12, right: 1.12, still: 1 }[sc.move], k = Math.max(W / im.width, H / im.height) * z, w = im.width * k, h = im.height * k;
    const slack = w - W, x = sc.move === 'left' ? -slack * (1 - p) : sc.move === 'right' ? -slack * p : -slack / 2;
    g.drawImage(im, x, (H - h) / 2, w, h);
  }
  const text = sc.text.trim(); if (!text || (im && !caps)) return;
  const fs = Math.round(Math.min(W, H) * (im ? 0.052 : 0.085)); g.font = `600 ${fs}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = wrapText(g, text, W * 0.82), lh = fs * 1.35;
  if (im) { const bh = lines.length * lh + fs * 0.7, bw = Math.max(...lines.map(l => g.measureText(l).width)) + fs * 1.4, y = H - H * 0.06 - bh; g.fillStyle = 'rgb(23 21 31 / .82)'; g.beginPath(); g.roundRect((W - bw) / 2, y, bw, bh, fs * 0.35); g.fill(); g.fillStyle = '#fff'; lines.forEach((l, n) => g.fillText(l, W / 2, y + fs * 0.35 + lh * (n + 0.5))); }
  else { g.fillStyle = '#17151f'; lines.forEach((l, n) => g.fillText(l, W / 2, H / 2 + lh * (n - (lines.length - 1) / 2))); }
}
export const pickMime = () => ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || '';

async function build(o, { signal, onPhase }) {
  const out = [], quiet = new OfflineAudioContext(1, 1, 48000);
  for (let i = 0; i < o.scenes.length; i++) {
    const s = o.scenes[i], sc = { ...s, im: await bitmap(s.pic) };
    if (o.voice !== 'off' && s.text.trim()) {
      const k = [s.text, o.voice, o.lang].join('|');
      if (!spoken.has(k)) { job.note = `${t('narrator')} ${i + 1} / ${o.scenes.length}`; spoken.set(k, await speak(voiceOpts(s.text, { voice: o.voice, lang: o.lang, speed: 1 }), { signal, onPhase })); }
      const { pcm, rate } = spoken.get(k); sc.sound = quiet.createBuffer(1, pcm.length, rate); sc.sound.copyToChannel(pcm, 0);
    }
    sc.len = sc.sound ? sc.sound.duration + 1.3 : Math.max(3.5, s.text.length * 0.07 + 1.5); out.push(sc);
  }
  const song = o.song && await store.get('items', o.song);
  return { scenes: out, music: song ? await quiet.decodeAudioData(await song.blob.arrayBuffer()) : null, vol: o.vol, caps: o.caps };
}
// Plays the movie on a canvas in real time. With `record`, the picture and sound also go to a file.
function run(m, canvas, { record, signal, onPhase }) {
  return new Promise((ok, no) => {
    const g = canvas.getContext('2d'), { width: W, height: H } = canvas, ac = new AudioContext(), dest = record ? ac.createMediaStreamDestination() : ac.destination;
    const starts = []; let total = 0; for (const s of m.scenes) { starts.push(total); total += s.len; }
    const t0 = ac.currentTime + 0.25;
    m.scenes.forEach((s, i) => { if (!s.sound) return; const n = ac.createBufferSource(); n.buffer = s.sound; n.connect(dest); n.start(t0 + starts[i] + 0.6); });
    if (m.music) { const n = ac.createBufferSource(), v = ac.createGain(); n.buffer = m.music; n.loop = true; n.connect(v).connect(dest); v.gain.setValueAtTime(m.vol, t0); v.gain.setValueAtTime(m.vol, t0 + Math.max(0, total - 1.5)); v.gain.linearRampToValueAtTime(0, t0 + total); n.start(t0); n.stop(t0 + total); }
    let rec, bits = [], ended = false, raf;
    if (record) { const st = canvas.captureStream(30); dest.stream.getAudioTracks().forEach(x => st.addTrack(x)); rec = new MediaRecorder(st, { mimeType: pickMime(), videoBitsPerSecond: 8e6, audioBitsPerSecond: 160000 }); rec.ondataavailable = e => e.data.size && bits.push(e.data); rec.onerror = e => done(e.error || new Error('recorder')); }
    const done = err => { if (ended) return; ended = true; cancelAnimationFrame(raf); signal?.removeEventListener('abort', stop); const fin = () => { ac.close(); err ? no(err) : ok(record && new Blob(bits, { type: rec.mimeType.split(';')[0] })); }; if (rec?.state === 'recording') { rec.onstop = fin; rec.stop(); } else fin(); };
    const stop = () => done(new DOMException('stopped', 'AbortError')); if (signal?.aborted) return stop(); signal?.addEventListener('abort', stop);
    const frame = () => {
      const now = Math.max(0, ac.currentTime - t0); if (now >= total) return done();
      let i = starts.findLastIndex(x => now >= x); const s = m.scenes[i], at = now - starts[i];
      g.globalAlpha = 1; if (i && at < FADE) { const b = m.scenes[i - 1]; paintScene(g, W, H, b, i - 1, 1, m.caps); g.globalAlpha = at / FADE; }
      if (g.globalAlpha < 1) { fade.width = W; fade.height = H; paintScene(fade.getContext('2d'), W, H, s, i, at / s.len, m.caps); g.drawImage(fade, 0, 0); g.globalAlpha = 1; } else paintScene(g, W, H, s, i, at / s.len, m.caps);
      onPhase?.('working', now, total); raf = requestAnimationFrame(frame);
    };
    const fade = document.createElement('canvas');
    ac.resume().then(() => { paintScene(g, W, H, m.scenes[0], 0, 0, m.caps); rec?.start(1000); frame(); }).catch(done);
  });
}

export async function movieView() {
  const o = S.movie = Object.assign({ scenes: ['s1', 's2', 's3'].map((k, i) => ({ text: t(k), pic: '', move: ['in', 'left', 'out'][i] })), shape: '16:9', voice: 'b0', lang: VOICE_LANGS.includes(lang()) ? lang() : 'en', song: '', vol: 0.25, caps: true }, S.movie);
  $('#main').innerHTML = toolPage('movie', 'mDesc', `<div><div class="lab"><span>${t('scenes')}</span></div><div class="items" id="scenes"></div><button type="button" class="btn" style="margin-top:12px" id="addS">${t('addScene')}</button></div>
  <div class="row">${field('mShape', t('shape'), [['16:9', t('wide') + ' 16:9'], ['9:16', t('tall') + ' 9:16'], ['1:1', t('square') + ' 1:1']], o.shape)}<label class="fld"><span>${t('narrator')}</span><select id="mWho"></select></label>${field('mLang', t('readIn'), VOICE_LANGS.map(l => [l, langName(l)]), o.lang)}</div>
  <div class="row"><label class="fld"><span>${t('music')}</span><select id="mSong"></select></label><label class="fld"><span>${t('vol')}</span><input type="range" id="mVol" min="0" max="0.8" step="0.05" value="${o.vol}"></label></div>
  <div class="chips"><button type="button" id="upSong">${t('music')}: ${t('upload')}</button><input type="file" id="fSong" accept="audio/*" hidden><input type="file" id="fPic" accept="image/*" hidden></div>
  <label class="check"><input type="checkbox" id="mCaps"${o.caps ? ' checked' : ''}>${t('caps')}</label>
  <div class="row"><button type="button" class="btn" style="min-height:56px" id="prev">${t('preview')}</button><button type="button" class="btn go" id="go">${t('makeMovie')}</button></div>`);
  $('#live').innerHTML = `<div class="stage"><canvas id="cv"></canvas></div>`;
  onLeave(() => { playing?.abort(); });
  const [items] = await Promise.all([store.list('items').catch(() => []), loadMine()]);
  if (!$('#scenes')) return;
  let photos = items.filter(i => i.blob.type.startsWith('image')), songs = items.filter(i => i.tool === 'song');
  const who = () => { $('#mWho').innerHTML = opt([['off', t('noNarr')]], o.voice) + readerOptions(o.voice); };
  const songList = () => { if (!songs.some(s => s.id === o.song)) o.song = ''; $('#mSong').innerHTML = opt([['', t('none')], ...songs.map(s => [s.id, s.title.slice(0, 48)])], o.song); };
  const still = async () => { const c = $('#cv'); if (!c || playing) return; [c.width, c.height] = SIZE[o.shape]; const s = o.scenes[0]; if (s) paintScene(c.getContext('2d'), c.width, c.height, { ...s, im: await bitmap(s.pic) }, 0, 0, o.caps); };
  let target = 0, openPick = -1;
  const rows = () => {
    $('#scenes').innerHTML = o.scenes.map((s, i) => { const p = photos.find(x => x.id === s.pic); if (s.pic && !p) s.pic = '';
      return `<div class="scene" data-i="${i}"><div class="side"><div class="th" style="${p ? `background-image:url(${store.urlOf(p)})` : `background:${GROUND[i % 4]}`}"></div></div><div class="side"><label class="sr" for="tx${i}">${t('narr')} ${i + 1}</label><textarea id="tx${i}" maxlength="600" placeholder="${esc(t('narr'))}">${esc(s.text)}</textarea>
      <div class="r"><button type="button" class="btn small" data-a="lib">${t('fromLib')}</button><button type="button" class="btn small" data-a="up">${t('upload')}</button>${p ? `<button type="button" class="btn small quiet" data-a="no">${t('noPic')}</button>` : ''}</div>
      <div class="r"><select aria-label="${t('move')}">${opt(['in', 'out', 'left', 'right', 'still'].map(m => [m, t('m_' + m)]), s.move)}</select><button type="button" class="btn sq" data-a="u" aria-label="${t('up')}"${i ? '' : ' disabled'}>↑</button><button type="button" class="btn sq" data-a="d" aria-label="${t('down')}"${i < o.scenes.length - 1 ? '' : ' disabled'}>↓</button><button type="button" class="btn small quiet" data-a="x"${o.scenes.length > 1 ? '' : ' disabled'}>${t('del')}</button></div></div>
      ${openPick === i ? `<div class="pick">${photos.map(x => `<button type="button" data-p="${x.id}" aria-label="${esc(x.title)}" style="background-image:url(${store.urlOf(x)})"></button>`).join('') || `<p style="grid-column:1/-1">${t('emptyP')} <a href="#picture">${t('makePic')}</a></p>`}</div>` : ''}</div>`; }).join('');
    keep(); still();
  };
  who(); songList(); rows();
  $('#scenes').oninput = e => { const i = +e.target.closest('.scene').dataset.i; if (e.target.matches('textarea')) o.scenes[i].text = e.target.value; else o.scenes[i].move = e.target.value; keep(); if (!i) still(); };
  $('#scenes').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.closest('.scene').dataset.i, a = b.dataset.a, L = o.scenes;
    if (b.dataset.p) { L[i].pic = b.dataset.p; openPick = -1; } else if (a === 'lib') openPick = openPick === i ? -1 : i; else if (a === 'up') { target = i; $('#fPic').click(); return; } else if (a === 'no') L[i].pic = ''; else if (a === 'x') L.splice(i, 1); else if (a === 'u') [L[i - 1], L[i]] = [L[i], L[i - 1]]; else if (a === 'd') [L[i + 1], L[i]] = [L[i], L[i + 1]]; rows(); };
  $('#addS').onclick = () => { o.scenes.push({ text: '', pic: '', move: 'in' }); rows(); $('#tx' + (o.scenes.length - 1)).focus(); };
  const add = async (f, tool) => { const it = await addItem(tool, f, f.name, null); return it; };
  $('#fPic').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { await createImageBitmap(f); const it = await add(f, 'picture'); photos.unshift(it); o.scenes[target].pic = it.id; rows(); } catch { toast(t('fail')); } };
  $('#upSong').onclick = () => $('#fSong').click();
  $('#fSong').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const it = await add(f, 'song'); songs.unshift(it); o.song = it.id; songList(); keep(); };
  $('#mShape').onchange = e => { o.shape = e.target.value; keep(); still(); };
  for (const [id, k] of [['mWho', 'voice'], ['mLang', 'lang'], ['mSong', 'song']]) $('#' + id).onchange = e => { o[k] = e.target.value; keep(); };
  $('#mVol').oninput = e => { o.vol = +e.target.value; keep(); };
  $('#mCaps').onchange = e => { o.caps = e.target.checked; keep(); still(); };
  const make = record => {
    if (playing) { playing.abort(); return; }
    if (job && !job.over) return toast(t('busy'));
    const set = structuredClone(o), cv = $('#cv'), c = playing = new AbortController();
    [cv.width, cv.height] = SIZE[set.shape]; $('#prev').textContent = t('stop');
    start('movie', async a => {
      a.signal.addEventListener('abort', () => c.abort());
      try { const m = await build(set, { signal: c.signal, onPhase: a.onPhase }); if (job) job.note = record ? t('keepFront') : '';
        const blob = await run(m, cv, { record, signal: c.signal, onPhase: a.onPhase });
        if (record) await addItem('movie', blob, set.scenes.map(s => s.text).join(' ') || 'Movie', null);
      } finally { playing = null; const b = $('#prev'); if (b) b.textContent = t('preview'); }
    }).then(still);
  };
  $('#prev').onclick = () => make(false); $('#go').onclick = () => make(true);
}
