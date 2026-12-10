// Шаблон «Бенто» (s6-bento): вариант ../s6-bento/ собран из блоков конструктора.
// Порядок разделов и контент — как в варианте; тексты и цифры — из ../../shared/data.js.
// Две сцены на прокрутке — «Первый экран» (ячейки разлетаются, герой раскрывается в ячейку) и
// «Галактические каникулы» (герой шагает по восьми плиткам) — перенесены блоком «Сцена с кодом» (misc.scene):
// разметка, стили и скрипт взяты из варианта и приведены к виду, который работает внутри блока.
// Один блок «Свободный холст» (zero) собирает ряд плиток «Что входит» и «Клиенты».
// Цвета только через переменные темы (--c-*), поэтому смена палитры в настройках перекрашивает шаблон.

import {
  BRAND, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS,
  ARTICLES, PARTNERS, FAQ, dateRu,
} from '../../shared/data.js';
import { newProject, newPage, newBlock } from '../engine/model.js';
import { findBlock } from '../engine/registry.js';

const IMG = (name) => `../shared/img/${name}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Блок с настройками по умолчанию из его defaults(); поля из overrides заменяют их целиком.
function make(type, overrides = {}, box = {}) {
  const def = findBlock(type);
  const base = def && typeof def.defaults === 'function' ? def.defaults() : {};
  return newBlock(type, { props: { ...base, ...overrides }, box });
}

// Раздел варианта: класс для стиля в skinCss, якорь для меню и ссылок.
const sec = (anchor = '', extra = {}) => ({ cssClass: 's6-sec', anchor, padTop: 56, padBottom: 0, anim: 'none', ...extra });

/* ------------------------------------------------------------------ */
/* Сцена 1. «Первый экран»: бенто-сетка из ячеек, герой в ячейке, пять героев строем.   */
/* Код варианта: index.html (секция intro), main.js (части «сцена 1» и запуск 3D), style.css (intro, expander). */
/* ------------------------------------------------------------------ */

// Импорты сцены (верхний уровень модуля).
const INTRO_IMPORTS = `import { HeroStage, preloadHero } from '../shared/hero3d.js';
import { clamp, lerp, map, easeInOut, reduced, onScroll, absTop } from '../shared/scroll.js';
`;

// Код сцены: функция получает root (элемент .b-scene__root) и ищет всё только внутри него.
// Тексты и картинки — в разметке INTRO_HTML ниже; героя меняет список героев в 3D-скрипте (cat, alien, octopus, bunny).
function introScene(root) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const wrap = $('.s6i');
  const sec = $('.intro');
  const stage = $('.intro__stage');
  const grid = $('#intro-grid');
  const slot = $('#hero-slot');
  const layer = $('#expander');
  const canvas = $('#stage-a');
  const tag = $('.expander__tag');
  const copy = $('.expander__copy');
  const names = $('#lineup-names');
  const tail = $('#intro-tail');
  const movers = $$('[data-m="move"]');
  const nameEls = $$('#lineup-names li');
  const narrow = matchMedia('(max-width: 760px)');
  const pinOK = !reduced;
  const TURN = (Math.PI / 2) * 0.9;
  // картинки и трейлер: адрес папки shared берём из meta страницы (на холсте, в предпросмотре и после выгрузки)
  const SHARED = new URL(document.querySelector('meta[name="astro-shared"]')?.content || '../shared/', document.baseURI).href;
  for (const el of $$('[data-shared]')) el.src = SHARED + el.dataset.shared.replace(/^(?:\.\.\/)?shared\//, '');
  for (const el of $$('[data-shared-poster]')) el.poster = SHARED + el.dataset.sharedPoster.replace(/^(?:\.\.\/)?shared\//, '');
  // при таком расстоянии камера видит ровно 2 единицы по высоте
  const DIST = 1 / Math.tan((13 * Math.PI) / 180);
  const I = { top: 0, span: 1, W: 0, H: 0, rect: null, cells: [], line: [], slotPose: null, py: 0, e: -1 };
  let vh = innerHeight, R = 24, navH = 76, ready3d = false, no3d = false, stageA = null, heroA = [], rim;

  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (err) { return false; } };
  const setCam = () => { if (stageA) { Object.assign(stageA.cam, { distance: DIST, y: 1, lookY: 1, x: 0 }); stageA.resize(); } };
  const place = (h, W, H, cx, by, hp) => { const ppu = H / 2; h.scale = hp / ppu; h.x = (cx - W / 2) / ppu; h.y = (H - by) / ppu; };

  // крупные цифры не должны вылезать из своих ячеек: уменьшаем кегль до ширины ячейки
  const fitNums = () => {
    for (const el of $$('.num')) {
      el.style.fontSize = '';
      if (el.scrollWidth > el.clientWidth + 1) el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * (el.clientWidth / el.scrollWidth) * 0.98) + 'px';
    }
  };

  function layout() {
    navH = parseFloat(getComputedStyle(wrap).getPropertyValue('--nav-h')) || 76;
    R = parseFloat(getComputedStyle(wrap).getPropertyValue('--r')) || 24;
    vh = innerHeight;
    const mobile = narrow.matches;
    if (mobile) tail.append(...movers); else grid.append(...movers);
    sec.classList.toggle('is-pinned', pinOK && !no3d);
    const cells = [...grid.children].filter((c) => c.classList.contains('cell') && c !== slot);
    for (const el of cells) { el.style.transform = ''; el.style.opacity = ''; }
    const sr = stage.getBoundingClientRect(), r = slot.getBoundingClientRect();
    const W = (I.W = sr.width), H = (I.H = sr.height);
    const rect = (I.rect = { l: r.left - sr.left, t: r.top - sr.top, w: r.width, h: r.height });
    I.top = absTop(sec) - navH;
    I.span = Math.max(1, sec.offsetHeight - stage.offsetHeight);
    I.cells = cells.map((el) => {
      const b = el.getBoundingClientRect();
      const cx = b.left + b.width / 2 - (r.left + r.width / 2), cy = b.top + b.height / 2 - (r.top + r.height / 2), d = Math.hypot(cx, cy) || 1;
      return { el, dx: cx / d, dy: cy / d };
    });
    I.slotPose = { cx: rect.l + rect.w / 2, by: rect.t + rect.h * 0.96, hp: Math.min(rect.h * 0.84, rect.w * 1.75) };
    // места героев в строю: на компьютере — ряд по центру, на телефоне — два ряда
    I.line = nameEls.map((_, i) => (mobile
      ? { cx: W * (i % 2 ? 0.73 : 0.27), by: H * (i < 2 ? 0.6 : 0.98), hp: Math.min(H * 0.3, 280) }
      : { cx: W * (0.5 + (i - 1.5) * Math.min(0.2, 300 / W)), by: H * 0.9, hp: Math.min(H * 0.54, 500) }));
    I.line.forEach((p, i) => {
      nameEls[i].style.left = p.cx + 'px';
      nameEls[i].style.top = (mobile ? p.by - p.hp - 36 : p.by + 12) + 'px';
    });
    tag.style.left = rect.l + 12 + 'px';
    tag.style.maxWidth = Math.max(120, rect.w - 24) + 'px';
    tag.style.bottom = H - rect.t - rect.h + 12 + 'px';
    I.e = -1;
    wrap.classList.add('is-laid');
    setCam();
    fitNums();
    frame(window.scrollY);
  }

  // кадр сцены: положение ячеек, раскрытие героя и строй
  function frame(y) {
    const { W, H, rect } = I;
    if (!rect) return;
    const p = pinOK && ready3d ? clamp((y - I.top) / I.span) : 0;
    const a = easeInOut(map(p, 0.08, 0.36)), b = easeInOut(map(p, 0.8, 0.98));
    const e = a * (1 - b);
    if (e !== I.e) {
      I.e = e;
      const k = 1 - e, push = Math.max(W, H) * 0.34;
      layer.style.clipPath = `inset(${(rect.t * k).toFixed(1)}px ${((W - rect.l - rect.w) * k).toFixed(1)}px ${((H - rect.t - rect.h) * k).toFixed(1)}px ${(rect.l * k).toFixed(1)}px round ${(R * k).toFixed(1)}px)`;
      for (const c of I.cells) {
        c.el.style.transform = e ? `translate(${(c.dx * e * push).toFixed(1)}px, ${(c.dy * e * push).toFixed(1)}px) scale(${(1 - 0.1 * e).toFixed(3)})` : '';
        c.el.style.opacity = e ? clamp(1 - e * 1.5).toFixed(3) : '';
      }
      tag.style.opacity = clamp(1 - e * 4).toFixed(3);
      const show = clamp((e - 0.96) * 25).toFixed(3);
      copy.style.opacity = show;
      names.style.opacity = show;
    }
    if (!heroA.length) return;
    const spin = (i) => Math.PI * 2 * easeInOut(clamp(map(p, 0.42, 0.76) * 4 - i));
    // главный герой: из ячейки на своё место в строю и обратно
    const s = I.slotPose, l0 = I.line[0], c = heroA[0];
    place(c, W, H, lerp(s.cx, l0.cx, e), lerp(s.by, l0.by, e), lerp(s.hp, l0.hp, e));
    const rest = lerp(-0.3 + map(p, 0, 0.08) * 0.6 + I.py * (1 - a), 0, a) + spin(0);
    c.yaw = b > 0 ? rest + TURN * Math.sin(Math.PI * b) * Math.sign(s.cx - l0.cx || 1) : rest + TURN * Math.sin(Math.PI * a) * Math.sign(l0.cx - s.cx || -1);
    c.walk = map(p, 0, 0.08) * 0.5 + a * 3 + b * 3;
    c.visible = true;
    // остальные входят справа и уходят туда же
    for (let i = 1; i < heroA.length; i++) {
      const h = heroA[i], li = I.line[i];
      const ai = easeInOut(map(p, 0.12 + 0.04 * i, 0.36 + 0.03 * i)), bi = easeInOut(map(p, 0.8, 0.95));
      const ei = ai * (1 - bi);
      place(h, W, H, lerp(W + li.hp * 0.6, li.cx, ei), li.by, li.hp);
      h.yaw = spin(i) + (bi > 0 ? TURN * Math.sin(Math.PI * bi) : -TURN * Math.sin(Math.PI * ai));
      h.walk = (ai + bi) * (3 + i);
      h.visible = ei > 0.002 && e > 0.02;
    }
    stageA.touch();
  }

  // запуск 3D: сначала главный герой, потом строй; без WebGL остаются картинки героев
  async function init3d() {
    if (!webgl()) { no3d = true; layout(); return; }
    try {
      rim = getComputedStyle(wrap).getPropertyValue('--c-accent-2').trim() || undefined;
      const opts = { fov: 26, dprMax: 2, shadow: '#000000', shadowOpacity: 0.26, rim };
      stageA = new HeroStage(canvas, opts);
      setCam();
      // герой: 'cat' — главная героиня; строй ниже берёт 'alien', 'octopus', 'bunny' (порядок как в HEROES)
      heroA = [await stageA.add('cat', {})];
      ready3d = true;
      wrap.classList.add('has-3d');
      layout();
      const others = ['alien', 'octopus', 'bunny'];
      others.forEach((id) => preloadHero(id));
      for (const id of others) { heroA.push(await stageA.add(id, { visible: false })); frame(window.scrollY); }
    } catch (err) {
      console.warn('3D не запустилось, остаются картинки героев', err);
      if (!ready3d) { no3d = true; layout(); }
    }
  }

  // трейлер в окне: ролик грузится при первом открытии
  const dlg = $('#trailer');
  const dv = dlg.querySelector('video');
  $$('[data-trailer]').forEach((btn) => btn.addEventListener('click', () => {
    if (!dv.src) dv.src = '../shared/video/trailer.mp4';
    dlg.showModal();
    dv.play().catch(() => {});
  }));
  $('.trailer__close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (ev) => { if (ev.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => dv.pause());

  // наведение курсора на ячейку поворачивает героя, пока ячейка не раскрыта
  if (!reduced && matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', (ev) => {
      I.py = clamp((ev.clientX / innerWidth - 0.5) * 1.2, -0.6, 0.6);
      if (I.e < 0.05) frame(window.scrollY);
    });
  }

  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
  narrow.addEventListener('change', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  addEventListener('load', layout);
  onScroll((y, h) => { vh = h; frame(y); });
  layout();
  init3d();
}

// Разметка первого экрана: данные из data.js подставлены при создании шаблона.
const INTRO_HTML = `
<div class="s6i">
  <div class="intro">
    <div class="intro__stage">
      <div class="intro__grid bento" id="intro-grid">
        <div class="cell cell--surface intro__title">
          <p class="eyebrow">ASTRO VR · Москва</p>
          <h1 class="h-xl">VR-праздник приезжает к вам</h1>
          <p class="lead">Привозим автономные шлемы и свои игры на день рождения или корпоратив. За 15 минут собираем игровую зону, игры ведёт оператор</p>
          <div class="actions">
            <a class="btn" href="#calc">Рассчитать праздник</a>
            <button class="btn btn--ghost" type="button" data-trailer><svg width="16" height="16" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l11-6.5a1 1 0 0 0 0-1.8l-11-6.5A1 1 0 0 0 8 5.5Z" fill="currentColor"/></svg>Смотреть трейлер</button>
          </div>
        </div>

        <!-- Ячейка героя: сюда выходит кошка (3D-сцена; без WebGL остаётся картинка). Картинку меняйте в src -->
        <div class="cell cell--accent intro__slot" id="hero-slot">
          <img class="intro__fallback" data-shared="../shared/img/m-cat-front.webp" alt="Кошка, героиня «Галактических каникул»" width="472" height="1300">
        </div>

        <!-- Факты: цифры и подписи — FACTS из ../../shared/data.js -->
        <div class="cell cell--accent2 fact" data-m="keep">
          <p class="num">${esc(FACTS[0][0])}</p>
          <p class="fact__text">${esc(FACTS[0][1])}</p>
        </div>
        <div class="cell cell--strong fact" data-m="keep">
          <p class="num">${esc(FACTS[1][0])}</p>
          <p class="fact__text">${esc(FACTS[1][1])}</p>
        </div>
        <div class="cell cell--surface2 fact intro__f3" data-m="keep">
          <p class="num">${esc(FACTS[2][0])}</p>
          <p class="fact__text">${esc(FACTS[2][1])}</p>
        </div>

        <button class="cell cell--img intro__trailer" type="button" data-trailer data-m="move">
          <img data-shared="../shared/img/trailer-poster.webp" alt="" width="1600" height="900">
          <span class="chip chip--play"><svg width="16" height="16" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l11-6.5a1 1 0 0 0 0-1.8l-11-6.5A1 1 0 0 0 8 5.5Z" fill="currentColor"/></svg>Трейлер, ${KANIKULY.trailer.seconds} секунд</span>
        </button>
        <div class="cell cell--surface fact intro__f4" data-m="move">
          <p class="num">${esc(FACTS[3][0])}</p>
          <p class="fact__text">${esc(FACTS[3][1])}</p>
        </div>
        <a class="cell cell--accent arrowcell intro__go" href="#astro-games" data-m="move" aria-label="К играм ASTRO Games">
          <span class="arrowcell__text">Игры</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7l10 10M17 8v9H8"/></svg>
        </a>
      </div>

      <div class="expander" id="expander">
        <canvas id="stage-a" aria-hidden="true"></canvas>
        <p class="expander__tag"><b>Кошка</b><span>героиня «Галактических каникул»</span></p>
        <div class="expander__copy">
          <h2 class="h-l">Четыре героя «Галактических каникул»</h2>
        </div>
        <ul class="expander__names" id="lineup-names" aria-label="Герои">${HEROES.map((h) => `<li>${esc(h.name)}</li>`).join('')}</ul>
      </div>
    </div>
  </div>
  <!-- на телефоне сюда переезжают трейлер, четвёртый факт и стрелка «Игры» -->
  <div class="bento intro-tail" id="intro-tail"></div>

  <dialog class="trailer" id="trailer" aria-label="Трейлер «Галактических каникул»">
    <button class="trailer__close" type="button" aria-label="Закрыть трейлер">×</button>
    <video controls playsinline preload="none" data-shared-poster="../shared/img/trailer-poster.webp"></video>
  </dialog>
