// Шаблон «Лобби» (v5-lobby): перенос варианта ../v5-lobby/ в блоки конструктора.
// Тема: мятный фон, небесный акцент, фиолетовые заголовки и кнопки, плоские карточки с пунктирными линиями.
// Сцены на прокрутке (выбор героя на первом экране и восемь игр «Галактических каникул») перенесены
// блоком «Сцена с кодом» (misc.scene) с настоящим кодом варианта. Текст сцен правится в HTML панели «Контент».

import { newProject, newPage, newBlock } from '../engine/model.js';
import { BRAND, ASTRO_GAMES, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, ARTICLES, PARTNERS, FAQ, CLIENTS, FACTS, INCLUDED, KANIKULY } from '../../shared/data.js';

/* ============ Сцена 1. Выбор героя на первом экране ============ */

const PICK_HTML = `
<div class="lobby-pick">
  <div class="lobby-pick__sky" aria-hidden="true"><i></i><i></i><b></b></div>
  <div class="lobby-pick__head">
    <h1 class="lobby-pick__title">Выбери героя для VR‑праздника</h1>
    <p class="lobby-pick__sub">ASTRO VR привозит шлемы и собственные игры на день рождения или корпоратив в Москве. Герой проведёт вас по странице до расчёта цены</p>
  </div>
  <div class="lobby-pick__stage">
    <canvas class="lobby-pick__canvas" aria-hidden="true"></canvas>
    <div class="lobby-pick__flat" aria-hidden="true"></div>
    <div class="lobby-pick__names" role="group" aria-label="Выбор героя">
      <button class="lobby-pick__name" type="button" data-pick="cat" aria-pressed="true">Кошка</button>
      <button class="lobby-pick__name" type="button" data-pick="alien" aria-pressed="false">Инопланетянин</button>
      <button class="lobby-pick__name" type="button" data-pick="octopus" aria-pressed="false">Осьминог</button>
      <button class="lobby-pick__name" type="button" data-pick="bunny" aria-pressed="false">Зайка</button>
    </div>
  </div>
  <div class="lobby-pick__go">
    <a class="btn btn--primary" href="#calc">Рассчитать праздник</a>
    <a class="btn btn--outline" href="#start">Пойти за героем</a>
  </div>
</div>`;

// Все цвета — переменные темы. Фон неба — --c-accent-2, мятный купол — --c-bg.
const PICK_CSS = `
/* Выбор героя: небо, мятный купол, подиумы. Размеры и цвета — через переменные темы. */
.lobby-pick { position: relative; min-height: 100vh; min-height: 100svh; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; padding-top: 32px; background: color-mix(in srgb, var(--c-accent-2) 60%, var(--c-bg)); overflow: hidden; isolation: isolate; margin-inline: calc(var(--gutter) * -1); }
.lobby-pick__sky { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
.lobby-pick__sky b { position: absolute; left: -25%; right: -25%; bottom: -62%; height: 100%; border-radius: 50%; background: var(--c-bg); }
.lobby-pick__sky i { position: absolute; left: 50%; bottom: -40%; width: 150vmax; height: 150vmax; margin-left: -75vmax; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--c-surface) 75%, transparent); }
.lobby-pick__sky i + i { width: 104vmax; height: 104vmax; margin-left: -52vmax; bottom: -46%; }
.lobby-pick__head { text-align: center; padding: 0 var(--gutter); }
.lobby-pick__title { font-family: var(--font-head); font-size: clamp(28px, 4.1vw, 58px); font-weight: 800; line-height: 1.04; text-transform: uppercase; letter-spacing: -0.01em; color: var(--c-ink); max-width: 16ch; margin: 0 auto; }
.lobby-pick__sub { max-width: 60ch; margin: 16px auto 0; font-size: 18px; color: var(--c-ink); }
.lobby-pick__stage { position: relative; height: min(62vh, 560px); min-height: 340px; margin-top: 8px; cursor: pointer; touch-action: pan-y; }
.lobby-pick__canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 0.5s ease; }
.lobby-pick__flat { position: absolute; inset: 0 4% 0 4%; display: flex; justify-content: space-around; align-items: flex-end; padding-bottom: 40px; transition: opacity 0.3s ease; }
.lobby-pick__flat img { height: 78%; width: auto; opacity: 0.6; transform: scale(0.9); transform-origin: 50% 100%; transition: opacity 0.3s ease, transform 0.3s ease; }
.lobby-pick__flat img.is-on { opacity: 1; transform: none; }
.lobby-pick__stage.is-3d .lobby-pick__canvas { opacity: 1; }
.lobby-pick__stage.is-3d .lobby-pick__flat { opacity: 0; pointer-events: none; }
/* имена героев: в ряд под стенкой, на широком экране — под каждым героем */
.lobby-pick__names { position: absolute; inset: auto 4% -4px 4%; display: flex; justify-content: space-around; }
.lobby-pick__names.is-abs { inset: auto 0 -4px 0; display: block; height: 44px; }
.lobby-pick__name { height: 44px; padding: 0 16px; border: 0; border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink); font: inherit; font-weight: 600; font-size: 16px; white-space: nowrap; box-shadow: inset 0 0 0 1.5px var(--c-line); transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease; }
.lobby-pick__names.is-abs .lobby-pick__name { position: absolute; left: 0; bottom: 0; translate: calc(var(--x, 50vw) - 50%) 0; transition: translate 0.5s ease, background-color 0.2s ease, color 0.2s ease; }
.lobby-pick__name:hover { background: color-mix(in srgb, var(--c-accent-2) 60%, var(--c-surface)); }
.lobby-pick__name:active { transform: scale(0.97); }
.lobby-pick__name[aria-pressed="true"] { background: var(--c-accent); color: var(--c-on-accent); box-shadow: none; }
.lobby-pick__name:focus-visible { outline: 2px solid var(--c-ink); outline-offset: 3px; }
.lobby-pick__go { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; padding: 36px var(--gutter) 40px; }
@media (max-width: 1099px) {
  .lobby-pick { padding-top: 24px; }
  .lobby-pick__names { inset: auto 8px -4px 8px; justify-content: space-between; }
  .lobby-pick__name { padding: 0 10px; font-size: 14px; height: 40px; }
  .lobby-pick__stage { height: 52vh; min-height: 340px; }
}
@media (max-width: 420px) {
  .lobby-pick__name { padding: 0 8px; font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) {
  .lobby-pick__canvas, .lobby-pick__flat img, .lobby-pick__name, .lobby-pick__names.is-abs .lobby-pick__name { transition: none; }
}
`;

