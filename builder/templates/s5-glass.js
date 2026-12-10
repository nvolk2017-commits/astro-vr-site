// Шаблон «Жидкое стекло» (вариант s5-glass): перенос в блоки конструктора.
// Порядок разделов и контент — как в варианте; тексты и цифры — из ../../shared/data.js.
// Стеклянные панели — класс .s5-glass (skinCss). Сцены на прокрутке перенесены блоками «Сцена с кодом» (misc.scene):
// первый экран с ходьбой героя между панелями, миры ASTRO Games, линза «Галактических каникул»,
// ленту квестов Майнкрафт VR, поиск VR-игр и четырёх героев в подвале. Код варианта (main.js) приведён к виду,
// который работает внутри блока: всё ищется от root, герои на одном холсте каждой сцены.
// Цвета только через переменные темы (--c-*), поэтому смена палитры в настройках перекрашивает шаблон.

import {
  BRAND, NAV, FACTS, INCLUDED, CLIENTS, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS,
  ARTICLES, PARTNERS, FAQ,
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

// Раздел варианта: класс для стиля в skinCss, якорь для меню, фон — картинка из игры с затемнением.
const sec = (anchor = '', bg = null, extra = {}) => ({
  cssClass: 's5-sec', anchor, padTop: 96, padBottom: 0, anim: 'none',
  ...(bg ? { bg: { kind: 'image', color: '', color2: '', angle: 180, src: I(bg[0]), overlay: bg[1] } } : {}),
  ...extra,
});
// Сцена на всю ширину без отступов: своя высота задаётся кодом сцены.
const sceneBox = (anchor = '', bg = null, cls = 's5-sec') => sec(anchor, bg, { cssClass: cls, padTop: 0, padBottom: 0, width: 'full' });

/* ================================================================== */
/* Разметка сцен: собирается из данных (data.js) один раз при загрузке шаблона. */
/* ================================================================== */

const WORLDS = ASTRO_GAMES.worlds;
const GAMES = KANIKULY.games;
const QUESTS = MINECRAFT.quests;
const GENRES = [...new Set(VR_GAMES.list.map((g) => g.genre))];

// Первый экран: панели с текстом слева и справа, герой между ними, полоска фактов внизу.
const TOP_HTML = `
<div class="s5-scene s5-top" data-mode="flow">
  <div class="s5-top__pin">
    <canvas class="s5-canvas" aria-hidden="true"></canvas>
    <div class="s5-top__a s5-glass">
      <p class="s5-eyebrow">Выездной VR в ${esc(BRAND.city)}</p>
      <h1 class="s5-h1">Привозим VR-праздник туда, где удобно вам</h1>
      <p class="s5-lead">${esc(BRAND.about)}</p>
      <div class="s5-row">
        <a class="btn" href="#calc">Рассчитать праздник</a>
        <a class="btn btn--outline" href="#trailer">Смотреть трейлер</a>
      </div>
    </div>
    <div class="s5-spot s5-top__spot" data-hero="cat"><img src="${I('m-cat-front.webp')}" alt="Кошка, герой игр ASTRO VR" width="461" height="1300"></div>
    <div class="s5-top__b s5-glass">
      <h2 class="s5-h4">Что входит в выезд</h2>
      <ul class="s5-ticks">${INCLUDED.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="s5-note">С нами уже играли: ${esc(CLIENTS.join(', '))}</p>
    </div>
    <dl class="s5-facts s5-glass">${FACTS.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl>
  </div>
</div>`;

// Миры ASTRO Games: список миров слева, карточка мира справа; фон сменяется вместе с выбранным миром.
const WORLDS_HTML = `
<div class="s5-scene s5-worlds" data-mode="flow">
  <div class="s5-worlds__pin">
    <div class="s5-worlds__bg" aria-hidden="true">${WORLDS.map((w, i) => `<img class="${i ? '' : 'is-on'}" src="${I(w.img)}" alt="" loading="lazy">`).join('')}</div>
    <div class="s5-worlds__list s5-glass">
      <h3 class="s5-h3">Шесть миров на выбор</h3>
      <div class="s5-tabs" role="tablist" aria-label="Миры ASTRO Games" aria-orientation="vertical">${WORLDS.map((w, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><b>${esc(w.name)}</b><small>${esc(w.genre)}</small></button>`).join('')}</div>
    </div>
    <div class="s5-worlds__cards">${WORLDS.map((w, i) => `
      <article class="s5-card s5-glass"${i ? ' hidden' : ''}>
        <header><span class="s5-no">${w.no} из ${String(WORLDS.length).padStart(2, '0')}</span><span class="s5-chip">${esc(w.genre)}</span></header>
        <h3 class="s5-h3">${esc(w.name)}</h3>
        <p>${esc(w.logline)}</p>
        <dl class="s5-kv">${w.facts.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <p class="s5-prog"><b>В программе</b>${w.program.map(esc).join(' · ')}</p>
      </article>`).join('')}</div>
  </div>