</div>`;

const INTRO_CSS = `
/* ---- Первый экран (сцена). Переменные темы: цвета из --c-*, см. «--p-» ниже. ---- */
.s6i {
  --nav-h: 76px; --r: 24px; --r-in: 12px; --cell-pad: 24px; --gap: 16px; --pad: 16px;
  --p-bg: var(--c-bg); --p-surface: var(--c-surface); --p-surface-2: color-mix(in srgb, var(--c-surface) 84%, var(--c-ink) 16%);
  --p-ink: var(--c-ink); --p-soft: var(--c-soft); --p-line: var(--c-line);
  --p-accent: var(--c-accent); --p-on-accent: var(--c-on-accent); --p-accent-2: var(--c-accent-2); --p-on-accent-2: var(--c-on-accent-2);
  --p-strong: var(--c-ink); --p-on-strong: var(--c-bg); --p-shadow: var(--c-ink);
  --font-display: var(--font-head); --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  color: var(--c-ink);
}
.s6i .h-xl { font-family: var(--font-display); font-weight: 600; font-size: clamp(28px, 3.5vw, 52px); line-height: 1.04; letter-spacing: -0.025em; margin: 0; }
.s6i .h-l { font-family: var(--font-display); font-weight: 600; font-size: clamp(24px, 2.3vw, 36px); line-height: 1.1; letter-spacing: -0.02em; margin: 0; }
.s6i .h-m { font-family: var(--font-display); font-weight: 500; font-size: clamp(16px, 1.3vw, 20px); line-height: 1.24; letter-spacing: -0.01em; margin: 0; }
.s6i .eyebrow { font-size: 14px; font-weight: 500; color: var(--cell-soft); margin: 0; }
.s6i .lead { color: var(--cell-soft); font-size: 20px; line-height: 1.4; max-width: 46ch; margin: 0; }
.s6i .num { font-family: var(--font-display); font-weight: 700; font-size: clamp(36px, 4.4vw, 68px); line-height: 1; letter-spacing: -0.035em; font-variant-numeric: tabular-nums; white-space: nowrap; margin: 0; }
.s6i .bento { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); }
.s6i .cell { position: relative; min-width: 0; border-radius: var(--r); padding: var(--cell-pad); background: var(--cell-bg); color: var(--cell-ink); overflow: hidden; }
.s6i .cell--surface { --cell-bg: var(--p-surface); --cell-ink: var(--p-ink); --cell-soft: var(--p-soft); --cell-line: var(--p-line); --btn-bg: var(--c-accent); --btn-ink: var(--p-on-accent); box-shadow: inset 0 0 0 1px var(--p-line); }
.s6i .cell--surface2 { --cell-bg: var(--p-surface-2); --cell-ink: var(--p-ink); --cell-soft: var(--p-ink); --cell-line: var(--p-line); --btn-bg: var(--p-strong); --btn-ink: var(--p-on-strong); }
.s6i .cell--accent { --cell-bg: var(--c-accent); --cell-ink: var(--p-on-accent); --cell-soft: var(--p-on-accent); --cell-line: color-mix(in srgb, var(--p-on-accent) 28%, transparent); --btn-bg: var(--p-strong); --btn-ink: var(--p-on-strong); }
.s6i .cell--accent2 { --cell-bg: var(--c-accent-2); --cell-ink: var(--p-on-accent-2); --cell-soft: var(--p-on-accent-2); --cell-line: color-mix(in srgb, var(--p-on-accent-2) 28%, transparent); --btn-bg: var(--p-strong); --btn-ink: var(--p-on-strong); }
.s6i .cell--strong { --cell-bg: var(--p-strong); --cell-ink: var(--p-on-strong); --cell-soft: color-mix(in srgb, var(--p-on-strong) 80%, var(--p-strong)); --cell-line: color-mix(in srgb, var(--p-on-strong) 22%, transparent); --btn-bg: var(--c-accent); --btn-ink: var(--p-on-accent); }
.s6i .cell--img { --cell-bg: var(--p-surface-2); --cell-ink: var(--p-ink); --cell-soft: var(--p-soft); padding: 0; }
.s6i .cell--img > img, .s6i .cell--img > video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.s6i .actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.s6i .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 12px 20px; border: 0; border-radius: 16px; background: var(--btn-bg, var(--c-accent)); color: var(--btn-ink, var(--p-on-accent)); font-weight: 600; font-size: 16px; text-decoration: none; transition: transform 0.2s var(--ease); }
.s6i .btn:hover { transform: translateY(-2px); }
.s6i .btn--ghost { background: transparent; color: var(--cell-ink); box-shadow: inset 0 0 0 1.5px var(--cell-line); }
.s6i .chip { position: absolute; left: 12px; bottom: 12px; z-index: 2; display: inline-flex; align-items: center; gap: 8px; max-width: calc(100% - 24px); padding: 8px 12px; border-radius: 12px; background: var(--p-bg); color: var(--p-ink); font-size: 14px; font-weight: 600; }
.s6i .fact { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; }
.s6i .fact__text { font-size: 16px; line-height: 1.3; color: var(--cell-soft); max-width: 18ch; margin: 0; }
.s6i .arrowcell { display: flex; flex-direction: column; justify-content: space-between; text-decoration: none; }
.s6i .arrowcell__text { font-family: var(--font-display); font-weight: 600; font-size: 16px; }
.s6i .arrowcell svg { width: 56%; max-width: 96px; aspect-ratio: 1; align-self: flex-end; }