// Код сцены. Все поиски элементов — от root. Пути ../shared/ переписываются движком сами.
// Текст героев и названия берутся из ../shared/data.js (HEROES). Без обратных кавычек и без подстановок в строках.
const PICK_JS = `
// Выбор героя на первом экране: четыре героя стоят на подиумах.
// Клик по герою или по его имени выбирает героя. Прокрутка страницы отодвигает выбранного героя назад
// и заставляет его идти. Без WebGL остаются плоские картинки. Тексты правятся в HTML выше.
import * as THREE from 'three';
import { HeroStage } from '../shared/hero3d.js';
import { onScroll, refresh, clamp, reduced } from '../shared/scroll.js';
import { HEROES } from '../shared/data.js';

const IDS = HEROES.map(function (h) { return h.id; });
const COLOR = {};
HEROES.forEach(function (h) { COLOR[h.id] = h.color; });
const TAN = Math.tan((13 * Math.PI) / 180); // половина угла камеры HeroStage (fov 26)
const screenX = [0, 0, 0, 0];               // экранная координата каждого героя, пишется в place()

const stageEl = root.querySelector('.lobby-pick__stage');
const canvas = root.querySelector('.lobby-pick__canvas');
const flatEl = root.querySelector('.lobby-pick__flat');
const namesEl = root.querySelector('.lobby-pick__names');
const btns = IDS.map(function (id) { return namesEl.querySelector('[data-pick="' + id + '"]'); });

let hero = 'cat';
try { const saved = localStorage.getItem('lobby-hero'); if (COLOR[saved]) hero = saved; } catch (e) { /* приватный режим */ }

// плоские картинки героев (запасной вид без WebGL)
IDS.forEach(function (id) {
  const im = document.createElement('img');
  im.setAttribute('src', '../shared/img/m-' + id + '-front.webp');
  im.setAttribute('alt', '');
  im.dataset.hero = id;
  flatEl.appendChild(im);
});

const S = { sel: IDS.indexOf(hero), sp: 1, zf: 0.35, tight: false, cx: 0, out: 0, walk: 0, look: 0, spin: 0, spinWalk: 0, running: false, w: 1, h: 1 };
let live = null;      // функции 3D-сцены, появляются после загрузки героев
let pickFrame = null; // обработчик прокрутки, тоже после загрузки

function markUi(id) {
  flatEl.querySelectorAll('img').forEach(function (im) { im.classList.toggle('is-on', im.dataset.hero === id); });
  btns.forEach(function (b, i) { b.setAttribute('aria-pressed', String(IDS[i] === id)); });
}

function choose(id) {
  if (!COLOR[id]) return;
  hero = id;
  S.sel = IDS.indexOf(id);
  S.spin = reduced ? 0 : Math.PI * 2; // выбранный герой делает оборот
  S.look = 0;
  markUi(id);
  try { localStorage.setItem('lobby-hero', id); } catch (e) { /* приватный режим */ }
  // сообщить сцене «Маршрут»: спутник меняется на выбранного героя
  window.dispatchEvent(new CustomEvent('lobby-hero', { detail: id }));
  if (live) { live.place(); live.kick(); }
}

markUi(hero);

namesEl.addEventListener('click', function (e) {
  const b = e.target.closest('[data-pick]');
  if (b) choose(b.dataset.pick);
});

// клик по сцене: выбирается ближайший герой к точке нажатия
stageEl.addEventListener('click', function (e) {
  if (e.target.closest('.lobby-pick__names')) return;
  const w = stageEl.clientWidth || 1;
  const x = e.clientX - stageEl.getBoundingClientRect().left;
  let best = 0, bestD = Infinity;
  IDS.forEach(function (id, i) {
    const sx = live ? screenX[i] : (i + 0.5) * w / IDS.length;
    if (Math.abs(sx - x) < bestD) { bestD = Math.abs(sx - x); best = i; }
  });
  choose(IDS[best]);
});

if (!reduced) {
  // наклон головы за указателем мыши (на телефоне не нужен)
  stageEl.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || !live) return;
    const x = e.clientX - stageEl.getBoundingClientRect().left;
    S.look = clamp(((x - screenX[S.sel]) / S.w) * 2.6, -0.7, 0.7);
    live.kick();
  });
  stageEl.addEventListener('pointerleave', function () { S.look = 0; if (live) live.kick(); });
}

// прокрутка: выбранный герой уходит назад и идёт
onScroll(function (y, vh) {
  if (!root.isConnected) return;
  if (pickFrame) pickFrame(y, vh);
});

function podium(color) {
  const g = new THREE.Group();
  const c = new THREE.Color(color), side = c.clone().multiplyScalar(0.7);
  const mat = function (col) { return new THREE.MeshBasicMaterial({ color: col }); };
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 64), [mat(side), mat(c), mat(side)]);
  ring.position.y = -0.08;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 64), [mat(0xddd6f0), mat(0xffffff), mat(0xddd6f0)]);
  top.position.y = -0.025;
  g.add(ring, top);
  return g;
}

async function initPick() {
  let stage, hs;
  try {
    const ink = getComputedStyle(stageEl).getPropertyValue('--c-ink').trim() || '#000000';
    stage = new HeroStage(canvas, { rim: 0xffffff, shadow: ink, shadowOpacity: 0.18, distance: 3.2, camY: 0.62, lookY: 0.38 });
    hs = await Promise.all(IDS.map(function (id) { return stage.add(id, { visible: false }); }));
  } catch (e) { return; } // без WebGL остаются плоские герои
  const pods = hs.map(function (h, i) { const p = podium(COLOR[IDS[i]]); h.pivot.add(p); return p; });
  const cur = hs.map(function () { return { x: 0, z: -0.2, s: 0.86, yaw: 0 }; });

  function target(i) {
    const x = (i - 1.5) * S.sp;
    if (i === S.sel) return { x: x, z: S.zf, s: 1, yaw: S.look * (1 - S.out) + S.out * 1.15 };
    return { x: x, z: -0.2, s: 0.86, yaw: Math.sign(S.sel - i) * 0.4 };
  }
  function apply() {
    hs.forEach(function (h, i) {
      const c = cur[i];
      h.x = c.x; h.z = c.z; h.scale = c.s;
      h.yaw = c.yaw + (i === S.sel ? S.spin : 0);
      h.walk = i === S.sel ? S.walk + S.spinWalk : 0;
    });
    stage.touch();
  }
  function step() {
    let moving = 0;
    hs.forEach(function (h, i) {
      const t = target(i), c = cur[i];
      ['x', 'z', 's', 'yaw'].forEach(function (k) {
        const d = t[k] - c[k];
        moving = Math.max(moving, Math.abs(d));
        c[k] = reduced ? t[k] : c[k] + d * 0.14;
      });
    });
    // на узком экране камера чуть сдвигается к выбранному, чтобы крайний герой не резался краем
    const tcx = S.tight ? (S.sel - 1.5) * S.sp * 0.5 : 0, dcx = tcx - S.cx;
    S.cx = reduced ? tcx : S.cx + dcx * 0.14;
    stage.cam.x = S.cx;
    moving = Math.max(moving, Math.abs(dcx));
    if (S.spin > 0.004) { S.spinWalk += S.spin * 0.028; S.spin *= 0.9; moving = 1; } else S.spin = 0;
    apply();
    if (moving > 0.002 && !reduced) requestAnimationFrame(step); else S.running = false;
  }
  function kick() { if (!S.running) { S.running = true; requestAnimationFrame(step); } }
  function place() {
    const abs = S.w >= 760; // имена под героями только на широком экране
    namesEl.classList.toggle('is-abs', abs);
    const cx = S.tight ? (S.sel - 1.5) * S.sp * 0.5 : 0;
    hs.forEach(function (h, i) {
      const t = target(i);
      screenX[i] = (0.5 + (0.5 * (t.x - cx)) / ((stage.cam.distance - t.z) * TAN * (S.w / S.h))) * S.w;
      if (abs) btns[i].style.setProperty('--x', screenX[i].toFixed(1) + 'px');
    });
  }
  function layout() {
    S.w = stageEl.clientWidth; S.h = stageEl.clientHeight;
    if (!S.w || !S.h) return;
    const aspect = S.w / S.h;
    S.tight = aspect < 1.7; // телефон: герои плотнее, выбранный выходит дальше вперёд
    S.zf = S.tight ? 0.8 : 0.35;
    pods.forEach(function (p) { p.scale.setScalar(S.tight ? 0.72 : 1); });
    const d = S.tight ? 3.9 : Math.max(3.2, 2.3 / (2 * TAN * aspect));
    const wide = 2 * TAN * (d - S.zf) * aspect; // ширина кадра на глубине выбранного героя
    S.sp = S.tight ? 0.42 : clamp((wide - 1.1) / 3, 0.44, 1.2);
    stage.cam.distance = d;
    place(); kick();
  }

  live = { place: place, kick: kick };
  new ResizeObserver(layout).observe(stageEl);
  layout();
  cur.forEach(function (c, i) { Object.assign(c, target(i)); });
  hs.forEach(function (h) { h.visible = true; });
  apply();
  try { stage.setRim(0xffffff, 1.2); } catch (e) { /* контровый свет не обязателен */ }
  stageEl.classList.add('is-3d');
  pickFrame = function (y, vh) {
    if (reduced || y > vh * 1.3) return;
    S.out = clamp(y / (vh * 0.6)); S.walk = y / 300; kick();
  };
  refresh();
}

initPick();
`;