</div>`;

// Галактические каникулы: арт игры с линзой, карточка игры, полоса выбора и герой-пришелец.
const KAN_HTML = `
<div class="s5-scene s5-kan" data-mode="flow">
  <div class="s5-kan__pin">
    <canvas class="s5-canvas" aria-hidden="true"></canvas>
    <figure class="s5-kan__art">
      ${GAMES.map((g, i) => `<img class="${i ? '' : 'is-on'}" src="${I(g.img)}" alt="Игра «${esc(g.name)}»" width="1600" height="900" loading="lazy">`).join('')}
      <div class="s5-lens" aria-hidden="true"><i></i></div>
    </figure>
    <div class="s5-kan__card s5-glass">${GAMES.map((g, i) => `
      <article${i ? ' hidden' : ''}>
        <header><span class="s5-no">${g.no} из ${GAMES.length}</span><span class="s5-chip">${esc(g.place)}</span></header>
        <h3 class="s5-h3">${esc(g.name)}</h3>
        <p>${esc(g.rule)}</p>
        <dl class="s5-kv"><div><dt>Навык</dt><dd>${esc(g.skill)}</dd></div><div><dt>Сюрприз</dt><dd>${esc(g.twist)}</dd></div></dl>
      </article>`).join('')}</div>
    <div class="s5-spot s5-kan__spot" data-hero="alien"><img src="${I('m-alien-pose.webp')}" alt="" loading="lazy"></div>
    <div class="s5-rail s5-glass" role="tablist" aria-label="Игры">${GAMES.map((g, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><img src="${I(g.thumb)}" alt="" width="800" height="451" loading="lazy"><span>${g.no}</span></button>`).join('')}</div>
  </div>
</div>`;

// Майнкрафт VR: семь квестов едут горизонтально, герой-осьминог идёт вдоль них.
const MC_HTML = `
<div class="s5-scene s5-mc" data-mode="flow">
  <div class="s5-mc__pin">
    <canvas class="s5-canvas" aria-hidden="true"></canvas>
    <h3 class="s5-mc__title s5-glass">Семь сюжетных квестов</h3>
    <div class="s5-mc__view" tabindex="0" role="group" aria-label="Квесты, листаются по горизонтали">
      <ol class="s5-mc__track">${QUESTS.map((q, i) => `
        <li class="s5-qcard s5-glass">
          <img src="${I(q.img)}" alt="Квест «${esc(q.name)}»" width="1600" height="900" loading="lazy">
          <span class="s5-no">Квест ${i + 1} из ${QUESTS.length}</span>
          <h4>${esc(q.name)}</h4>
          <p>${esc(q.logline)}</p>
          <div class="s5-chips"><span class="s5-chip">${esc(q.genre)}</span><span class="s5-chip">${esc(q.players)} игроков</span><span class="s5-chip">${esc(q.age)}</span><span class="s5-chip">${esc(q.duration)}</span></div>
        </li>`).join('')}</ol>
    </div>
    <div class="s5-spot s5-mc__spot" data-hero="octopus"><img src="${I('m-octopus-front.webp')}" alt="" loading="lazy"></div>
  </div>
</div>`;

// VR-игры: строка поиска, фильтр по жанру и список. Поиск работает в самом блоке.
const VR_HTML = `
<div class="s5-scene s5-vr s5-glass">
  ${VR_GAMES.draft ? `<p class="s5-draft"><b>Черновик</b>${esc(VR_GAMES.draftNote)}</p>` : ''}
  <div class="s5-finder">
    <label class="s5-finder__field"><span class="s5-sr">Найти игру по названию</span><input type="search" placeholder="Название игры" autocomplete="off"></label>
    <div class="s5-chips" role="group" aria-label="Жанр">${['', ...GENRES].map((g) => `<button type="button" data-g="${esc(g)}" aria-pressed="${g === ''}">${g ? esc(g) : 'Все жанры'}</button>`).join('')}</div>
  </div>
  <p class="s5-count" aria-live="polite"></p>
  <ul class="s5-vr__list">${VR_GAMES.list.map((g) => `<li data-genre="${esc(g.genre)}" data-name="${esc(g.name)}"><b>${esc(g.name)}</b><span>${esc(g.genre)}</span></li>`).join('')}</ul>
  <p class="s5-vr__empty" hidden>Такой игры в списке нет. Сотрите название или выберите «Все жанры»</p>
</div>`;

// Подвал: четыре героя поворачиваются к гостю, когда подвал доходит до экрана.
const FOOT_HTML = `
<div class="s5-scene s5-foot" data-mode="flow">
  <div class="s5-foot__pin">
    <canvas class="s5-canvas" aria-hidden="true"></canvas>
    <div class="s5-foot__heroes">
      <div class="s5-spot" data-hero="cat"><img src="${I('m-cat-jump.webp')}" alt="" loading="lazy"></div>
      <div class="s5-spot" data-hero="alien"><img src="${I('m-alien-front.webp')}" alt="" loading="lazy"></div>
      <div class="s5-spot" data-hero="octopus"><img src="${I('m-octopus-pose.webp')}" alt="" loading="lazy"></div>
      <div class="s5-spot" data-hero="bunny"><img src="${I('m-bunny-front.webp')}" alt="" loading="lazy"></div>
    </div>
  </div>
</div>`;

/* ================================================================== */
/* Код сцен. Каждая функция получает root (элемент .b-scene__root) и работает только внутри него.        */
/* Перед кодом сцены в модуль добавляются импорты, общие помощники и вызов функции.                      */
/* Пути ../shared/… в коде верны на холсте; при выгрузке сборщик меняет их на shared/….                  */
/* ================================================================== */

const SCENE_IMPORTS = `import { HeroStage } from '../shared/hero3d.js';
import { clamp, lerp, easeOut, easeInOut, reduced, onScroll, refresh, absTop, viewProgress } from '../shared/scroll.js';
`;

// Холст с героями: одна сцена — один холст. Без WebGL возвращается null, остаются картинки героев.
function s5Boot(canvas, ids) {
  let stage = null;
  try {
    stage = new HeroStage(canvas, { fov: 26, distance: 2 / (2 * Math.tan((13 * Math.PI) / 180)), camY: 1, lookY: 1, shadow: '#000000', shadowOpacity: 0.36 });
  } catch (e) {
    return null;
  }
  const H = {};
  ids.forEach((id) => { stage.add(id, { visible: false }).then((h) => { H[id] = h; refresh(); }).catch(() => {}); });
  canvas.addEventListener('hero:drawn', () => refresh());
  try { stage.setRim(getComputedStyle(canvas).getPropertyValue('--c-accent').trim() || '#ffffff', 1.7); } catch (e) { /* контровой свет не обязателен */ }
  return { stage, H };
}

// Герой ставится по прямоугольнику его места (spot) в разметке: высота места — высота героя.
function s5Place(canvas, h, spot, yaw, walk) {
  if (!h) return;
  const c = canvas.getBoundingClientRect(), r = spot.getBoundingClientRect();
  const ch = canvas.clientHeight || 1, cw = canvas.clientWidth || 1, k = 2 / ch;
  h.visible = r.height > 40 && !(r.bottom < c.top - 40 || r.top > c.bottom + 40 || r.right < c.left - r.width || r.left > c.right + r.width);
  if (!h.visible) return;
  h.scale = r.height * k;
  h.x = (r.left + r.width / 2 - c.left - cw / 2) * k;
  h.y = (ch - (r.bottom - c.top)) * k;
  h.yaw = yaw;
  h.walk = walk;
  spot.classList.toggle('is-3d', !!h.drawn);
}

// Когда блок убрали с холста (правка, перезагрузка), сцена освобождает свои подписки.
function s5Life(root, done) {
  const t = setInterval(() => { if (!root.isConnected) { clearInterval(t); done(); } }, 1000);
}

// Первый экран: панели по бокам, герой идёт из-под правой панели в просвет между панелями.
function s5Top(root) {
  const top = root.querySelector('.s5-top');
  const canvas = top.querySelector('canvas');
  const a = top.querySelector('.s5-top__a'), b = top.querySelector('.s5-top__b');
  const spot = top.querySelector('.s5-top__spot');
  const mq = matchMedia('(min-width: 900px) and (min-height: 620px)');
  const S = s5Boot(canvas, ['cat']);
  const M = { top: 0, h: 0, x0: 0, x1: 0 };
  let mode = 'flow';

  function layout() {
    mode = !reduced && mq.matches ? 'pin' : 'flow';
    top.dataset.mode = mode;
    top.style.height = mode === 'pin' ? '250vh' : '';
    M.top = absTop(top);
    M.h = top.offsetHeight;
    // путь героя: из-под правой панели в просвет между панелями
    const pad = a.offsetLeft;
    const bLeft = innerWidth - pad - b.offsetWidth;
    M.x0 = bLeft + b.offsetWidth * 0.5;
    M.x1 = (pad + a.offsetWidth + bLeft) / 2;
    refresh();
  }

  function frame(y, vh) {
    let yaw, walk;
    if (mode === 'pin') {
      const p = clamp((y - M.top) / (M.h - vh));
      top.style.setProperty('--p', p.toFixed(4));
      top.style.setProperty('--b', easeOut(clamp((p - 0.04) / 0.5)).toFixed(4));
      const w = easeInOut(clamp((p - 0.08) / 0.62));
      const x = lerp(M.x0, M.x1, w);
      top.style.setProperty('--x', x.toFixed(1));
      const tin = easeInOut(clamp(w / 0.14)), tout = easeInOut(clamp((w - 0.8) / 0.2));
      yaw = lerp(lerp(-0.3, -1.25, tin), 0.12, tout) + clamp((p - 0.72) / 0.28) * 0.35;
      walk = (M.x0 - x) / (spot.offsetHeight * 0.8);
    } else {
      yaw = lerp(-0.7, 0.45, viewProgress(spot, y, vh));
      walk = 0;
    }
    if (S) { s5Place(canvas, S.H.cat, spot, yaw, walk); S.stage.touch(); }
  }

  const off = onScroll(frame);
  let rz = 0;
  const later = () => { clearTimeout(rz); rz = setTimeout(layout, 120); };
  addEventListener('resize', later);
  addEventListener('load', layout);
  mq.addEventListener('change', layout);
  s5Life(root, () => { off(); removeEventListener('resize', later); if (S) S.stage.dispose(); });
  layout();
}

// Миры ASTRO Games: в закреплённом режиме прокрутка выбирает мир, на узком экране мир выбирается кликом.
function s5Worlds(root) {
  const box = root.querySelector('.s5-worlds');
  const imgs = [...box.querySelectorAll('.s5-worlds__bg img')];
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const cards = [...box.querySelectorAll('.s5-worlds__cards > article')];
  const mq = matchMedia('(min-width: 900px) and (min-height: 620px)');
  const n = tabs.length;
  const M = { top: 0, h: 0 };
  let mode = 'flow', cur = -1;

  function show(i) {
    if (i === cur) return;
    cur = i;
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    cards.forEach((c, k) => { c.hidden = k !== i; });
    imgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
  }
  function layout() {
    mode = !reduced && mq.matches ? 'pin' : 'flow';
    box.dataset.mode = mode;
    box.style.height = mode === 'pin' ? '520vh' : '';
    M.top = absTop(box);
    M.h = box.offsetHeight;
    refresh();
  }
  tabs.forEach((b, i) => b.addEventListener('click', () => {
    if (mode === 'pin') scrollTo({ top: M.top + ((i + 0.5) / n) * (M.h - innerHeight), behavior: reduced ? 'auto' : 'smooth' });
    else show(i);
  }));
  box.querySelector('.s5-tabs').addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const k = (cur + d + n) % n;
    tabs[k].click();
    tabs[k].focus();
  });
  const off = onScroll((y, vh) => {
    if (mode === 'pin') show(Math.min(n - 1, Math.floor(clamp((y - M.top) / (M.h - vh)) * n)));
  });
  let rz = 0;
  const later = () => { clearTimeout(rz); rz = setTimeout(layout, 120); };
  addEventListener('resize', later);
  addEventListener('load', layout);
  mq.addEventListener('change', layout);
  s5Life(root, () => { off(); removeEventListener('resize', later); });
  show(0);
  layout();
}

// Галактические каникулы: линза едет по арту игры, полоса выбора переключает игры, герой-пришелец кружится.
function s5Kan(root) {
  const box = root.querySelector('.s5-kan');
  const canvas = box.querySelector('canvas');
  const art = box.querySelector('.s5-kan__art');
  const imgs = [...art.querySelectorAll('img')];
  const lens = art.querySelector('.s5-lens');
  const spot = box.querySelector('.s5-kan__spot');
  const cards = [...box.querySelectorAll('.s5-kan__card > article')];
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const n = tabs.length;
  const mq = matchMedia('(min-width: 900px) and (min-height: 620px)');
  const S = s5Boot(canvas, ['alien']);
  const M = { top: 0, h: 0 };
  let mode = 'flow', cur = -1;

  function show(i) {
    if (i === cur) return;
    cur = i;
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    cards.forEach((c, k) => { c.hidden = k !== i; });
    imgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
    lens.style.backgroundImage = `url("${imgs[i].getAttribute('src')}")`;
  }
  function lensAt(t) {
    const W = art.clientWidth, H = art.clientHeight, r = lens.offsetWidth / 2, z = 2.1;
    if (!W) return;
    const cx = lerp(0.16, 0.84, t) * W;
    const cy = (0.5 + 0.2 * Math.sin(t * Math.PI * 2 + cur * 1.3)) * H;
    lens.style.transform = `translate3d(${(cx - r).toFixed(1)}px, ${(cy - r).toFixed(1)}px, 0)`;
    lens.style.backgroundSize = `${W * z}px ${H * z}px`;
    lens.style.backgroundPosition = `${(r - cx * z).toFixed(1)}px ${(r - cy * z).toFixed(1)}px`;
  }
  function layout() {
    mode = !reduced && mq.matches ? 'pin' : 'flow';
    box.dataset.mode = mode;
    box.style.height = mode === 'pin' ? '620vh' : '';
    M.top = absTop(box);
    M.h = box.offsetHeight;
    refresh();
  }
  tabs.forEach((b, i) => b.addEventListener('click', () => {
    if (mode === 'pin') scrollTo({ top: M.top + ((i + 0.5) / n) * (M.h - innerHeight), behavior: reduced ? 'auto' : 'smooth' });
    else show(i);
  }));
  box.querySelector('.s5-rail').addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const k = (cur + d + n) % n;
    tabs[k].click();
    tabs[k].focus();
  });
  const off = onScroll((y, vh) => {
    if (mode === 'pin') {
      const pos = clamp((y - M.top) / (M.h - vh)) * n;
      const i = Math.min(n - 1, Math.floor(pos)), t = clamp(pos - i);
      show(i);
      lensAt(t);
      const g = clamp(t / 0.4);
      if (S) s5Place(canvas, S.H.alien, spot, -0.3 + Math.PI * 2 * easeInOut(g), g * 2);
    } else {
      lensAt(reduced ? 0.5 : viewProgress(art, y, vh));
    }
    if (S) S.stage.touch();
  });
  let rz = 0;
  const later = () => { clearTimeout(rz); rz = setTimeout(layout, 120); };
  addEventListener('resize', later);
  addEventListener('load', layout);
  mq.addEventListener('change', layout);
  s5Life(root, () => { off(); removeEventListener('resize', later); if (S) S.stage.dispose(); });
  show(0);
  layout();
}