/* сцена: сетка первого экрана и разлёт ячеек */
.s6i .intro { position: relative; height: calc(100svh - var(--nav-h)); min-height: 620px; }
.s6i .intro.is-pinned { height: calc(100svh - var(--nav-h) + 260vh); }
.s6i .intro__stage { position: sticky; top: var(--nav-h); height: calc(100svh - var(--nav-h)); min-height: 560px; overflow: clip; }
.s6i .intro-tail:empty { display: none; }
.s6i .intro__grid { position: absolute; inset: 0 var(--pad) var(--pad); max-width: 1440px; margin: 0 auto; grid-template-rows: repeat(3, minmax(0, 1fr)); }
.s6i .intro__grid > .cell { will-change: transform, opacity; }
.s6i .intro__title { grid-column: 1 / 6; grid-row: 1 / 3; display: flex; flex-direction: column; justify-content: flex-end; gap: 16px; padding: 32px; }
.s6i .intro__title .eyebrow { margin-bottom: auto; }
.s6i .intro__title .h-xl { font-size: clamp(32px, 3.9vw, 56px); }
.s6i .intro__title .actions { margin-top: 8px; }
.s6i .intro__slot { grid-column: 6 / 10; grid-row: 1 / 4; padding: 0; }
.s6i .intro__fallback { position: absolute; left: 50%; bottom: 4%; height: 86%; width: auto; max-width: none; transform: translateX(-50%); }
.s6i.has-3d .intro__fallback { visibility: hidden; }
.s6i .intro__grid > .fact:nth-of-type(3) { grid-column: 10 / 13; grid-row: 1; }
.s6i .intro__trailer { grid-column: 10 / 13; grid-row: 2; border: 0; cursor: pointer; }
.s6i .intro__trailer img { transition: transform 0.5s var(--ease); }
.s6i .intro__trailer:hover img { transform: scale(1.04); }
.s6i .intro__grid > .fact:nth-of-type(4) { grid-column: 1 / 3; grid-row: 3; }
.s6i .intro__f3 { grid-column: 3 / 6; grid-row: 3; }
.s6i .intro__f4 { grid-column: 10 / 12; grid-row: 3; }
.s6i .intro__go { grid-column: 12 / 13; grid-row: 3; padding: 16px; }
.s6i .intro__go .arrowcell__text { font-size: 14px; }
.s6i .intro__go svg { width: 100%; }