/* ============ Сцена 2. «Галактические каникулы»: восемь игр листаются по прокрутке ============ */

const KAN_HTML = `
<div class="lobby-kan">
  <div class="lobby-kan__pin">
    <div class="lobby-kan__head">
      <h2 class="lobby-kan__title">Галактические каникулы</h2>
      <p class="lobby-kan__lead">Восемь мини-игр в космосе для всей семьи. Две команды, «Звёзды» против «Комет», дети и взрослые играют вместе.</p>
      <div class="lobby-kan__score" aria-hidden="true">
        <span>Звёзды</span>
        <span class="lobby-kan__bar"><i class="lobby-kan__scorefill"></i></span>
        <span>Кометы</span>
      </div>
    </div>
    <div class="lobby-kan__body">
      <div class="lobby-kan__screen"></div>
      <div class="lobby-kan__info" aria-live="polite"></div>
    </div>
    <ol class="lobby-kan__dots" aria-label="Восемь игр"></ol>
  </div>
</div>`;

const KAN_CSS = `
/* «Галактические каникулы»: высота секции задаёт длину прокрутки, внутри липкий блок с восемью играми. */
.lobby-kan { position: relative; height: calc(100vh + 8 * 54vh); margin-inline: calc(var(--gutter) * -1); padding-inline: var(--gutter); background: var(--c-accent-2); }
/* липкий блок стоит под шапкой сайта (она закреплена сверху, около 88 px) */
.lobby-kan__pin { position: sticky; top: 88px; height: calc(100vh - 88px); height: calc(100svh - 88px); max-width: var(--container); margin: 0 auto; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; align-content: center; gap: 28px; padding-block: 24px; }
.lobby-kan__head { display: grid; grid-template-columns: minmax(0, 1fr) minmax(240px, 340px); gap: 8px 40px; align-items: end; }
.lobby-kan__title { grid-column: 1; font-family: var(--font-head); font-size: clamp(24px, 3.1vw, 42px); font-weight: 800; line-height: 1.08; text-transform: uppercase; letter-spacing: -0.01em; color: var(--c-ink); }
.lobby-kan__lead { grid-column: 1; margin-top: 8px; font-size: 17px; line-height: 1.5; color: var(--c-ink); max-width: 62ch; }
.lobby-kan__score { grid-column: 2; grid-row: 1 / span 2; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 12px; font-weight: 600; font-size: 14px; color: var(--c-ink); padding-bottom: 6px; }
.lobby-kan__bar { display: block; height: 12px; border-radius: 6px; background: var(--c-surface); overflow: hidden; }
.lobby-kan__scorefill { display: block; height: 100%; background: var(--c-accent); transform-origin: 0 50%; transform: scaleX(0.5); transition: transform 0.6s ease; }
.lobby-kan__body { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 32px; min-height: 0; align-items: center; }
.lobby-kan__screen { position: relative; aspect-ratio: 16 / 9; max-height: 100%; width: 100%; border-radius: var(--radius); background: var(--c-surface); border: 8px solid var(--c-surface); overflow: hidden; }
.lobby-kan__shot { position: absolute; inset: 0; opacity: 0; transition: opacity 0.45s ease; }
.lobby-kan__shot.is-on { opacity: 1; }
.lobby-kan__shot img, .lobby-kan__shot video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: 16px; }
.lobby-kan__shot video { opacity: 0; transition: opacity 0.4s ease; }
.lobby-kan__shot video.is-live { opacity: 1; }
.lobby-kan__info { display: grid; min-width: 0; }
.lobby-kan__card { grid-area: 1 / 1; opacity: 0; visibility: hidden; transform: translateY(12px); transition: opacity 0.35s ease, transform 0.35s ease, visibility 0s 0.35s; }
.lobby-kan__card.is-on { opacity: 1; visibility: visible; transform: none; transition: opacity 0.35s ease, transform 0.35s ease; }
.lobby-kan__name { display: flex; align-items: center; gap: 12px; }
.lobby-kan__no { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--c-accent); color: var(--c-on-accent); font-family: var(--font-head); font-weight: 700; font-size: 15px; font-variant-numeric: tabular-nums; }
.lobby-kan__name h3 { font-family: var(--font-head); font-size: clamp(20px, 2vw, 26px); font-weight: 700; line-height: 1.2; color: var(--c-ink); }
.lobby-kan__place { margin-top: 8px; font-size: 14px; color: var(--c-soft); }
.lobby-kan__rule { margin-top: 16px; font-size: 18px; line-height: 1.45; color: var(--c-ink); }
.lobby-kan__meta { margin-top: 20px; display: grid; gap: 8px; font-size: 15px; }
.lobby-kan__meta > div { display: grid; grid-template-columns: 88px 1fr; gap: 8px; padding-top: 8px; border-top: 2px dotted var(--c-line); }
.lobby-kan__meta dt { color: var(--c-soft); }
.lobby-kan__meta dd { font-weight: 600; margin: 0; }
.lobby-kan__thumb { display: none; }
.lobby-kan__dots { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 8px; }
.lobby-kan__dots button { position: relative; display: block; width: 100%; padding: 4px; border: 0; border-radius: 12px; background: var(--c-surface); color: var(--c-ink); font: inherit; font-weight: 600; font-size: 12px; font-variant-numeric: tabular-nums; }
.lobby-kan__dots img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 8px; opacity: 0.72; transition: opacity 0.2s ease; }
.lobby-kan__dots span { position: absolute; left: 8px; top: 8px; padding: 2px 6px; border-radius: 6px; background: var(--c-surface); line-height: 1.3; }
.lobby-kan__dots button:hover img { opacity: 1; }
.lobby-kan__dots button[aria-current="true"] { background: var(--c-ink); color: var(--c-bg); }
.lobby-kan__dots button[aria-current="true"] img { opacity: 1; }
.lobby-kan__dots button:focus-visible { outline: 2px solid var(--c-ink); outline-offset: 3px; }
@media (max-height: 780px) and (min-width: 1100px) {
  .lobby-kan__lead { display: none; }
  .lobby-kan__body { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); }
  .lobby-kan__pin { gap: 20px; }
}
/* узкий экран: одна колонка, игры по-прежнему листаются, точки — полосками */
@media (max-width: 1099px) {
  .lobby-kan { height: calc(100svh + 8 * 48vh); }
  .lobby-kan__pin { grid-template-rows: auto minmax(0, 1fr) auto; align-content: stretch; gap: 12px; padding-block: 16px 12px; }
  .lobby-kan__head { display: block; }
  .lobby-kan__lead { display: none; }
  .lobby-kan__score { margin-top: 12px; }
  .lobby-kan__body { grid-template-columns: 1fr; gap: 16px; align-content: start; align-items: start; }
  .lobby-kan__screen { border-width: 6px; border-radius: 20px; }
  .lobby-kan__shot img, .lobby-kan__shot video { border-radius: 14px; }
  .lobby-kan__rule { font-size: 16px; margin-top: 12px; }
  .lobby-kan__meta { margin-top: 12px; font-size: 14px; }
  .lobby-kan__dots { gap: 4px; }
  .lobby-kan__dots img { display: none; }
  .lobby-kan__dots span { position: static; display: block; padding: 0; background: none; font-size: 14px; }
  .lobby-kan__dots button { height: 36px; padding: 0; border-radius: 10px; }
  .lobby-kan__dots button[aria-current="true"] { color: var(--c-bg); }
}
/* без движения: все восемь игр списком, без закрепления */
.lobby-kan.is-flat { height: auto; }
.lobby-kan.is-flat .lobby-kan__pin { position: static; height: auto; display: block; padding: 64px 0; }
.lobby-kan.is-flat .lobby-kan__body { display: block; margin-top: 40px; }
.lobby-kan.is-flat .lobby-kan__screen, .lobby-kan.is-flat .lobby-kan__dots { display: none; }
.lobby-kan.is-flat .lobby-kan__info { gap: 40px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.lobby-kan.is-flat .lobby-kan__card { grid-area: auto; opacity: 1; visibility: visible; transform: none; }
.lobby-kan.is-flat .lobby-kan__thumb { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 16px; margin-bottom: 16px; }
@media (max-width: 1099px) {
  .lobby-kan.is-flat .lobby-kan__info { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .lobby-kan__scorefill, .lobby-kan__card, .lobby-kan__shot, .lobby-kan__shot video { transition: none; }
}
`;