// Майнкрафт VR: карточки квестов проезжают по горизонтали, осьминог идёт вдоль них.
function s5Mc(root) {
  const box = root.querySelector('.s5-mc');
  const canvas = box.querySelector('canvas');
  const track = box.querySelector('.s5-mc__track');
  const spot = box.querySelector('.s5-mc__spot');
  const mq = matchMedia('(min-width: 900px) and (min-height: 620px)');
  const S = s5Boot(canvas, ['octopus']);
  const M = { top: 0, h: 0, travel: 0 };
  let mode = 'flow';

  function layout() {
    mode = !reduced && mq.matches ? 'pin' : 'flow';
    box.dataset.mode = mode;
    track.style.transform = '';
    M.travel = mode === 'pin' ? Math.max(0, track.scrollWidth - innerWidth) : 0;
    box.style.height = mode === 'pin' ? innerHeight + M.travel + 'px' : '';
    M.top = absTop(box);
    M.h = box.offsetHeight;
    refresh();
  }
  const off = onScroll((y, vh) => {
    let yaw, walk;
    if (mode === 'pin') {
      const p = clamp((y - M.top) / (M.h - vh));
      track.style.transform = `translate3d(${(-p * M.travel).toFixed(1)}px, 0, 0)`;
      yaw = lerp(0.5, 1.05, easeInOut(clamp(p / 0.06))) - easeInOut(clamp((p - 0.94) / 0.06)) * 0.9;
      walk = (p * M.travel) / (spot.offsetHeight * 0.8);
    } else {
      yaw = lerp(0.6, -0.6, viewProgress(spot, y, vh));
      walk = 0;
    }
    if (S) { s5Place(canvas, S.H.octopus, spot, yaw, walk); S.stage.touch(); }
  });
  let rz = 0;
  const later = () => { clearTimeout(rz); rz = setTimeout(layout, 120); };
  addEventListener('resize', later);
  addEventListener('load', layout);
  mq.addEventListener('change', layout);
  s5Life(root, () => { off(); removeEventListener('resize', later); if (S) S.stage.dispose(); });
  layout();
}