/* раскрытие: тёмная ячейка акцента, в ней герои строем */
.s6i .expander { position: absolute; inset: 0; z-index: 5; background: var(--c-accent); color: var(--p-on-accent); pointer-events: none; clip-path: inset(0 round var(--r)); visibility: hidden; }
.s6i.is-laid .expander { visibility: visible; }
.s6i .expander canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.s6i .expander__tag { position: absolute; z-index: 2; margin: 0; display: grid; gap: 2px; padding: 8px 12px; border-radius: 12px; background: var(--p-bg); color: var(--p-ink); font-size: 14px; line-height: 1.25; }
.s6i .expander__tag b { font-family: var(--font-display); font-weight: 600; font-size: 16px; }
.s6i .expander__tag span { color: var(--p-soft); }
.s6i .expander__copy { position: absolute; z-index: 2; left: max(var(--pad), calc(50% - 720px)); top: 40px; max-width: 1040px; padding: 0 16px; display: grid; gap: 12px; opacity: 0; }
.s6i .expander__names { position: absolute; inset: 0; z-index: 2; opacity: 0; list-style: none; margin: 0; padding: 0; }
.s6i .expander__names li { position: absolute; transform: translate(-50%, 0); padding: 8px 16px; border-radius: 999px; background: var(--p-bg); color: var(--p-ink); font-family: var(--font-display); font-weight: 600; font-size: 14px; white-space: nowrap; }

/* трейлер в окне */
.s6i .trailer { width: min(1120px, calc(100vw - 32px)); padding: 0; border: 0; border-radius: var(--r); background: var(--p-strong); overflow: visible; }
.s6i .trailer::backdrop { background: color-mix(in srgb, var(--p-shadow) 72%, transparent); }
.s6i .trailer video { width: 100%; aspect-ratio: 16 / 9; border-radius: var(--r); background: var(--p-shadow); }
.s6i .trailer__close { position: absolute; right: 0; top: -56px; width: 48px; height: 48px; display: grid; place-items: center; border: 0; border-radius: 16px; background: var(--p-surface); color: var(--p-ink); font-size: 24px; }

