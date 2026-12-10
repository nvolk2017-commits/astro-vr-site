// Шаблон «Афиши» (v3-posters): вариант ../v3-posters/ собран из блоков конструктора.
// Каждый раздел — афиша одного плоского цвета. Обложки афиш — блоки «Сцена с кодом» (misc.scene)
// с кодом варианта (main.js): гигантская надпись во всю ширину листа, пилюли-картинки,
// 3D-герой выходит на афишу и делает оборот, затем лист откидывается вверх на шарнире.
// Остальное (миры, игры, квесты, товары, калькулятор, статьи) — обычные блоки, их правят в панели «Контент».
// Тексты и цифры — только из ../../shared/data.js. Цвета — только переменные темы (--c-*).

import {
  BRAND, FACTS, INCLUDED, CLIENTS, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS,
  ARTICLES, PARTNERS, FAQ, dateRu,
} from '../../shared/data.js';
import { newProject, newPage, newBlock } from '../engine/model.js';
import { findBlock } from '../engine/registry.js';

const I = (name) => `../shared/img/${name}`;
const V = (name) => `../shared/video/${name}`;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Блок с настройками по умолчанию из его defaults(); поля из overrides заменяют их целиком.
function make(type, overrides = {}, box = {}) {
  const def = findBlock(type);
  const base = def && typeof def.defaults === 'function' ? def.defaults() : {};
  return newBlock(type, { props: { ...base, ...overrides }, box });
}

// Лист афиши: тон (цвет листа) задаётся классом v3-t-<тон>, цвета тона — в skinCss через переменные темы.
const sec = (tone, anchor = '', extra = '') => ({
  cssClass: `v3-sec v3-t-${tone}${extra ? ' ' + extra : ''}`, anchor, padTop: 104, padBottom: 112, anim: 'none',
});

// ---------- Сцена «Обложка афиши» ----------
// Один и тот же код у всех обложек: что показать — задаёт разметка (data-атрибуты у .v3p).
//   data-tone  — цвет листа (для шапки сайта); data-next — цвет следующего листа (виден, когда лист откинут);
//   data-hero  — 3D-герой (cat, octopus, alien, bunny) или пусто; data-flip="0" — лист не откидывается;
//   data-first="1" — первая афиша: герой уже стоит на месте.
// У надписи .v3p__giant: data-fit — доля ширины листа, data-maxh — доля высоты окна (как в варианте).
const COVER_CSS = `
/* Обложка афиши. Цвета — переменные тона (--v3-*) и темы (--c-*), см. «Свой CSS сайта». */
.v3p { position: relative; background: var(--v3-next-bg, transparent); }
.v3p[data-next="lime"] { --v3-next-bg: var(--v3-lime); }
.v3p[data-next="violet"] { --v3-next-bg: var(--v3-violet); }
.v3p[data-next="yellow"] { --v3-next-bg: var(--v3-yellow); }
.v3p[data-next="teal"] { --v3-next-bg: var(--v3-teal); }
.v3p[data-next="pink"] { --v3-next-bg: var(--v3-pink); }
.v3p[data-next="cream"] { --v3-next-bg: var(--v3-paper); }
.v3p[data-next="night"] { --v3-next-bg: var(--v3-night); }
.v3p__panel {
  position: relative; box-sizing: border-box; min-height: 100vh; min-height: 100svh;
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr auto;
  padding: calc(var(--v3-navh) + 36px) var(--v3-pad) 44px;
  background: var(--v3-tb); color: var(--c-ink); overflow: clip;
}
/* плоское затемнение листа, который поднимают */
.v3p__panel::after { content: ""; position: absolute; inset: 0; background: var(--v3-night); opacity: var(--shade, 0); pointer-events: none; z-index: 5; }
.v3p__panel.is-flipping { will-change: transform; }
.v3p__panel.is-gone { visibility: hidden; pointer-events: none; }
.v3p__giant { margin: 0; position: relative; z-index: 1; font-family: var(--font-head); font-weight: 900; text-transform: uppercase; line-height: 0.86; letter-spacing: -0.02em; color: var(--v3-giant); }
.v3p__giant .line { display: block; width: max-content; white-space: nowrap; font-size: clamp(40px, 11vw, 160px); }
.v3p__cap {
  position: absolute; z-index: 2; width: clamp(150px, 17vw, 270px); aspect-ratio: 2 / 1;
  border: 4px solid var(--c-ink); border-radius: 999px; overflow: hidden; background: var(--c-ink);
  transform: translate3d(0, calc(var(--turn, 0) * var(--drift, -48px)), 0);
}
.v3p__cap img { display: block; width: 100%; height: 100%; object-fit: cover; }
.v3p__cap--a { right: var(--v3-pad); top: 62%; --drift: -72px; }
.v3p__cap--b { left: 44%; bottom: 9%; --drift: 40px; }
.v3p__mascot { display: none; position: absolute; z-index: 2; right: 9%; bottom: 0; height: 66%; width: auto; max-width: 46%; object-fit: contain; object-position: bottom; }
.v3p__mascot--on, .v3p.no3d .v3p__mascot, .v3p[data-mode="static"] .v3p__mascot { display: block; }
.v3p__mascot--sit { height: 56%; right: 4%; }
.v3p__stage { position: absolute; left: 0; bottom: 0; width: 100%; height: 100vh; height: 100svh; z-index: 2; pointer-events: none; }
.v3p:not(.is-3d) .v3p__stage { visibility: hidden; }
.v3p__foot { grid-row: 3; position: relative; z-index: 3; max-width: min(540px, 42vw); display: grid; gap: 24px; }
.v3p--plain .v3p__foot { max-width: min(600px, 52vw); }
.v3p__lead { margin: 0; font-size: clamp(18px, 1.45vw, 21px); line-height: 1.45; max-width: 31em; }
.v3p__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; }
.v3p__btn { display: inline-flex; align-items: center; justify-content: center; min-height: 56px; padding: 0 32px; border-radius: 999px; background: var(--c-ink); color: var(--v3-tb); font-weight: 600; font-size: 17px; text-decoration: none; white-space: nowrap; transition: background-color 0.18s, color 0.18s; }
.v3p__btn:hover { background: var(--v3-hot); color: var(--v3-night); }
.v3p__link { color: inherit; font-weight: 600; text-underline-offset: 6px; text-decoration-thickness: 2px; }
.v3p__facts { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 32px; }
.v3p__facts dt { font-size: 14px; color: var(--c-soft); }
.v3p__facts dd { margin: 0; font-weight: 600; font-size: 17px; line-height: 1.3; }
.v3p__facts--num { grid-template-columns: repeat(4, auto); justify-content: start; gap: 8px 40px; }
.v3p__facts--num div { display: flex; flex-direction: column-reverse; }
.v3p__facts--num dd { font-family: var(--font-head); font-weight: 900; font-size: clamp(30px, 3.4vw, 52px); line-height: 1; white-space: nowrap; }
.v3p__facts--num dt { color: var(--c-ink); font-size: 15px; margin-top: 6px; }
.v3p__small { margin: 0; font-family: var(--font-head); font-weight: 700; font-size: 17px; }
.v3p__ticks { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
.v3p__ticks li { position: relative; padding-left: 28px; line-height: 1.4; }
.v3p__ticks li::before { content: ""; position: absolute; left: 2px; top: 0.36em; width: 14px; height: 8px; border-left: 3px solid currentColor; border-bottom: 3px solid currentColor; transform: rotate(-45deg); }
.v3p__draft { justify-self: start; margin: 0; border: 2px dashed var(--c-ink); border-radius: 8px; padding: 8px 14px; font-size: 15px; line-height: 1.35; }
@media (max-width: 820px) {
  .v3p__panel { padding: calc(var(--v3-navh) + 20px) var(--v3-pad) 28px; grid-template-rows: auto auto 1fr; }
  .v3p__foot, .v3p--plain .v3p__foot { grid-row: 2; max-width: none; margin-top: 20px; gap: 16px; }
  .v3p__lead { font-size: 17px; }
  .v3p__cap { width: 132px; border-width: 3px; }
  .v3p__cap--a { right: auto; left: var(--v3-pad); top: auto; bottom: 20%; }
  .v3p__cap--b { left: var(--v3-pad); bottom: 6%; margin-left: 40px; }
  .v3p__mascot { height: 280px; right: 2%; max-width: 54%; }
  .v3p__mascot--sit { height: 220px; }
  .v3p__facts { gap: 10px 20px; }
  .v3p__facts dd { font-size: 15px; }
  .v3p__facts--num { gap: 8px 20px; }
  .v3p__facts--num dd { font-size: 26px; }
  .v3p__facts--num dt { font-size: 13px; }
  .v3p__facts:not(.v3p__facts--num) div:nth-child(n+5) { display: none; }
}
`;