// VR-игры: поиск по названию и фильтр по жанру.
function s5Vr(root) {
  const box = root.querySelector('.s5-vr');
  const input = box.querySelector('input');
  const chips = [...box.querySelectorAll('[data-g]')];
  const items = [...box.querySelectorAll('.s5-vr__list > li')];
  const count = box.querySelector('.s5-count');
  const empty = box.querySelector('.s5-vr__empty');
  let genre = '';
  function render() {
    const q = input.value.trim().toLowerCase();
    let n = 0;
    items.forEach((li) => {
      const ok = (!genre || li.dataset.genre === genre) && (!q || li.dataset.name.toLowerCase().includes(q));
      li.hidden = !ok;
      if (ok) n++;
    });
    empty.hidden = n > 0;
    const word = n % 10 === 1 && n % 100 !== 11 ? 'игра' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'игры' : 'игр';
    count.textContent = `${n} ${word} из ${items.length}`;
  }
  chips.forEach((b) => b.addEventListener('click', () => {
    genre = b.dataset.g;
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  }));
  input.addEventListener('input', render);
  render();
}

// Подвал: герои смотрят на гостя, когда подвал входит в экран.
function s5Foot(root) {
  const box = root.querySelector('.s5-foot');
  const canvas = box.querySelector('canvas');
  const spots = [...box.querySelectorAll('.s5-spot')];
  const S = s5Boot(canvas, spots.map((s) => s.dataset.hero));
  const YAW = [0.34, 0.14, -0.14, -0.34];
  const off = onScroll((y, vh) => {
    const fp = reduced ? 1 : easeOut(clamp(viewProgress(box, y, vh) * 2.4));
    spots.forEach((s, i) => {
      const yaw = YAW[i] + (1 - fp) * Math.PI * (i < 2 ? 1 : -1);
      const walk = (1 - fp) * 1.5;
      if (S) s5Place(canvas, S.H[s.dataset.hero], s, yaw, walk);
    });
    if (S) S.stage.touch();
  });
  s5Life(root, () => { off(); if (S) S.stage.dispose(); });
}

// Код сцены = импорты + помощники + функция сцены + её вызов.
const SCENE_HELPERS = [s5Boot, s5Place, s5Life].map((f) => f.toString()).join('\n');
const sceneJs = (fn) => `${SCENE_IMPORTS}\n${SCENE_HELPERS}\n${fn.toString()}\n${fn.name}(root);\n`;

/* ================================================================== */
/* Стили сцен (раскладка). Внешний вид — в SKIN_CSS.                                                    */
/* ================================================================== */

const COMMON_LAYOUT = `
.s5-scene { position: relative; width: 100%; }
.s5-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
.s5-spot { pointer-events: none; }
.s5-spot img { display: block; width: 100%; height: 100%; object-fit: contain; object-position: bottom; }
.s5-spot.is-3d img { display: none; }
.s5-scene [hidden] { display: none !important; }
.s5-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
`;

const TOP_CSS = `
.s5-top__pin { position: relative; display: grid; gap: 16px; padding: 120px var(--gutter, 20px) 32px; }
.s5-top__pin > :not(.s5-canvas) { position: relative; z-index: 1; }
.s5-top__a, .s5-top__b { padding: clamp(24px, 2.6vw, 40px); display: grid; gap: 20px; align-content: start; }
.s5-top__a .s5-lead { max-width: 44ch; }
.s5-top__spot { height: 58vh; width: min(72vw, 320px); margin: 0 auto; }
.s5-top__b { margin-top: -18vh; }
.s5-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0; padding: 8px; margin: 0; }
.s5-facts > div { padding: 12px 16px; }
.s5-facts dt { font-family: var(--font-head); font-weight: 600; font-size: clamp(20px, 2.2vw, 28px); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.s5-facts dd { margin: 0; font-size: 14px; color: var(--c-soft); }
@media (min-width: 900px) {
  .s5-facts { grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 12px 16px; }
  .s5-facts > div + div { box-shadow: inset 1px 0 0 var(--c-line); }
  .s5-top[data-mode="flow"] .s5-top__pin { grid-template-columns: minmax(0, 1.2fr) minmax(200px, 0.7fr) minmax(0, 1fr); align-items: start; }
  .s5-top[data-mode="flow"] .s5-top__spot { height: 64vh; width: 100%; }
  .s5-top[data-mode="flow"] .s5-top__b { margin-top: 0; }
  .s5-top[data-mode="flow"] .s5-facts { grid-column: 1 / -1; grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
.s5-top[data-mode="pin"] { height: 250vh; }
.s5-top[data-mode="pin"] .s5-top__pin { position: sticky; top: 0; height: 100vh; overflow: hidden; display: block; padding: 0; }
.s5-top[data-mode="pin"] .s5-top__a { position: absolute; left: var(--gutter, 20px); top: 120px; width: min(42vw, 640px); transform: translate3d(0, calc(var(--p, 0) * -20px), 0); }
.s5-top[data-mode="pin"] .s5-top__b { position: absolute; right: var(--gutter, 20px); top: 120px; width: min(27vw, 400px); margin: 0; transform: translate3d(calc((1 - var(--b, 0)) * (100% + var(--gutter, 20px) + 32px)), 0, 0); }
.s5-top[data-mode="pin"] .s5-top__spot { position: absolute; top: 13vh; bottom: 116px; left: 0; width: 24vw; height: auto; margin: 0; transform: translate3d(calc(var(--x, 1000) * 1px - 50%), 0, 0); }
.s5-top[data-mode="pin"] .s5-facts { position: absolute; left: max(var(--gutter, 20px), 256px); right: var(--gutter, 20px); bottom: 24px; }
`;

const WORLDS_CSS = `
.s5-worlds__pin { position: relative; display: grid; gap: 16px; padding: 48px var(--gutter, 20px) 0; }
.s5-worlds__bg { position: absolute; inset: 0; z-index: 0; overflow: hidden; }
.s5-worlds__bg img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.9s ease; }
.s5-worlds__bg img.is-on { opacity: 1; }
.s5-worlds__list, .s5-worlds__cards { position: relative; z-index: 1; }
.s5-worlds__list { padding: 20px; display: grid; gap: 16px; align-content: start; }
.s5-tabs { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; }
.s5-tabs button { flex: none; display: grid; gap: 2px; padding: 10px 16px; border: 0; border-radius: 16px; background: none; text-align: left; color: var(--c-soft); cursor: pointer; font: inherit; }
.s5-tabs button b { font-family: var(--font-head); font-weight: 600; font-size: 15px; white-space: nowrap; }
.s5-tabs button small { font-size: 13px; white-space: nowrap; }
.s5-card { padding: clamp(24px, 2.4vw, 36px); display: grid; gap: 16px; align-content: start; }
.s5-card header { display: flex; align-items: center; gap: 12px; }
.s5-card p { margin: 0; }
.s5-prog { font-size: 14px; line-height: 1.5; }
.s5-prog b { display: block; margin-bottom: 4px; }
.s5-kv { display: grid; gap: 0; margin: 0; }
.s5-kv > div { display: grid; grid-template-columns: 96px 1fr; gap: 16px; padding: 10px 0; font-size: 15px; }
.s5-kv dd { margin: 0; font-weight: 600; }
@media (max-width: 899px) {
  .s5-worlds__cards { margin-top: 8px; }
}
@media (min-width: 900px) {
  .s5-worlds[data-mode="flow"] .s5-worlds__pin { grid-template-columns: 340px minmax(0, 1fr); align-items: start; }
  .s5-worlds[data-mode="flow"] .s5-worlds__cards { grid-column: 2; }
  .s5-worlds[data-mode="flow"] .s5-tabs { flex-direction: column; overflow: visible; }
}
.s5-worlds[data-mode="pin"] { height: 520vh; }
.s5-worlds[data-mode="pin"] .s5-worlds__pin { position: sticky; top: 0; height: 100vh; overflow: hidden; display: block; padding: 0; }
.s5-worlds[data-mode="pin"] .s5-tabs { flex-direction: column; overflow: visible; }
.s5-worlds[data-mode="pin"] .s5-worlds__list { position: absolute; left: var(--gutter, 20px); top: 50%; width: 340px; transform: translateY(-46%); }
.s5-worlds[data-mode="pin"] .s5-worlds__cards { position: absolute; right: var(--gutter, 20px); bottom: 40px; width: min(34vw, 460px); max-height: calc(100vh - 160px); overflow: auto; }
`;

