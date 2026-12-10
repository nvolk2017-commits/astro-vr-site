// Шаблон «Soft 3D» (вариант s1-soft3d). Перенос в блоки конструктора.
// Слева закреплена сцена (капля, заголовок разделов, живой герой), справа прокручивается «склад»:
// разделы из блоков, каждый блок с классом s1-col. Сцена с кодом (misc.scene) переносит код варианта
// без упрощения: капля, герой, пролёт героя между разделами, камешек и навигация.
// Тексты, картинки и героев правьте в блоках; тексты заголовков разделов сцены — в массиве CHAPTERS
// внутри блока «Сцена с кодом» (панель «Контент», поле «JavaScript-модуль»).
import { BRAND, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, ARTICLES, PARTNERS, FAQ } from '../../shared/data.js';
import { newProject, newBlock, newPage } from '../engine/model.js';

const IMG = (file) => '../shared/img/' + file;
const VIDEO = (file) => '../shared/video/' + file;

/* ---------------- Значки: те же контуры, что в sprite варианта ---------------- */
const PATHS = {
  star: '<path d="M12 3.5l2.1 6.4 6.4 2.1-6.4 2.1-2.1 6.4-2.1-6.4L3.5 12l6.4-2.1z"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  vr: '<path d="M3 10a3 3 0 013-3h12a3 3 0 013 3v5a2 2 0 01-2 2h-3.2a2 2 0 01-1.6-.8l-.6-.8a2 2 0 00-3.2 0l-.6.8a2 2 0 01-1.6.8H5a2 2 0 01-2-2z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 016 0V8"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2 2A17 17 0 014.5 5.5a2 2 0 012-2z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  up: '<path d="M7 17L17 7M9 7h8v8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
const ico = (name, cls = '') => '<svg class="s1-ic ' + cls + '" viewBox="0 0 24 24" aria-hidden="true">' + PATHS[name] + '</svg>';

/* ---------------- Сцена с кодом: закреплённый слой (капля, заголовок, герой, навигация) ---------------- */
const STAGE_HTML = `
<div class="s1-stage">
  <div class="s1-stage__cover" aria-hidden="true"></div>
  <svg class="s1-blob" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="s1-blob__path" d=""/></svg>
  <a class="s1-brand" href="#top" aria-label="${BRAND.name}, в начало">${BRAND.name}</a>
  <div class="s1-titles" aria-hidden="true"></div>
  <i class="s1-bean" aria-hidden="true"></i>
  <div class="s1-pebble" aria-hidden="true"></div>
  <img class="s1-ghost" alt="" width="461" height="1300" aria-hidden="true">
  <canvas class="s1-canvas" aria-hidden="true"></canvas>
  <p class="s1-tag" aria-hidden="true"><i></i><span>Кошка</span></p>
  <i class="s1-puff" aria-hidden="true"></i>
  <a class="s1-call" href="${BRAND.phoneHref}"><span class="s1-call__ico">${ico('phone')}</span><span>${BRAND.phone}</span></a>
  <nav class="s1-pill" aria-label="Разделы">
    <div class="s1-pill__icons">
      <a href="#astro-games" data-nav="astro-games">${ico('star')}<span>ASTRO Games</span></a>
      <a href="#minecraft" data-nav="minecraft">${ico('cube')}<span>Майнкрафт VR</span></a>
      <a href="#vr-games" data-nav="vr-games">${ico('vr')}<span>VR-игры</span></a>
      <a href="#products" data-nav="products">${ico('bag')}<span>Товары</span></a>
      <a href="#articles" data-nav="articles">${ico('doc')}<span>Статьи</span></a>
    </div>
    <button class="s1-pill__menu" type="button" popovertarget="s1-sheet" aria-label="Разделы сайта">${ico('menu')}<span>Разделы</span></button>
    <a class="s1-pill__phone" href="${BRAND.phoneHref}" aria-label="Позвонить: ${BRAND.phone}">${ico('phone')}</a>
    <i class="s1-pill__rule" aria-hidden="true"></i>
    <a class="s1-pill__go" href="#calc" data-nav="calc"><span>Рассчитать</span>${ico('arrow')}</a>
  </nav>
  <div class="s1-sheet" id="s1-sheet" popover>
    <a href="#astro-games">${ico('star')}ASTRO Games</a>
    <a href="#minecraft">${ico('cube')}Майнкрафт VR</a>
    <a href="#vr-games">${ico('vr')}VR-игры</a>
    <a href="#products">${ico('bag')}Товары</a>
    <a href="#calc">${ico('calc')}Калькулятор</a>
    <a href="#articles">${ico('doc')}Статьи</a>
  </div>
</div>`;

const STAGE_CSS = `
/* Сцена «Soft 3D»: слой на весь экран, пока прокручивается страница. Цвета только из переменных темы. */
:root { --mix: 1; --band: 58svh; --band0: 58svh; --hx: 49vw; --hf: 84vh; --hh: 62vh; --py: 0px; --bean: 0px; --puff: 0px; --puff-r: 18deg; --peb: 1; }
.s1-stage { --light: var(--c-surface); --deep: var(--c-ink); --shade: color-mix(in srgb, var(--c-ink) 28%, transparent); --anti-soft: color-mix(in srgb, var(--c-bg) 84%, var(--c-ink) 16%);
  --blob: color-mix(in oklab, var(--c-accent) calc(var(--mix) * 100%), var(--c-accent-2));
  --on-blob: color-mix(in oklab, var(--c-on-accent) calc(var(--mix) * 100%), var(--c-on-accent-2));
  --anti: color-mix(in oklab, var(--c-accent-2) calc(var(--mix) * 100%), var(--c-accent));
  position: fixed; inset: 0; z-index: 2; pointer-events: none; overflow: clip; font-family: var(--font-body); color: var(--c-ink); }
.s1-stage.is-dark { --light: var(--c-ink); --deep: var(--c-bg); --shade: color-mix(in srgb, var(--c-bg) 60%, transparent); }
.s1-ic { width: 20px; height: 20px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.s1-stage a { pointer-events: auto; }
.s1-stage__cover { display: none; }
.s1-blob { position: absolute; left: 16px; top: 16px; width: 52vw; height: calc(100% - 32px); overflow: hidden; }
.s1-blob__path { fill: var(--blob); }
.s1-brand { position: absolute; left: 5vw; top: 48px; font-family: var(--font-head); font-weight: 700; font-size: 20px; letter-spacing: -0.01em; color: var(--on-blob); text-decoration: none; }
.s1-titles { position: absolute; left: 5vw; top: 21vh; width: 34vw; }
.s1-title { position: absolute; left: 0; top: 0; width: max-content; font-family: var(--font-head); font-weight: 600; font-size: 72px; line-height: 1.06; letter-spacing: -0.03em; opacity: 0; visibility: hidden; will-change: transform, opacity; }
.s1-title span { display: block; white-space: nowrap; }
.s1-title[data-tone="a"] { color: var(--c-on-accent); }
.s1-title[data-tone="b"] { color: var(--c-on-accent-2); }
.s1-bean { position: absolute; left: 31vw; top: 9vh; width: 72px; height: 36px; border-radius: 60% 40% 55% 45% / 60% 50% 50% 40%; background: var(--light); opacity: 0.92; transform: rotate(-28deg) translateY(var(--bean, 0px)); }
.s1-pebble { position: absolute; left: 6vw; bottom: 13vh; width: 19vw; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 46% 54% 50% 50% / 56% 44% 56% 44%; background: var(--anti-soft); transform: rotate(-5deg) translateY(var(--py, 0px)); box-shadow: 0 32px 48px -20px color-mix(in srgb, var(--deep) 50%, transparent), inset 0 2px 0 color-mix(in srgb, var(--light) 40%, transparent); }
.s1-pebble img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: opacity 0.5s ease; }
.s1-pebble img.is-off { opacity: 0; }
.s1-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.s1-ghost { position: absolute; left: var(--hx); top: calc(var(--hf) - var(--hh)); height: var(--hh); width: auto; max-width: none; transform: translateX(-50%); filter: drop-shadow(0 24px 24px var(--shade)); transition: opacity 0.3s; }
.s1-ghost.is-off { opacity: 0; }
.s1-tag { position: absolute; left: var(--hx); top: calc(var(--hf) + 20px); transform: translateX(-50%); display: inline-flex; align-items: center; gap: 8px; margin: 0; padding: 4px 12px 4px 8px; border-radius: 999px; background: var(--c-surface); border: 1px solid var(--c-line); font-size: 13px; font-weight: 500; color: var(--c-soft); white-space: nowrap; transition: opacity 0.25s; }
.s1-tag i { width: 8px; height: 8px; border-radius: 50%; background: var(--blob); }
.s1-tag.is-off { opacity: 0; }
.s1-puff { position: absolute; left: 28vw; top: -4vh; width: 9vw; height: 12vw; border-radius: 42% 58% 48% 52% / 40% 46% 54% 60%; background: var(--anti); filter: blur(7px); transform: translate3d(0, var(--puff, 0px), 0) rotate(var(--puff-r, 18deg)); box-shadow: inset -12px -16px 24px color-mix(in srgb, var(--deep) 22%, transparent), inset 8px 10px 16px color-mix(in srgb, var(--light) 30%, transparent); }
.s1-flyer { position: absolute; left: 0; top: 0; height: 40vh; width: auto; max-width: none; opacity: 0; filter: blur(9px); will-change: transform, opacity; }
.s1-call { position: fixed; top: 24px; right: 32px; z-index: 5; display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px 0 12px; border-radius: 999px; background: var(--c-surface); border: 1px solid var(--c-line); color: var(--c-ink); font-weight: 600; font-size: 15px; font-variant-numeric: tabular-nums; text-decoration: none; box-shadow: 0 12px 24px -16px var(--shade); }
.s1-call .s1-ic { color: var(--c-soft); }
.s1-pill { position: fixed; left: 78vw; bottom: 24px; z-index: 5; transform: translateX(-50%); display: flex; align-items: center; gap: 4px; padding: 8px; border-radius: 28px; background: var(--c-surface); border: 1px solid var(--c-line); box-shadow: 0 20px 40px -16px var(--shade); }
.s1-pill__icons { display: flex; gap: 4px; }
.s1-pill__icons a, .s1-pill__phone, .s1-pill__menu { display: inline-flex; align-items: center; gap: 8px; height: 48px; min-width: 48px; padding: 0 16px; justify-content: center; border: 0; border-radius: 20px; background: none; color: var(--c-soft); text-decoration: none; font-size: 14px; font-weight: 600; white-space: nowrap; transition: background-color 0.2s, color 0.2s; }
.s1-pill__icons a span { display: none; }
.s1-pill__icons a:hover, .s1-pill__phone:hover, .s1-pill__menu:hover { color: var(--c-ink); background: color-mix(in srgb, var(--c-ink) 4%, transparent); }
.s1-pill__icons a[aria-current] { color: var(--c-ink); background: var(--c-bg); }
.s1-pill__icons a[aria-current] span { display: inline; }
.s1-pill__menu, .s1-pill__phone { display: none; }
.s1-pill__rule { width: 1px; height: 28px; margin: 0 8px; background: var(--c-line); }
.s1-pill__go { display: inline-flex; align-items: center; gap: 12px; height: 48px; padding: 0 16px 0 20px; border-radius: 20px; background: var(--c-ink); color: var(--c-bg); font-weight: 600; font-size: 15px; text-decoration: none; transition: transform 0.2s ease; }
.s1-pill__go:hover { transform: translateY(-2px); }
.s1-pill__go:active { transform: scale(0.97); }
.s1-pill__go[aria-current] span { display: none; }
.s1-pill__go[aria-current] { padding: 0 12px; }
.s1-sheet { inset: auto 12px calc(84px + env(safe-area-inset-bottom)) 12px; width: auto; margin: 0; padding: 8px; border: 1px solid var(--c-line); border-radius: 28px; background: var(--c-surface); color: var(--c-ink); box-shadow: 0 24px 48px -16px var(--shade); }
.s1-sheet a { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 0 16px; border-radius: 20px; font-weight: 600; text-decoration: none; color: var(--c-ink); }
.s1-sheet a .s1-ic { color: var(--c-soft); }
.s1-sheet a:hover { background: color-mix(in srgb, var(--c-ink) 4%, transparent); }
.s1-sheet::backdrop { background: color-mix(in srgb, var(--c-bg) 30%, transparent); }
/* содержимое мягко уходит под телефон сверху и под панель снизу */
/* z-index 1: под слоем сцены (z 2, где живут панель и телефон), но над блоками колонки */
body::before, body::after { content: ""; position: fixed; left: 58vw; right: 0; z-index: 1; pointer-events: none; }
body::before { top: 0; height: 96px; background: linear-gradient(var(--c-bg) 30%, transparent); }
body::after { bottom: 0; height: 128px; background: linear-gradient(transparent, var(--c-bg) 70%); }
@media (max-width: 1023px) {
  .s1-stage { inset: 0 0 auto 0; height: 70svh; }
  .s1-stage__cover { display: block; position: absolute; left: 0; right: 0; top: 0; height: calc(var(--band) + 32px); background: linear-gradient(var(--c-bg) calc(100% - 32px), transparent); }
  .s1-blob { left: 8px; top: 8px; width: calc(100% - 16px); height: calc(var(--band) - 8px); }
  .s1-brand { left: 24px; top: 24px; font-size: 18px; font-weight: 800; }
  .s1-titles { left: 24px; top: 68px; width: 50vw; }
  .s1-bean { left: auto; right: 34vw; top: 30px; width: 40px; height: 20px; }
  .s1-pebble { left: 24px; bottom: auto; top: calc(var(--band) - 34vw - 24px); width: 42vw; opacity: var(--peb, 1); }
  .s1-tag { display: none; }
  .s1-puff { left: auto; right: -24px; top: calc(var(--band) * 0.44); width: 56px; height: 72px; filter: blur(5px); }
  .s1-flyer { height: 28svh; filter: blur(6px); }
  .s1-call { display: none; }
  body::before { display: none; }
  body::after { left: 0; height: calc(112px + env(safe-area-inset-bottom)); }
  .s1-pill { left: 50%; bottom: calc(12px + env(safe-area-inset-bottom)); }
  .s1-pill__icons { display: none; }
  .s1-pill__menu, .s1-pill__phone { display: inline-flex; }
  .s1-pill__go[aria-current] span { display: inline; }
  .s1-pill__go[aria-current] { padding: 0 16px 0 20px; }
}
@media (min-width: 1024px) and (max-height: 720px) {
  .s1-pebble { width: 15vw; bottom: 15vh; }
  .s1-titles { top: 19vh; }
}
@media (prefers-reduced-motion: reduce) {
  .s1-flyer { display: none; }
  .s1-pebble img, .s1-ghost { transition: none; }
}
`;

const STAGE_JS = `
// Сцена «Soft 3D»: капля, заголовок раздела и герой закреплены на экране, пока прокручивается страница.
// Скролл переключает разделы: капля перетекает в новую форму и цвет, герой поворачивается, уходит шагом,
// и на его место встаёт герой следующего раздела. Разделы находятся по якорям (поле «Якорь» у блока).
// Чтобы поменять заголовок, героя или картинку раздела, правьте строку в CHAPTERS.
// Чтобы сильнее или слабее листалась капля, меняйте число 0.0035 в функции frame (поворот) и 56 (сдвиг).
import { HEROES } from '../shared/data.js';
import { onScroll, clamp, lerp, easeOut, easeInOut, reduced, absTop, refresh } from '../shared/scroll.js';

const CHAPTERS = [
  { anchor: 'top', title: ['Выездной', 'VR-праздник'], hero: 'cat', pebble: 'ka-main.webp' },
  { anchor: 'astro-games', title: ['ASTRO', 'Games'], hero: 'alien', pebble: 'ag-arena.webp' },
  { anchor: 'kanikuly', title: ['Галактические', 'каникулы'], hero: 'bunny', pebble: 'ka-versus.webp' },
  { anchor: 'minecraft', title: ['Майнкрафт', 'VR'], hero: 'octopus', pebble: 'mcq-hero.webp' },
  { anchor: 'vr-games', title: ['VR-игры'], hero: 'cat', pebble: 'fam-01.webp' },
  { anchor: 'products', title: ['Товары'], hero: 'alien', pebble: 'poster-igroteka-promo.webp' },
  { anchor: 'calc', title: ['Калькулятор', 'тарифов'], hero: 'bunny', pebble: 'fam-02.webp' },
  { anchor: 'articles', title: ['Статьи'], hero: 'octopus', pebble: 'lobby.webp' },
  { anchor: 'contact', title: ['Играем там,', 'где удобно вам'], hero: 'cat', pebble: 'ka-cover.webp' },
];
// Пункт меню, который подсвечивается для раздела (раздел «Галактические каникулы» входит в ASTRO Games).
const NAV_OF = { kanikuly: 'astro-games' };
const IMG = (file) => '../shared/img/' + file;
const q = (s) => root.querySelector(s);
const qa = (s) => Array.from(root.querySelectorAll(s));
const docEl = document.documentElement;
const wide = window.matchMedia('(min-width: 1024px)');
const heroById = {};
HEROES.forEach((h) => { heroById[h.id] = h; });

const scenes = [];
CHAPTERS.forEach((c) => {
  const el = document.getElementById(c.anchor);
  if (!el) return;
  const k = scenes.length;
  scenes.push({ id: c.anchor, el: el, hero: c.hero, pebble: c.pebble, lines: c.title, tone: k % 2 ? 0 : 1 });
});
if (!scenes.length) throw new Error('нет разделов с якорями top, astro-games, kanikuly, minecraft, vr-games, products, calc, articles, contact');
const NAV = NAV_OF;

const stageEl = q('.s1-stage'), canvas = q('.s1-canvas'), blobPath = q('.s1-blob__path'), titlesEl = q('.s1-titles');
const ghost = q('.s1-ghost'), tag = q('.s1-tag'), pebble = q('.s1-pebble');
titlesEl.innerHTML = scenes.map((s) => '<div class="s1-title" data-tone="' + (s.tone ? 'a' : 'b') + '">' + s.lines.map((l) => '<span>' + l + '</span>').join('') + '</div>').join('');
const titleEls = qa('.s1-title');

// передний план вне фокуса: герой следующего раздела пролетает мимо, оставаясь размытым
const flyers = {};
let flyerOn = null;
function flyerOf(id) {
  if (!flyers[id]) {
    const el = new Image();
    el.alt = ''; el.className = 's1-flyer'; el.setAttribute('aria-hidden', 'true');
    el.src = IMG(heroById[id].art.jump);
    stageEl.append(el);
    flyers[id] = el;
  }
  if (flyerOn && flyerOn !== flyers[id]) flyerOn.style.opacity = '0';
  return flyers[id];
}

// формы капли: 12 точек по часовой стрелке в поле 100×100, сглаживаются сплайном
const SHAPES = [
  [[9, 0], [48, 0], [86, 3], [97, 24], [93, 52], [86, 78], [62, 90], [32, 94], [7, 99], [0, 74], [0, 34], [0, 9]],
  [[9, 0], [44, 2], [78, 0], [92, 20], [99, 50], [88, 80], [66, 97], [36, 90], [8, 95], [0, 72], [0, 34], [0, 9]],
  [[9, 0], [52, 0], [90, 6], [94, 30], [86, 54], [94, 80], [70, 94], [38, 99], [8, 93], [0, 70], [0, 34], [0, 9]],
  [[9, 0], [46, 3], [82, 0], [99, 22], [94, 50], [82, 74], [58, 86], [30, 97], [6, 99], [0, 74], [0, 34], [0, 9]],
  [[9, 0], [50, 0], [84, 4], [92, 26], [98, 54], [90, 82], [64, 92], [34, 88], [8, 97], [0, 72], [0, 34], [0, 9]],
];
function blobD(a, b, e, wob) {
  const n = a.length, P = [];
  for (let j = 0; j < n; j++) {
    let x = lerp(a[j][0], b[j][0], e), y = lerp(a[j][1], b[j][1], e);
    if (x > 1 && y > 1) { x += Math.sin(wob + j * 1.7) * 1.1; y += Math.cos(wob * 0.8 + j * 2.3) * 1.1; }
    P.push([x, y]);
  }
  let d = 'M' + P[0][0].toFixed(2) + ' ' + P[0][1].toFixed(2);
  for (let j = 0; j < n; j++) {
    const p0 = P[(j - 1 + n) % n], p1 = P[j], p2 = P[(j + 1) % n], p3 = P[(j + 2) % n];
    d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(2) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(2) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(2) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(2) + ' ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2);
  }
  return d + 'Z';
}

// картинка-камешек в капле: меняется вместе с разделом; каждая картинка создаётся один раз
let pebbleNow = '';
const pebbleImgs = new Map();
function setPebble(name) {
  if (!name || name === pebbleNow) return;
  pebbleNow = name;
  let el = pebbleImgs.get(name);
  if (!el) {
    el = new Image();
    el.alt = ''; el.decoding = 'async'; el.className = 'is-off';
    el.src = IMG(name);
    pebbleImgs.set(name, el);
  }
  const show = () => {
    if (pebbleNow !== name) return;
    pebble.append(el);
    requestAnimationFrame(() => { for (const [k, x] of pebbleImgs) x.classList.toggle('is-off', k !== name); });
  };
  if (el.complete && el.naturalWidth) show(); else el.addEventListener('load', show, { once: true });
}

// выбор героя на первом экране (блок «Выбор героя» шлёт событие s1:hero): он же встретит гостя в конце страницы
document.addEventListener('s1:hero', (e) => {
  const id = e.detail && e.detail.id;
  if (!heroById[id]) return;
  scenes[0].hero = scenes[scenes.length - 1].hero = id;
  ensureHero(id);
  state.key = ''; state.heroKey = ''; refresh();
});

// раскладка и кадр
const FOV = 26, DIST = 4.6, HWORLD = 2 * DIST * Math.tan((FOV / 2) * Math.PI / 180), STRIDE = 0.8;
let vw = innerWidth, vh = innerHeight, desktop = wide.matches;
let band0 = 0, band1 = 0, tops = [], line = 0, zone = 1, cw = 1, ch = 1, titleSize = [];
const state = { key: '', shown: -1, band: -1, heroKey: '', tagId: '' };

function fitTitles() {
  const avail = titlesEl.clientWidth;
  const max = desktop ? Math.min(92, vw * 0.062) : Math.min(44, vw * 0.1);
  titleEls.forEach((el, k) => {
    el.style.fontSize = max + 'px';
    const w = el.offsetWidth || 1;
    titleSize[k] = Math.max(20, Math.min(max, Math.floor((max * avail) / w)));
    el.style.fontSize = titleSize[k] + 'px';
  });
}
function layout() {
  desktop = wide.matches; vw = innerWidth; vh = innerHeight;
  band0 = desktop ? 0 : Math.round(vh * 0.58);
  band1 = desktop ? 0 : Math.round(vh * 0.34);
  docEl.style.setProperty('--band0', band0 + 'px');
  if (desktop) docEl.style.removeProperty('--band');
  cw = canvas.clientWidth || vw; ch = canvas.clientHeight || vh;
  tops = scenes.map((s) => absTop(s.el));
  line = desktop ? vh * 0.45 : band1 + (vh - band1) * 0.35;
  zone = desktop ? vh * 0.5 : vh * 0.34;
  fitTitles();
  state.key = ''; state.band = -1;
  if (stage) { Object.assign(stage.cam, { distance: DIST, y: 0, lookY: 0, x: 0 }); stage.resize(); }
  refresh();
}
let layT = 0;
function layoutSoon() { clearTimeout(layT); layT = setTimeout(() => { tops = scenes.map((s) => absTop(s.el)); state.key = ''; refresh(); }, 60); }

const restYaw = (u) => lerp(-0.12, 0.55, u);
function sceneU(k, L) {
  const end = k + 1 < scenes.length ? tops[k + 1] : tops[k] + scenes[k].el.offsetHeight;
  return clamp((L - tops[k]) / Math.max(1, end - tops[k]));
}

function frame(y) {
  const L = y + line, n = scenes.length;
  let i = 0, t = 0;
  for (let k = 1; k < n; k++) {
    const b = clamp((L - (tops[k] - zone / 2)) / zone);
    if (b >= 1) i = k; else { t = b; break; }
  }
  if (reduced && t > 0) { if (t > 0.5) i += 1; t = 0; }
  const A = scenes[i], B = scenes[i + 1], e = easeInOut(t), u = sceneU(i, L);

  // полоса сцены на телефоне сжимается по мере прокрутки первого экрана
  const band = desktop ? 0 : Math.round(lerp(band0, band1, clamp(y / Math.max(1, band0 - band1))));
  if (!desktop && band !== state.band) {
    state.band = band;
    docEl.style.setProperty('--band', band + 'px');
    docEl.style.setProperty('--peb', clamp((band - band1) / Math.max(1, band0 - band1) * 2 - 0.6).toFixed(2));
  }
  const hh = desktop ? vh * 0.62 : band * 0.72, hf = desktop ? vh * 0.84 : band + 10, x0 = desktop ? vw * 0.49 : vw * 0.79;
  const exitX = -hh * 0.4;

  // капля: форма, цвет, заголовки, падение и пролёт героя
  const key = i + ':' + e.toFixed(3) + ':' + Math.round(y / 6);
  if (key !== state.key) {
    state.key = key;
    blobPath.setAttribute('d', blobD(SHAPES[i % SHAPES.length], SHAPES[(i + 1) % SHAPES.length], e, reduced ? 0 : y * 0.0035));
    docEl.style.setProperty('--mix', lerp(A.tone, B ? B.tone : A.tone, e).toFixed(3));
    titleEls.forEach((el, k) => {
      const o = k === i ? 1 - clamp(t / 0.42) : k === i + 1 ? clamp((t - 0.58) / 0.42) : 0;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0 ? 'visible' : 'hidden';
      el.style.transform = 'translate3d(0, ' + (k === i ? -t * 40 : (1 - t) * 40).toFixed(1) + 'px, 0)';
    });
    if (!reduced) { // «меньше движения»: декоративный параллакс стоит на месте
      docEl.style.setProperty('--py', ((0.5 - u) * 32).toFixed(1) + 'px');
      docEl.style.setProperty('--bean', ((u - 0.5) * 56).toFixed(1) + 'px');
      docEl.style.setProperty('--puff', (u * 72 - t * 96).toFixed(1) + 'px');
      docEl.style.setProperty('--puff-r', (18 + u * 50 + t * 80).toFixed(1) + 'deg');
    }
    if (t > 0 && t < 1 && B) {
      const fl = flyerOf(B.hero);
      const fx = desktop ? lerp(-vw * 0.03, vw * 0.07, t) : lerp(-vw * 0.12, vw * 0.1, t);
      const fy = lerp(desktop ? vh : band + 40, -vh * 0.5, t);
      fl.style.transform = 'translate3d(' + fx.toFixed(1) + 'px, ' + fy.toFixed(1) + 'px, 0) rotate(' + lerp(-16, 12, t).toFixed(1) + 'deg)';
      fl.style.opacity = Math.sin(Math.PI * t).toFixed(3);
      flyerOn = fl;
    } else if (flyerOn) { flyerOn.style.opacity = '0'; flyerOn = null; }
  }

  // текущий раздел: подпись, картинка и подсветка пункта меню
  const shown = t > 0.5 && B ? i + 1 : i;
  if (shown !== state.shown) {
    state.shown = shown;
    const s = scenes[shown];
    setPebble(s.pebble);
    const nav = NAV[s.id] || s.id;
    qa('[data-nav]').forEach((a) => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  tag.classList.toggle('is-off', t > 0.02 && t < 0.98);

  // герой: стоит и поворачивается за прокруткой; на стыке разделов уходит шагом влево, оттуда же выходит следующий
  let id = A.hero, x = x0, yaw = restYaw(u), walk = 0;
  if (t > 0 && B) {
    const uIn = clamp((zone / 2) / Math.max(1, (i + 2 < n ? tops[i + 2] : tops[i + 1] + B.el.offsetHeight) - tops[i + 1]));
    if (A.hero === B.hero) {
      yaw = lerp(restYaw(u), restYaw(uIn), e) + Math.PI * 2 * e;
    } else if (t < 0.5) {
      const a = t / 0.5;
      x = lerp(x0, exitX, a * a);
      yaw = lerp(restYaw(u), -Math.PI / 2, easeInOut(clamp(a / 0.3)));
      walk = (x0 - x) / (STRIDE * hh);
    } else {
      const b = (t - 0.5) / 0.5;
      id = B.hero;
      x = lerp(exitX, x0, easeOut(b));
      yaw = lerp(Math.PI / 2, restYaw(uIn), easeInOut(clamp((b - 0.7) / 0.3)));
      walk = (x - exitX) / (STRIDE * hh);
    }
  }
  const hk = [id, x.toFixed(1), yaw.toFixed(3), hh.toFixed(0), hf.toFixed(0)].join('|');
  if (hk !== state.heroKey) {
    state.heroKey = hk;
    const h = handles[id];
    if (state.tagId !== id) { state.tagId = id; tag.querySelector('span').textContent = heroById[id].name; }
    for (const key2 in handles) handles[key2].visible = key2 === id;
    if (h) {
      const ppu = ch / HWORLD;
      Object.assign(h, { scale: hh / ppu, x: (x - cw / 2) / ppu, y: (ch / 2 - hf) / ppu, yaw: yaw, walk: walk, visible: true });
    }
    if (stage) stage.touch();
    // пока модель не загружена (или 3D недоступно), героя показывает вырезанная картинка
    ghost.classList.toggle('is-off', !!h);
    if (!h) {
      const src = IMG(heroById[id].art.front);
      if (ghost.dataset.src !== src) { ghost.dataset.src = src; ghost.src = src; }
    }
    docEl.style.setProperty('--hx', x.toFixed(1) + 'px');
    docEl.style.setProperty('--hf', hf.toFixed(1) + 'px');
    docEl.style.setProperty('--hh', hh.toFixed(1) + 'px');
  }
}

// живые 3D-герои: модели грузятся по одной, без WebGL остаются вырезанные картинки
const handles = {};
let stage = null, shadowColor = '#000000', shadowOpacity = 0.4;
const loading = {};
function tintShadow(h) {
  const sm = h.pivot.children.find((c) => c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry');
  if (sm) { sm.material.color.set(shadowColor); sm.material.opacity = shadowOpacity; sm.scale.set(0.6, 0.66, 1); }
}
function ensureHero(id) {
  if (!stage || handles[id] || loading[id]) return loading[id] || Promise.resolve();
  loading[id] = stage.add(id, { visible: false }).then((h) => {
    handles[id] = h; tintShadow(h);
    state.heroKey = ''; refresh();
  }).catch(() => {});
  return loading[id];
}
// тёмная или светлая схема определяется по фону темы: от неё зависят тень, блик и подсветка
function applyScheme() {
  const v = getComputedStyle(docEl).getPropertyValue('--c-bg').trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  let dark = false;
  if (m) {
    const n = parseInt(m[1], 16);
    const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
    dark = lum < 0.5;
  }
  shadowColor = dark ? '#000000' : '#3a2f7a';
  shadowOpacity = dark ? 0.55 : 0.32;
  stageEl.classList.toggle('is-dark', dark);
  for (const key of Object.keys(handles)) tintShadow(handles[key]);
  if (stage) {
    stage.setRim(getComputedStyle(docEl).getPropertyValue('--c-accent').trim() || '#ffffff', dark ? 1.7 : 1.3);
    stage.touch();
  }
}
async function init3d() {
  if (reduced) return;
  try {
    const mod = await import('../shared/hero3d.js');
    stage = new mod.HeroStage(canvas, { fov: FOV, distance: DIST, camY: 0, lookY: 0, dprMax: desktop ? 1.5 : 2, shadowOpacity: shadowOpacity });
    applyScheme();
    cw = canvas.clientWidth; ch = canvas.clientHeight;
    const first = scenes[Math.max(0, state.shown)].hero;
    await ensureHero(first);
    await Promise.all(HEROES.map((h) => ensureHero(h.id)));
  } catch (err) {
    stage = null;
  }
}

// закрыть меню «Разделы» по клику на пункт
qa('.s1-sheet a').forEach((a) => a.addEventListener('click', () => { const sh = q('.s1-sheet'); if (sh && sh.hidePopover) sh.hidePopover(); }));

// запуск: сцена работает от прокрутки страницы, размеры пересчитываются при изменении окна и загрузке шрифтов
applyScheme();
layout();
onScroll(frame);
addEventListener('resize', layout);
wide.addEventListener('change', layout);
if (document.fonts) {
  document.fonts.ready.then(layout);
  document.fonts.addEventListener('loadingdone', layout);
  Promise.all([document.fonts.load('600 40px "Unbounded"', 'Аб Ab'), document.fonts.load('400 16px "Golos Text"', 'Аб Ab')]).then(layout).catch(() => {});
}
addEventListener('load', () => layout());
new ResizeObserver(layoutSoon).observe(document.body);
init3d();
`;

// Выбор героя на первом экране: список строками, как в варианте. Нажатие выводит героя на сцену.
const PICK_HTML = '<p class="s1-pick__label">Герои наших игр <span>нажмите, чтобы вывести на сцену</span></p>'
  + '<ul class="s1-pick">'
  + HEROES.map((h, i) => '<li><button class="s1-pick__btn" type="button" data-hero="' + h.id + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">'
    + '<span class="s1-pick__name">' + h.name + '<small>Герой «Галактических каникул»</small></span>'
    + '<span class="s1-pick__par">' + (i === 0 ? 'на сцене' : 'вывести') + '</span>'
    + '<img class="s1-pick__img" data-art="' + h.art.front + '" alt="" width="112" height="112" decoding="async">'
    + '<span class="s1-pick__plus" aria-hidden="true">' + ico('plus', 's1-pick__ico--off') + ico('check', 's1-pick__ico--on') + '</span>'
    + '</button></li>').join('')
  + '</ul>';

const PICK_CSS = `
.s1-pick__label { margin: 48px 16px 8px; color: var(--c-soft); font-size: 13px; font-weight: 500; line-height: 1.4; }
.s1-pick__label span { margin-left: 8px; font-weight: 400; opacity: 0.8; }
.s1-pick { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.s1-pick li:nth-child(even) .s1-pick__btn { background: color-mix(in srgb, var(--c-ink) 4%, transparent); }
.s1-pick__btn { display: grid; grid-template-columns: minmax(0, 1fr) 108px 56px 32px; gap: 12px; align-items: center; width: 100%; min-height: 72px; padding: 8px 12px 8px 16px; border: 0; border-radius: 20px; background: none; color: var(--c-ink); text-align: left; font: inherit; cursor: pointer; transition: background-color 0.2s, box-shadow 0.2s; }
.s1-pick__btn:hover { background: var(--c-surface); }
.s1-pick__btn[aria-pressed="true"] { background: var(--c-surface); box-shadow: inset 0 0 0 1px var(--c-line); }
.s1-pick__name { font-weight: 600; font-size: 16px; line-height: 1.3; }
.s1-pick__name small { display: block; margin-top: 2px; color: var(--c-soft); font-size: 13px; font-weight: 400; }
.s1-pick__par { color: var(--c-soft); font-size: 14px; line-height: 1.3; }
.s1-pick__img { justify-self: center; width: 56px; height: 56px; object-fit: contain; object-position: bottom; filter: drop-shadow(0 8px 8px color-mix(in srgb, var(--c-ink) 25%, transparent)); transition: transform 0.3s ease; }
.s1-pick__btn:hover .s1-pick__img { transform: scale(1.06); }
.s1-pick__plus { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: var(--c-ink); transition: background-color 0.2s, color 0.2s; }
.s1-pick__plus .s1-ic { width: 18px; height: 18px; }
.s1-pick__btn:hover .s1-pick__plus { background: var(--c-ink); color: var(--c-bg); }
.s1-pick__ico--on { display: none; }
.s1-pick__btn[aria-pressed="true"] .s1-pick__plus { background: var(--c-ink); color: var(--c-bg); }
.s1-pick__btn[aria-pressed="true"] .s1-pick__ico--on { display: block; }
.s1-pick__btn[aria-pressed="true"] .s1-pick__ico--off { display: none; }
@media (max-width: 767px) {
  .s1-pick__btn { grid-template-columns: minmax(0, 1fr) 84px 48px 32px; gap: 8px; padding: 8px 8px 8px 12px; }
  .s1-pick__img { width: 48px; height: 48px; }
}
`;
const PICK_JS = `
// Выбор героя: нажатие переключает подсветку и выводит героя на сцену (событие s1:hero, его слушает сцена).
const picks = Array.from(root.querySelectorAll('[data-hero]'));
root.querySelectorAll('.s1-pick__img').forEach((img) => { img.src = '../shared/img/' + img.getAttribute('data-art'); });
picks.forEach((b) => {
  b.addEventListener('click', () => {
    picks.forEach((x) => {
      const on = x === b;
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
      const par = x.querySelector('.s1-pick__par');
      if (par) par.textContent = on ? 'на сцене' : 'вывести';
    });
    document.dispatchEvent(new CustomEvent('s1:hero', { detail: { id: b.getAttribute('data-hero') } }));
  });
});
`;

/* ---------------- Блоки раздела ---------------- */
const MAKE = (type, props, box = {}) => newBlock(type, { props, box: { anim: 'none', width: 'full', ...box } });
const COL = (anchor, pad = 40, extra = {}) => ({ cssClass: 's1-col', anchor: anchor || '', padTop: pad, padBottom: 40, ...extra });
const START = (anchor) => COL(anchor, 128, { padBottom: 72 });
const flipNums = (pairs) => pairs.map(([a, b]) => ({ value: b, text: a }));
const scene = (html, css, js, note, box = {}) => MAKE('misc.scene', { html, css, js, minHeight: 0, note }, { padTop: 0, padBottom: 0, cssClass: 's1-stage-sec', ...box });
const sceneCol = (html, css, js, note) => MAKE('misc.scene', { html, css, js, minHeight: 0, note }, { padTop: 0, padBottom: 0, width: 'full', cssClass: 's1-col s1-scene-col', anim: 'none' });

function buildPage() {
  const blocks = [];

  // сцена: закреплённый слой, нулевая высота в потоке (на телефоне — полоса сверху)
  blocks.push(scene(STAGE_HTML, STAGE_CSS, STAGE_JS, 'Сцена варианта «Soft 3D»: капля, герой, заголовки разделов и меню. Заголовки разделов и героев — в CHAPTERS.'));

  // 1. Первый экран
  blocks.push(MAKE('base.heading', { eyebrow: '', title: BRAND.slogan, subtitle: '', size: 'm' }, START('top')));
  blocks.push(MAKE('text.lead', { text: BRAND.about }, COL('', 0)));
  blocks.push(MAKE('base.buttons', { items: [
    { text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' },
    { text: 'Смотреть трейлер', href: '#trailer', kind: 'ghost', target: '' },
  ] }, COL('', 24)));
  blocks.push(MAKE('features.numbers', { title: '', items: FACTS.map(([value, text]) => ({ value, text })) }, COL('', 48)));
  blocks.push(MAKE('features.checklist', { title: 'Что входит в выезд', columns: '1', items: INCLUDED.map((text) => ({ text })) }, COL('', 40)));
  blocks.push(sceneCol(PICK_HTML, PICK_CSS, PICK_JS, 'Выбор героя: нажатие выводит героя на сцену слева.'));
  blocks.push(MAKE('text.note', { kind: 'info', icon: '', title: '', text: 'С нами уже играли: ' + CLIENTS.join(', ') }, COL('', 24, { padBottom: 0 })));

  // 2. ASTRO Games
  blocks.push(MAKE('base.heading', { eyebrow: '', title: 'Шесть миров на одной арене', subtitle: '', size: 'm' }, START('astro-games')));
  blocks.push(MAKE('text.lead', { text: ASTRO_GAMES.lead }, COL('', 0)));
  blocks.push(MAKE('features.numbers', { title: '', items: flipNums(ASTRO_GAMES.facts) }, COL('', 48)));
  blocks.push(MAKE('cards.list', { title: 'Два формата', lead: '', note: '', items: ASTRO_GAMES.formats.map(([name, genre]) => ({ name, genre })) }, COL('', 48)));
  blocks.push(MAKE('cards.grid', { title: 'Миры', lead: '', items: ASTRO_GAMES.worlds.map((w) => ({
    img: IMG(w.img), name: w.name, tags: w.genre + ' · ' + w.facts[0][1], text: w.logline,
  })) }, COL('', 48)));

  // 3. Галактические каникулы и трейлер
  blocks.push(MAKE('base.heading', { eyebrow: '', title: 'Восемь игр для всей семьи', subtitle: '', size: 'm' }, START('kanikuly')));
  blocks.push(MAKE('text.lead', { text: KANIKULY.lead }, COL('', 0)));
  blocks.push(MAKE('features.numbers', { title: '', items: KANIKULY.facts.map(([value, text]) => ({ value, text })) }, COL('', 48)));
  blocks.push(MAKE('media.videogrid', { columns: '2', items: KANIKULY.games.map((g) => ({
    video: VIDEO(g.video), poster: IMG(g.img), title: g.name, meta: g.place + ' · ' + g.skill,
  })) }, COL('', 48)));
  blocks.push(MAKE('astro.trailer', {
    title: 'Трейлер «Галактических каникул»', lead: '',
    video: VIDEO(KANIKULY.trailer.video), poster: IMG(KANIKULY.trailer.poster),
    button: 'Смотреть со звуком', caption: 'Трейлер, ' + KANIKULY.trailer.seconds + ' секунд, со звуком',
  }, COL('trailer', 48)));

  // 4. Майнкрафт VR
  blocks.push(MAKE('base.heading', { eyebrow: '', title: 'Семь квестов и три режима', subtitle: '', size: 'm' }, START('minecraft')));
  blocks.push(MAKE('text.lead', { text: MINECRAFT.lead }, COL('', 0)));
  blocks.push(MAKE('features.numbers', { title: '', items: flipNums(MINECRAFT.facts) }, COL('', 48)));
  blocks.push(MAKE('cards.grid', { title: 'Сюжетный квест', lead: '', items: MINECRAFT.quests.map((q) => ({
    img: IMG(q.img), name: q.name, tags: q.genre + ' · ' + q.duration, text: q.logline,
  })) }, COL('', 48)));
  blocks.push(MAKE('cards.grid', { title: 'Соревновательный режим', lead: '', items: MINECRAFT.modes.map((m) => ({
    img: IMG(m.img), name: m.name + ' · ' + m.subtitle, tags: m.genre + ' · ' + m.round, text: m.logline,
  })) }, COL('', 48)));

  // 5. VR-игры
  blocks.push(MAKE('base.heading', { eyebrow: '', title: 'Известные хиты под возраст гостей', subtitle: '', size: 'm' }, START('vr-games')));
  blocks.push(MAKE('text.lead', { text: VR_GAMES.lead }, COL('', 0)));
  if (VR_GAMES.draft) blocks.push(MAKE('text.note', { kind: 'warn', icon: '', title: 'Черновик', text: VR_GAMES.draftNote }, COL('', 24)));
  blocks.push(MAKE('cards.list', { title: 'Игра', lead: '', note: '', items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })) }, COL('', 40)));

  // 6. Товары
  blocks.push(MAKE('base.heading', { eyebrow: '', title: 'Наш склад', subtitle: '', size: 'm' }, START('products')));
  blocks.push(MAKE('text.lead', { text: PRODUCTS.lead }, COL('', 0)));
  blocks.push(MAKE('shop.products', { title: '', lead: '', items: PRODUCTS.groups.flatMap((g) => g.items.map((p) => ({
    group: g.name,
    img: p.img ? IMG(p.img) : '',
    name: p.name,
    text: p.text,
    price: p.price,
    buttonText: 'Узнать цену в Telegram',
    href: BRAND.telegram + '?text=' + encodeURIComponent('Здравствуйте. Подскажите цену: ' + p.name),
  }))) }, COL('', 48)));

  // 7. Калькулятор и тарифы
  blocks.push(MAKE('base.heading', { eyebrow: '', title: 'Сколько стоит ваш праздник', subtitle: '', size: 'm' }, START('calc')));
  blocks.push(MAKE('text.lead', { text: 'Четыре ответа, и калькулятор подберёт тариф. Цена «от» указана за два часа, точную сумму посчитает менеджер.' }, COL('', 0)));
  blocks.push(MAKE('price.calc', {
    title: '', lead: '', labelType: 'Формат', labelGuests: 'Гостей', labelHours: 'Сколько часов',
    labelProgram: 'Программа', note: 'Точную сумму посчитает менеджер', ctaText: 'Отправить расчёт в Telegram',
  }, COL('', 40)));
  blocks.push(MAKE('price.plans', {
    title: 'Все тарифы', lead: '', note: 'Минимум ' + TARIFFS.minHours + ' часа',
    items: [
      ...TARIFFS.birthday.map((t) => ({ kind: 'День рождения', name: t.name, from: t.from, tagline: t.tagline, features: t.features.join('\n'), hit: !!t.hit, buttonText: 'Выбрать', href: BRAND.telegram })),
      ...TARIFFS.corporate.map((t) => ({ kind: 'Корпоратив', name: t.name, from: t.from, tagline: t.tagline, features: t.features.join('\n'), hit: !!t.hit, buttonText: 'Выбрать', href: BRAND.telegram })),
    ],
  }, COL('', 48)));

  // 8. Статьи, вопросы, для агентств
  blocks.push(MAKE('base.heading', { eyebrow: '', title: 'Из нашего блога', subtitle: '', size: 'm' }, START('articles')));
  blocks.push(MAKE('blog.feed', { title: '', lead: '', items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })) }, COL('', 0)));
  blocks.push(MAKE('fun.faq', { title: 'Частые вопросы', items: FAQ.map(([question, answer]) => ({ question, answer })), openFirst: false, single: true }, COL('', 48)));
  blocks.push(MAKE('cta.band', {
    title: PARTNERS.title, text: PARTNERS.text,
    buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'outline', target: '_blank' }],
  }, COL('', 48)));

  // 9. Контакты и подвал
  blocks.push(MAKE('base.heading', { eyebrow: '', title: 'Привезём праздник к вам', subtitle: '', size: 'm' }, START('contact')));
  blocks.push(MAKE('text.lead', { text: 'Дом, офис, школа, ресторан, летом улица. Хватит четырёх квадратных метров.' }, COL('', 0)));
  blocks.push(MAKE('cta.buttons', {
    title: BRAND.phone, text: '', size: 'm',
    buttons: [
      { text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' },
      { text: 'Telegram', href: BRAND.telegram, kind: 'ghost', target: '_blank' },
      { text: 'MAX', href: BRAND.max, kind: 'ghost', target: '_blank' },
    ],
  }, COL('', 40)));
  blocks.push(MAKE('footer.simple', {
    logo: BRAND.name, text: '',
    links: BRAND.legal.map(([label, href]) => ({ label, href, target: '_blank' })),
    copyright: BRAND.copyright,
  }, COL('', 48, { padBottom: 96 })));

  return blocks;
}