const KAN_JS = `
// «Галактические каникулы»: восемь игр. Сцена закреплена на экране, номер игры зависит от прокрутки:
// справа кадр игры (видео играет только когда игра на экране), слева название, правило и сюрприз.
// Игры и тексты — из ../shared/data.js (KANIKULY.games). Внизу — точки для перехода к игре.
import { KANIKULY } from '../shared/data.js';
import { onScroll, clamp, absTop, reduced } from '../shared/scroll.js';

const games = KANIKULY.games;
const N = games.length;
const split = [0.5, 0.58, 0.46, 0.61, 0.42, 0.55, 0.48, 0.6]; // условный счёт табло: только для живости, не данные
const kanEl = root.querySelector('.lobby-kan');
const pin = kanEl.querySelector('.lobby-kan__pin');
const screenEl = kanEl.querySelector('.lobby-kan__screen');
const infoEl = kanEl.querySelector('.lobby-kan__info');
const dotsEl = kanEl.querySelector('.lobby-kan__dots');
const fillEl = kanEl.querySelector('.lobby-kan__scorefill');
const sec = root.closest('.blk') || root;

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

screenEl.innerHTML = games.map(function (g) {
  return '<div class="lobby-kan__shot"><img alt="Кадр игры «' + esc(g.name) + '»" width="1600" height="901"><video muted playsinline loop preload="none" tabindex="-1" aria-hidden="true"></video></div>';
}).join('');
const shotEls = Array.prototype.slice.call(screenEl.querySelectorAll('.lobby-kan__shot'));
shotEls.forEach(function (s, i) {
  s.querySelector('img').dataset.src = '../shared/img/' + games[i].img;
  s.querySelector('video').dataset.src = '../shared/video/' + games[i].video;
});

infoEl.innerHTML = games.map(function (g) {
  return '<article class="lobby-kan__card">'
    + '<img class="lobby-kan__thumb" alt="Кадр игры «' + esc(g.name) + '»" width="1600" height="901" loading="lazy">'
    + '<div class="lobby-kan__name"><span class="lobby-kan__no">' + esc(g.no) + '</span><h3>' + esc(g.name) + '</h3></div>'
    + '<p class="lobby-kan__place">' + esc(g.place) + '</p>'
    + '<p class="lobby-kan__rule">' + esc(g.rule) + '</p>'
    + '<dl class="lobby-kan__meta"><div><dt>Навык</dt><dd>' + esc(g.skill) + '</dd></div><div><dt>Сюрприз</dt><dd>' + esc(g.twist) + '</dd></div></dl>'
    + '</article>';
}).join('');
const cardEls = Array.prototype.slice.call(infoEl.querySelectorAll('.lobby-kan__card'));
const thumbEls = Array.prototype.slice.call(infoEl.querySelectorAll('.lobby-kan__thumb'));

dotsEl.innerHTML = games.map(function (g, i) {
  return '<li><button type="button" data-i="' + i + '" aria-label="' + esc(g.no) + '. ' + esc(g.name) + '"><img alt="" width="320" height="180" loading="lazy"><span>' + esc(g.no) + '</span></button></li>';
}).join('');
const btnEls = Array.prototype.slice.call(dotsEl.querySelectorAll('button'));
btnEls.forEach(function (b, i) { b.querySelector('img').setAttribute('src', '../shared/img/' + games[i].thumb); });

let top = 0, travel = 1, cur = -1, visible = false;

function measure() {
  top = absTop(sec);
  travel = Math.max(1, sec.offsetHeight - pin.offsetHeight);
}

if (reduced) {
  // без движения: картинки всех игр сразу, сцена становится списком
  kanEl.classList.add('is-flat');
  thumbEls.forEach(function (im, i) { im.setAttribute('src', '../shared/img/' + games[i].img); });
} else {
  const ensure = function (i) {
    const im = shotEls[i] && shotEls[i].querySelector('img');
    if (im && !im.getAttribute('src')) im.setAttribute('src', im.dataset.src);
  };
  const play = function () {
    shotEls.forEach(function (s, k) {
      const v = s.querySelector('video');
      if (k === cur && visible) {
        if (!v.getAttribute('src')) v.setAttribute('src', v.dataset.src);
        const p = v.play();
        if (p && p.catch) p.catch(function () { /* автозапуск могут не пустить: кадр остаётся */ });
      } else if (!v.paused) v.pause();
    });
  };
  shotEls.forEach(function (s) {
    const v = s.querySelector('video');
    v.addEventListener('playing', function () { v.classList.add('is-live'); });
  });
  const set = function (i) {
    if (i === cur) return;
    cur = i;
    ensure(i); ensure(i + 1);
    shotEls.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    cardEls.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
    btnEls.forEach(function (b, k) { b.setAttribute('aria-current', String(k === i)); });
    fillEl.style.transform = 'scaleX(' + split[i] + ')';
    play();
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; play(); }, { rootMargin: '-10% 0px' }).observe(pin);
  }
  dotsEl.addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    measure();
    window.scrollTo({ top: top + ((Number(b.dataset.i) + 0.5) / N) * travel, behavior: 'smooth' });
  });
  onScroll(function (y) {
    if (!kanEl.isConnected) return;
    measure();
    set(Math.min(N - 1, Math.floor(clamp((y - top) / travel) * N)));
  });
  set(0);
}
`;