/* планшет и телефон: на телефоне ячейки складываются в две колонки, сцена остаётся закреплённой */
@media (max-width: 1100px) {
  .s6i .intro__title { grid-column: 1 / 7; }
  .s6i .intro__slot { grid-column: 7 / 10; }
  .s6i .intro__grid > .fact:nth-of-type(3), .s6i .intro__trailer { grid-column: 10 / 13; }
}
@media (max-width: 760px) {
  .s6i { --nav-h: 64px; --pad: 12px; --gap: 12px; --r: 20px; --cell-pad: 16px; }
  .s6i .intro { min-height: 520px; }
  .s6i .intro.is-pinned { height: calc(100svh - var(--nav-h) + 220vh); }
  .s6i .intro__stage { min-height: 520px; }
  .s6i .intro__grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: auto repeat(3, minmax(0, 1fr)); }
  .s6i .intro__title { grid-column: 1 / 3; grid-row: 1; padding: 20px; gap: 12px; }
  .s6i .intro__title .h-xl { font-size: clamp(28px, 8vw, 36px); }
  .s6i .intro__title .lead { font-size: 16px; line-height: 1.4; }
  .s6i .intro__title .actions { margin-top: 0; gap: 8px; }
  .s6i .intro__title .btn { min-height: 44px; padding: 8px 16px; font-size: 16px; }
  .s6i .intro__slot { grid-column: 1; grid-row: 2 / 5; }
  .s6i .intro__grid > .fact:nth-of-type(3) { grid-column: 2; grid-row: 2; }
  .s6i .intro__grid > .fact:nth-of-type(4) { grid-column: 2; grid-row: 3; }
  .s6i .intro__grid > .intro__f3 { grid-column: 2; grid-row: 4; }
  .s6i .intro-tail { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--gap); padding: var(--gap) 0 0; }
  .s6i .intro-tail > .intro__trailer { grid-column: 1 / 3; grid-row: auto; aspect-ratio: 16 / 9; }
  .s6i .intro-tail > .intro__f4 { grid-column: 1; grid-row: auto; }
  .s6i .intro-tail > .intro__go { grid-column: 2; grid-row: auto; padding: 16px; }
  .s6i .intro-tail > .intro__go svg { width: 48%; }
  .s6i .intro__grid > .fact { padding: 12px 16px; gap: 4px; }
  .s6i .intro__grid > .fact .num { font-size: clamp(28px, 8.4vw, 36px); }
  .s6i .intro__grid > .fact .fact__text { font-size: 12px; }
  .s6i .expander__copy { top: 20px; left: 0; padding: 0 20px; gap: 8px; }
  .s6i .expander__copy p { font-size: 16px; }
  .s6i .expander__names li { font-size: 12px; padding: 4px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .s6i .btn, .s6i .intro__trailer img { transition: none; }
  .s6i .btn:hover { transform: none; }
}
`;

/* ------------------------------------------------------------------ */
/* Сцена 2. «Галактические каникулы»: герой шагает из плитки в плитку вместе с прокруткой.   */
/* Код варианта: index.html (секция kanikuly), main.js (часть «Галактические каникулы» и сцена 2), style.css (kan). */
/* ------------------------------------------------------------------ */

const KAN_IMPORTS = `import { HeroStage } from '../shared/hero3d.js';
import { KANIKULY } from '../shared/data.js';
import { clamp, lerp, map, easeInOut, reduced, onScroll, absTop } from '../shared/scroll.js';
`;

// Игры берутся из KANIKULY.games (../../shared/data.js); поменяйте там текст, картинку или видео.
function kanScene(root) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const wrap = $('.s6k');
  const G = KANIKULY.games;
  const narrow = matchMedia('(max-width: 760px)');
  const pinOK = !reduced;
  const DIST = 1 / Math.tan((13 * Math.PI) / 180);
  const TURN = (Math.PI / 2) * 0.9;
  const kan = {
    sec: $('.kan'), stage: $('.kan__stage'), lane: $('#kan-lane'), canvas: $('#stage-b'), video: $('#kan-video'),
    shown: -1, manual: 0, top: 0, span: 1, cx: [], W: 0, H: 0, hp: 0, by: 0, cw: 0,
  };
  kan.imgs = $$('#kan-imgs img');
  kan.btns = $$('#kan-track button');
  const SHARED = new URL(document.querySelector('meta[name="astro-shared"]')?.content || '../shared/', document.baseURI).href;
  const fromShared = (p) => SHARED + String(p).replace(/^(?:\.\.\/)?shared\//, '');
  for (const el of $$('#kan-track [data-shared]')) el.src = fromShared(el.dataset.shared);
  let navH = 76, heroB = null, stageB = null, videoTimer = 0, rim;

  const place = (h, W, H, cx, by, hp) => { const ppu = H / 2; h.scale = hp / ppu; h.x = (cx - W / 2) / ppu; h.y = (H - by) / ppu; };

  // текст плитки игры, картинка и короткий ролик, если игрок задержался на игре
  function showGame(i) {
    if (i === kan.shown) return;
    kan.shown = i;
    const g = G[i];
    $('#kan-no').textContent = g.no;
    $('#kan-name').textContent = g.name;
    $('#kan-rule').textContent = g.rule;
    $('#kan-skill').textContent = g.skill;
    $('#kan-twist').textContent = g.twist;
    $('#kan-place').textContent = g.place;
    kan.imgs.forEach((im, k) => {
      if (Math.abs(k - i) <= 1 && !im.src) im.src = fromShared(im.dataset.shared);
      im.classList.toggle('is-on', k === i);
    });
    kan.btns.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const v = kan.video;
    v.classList.remove('is-on');
    clearTimeout(videoTimer);
    if (!reduced) videoTimer = setTimeout(() => {
      v.src = fromShared(kan.btns[i].dataset.sharedVideo);
      v.play().then(() => { if (kan.shown === i) v.classList.add('is-on'); }).catch(() => {});
    }, 500);
  }

  function layout() {
    navH = parseFloat(getComputedStyle(wrap).getPropertyValue('--nav-h')) || 76;
    rim = getComputedStyle(wrap).getPropertyValue('--c-accent-2').trim() || undefined;
    const mobile = narrow.matches;
    kan.sec.classList.toggle('is-pinned', pinOK);
    kan.top = absTop(kan.sec) - navH;
    kan.span = Math.max(1, kan.sec.offsetHeight - kan.stage.offsetHeight);
    const lr = kan.lane.getBoundingClientRect();
    kan.W = lr.width; kan.H = lr.height;
    kan.cx = kan.btns.map((b) => { const br = b.getBoundingClientRect(); return br.left - lr.left + br.width / 2; });
    kan.hp = mobile ? kan.H - 34 : Math.min(kan.H - 88, 260);
    kan.by = kan.H - (mobile ? 6 : 12);
    kan.cw = Math.round(kan.hp * 1.5);
    Object.assign(kan.canvas.style, { width: kan.cw + 'px', right: 'auto' });
    if (stageB) { Object.assign(stageB.cam, { distance: DIST, y: 1, lookY: 1, x: 0 }); stageB.resize(); }
    frame(window.scrollY);
  }

  // кадр сцены: номер плитки по прокрутке, переход героя между плитками
  function frame(y) {
    const n = G.length;
    let i = kan.manual, u = 0, move = 0;
    if (pinOK) {
      const f = clamp((y - kan.top) / kan.span) * n;
      i = Math.min(n - 1, Math.floor(f));
      u = f - i;
      move = i < n - 1 ? easeInOut(map(u, 0.66, 1)) : 0;
    }
    showGame(move > 0.5 ? i + 1 : i);
    if (!heroB || !kan.cx.length) return;
    const cx = lerp(kan.cx[i], kan.cx[Math.min(n - 1, i + 1)], move);
    kan.canvas.style.transform = `translateX(${(cx - kan.cw / 2).toFixed(1)}px)`;
    place(heroB, kan.cw, kan.H, kan.cw / 2, kan.by, kan.hp);
    heroB.y += Math.sin(clamp(u / 0.14) * Math.PI) * 0.07 * heroB.scale;
    heroB.yaw = lerp(-0.4, 0.3, clamp(u / 0.66)) * (1 - Math.sin(Math.PI * move)) + TURN * Math.sin(Math.PI * move);
    heroB.walk = i * 2 + move * 2;
    stageB.touch();
  }

  // клик по плитке: прокрутка к игре (с закреплением) или ручной выбор
  $('#kan-track').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    const i = +b.dataset.i;
    if (pinOK) window.scrollTo({ top: kan.top + kan.span * ((i + 0.3) / G.length) });
    else { kan.manual = i; frame(window.scrollY); }
  });

  // 3D-герой создаётся, когда сцена близко к экрану
  async function init3d() {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
    const io = new IntersectionObserver(async ([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      try {
        stageB = new HeroStage(kan.canvas, { fov: 26, dprMax: 2, shadow: '#000000', shadowOpacity: 0.26, rim });
        heroB = await stageB.add('alien', {});
        wrap.classList.add('has-3d-b');
        layout();
      } catch (err) {
        console.warn('3D героя не запустилось, остаются картинки', err);
      }
    }, { rootMargin: '150% 0px' });
    io.observe(kan.sec);
  }

  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
  narrow.addEventListener('change', layout);
  addEventListener('load', layout);
  onScroll((y) => frame(y));
  layout();
  init3d();
}

const KAN_HTML = `
<div class="s6k">
  <div class="kan" aria-labelledby="kan-title">
    <div class="kan__stage">
      <div class="kan__grid bento">
        <div class="cell cell--img kan__view">
          <div class="kan__imgs" id="kan-imgs">${KANIKULY.games.map((g) => `<img data-shared="../shared/img/${g.img}" alt="" width="1600" height="901">`).join('')}</div>
          <video id="kan-video" muted loop playsinline preload="none" aria-hidden="true"></video>
          <span class="chip" id="kan-place"></span>
        </div>
        <div class="cell cell--strong kan__head">
          <p class="eyebrow">Семейный пак · ${KANIKULY.games.length} игр</p>
          <h2 class="h-l" id="kan-title">${esc(KANIKULY.title)}</h2>
          <p class="kan__lead" id="kan-lead">${esc(KANIKULY.lead)}</p>
          <p class="kan__teams"><span>${esc(KANIKULY.teams[0])}</span><i aria-hidden="true">против</i><span>${esc(KANIKULY.teams[1])}</span></p>
        </div>
        <div class="cell cell--surface kan__info" aria-live="polite">
          <p class="kan__no"><b id="kan-no">01</b> из ${String(KANIKULY.games.length).padStart(2, '0')}</p>
          <h3 class="h-m" id="kan-name"></h3>
          <p id="kan-rule"></p>
        </div>
        <div class="cell cell--accent2 kan__mini"><p class="eyebrow">Навык</p><p class="kan__val" id="kan-skill"></p></div>
        <div class="cell cell--surface2 kan__mini"><p class="eyebrow">Сюрприз</p><p class="kan__val" id="kan-twist"></p></div>
        <div class="kan__lane" id="kan-lane">
          <ol class="kan__track" id="kan-track">${KANIKULY.games.map((g, i) => `<li><button type="button" data-i="${i}" data-shared-video="../shared/video/${g.video}" aria-label="Игра ${esc(g.no)}: ${esc(g.name)}"><b>${esc(g.no)}</b><span>${esc(g.name)}</span><img data-shared="../shared/img/${g.thumb}" alt="" width="800" height="451" loading="lazy"></button></li>`).join('')}</ol>
          <canvas id="stage-b" aria-hidden="true"></canvas>
        </div>
      </div>
    </div>
  </div>