/* ---------------- Тема и стиль варианта ---------------- */
// Только переменные темы и классы блоков. Правьте по разделам; палитра из настроек перекрасит всё.
const SKIN_CSS = `
/* ---- Колонка «склад»: блоки раздела справа, как в варианте. На телефоне — на всю ширину под полосой сцены ---- */
.s1-col > .blk__inner { box-sizing: border-box; width: 100%; max-width: none; padding-left: 0; padding-right: 0; }
@media (min-width: 1024px) {
  .s1-col > .blk__inner { width: 36vw; max-width: 640px; margin-left: 60vw; margin-right: 0; }
}
@media (max-width: 1023px) {
  .s1-col > .blk__inner { max-width: 640px; margin: 0 auto; padding: 0 16px; }
}
.s1-stage-sec { z-index: 2; padding: 0 !important; }
@media (max-width: 1023px) {
  .s1-stage-sec .b-scene__root { min-height: 58svh !important; }
}

/* ---- Типографика заголовков и текста ---- */
.s1-col .b-base-heading__title { font-family: var(--font-head); font-weight: 400; font-size: clamp(30px, 2.9vw, 44px); line-height: 1.1; letter-spacing: -0.02em; text-wrap: balance; max-width: 12em; color: var(--c-ink); }
@media (max-width: 1023px) { .s1-col .b-base-heading__title { font-size: clamp(28px, 7.6vw, 40px); } }
@media (max-width: 1023px) {
  .s1-col .b-cards-grid__card { flex-direction: column; }
  .s1-col .b-cards-grid__media { width: 100%; min-height: 0; aspect-ratio: 16 / 10; }
}
.s1-col .b-base-heading__sub, .s1-col .b-text-lead__p { color: var(--c-soft); font-size: 17px; line-height: 1.5; max-width: 46ch; margin-top: 20px; }
.s1-col h2, .s1-col h3 { font-family: var(--font-head); font-weight: 600; letter-spacing: -0.02em; line-height: 1.15; }
.s1-col .t-small { font-size: 14px; }
/* заголовки внутри блоков колонки («Соревновательный режим») уже колонки: мельче и с переносом */
.s1-col .t-h2:not(.b-base-heading__title) { font-size: clamp(24px, 2.1vw, 32px); overflow-wrap: break-word; hyphens: auto; }

/* ---- Кнопки: скругление 20 px, объёмная тень, тёмная основная кнопка как в варианте ---- */
.s1-col .btn { border-radius: 20px; min-height: 52px; font-weight: 600; box-shadow: 0 16px 24px -16px color-mix(in srgb, var(--c-ink) 40%, transparent); }
.s1-col .btn--primary { background: var(--c-ink); color: var(--c-bg); }
.s1-col .btn--outline { border-radius: 20px; }

/* ---- Ключевые цифры: карточки-подложки без тени, значение шрифтом заголовков ---- */
.s1-col .b-features-numbers__item { border-radius: 24px; background: var(--c-surface); box-shadow: none; border: 0; padding: 16px 20px; }
.s1-col .b-features-numbers__value { font-family: var(--font-head); font-weight: 600; font-size: 19px; line-height: 1.2; letter-spacing: -0.02em; }

/* ---- Строки списков: чередующаяся подложка и скругление 20 px ---- */
.s1-col .b-cards-list__row { border-radius: 20px; }
.s1-col .b-cards-list__row:nth-child(even) { background: color-mix(in srgb, var(--c-ink) 4%, transparent); }
.s1-col .b-cards-list__name { font-weight: 600; font-size: 16px; }

/* ---- Карточки игр, квестов, товаров и тарифов: мягкие большие скругления ---- */
/* карточки игр и квестов: в колонке строками с миниатюрой слева, как в варианте */
.blk.s1-col .b-cards-grid__list.grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
.s1-col .b-cards-grid__card { flex-direction: row; align-items: stretch; border-radius: 28px; }
.s1-col .b-cards-grid__media { width: 128px; min-height: 128px; flex: none; aspect-ratio: auto; border-radius: 0; }
.s1-col .b-cards-grid__body { padding: 16px 20px; gap: 8px; }
.s1-col .b-cards-grid__tag { font-size: 13px; }
.s1-col .b-cards-grid__card, .s1-col .b-shop-products__item, .s1-col .b-price-plans__item { border-radius: 32px; }
.s1-col .b-price-plans__item--hit { box-shadow: inset 0 0 0 2px var(--c-accent), var(--shadow); }
/* товары, тарифы и калькулятор: в колонке один столбец, как в варианте */
/* специфичность выше, чем у узких сеток блоков (@container .b-… .…__list.grid--3) */
.blk.s1-col .b-shop-products__list.grid, .blk.s1-col .b-price-plans__list-cards.grid, .blk.s1-col .b-shop-products__list, .blk.s1-col .b-price-plans__list-cards { grid-template-columns: minmax(0, 1fr); gap: 12px; }
.s1-col .b-price-calc__box, .s1-col .b-price-calc__form { grid-template-columns: minmax(0, 1fr); }
.s1-col .b-price-calc__box { border-radius: 32px; background: var(--c-surface); box-shadow: 0 24px 48px -24px color-mix(in srgb, var(--c-ink) 30%, transparent); padding: 24px; }
.s1-col .b-media-videogrid__card { border-radius: 28px; }

/* ---- Лента статей и вопросы: строки 20 px, открытый ответ на подложке ---- */
.s1-col .b-blog-feed__item { border-radius: 20px; }
.blk.s1-col .b-blog-feed__list, .blk.s1-col .b-blog-feed__list.grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
.s1-col .b-fun-faq__item { border-radius: 20px; }
.s1-col .b-fun-faq__item[open] { background: var(--c-surface); box-shadow: 0 24px 48px -24px color-mix(in srgb, var(--c-ink) 30%, transparent); }

/* ---- Полоса для агентств и подвал ---- */
.s1-col .b-cta-band__panel { border-radius: 28px; background: var(--c-surface); }
.s1-col .b-cta-band__title { font-family: var(--font-head); font-weight: 600; font-size: 17px; }
.s1-col .b-footer-simple a { color: var(--c-soft); }
.s1-col .b-footer-simple a:hover { color: var(--c-ink); }
`;

/* ---------------- Шаблон ---------------- */
export default {
  id: 's1-soft3d',
  name: 'Soft 3D',
  description: 'Мягкие объёмные формы: сцена с героями и каплей слева, справа список строками и скруглённые карточки.',
  thumb: '../_shots/s1.jpg',
  create() {
    const project = newProject('ASTRO VR', {
      theme: {
        palette: 'lavender',
        colors: {},
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'soft',
        radius: null,
        container: 1200,
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR на праздники и мероприятия в Москве',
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