const KAN_CSS = `
.s5-kan { --art-w: 100%; }
.s5-kan__pin { position: relative; display: grid; gap: 16px; padding: 16px var(--gutter, 20px) 0; }
.s5-kan__pin > :not(.s5-canvas) { position: relative; z-index: 1; }
.s5-kan__art { position: relative; width: var(--art-w); aspect-ratio: 16 / 9; margin: 0; border-radius: 28px; overflow: hidden; }
.s5-kan__art > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.6s ease; }
.s5-kan__art > img.is-on { opacity: 1; }
.s5-lens { position: absolute; left: 0; top: 0; z-index: 2; width: clamp(120px, 15vw, 220px); height: clamp(120px, 15vw, 220px); border-radius: 50%; background-repeat: no-repeat; will-change: transform, background-position; pointer-events: none; }
.s5-lens i { position: absolute; inset: 9%; border-radius: 50%; }
.s5-kan__card { padding: clamp(24px, 2.4vw, 36px); display: grid; gap: 14px; align-content: start; }
.s5-kan__card header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.s5-kan__card p { margin: 0; }
.s5-kan__spot { display: none; }
.s5-rail { display: flex; gap: 4px; padding: 8px; overflow-x: auto; scrollbar-width: none; }
.s5-rail button { flex: 1 0 76px; display: grid; gap: 6px; padding: 6px; border: 0; border-radius: 16px; background: none; text-align: left; cursor: pointer; font: inherit; }
.s5-rail img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 10px; }
.s5-rail span { font-size: 12px; font-weight: 600; padding: 0 2px; }
@media (min-width: 900px) {
  .s5-kan[data-mode="flow"] .s5-kan__pin { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); align-items: start; }
  .s5-kan[data-mode="flow"] .s5-rail { grid-column: 1 / -1; }
}
.s5-kan[data-mode="pin"] { height: 620vh; --art-w: min(60vw, calc((100vh - 256px) * 16 / 9)); }
.s5-kan[data-mode="pin"] .s5-kan__pin { position: sticky; top: 0; height: 100vh; overflow: hidden; display: grid; grid-template-columns: var(--art-w) minmax(0, 1fr); grid-template-rows: auto auto; align-content: center; gap: 16px 32px; padding: 120px var(--gutter, 20px) 24px; }
.s5-kan[data-mode="pin"] .s5-kan__art { grid-column: 1; grid-row: 1; }
.s5-kan[data-mode="pin"] .s5-rail { grid-column: 1; grid-row: 2; }
.s5-kan[data-mode="pin"] .s5-kan__card { grid-column: 2; grid-row: 1 / 3; align-self: start; }
.s5-kan[data-mode="pin"] .s5-kan__spot { display: block; position: absolute; right: var(--gutter, 20px); bottom: 24px; width: calc(100vw - 2 * var(--gutter, 20px) - var(--art-w) - 32px); height: 36vh; z-index: 0; }
@media (prefers-reduced-motion: reduce) { .s5-kan__art > img { transition: none; } }
`;

const MC_CSS = `
.s5-mc__pin { position: relative; padding: 48px 0 0; }
.s5-mc__title { position: relative; z-index: 1; display: inline-flex; margin: 0 var(--gutter, 20px) 24px; padding: 16px 28px; border-radius: 999px; font-family: var(--font-head); font-weight: 600; font-size: clamp(20px, 2vw, 28px); }
.s5-mc__view { position: relative; z-index: 1; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding: 8px 0 48px; }
.s5-mc__track { display: flex; gap: 16px; width: max-content; margin: 0; padding: 0 var(--gutter, 20px); list-style: none; }
.s5-qcard { flex: none; width: min(78vw, 360px); padding: 12px 12px 24px; display: grid; gap: 12px; align-content: start; scroll-snap-align: center; }
.s5-qcard img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 18px; }
.s5-qcard > :not(img) { margin-inline: 12px; }
.s5-qcard h4 { font-family: var(--font-head); font-weight: 600; font-size: 19px; line-height: 1.16; margin: -4px 12px 0; }
.s5-qcard p { margin: 0 12px; font-size: 15px; }
.s5-mc__spot { position: absolute; left: 50%; bottom: 0; width: 60vw; height: 62%; transform: translateX(-50%); z-index: 0; }
.s5-mc[data-mode="pin"] .s5-mc__pin { position: sticky; top: 0; height: 100vh; overflow: hidden; padding: 0; }
.s5-mc[data-mode="pin"] .s5-mc__title { position: absolute; left: var(--gutter, 20px); top: 120px; margin: 0; }
.s5-mc[data-mode="pin"] .s5-mc__view { position: absolute; left: 0; right: 0; top: 54%; transform: translateY(-50%); overflow: visible; padding: 0; }
.s5-mc[data-mode="pin"] .s5-mc__track { gap: 72px; padding: 0 var(--gutter, 20px) 0 46vw; will-change: transform; }
.s5-mc[data-mode="pin"] .s5-qcard { width: 360px; }
.s5-mc[data-mode="pin"] .s5-mc__spot { left: 22vw; bottom: 3vh; width: 26vw; height: 70vh; transform: none; }
`;

const VR_CSS = `
.s5-vr { padding: clamp(24px, 3.2vw, 44px); display: grid; gap: 24px; }
.s5-draft { display: inline-flex; align-items: center; gap: 12px; justify-self: start; margin: 0; padding: 8px 16px 8px 8px; border-radius: 22px; font-size: 14px; }
.s5-finder { display: grid; gap: 12px; padding: 8px; border-radius: 28px; }
.s5-finder__field { position: relative; display: block; }
.s5-finder input { width: 100%; height: 48px; padding: 0 16px; border: 0; border-radius: 999px; font: inherit; font-size: 16px; }
.s5-finder input::placeholder { opacity: 0.7; }
.s5-chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.s5-chips button { min-height: 36px; padding: 0 14px; border: 0; border-radius: 999px; background: none; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.s5-count { margin: -8px 0 0; font-size: 14px; }
.s5-vr__list { display: grid; grid-template-columns: 1fr; gap: 0 32px; margin: 0; padding: 0; list-style: none; }
.s5-vr__list li { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 14px 4px; }
.s5-vr__list b { font-family: var(--font-head); font-weight: 500; font-size: 16px; }
.s5-vr__list span { font-size: 14px; white-space: nowrap; }
.s5-vr__empty { margin: 0; padding: 24px 4px; }
@media (min-width: 720px) {
  .s5-vr__list { grid-template-columns: 1fr 1fr; }
  .s5-finder { grid-template-columns: minmax(220px, 300px) 1fr; align-items: center; }
}
@media (min-width: 1100px) { .s5-vr__list { grid-template-columns: 1fr 1fr 1fr; } }
`;