</div>`;

const KAN_CSS = `
/* ---- Галактические каникулы (сцена). Переменные темы: цвета из --c-*. ---- */
.s6k {
  --nav-h: 76px; --r: 24px; --r-in: 12px; --cell-pad: 24px; --gap: 16px; --pad: 16px;
  --p-bg: var(--c-bg); --p-surface: var(--c-surface); --p-surface-2: color-mix(in srgb, var(--c-surface) 84%, var(--c-ink) 16%);
  --p-ink: var(--c-ink); --p-soft: var(--c-soft); --p-line: var(--c-line);
  --p-accent: var(--c-accent); --p-on-accent: var(--c-on-accent); --p-accent-2: var(--c-accent-2); --p-on-accent-2: var(--c-on-accent-2);
  --p-strong: var(--c-ink); --p-on-strong: var(--c-bg);
  --font-display: var(--font-head);
  color: var(--c-ink);
}
.s6k .bento { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); }
.s6k .cell { position: relative; min-width: 0; border-radius: var(--r); padding: var(--cell-pad); background: var(--cell-bg); color: var(--cell-ink); overflow: hidden; }
.s6k .cell--surface { --cell-bg: var(--p-surface); --cell-ink: var(--p-ink); --cell-soft: var(--p-soft); --cell-line: var(--p-line); box-shadow: inset 0 0 0 1px var(--p-line); }
.s6k .cell--surface2 { --cell-bg: var(--p-surface-2); --cell-ink: var(--p-ink); --cell-soft: var(--p-ink); --cell-line: var(--p-line); }
.s6k .cell--accent2 { --cell-bg: var(--c-accent-2); --cell-ink: var(--p-on-accent-2); --cell-soft: var(--p-on-accent-2); --cell-line: color-mix(in srgb, var(--p-on-accent-2) 28%, transparent); }
.s6k .cell--strong { --cell-bg: var(--p-strong); --cell-ink: var(--p-on-strong); --cell-soft: color-mix(in srgb, var(--p-on-strong) 80%, var(--p-strong)); --cell-line: color-mix(in srgb, var(--p-on-strong) 22%, transparent); }
.s6k .cell--img { --cell-bg: var(--p-surface-2); --cell-ink: var(--p-ink); --cell-soft: var(--p-soft); padding: 0; }
.s6k .h-l { font-family: var(--font-display); font-weight: 600; font-size: clamp(24px, 2.3vw, 36px); line-height: 1.1; letter-spacing: -0.02em; margin: 0; }
.s6k .h-m { font-family: var(--font-display); font-weight: 500; font-size: clamp(16px, 1.3vw, 20px); line-height: 1.24; margin: 0; }
.s6k .eyebrow { font-size: 14px; font-weight: 500; color: var(--cell-soft); margin: 0; }
.s6k .chip { position: absolute; left: 12px; bottom: 12px; z-index: 2; display: inline-flex; align-items: center; gap: 8px; max-width: calc(100% - 24px); padding: 8px 12px; border-radius: 12px; background: var(--p-bg); color: var(--p-ink); font-size: 14px; font-weight: 600; }

/* закреплённая сцена: сетка занимает экран, прокрутка двигает героя по плиткам */
.s6k .kan { position: relative; margin-top: 56px; }
.s6k .kan.is-pinned { height: calc(100svh - var(--nav-h) + 440vh); }
.s6k .kan__stage { position: sticky; top: var(--nav-h); height: calc(100svh - var(--nav-h)); min-height: 600px; padding: 0 var(--pad) var(--pad); overflow: clip; }
.s6k .kan__grid { height: 100%; max-width: 1440px; margin: 0 auto; grid-template-rows: auto minmax(0, 1fr) auto minmax(200px, 36%); }
.s6k .kan__view { grid-column: 1 / 9; grid-row: 1 / 4; }
.s6k .kan__imgs img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.4s; }
.s6k .kan__imgs img.is-on { opacity: 1; }
.s6k .kan__view video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1; opacity: 0; transition: opacity 0.4s; }
.s6k .kan__view video.is-on { opacity: 1; }
.s6k .kan__head { grid-column: 9 / 13; grid-row: 1; display: grid; gap: 8px; }
.s6k .kan__lead { font-size: 16px; line-height: 1.35; color: var(--cell-soft); margin: 0; }
.s6k .kan__teams { display: flex; align-items: center; gap: 8px; margin: 4px 0 0; font-size: 14px; font-weight: 600; }
.s6k .kan__teams span { padding: 4px 12px; border-radius: 999px; background: var(--c-accent); color: var(--p-on-accent); }
.s6k .kan__teams span:last-child { background: var(--c-accent-2); color: var(--p-on-accent-2); }
.s6k .kan__teams i { font-style: normal; font-weight: 400; color: var(--cell-soft); }
.s6k .kan__info { grid-column: 9 / 13; grid-row: 2; display: grid; gap: 8px; align-content: start; }
.s6k .kan__info > p:last-child { font-size: 16px; line-height: 1.4; color: var(--cell-soft); margin: 0; }
.s6k .kan__no { font-size: 14px; color: var(--cell-soft); font-variant-numeric: tabular-nums; margin: 0; }
.s6k .kan__no b { font-family: var(--font-display); font-weight: 600; color: var(--cell-ink); }
.s6k .kan__mini { grid-row: 3; padding: 16px 20px; display: grid; gap: 4px; align-content: start; }
.s6k .kan__mini:nth-of-type(4) { grid-column: 9 / 11; }
.s6k .kan__mini:nth-of-type(5) { grid-column: 11 / 13; }
.s6k .kan__val { font-family: var(--font-display); font-weight: 500; font-size: 16px; line-height: 1.24; margin: 0; }
.s6k .kan__lane { position: relative; grid-column: 1 / 13; grid-row: 4; min-height: 0; }
.s6k .kan__track { height: 100%; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); grid-template-rows: minmax(0, 1fr); gap: var(--gap); }
.s6k .kan__track li { min-width: 0; min-height: 0; }
.s6k .kan__track button { width: 100%; height: 100%; padding: 12px; border: 0; border-radius: var(--r); background: var(--p-surface); color: var(--p-ink); box-shadow: inset 0 0 0 1px var(--p-line); text-align: left; display: flex; flex-direction: column; gap: 4px; transition: background-color 0.3s, color 0.3s; }
.s6k .kan__track button b { font-family: var(--font-display); font-weight: 700; font-size: 24px; line-height: 1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; padding: 4px 4px 0; }
.s6k .kan__track button span { font-size: 12px; line-height: 1.24; font-weight: 500; padding: 0 4px; }
.s6k .kan__track button img { width: 100%; height: auto; flex: 1 1 0; min-height: 0; margin-top: 8px; object-fit: cover; border-radius: var(--r-in); }
.s6k.has-3d-b .kan__track button[aria-current="true"] img { opacity: 0; }
.s6k .kan__track button[aria-current="true"] { background: var(--c-accent); color: var(--p-on-accent); box-shadow: none; }
.s6k .kan__track button:hover { background: var(--p-surface-2); }
.s6k .kan__track button[aria-current="true"]:hover { background: var(--c-accent); }
.s6k .kan__lane canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }

@media (max-width: 1100px) {
  .s6k .kan__track button span { display: none; }
}
@media (max-width: 760px) {
  .s6k { --nav-h: 64px; --pad: 12px; --gap: 12px; --r: 20px; --cell-pad: 16px; }
  .s6k .kan { margin-top: 40px; }
  .s6k .kan.is-pinned { height: calc(100svh - var(--nav-h) + 400vh); }
  .s6k .kan__stage { min-height: 560px; }
  .s6k .kan__grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto auto 128px; }
  .s6k .kan__head { grid-column: 1 / 3; grid-row: 1; padding: 12px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 12px; }
  .s6k .kan__head .eyebrow, .s6k .kan__lead { display: none; }
  .s6k .kan__head .h-l { font-size: 16px; }
  .s6k .kan__teams { margin: 0; font-size: 12px; gap: 4px; }
  .s6k .kan__teams span { padding: 4px 8px; }
  .s6k .kan__view { grid-column: 1 / 3; grid-row: 2; }
  .s6k .kan__info { grid-column: 1 / 3; grid-row: 3; padding: 12px 16px; gap: 4px; min-height: 148px; }
  .s6k .kan__info > p:last-child { font-size: 14px; line-height: 1.35; }
  .s6k .kan__mini { grid-row: 4; padding: 8px 16px; gap: 0; }
  .s6k .kan__mini:nth-of-type(4) { grid-column: 1; }
  .s6k .kan__mini:nth-of-type(5) { grid-column: 2; }
  .s6k .kan__mini .eyebrow { font-size: 12px; }
  .s6k .kan__val { font-size: 12px; }
  .s6k .kan__lane { grid-column: 1 / 3; grid-row: 5; }
  .s6k .kan__track { gap: 4px; }
  .s6k .kan__track button { padding: 8px 0; border-radius: 12px; align-items: center; }
  .s6k .kan__track button img { display: none; }
  .s6k .kan__track button b { padding: 0; font-size: 12px; }
}
`;

// Блок «Свободный холст»: ряд плиток «Что входит», «Клиенты» и «Играем там» (артборд 1200 и 360).
// Координаты: [x, y, ширина, высота, кегль] — отдельно для компьютера (d) и телефона (m).
const zRect = (d, m) => ({ d: { x: d[0], y: d[1], w: d[2], h: d[3], fs: d[4] }, m: { x: m[0], y: m[1], w: m[2], h: m[3], fs: m[4] } });
const zShape = (name, d, m, fill, extra = {}) => ({ kind: 'shape', name, shape: 'rect', fill, radius: 20, stroke: { w: 1, color: 'line' }, ...extra, pos: zRect(d, m) });
const zText = (name, text, d, m, extra = {}) => ({ kind: 'text', name, text, font: 'head', weight: 600, lh: 1.2, align: 'left', color: 'ink', ...extra, pos: zRect(d, m) });
const zHtml = (name, code, d, m) => ({ kind: 'html', name, code, pos: zRect(d, m) });
const zImg = (name, src, alt, d, m, extra = {}) => ({ kind: 'image', name, src, alt, fit: 'contain', radius: 0, ...extra, pos: zRect(d, m) });
const CHECK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:3px"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const ticksHtml = (items, size) => `<ul style="list-style:none;margin:0;padding:0;display:grid;gap:12px;color:var(--c-ink);font-size:${size}px;line-height:1.35">${items.map((t) => `<li style="display:flex;gap:10px;align-items:flex-start">${CHECK}<span>${esc(t)}</span></li>`).join('')}</ul>`;
const chipsHtml = (items, size) => `<ul style="list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px">${items.map((t) => `<li style="padding:8px 16px;border-radius:999px;box-shadow:inset 0 0 0 1.5px color-mix(in srgb, var(--c-bg) 30%, transparent);color:var(--c-bg);font-weight:500;font-size:${size}px">${esc(t)}</li>`).join('')}</ul>`;

const INCLUDED_ELS = [
  zShape('Плитка: что входит', [0, 0, 600, 380, 16], [0, 0, 360, 440, 16], 'surface'),
  zText('Заголовок: что входит', 'Что входит в выезд', [40, 36, 520, 60, 32], [20, 20, 320, 40, 22]),
  zHtml('Список: что входит', ticksHtml(INCLUDED, 18), [40, 116, 520, 240, 18], [20, 80, 320, 340, 15]),
  zShape('Плитка: клиенты', [620, 0, 580, 380, 16], [0, 460, 360, 320, 16], 'ink'),
  zText('Заголовок: клиенты', 'С нами уже играли', [660, 36, 500, 60, 32], [20, 480, 320, 40, 22], { color: 'bg' }),
  zHtml('Список: клиенты', chipsHtml(CLIENTS, 16), [660, 116, 500, 240, 16], [20, 540, 320, 220, 14]),
  zShape('Плитка: играем там', [0, 400, 1200, 260, 16], [0, 800, 360, 360, 16], 'accent2'),
  zText('Заголовок: играем там', 'Играем там, где удобно вам', [40, 436, 620, 90, 40], [20, 820, 320, 80, 24], { color: 'on-accent2' }),
  zText('Подпись: играем там', 'Дома, в офисе, школе, ресторане, летом на улице', [40, 540, 620, 60, 18], [20, 920, 220, 60, 14], { weight: 400, color: 'on-accent2' }),
  zImg('Картинка: бурундук', IMG('m-bunny-jump.webp'), '', [900, 400, 240, 280, 16], [230, 900, 120, 250, 16]),
];

// Таблица для поиска значения цвета: в zero цвета — токены темы (ink, bg, accent2...) или hex.
const ZERO_TOKEN_FIX = (els) => els.map((el) => {
  // заголовок на плитке «клиенты» — цвет фона страницы, на акцентной плитке — текст на акценте
  if (el.color === 'on-accent2') return { ...el, color: 'onAccent2' };
  return el;
});

/* ------------------------------------------------------------------ */
/* Сборка страницы.                                                   */
/* ------------------------------------------------------------------ */

const sceneBlock = (type, props, box) => make(type, props, box);

export default {
  id: 's6-bento',
  name: 'Бенто',
  description: 'Сетка плиток разного размера с мелким радиусом и тонкими линиями; первый экран с героем, который раскрывается из плитки.',
  thumb: '../_shots/s6.jpg',
  create() {
    const project = newProject('ASTRO VR · Бенто', {
      theme: {
        palette: 'oat',
        colors: {},
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'bento',
        radius: 20,
        container: 1440,
        // Стиль варианта поверх блоков: плитки, тонкие обводки, пилюльные кнопки, крупные заголовки.
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR-праздник в Москве',
        description: 'Привозим шлемы, свои игры и оператора туда, где удобно вам. ASTRO Games, Майнкрафт VR, товары для мероприятий и калькулятор тарифов.',
      },
    });

    const blocks = [
      make('nav.bar', {
        logo: 'ASTRO VR',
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
      }, { cssClass: 's6-nav', padTop: 0, padBottom: 0, anim: 'none' }),

      // Первый экран: бенто-сетка и героиня, раскрывающаяся из ячейки (код варианта, блок «Сцена с кодом»).
      sceneBlock('misc.scene', {
        html: INTRO_HTML,
        css: INTRO_CSS,
        js: `${INTRO_IMPORTS}\n${introScene.toString()}\nintroScene(root);\n`,
        minHeight: 0,
        note: 'Первый экран: ячейки, герой и строй героев. Тексты фактов — FACTS в ../../shared/data.js, трейлер — ../shared/video/trailer.mp4.',
      }, { cssClass: 's6-sec s6-intro-box', anchor: 'top', width: 'full', padTop: 0, padBottom: 0, anim: 'none' }),

      // Что входит, клиенты и «играем там»: бенто-ряд на свободном холсте.
      {
        ...make('zero', {}, sec()),
        props: {
          height: { d: 680, m: 1160 },
          els: ZERO_TOKEN_FIX(INCLUDED_ELS),
        },
      },

      // ASTRO Games: заголовок, факты, миры, два формата.
      make('base.heading', {
        eyebrow: 'Свои игры для арены',
        title: 'ASTRO Games',
        subtitle: ASTRO_GAMES.lead,
        size: 'l',
      }, sec('astro-games')),
      make('features.numbers', {
        title: '',
        items: ASTRO_GAMES.facts.map(([k, v]) => ({ value: v, text: k })),
      }, sec()),
      make('cards.grid', {
        title: 'Шесть миров на одну арену',
        lead: '',
        items: ASTRO_GAMES.worlds.map((w) => ({
          img: IMG(w.img),
          name: w.name,
          tags: `${w.no} · ${w.genre}`,
          text: `${w.logline} ${w.facts.map(([k, v]) => `${k}: ${v}`).join('. ')}.`,
        })),
      }, sec()),
      make('features.rows', {
        title: 'Два формата под любой зал',
        items: ASTRO_GAMES.formats.map(([name, text], i) => ({
          image: IMG(['ag-arena.webp', 'ag-astro-format.webp'][i]),
          alt: name + ': схема площадки',
          title: name,
          text,
        })),
      }, sec()),

      // Галактические каникулы: герой шагает по восьми плиткам (код варианта, блок «Сцена с кодом»).
      sceneBlock('misc.scene', {
        html: KAN_HTML,
        css: KAN_CSS,
        js: `${KAN_IMPORTS}\n${kanScene.toString()}\nkanScene(root);\n`,
        minHeight: 0,
        note: 'Галактические каникулы: плитки и герой. Список игр, тексты и картинки — KANIKULY в ../../shared/data.js.',
      }, sec('kanikuly', { padTop: 0, cssClass: 's6-sec s6-kan-box' })),

      // Майнкрафт VR.
      make('base.heading', {
        eyebrow: 'Майнкрафт VR',
        title: 'Майнкрафт VR',
        subtitle: MINECRAFT.lead,
        size: 'l',
      }, sec('minecraft')),
      make('base.image', {
        src: IMG(MINECRAFT.hero),
        alt: 'Команда игроков у входа в храм джунглей',
        caption: '',
        ratio: '16:9',
        rounded: true,
      }, sec()),
      make('features.checklist', {
        title: '',
        columns: '3',
        items: MINECRAFT.facts.map(([k, v]) => ({ text: `${k}: ${v}` })),
      }, sec()),
      make('cards.grid', {
        title: 'Семь сюжетных квестов',
        lead: '',
        items: MINECRAFT.quests.map((q) => ({
          img: IMG(q.img),
          name: q.name,
          tags: `${q.genre} · ${q.players} игроков · ${q.age} · ${q.duration}`,
          text: q.logline,
        })),
      }, sec()),
      make('features.rows', {
        title: 'И три режима на победу',
        items: MINECRAFT.modes.map((m) => ({
          image: IMG(m.img),
          alt: 'Режим «' + m.name + '»',
          title: `${m.name}. ${m.subtitle}`,
          text: `${m.logline}\n${m.teams}. Раунд: ${m.round}.`,
        })),
      }, sec()),

      // VR-игры: черновой список из data.js.
      make('base.heading', {
        eyebrow: 'Известные хиты',
        title: 'VR-игры',
        subtitle: VR_GAMES.lead,
        size: 'l',
      }, sec('vr-games')),
      make('cards.list', {
        title: '',
        lead: '',
        note: VR_GAMES.draft ? VR_GAMES.draftNote : '',
        items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
      }, sec()),

      // Товары.
      make('base.heading', {
        eyebrow: 'Кроме выезда',
        title: 'Товары',
        subtitle: PRODUCTS.lead,
        size: 'l',
      }, sec('products')),
      make('shop.products', {}, sec()),

      // Калькулятор тарифов.
      make('price.calc', {
        title: 'Калькулятор тарифов',
        note: 'Цена «от» указана за два часа, точную сумму посчитает менеджер',
      }, sec('calc')),

      // Статьи, вопросы и агентствам.
      make('blog.feed', {
        title: 'Статьи',
        lead: '',
        items: ARTICLES.map((a) => ({ date: dateRu(a.date), title: a.title, text: a.text, url: a.url })),
      }, sec('articles')),
      make('fun.faq', {
        title: 'Частые вопросы',
        items: FAQ.map(([question, answer]) => ({ question, answer })),
        openFirst: false,
        single: true,
      }, sec()),
      make('cta.band', {
        title: PARTNERS.title,
        text: PARTNERS.text,
        buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'primary', target: '_blank' }],
      }, sec()),

      // Подвал.
      make('footer.columns', {
        brandName: 'ASTRO VR',
        brandText: BRAND.slogan,
        columns: [
          { title: 'Связь', links: [
            { label: BRAND.phone, href: BRAND.phoneHref, target: '' },
            { label: 'Telegram', href: BRAND.telegram, target: '_blank' },
            { label: 'MAX', href: BRAND.max, target: '_blank' },
          ] },
          { title: 'Документы', links: BRAND.legal.map(([label, href]) => ({ label, href, target: '_blank' })) },
        ],
        copyright: BRAND.copyright,
      }, { cssClass: 's6-sec s6-foot', anchor: 'contacts', padTop: 56, padBottom: 48, anim: 'none' }),
    ];

    const page = newPage('Главная', '');
    page.seo = { title: project.site.title, description: project.site.description };
    page.blocks = blocks;
    project.pages = [page];
    return project;
  },
};

// Стиль варианта поверх блоков: плитки с тонкой обводкой, пилюльные кнопки, крупные заголовки, цветные ступени.
const SKIN_CSS = `
/* ---------- Основа: фон страницы, крупные заголовки, сетка-«бенто» ---------- */
.s6-sec .t-h2, .s6-sec h2 { font-family: var(--font-head); font-weight: 600; letter-spacing: -0.02em; line-height: 1.04; }
.s6-sec .t-eyebrow { font-size: 14px; font-weight: 500; color: var(--c-soft); letter-spacing: 0; text-transform: none; }
.s6-sec { padding-top: 56px; }