/* ============ Тема и страница ============ */

// Вид варианта поверх блоков: форма и тень карточек, кнопки, пунктирные линии, шапка и подвал.
// Цвета только через переменные темы. Правки — по разделам, классы блоков (.b-…) не менять.

// ——— Сцена «Маршрут»: пунктирная дорожка-орбита справа от содержимого, платформы у разделов
// и 3D-герой-спутник, который идёт по дорожке при прокрутке (перенос из main.js варианта).
// Станции — якоря блоков: «якорь:Подпись», «:viewer» — на этой станции герой поворачивается к гостю.
const ROUTE_HTML = `<div class="lobby-route" data-stations="start:Старт|astro-games:ASTRO Games|kanikuly:Каникулы|minecraft:Майнкрафт VR|vr-games:VR-игры|products:Товары|calc:Касса:viewer|articles:Статьи|finish:Финиш:viewer"></div>`;

const ROUTE_CSS = `
/* дорожка и спутник видны на широком экране (от 1100px), как в варианте */
.lobby-route__layer { position: absolute; left: 0; top: 0; width: 280px; z-index: 2; pointer-events: none; }
.lobby-route__svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.lobby-route__svg path { fill: none; stroke: var(--c-ink); stroke-opacity: 0.42; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 0.1 16; }
.lobby-route__plat { position: absolute; left: 50%; width: 184px; height: 52px; margin: -26px 0 0 -92px; transform: translateX(var(--x, 0px)); }
.lobby-route__plat::after { content: ""; position: absolute; inset: 8px 0 -8px; border-radius: 50%; background: color-mix(in srgb, var(--c-accent) 70%, var(--c-ink)); }
.lobby-route__plat::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: 50%; background: var(--c-surface); border: 7px solid var(--c-accent); }
.lobby-route__plat span { position: absolute; left: 50%; top: 72px; translate: -50% 0; font-size: 14px; font-weight: 600; color: var(--c-soft); white-space: nowrap; transition: color 0.3s; }
.lobby-route__plat.is-on span { color: var(--c-ink); }
.lobby-route__buddy { position: fixed; z-index: 20; left: 0; top: 32vh; width: 260px; height: 60vh; pointer-events: none; opacity: 0; transition: scale 0.35s; will-change: transform, opacity; }
.lobby-route__buddy.is-swap { scale: 0.86; }
@media (max-width: 1099px) { .lobby-route__layer, .lobby-route__buddy { display: none; } }
`;

