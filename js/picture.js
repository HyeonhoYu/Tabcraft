import { $, S, keep, esc, field, start, toast, toolPage, addItem, job, view, draw } from './app.js';
import { t } from './i18n.js';
import { makePicture } from './engines.js';

const STYLES = {
  photo: 'photograph, natural light, realistic detail, 35mm lens', book: 'children’s picture book illustration, soft gouache, warm hand-drawn shapes',
  cartoon: 'clean 2D cartoon, bold outlines, bright flat colours', clay: 'stop-motion clay model, visible fingerprints, miniature set, soft studio light',
  water: 'loose watercolour painting, paper texture, gentle washes', oil: 'oil painting, thick visible brush strokes, rich colour',
  paper: 'layered cut paper collage, crisp paper edges, soft shadows', pencil: 'graphite pencil drawing, fine hatching, white paper',
  flat: 'flat vector poster, simple geometric shapes, limited palette', pixel: '16-bit pixel art, crisp pixels, limited palette',
  film: 'faded 1970s film photo, grain, warm colour cast', none: '' };
const SHAPES = { '1:1': [1, 1, 'square'], '16:9': [16, 9, 'wide'], '9:16': [9, 16, 'tall'], '4:3': [4, 3, 'wide'], '3:4': [3, 4, 'tall'] };
const AREA = { small: 512, normal: 768, large: 1024 };
// A plain word check. It is a courtesy stop, not a complete safety filter.
const NO = /\b(nude|naked|nsfw|porn\w*|topless|erotic\w*|sexual|sexy|hentai|genital\w*|gore|beheading|desnud\w*|porno\w*|nus?\s+(?:femme|homme)|nackt)\b|누드|나체|알몸|야한|포르노|섹스|음란|ヌード|全裸|裸体|エロ|ポルノ|裸|色情|性爱/i;

export function pictureView() {
  const o = S.picture = Object.assign({ text: t('sceneEx'), style: 'book', shape: '4:3', size: 'normal', count: 1, care: 'careful' }, S.picture);
  $('#main').innerHTML = toolPage('picture', 'pDesc', `
  <div><div class="lab"><label for="pText">${t('scene')}</label><button type="button" class="btn quiet small" id="ex">${t('example')}</button></div><textarea id="pText" maxlength="1500" placeholder="${esc(t('scenePh'))}">${esc(o.text)}</textarea></div>
  <div><div class="lab"><span>${t('style')}</span></div><div class="chips" id="styles">${Object.keys(STYLES).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === o.style}">${t('st_' + k)}</button>`).join('')}</div></div>
  <div><div class="lab"><span>${t('shape')}</span></div><div class="chips shapes" id="shapes">${Object.entries(SHAPES).map(([k, [w, h, n]]) => `<button type="button" data-k="${k}" aria-pressed="${k === o.shape}"><i style="width:${22 * w / Math.max(w, h)}px;height:${22 * h / Math.max(w, h)}px"></i>${t(n)} ${k}</button>`).join('')}</div></div>
  <div class="row">${field('pSize', t('size'), [['small', t('small')], ['normal', t('normal')], ['large', t('large')]], o.size)}${field('pCount', t('count'), [1, 2, 4].map(n => [n, n]), o.count)}${field('pCare', t('care'), [['quick', t('quick')], ['careful', t('careful')]], o.care)}</div>
  <button type="button" class="btn go" id="go">${t('makePic')}</button>`);
  $('#pText').oninput = e => { o.text = e.target.value; keep(); };
  $('#ex').onclick = () => { o.text = t('sceneEx'); keep(); draw(); };
  for (const [box, key] of [['styles', 'style'], ['shapes', 'shape']]) $('#' + box).onclick = e => { const b = e.target.closest('button'); if (!b) return; o[key] = b.dataset.k; keep(); for (const x of $('#' + box).children) x.setAttribute('aria-pressed', x === b); };
  for (const [id, k, n] of [['pSize', 'size'], ['pCount', 'count', 1], ['pCare', 'care']]) $('#' + id).onchange = e => { o[k] = n ? +e.target.value : e.target.value; keep(); };
  $('#go').onclick = () => {
    if (!o.text.trim()) return toast(t('needText'));
    if (NO.test(o.text)) return toast(t('badWord'));
    const set = { ...o }, [w, h] = SHAPES[set.shape], k = AREA[set.size] / Math.sqrt(w * h), r = n => Math.round(n * k / 16) * 16;
    const steps = set.care === 'quick' ? 2 : 4, prompt = set.text.trim() + (STYLES[set.style] ? '. ' + STYLES[set.style] : '');
    start('picture', async a => {
      const cv = document.createElement('canvas'), show = im => { cv.width = im.width; cv.height = im.height; cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.rgba), im.width, im.height), 0, 0); if (view === 'picture' && $('#live')) { let s = $('#live .stage'); if (!s) { $('#live').innerHTML = '<div class="stage"></div>'; s = $('#live .stage'); } if (cv.parentNode !== s) s.replaceChildren(cv); cv.style.width = Math.min(560, r(w)) + 'px'; } };
      try {
        for (let i = 0; i < set.count; i++) {
          if (job) job.note = set.count > 1 ? `${i + 1} / ${set.count}` : '';
          const im = await makePicture({ prompt, width: r(w), height: r(h), steps, seed: Math.floor(Math.random() * 2 ** 31) }, { ...a, onPreview: show });
          show(im); await addItem('picture', await new Promise(f => cv.toBlob(f, 'image/png')), set.text, set);
        }
      } finally { if ($('#live')) $('#live').innerHTML = ''; }
    });
  };
}