// Код обложки: перенос из main.js варианта (fitAll, раскладка стопки, кадр откидывания, герой в общей сцене),
// переписанный на один лист внутри блока. Элементы ищутся только от root.
const COVER_JS = `import { onScroll, refresh, clamp, lerp, easeInOut, reduced } from '../shared/scroll.js';

const hold = root.querySelector('.v3p');
const panel = root.querySelector('.v3p__panel');
const canvas = root.querySelector('.v3p__stage');
const section = root.closest('section') || root;
const giants = [...root.querySelectorAll('.v3p__giant[data-fit]')];
const narrow = matchMedia('(max-width: 820px)');
const heroId = hold.dataset.hero || '';
const canFlip = hold.dataset.flip !== '0';
const first = hold.dataset.first === '1';
const BASE_YAW = -0.3, STRIDE = 0.8;
let mode = 'flow', vh = innerHeight, H = 0, T = 0, F = 0, lastY = scrollY;
let stage = null, handle = null, cam = null, loading = false, no3d = false, flipP = -1;

// Гигантская надпись: каждая строка во всю ширину листа (data-fit), вся надпись не выше data-maxh окна
function fitAll() {
  for (const g of giants) {
    const W = panel.clientWidth, pad = parseFloat(getComputedStyle(panel).paddingLeft);
    const fit = +g.dataset.fit || 1, maxH = (+g.dataset.maxh || 0.5) * innerHeight;
    const lines = [...g.querySelectorAll('.line')];
    const sizes = lines.map((l) => { l.style.fontSize = '100px'; l.style.marginLeft = '0'; return (100 * W * fit) / l.offsetWidth; });
    const total = sizes.reduce((a, b) => a + b, 0) * 0.86;
    const k = Math.min(1, maxH / total);
    lines.forEach((l, i) => {
      const w = W * fit * k;
      l.style.fontSize = (sizes[i] * k).toFixed(1) + 'px';
      l.style.marginLeft = (w > W - 2 * pad ? (W - w) / 2 - pad : 0).toFixed(1) + 'px';
    });
  }
}

// Раскладка: лист закрепляется на время оборота героя (T) и откидывания (F)
function layout() {
  mode = reduced ? 'static' : narrow.matches ? 'flow' : 'flip';
  hold.dataset.mode = mode;
  vh = innerHeight;
  hold.style.height = '';
  Object.assign(panel.style, { position: '', top: '', transform: '', transformOrigin: '', clipPath: '', opacity: '' });
  panel.classList.remove('is-flipping', 'is-gone');
  panel.style.removeProperty('--shade');
  panel.style.removeProperty('--turn');
  fitAll();
  const hero = heroId && !no3d && mode !== 'static';
  H = panel.offsetHeight;
  T = hero ? Math.round(vh * (mode === 'flip' ? 0.9 : 0.7)) : 0;
  F = mode === 'flip' && canFlip ? vh : 0;
  if (T + F) {
    hold.style.height = H + T + F + 'px';
    panel.style.position = 'sticky';
    panel.style.top = Math.min(0, vh - H) + 'px';
  }
  // следующий лист подъезжает под откидываемый: блок заходит на последний экран сцены
  // (лист — выше следующего блока, подложка сцены — ниже его)
  section.style.marginBottom = F ? -F + 'px' : '';
  panel.style.zIndex = F ? '3' : '';
  setCamera();
  flipP = -1;
  refresh();
  frame(lastY);
}

function frame(y) {
  lastY = y;
  const r = hold.getBoundingClientRect();
  const top = r.top + scrollY;
  const t1 = top + Math.max(0, H - vh), t0 = first ? t1 : t1 - vh * 0.6, t2 = t1 + T;
  const t3 = t2 + (F ? F * 0.3 : vh * 0.6);
  if (T) panel.style.setProperty('--turn', clamp((y - t1) / T).toFixed(3));
  if (F) {
    const p = clamp((y - t2) / F);
    if (p !== flipP) {
      flipP = p;
      const s = panel.style;
      if (p <= 0 || p >= 0.999) {
        s.transform = ''; s.clipPath = ''; s.opacity = ''; s.removeProperty('--shade');
        panel.classList.remove('is-flipping');
        panel.classList.toggle('is-gone', p > 0);
      } else {
        const angle = 90 * (1 - (1 - p) * (1 - p));
        const origin = Math.max(0, H - vh);
        s.transformOrigin = '50% ' + origin + 'px';
        s.transform = 'perspective(' + Math.round(vh * 2.4) + 'px) rotateX(' + angle.toFixed(2) + 'deg)';
        s.clipPath = origin ? 'inset(' + origin + 'px 0 0 0)' : '';
        s.setProperty('--shade', (p * 0.3).toFixed(3));
        // у самого ребра лист виден тонкой полосой: на последней пятой части пути растворяем его
        s.opacity = p > 0.8 ? (1 - (p - 0.8) / 0.2).toFixed(3) : '';
        panel.classList.add('is-flipping');
        panel.classList.remove('is-gone');
      }
    }
  }
  // шапка сайта берёт цвет афиши, которая сейчас под ней
  const navH = 64;
  if (r.top <= navH && r.bottom - F > navH && document.documentElement.dataset.v3tone !== hold.dataset.tone) {
    document.documentElement.dataset.v3tone = hold.dataset.tone;
  }
  // 3D-сцена создаётся, только когда лист рядом с экраном
  if (heroId && !stage && !loading && !no3d && mode !== 'static' && r.top < vh * 1.6 && r.bottom > -vh) init3d();
  heroFrame(y, t0, t1, t2, t3);
}

// Герой: выходит слева, делает оборот, уходит вправо (как heroFrame в варианте)
function heroFrame(y, t0, t1, t2, t3) {
  if (!stage || !cam || !handle) return;
  const on = y >= t0 && y <= t3;
  if (!on) { if (handle.visible) { handle.visible = false; stage.touch(); } return; }
  const walk0 = first ? 0 : (cam.x0 + cam.xOff) / STRIDE;
  let x = cam.x0, yaw = BASE_YAW, walk = walk0;
  if (y < t1) {
    const u = (y - t0) / (t1 - t0);
    x = lerp(-cam.xOff, cam.x0, u);
    yaw = lerp(Math.PI / 2, BASE_YAW, easeInOut(clamp((u - 0.7) / 0.3)));
    walk = (x + cam.xOff) / STRIDE;
  } else if (y <= t2) {
    const v = T ? (y - t1) / T : 0;
    yaw = BASE_YAW + Math.PI * 2 * easeInOut(v);
    walk = walk0 + v * 2;
  } else {
    const w = (y - t2) / (t3 - t2);
    x = lerp(cam.x0, cam.xOff, w);
    yaw = lerp(BASE_YAW, Math.PI / 2, easeInOut(clamp(w / 0.25)));
    walk = walk0 + 2 + (x - cam.x0) / STRIDE;
  }
  Object.assign(handle, { x, y: 0, yaw, walk, visible: true });
  stage.touch();
}

function setCamera() {
  if (!stage) return;
  const mobile = mode === 'flow';
  const f = mobile ? 0.44 : 0.6;
  const t = Math.tan((13 * Math.PI) / 180);
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  const d = 1 / (2 * t * f), Hc = 1 / f, halfW = (Hc / 2) * (w / h);
  cam = { H: Hc, x0: halfW * (mobile ? 0.4 : 0.5), xOff: halfW + 0.5 };
  Object.assign(stage.cam, { distance: d, y: Hc * 0.47, lookY: Hc * 0.46, x: 0 });
  stage.resize();
}

async function init3d() {
  loading = true;
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    stage = new HeroStage(canvas, { dprMax: 1.5, shadow: false });
    setCamera();
    handle = await stage.add(heroId, { visible: false });
    stage.setRim(getComputedStyle(panel).backgroundColor, 1.6);
    hold.classList.add('is-3d');
    frame(lastY);
  } catch (e) {
    // нет WebGL или модель не загрузилась: на афише остаётся вырезанный маскот
    stage = null; no3d = true; hold.classList.add('no3d');
    layout();
  }
}

layout();
onScroll((y) => frame(y));
let rw = innerWidth, timer = 0;
addEventListener('resize', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (innerWidth === rw && mode !== 'flip') return;
    rw = innerWidth;
    layout();
  }, 140);
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
addEventListener('load', layout);
`;