const ROUTE_JS = `
import { onScroll, refresh, clamp, lerp, map, easeInOut, reduced, absTop } from '../shared/scroll.js';
import { HEROES } from '../shared/data.js';

const conf = root.querySelector('.lobby-route');
const stations = conf.dataset.stations.split('|').map(function (s) {
  const p = s.split(':');
  return { id: p[0], name: p[1], viewer: p[2] === 'viewer', el: null, node: null, plat: 0 };
});
const A = 46, L = 250; // размах и шаг дорожки-орбиты, px
const COL = 1384, PAD = 56, RAIL = 280; // ширина сетки варианта, поля, колонка дорожки
const TAN = Math.tan((13 * Math.PI) / 180);
const CAM = { distance: 3.4, y: 0.6, lookY: 0.5 };
const feetFrac = (c) => (1 + Math.tan(Math.atan(c.y / c.distance) - Math.atan((c.y - c.lookY) / c.distance)) / TAN) / 2;
const wideMq = matchMedia('(min-width: 1100px)');

// слой дорожки и холст спутника живут в body: дорожка тянется через все разделы страницы
const layer = document.createElement('div');
layer.className = 'lobby-route__layer';
layer.setAttribute('aria-hidden', 'true');
layer.innerHTML = '<svg class="lobby-route__svg" preserveAspectRatio="none"><path d=""></path></svg>';
document.body.appendChild(layer);
const railPath = layer.querySelector('path');
const buddy = document.createElement('canvas');
buddy.className = 'lobby-route__buddy';
buddy.setAttribute('aria-hidden', 'true');
document.body.appendChild(buddy);
stations.forEach(function (s) {
  s.node = document.createElement('div');
  s.node.className = 'lobby-route__plat';
  s.node.innerHTML = '<span></span>';
  s.node.firstChild.textContent = s.name;
  layer.appendChild(s.node);
});

const M = { vh: innerHeight, top: 0, feetY: 0, railX: 0 };
const pathX = (yAbs) => A * Math.sin((yAbs - M.top) / L);

function measure() {
  M.vh = innerHeight;
  M.top = absTop(root);
  const list = stations.filter(function (s) { s.el = document.getElementById(s.id); return s.el; });
  const last = list[list.length - 1];
  const bottom = last ? absTop(last.el) + last.el.offsetHeight : M.top + M.vh;
  const W = document.documentElement.clientWidth;
  const left = (W + Math.min(W, COL)) / 2 - PAD - RAIL;
  M.railX = left + RAIL / 2 - buddy.offsetWidth / 2;
  M.feetY = M.vh * 0.32 + feetFrac(CAM) * M.vh * 0.6;
  Object.assign(layer.style, { left: left + 'px', top: M.top + 'px', height: Math.max(0, bottom - M.top) + 'px' });
  const docMax = Math.max(0, document.documentElement.scrollHeight - M.vh);
  stations.forEach(function (s) {
    if (!s.el) { s.node.style.display = 'none'; return; }
    const top = absTop(s.el);
    s.plat = Math.min(top + M.vh * 0.7, top + s.el.offsetHeight - 48, docMax + M.feetY - 4);
    s.node.style.top = (s.plat - M.top) + 'px';
    s.node.style.setProperty('--x', pathX(s.plat).toFixed(1) + 'px');
  });
  let d = '';
  for (let y = 0; y <= bottom - M.top; y += 20) d += (y ? 'L' : 'M') + (RAIL / 2 + A * Math.sin(y / L)).toFixed(1) + ' ' + y;
  railPath.setAttribute('d', d);
  refresh();
}

let comp = null, ch = null, token = 0;
let hero = 'cat';
try { const saved = localStorage.getItem('lobby-hero'); if (HEROES.some(function (h) { return h.id === saved; })) hero = saved; } catch (e) { /* приватный режим */ }

async function load(id) {
  if (!comp) return;
  const my = ++token;
  let h;
  try { h = await comp.add(id, { visible: false }); } catch (e) { return; }
  if (my !== token) { comp.remove(h); return; }
  if (ch) comp.remove(ch);
  ch = h; ch.visible = true;
  buddy.classList.remove('is-swap');
  refresh();
}

function frame(y, vh) {
  if (!wideMq.matches) return;
  const show = map(y, vh * 0.4, vh * 0.85);
  buddy.style.opacity = show.toFixed(3);
  const fy = y + M.feetY;
  let f = 0, near = null;
  stations.forEach(function (s) {
    if (!s.el) return;
    const k = 1 - clamp(Math.abs(s.plat - fy) / (vh * 0.34));
    if (k > f) { f = k; near = s; }
    s.node.classList.toggle('is-on', k > 0.5);
  });
  if (!ch) return;
  const e = easeInOut(f);
  const sway = 0.7 * Math.cos((fy - M.top) / L);
  if (reduced) ch.yaw = near && near.viewer ? lerp(-0.5, 0, e) : -0.5;
  else ch.yaw = near && near.viewer ? lerp(sway - Math.PI * 2, 0, e) : lerp(sway, -1.15, e);
  ch.scale = 1 + 0.05 * e;
  ch.walk = reduced ? 0 : y / 340;
  buddy.style.transform = 'translate3d(' + (M.railX + pathX(fy)).toFixed(1) + 'px,0,0)';
  if (show > 0) comp.touch();
}

async function init() {
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    comp = new HeroStage(buddy, { rim: 0xffffff, shadow: '#1d0a4d', shadowOpacity: 0.2 });
    Object.assign(comp.cam, CAM);
  } catch (e) { buddy.remove(); return; }
  await load(hero);
}

window.addEventListener('lobby-hero', function (e) { buddy.classList.add('is-swap'); load(e.detail); });
measure();
onScroll(frame);
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);
addEventListener('load', measure);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
if (wideMq.matches) init();
else wideMq.addEventListener('change', function () { if (wideMq.matches && !comp) init(); measure(); });
`;

const SKIN_CSS = `
/* ——— Общее ——— */
/* заголовки: крупные, uppercase, плотные, как в варианте */
.blk h1, .blk h2 { text-transform: uppercase; font-weight: 800; letter-spacing: -0.01em; color: var(--c-ink); }
.blk h3 { font-weight: 600; color: var(--c-ink); }
/* секции с липкой сценой не обрезают содержимое по прокрутке: нужно для «Каникул» */
.b-misc-scene { overflow: clip; }

/* ——— Кнопки ——— */
.blk .btn { min-height: 52px; border-radius: 14px; box-shadow: none; }
.blk .btn--primary { background: var(--c-accent); color: var(--c-on-accent); }
.blk .btn--outline { background: transparent; color: var(--c-ink); border: 1.5px solid color-mix(in srgb, var(--c-ink) 30%, transparent); }

/* ——— Карточки: белые, плоские, со скруглением, без теней и рамок ——— */
.blk .card { border-radius: 20px; box-shadow: none; border: 0; }

/* ——— Пунктирные разделители между строками ——— */
.b-features-numbers__item, .b-features-checklist__item, .b-cards-list__row, .b-features-rows__row { border-bottom: 2px dotted var(--c-line); }

/* ——— Шапка ——— */
.b-nav-bar { background: var(--c-bg); border-bottom: 1px solid var(--c-line); }

/* ——— Раздел «Калькулятор»: небесный фон, как в варианте ——— */
.lobby-s-calc { background: color-mix(in srgb, var(--c-accent-2) 60%, var(--c-bg)); }

/* ——— Подвал: тёмный фиолетовый, текст светлый ——— */
.blk.b-footer-columns { background: var(--c-ink); }
.blk.b-footer-columns, .blk.b-footer-columns * { color: var(--c-bg); }
.blk.b-footer-columns a:hover { text-decoration: underline; }

/* ——— Маршрут: на широком экране содержимое стоит в левой колонке, справа — дорожка со спутником ——— */
@media (min-width: 1100px) {
  .lobby-routed ~ .blk--w-container > .blk__inner, .lobby-routed ~ .blk--w-wide > .blk__inner { margin-left: max(0px, calc((100% - 1384px) / 2)); max-width: calc(min(100%, 1384px) - 336px); }
  .lobby-routed ~ .blk .lobby-kan__pin { margin-left: max(var(--gutter), calc((100% - 1384px) / 2 + var(--gutter))); max-width: calc(min(100%, 1384px) - 336px - 2 * var(--gutter)); }
}

/* ——— Мобильный: отступы по варианту ——— */
@media (max-width: 767px) {
  .blk .btn { min-height: 48px; }
}
`;

