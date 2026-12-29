import { UI_LANGS, t, setLang, lang, all } from './i18n.js';
import * as store from './store.js';
import * as engines from './engines.js';
import { voiceView } from './voice.js';
import { songView } from './song.js';
import { pictureView } from './picture.js';
import { movieView } from './movie.js';

// ---- small helpers shared by every screen -----------------------------------
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const opt = (rows, val) => rows.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(val) ? ' selected' : ''}>${esc(l)}</option>`).join('');
export const field = (id, label, rows, val) => `<label class="fld"><span>${esc(label)}</span><select id="${id}">${opt(rows, val)}</select></label>`;
// Henry, the site's host. One pose per place; the pictures are in img/.
export const henry = pose => `<img class="henry" src="img/henry-${pose}.webp" alt="">`;
const POSE = { voice: 'announce', song: 'listen', picture: 'idea', movie: 'film', library: 'read' };
let toastTimer;
export function toast(m) { $('#toast').textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').textContent = '', 4500); }

// Settings are remembered between visits.
const saved = (() => { try { return JSON.parse(localStorage.tabcraft || '{}'); } catch { return {}; } })();
export const S = Object.assign({ ui: 'en', voice: {}, song: {}, picture: {}, movie: {} }, saved);
export const keep = () => { try { localStorage.tabcraft = JSON.stringify(S); } catch {} };

// ---- the one running job ------------------------------------------------------
export let job = null;
const mb = n => n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : Math.round(n / 1e6) + ' MB';
export async function start(tool, work) {
  if (job && !job.over) { toast(t('busy')); return; }
  const c = new AbortController(), me = job = { tool, c, phase: 'starting', a: 0, b: 0 };
  paint();
  if (innerWidth < 860) $('.out')?.scrollIntoView({ behavior: 'smooth' });
  try { await work({ signal: c.signal, onPhase: (p, a = 0, b = 0) => { Object.assign(me, { phase: p, a, b }); paint(); } }); job = null; }
  catch (e) {
    if (e?.name === 'AbortError') { job = null; toast(t('stopped')); }
    else { console.error(e); const m = String(e?.message || e);
      me.over = true; me.error = m === 'empty' ? 'needText' : /download|fetch|network|HTTP|Failed to load/i.test(m) ? 'failNet' : /gpu|adapter|shader|buffer|device|memory|alloc/i.test(m) ? 'failGpu' : 'fail'; me.detail = m; }
  }
  if (view === tool) await showItems(tool);
  paint();
}
export function paint() {
  const el = $('#job'); if (!el) return;
  if (!job || job.tool !== view) { el.innerHTML = ''; return; }
  if (job.over) { el.innerHTML = `<div class="err who" role="alert"><div class="bust">${henry('shrug')}</div><div><b>${t(job.error)}</b><small>${esc(job.detail)}</small></div></div>`; return; }
  const pct = job.b ? Math.min(100, job.a / job.b * 100) : 0, wait = !job.b || !job.a;
  if (!el.firstChild || !$('.job', el)) { el.innerHTML = `<div class="job who"><div class="bust">${henry('think')}</div><div><div class="r"><b></b><span></span></div><div class="bar"><i></i></div><div class="r"><small></small><button class="btn small">${t('stop')}</button></div></div></div>`; $('button', el).onclick = () => job?.c.abort(); }
  $('b', el).textContent = t(job.phase);
  $('span', el).textContent = !job.b ? '' : job.phase === 'getting' ? `${mb(job.a)} / ${mb(job.b)}` : `${Math.round(pct)}%`;
  $('.bar', el).classList.toggle('wait', wait); $('i', el).style.width = wait ? '' : pct + '%';
  $('small', el).textContent = job.phase === 'getting' ? t('once') : job.note || '';
}

// ---- finished work --------------------------------------------------------------
const ext = b => ({ 'audio/wav': 'wav', 'image/png': 'png', 'video/mp4': 'mp4', 'video/webm': 'webm' })[b.type.split(';')[0]] || 'bin';
export const addItem = async (tool, blob, title, set) => { const it = { id: store.newId(), tool, blob, title: title.slice(0, 160), set, made: Date.now() }; await store.put('items', it); navigator.storage?.persist?.(); return it; };
export function itemHtml(it) {
  const u = store.urlOf(it), k = it.blob.type;
  const m = k.startsWith('audio') ? `<audio controls preload="metadata" src="${u}"></audio>` : k.startsWith('video') ? `<video controls playsinline src="${u}"></video>` : `<a href="${u}" target="_blank"><img src="${u}" alt="${esc(it.title)}"></a>`;
  const name = `tabcraft-${it.tool}-${it.id}.${ext(it.blob)}`;
  return `<article class="item" data-id="${it.id}">${m}<p>${esc(it.title)}</p><div class="r"><a class="btn small" download="${name}" href="${u}">${t('download')}</a>${it.set ? `<button class="btn small" data-do="again">${t('again')}</button>` : ''}<button class="btn small quiet" data-do="del">${t('del')}</button><time>${new Date(it.made).toLocaleString(lang(), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</time></div></article>`;
}
export async function showItems(tool) {
  const box = $('#items'); if (!box) return;
  const items = (await store.list('items').catch(() => [])).filter(i => !tool || i.tool === tool).slice(0, tool ? 6 : 500);
  box.innerHTML = items.map(itemHtml).join('') || `<div class="stage">${t({ voice: 'emptyV', song: 'emptyS', picture: 'emptyP', movie: 'emptyL' }[tool] || 'emptyL')}</div>`;
  box.onclick = async e => {
    const b = e.target.closest('[data-do]'); if (!b) return;
    const id = b.closest('.item').dataset.id;
    if (b.dataset.do === 'del') { if (b.dataset.sure) { await store.remove('items', id); showItems(tool); } else { b.dataset.sure = 1; b.textContent = t('clearAsk'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t('del'); } }, 3500); } }
    else { const it = await store.get('items', id); Object.assign(S[it.tool], it.set); keep(); if (view === it.tool) draw(); else location.hash = it.tool; }
  };
}
export const toolPage = (tool, desc, form) => `<div class="band" style="--c:var(--${tool})"><div class="wrap"><div><h1>${t(tool)}</h1><p>${t(desc)}</p></div>${henry(POSE[tool])}</div></div>
<div class="wrap work" style="--c:var(--${tool})"><form class="form" id="form" onsubmit="return false">${form}</form><section class="out" aria-label="${t('result')}"><div id="job" aria-live="polite"></div><div id="live"></div><h2>${t('result')}</h2><div class="items" id="items"></div></section></div>`;

// ---- home -------------------------------------------------------------------------
const bars = [30, 62, 40, 96, 130, 74, 150, 108, 52, 88, 36, 66, 24];
const ART = {
  voice: `<path fill="#17151f" d="M40 34h320a26 26 0 0 1 26 26v112a26 26 0 0 1-26 26H172l-54 46v-46H40a26 26 0 0 1-26-26V60a26 26 0 0 1 26-26z"/>${bars.map((h, i) => `<rect x="${52 + i * 23.5}" y="${116 - h / 2}" width="12" height="${h}" rx="6" fill="${i % 4 === 1 ? '#fff' : '#ff6b4a'}"/>`).join('')}`,
  song: `<ellipse cx="206" cy="268" rx="182" ry="22" fill="#d99f10"/><circle cx="200" cy="184" r="168" fill="#17151f"/>${[146, 124, 102, 80].map(r => `<circle cx="200" cy="184" r="${r}" fill="none" stroke="#3b3748" stroke-width="3"/>`).join('')}<path d="M200 184L82 65a168 168 0 0 1 70-42z" fill="#4a4559" opacity=".55"/><circle cx="200" cy="184" r="54" fill="#ff6b4a"/><circle cx="200" cy="184" r="9" fill="#ffc93c"/><path d="M378 20v104l-84 62" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><circle cx="378" cy="20" r="20" fill="#fff"/><path d="M304 164l-34 22 13 19 34-22z" fill="#17151f"/>`,
  picture: `<path fill="#2b90b3" d="M56 30h308v236H56z"/><path fill="#17151f" d="M40 16h308v236H40z"/><path fill="#fdf1d6" d="M58 34h272v200H58z"/><circle cx="256" cy="92" r="32" fill="#ff6b4a"/><path fill="#b99cff" d="M58 178l66-78 54 60 38-38 114 92v20H58z"/><path fill="#7a5fd0" d="M124 100l54 60-30 22-32-28z"/><path fill="#17151f" d="M58 206c60-26 110-22 150-4s84 12 122-6v38H58z"/><path fill="#ffc93c" d="M176 200v-26l16-14 16 14v28z"/>`,
  movie: `<path fill="#8c6ce0" d="M58 116h304v150H58z"/><path fill="#17151f" d="M42 104h304v160H42z"/><path fill="#fff" d="M42 104h304v36H42z"/>${[0, 1, 2, 3].map(i => `<path fill="#17151f" d="M${62 + i * 78} 104h38l-22 36H${40 + i * 78 < 42 ? 42 : 40 + i * 78}z"/>`).join('')}<g transform="rotate(-15 42 104)"><path fill="#fff" d="M42 66h304v36H42z"/>${[0, 1, 2, 3].map(i => `<path fill="#17151f" d="M${50 + i * 78} 66h38l22 36H${72 + i * 78}z"/>`).join('')}</g><path fill="#b99cff" d="M168 170l62 34-62 34z"/>`,
};
const DL = { voice: '145 MB', own: '1.6 GB', song: '6.3 GB', picture: '3.2 GB', movie: '' };
function home() {
  const tools = [['voice', 'vDesc'], ['song', 'sDesc'], ['picture', 'pDesc'], ['movie', 'mDesc']];
  $('#main').innerHTML = `<div class="wrap intro"><h1>${t('h1')}</h1><p>${t('sub')}</p>${henry('welcome')}</div>
  <div class="panels">${tools.map(([k, d]) => `<section class="panel" style="--c:var(--${k})"><h2>${t(k)}</h2><p>${t(d)}</p><div class="acts"><a class="btn" href="#${k}" aria-label="${t('open')}: ${t(k)}">${t('open')}</a>${k === 'voice' ? `<button class="btn alt" id="hear">${t('hear')}</button>` : ''}</div><svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ART[k]}</svg></section>`).join('')}</div>
  <section class="wrap sec"><h2>${t('checkT')}</h2><div class="checks">${['voice', 'own', 'song', 'picture', 'movie'].map(k => `<div style="--c:var(--${k === 'own' ? 'voice' : k})"><b>${t(k)}</b><span class="dl">${t('first')}: ${DL[k] || t('none')}</span><span class="req">${t(k === 'voice' || k === 'movie' ? 'needV' : 'needG')}</span><span class="st no" data-k="${k}">…</span></div>`).join('')}</div><p class="note">${t('checkNote')}</p></section>
  <section class="wrap sec" style="padding-top:0"><div class="faqs">${henry('question')}<div><h2>${t('faqT')}</h2><div class="faq">${[1, 2, 3, 4].map(i => `<div><h3>${t('q' + i)}</h3><p>${t('a' + i)}</p></div>`).join('')}</div></div></div></section>`;
  const a = new Audio(); $('#hear').onclick = () => { if (!a.paused) { a.pause(); $('#hear').textContent = t('hear'); return; } a.src = `samples/${lang()}.mp3`; a.play().catch(() => {}); $('#hear').textContent = t('stop'); };
  a.onended = () => { const h = $('#hear'); if (h) h.textContent = t('hear'); }; leave = () => a.pause();
  engines.inspect().then(r => document.querySelectorAll('.st').forEach(e => { const s = r[e.dataset.k]; e.textContent = t(s); e.classList.toggle('no', s !== 'ok'); }));
}
function library() {
  $('#main').innerHTML = `<div class="band" style="--c:var(--library)"><div class="wrap"><div><h1>${t('library')}</h1><p>${t('libNote')}</p></div>${henry('read')}</div></div><div class="wrap sec"><div class="items lib" id="items"></div></div>`;
  showItems('');
}

// ---- routing ------------------------------------------------------------------------
const VIEWS = { home, voice: voiceView, song: songView, picture: pictureView, movie: movieView, library };
export let view = 'home';
let leave = null;
export const onLeave = f => { leave = f; };
export function draw() {
  leave?.(); leave = null;
  const h = location.hash.slice(1); view = VIEWS[h] ? h : 'home';
  document.title = view === 'home' ? 'Tabcraft' : `${t(view)} | Tabcraft`;
  $('#nav').innerHTML = ['voice', 'song', 'picture', 'movie', 'library'].map(k => `<a href="#${k}" style="--c:var(--${k})"${k === view ? ' aria-current="page"' : ''}>${t(k)}</a>`).join('');
  $('#langLabel').textContent = t('lang');
  VIEWS[view]();
  if (view !== 'home' && view !== 'library') { showItems(view); paint(); }
  foot();
}
async function foot() {
  $('#foot').innerHTML = `<div class="wrap"><div class="r"><span>${t('stored')}: <b id="used">…</b></span><button class="btn small" id="clear">${t('clear')}</button></div><p>${t('credits')}: Supertonic 3 (OpenRAIL-M), Chatterbox Multilingual (MIT), ACE-Step 1.5 (MIT), FLUX.2 [klein] 4B (Apache 2.0). <a href="LICENSES.txt">LICENSES</a></p></div>`;
  $('#clear').onclick = async e => { const b = e.currentTarget; if (job && !job.over) return toast(t('busy')); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t('clearAsk'); return; } await engines.clearModels(); toast(t('cleared')); foot(); };
  const u = $('#used'); u.textContent = mb(await engines.modelBytes());
}
const asked = new URLSearchParams(location.search).get('lang');
setLang(UI_LANGS.some(l => l[0] === asked) ? asked : S.ui);
$('#lang').innerHTML = opt(UI_LANGS, lang());
$('#lang').onchange = e => {
  const was = lang(); S.ui = e.target.value; setLang(S.ui);
  // Examples nobody has edited follow the new language.
  for (const [tool, key, ex] of [['voice', 'text', 'scriptEx'], ['song', 'lyrics', 'lyricsEx'], ['picture', 'text', 'sceneEx']]) if (all(ex).includes(S[tool][key])) S[tool][key] = t(ex);
  if (S.voice.lang === was && UI_LANGS.some(l => l[0] === S.ui) && S.ui !== 'zh' && S.voice.text === t('scriptEx')) S.voice.lang = S.ui;
  const m = S.movie; if (m.scenes) { let same = true; m.scenes.forEach(x => { const k = ['s1', 's2', 's3'].find(k => all(k).includes(x.text)); if (k) x.text = t(k); else if (x.text) same = false; }); if (same) m.lang = S.ui === 'zh' ? 'en' : S.ui; }
  keep(); draw();
};
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
addEventListener('beforeunload', e => { if (job && !job.over) e.preventDefault(); });
draw();