// Разметка обложки. lines — строки гигантской надписи; caps — две пилюли-картинки; foot — низ листа.
function cover({ tone, next, hero = '', first = false, flip = true, plain = false, lines, fit = 1, maxh = 0, caps = [], mascot, mascotCls = '', foot = '', h1 = false }) {
  const tag = h1 ? 'h1' : 'h2';
  const capsHtml = caps.map(([file, alt], i) => `
  <div class="v3p__cap v3p__cap--${i ? 'b' : 'a'}"><img src="${I(file)}" alt="${esc(alt)}" width="640" height="320"${first ? '' : ' loading="lazy"'}></div>`).join('');
  return `<div class="v3p${plain ? ' v3p--plain' : ''}" data-tone="${tone}" data-next="${next}" data-hero="${hero}"${first ? ' data-first="1"' : ''}${flip ? '' : ' data-flip="0"'}>
<div class="v3p__panel">
  <${tag} class="v3p__giant" data-fit="${fit}"${maxh ? ` data-maxh="${maxh}"` : ''}>${lines.map((l) => `<span class="line">${esc(l)}</span>`).join('')}</${tag}>${capsHtml}
  <img class="v3p__mascot ${mascotCls}" src="${I(mascot)}" alt="" loading="lazy">
  ${hero ? '<canvas class="v3p__stage" aria-hidden="true"></canvas>' : ''}
  <div class="v3p__foot">${foot}
  </div>
</div>
</div>`;
}

function scene(opts, anchor, note) {
  return make('misc.scene', { html: cover(opts), css: COVER_CSS, js: COVER_JS, minHeight: 0, note },
    { cssClass: `v3-cover v3-t-${opts.tone}${opts.first ? ' v3-first' : ''}`, anchor, padTop: 0, padBottom: 0, width: 'full', anim: 'none' });
}