const FOOT_CSS = `
.s5-foot__pin { position: relative; height: clamp(200px, 46vh, 460px); }
.s5-foot__heroes { position: relative; z-index: 1; height: 100%; display: flex; justify-content: center; align-items: flex-end; gap: clamp(0px, 2vw, 32px); }
.s5-foot__heroes .s5-spot { width: clamp(72px, 17vw, 220px); height: 100%; }
.s5-foot__heroes .s5-spot:nth-child(2), .s5-foot__heroes .s5-spot:nth-child(3) { height: 92%; }
`;

/* ================================================================== */
/* Стиль варианта поверх блоков: стекло, блик по кромке, пилюли, крупные заголовки.                     */
/* Только переменные темы (--c-*), без жёстких цветов: палитра в настройках перекрашивает всё.          */
/* ================================================================== */

const SKIN_CSS = `
/* ---------- Закреплённые сцены: секция не обрезает липкий блок (overflow: hidden ломает position: sticky) ---------- */
.blk.s5-sec { overflow: clip; }

/* ---------- Стеклянная панель: размытие, блик по кромке, тонкая обводка ---------- */
.s5-glass {
  position: relative; z-index: 1; isolation: isolate;
  border-radius: 28px;
  background: color-mix(in srgb, var(--c-surface) 64%, transparent);
  -webkit-backdrop-filter: blur(22px) saturate(1.6);
  backdrop-filter: blur(22px) saturate(1.6);
  border: 1px solid color-mix(in srgb, var(--c-ink) 16%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--c-ink) 14%, transparent),
    inset 0 -1px 0 color-mix(in srgb, var(--c-bg) 40%, transparent),
    0 24px 48px -24px color-mix(in srgb, var(--c-bg) 60%, transparent);
}
.s5-glass::after {
  content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
  background: linear-gradient(128deg, color-mix(in srgb, var(--c-ink) 12%, transparent) 0%, transparent 26%, transparent 74%, color-mix(in srgb, var(--c-ink) 6%, transparent) 100%);
}

/* ---------- Текст: заголовки Unbounded, подписи мягче ---------- */
.s5-h1, .s5-h3, .s5-h4, .s5-sec h2, .s5-sec .t-h2, .s5-sec .t-h3, .s5-sec .t-h4 {
  font-family: var(--font-head); font-weight: 600; letter-spacing: -0.02em; line-height: 1.08;
}
.s5-h1 { font-size: clamp(30px, min(3.5vw, 6.4vh), 52px); }
.s5-h3 { font-size: clamp(20px, 2vw, 28px); line-height: 1.16; margin: 0; }
.s5-h4 { font-size: 18px; line-height: 1.24; margin: 0; }
.s5-eyebrow { margin: 0; font-size: 14px; font-weight: 600; color: var(--c-soft); }
.s5-lead { margin: 0; color: var(--c-soft); font-size: clamp(16px, 1.25vw, 18px); max-width: 56ch; }
.s5-note { margin: 0; font-size: 14px; color: var(--c-soft); }
.s5-no { font-family: var(--font-head); font-size: 14px; font-weight: 600; color: var(--c-soft); font-variant-numeric: tabular-nums; }
.s5-sec .t-eyebrow { font-size: 14px; font-weight: 600; color: var(--c-soft); text-transform: none; letter-spacing: 0; font-family: var(--font-body); }
.s5-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }

/* ---------- Пилюли-значки и галочки ---------- */
.s5-chip { display: inline-flex; align-items: center; min-height: 32px; padding: 4px 12px; border-radius: 999px; font-size: 14px; line-height: 1.2; background: color-mix(in srgb, var(--c-ink) 9%, transparent); }
.s5-ticks { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.s5-ticks li { position: relative; padding-left: 28px; }
.s5-ticks li::before { content: ""; position: absolute; left: 0; top: 2px; width: 20px; height: 20px; border-radius: 50%; background: color-mix(in srgb, var(--c-ink) 12%, transparent); }
.s5-ticks li::after { content: ""; position: absolute; left: 6px; top: 8px; width: 8px; height: 5px; border-left: 1.5px solid var(--c-ink); border-bottom: 1.5px solid var(--c-ink); transform: rotate(-45deg); }

/* ---------- Факты блоков: плитки-стекло ---------- */
.s5-sec .b-features-numbers__item, .s5-sec .b-features-checklist__item {
  border-radius: 24px;
  background: color-mix(in srgb, var(--c-surface) 58%, transparent);
  -webkit-backdrop-filter: blur(18px) saturate(1.6); backdrop-filter: blur(18px) saturate(1.6);
  border: 1px solid color-mix(in srgb, var(--c-ink) 14%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--c-ink) 12%, transparent), 0 20px 40px -24px color-mix(in srgb, var(--c-bg) 60%, transparent);
}

/* ---------- Карточки и панели блоков: то же стекло ---------- */
.s5-sec .card, .s5-sec .b-price-calc, .s5-sec .b-cta-band, .s5-sec .b-blog-feed__item, .s5-sec .b-shop-products__item {
  border-radius: 28px;
  background: color-mix(in srgb, var(--c-surface) 62%, transparent);
  -webkit-backdrop-filter: blur(22px) saturate(1.6); backdrop-filter: blur(22px) saturate(1.6);
  border: 1px solid color-mix(in srgb, var(--c-ink) 16%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--c-ink) 14%, transparent), 0 24px 48px -24px color-mix(in srgb, var(--c-bg) 60%, transparent);
}
.s5-sec .card img, .s5-sec .b-shop-products__item img, .s5-sec .b-blog-feed__item img { border-radius: 18px; }
/* призыв: стеклянная панель вместо сплошного акцента, текст цветом темы */
.s5-sec .b-cta-band__panel {
  background: color-mix(in srgb, var(--c-surface) 62%, transparent);
  -webkit-backdrop-filter: blur(22px) saturate(1.6); backdrop-filter: blur(22px) saturate(1.6);
  border: 1px solid color-mix(in srgb, var(--c-ink) 16%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--c-ink) 14%, transparent), 0 24px 48px -24px color-mix(in srgb, var(--c-bg) 60%, transparent);
  color: var(--c-ink);
}
.s5-sec .b-cta-band__title { color: var(--c-ink); }
.s5-sec .b-cta-band__lead { color: var(--c-soft); opacity: 1; }
/* цифры фактов: крупные, но не рвутся по слогам в узких плитках */
.s5-sec .b-features-numbers__value { font-size: clamp(20px, 1.8vw, 28px); overflow-wrap: normal; }
/* длинные слова («Длительность») в пяти плитках Майнкрафта: не вылезать в соседнюю плитку */
.s5-sec .b-features-numbers__item { overflow: hidden; }
.s5-sec .b-features-numbers__value--s, .s5-sec .b-features-numbers__value--m { font-size: clamp(18px, 1.5vw, 24px); }

/* ---------- Кнопки: выпуклое цветное стекло, вторичные — полупрозрачные ---------- */
.s5-sec .btn, .s5-scene .btn { border-radius: 999px; }
.s5-sec .btn--primary, .s5-scene .btn {
  background: linear-gradient(180deg, color-mix(in srgb, var(--c-accent) 82%, var(--c-ink)) 0%, var(--c-accent) 48%, color-mix(in srgb, var(--c-accent) 86%, var(--c-bg)) 100%);
  color: var(--c-on-accent);
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--c-ink) 30%, transparent), 0 12px 20px -12px color-mix(in srgb, var(--c-accent) 80%, transparent);
}
.s5-sec .btn--outline, .s5-scene .btn--outline {
  color: var(--c-ink);
  background: color-mix(in srgb, var(--c-surface) 40%, transparent);
  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px);
  border-color: color-mix(in srgb, var(--c-ink) 24%, transparent);
}

/* ---------- Шапка-пилюля ---------- */
.b-nav-bar { background: transparent; }
.b-nav-bar__bar {
  margin: 12px auto 0; width: min(1240px, calc(100vw - 24px)); border-radius: 999px;
  background: color-mix(in srgb, var(--c-surface) 56%, transparent);
  -webkit-backdrop-filter: blur(22px) saturate(1.6); backdrop-filter: blur(22px) saturate(1.6);
  border: 1px solid color-mix(in srgb, var(--c-ink) 16%, transparent);
}
.b-nav-bar__logo { font-family: var(--font-head); font-weight: 700; }
.b-nav-bar .btn { border-radius: 999px; }

/* ---------- Разделы: отступы и фон, подвал ---------- */
/* фон за стеклом стоит на месте, а разделы проезжают над ним, как в варианте: картинка раздела закреплена на весь экран,
   раздел вырезает из неё свою часть, поэтому соседние блоки одного раздела не дают шва */
.blk.s5-sec { clip-path: inset(0); }
.s5-sec > .blk__bg { position: fixed; inset: -6% 0; width: 100%; height: 112%; }
@media (prefers-reduced-motion: reduce) { .s5-sec > .blk__bg { position: absolute; inset: 0; height: 100%; } }
.s5-sec { color: var(--c-ink); }
.s5-sec .t-h2, .s5-sec h2 { margin-bottom: 0; }
.b-footer-columns { background: color-mix(in srgb, var(--c-surface) 60%, transparent); border-radius: 36px 36px 0 0; }
.b-footer-columns .b-footer-columns__brand { font-family: var(--font-head); font-weight: 600; }

/* ---------- Вкладки миров и линзы: подсветка выбранного ---------- */
.s5-tabs button[aria-selected="true"], .s5-rail button[aria-selected="true"], .s5-chips button[aria-pressed="true"] {
  color: var(--c-ink);
  background: color-mix(in srgb, var(--c-ink) 12%, transparent);
}
.s5-tabs button, .s5-rail button, .s5-chips button { color: var(--c-soft); }
.s5-lens {
  background-color: color-mix(in srgb, var(--c-ink) 12%, transparent);
  box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--c-ink) 60%, transparent), inset 0 0 0 7px color-mix(in srgb, var(--c-ink) 22%, transparent), 0 24px 40px -16px color-mix(in srgb, var(--c-bg) 80%, transparent);
}
.s5-lens i { background: linear-gradient(140deg, color-mix(in srgb, var(--c-ink) 30%, transparent) 0%, transparent 34%); }
.s5-kan__art { background: var(--c-surface); box-shadow: 0 32px 64px -32px color-mix(in srgb, var(--c-bg) 70%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--c-ink) 16%, transparent); }
.s5-worlds__bg::after { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--c-bg) 42%, transparent); }
.s5-finder { background: color-mix(in srgb, var(--c-ink) 6%, transparent); box-shadow: inset 0 2px 8px -2px color-mix(in srgb, var(--c-bg) 60%, transparent); }
.s5-finder input { background: color-mix(in srgb, var(--c-ink) 8%, transparent); color: var(--c-ink); }
.s5-draft { border: 1px dashed color-mix(in srgb, var(--c-ink) 46%, transparent); }
.s5-draft b { padding: 4px 10px; border-radius: 999px; background: var(--c-accent); color: var(--c-on-accent); font-weight: 600; }
.s5-vr__list li, .s5-kv > div, .s5-ticks + .s5-note { border-color: var(--c-line); }
.s5-kv > div { border-top: 1px solid var(--c-line); }
.s5-prog b, .s5-card header + h3 { color: var(--c-ink); }
.s5-card p, .s5-kan__card p, .s5-qcard p, .s5-prog, .s5-vr__list span, .s5-count, .s5-vr__empty, .s5-kv dt { color: var(--c-soft); }

@media (prefers-reduced-motion: reduce) {
  .s5-worlds__bg img, .s5-kan__art > img { transition: none; }
}
`;