const SECTION_TITLES = {
  about: 'Играем там, где удобно вам',
};

// Блок с настройками секции по умолчанию: отступы, анимация появления, ширина.
function block(type, props, box = {}) {
  return newBlock(type, { props, box: { anim: 'up', padTop: 80, padBottom: 80, ...box } });
}

// Код сцены: поля html, css, js, минимальная высота, заметка.
function scene(html, css, js, note, box = {}) {
  return newBlock('misc.scene', {
    props: { html, css, js, minHeight: 0, note },
    box: { anim: 'none', padTop: 0, padBottom: 0, width: 'full', ...box },
  });
}

function navLinks() {
  return [
    { label: 'ASTRO Games', href: '#astro-games', target: '' },
    { label: 'Майнкрафт VR', href: '#minecraft', target: '' },
    { label: 'VR-игры', href: '#vr-games', target: '' },
    { label: 'Товары', href: '#products', target: '' },
    { label: 'Калькулятор', href: '#calc', target: '' },
    { label: 'Статьи', href: '#articles', target: '' },
  ];
}

function buildBlocks() {
  const blocks = [];

  // Шапка
  blocks.push(block('nav.bar', {
    logo: 'ASTRO VR',
    logoImage: '',
    logoHref: '#top',
    links: navLinks(),
    phone: BRAND.phone,
    phoneHref: BRAND.phoneHref,
    cta: { text: 'Рассчитать праздник', href: '#calc' },
    sticky: true,
  }, { padTop: 0, padBottom: 0, width: 'wide', anim: 'none' }));

  // Первый экран: выбор героя (сцена)
  blocks.push(scene(
    PICK_HTML, PICK_CSS, PICK_JS,
    'Выбор героя. Тексты и кнопки правятся в HTML, код героев и подиумов — в JS. Герой выбирается кликом, прокрутка двигает его.',
    { anchor: 'top' },
  ));

  // Маршрут: дорожка и герой-спутник через всю страницу (сцена без своей высоты)
  blocks.push(scene(
    ROUTE_HTML, ROUTE_CSS, ROUTE_JS,
    'Маршрут: пунктирная дорожка справа, платформы у разделов и герой-спутник. Станции — якоря блоков в data-stations.',
    { cssClass: 'lobby-routed' },
  ));

  // Старт: о выезде
  blocks.push(block('base.heading', {
    eyebrow: '',
    title: SECTION_TITLES.about,
    subtitle: BRAND.about,
  }, { anchor: 'start', padTop: 96, padBottom: 32 }));
  blocks.push(block('features.numbers', {
    title: '',
    items: FACTS.map(([value, text]) => ({ value, text })),
  }, { padTop: 0, padBottom: 40 }));
  blocks.push(block('features.checklist', {
    title: 'Что входит в выезд',
    columns: '2',
    items: INCLUDED.map((text) => ({ text })),
  }, { padTop: 0, padBottom: 40 }));
  blocks.push(block('people.logos', {
    title: 'С нами уже играли',
    lead: '',
    items: CLIENTS.map((name) => ({ name, href: '' })),
  }));

  // ASTRO Games
  blocks.push(block('base.heading', {
    eyebrow: '',
    title: 'ASTRO Games',
    subtitle: ASTRO_GAMES.lead,
  }, { anchor: 'astro-games', padTop: 112, padBottom: 32 }));
  blocks.push(block('media.image', {
    src: '../shared/img/lobby.webp',
    alt: 'Лобби ASTRO Games: купол на планете, где игроки собираются перед игрой',
    caption: 'Лобби, в котором игроки собираются перед раундом. Иллюстрация из игры',
    ratio: '16/9',
    rounded: true,
    link: '',
  }, { padTop: 0, padBottom: 40 }));
  blocks.push(block('features.numbers', {
    title: '',
    items: ASTRO_GAMES.facts.map(([text, value]) => ({ value, text })),
  }, { padTop: 0, padBottom: 40 }));
  blocks.push(block('features.grid', {
    title: '',
    columns: '2',
    items: ASTRO_GAMES.formats.map(([title, text]) => ({ icon: title === 'Arena' ? 'users' : 'gamepad-2', title, text })),
  }, { padTop: 0, padBottom: 40 }));
  blocks.push(block('cards.tabs', {
    title: 'Шесть миров на выбор',
    lead: '',
    items: ASTRO_GAMES.worlds.map((w) => ({
      tab: w.name,
      img: '../shared/img/' + w.img,
      name: w.name,
      tags: w.genre,
      text: `${w.logline} ${w.facts.map(([k, v]) => `${k}: ${v}`).join('. ')}. В программе: ${w.program.join(', ')}.`,
    })),
  }, { padTop: 0, padBottom: 80 }));

  // Галактические каникулы: сцена с восемью играми на прокрутке
  blocks.push(scene(
    KAN_HTML, KAN_CSS, KAN_JS,
    'Восемь игр «Каникул» листаются по прокрутке. Тексты в HTML, список игр — из shared/data.js. Высота секции задаёт длину прокрутки.',
    { anchor: 'kanikuly' },
  ));

  // Трейлер
  blocks.push(block('astro.trailer', {
    title: 'Трейлер за одну минуту',
    lead: 'Семья надевает шлемы, становится героями и проходит все восемь игр. Со звуком',
    video: '../shared/video/trailer.mp4',
    poster: '../shared/img/trailer-poster.webp',
    button: 'Смотреть со звуком',
    caption: '',
  }, { padTop: 72, padBottom: 0 }));

  // Майнкрафт VR
  blocks.push(block('base.heading', {
    eyebrow: '',
    title: 'Майнкрафт VR',
    subtitle: MINECRAFT.lead,
  }, { anchor: 'minecraft', padTop: 112, padBottom: 32 }));
  blocks.push(block('media.image', {
    src: '../shared/img/mcq-hero.webp',
    alt: 'Команда на краю скалы перед порталами в семь воксельных миров',
    caption: '',
    ratio: 'auto',
    rounded: true,
    link: '',
  }, { padTop: 0, padBottom: 40 }));
  blocks.push(block('features.numbers', {
    title: '',
    items: MINECRAFT.facts.map(([text, value]) => ({ value, text })),
  }, { padTop: 0, padBottom: 40 }));
  blocks.push(block('cards.grid', {
    title: 'Семь сюжетных квестов',
    lead: '',
    items: MINECRAFT.quests.map((q) => ({
      img: '../shared/img/' + q.img,
      name: q.name,
      tags: `${q.genre} · ${q.players} игроков · ${q.age} · ${q.duration}`,
      text: q.logline,
    })),
  }, { padTop: 0, padBottom: 64 }));
  blocks.push(block('features.rows', {
    title: 'Три соревновательных режима',
    items: MINECRAFT.modes.map((m) => ({
      image: '../shared/img/' + m.img,
      alt: 'Режим ' + m.name,
      title: `${m.name} · ${m.subtitle}`,
      text: `${m.genre}. ${m.logline} Команды: ${m.teams}. Раунд: ${m.round}.`,
    })),
  }, { padTop: 0, padBottom: 80 }));

  // VR-игры (черновик владельца)
  blocks.push(block('base.heading', {
    eyebrow: '',
    title: 'VR‑игры',
    subtitle: VR_GAMES.lead,
  }, { anchor: 'vr-games', padTop: 112, padBottom: 24 }));
  blocks.push(block('text.note', {
    kind: 'info',
    icon: '',
    title: 'Черновик',
    text: VR_GAMES.draftNote,
  }, { padTop: 0, padBottom: 24 }));
  blocks.push(block('cards.list', {
    note: '',
    items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
  }, { padTop: 0, padBottom: 80 }));

  // Товары
  blocks.push(block('base.heading', {
    eyebrow: '',
    title: 'Товары',
    subtitle: PRODUCTS.lead,
  }, { anchor: 'products', padTop: 112, padBottom: 32 }));
  blocks.push(block('shop.products', {
    title: '',
    lead: '',
    items: PRODUCTS.groups.flatMap((g) => g.items.map((it) => ({
      group: g.name,
      img: it.img ? '../shared/img/' + it.img : '',
      name: it.name,
      text: it.text,
      price: it.price,
      buttonText: 'Узнать условия',
      href: BRAND.telegram,
    }))),
  }, { padTop: 0, padBottom: 80 }));

  // Калькулятор праздника
  blocks.push(block('price.calc', {
    title: 'Калькулятор праздника',
    lead: 'Четыре ответа, и касса подберёт тариф. Цена «от» указана за два часа, точную сумму посчитает менеджер',
    labelType: 'Формат',
    labelGuests: 'Гостей',
    labelHours: 'Сколько часов',
    labelProgram: 'Программа',
    note: 'Цена «от» указана за два часа, точную сумму посчитает менеджер',
    ctaText: 'Отправить расчёт в Telegram',
  }, { anchor: 'calc', cssClass: 'lobby-s-calc', padTop: 112, padBottom: 40 }));
  blocks.push(block('price.table', {
    title: 'Все тарифы формата: день рождения',
    lead: '',
    hName: 'Тариф',
    hZones: 'Игровые зоны',
    hGuests: 'Гостей до',
    hPerHour: 'Участников в час',
    hFrom: 'Цена от, ₽',
    items: TARIFFS.birthday.map((t) => ({
      name: t.name,
      zones: String(t.zones),
      guests: t.guestsMax ? String(t.guestsMax) : '—',
      perHour: '—',
      from: t.from,
    })),
  }, { cssClass: 'lobby-s-calc', padTop: 0, padBottom: 24 }));
  blocks.push(block('price.table', {
    title: 'Все тарифы формата: корпоратив',
    lead: '',
    hName: 'Тариф',
    hZones: 'Игровые зоны',
    hGuests: 'Гостей до',
    hPerHour: 'Участников в час',
    hFrom: 'Цена от, ₽',
    items: TARIFFS.corporate.map((t) => ({
      name: t.name,
      zones: String(t.zones),
      guests: t.guestsMax ? String(t.guestsMax) : '—',
      perHour: t.perHour ? String(t.perHour) : '—',
      from: t.from,
    })),
  }, { cssClass: 'lobby-s-calc', padTop: 0, padBottom: 80 }));

  // Статьи, партнёры, вопросы
  blocks.push(block('blog.feed', {
    title: 'Статьи',
    lead: '',
    items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })),
  }, { anchor: 'articles', padTop: 112, padBottom: 48 }));
  blocks.push(block('cta.band', {
    title: PARTNERS.title,
    text: PARTNERS.text,
    buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'outline', target: '_blank' }],
  }, { padTop: 0, padBottom: 48 }));
  blocks.push(block('fun.faq', {
    title: 'Коротко о выезде',
    openFirst: false,
    single: false,
    items: FAQ.map(([question, answer]) => ({ question, answer })),
  }, { padTop: 0, padBottom: 96 }));

  // Финиш
  blocks.push(block('cta.buttons', {
    title: 'Привезём праздник туда, где удобно вам',
    text: 'Дом, офис, школа, ресторан, летом улица. Хватит четырёх квадратных метров',
    size: 'l',
    buttons: [
      { text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' },
      { text: BRAND.phone, href: BRAND.phoneHref, kind: 'ghost', target: '' },
    ],
  }, { anchor: 'finish', padTop: 112, padBottom: 112 }));

  // Подвал
  blocks.push(block('footer.columns', {
    brandName: 'ASTRO VR',
    brandText: BRAND.about,
    columns: [
      { title: 'Разделы', links: navLinks() },
      { title: 'Документы', links: BRAND.legal.map(([label, href]) => ({ label, href, target: '_blank' })) },
      {
        title: 'Контакты',
        links: [
          { label: BRAND.phone, href: BRAND.phoneHref, target: '' },
          { label: 'Telegram', href: BRAND.telegram, target: '_blank' },
          { label: 'MAX', href: BRAND.max, target: '_blank' },
        ],
      },
    ],
    copyright: BRAND.copyright,
  }, { cssClass: 'lobby-s-foot', padTop: 64, padBottom: 32, width: 'full', anim: 'none' }));

  return blocks;
}