const dl = (pairs, cls = '') => `<dl class="v3p__facts${cls}">${pairs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const dateText = (iso) => dateRu(iso).replace(/\s*г\.$/, '');

export default {
  id: 'v3-posters',
  name: 'Афиши',
  description: 'Стопка больших плоских афиш: гигантские надписи во всю ширину, пилюли-картинки, герой выходит на афишу, лист откидывается вверх.',
  thumb: '../_shots/v3.jpg',
  create() {
    const project = newProject('ASTRO VR · Афиши', {
      theme: {
        palette: 'trailer',
        colors: {},
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'flat',
        radius: 16,
        container: 1440,
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR-праздник в Москве',
        description: 'Выездной VR на дни рождения и корпоративы в Москве. Собственные игры ASTRO Games и Майнкрафт VR, оператор, монтаж за 15 минут. Калькулятор тарифов.',
      },
    });

    const blocks = [
      // Шапка: перекрашивается под афишу (цвет ставит код обложек)
      make('nav.bar', {
        logo: BRAND.name,
        logoHref: '#top',
        links: [
          { label: 'ASTRO Games', href: '#astro-games', target: '' },
          { label: 'Майнкрафт VR', href: '#minecraft', target: '' },
          { label: 'VR-игры', href: '#vr-games', target: '' },
          { label: 'Товары', href: '#products', target: '' },
          { label: 'Калькулятор', href: '#calc', target: '' },
          { label: 'Статьи', href: '#articles', target: '' },
        ],
        phone: BRAND.phone,
        phoneHref: BRAND.phoneHref,
        cta: { text: 'Рассчитать праздник', href: '#calc' },
        sticky: true,
      }, { cssClass: 'v3-nav', padTop: 0, padBottom: 0, width: 'full', anim: 'none' }),

      // 1. Афиша-обещание
      scene({
        tone: 'lime', next: 'lime', hero: 'cat', first: true, h1: true,
        lines: ['Выездной', 'VR-праздник'],
        caps: [['g02.webp', 'Игра «Ловцы комет»'], ['g07.webp', 'Игра «Звёздный тир»']],
        mascot: 'm-cat-jump.webp',
        foot: `
    <p class="v3p__lead">Привозим шлемы туда, где удобно вам, за 15 минут собираем игровую зону и ведём игры с оператором. Москва, дети от 6 лет и взрослые</p>
    <div class="v3p__actions"><a class="v3p__btn" href="#calc">Рассчитать праздник</a><a class="v3p__link" href="#trailer">Смотреть трейлер</a></div>`,
      }, 'top', 'Обложка афиши: надпись, пилюли и герой. Тексты — в HTML сцены'),
      make('features.numbers', {
        title: 'Что приезжает вместе с нами',
        items: FACTS.map(([value, text]) => ({ value, text })),
      }, sec('lime', '', 'v3-figures')),
      make('features.checklist', {
        title: '',
        columns: '2',
        items: INCLUDED.map((text) => ({ text })),
      }, { ...sec('lime', '', 'v3-ticks'), padTop: 0, padBottom: 32 }),
      make('people.logos', {
        title: 'Нам доверяют праздники',
        items: CLIENTS.map((name) => ({ name, href: '' })),
      }, { ...sec('lime', '', 'v3-clients'), padTop: 0 }),

      // 2. ASTRO Games
      scene({
        tone: 'violet', next: 'violet', hero: 'octopus',
        lines: ['Astro', 'Games'], maxh: 0.52,
        caps: [['ag-w1.webp', 'Мир «Богатырская застава»'], ['ag-w4.webp', 'Мир «ASTRO: Контакт»']],
        mascot: 'm-octopus-jump.webp',
        foot: `
    <p class="v3p__lead">Наши собственные игры для арены. Вся компания играет одновременно в одном зале, оператор ведёт раунды с планшета</p>
    ${dl(ASTRO_GAMES.facts)}`,
      }, 'astro-games', 'Обложка ASTRO Games'),
      make('features.rows', {
        items: ASTRO_GAMES.worlds.map((w) => ({
          image: I(w.img), alt: '',
          title: w.name,
          text: `${w.genre}. ${w.logline} ${w.facts.map(([k, v]) => `${k}: ${v}`).join(' · ')}`,
        })),
      }, { ...sec('violet', '', 'v3-index') }),
      make('features.rows', {
        items: ASTRO_GAMES.formats.map(([name, text], i) => ({
          image: I(['ag-arena.webp', 'ag-astro-format.webp'][i]), alt: '', title: name, text,
        })),
      }, { ...sec('violet', '', 'v3-formats'), padTop: 0 }),

      // 3. Галактические каникулы
      scene({
        tone: 'yellow', next: 'yellow', hero: 'alien',
        lines: ['Галактические', 'каникулы'],
        caps: [['ka-versus.webp', 'Команды «Звёзды» и «Кометы»'], ['g05.webp', 'Игра «Война туманностей»']],
        mascot: 'm-alien-jump.webp',
        foot: `
    <p class="v3p__lead">Восемь мини-игр в космосе для всей семьи. Две команды, «Звёзды» против «Комет», дети и взрослые играют вместе</p>
    ${dl(KANIKULY.facts.map(([v, k]) => [k, v]), ' v3p__facts--num')}`,
      }, 'kanikuly', 'Обложка «Галактических каникул»'),
      make('cards.grid', {
        title: 'Восемь игр, у каждой своё действие',
        lead: '',
        columns: '2',
        items: KANIKULY.games.map((g) => ({
          img: I(g.img),
          name: g.name,
          tags: g.no,
          text: `${g.place}. ${g.rule} ${g.skill} · ${g.twist}`,
        })),
      }, sec('yellow', '', 'v3-games')),
      make('astro.trailer', {
        title: 'Звёзды против Комет',
        lead: '',
        video: V(KANIKULY.trailer.video),
        poster: I(KANIKULY.trailer.poster),
        button: 'Смотреть трейлер',
        caption: `Трейлер «Галактических каникул», ${KANIKULY.trailer.seconds} секунд`,
      }, { ...sec('yellow', 'trailer', 'v3-trailer'), padTop: 0 }),

      // 4. Майнкрафт VR
      scene({
        tone: 'teal', next: 'teal', hero: 'bunny',
        lines: ['Майнкрафт', 'VR-квесты'],
        caps: [['mcq-hero.webp', 'Порталы в семь воксельных миров'], ['mcq-q2-key.webp', 'Квест «Знамя над Северной стеной»']],
        mascot: 'm-bunny-pose.webp',
        foot: `
    <p class="v3p__lead">${esc(MINECRAFT.lead.replace(/\.$/, ''))}</p>
    ${dl(MINECRAFT.facts)}`,
      }, 'minecraft', 'Обложка Майнкрафт VR'),
      make('features.rows', {
        items: MINECRAFT.quests.map((q) => ({
          image: I(q.img), alt: '',
          title: q.name,
          text: `${q.genre}. ${q.logline} ${[q.players, q.age, q.duration].filter(Boolean).join(' · ')}`,
        })),
      }, sec('teal', '', 'v3-index v3-quests')),
      make('features.rows', {
        items: MINECRAFT.modes.map((m) => ({
          image: I(m.img), alt: '',
          title: m.name,
          text: `${m.subtitle} · ${m.genre}. ${m.logline} ${m.round}`,
        })),
      }, { ...sec('teal', '', 'v3-modes'), padTop: 0 }),

      // 5. VR-игры
      scene({
        tone: 'pink', next: 'pink', hero: 'cat', flip: false,
        lines: ['VR-игры'], maxh: 0.3,
        mascot: 'm-cat-pose.webp',
        foot: `
    <p class="v3p__lead">${esc(VR_GAMES.lead.replace(/\.$/, ''))}</p>
    ${VR_GAMES.draft ? `<p class="v3p__draft">${esc(VR_GAMES.draftNote)}</p>` : ''}`,
      }, 'vr-games', 'Обложка VR-игр'),
      make('cards.list', {
        title: '',
        lead: '',
        note: '',
        items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
      }, { ...sec('pink', '', 'v3-vr'), padTop: 0 }),

      // 6. Товары
      scene({
        tone: 'cream', next: 'cream', plain: true,
        lines: ['Товары'], maxh: 0.34,
        mascot: 'm-octopus-pose.webp', mascotCls: 'v3p__mascot--on',
        foot: `
    <p class="v3p__lead">${esc(PRODUCTS.lead.replace(/\.$/, ''))}</p>
    <p class="v3p__draft">Цены уточняются: у каждой позиции пока стоит «${esc(PRODUCTS.priceNote)}»</p>`,
      }, 'products', 'Обложка «Товары»'),
      make('shop.products', {}, sec('cream', '', 'v3-products')),

      // 7. Афиша-касса
      scene({
        tone: 'violet', next: 'violet', plain: true,
        lines: ['Калькулятор'], maxh: 0.3,
        mascot: 'm-alien-pose.webp', mascotCls: 'v3p__mascot--on',
        foot: `
    <p class="v3p__lead">Выберите формат, число гостей и время. Покажем подходящий тариф и цену от. Точную сумму посчитает менеджер</p>
    <p class="v3p__small">В каждый тариф входит</p>
    <ul class="v3p__ticks">${INCLUDED.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`,
      }, 'calc-poster', 'Обложка калькулятора'),
      make('price.calc', {
        title: 'Сколько стоит ваш праздник',
        note: '',
      }, sec('violet', 'calc', 'v3-calc')),

      // 8. Статьи
      scene({
        tone: 'lime', next: 'lime', plain: true, flip: false,
        lines: ['Статьи'], fit: 0.56, maxh: 0.24,
        mascot: 'm-bunny-jump.webp', mascotCls: 'v3p__mascot--on v3p__mascot--sit',
        foot: '',
      }, 'articles', 'Обложка «Статьи»'),
      make('blog.feed', {
        title: '',
        lead: '',
        columns: '2',
        items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })),
      }, { ...sec('lime', '', 'v3-articles'), padTop: 0 }),
      make('cta.band', {
        title: PARTNERS.title,
        text: PARTNERS.text.replace(/\.$/, ''),
        buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'primary', target: '_blank' }],
      }, { ...sec('lime', '', 'v3-partners'), padBottom: 40 }),
      make('fun.faq', {
        title: 'Частые вопросы',
        items: FAQ.map(([question, answer]) => ({ question, answer })),
        openFirst: false,
        single: true,
      }, { ...sec('lime', '', 'v3-faq'), padTop: 0 }),

      // 9. Контакты: подвал-афиша с гигантской надписью во всю ширину
      make('footer.columns', {
        brandName: BRAND.slogan,
        brandText: BRAND.phone,
        columns: [
          { title: 'Связь', links: [
            { label: BRAND.phone, href: BRAND.phoneHref, target: '' },
            { label: 'Telegram', href: BRAND.telegram, target: '_blank' },
            { label: 'MAX', href: BRAND.max, target: '_blank' },
          ] },
          { title: 'Документы', links: BRAND.legal.map(([label, href]) => ({ label, href, target: '_blank' })) },
        ],
        copyright: BRAND.copyright,
      }, { ...sec('night', 'contacts', 'v3-foot'), padBottom: 32 }),
      make('misc.scene', {
        html: `<div class="v3-crew" aria-hidden="true">
  <img src="${I('m-octopus-front.webp')}" alt="" loading="lazy">
  <img src="${I('m-cat-front.webp')}" alt="" loading="lazy">
  <img src="${I('m-alien-front.webp')}" alt="" loading="lazy">
  <img src="${I('m-bunny-front.webp')}" alt="" loading="lazy">
</div>
<p class="v3-bleed" aria-hidden="true"><span class="line">Astro VR</span></p>`,
        css: `/* Низ подвала: четыре героя и надпись во всю ширину (подгоняется кодом, как в варианте) */
.v3-crew { display: flex; justify-content: flex-end; align-items: flex-end; height: clamp(220px, 34vw, 480px); padding: 0 var(--v3-pad); margin-bottom: -6vw; position: relative; z-index: 2; }
.v3-crew img { height: 100%; width: auto; margin-left: -3%; }
.v3-crew img:nth-child(odd) { height: 92%; }
.v3-bleed { margin: 0 0 -0.11em; position: relative; z-index: 1; font-family: var(--font-head); font-weight: 900; text-transform: uppercase; line-height: 0.86; letter-spacing: -0.02em; color: var(--v3-giant); }
.v3-bleed .line { display: block; width: max-content; white-space: nowrap; font-size: 18vw; }
@media (max-width: 820px) { .v3-crew { justify-content: center; height: 260px; margin-bottom: -2vw; } }`,
        js: `// надпись во всю ширину окна (data-fit 1.04 в варианте)
const line = root.querySelector('.v3-bleed .line');
function fit() {
  const W = root.clientWidth;
  line.style.fontSize = '100px';
  const size = (100 * W * 1.04) / line.offsetWidth;
  line.style.fontSize = size.toFixed(1) + 'px';
  line.style.marginLeft = ((W - W * 1.04) / 2).toFixed(1) + 'px';
}
fit();
addEventListener('resize', fit);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);`,
        minHeight: 0,
        note: 'Низ подвала: герои и надпись ASTRO VR',
      }, { cssClass: 'v3-sec v3-t-night v3-foot-art', padTop: 0, padBottom: 0, width: 'full', anim: 'none' }),
    ];

    const page = newPage('Главная', '');
    page.seo = { title: project.site.title, description: project.site.description };
    page.blocks = blocks;
    project.pages = [page];
    return project;
  },
};

// Стиль варианта «Афиши». Цвета листов выводятся из переменных темы:
// лайм = accent-2, жёлтый = accent, ночь = bg, бумага = ink, фиолет/бирюза/розовый — смеси цветов темы.
// Внутри листа переопределяются --c-ink/--c-soft/--c-line/--c-accent, поэтому блоки сами берут цвета листа.
const SKIN_CSS = `
:root {
  --v3-navh: 64px;
  --v3-pad: clamp(20px, 4vw, 56px);
  --v3-night: var(--c-bg);
  --v3-paper: var(--c-ink);
  --v3-lime: var(--c-accent-2);
  --v3-on-lime: var(--c-on-accent-2);
  --v3-yellow: var(--c-accent);
  --v3-on-yellow: var(--c-on-accent);
  --v3-violet: color-mix(in oklch, var(--c-on-accent) 82%, var(--c-ink));
  --v3-teal: color-mix(in oklch, var(--c-accent-2) 55%, var(--c-on-accent));
  --v3-pink: color-mix(in oklab, color-mix(in oklch, var(--c-accent) 35%, var(--c-on-accent)) 50%, var(--c-ink));
}
html { overflow-x: clip; }
body { background: var(--v3-night); }

