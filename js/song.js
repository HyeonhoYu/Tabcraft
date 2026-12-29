import { $, S, keep, esc, field, start, toast, toolPage, addItem, draw } from './app.js';
import { t, lang, langName } from './i18n.js';
import { makeSong } from './engines.js';

const MOODS = [ // label, description given to the AI
  ['Acoustic folk', 'warm acoustic folk, gentle female vocal, fingerpicked guitar, light drums, hopeful'],
  ['City pop', 'bright 80s city pop, groovy bass, electric piano, smooth male vocal, night drive'],
  ['K-pop', 'energetic k-pop, punchy drums, catchy synth hook, female group vocals, big chorus'],
  ['Lo-fi', 'lo-fi hip hop, dusty drums, mellow electric piano, vinyl crackle, calm soft vocal'],
  ['Children', 'cheerful children’s song, ukulele, hand claps, glockenspiel, friendly clear vocal, easy to sing along'],
  ['Ballad', 'slow piano ballad, emotional female vocal, strings, wide reverb'],
  ['Rock', 'driving indie rock, crunchy guitars, live drums, raspy male vocal'],
  ['Jazz', 'late night jazz trio, brushed drums, upright bass, piano, soft smoky vocal'],
  ['Orchestra', 'cinematic orchestra, soaring strings, brass, timpani, uplifting'],
];
const BPM = { auto: 0, slow: 72, medium: 100, fast: 128, vfast: 160 };
const SING = ['en', 'ko', 'es', 'ja', 'zh', 'fr', 'de', 'it', 'pt', 'ru'];
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function songView() {
  const o = S.song = Object.assign({ mood: MOODS[0][1], lyrics: t('lyricsEx'), instr: false, seconds: 60, intro: 'normal', lang: lang(), tempo: 'auto' }, S.song);
  $('#main').innerHTML = toolPage('song', 'sDesc', `
  <div><div class="lab"><label for="sMood">${t('mood')}</label></div><textarea id="sMood" style="min-height:84px" maxlength="500" placeholder="${esc(t('moodPh'))}">${esc(o.mood)}</textarea><div class="under"><span>${t('moodNote')}</span></div></div>
  <div class="chips" id="moods">${MOODS.map((m, i) => `<button type="button" data-i="${i}" aria-pressed="${m[1] === o.mood}">${m[0]}</button>`).join('')}</div>
  <label class="check"><input type="checkbox" id="sInstr"${o.instr ? ' checked' : ''}>${t('instr')}</label>
  <div id="lyr"${o.instr ? ' hidden' : ''}><div class="lab"><label for="sLyr">${t('lyrics')}</label><button type="button" class="btn quiet small" id="ex">${t('example')}</button></div><textarea class="tallbox" id="sLyr" maxlength="4000" placeholder="${esc(t('lyricsPh'))}">${esc(o.lyrics)}</textarea><div class="under"><span>${t('lyricsNote')}</span></div></div>
  <div class="row">${field('sLen', t('length'), [30, 60, 90, 120, 180, 240].map(s => [s, clock(s)]), o.seconds)}${field('sTempo', t('tempo'), Object.keys(BPM).map(k => [k, t(k)]), o.tempo)}${field('sIntro', t('intro'), [['none', t('introN')], ['normal', t('normal')], ['long', t('long')]], o.intro)}${field('sLang', t('singIn'), SING.map(l => [l, langName(l)]), o.lang)}</div>
  <button type="button" class="btn go" id="go">${t('makeSong')}</button>`);
  $('#sMood').oninput = e => { o.mood = e.target.value; keep(); document.querySelectorAll('#moods button').forEach((b, i) => b.setAttribute('aria-pressed', MOODS[i][1] === o.mood)); };
  $('#moods').onclick = e => { const i = e.target.dataset.i; if (i == null) return; $('#sMood').value = MOODS[i][1]; $('#sMood').oninput({ target: $('#sMood') }); };
  $('#sInstr').onchange = e => { o.instr = e.target.checked; $('#lyr').hidden = o.instr; keep(); };
  $('#sLyr').oninput = e => { o.lyrics = e.target.value; keep(); };
  $('#ex').onclick = () => { o.lyrics = t('lyricsEx'); o.lang = lang(); keep(); draw(); };
  for (const [id, k, n] of [['sLen', 'seconds', 1], ['sTempo', 'tempo'], ['sIntro', 'intro'], ['sLang', 'lang']]) $('#' + id).onchange = e => { o[k] = n ? +e.target.value : e.target.value; keep(); };
  $('#go').onclick = () => {
    if (!o.mood.trim() || (!o.instr && !o.lyrics.trim())) return toast(t('needText'));
    const set = { ...o }, prompt = set.mood.trim() + (set.instr ? ', instrumental, no vocals' : '') + (set.intro === 'none' ? ', vocals start immediately' : set.intro === 'long' ? ', long instrumental intro' : '');
    const lyrics = set.instr ? '[Instrumental]' : (set.intro === 'none' ? '' : set.intro === 'long' ? '[intro - long]\n\n' : '[intro]\n\n') + set.lyrics.trim() + '\n\n[outro]';
    start('song', async a => { const blob = await makeSong({ prompt, lyrics, lang: set.lang, seconds: set.seconds, bpm: BPM[set.tempo], seed: Math.floor(Math.random() * 2 ** 31) }, a);
      await addItem('song', blob, set.instr ? set.mood : set.lyrics.replace(/\[[^\]]*\]\s*/g, '').trim(), set); });
  };
}