/* ---------- Шапка: тонкая пилюля на фоне страницы ---------- */
.b-nav-bar { background: var(--c-bg); }
.b-nav-bar__bar { margin: 8px auto 0; width: min(1440px, calc(100vw - 24px)); border-radius: 16px; background: var(--c-surface); box-shadow: inset 0 0 0 1px var(--c-line); }
.b-nav-bar__logo { font-family: var(--font-head); font-weight: 700; }
.b-nav-bar .btn { border-radius: 12px; }

/* ---------- Кнопки: плотные, скругление 12px ---------- */
.s6-sec .btn, .s6-sec .btn--primary { border-radius: 12px; box-shadow: none; }
.s6-sec .btn--primary { background: var(--c-accent); color: var(--c-on-accent); }
.s6-sec .btn--outline { border-radius: 12px; }

/* ---------- Карточки-плитки: поверхность, тонкая линия, без теней ---------- */
.b-cards-grid .card, .b-cards-list .card, .b-features-rows .card, .b-blog-feed__item, .b-shop-products__item {
  background: var(--c-surface); border: 1px solid var(--c-line); border-radius: 20px; box-shadow: none;
}
.b-cards-grid img, .b-features-rows img, .b-media-image img, .b-shop-products__item img { border-radius: 12px; }
.b-features-checklist__item, .b-features-numbers__item {
  background: var(--c-surface); border: 1px solid var(--c-line); border-radius: 20px; box-shadow: none;
}
/* цифры: плитки чередуют акцент, светлую, акцент 2 и тёмную (как ячейки варианта) */
.b-features-numbers__item:nth-child(4n+1) { background: var(--c-accent); color: var(--c-on-accent); border-color: transparent; }
.b-features-numbers__item:nth-child(4n+3) { background: var(--c-accent-2); color: var(--c-on-accent-2); border-color: transparent; }
.b-features-numbers__item:nth-child(4n+4) { background: var(--c-ink); color: var(--c-bg); border-color: transparent; }
/* в цветных плитках цифра и подпись берут цвет плитки (у блока они прибиты к --c-ink и --c-soft) */
.b-features-numbers__item:not(:nth-child(4n+2)) .b-features-numbers__value { color: inherit; }
.b-features-numbers__item:not(:nth-child(4n+2)) .b-features-numbers__text { color: inherit; opacity: 0.78; }
.b-features-numbers__value { font-family: var(--font-head); font-weight: 700; letter-spacing: -0.03em; }

/* ---------- Калькулятор и подвал ---------- */
.b-price-calc { background: var(--c-surface); border: 1px solid var(--c-line); border-radius: 20px; box-shadow: none; padding: 28px; }
.b-footer-columns { background: var(--c-surface); border-radius: 20px; margin: 0 16px 24px; }
.b-footer-columns .b-footer-columns__brand { font-family: var(--font-head); font-weight: 600; }

/* ---------- Ряд плиток на свободном холсте: тонкие обводки, без теней ---------- */
.s6-sec .b-zero { border-radius: 20px; }

/* ---------- Сцены: рамки закреплённых секций ---------- */
.blk.s6-intro-box, .blk.s6-kan-box { overflow: clip; }

@media (prefers-reduced-motion: reduce) {
  .s6-sec * { animation: none !important; transition: none !important; }
}
`;