/* ---------- Тона листов ---------- */
.v3-t-lime   { --v3-tb: var(--v3-lime);   --c-ink: var(--v3-on-lime);   --v3-giant: var(--v3-on-yellow); --v3-hot: var(--v3-yellow); }
.v3-t-violet { --v3-tb: var(--v3-violet); --c-ink: var(--v3-paper);     --v3-giant: var(--v3-lime);      --v3-hot: var(--v3-yellow); }
.v3-t-yellow { --v3-tb: var(--v3-yellow); --c-ink: var(--v3-on-yellow);     --v3-giant: var(--v3-on-yellow); --v3-hot: var(--v3-pink); }
.v3-t-teal   { --v3-tb: var(--v3-teal);   --c-ink: var(--v3-on-lime);   --v3-giant: var(--v3-on-lime);     --v3-hot: var(--v3-yellow); }
.v3-t-pink   { --v3-tb: var(--v3-pink);   --c-ink: var(--v3-on-lime);     --v3-giant: var(--v3-on-yellow); --v3-hot: var(--v3-yellow); }
.v3-t-cream  { --v3-tb: var(--v3-paper);  --c-ink: var(--v3-night);     --v3-giant: var(--v3-on-yellow); --v3-hot: var(--v3-pink); }
.v3-t-night  { --v3-tb: var(--v3-night);  --c-ink: var(--v3-paper);     --v3-giant: var(--v3-lime);      --v3-hot: var(--v3-lime); }
.v3-sec, .v3-cover {
  --c-soft: color-mix(in oklch, var(--c-ink) 78%, var(--v3-tb));
  --c-line: var(--c-ink);
  --c-accent: var(--c-ink);
  --c-on-accent: var(--v3-tb);
  --c-surface: var(--v3-tb);
  color: var(--c-ink);
}
.v3-sec { background: var(--v3-tb); }
.v3-cover { background: transparent; }
.v3-cover > .blk__inner, .v3-foot-art > .blk__inner { padding-left: 0; padding-right: 0; }
.v3-first { margin-top: calc(-1 * var(--v3-navh)); }
.v3-sec ::selection { background: var(--c-ink); color: var(--v3-tb); }