export default {
  id: 'v5-lobby',
  name: 'Лобби',
  description: 'Светлый купол из игры: герой выбирается на первом экране, восемь игр «Каникул» листаются по прокрутке, мятный фон и пунктирные линии.',
  thumb: '../_shots/v5.jpg',
  create() {
    const project = newProject('ASTRO VR', {
      theme: {
        palette: 'lavender',
        // цвета варианта «Лобби» (мята, небо, фиолет); палитра выше — запасная для поля «Палитра»
        colors: {
          bg: '#dff5ee',
          surface: '#ffffff',
          ink: '#2a0f66',
          soft: '#63549b',
          line: 'rgba(42, 15, 102, 0.14)',
          accent: '#7a3df0',
          onAccent: '#ffffff',
          accent2: '#c9efff',
          onAccent2: '#2a0f66',
        },
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'flat',
        radius: 14,
        container: 1120,
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR на праздники и мероприятия в Москве',
        description: 'Привозим автономные VR-шлемы и собственные игры ASTRO Games и Майнкрафт VR на день рождения или корпоратив в Москве. Выберите героя и рассчитайте праздник.',
        lang: 'ru',
      },
    });
    const page = newPage('Главная', '');
    page.blocks = buildBlocks();
    project.pages = [page];
    return project;
  },
};