/* ================================================================== */
/* Страница                                                                                             */
/* ================================================================== */

// Блоки страницы: порядок и тексты как у варианта.
function buildPage() {
  return [
    make('nav.bar', {
      logo: BRAND.name,
      logoHref: '#top',
      links: NAV.map(([id, label]) => ({ label, href: `#${id}`, target: '' })),
      phone: BRAND.phone,
      phoneHref: BRAND.phoneHref,
      cta: { text: 'Рассчитать праздник', href: '#calc' },
      sticky: true,
    }, { cssClass: 's5-nav', padTop: 0, padBottom: 0, anim: 'none' }),

    // 1. Первый экран: панели, герой и ходьба между ними (сцена с кодом).
    make('misc.scene', {
      html: TOP_HTML,
      css: COMMON_LAYOUT + TOP_CSS,
      js: sceneJs(s5Top),
      minHeight: 0,
      note: 'Первый экран: текст и факты — в HTML сцены (правьте прямо в коде, тексты берутся из ../../shared/data.js). Герой — cat, картинка — ../shared/img/m-cat-front.webp.',
    }, sceneBox('top', ['lobby.webp', 0.3], 's5-sec s5-top-box')),

    // 2. ASTRO Games: заголовок, факты, миры (сцена), два формата.
    make('base.heading', {
      eyebrow: '',
      title: 'ASTRO Games',
      subtitle: ASTRO_GAMES.lead,
      size: 'l',
    }, sec('astro-games', ['ag-w1.webp', 0.45])),
    make('features.numbers', {
      title: '',
      items: ASTRO_GAMES.facts.map(([label, value]) => ({ value: label, text: value })),
    }, sec('', ['ag-w1.webp', 0.45])),
    make('misc.scene', {
      html: WORLDS_HTML,
      css: COMMON_LAYOUT + WORLDS_CSS,
      js: sceneJs(s5Worlds),
      minHeight: 0,
      note: 'Миры ASTRO Games: список и карточки в HTML сцены, фоны — картинки миров из shared/img. Тексты миров — в ../../shared/data.js (ASTRO_GAMES.worlds).',
    }, sceneBox('', null, 's5-sec s5-worlds-box')),
    make('cards.grid', {
      title: 'Два формата',
      lead: '',
      items: ASTRO_GAMES.formats.map(([name, text], i) => ({
        img: I(['ag-arena.webp', 'ag-astro-format.webp'][i]),
        name,
        tags: '',
        text,
      })),
    }, sec('', ['ag-w1.webp', 0.45])),

    // 3. Галактические каникулы: линза по арту игры и герой-пришелец (сцена с кодом), трейлер.
    make('base.heading', {
      eyebrow: '',
      title: 'Галактические каникулы',
      subtitle: KANIKULY.lead,
      size: 'l',
    }, sec('kanikuly', ['tc-orbit-violet.webp', 0.4])),
    make('features.numbers', {
      title: '',
      items: KANIKULY.facts.map(([value, text]) => ({ value, text })),
    }, sec('', ['tc-orbit-violet.webp', 0.4])),
    make('misc.scene', {
      html: KAN_HTML,
      css: COMMON_LAYOUT + KAN_CSS,
      js: sceneJs(s5Kan),
      minHeight: 0,
      note: 'Восемь игр: арт, линза, карточки и полоса выбора в HTML сцены. Картинки игр из shared/img, тексты — ../../shared/data.js (KANIKULY.games).',
    }, sceneBox('', ['tc-orbit-violet.webp', 0.4], 's5-sec s5-kan-box')),
    make('astro.trailer', {
      title: 'Трейлер за одну минуту',
      lead: `${KANIKULY.trailer.seconds} секунд со звуком. Команды «${KANIKULY.teams[0]}» и «${KANIKULY.teams[1]}», восемь игр в космосе`,
      video: V(KANIKULY.trailer.video),
      poster: I(KANIKULY.trailer.poster),
      button: 'Смотреть со звуком',
      caption: `Трейлер, ${KANIKULY.trailer.seconds} секунд`,
    }, sec('trailer', ['tc-orbit-violet.webp', 0.4])),

    // 4. Майнкрафт VR: факты, квесты (сцена с кодом), режимы.
    make('base.heading', {
      eyebrow: '',
      title: 'Майнкрафт VR',
      subtitle: MINECRAFT.lead,
      size: 'l',
    }, sec('minecraft', ['mcq-hero.webp', 0.45])),
    make('features.numbers', {
      title: '',
      items: MINECRAFT.facts.map(([label, value]) => ({ value: label, text: value })),
    }, sec('', ['mcq-hero.webp', 0.45])),
    make('misc.scene', {
      html: MC_HTML,
      css: COMMON_LAYOUT + MC_CSS,
      js: sceneJs(s5Mc),
      minHeight: 0,
      note: 'Семь квестов: карточки проезжают по прокрутке, осьминог — octopus. Тексты квестов — ../../shared/data.js (MINECRAFT.quests).',
    }, sceneBox('', ['mcq-hero.webp', 0.45], 's5-sec s5-mc-box')),
    make('cards.grid', {
      title: 'Три соревновательных режима',
      lead: '',
      items: MINECRAFT.modes.map((m) => ({
        img: I(m.img),
        name: m.name,
        tags: `${m.subtitle} · ${m.genre}`,
        text: `${m.logline} Состав: ${m.teams}. Раунд: ${m.round}.`,
      })),
    }, sec('', ['mcq-m2-key.webp', 0.5])),

    // 5. VR-игры: строка поиска и фильтр (сцена с кодом; поиска в готовых блоках нет).
    make('base.heading', {
      eyebrow: '',
      title: 'VR-игры',
      subtitle: VR_GAMES.lead,
      size: 'l',
    }, sec('vr-games', ['tc-teams.webp', 0.5])),
    make('misc.scene', {
      html: VR_HTML,
      css: COMMON_LAYOUT + VR_CSS,
      js: sceneJs(s5Vr),
      minHeight: 0,
      note: 'Поиск и жанры по списку VR_GAMES.list из ../../shared/data.js. Список правьте в data.js, в HTML сцены — подпись черновика.',
    }, sec('', ['tc-teams.webp', 0.5], { padTop: 48 })),

    // 6. Товары.
    make('base.heading', {
      eyebrow: '',
      title: 'Товары',
      subtitle: PRODUCTS.lead,
      size: 'l',
    }, sec('products', ['tc-orbit-lime.webp', 0.5])),
    make('shop.products', {
      title: '',
      lead: '',
      items: PRODUCTS.groups.flatMap((g) => g.items.map((p) => ({
        group: g.name,
        img: p.img ? I(p.img) : '',
        name: p.name,
        text: p.text,
        price: p.price ?? null,
        buttonText: 'Узнать цену',
        href: BRAND.telegram,
      }))),
    }, sec('', ['tc-orbit-lime.webp', 0.5])),

    // 7. Калькулятор тарифов.
    make('price.calc', {
      title: 'Калькулятор тарифов',
      lead: 'Четыре ответа, и подберём тариф. Цена «от» указана за два часа, точную сумму посчитает менеджер',
      labelType: 'Что празднуем',
      labelGuests: 'Сколько гостей',
      labelHours: 'Сколько часов',
      labelProgram: 'Во что играем',
      note: 'Точную сумму считает менеджер',
      ctaText: 'Отправить расчёт в Telegram',
    }, sec('calc', ['fam-01.webp', 0.6])),

    // 8. Статьи, вопросы, партнёрам.
    make('blog.feed', {
      title: 'Статьи',
      lead: '',
      items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })),
    }, sec('articles', ['tc-orbit-violet.webp', 0.5])),
    make('fun.faq', {
      title: 'Частые вопросы',
      items: FAQ.map(([question, answer]) => ({ question, answer })),
      openFirst: false,
      single: false,
    }, sec('', ['tc-orbit-violet.webp', 0.5])),
    make('text.body', {
      title: PARTNERS.title,
      body: `<p>${esc(PARTNERS.text)}</p><p><a href="${esc(PARTNERS.url)}" target="_blank">Условия для агентств</a></p>`,
    }, sec('', ['tc-orbit-violet.webp', 0.5])),

    // 9. Подвал: герои (сцена с кодом), призыв, контакты и документы.
    make('misc.scene', {
      html: FOOT_HTML,
      css: COMMON_LAYOUT + FOOT_CSS,
      js: sceneJs(s5Foot),
      minHeight: 0,
      note: 'Четыре героя в подвале: cat, alien, octopus, bunny. Поворачиваются к гостю при прокрутке.',
    }, sceneBox('', ['lobby.webp', 0.4], 's5-sec s5-foot-box')),
    make('cta.band', {
      title: BRAND.slogan,
      text: BRAND.about,
      buttons: [
        { text: 'Позвонить', href: BRAND.phoneHref, kind: 'primary', target: '' },
        { text: 'Рассчитать праздник', href: '#calc', kind: 'outline', target: '' },
        { text: 'Telegram', href: BRAND.telegram, kind: 'outline', target: '_blank' },
        { text: 'MAX', href: BRAND.max, kind: 'outline', target: '_blank' },
      ],
    }, sec()),
    make('footer.columns', {
      brandName: BRAND.name,
      brandText: BRAND.about,
      columns: [
        { title: 'Разделы', links: NAV.map(([id, label]) => ({ label, href: `#${id}` })) },
        { title: 'Документы', links: BRAND.legal.map(([label, href]) => ({ label, href })) },
      ],
      copyright: BRAND.copyright,
    }, sec('', null, { padTop: 64 })),
  ];
}

export default {
  id: 's5-glass',
  name: 'Жидкое стекло',
  description: 'Сцены из игр за стеклянными панелями, герои ходят между панелями и линза скользит по арту игры на прокрутке.',
  thumb: '../_shots/s5.jpg',
  create() {
    const project = newProject('ASTRO VR · Жидкое стекло', {
      theme: {
        palette: 'violet',
        colors: {},
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'glass',
        radius: 28,
        container: 1240,
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR на праздники в Москве',
        description: BRAND.about,
        lang: 'ru',
        favicon: '',
        headHtml: '',
        formAction: '',
      },
    });
    const page = newPage('Главная', '');
    page.blocks = buildPage();
    project.pages = [page];
    return project;
  },
};