/* ---------- Шапка: полоса цвета текущей афиши ---------- */
.v3-nav { position: sticky; top: 0; z-index: 60; --v3-tb: var(--v3-lime); --c-ink: var(--v3-on-lime); }
html[data-v3tone="violet"] .v3-nav { --v3-tb: var(--v3-violet); --c-ink: var(--v3-paper); }
html[data-v3tone="yellow"] .v3-nav { --v3-tb: var(--v3-yellow); --c-ink: var(--v3-on-yellow); }
html[data-v3tone="teal"] .v3-nav { --v3-tb: var(--v3-teal); --c-ink: var(--v3-on-lime); }
html[data-v3tone="pink"] .v3-nav { --v3-tb: var(--v3-pink); --c-ink: var(--v3-on-lime); }
html[data-v3tone="cream"] .v3-nav { --v3-tb: var(--v3-paper); --c-ink: var(--v3-night); }
html[data-v3tone="night"] .v3-nav { --v3-tb: var(--v3-night); --c-ink: var(--v3-paper); }
html section.blk.v3-nav { --blk-bg: var(--v3-tb); }
html section.blk.v3-nav, html .blk.v3-nav .b-nav-bar__bar { background: var(--v3-tb); color: var(--c-ink); transition: background-color 0.32s, color 0.32s; }
.blk.v3-nav .b-nav-bar__toggle { background: transparent; color: var(--c-ink); border: 2px solid var(--c-ink); border-radius: 999px; }
.v3-nav { border-bottom: 2px solid var(--c-ink); --c-line: var(--c-ink); --c-soft: var(--c-ink); }
.v3-nav a { color: var(--c-ink); }
.v3-nav .btn { border-radius: 999px; background: var(--c-ink); color: var(--v3-tb); border: 0; box-shadow: none; }
.v3-nav [class*="__logo"] { font-family: var(--font-head); font-weight: 900; text-transform: uppercase; }

/* ---------- Заголовки листов ---------- */
.v3-sec .t-h2 { font-family: var(--font-head); font-weight: 800; font-size: clamp(26px, 3.3vw, 50px); line-height: 1.06; letter-spacing: -0.015em; max-width: 18em; text-transform: none; color: var(--c-ink); }
.v3-sec .t-h3, .v3-sec .t-h4 { font-family: var(--font-head); font-weight: 800; }

/* ---------- Кнопки: пилюли цвета текста листа ---------- */
.v3-sec .btn { border-radius: 999px; box-shadow: none; }
.v3-sec .btn--primary, .v3-sec .btn:not(.btn--ghost):not(.btn--outline) { background: var(--c-ink); color: var(--v3-tb); border: 0; min-height: 56px; padding: 0 32px; font-weight: 600; }
.v3-sec .btn--outline { border: 2px solid var(--c-ink); color: var(--c-ink); background: transparent; }
.v3-sec .btn--ghost { color: var(--c-ink); text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 2px; }
.v3-sec .btn:hover { background: var(--v3-hot); color: var(--v3-night); }
.v3-sec .card { background: transparent; box-shadow: none; border: 0; border-radius: 0; color: var(--c-ink); }

/* ---------- 1. Что приезжает: крупные цифры ---------- */
.v3-figures .b-features-numbers__list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px 48px; }
.v3-figures .b-features-numbers__item { border-top: 4px solid var(--c-ink); padding-top: 16px; display: flex; flex-direction: column-reverse; gap: 10px; }
.v3-figures .b-features-numbers__value { font-weight: 900; font-size: clamp(40px, 6.4vw, 96px); line-height: 0.95; letter-spacing: -0.02em; color: var(--v3-giant); white-space: nowrap; }
.v3-figures .b-features-numbers__text { font-size: 18px; }
.v3-ticks .b-features-checklist__item { border: 0; padding: 4px 0; }
.v3-ticks .b-features-checklist__ico { color: var(--c-ink); }
.v3-ticks .b-features-checklist__text { font-size: 17px; }
.v3-clients .t-h2 { font-size: 17px; font-weight: 700; margin-bottom: 10px; }
.v3-clients [class*="__item"], .v3-clients li { background: transparent; border: 0; box-shadow: none; padding: 0; color: var(--c-ink); font-size: 17px; }

/* ---------- Указатель: миры и квесты строками с пилюлей ---------- */
.v3-index .b-features-rows__list { gap: 0; }
.v3-index .b-features-rows__row { grid-template-columns: minmax(0, 1fr) 220px; gap: 16px 40px; padding: 28px 0; border-top: 2px solid var(--c-ink); }
.v3-index .b-features-rows__row:last-child { border-bottom: 2px solid var(--c-ink); }
.v3-index .b-features-rows__row .b-features-rows__media { order: 2; }
.v3-index .b-features-rows__row .b-features-rows__body { order: 1; gap: 10px; }
.v3-index .b-features-rows__img { aspect-ratio: 2 / 1; border: 3px solid var(--c-ink); border-radius: 999px; }
.v3-index .b-features-rows__head { font-size: clamp(21px, 2.3vw, 34px); line-height: 1.08; color: var(--v3-giant); }
.v3-index .b-features-rows__text { max-width: 46em; color: var(--c-ink); }
.v3-quests .b-features-rows__row { grid-template-columns: 240px minmax(0, 1fr); }
.v3-quests .b-features-rows__row .b-features-rows__media { order: 0; }
.v3-quests .b-features-rows__head { color: var(--c-ink); font-size: clamp(19px, 1.9vw, 27px); }

/* ---------- Два формата и три режима ---------- */
.v3-formats .b-features-rows__list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px; }
.v3-formats .b-features-rows__row { grid-template-columns: minmax(0, 1fr); gap: 24px; }
.v3-formats .b-features-rows__row .b-features-rows__media, .v3-formats .b-features-rows__row .b-features-rows__body { order: 0; }
.v3-formats .b-features-rows__img { aspect-ratio: 16 / 9; border: 4px solid var(--c-ink); border-radius: 999px; }
.v3-formats .b-features-rows__head { color: var(--v3-giant); font-size: clamp(22px, 2.4vw, 34px); }
.v3-modes .b-features-rows__list { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px; }
.v3-modes .b-features-rows__row { grid-template-columns: 168px minmax(0, 1fr); gap: 24px; align-items: start; }
.v3-modes .b-features-rows__row .b-features-rows__media, .v3-modes .b-features-rows__row .b-features-rows__body { order: 0; }
.v3-modes .b-features-rows__img { aspect-ratio: 1 / 1.9; border: 4px solid var(--c-ink); border-radius: 999px; }
.v3-modes .b-features-rows__head { font-size: clamp(20px, 2vw, 28px); }

/* ---------- Восемь игр: пилюли 16:9 в шахматном порядке ---------- */
.v3-games .b-cards-grid__list { gap: 56px 48px; padding-bottom: 88px; }
.v3-games .b-cards-grid__card { overflow: visible; position: relative; }
.v3-games .b-cards-grid__card:nth-child(even) { margin-top: 88px; margin-bottom: -88px; }
.v3-games .b-cards-grid__media { aspect-ratio: 16 / 9; border: 4px solid var(--c-ink); border-radius: 999px; }
.v3-games .b-cards-grid__body { padding: 20px 0 0; gap: 8px; }
.v3-games .b-cards-grid__tags { position: absolute; left: 4%; top: -14px; z-index: 2; }
.v3-games .b-cards-grid__tag { width: 56px; height: 56px; padding: 0; border: 0; border-radius: 50%; display: grid; place-items: center; background: var(--c-ink); color: var(--v3-tb); font-family: var(--font-head); font-weight: 800; font-size: 17px; }
.v3-games .b-cards-grid__name { font-size: clamp(21px, 2.1vw, 30px); color: var(--v3-giant); }
.v3-games .b-cards-grid__text { color: var(--c-ink); font-size: 16px; max-width: 34em; }

/* ---------- Трейлер: «Звёзды против Комет» ---------- */
.v3-trailer [class*="__title"] { font-family: var(--font-head); font-weight: 900; text-transform: uppercase; font-size: clamp(40px, 6.6vw, 104px); line-height: 0.9; letter-spacing: -0.02em; color: var(--v3-giant); }
.v3-trailer video, .v3-trailer .b-astro-trailer__frame { border-radius: 24px; }
.v3-trailer .b-astro-trailer__frame { border: 4px solid var(--c-ink); overflow: hidden; }

/* ---------- VR-игры: список в две колонки ---------- */
.v3-vr .b-cards-list__row { border-bottom: 0; border-top: 2px solid var(--c-ink); padding: 11px 0; }
.v3-vr .b-cards-list__name { font-weight: 700; font-size: clamp(15px, 1.25vw, 18px); }
.v3-vr .b-cards-list__genre { color: var(--c-ink); }

/* ---------- Товары: группы строками с пилюлей ---------- */
.v3-products .b-shop-products__item { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 12px 28px; align-items: center; padding: 20px 0; border-top: 2px solid var(--c-ink); overflow: visible; }
.v3-products .b-shop-products__list { grid-template-columns: minmax(0, 1fr); gap: 0; }
.v3-products .b-shop-products__media { aspect-ratio: 2 / 1; border: 3px solid var(--c-ink); border-radius: 999px; object-fit: cover; width: 100%; }
.v3-products .b-shop-products__media--empty { background: transparent; border-style: dashed; color: var(--c-ink); display: grid; place-items: center; font-size: 14px; }
.v3-products .b-shop-products__body { padding: 0; }
.v3-products .b-shop-products__price { justify-self: start; display: inline-block; width: fit-content; border: 2px solid var(--c-ink); border-radius: 999px; padding: 6px 16px; font-size: 15px; font-weight: 600; }
.v3-products h3:not(.b-shop-products__name), .v3-products [class*="__group-title"], .v3-products [class*="__section"] > h3 { font-family: var(--font-head); font-weight: 800; font-size: clamp(22px, 2.5vw, 36px); color: var(--v3-giant); border-top: 4px solid var(--c-ink); padding-top: 32px; }

/* ---------- Калькулятор: билет-касса жёлтого цвета ---------- */
.v3-calc .b-price-calc__box { grid-template-columns: minmax(0, 1fr) minmax(320px, 440px); gap: 48px 56px; }
.v3-calc [class*="__result"], .v3-calc [class*="__ticket"], .v3-calc aside {
  --c-ink: var(--v3-night); --c-soft: var(--v3-night); --c-line: var(--v3-night);
  background: var(--v3-yellow); color: var(--v3-night); border-radius: 16px; border: 0; box-shadow: none;
}
.v3-calc input[type="range"] { accent-color: var(--v3-yellow); }

/* ---------- Статьи: строки с датой ---------- */
.v3-articles .b-blog-feed__list { grid-template-columns: minmax(0, 1fr); gap: 0; max-width: 960px; }
.v3-articles .b-blog-feed__item { display: grid; grid-template-columns: 170px minmax(0, 1fr) auto; gap: 8px 24px; align-items: start; padding: 18px 0; border-top: 2px solid var(--c-ink); }
.v3-articles .b-blog-feed__date { color: var(--c-ink); text-transform: none; letter-spacing: 0; font-size: 15px; padding-top: 4px; }
.v3-articles .b-blog-feed__name { grid-column: 2; font-size: clamp(16px, 1.45vw, 21px); }
.v3-articles .b-blog-feed__text { grid-column: 2; color: var(--c-ink); }
.v3-articles .b-blog-feed__btn { grid-column: 3; grid-row: 1; margin: 0; white-space: nowrap; }
.v3-partners [class*="__panel"], .v3-partners .card { background: transparent; color: var(--c-ink); box-shadow: none; border: 0; padding: 0; }
.v3-partners [class*="__title"] { color: var(--v3-giant); font-family: var(--font-head); font-weight: 800; font-size: clamp(26px, 3.3vw, 50px); }
.v3-faq .t-h2 { font-size: 17px; font-weight: 700; }
.v3-faq details, .v3-faq [class*="__item"] { background: transparent; border: 0; border-top: 2px solid var(--c-ink); border-radius: 0; box-shadow: none; }

/* ---------- Подвал ---------- */
.v3-foot .b-footer-columns__grid { grid-template-columns: minmax(0, 1.6fr) repeat(2, minmax(0, 1fr)); }
.v3-foot .b-footer-columns__text { font-family: var(--font-head); font-weight: 800; font-size: clamp(22px, 2.4vw, 34px); white-space: nowrap; color: var(--c-ink); }
.v3-foot .b-footer-columns__logo { font-family: var(--font-head); font-weight: 800; font-size: clamp(26px, 3.6vw, 54px); line-height: 1.05; letter-spacing: -0.015em; text-transform: none; max-width: 14em; }
.v3-foot a { color: var(--c-ink); text-underline-offset: 5px; }
.v3-foot-art { overflow: clip; }

/* ---------- Узкие экраны ---------- */
@media (max-width: 820px) {
  :root { --v3-navh: 56px; }
  .v3-foot .b-footer-columns__grid { grid-template-columns: minmax(0, 1fr); }
  .v3-sec { padding-top: 64px; padding-bottom: 72px; }
  .v3-figures .b-features-numbers__list { gap: 24px 20px; }
  .v3-figures .b-features-numbers__value { font-size: 6.6vw; white-space: normal; }
  .v3-index .b-features-rows__row, .v3-quests .b-features-rows__row { grid-template-columns: minmax(0, 1fr); }
  .v3-index .b-features-rows__row .b-features-rows__media { order: 0; max-width: 280px; }
  .v3-formats .b-features-rows__list, .v3-modes .b-features-rows__list { grid-template-columns: minmax(0, 1fr); }
  .v3-modes .b-features-rows__row { grid-template-columns: 104px minmax(0, 1fr); }
  .v3-games .b-cards-grid__list { grid-template-columns: minmax(0, 1fr); gap: 44px; padding-bottom: 0; }
  .v3-games .b-cards-grid__card:nth-child(even) { margin: 0; }
  .v3-products .b-shop-products__item { grid-template-columns: minmax(0, 1fr); }
  .v3-products .b-shop-products__media { max-width: 260px; }
  .v3-calc .b-price-calc__box { grid-template-columns: minmax(0, 1fr); }
  .v3-articles .b-blog-feed__item { grid-template-columns: minmax(0, 1fr); }
  .v3-articles .b-blog-feed__name, .v3-articles .b-blog-feed__text, .v3-articles .b-blog-feed__btn { grid-column: 1; grid-row: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .v3-nav { transition: none; }
}
`;
