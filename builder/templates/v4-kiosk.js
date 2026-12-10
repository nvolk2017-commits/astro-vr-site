// Шаблон «Киоск» (вариант v4-kiosk). Страница собрана из блоков конструктора с тем же контентом и порядком разделов.
// Три особые сцены перенесены кодом блоков misc.scene: первый экран с витриной, барабан восьми игр, касса с чеком.
// Тексты и цифры берутся из ../../shared/data.js; в сценах — из ../shared/data.js (то же содержимое).
import { newProject, newBlock } from '../engine/model.js';
import {
  BRAND, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, ARTICLES, PARTNERS, FAQ, TARIFFS, FACTS, INCLUDED, CLIENTS,
  HEROES, PROGRAMS, dateRu, rub,
} from '../../shared/data.js';

/* ======================================================================
   ТЕМА: палитра варианта «Киоск» и скин поверх блоков
   ====================================================================== */

const COLORS = {
  bg: '#3a17a5',          // фон страницы: фиолетовая «линейка» между ячейками
  surface: '#f6ead9',     // бумажная ячейка
  ink: '#3a17a5',         // текст и обводки
  soft: '#4c2aa8',        // вторичный текст
  line: 'rgba(58, 23, 165, 0.22)',
  accent: '#b7f03c',      // лайм: кнопки, плашки
  onAccent: '#2a0f7d',
  accent2: '#ff8fcf',     // розовый: выбранное, наведение
  onAccent2: '#2a0f7d',
};

// Скин: только переменные темы (--c-*, --font-head, --font-body). Разделы помечены комментариями,
// имена классов блоков (.b-…) и классов сцен (.kt-…, .kd-…, .kc-…) не меняйте.
const SKIN_CSS = `
/* ---------- Общее: бумажная ячейка, фиолетовая линейка между разделами ---------- */
.blk { background: var(--c-surface); border-bottom: 2px solid var(--c-bg); }
.blk__inner { padding-left: 20px; padding-right: 20px; }
/* сцены: фон фиолетовый, ячейки внутри бумажные. overflow: visible нужен, чтобы работала липкая витрина и барабан */
.kt-block, .kd-block, .kc-block { background: var(--c-bg); overflow: visible; border-bottom: 0; }
.kt-block > .blk__inner, .kd-block > .blk__inner, .kc-block > .blk__inner { padding-left: 0; padding-right: 0; }

/* ---------- Заголовки разделов: крупные, заглавные, шрифт Unbounded ---------- */
.b-base-heading { padding-top: 8px; }
.b-base-heading__title { font-family: var(--font-head); font-weight: 800; text-transform: uppercase; letter-spacing: -0.01em; line-height: 1.08; color: var(--c-ink); }
.b-base-heading__sub { color: var(--c-soft); max-width: 46ch; }
.b-text-titleline__caption { color: var(--c-soft); }
.b-text-titleline__title { font-family: var(--font-head); font-weight: 700; text-transform: uppercase; color: var(--c-ink); }

/* ---------- Плитки и карточки: прямые углы, толстая обводка, без теней ---------- */
.b-features-numbers__value { font-size: clamp(22px, 2.2vw, 30px); line-height: 1.2; }
.b-features-numbers__item, .b-features-grid__item, .b-cards-grid__card, .b-cards-list__row,
.b-shop-products__item, .b-blog-feed__item, .b-text-note, .b-fun-faq__item {
  border: 2px solid var(--c-ink); border-radius: 0; box-shadow: none; background: var(--c-surface);
}
.b-cards-grid__media, .b-shop-products__media, .b-base-image__img { border-bottom: 2px solid var(--c-ink); border-radius: 0; }
.b-features-numbers__value, .b-features-grid__title { font-family: var(--font-head); font-weight: 800; color: var(--c-ink); }
.b-cards-grid__name, .b-shop-products__name, .b-blog-feed__name { font-family: var(--font-head); font-weight: 600; color: var(--c-ink); }
.b-cards-grid__tag, .b-shop-products__group { background: var(--c-accent); color: var(--c-on-accent); border: 2px solid var(--c-ink); border-radius: 0; }
.b-shop-products__price { font-family: var(--font-head); color: var(--c-soft); }

/* ---------- Трейлер: рамка и фон как у плитки ---------- */
.b-astro-trailer__frame { border: 2px solid var(--c-ink); border-radius: 0; background: var(--c-bg); }

/* ---------- Кнопки: лайм, прямые углы, обводка ---------- */
.btn { border-radius: 0; border: 2px solid var(--c-ink); font-weight: 600; }
.btn--primary { background: var(--c-accent); color: var(--c-on-accent); }
.btn--primary:hover { background: var(--c-accent-2); }
.btn--outline { background: var(--c-surface); color: var(--c-ink); }
.btn--outline:hover { background: var(--c-accent-2); }
.btn--ghost { background: transparent; color: var(--c-ink); }

/* ---------- Шапка сайта: фиолетовая полоса, бумажные ячейки с линейкой 2px ---------- */
.b-nav-bar__bar { min-height: 58px; padding: 0; gap: 2px; background: var(--c-bg); border: 0; align-items: stretch; }
.b-nav-bar__bar--sticky { border-bottom: 0; }
.b-nav-bar__brand, .b-nav-bar__link, .b-nav-bar__phone { background: var(--c-surface); color: var(--c-ink); padding: 0 16px; min-height: 58px; display: inline-flex; align-items: center; font-weight: 600; font-size: 14px; }
.b-nav-bar__brand { font-family: var(--font-head); font-weight: 800; font-size: 18px; }
.b-nav-bar__links { gap: 2px; align-items: stretch; }
.b-nav-bar__link:hover, .b-nav-bar__phone:hover, .b-nav-bar__brand:hover { background: var(--c-accent-2); }

/* ---------- Подвал: фиолетовая полоса, лайм для логотипа ---------- */
.b-footer-contacts, .b-footer-simple { background: var(--c-bg); color: var(--c-surface); border-bottom: 0; }
.b-footer-simple__logo { font-family: var(--font-head); font-weight: 800; color: var(--c-accent); }
.b-footer-contacts__label, .b-footer-simple__copy { color: var(--c-soft); }
.b-footer-contacts__value { font-family: var(--font-head); color: var(--c-surface); }
`;

const SEO_DESCRIPTION = 'Выездной VR в Москве: привозим автономные шлемы, за 15 минут собираем игровую зону и ведём игры с оператором. ASTRO Games, Майнкрафт VR, калькулятор тарифов.';

/* ======================================================================
   СЦЕНА 1. Первый экран: витрина с поворотным столиком, выбор героя, плитки разделов, касса
   Разметка и стили — из v4-kiosk/index.html и style.css, скрипт — из main.js (часть «витрина» и «табло»).
   Тексты в разметке можно править прямо здесь. Герои и цифры — в ../shared/data.js.
   ====================================================================== */

const SCENE_TOP_HTML = `
<svg class="kt-sprite" aria-hidden="true" focusable="false" width="0" height="0" style="position:absolute">
  <symbol id="kt-m-astro" viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" fill="var(--c-accent)" stroke="currentColor" stroke-width="2.5"/><ellipse cx="32" cy="32" rx="28" ry="9" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(-24 32 32)"/><circle cx="55" cy="20" r="4" fill="currentColor"/></symbol>
  <symbol id="kt-m-mc" viewBox="0 0 64 64"><path d="M32 6 56 19 32 32 8 19Z" fill="var(--c-accent)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 19v26l24 13V32M56 19v26L32 58" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 38.5v9M44 38.5v9" stroke="currentColor" stroke-width="2.5"/></symbol>
  <symbol id="kt-m-vr" viewBox="0 0 64 64"><path d="M6 20h52v26H40l-8-8-8 8H6Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="31" r="6" fill="var(--c-accent)" stroke="currentColor" stroke-width="2.5"/><circle cx="44" cy="31" r="6" fill="var(--c-accent)" stroke="currentColor" stroke-width="2.5"/><path d="M14 20v-6h36v6" fill="none" stroke="currentColor" stroke-width="2.5"/></symbol>
  <symbol id="kt-m-goods" viewBox="0 0 64 64"><path d="M6 32 24 12h34v40H24Z" fill="var(--c-accent)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><circle cx="26" cy="32" r="4.5" fill="var(--c-surface)" stroke="currentColor" stroke-width="2.5"/><path d="M38 24h12M38 32h12M38 40h8" stroke="currentColor" stroke-width="2.5"/></symbol>
  <symbol id="kt-m-calc" viewBox="0 0 64 64"><rect x="8" y="8" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="34" y="8" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="8" y="34" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="34" y="34" width="22" height="22" fill="var(--c-accent)" stroke="currentColor" stroke-width="2.5"/><path d="M19 13v12M13 19h12M40 19h10M14 45h10M40 42h10M40 48h10" stroke="currentColor" stroke-width="2.5"/></symbol>
  <symbol id="kt-m-articles" viewBox="0 0 64 64"><rect x="10" y="6" width="44" height="52" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="18" y="14" width="14" height="14" fill="var(--c-accent)" stroke="currentColor" stroke-width="2.5"/><path d="M38 16h8M38 24h8M18 36h28M18 43h28M18 50h18" stroke="currentColor" stroke-width="2.5"/></symbol>
  <symbol id="kt-i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5"/></symbol>
  <symbol id="kt-i-check" viewBox="0 0 24 24"><path d="M4 12.5 10 18 20 6" fill="none" stroke="currentColor" stroke-width="2.5"/></symbol>
</svg>
<div class="kt">
  <div class="kt-grid kt-top">
    <div class="kt-left">
      <div class="kt-pin">
        <div class="kt-cell kt-vitrine">
          <canvas class="kt-stage" aria-label="Герой на поворотном столике, 3D-модель"></canvas>
          <p class="kt-plate kt-vname"><span class="kt-vname-text">Кошка</span></p>
          <p class="kt-vhint">Столик крутится от прокрутки. Можно повернуть мышью или пальцем</p>
        </div>
        <div class="kt-heroes" role="group" aria-label="Кого поставить на витрину"></div>
      </div>
    </div>

    <div class="kt-cell kt-title">
      <h1>Выездной VR-праздник в&nbsp;Москве</h1>
      <p>Привозим шлемы, за&nbsp;15&nbsp;минут собираем игровую зону и&nbsp;ведём игры с&nbsp;оператором. Дома, в&nbsp;офисе, в&nbsp;школе, в&nbsp;ресторане.</p>
    </div>

    <a class="kt-cell kt-sec" href="#astro-games"><svg class="kt-mark"><use href="#kt-m-astro"/></svg><span class="kt-sec-name">ASTRO Games</span><span class="kt-sec-sub">6 миров и 8 мини-игр</span></a>
    <a class="kt-cell kt-sec" href="#minecraft"><svg class="kt-mark"><use href="#kt-m-mc"/></svg><span class="kt-sec-name">Майнкрафт VR</span><span class="kt-sec-sub">7 квестов, 3 режима</span></a>
    <a class="kt-cell kt-sec" href="#vr-games"><svg class="kt-mark"><use href="#kt-m-vr"/></svg><span class="kt-sec-name">VR-игры</span><span class="kt-sec-sub">Известные хиты</span></a>
    <a class="kt-cell kt-sec" href="#products"><svg class="kt-mark"><use href="#kt-m-goods"/></svg><span class="kt-sec-name">Товары</span><span class="kt-sec-sub">Стенды, шлемы, игры для арен</span></a>
    <a class="kt-cell kt-sec" href="#calc"><svg class="kt-mark"><use href="#kt-m-calc"/></svg><span class="kt-sec-name">Калькулятор</span><span class="kt-sec-sub">Подбор тарифа</span></a>
    <a class="kt-cell kt-sec" href="#articles"><svg class="kt-mark"><use href="#kt-m-articles"/></svg><span class="kt-sec-name">Статьи</span><span class="kt-sec-sub">Блог ASTRO</span></a>

    <div class="kt-cell kt-kassa">
      <dl class="kt-kassa-list"></dl>
      <p class="kt-kassa-note"></p>
    </div>
    <a class="kt-cell kt-go" href="#calc"><span>Рассчитать праздник</span><svg class="kt-ico" aria-hidden="true"><use href="#kt-i-arrow"/></svg></a>

    <div class="kt-more"></div>
  </div>
</div>`;

const SCENE_TOP_CSS = `
.kt { --ease: cubic-bezier(.2, .7, .2, 1); --kt-navh: 64px; --kt-row: max(88px, calc((100svh - var(--kt-navh) - 14px) / 8)); --kt-pad: 20px; --kt-rule: 2px; position: relative; color: var(--c-ink); }
.kt-sprite { position: absolute; width: 0; height: 0; overflow: hidden; }
.kt-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-auto-rows: minmax(var(--kt-row), auto); gap: var(--kt-rule); }
.kt-cell { position: relative; min-width: 0; background: var(--c-surface); padding: var(--kt-pad); margin: 0; color: var(--c-ink); }
a.kt-cell { color: inherit; text-decoration: none; transition: background-color 160ms var(--ease); }
a.kt-cell:hover { background: var(--c-accent-2); }
.kt-anim [data-flip] { opacity: 0; transform: perspective(1100px) rotateX(-88deg); transform-origin: 50% 0; transition: transform 760ms var(--ease) var(--d, 0ms), opacity 180ms linear var(--d, 0ms); }
.kt-anim [data-flip].in { opacity: 1; transform: perspective(1100px) rotateX(0deg); }
.kt-mark { display: block; width: 56px; height: 56px; overflow: visible; color: var(--c-ink); }
.kt-ico { width: 24px; height: 24px; flex: none; }
.kt-plate { display: inline-flex; align-items: center; gap: 8px; background: var(--c-accent); color: var(--c-on-accent); border: var(--kt-rule) solid var(--c-ink); padding: 4px 12px; font-size: 14px; font-weight: 600; line-height: 1.4; margin: 0; }
.kt h1 { font-family: var(--font-head); font-weight: 800; text-transform: uppercase; letter-spacing: -0.01em; line-height: 1.08; color: var(--c-ink); margin: 0; }

/* первый экран: витрина слева, текст и плитки справа */
.kt-left { grid-column: 1 / 7; grid-row: 1 / span 17; display: grid; grid-template-columns: subgrid; }
.kt-pin { grid-column: 1 / -1; grid-template-rows: minmax(0, 1fr); position: sticky; top: var(--kt-navh); height: calc(100svh - var(--kt-navh)); padding-bottom: var(--kt-rule); display: grid; grid-template-columns: subgrid; gap: var(--kt-rule); align-self: start; }
.kt-vitrine { grid-column: 1 / 6; padding: 0; overflow: hidden; }
.kt-stage { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; cursor: grab; }
.kt-stage:active { cursor: grabbing; }
.kt-vname { position: absolute; left: var(--kt-pad); top: var(--kt-pad); font-family: var(--font-head); font-size: 16px; font-weight: 700; padding: 8px 16px; }
.kt-vhint { position: absolute; left: var(--kt-pad); right: var(--kt-pad); bottom: 16px; font-size: 14px; color: var(--c-soft); max-width: 34ch; margin: 0; }
.kt-heroes { grid-column: 6 / 7; display: grid; grid-template-rows: repeat(4, minmax(0, 1fr)); gap: var(--kt-rule); }
.kt-hero { position: relative; overflow: hidden; background: var(--c-surface); border: 0; padding: 0; display: block; width: 100%; min-height: 0; transition: background-color 160ms var(--ease); cursor: pointer; }
.kt-hero img { position: absolute; left: 50%; top: 10px; width: 78%; max-width: none; height: auto; transform: translateX(-50%); }
.kt-hero span { position: absolute; left: 0; right: 0; bottom: 0; padding: 4px 8px; background: var(--c-surface); border-top: var(--kt-rule) solid var(--c-ink); font-size: 13px; font-weight: 600; line-height: 1.3; text-align: center; overflow-wrap: anywhere; color: var(--c-ink); }
.kt-hero:hover, .kt-hero:hover span { background: var(--c-accent); }
.kt-hero[aria-pressed="true"], .kt-hero[aria-pressed="true"] span { background: var(--c-accent-2); }

.kt-title { grid-column: span 6; grid-row: span 2; display: flex; flex-direction: column; justify-content: center; gap: 12px; padding: 20px 24px; }
.kt-title h1 { font-size: clamp(26px, 2.75vw, 42px); }
.kt-title p { font-size: 16px; line-height: 1.45; color: var(--c-soft); max-width: 62ch; margin: 0; }

.kt-sec { grid-column: span 2; grid-row: span 2; display: flex; flex-direction: column; }
.kt-sec .kt-mark { margin-bottom: auto; }
.kt-sec-name { font-family: var(--font-head); font-weight: 600; font-size: clamp(14px, 1.15vw, 17px); line-height: 1.2; margin-top: 12px; }
.kt-sec-sub { font-size: 14px; line-height: 1.35; color: var(--c-soft); margin-top: 4px; }

.kt-kassa { grid-column: span 4; grid-row: span 2; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.kt-kassa-list { display: grid; gap: 4px; margin: 0; }
.kt-kassa-list > div { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; border-bottom: var(--kt-rule) dashed var(--c-ink); padding-bottom: 4px; }
.kt-kassa-list dt { font-size: 16px; font-weight: 500; }
.kt-kassa-list dd { font-family: var(--font-head); font-weight: 700; font-size: clamp(18px, 1.7vw, 24px); white-space: nowrap; margin: 0; }
.kt-kassa-note { font-size: 14px; color: var(--c-soft); margin: 0; }
.kt-go { grid-column: span 2; grid-row: span 2; background: var(--c-accent); color: var(--c-on-accent); display: flex; flex-direction: column; justify-content: space-between; font-family: var(--font-head); font-weight: 700; font-size: clamp(15px, 1.3vw, 19px); line-height: 1.2; }
.kt-go .kt-ico { align-self: flex-end; width: 32px; height: 32px; transition: transform 200ms var(--ease); }
.kt-go:hover .kt-ico { transform: translateX(4px); }

.kt-fact { grid-column: span 3; grid-row: span 2; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; }
.kt-fact b { font-family: var(--font-head); font-weight: 800; font-size: clamp(32px, 3.4vw, 52px); line-height: 1; }
.kt-fact span { font-size: 16px; color: var(--c-soft); }
.kt-incl { grid-column: span 6; grid-row: span 3; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
.kt-incl h3 { font-family: var(--font-head); font-weight: 600; font-size: 18px; line-height: 1.25; margin: 0; }
.kt-incl ul { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.kt-incl li { display: flex; gap: 12px; align-items: flex-start; font-size: 16px; line-height: 1.4; }
.kt-incl .kt-ico { width: 20px; height: 20px; margin-top: 2px; }
.kt-client { grid-column: span 2; display: flex; align-items: center; font-weight: 600; font-size: 15px; line-height: 1.3; }
.kt-client--label { background: var(--c-ink); color: var(--c-surface); font-family: var(--font-head); font-weight: 600; font-size: 14px; }

.kt-more { display: contents; }

@media (max-width: 959px) {
  .kt { --kt-row: 96px; --kt-pad: 16px; --kt-navh: 54px; }
  .kt-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .kt-left { grid-column: 1 / -1; grid-row: auto; display: block; }
  .kt-pin { position: static; height: auto; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .kt-vitrine { grid-column: 1 / -1; height: min(112vw, 480px); }
  .kt-vhint { bottom: 12px; font-size: 13px; max-width: none; }
  .kt-heroes { grid-column: 1 / -1; grid-template-rows: none; grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .kt-hero { height: 132px; }
  .kt-title { grid-column: 1 / -1; grid-row: auto; padding: 24px 16px; }
  .kt-title h1 { font-size: clamp(24px, 7vw, 40px); }
  .kt-sec { grid-column: span 2; grid-row: span 2; }
  .kt-kassa { grid-column: 1 / -1; grid-row: auto; }
  .kt-go { grid-column: 1 / -1; grid-row: auto; flex-direction: row; align-items: center; font-size: 17px; }
  .kt-go .kt-ico { align-self: center; }
  .kt-fact { grid-column: span 2; }
  .kt-incl { grid-column: 1 / -1; grid-row: auto; padding-block: 24px; }
  .kt-client { grid-column: span 2; }
}
@media (prefers-reduced-motion: reduce) {
  .kt-anim [data-flip], .kt-anim [data-flip].in { transition: none; transform: none; opacity: 1; }
}
`;

const SCENE_TOP_JS = `
// Первый экран: витрина с поворотным столиком, выбор героя, касса с ценами «от», табло фактов.
// Тексты: разметка выше. Герои, факты, клиенты, тарифы: ../shared/data.js.
// Правила: все поиски только через root. Подписи героев меняются в HEROES (shared/data.js).
import * as THREE from 'three';
import { HeroStage } from '../shared/hero3d.js';
import { FACTS, INCLUDED, CLIENTS, HEROES, TARIFFS, rub } from '../shared/data.js';
import { onScroll, clamp, lerp, easeOut, reduced } from '../shared/scroll.js';

var IMG = '../shared/img/';
function $(s) { return root.querySelector(s); }
function $$(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
function ico(id, cls) { return '<svg class="' + cls + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
function heroById(id) { for (var i = 0; i < HEROES.length; i++) { if (HEROES[i].id === id) return HEROES[i]; } return HEROES[0]; }
// цвета сцены берутся из переменных темы, поэтому смена палитры перекрашивает и столик
function themeColor(name, fallback) {
  var c = new THREE.Color();
  var v = getComputedStyle(root).getPropertyValue(name).trim();
  try { c.set(v || fallback); } catch (e) { c.set(fallback); }
  return c;
}
function flat(c) { return new THREE.MeshBasicMaterial({ color: c }); }
var INK = themeColor('--c-ink', '#3a17a5');
var INK_DEEP = themeColor('--c-on-accent', '#2a0f7d');
var LIME = themeColor('--c-accent', '#b7f03c');
var PINK = themeColor('--c-accent-2', '#ff8fcf');
var PAPER = themeColor('--c-surface', '#f6ead9');

// разметка первого экрана
$('.kt-heroes').innerHTML = HEROES.map(function (h, i) {
  return '<button class="kt-hero" type="button" data-id="' + h.id + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">'
    + '<img src="' + IMG + h.art.front + '" alt="" width="472" height="1300" loading="lazy"><span>' + h.name + '</span></button>';
}).join('');
$('.kt-more').innerHTML =
  FACTS.map(function (f) { return '<div class="kt-cell kt-fact"><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('')
  + '<div class="kt-cell kt-incl"><h3>Входит в каждый выезд</h3><ul>' + INCLUDED.map(function (t) { return '<li>' + ico('kt-i-check', 'kt-ico') + '<span>' + t + '</span></li>'; }).join('') + '</ul></div>'
  + '<div class="kt-cell kt-client kt-client--label">Среди клиентов</div>'
  + CLIENTS.map(function (c) { return '<div class="kt-cell kt-client">' + c + '</div>'; }).join('');
$('.kt-kassa-list').innerHTML =
  '<div><dt>День рождения</dt><dd>от ' + rub(TARIFFS.birthday[0].from) + '</dd></div>'
  + '<div><dt>Корпоратив</dt><dd>от ' + rub(TARIFFS.corporate[0].from) + '</dd></div>';
$('.kt-kassa-note').textContent = 'Минимум ' + TARIFFS.minHours + ' часа. Доставка, монтаж и оператор входят';

// табло: ячейки откидываются при появлении, если пользователь не просит меньше движения
var pending = $$('.kt-cell').filter(function (c) { return !c.closest('.kt-pin'); });
if (!reduced) {
  $('.kt').classList.add('kt-anim');
  pending.forEach(function (c) { c.dataset.flip = ''; });
} else { pending = []; }
function sweep(vh) {
  for (var i = 0; i < Math.min(10, pending.length); i++) {
    var el = pending[i], r = el.getBoundingClientRect();
    if (r.top > vh * 0.95) continue;
    var col = Math.round((r.left / Math.max(1, window.innerWidth)) * 12);
    el.style.setProperty('--d', (r.bottom < 0 ? 0 : col * 28) + 'ms');
    el.classList.add('in');
    pending.splice(i--, 1);
  }
}

// витрина: герой на поворотном столике
function turntable() {
  var g = new THREE.Group();
  var top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 72), [flat(INK), flat(LIME), flat(INK)]);
  top.position.y = -0.026;
  var base = new THREE.Mesh(new THREE.CylinderGeometry(0.555, 0.555, 0.05, 72), [flat(INK_DEEP), flat(PAPER), flat(INK_DEEP)]);
  base.position.y = -0.077;
  var ring = new THREE.Mesh(new THREE.RingGeometry(0.54, 0.555, 72), flat(INK));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -0.0515;
  var ticks = new THREE.Group();
  for (var i = 0; i < 24; i++) {
    var big = i % 6 === 0;
    var t = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.016 : 0.008, 0.002, big ? 0.09 : 0.05), flat(i === 0 ? PINK : INK));
    var a = (i / 24) * Math.PI * 2;
    t.position.set(Math.sin(a) * 0.435, 0.0005, Math.cos(a) * 0.435);
    t.rotation.y = a;
    ticks.add(t);
  }
  g.add(base, ring, top, ticks);
  g.userData.spin = [top, ticks];
  return g;
}
function tween(ms, fn) {
  var t0 = performance.now();
  var step = function (now) { var t = clamp((now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

var vit = { stage: null, hero: null, table: null, token: 0, id: HEROES[0].id, drag: 0, vel: 0, intro: 1, scroll: 0 };

function vitUpdate() {
  if (!vit.hero || !vit.table) return;
  var spin = (1 - easeOut(vit.intro)) * Math.PI * 1.25;
  var yaw = -0.35 + vit.scroll * 0.0034 + vit.drag - spin;
  vit.hero.yaw = yaw;
  vit.hero.walk = reduced ? 0 : vit.scroll * 0.0011;
  vit.hero.scale = lerp(0.9, 1, easeOut(vit.intro));
  var sp = vit.table.userData.spin;
  for (var i = 0; i < sp.length; i++) sp[i].rotation.y = yaw;
  vit.stage.touch();
}
function vitShow(id) {
  if (!vit.stage) return;
  var token = ++vit.token;
  var info = heroById(id);
  var name = $('.kt-vname-text');
  name.textContent = info.name + ', ставим на столик';
  $$('.kt-hero').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'); });
  vit.stage.add(id, {}).then(function (h) {
    if (token !== vit.token) { vit.stage.remove(h); return; }
    if (vit.hero) vit.stage.remove(vit.hero);
    vit.hero = h; vit.id = id;
    name.textContent = info.name;
    vit.stage.setRim(info.color, 1.5);
    vit.intro = reduced ? 1 : 0;
    vitUpdate();
    if (!reduced) tween(620, function (t) { if (token === vit.token) { vit.intro = t; vitUpdate(); } });
    // касса в сцене «Касса» подхватывает того же героя
    window.astroKioskHero = id;
    window.dispatchEvent(new CustomEvent('astro-kiosk-hero', { detail: id }));
  }, function (err) { name.textContent = heroById(vit.id).name; console.error(err); });
}

var canvas = $('.kt-stage');
try {
  vit.stage = new HeroStage(canvas, { fov: 26, distance: 3.85, camY: 0.66, lookY: 0.47, rim: PINK.getHex(), shadow: '#' + INK.getHexString(), shadowOpacity: 0.36 });
  // на широком окне (телефон) сцену приближаем, чтобы подпись не лезла на столик
  var frame = function () {
    var wide = canvas.clientWidth / Math.max(1, canvas.clientHeight) > 0.8;
    Object.assign(vit.stage.cam, wide ? { distance: 3.5, lookY: 0.4, y: 0.62 } : { distance: 3.85, lookY: 0.47, y: 0.66 });
    vit.stage.touch();
  };
  frame();
  window.addEventListener('resize', frame);
  vit.table = turntable();
  vit.stage.scene.add(vit.table);
  vitShow(vit.id);

  // повернуть столик рукой: тянем по холсту, после отпускания столик доезжает по инерции
  var last = null, raf = 0;
  var coast = function () {
    vit.vel *= 0.93; vit.drag += vit.vel; vitUpdate();
    raf = Math.abs(vit.vel) > 0.0006 ? requestAnimationFrame(coast) : 0;
  };
  canvas.addEventListener('pointerdown', function (e) { last = e.clientX; vit.vel = 0; cancelAnimationFrame(raf); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function (e) {
    if (last == null) return;
    var d = (e.clientX - last) * 0.012; last = e.clientX;
    vit.vel = d; vit.drag += d; vitUpdate();
  });
  var drop = function () { if (last == null) return; last = null; if (!reduced) raf = requestAnimationFrame(coast); };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  // с клавиатуры столик крутят стрелки влево и вправо на кнопках героев
  $('.kt-heroes').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    vit.drag += e.key === 'ArrowLeft' ? -0.3 : 0.3; vitUpdate(); e.preventDefault();
  });
} catch (err) {
  console.error(err);
  $('.kt-vitrine').classList.add('no3d');
}
$('.kt-heroes').addEventListener('click', function (e) {
  var b = e.target.closest('.kt-hero');
  if (b && vit.stage && b.dataset.id !== vit.id) vitShow(b.dataset.id);
});

// общий кадр прокрутки
var unsub = onScroll(function (y, vh) {
  if (!root.isConnected) { if (unsub) unsub(); return; }
  sweep(vh);
  vit.scroll = y;
  vitUpdate();
});
`;

/* ======================================================================
   СЦЕНА 2. Барабан восьми игр «Галактических каникул»: карточки крутятся от прокрутки страницы
   Игры — KANIKULY.games из ../shared/data.js. На телефоне барабан становится лентой.
   ====================================================================== */

const SCENE_DRUM_HTML = `
<div class="kd">
  <div class="kd-pin">
    <div class="kd-cell kd-window">
      <p class="kd-plate kd-hint">Барабан крутится от прокрутки</p>
      <div class="kd-axis"></div>
      <span class="kd-pointer" aria-hidden="true"></span>
    </div>
    <div class="kd-detail" aria-live="polite"></div>
    <div class="kd-index" role="group" aria-label="Номер игры"></div>
  </div>
</div>`;

const SCENE_DRUM_CSS = `
.kd { position: relative; height: calc(100svh + 7 * 62svh); color: var(--c-ink); --ease: cubic-bezier(.2, .7, .2, 1); --kd-navh: 64px; --kd-rule: 2px; --kd-pad: 20px; }
.kd-pin { position: sticky; top: var(--kd-navh); height: calc(100svh - var(--kd-navh)); padding-bottom: var(--kd-rule); display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-rows: repeat(8, minmax(0, 1fr)); gap: var(--kd-rule); }
.kd-cell { position: relative; min-width: 0; background: var(--c-surface); }
.kd-window { grid-column: 1 / 8; grid-row: 1 / -1; padding: 0; overflow: hidden; perspective: 1500px; display: grid; place-items: center; }
.kd-plate { display: inline-flex; align-items: center; gap: 8px; background: var(--c-accent); color: var(--c-on-accent); border: var(--kd-rule) solid var(--c-ink); padding: 4px 12px; font-size: 14px; font-weight: 600; line-height: 1.4; margin: 0; }
.kd-hint { position: absolute; left: var(--kd-pad); top: var(--kd-pad); z-index: 3; }
.kd-axis { position: relative; width: min(72%, 62svh); aspect-ratio: 16 / 9; transform-style: preserve-3d; transform: translateZ(calc(var(--R, 380px) * -1)) rotateX(var(--a, 0deg)); will-change: transform; }
.kd-card { position: absolute; inset: 0; margin: 0; transform: rotateX(calc(var(--i) * -45deg)) translateZ(var(--R, 380px)); backface-visibility: hidden; border: var(--kd-rule) solid var(--c-ink); background: var(--c-ink); overflow: hidden; }
.kd-media { position: absolute; inset: 0; }
.kd-card img, .kd-card video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.kd-card video { opacity: 0; transition: opacity 240ms var(--ease); }
.kd-card.is-on video { opacity: 1; }
.kd-no { position: absolute; left: 0; top: 0; z-index: 2; background: var(--c-surface); color: var(--c-ink); border-right: var(--kd-rule) solid var(--c-ink); border-bottom: var(--kd-rule) solid var(--c-ink); padding: 4px 12px; font-family: var(--font-head); font-weight: 700; font-size: 15px; transition: background-color 160ms var(--ease); }
.kd-card.is-on .kd-no { background: var(--c-accent-2); }
.kd-veil { position: absolute; inset: 0; z-index: 1; background: var(--c-surface); opacity: var(--veil, 0); pointer-events: none; }
.kd-cap { display: none; }
.kd-pointer { position: absolute; left: 0; top: 50%; width: 28px; height: 28px; background: var(--c-accent-2); border: var(--kd-rule) solid var(--c-ink); transform: translate(-50%, -50%) rotate(45deg); z-index: 3; }
.kd-detail { grid-column: 8 / 12; grid-row: 1 / -1; display: grid; grid-template-rows: subgrid; gap: var(--kd-rule); }
.kd-dd { background: var(--c-surface); color: var(--c-ink); padding: var(--kd-pad); min-height: 0; overflow: hidden; }
.kd-dd-no { grid-row: span 2; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
.kd-dd-no b { font-family: var(--font-head); font-weight: 800; font-size: clamp(56px, 7.2vw, 108px); line-height: 0.86; }
.kd-dd-no span { font-size: 15px; color: var(--c-soft); text-align: right; }
.kd-dd-name { grid-row: span 3; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.kd-dd-name h3 { font-family: var(--font-head); font-size: clamp(20px, 2vw, 30px); font-weight: 700; line-height: 1.25; margin: 0; }
.kd-dd-name p { font-size: 16px; line-height: 1.45; margin: 0; }
.kd-dd-twist { background: var(--c-accent); color: var(--c-on-accent); display: flex; flex-direction: column; justify-content: center; gap: 2px; }
.kd-k { font-size: 14px; font-weight: 500; }
.kd-v { font-family: var(--font-head); font-weight: 600; font-size: 16px; line-height: 1.25; }
.kd-dd-skill { grid-row: span 2; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
.kd-tag { display: inline-block; align-self: flex-start; border: var(--kd-rule) solid var(--c-ink); padding: 2px 8px; font-size: 13px; font-weight: 600; line-height: 1.4; color: var(--c-ink); }
.kd-tag--lime { background: var(--c-accent); color: var(--c-on-accent); }
.kd-dd-skill p { font-size: 15px; color: var(--c-soft); margin: 0; }
.kd-swap { animation: kd-swap 360ms var(--ease); }
@keyframes kd-swap { from { opacity: 0; transform: translateY(8px); } }
.kd-index { grid-column: 12 / 13; grid-row: 1 / -1; display: grid; grid-template-rows: subgrid; gap: var(--kd-rule); }
.kd-index button { background: var(--c-surface); border: 0; font-family: var(--font-head); font-weight: 700; font-size: 18px; color: var(--c-ink); cursor: pointer; transition: background-color 160ms var(--ease); }
.kd-index button:hover { background: var(--c-accent); }
.kd-index button[aria-pressed="true"] { background: var(--c-accent-2); }

/* телефон и планшет: барабан становится лентой для пальца */
@media (max-width: 959px) {
  .kd { height: auto; }
  .kd-pin { position: static; height: auto; display: block; padding: 0; }
  .kd-window { overflow-x: auto; overflow-y: hidden; perspective: none; display: block; place-items: start; padding: 64px 0 16px; scroll-snap-type: x mandatory; scrollbar-width: none; }
  .kd-window::-webkit-scrollbar { display: none; }
  .kd-axis { width: max-content; aspect-ratio: auto; transform: none; display: flex; gap: 12px; padding: 0 16px; }
  .kd-card { position: relative; inset: auto; transform: none; flex: none; width: 78vw; max-width: 420px; scroll-snap-align: center; display: flex; flex-direction: column; background: var(--c-surface); overflow: visible; }
  .kd-media { position: relative; aspect-ratio: 16 / 9; background: var(--c-ink); overflow: hidden; border-bottom: var(--kd-rule) solid var(--c-ink); }
  .kd-veil { display: none; }
  .kd-cap { display: flex; flex-direction: column; gap: 8px; padding: 16px; flex: 1; color: var(--c-ink); }
  .kd-cap h3 { font-family: var(--font-head); font-size: 18px; margin: 0; }
  .kd-cap p { font-size: 15px; line-height: 1.45; color: var(--c-soft); margin: 0; }
  .kd-cap .kd-tag { align-self: flex-start; }
  .kd-pointer, .kd-detail, .kd-index { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .kd-swap { animation: none; }
}
`;

const SCENE_DRUM_JS = `
// Барабан восьми игр: карточки крутятся от прокрутки страницы, справа — описание текущей игры.
// Игры: KANIKULY.games в ../shared/data.js (название, правило, поворот, навык, картинка, ролик).
// Высота шапки сайта задана константой NAVH: если шапка выше или ниже, поправьте её и --kd-navh в CSS.
import { KANIKULY } from '../shared/data.js';
import { onScroll, clamp, easeInOut, reduced } from '../shared/scroll.js';

var IMG = '../shared/img/';
var VID = '../shared/video/';
var NAVH = 64;
var games = KANIKULY.games;
var drumEl = root.querySelector('.kd');
var axis = root.querySelector('.kd-axis');
var detail = root.querySelector('.kd-detail');
var index = root.querySelector('.kd-index');
var windowEl = root.querySelector('.kd-window');
var hint = root.querySelector('.kd-hint');
var pin = root.querySelector('.kd-pin');
var desktop = window.matchMedia('(min-width: 960px)');

function absTop(el) { var t = 0; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; }

axis.innerHTML = games.map(function (g, i) {
  return '<figure class="kd-card" style="--i:' + i + '"><div class="kd-media">'
    + '<img src="' + IMG + g.img + '" alt="' + g.name + ', кадр из игры" width="1600" height="901" loading="lazy">'
    + '<video muted playsinline loop preload="none" src="' + VID + g.video + '" width="960" height="540" aria-hidden="true" tabindex="-1"></video>'
    + '</div><span class="kd-no">' + g.no + '</span><span class="kd-veil"></span>'
    + '<figcaption class="kd-cap"><h3>' + g.name + '</h3><p>' + g.rule + '</p><span class="kd-tag kd-tag--lime">' + g.twist + '</span></figcaption></figure>';
}).join('');
index.innerHTML = games.map(function (g, i) {
  return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '" aria-label="Игра ' + g.no + ': ' + g.name + '">' + g.no + '</button>';
}).join('');

var cards = Array.prototype.slice.call(axis.querySelectorAll('.kd-card'));
var vids = cards.map(function (c) { return c.querySelector('video'); });
var idxBtns = Array.prototype.slice.call(index.querySelectorAll('button'));
var active = -1, drumSeen = false;

function showGame(i) {
  if (i === active) return;
  active = i;
  var g = games[i];
  detail.innerHTML =
    '<div class="kd-dd kd-dd-no"><b>' + g.no + '</b><span>' + g.place + '<br>игра ' + (i + 1) + ' из ' + games.length + '</span></div>'
    + '<div class="kd-dd kd-dd-name"><div class="kd-swap"><h3>' + g.name + '</h3><p>' + g.rule + '</p></div></div>'
    + '<div class="kd-dd kd-dd-twist"><span class="kd-k">Поворот</span><span class="kd-v">' + g.twist + '</span></div>'
    + '<div class="kd-dd kd-dd-skill"><span class="kd-tag">Навык: ' + g.skill.toLowerCase() + '</span><p>Команды «' + KANIKULY.teams[0] + '» и «' + KANIKULY.teams[1] + '» играют одновременно</p></div>';
  idxBtns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
  cards.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
  playActive();
}
// ролик, который ещё качается, останавливаем после загрузки: пауза посреди загрузки обрывает запрос
function vPlay(v) { v.dataset.on = '1'; var p = v.play(); if (p) p.catch(function () {}); }
function vStop(v) {
  v.dataset.on = '';
  if (v.paused) return;
  if (v.networkState === 2 && v.readyState < 4) v.addEventListener('canplaythrough', function () { if (!v.dataset.on) v.pause(); }, { once: true });
  else v.pause();
}
function playActive() {
  vids.forEach(function (v, k) { if (desktop.matches && drumSeen && k === active) vPlay(v); else vStop(v); });
}
function drumRange() {
  var top = absTop(drumEl) - NAVH;
  return [top, drumEl.offsetHeight - (window.innerHeight - NAVH)];
}
function drumFrame(y) {
  if (!desktop.matches) return;
  var r = drumRange(), top = r[0], len = r[1];
  var f = clamp((y - top) / Math.max(1, len)) * (games.length - 1);
  var k = Math.floor(f), t = f - k;
  var pos = Math.min(games.length - 1, k + easeInOut(clamp((t - 0.2) / 0.6)));
  axis.style.setProperty('--a', (pos * 45).toFixed(2) + 'deg');
  cards.forEach(function (c, i) { c.style.setProperty('--veil', clamp(Math.abs(pos - i) * 0.62, 0, 0.72).toFixed(3)); });
  showGame(Math.round(pos));
}
function drumSize() {
  if (desktop.matches) windowEl.style.setProperty('--R', (axis.offsetHeight * 1.2071 + 14).toFixed(1) + 'px');
}
// точки справа: прокрутка к нужной игре
index.addEventListener('click', function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  var r = drumRange();
  window.scrollTo({ top: r[0] + (r[1] * (+b.dataset.i)) / (games.length - 1) + 2, behavior: reduced ? 'auto' : 'smooth' });
});
new IntersectionObserver(function (es) { drumSeen = es[0].isIntersecting; playActive(); }, { threshold: 0.2 }).observe(pin);
// телефон: лента, играет ролик той карточки, что в окне
var stripIO = new IntersectionObserver(function (es) {
  if (desktop.matches) return;
  es.forEach(function (e) {
    var v = e.target.querySelector('video');
    e.target.classList.toggle('is-on', e.isIntersecting);
    if (e.isIntersecting) vPlay(v); else vStop(v);
  });
}, { threshold: 0.7 });
cards.forEach(function (c) { stripIO.observe(c); });
function hintText() { hint.textContent = desktop.matches ? 'Барабан крутится от прокрутки' : 'Листайте игры пальцем'; }
hintText();
desktop.addEventListener('change', function () {
  hintText(); drumSize(); vids.forEach(vStop);
  if (!desktop.matches) cards.forEach(function (c) { c.classList.remove('is-on'); });
});
showGame(0);
drumSize();
window.addEventListener('resize', drumSize);

var unsub = onScroll(function (y) {
  if (!root.isConnected) { if (unsub) unsub(); return; }
  drumFrame(y);
});
`;

/* ======================================================================
   СЦЕНА 3. Калькулятор: 3D-герой у кассы подходит по прокрутке, касса печатает чек
   Тарифы и подписи — ../shared/calc.js и ../shared/data.js. Герой синхронизируется с витриной.
   ====================================================================== */

const SCENE_CALC_HTML = `
<svg class="kc-sprite" aria-hidden="true" focusable="false" width="0" height="0" style="position:absolute">
  <symbol id="kc-i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5"/></symbol>
  <symbol id="kc-i-check" viewBox="0 0 24 24"><path d="M4 12.5 10 18 20 6" fill="none" stroke="currentColor" stroke-width="2.5"/></symbol>
</svg>
<div class="kc">
  <div class="kc-grid">
    <div class="kc-cell kc-cashier">
      <canvas class="kc-canvas" aria-label="Герой у кассы, 3D-модель"></canvas>
      <p class="kc-plate">Касса</p>
    </div>

    <div class="kc-controls">
      <fieldset class="kc-cell kc-ctl kc-ctl-type">
        <legend>Формат</legend>
        <div class="kc-seg kc-seg-2" data-seg="type">
          <button type="button" data-v="birthday" aria-pressed="true">День рождения</button>
          <button type="button" data-v="corporate" aria-pressed="false">Корпоратив</button>
        </div>
      </fieldset>
      <fieldset class="kc-cell kc-ctl kc-ctl-guests">
        <legend>Гости</legend>
        <div class="kc-stepper">
          <button type="button" class="kc-g-minus" aria-label="Меньше гостей">−</button>
          <output class="kc-g-out">12</output>
          <button type="button" class="kc-g-plus" aria-label="Больше гостей">+</button>
        </div>
        <input type="range" class="kc-g-range" min="4" max="300" step="1" value="12" aria-label="Число гостей">
      </fieldset>
      <fieldset class="kc-cell kc-ctl kc-ctl-hours">
        <legend>Часы</legend>
        <div class="kc-seg kc-seg-7" data-seg="hours"></div>
      </fieldset>
      <fieldset class="kc-cell kc-ctl kc-ctl-program">
        <legend>Программа</legend>
        <div class="kc-seg kc-seg-3" data-seg="program"></div>
      </fieldset>
      <div class="kc-cell kc-ctl kc-ctl-note"><p>Цены взяты с&nbsp;сайта astro-vr.ru и&nbsp;указаны за&nbsp;минимальные 2&nbsp;часа</p></div>
    </div>

    <div class="kc-cell kc-till">
      <div class="kc-slot" aria-hidden="true"></div>
      <div class="kc-roll" aria-live="polite"></div>
    </div>
  </div>
</div>`;

const SCENE_CALC_CSS = `
.kc { --ease: cubic-bezier(.2, .7, .2, 1); --kc-rule: 2px; --kc-pad: 20px; --kc-row: 84px; position: relative; color: var(--c-ink); }
.kc-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-auto-rows: minmax(var(--kc-row), auto); gap: var(--kc-rule); }
.kc-cell { position: relative; min-width: 0; background: var(--c-surface); margin: 0; color: var(--c-ink); }
.kc-plate { display: inline-flex; align-items: center; gap: 8px; background: var(--c-accent); color: var(--c-on-accent); border: var(--kc-rule) solid var(--c-ink); padding: 4px 12px; font-size: 14px; font-weight: 600; line-height: 1.4; margin: 0; }
.kc-cashier { grid-column: 1 / 5; grid-row: 1 / span 6; padding: 0; overflow: hidden; min-height: 320px; }
.kc-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.kc-cashier .kc-plate { position: absolute; left: var(--kc-pad); top: var(--kc-pad); }
.kc-controls { display: contents; }
.kc-ctl { grid-column: 5 / 9; display: flex; flex-direction: column; justify-content: center; gap: 8px; padding: 16px var(--kc-pad); border: 0; }
.kc-ctl legend { float: left; width: 100%; padding: 0; font-size: 14px; font-weight: 600; color: var(--c-soft); }
.kc-ctl-guests { grid-row: span 2; }
.kc-ctl-note p { font-size: 14px; color: var(--c-soft); margin: 0; }
.kc-seg { display: grid; gap: var(--kc-rule); background: var(--c-ink); border: var(--kc-rule) solid var(--c-ink); clear: both; }
.kc-seg-2 { grid-template-columns: repeat(2, 1fr); } .kc-seg-3 { grid-template-columns: repeat(3, 1fr); } .kc-seg-7 { grid-template-columns: repeat(7, 1fr); }
.kc-seg button { background: var(--c-surface); border: 0; min-height: 44px; padding: 4px 8px; font-size: 15px; font-weight: 600; line-height: 1.2; color: var(--c-ink); cursor: pointer; transition: background-color 160ms var(--ease); }
.kc-seg button:hover { background: var(--c-accent); }
.kc-seg button[aria-pressed="true"] { background: var(--c-accent-2); color: var(--c-on-accent); }
.kc-stepper { clear: both; display: grid; grid-template-columns: 56px 1fr 56px; gap: var(--kc-rule); background: var(--c-ink); border: var(--kc-rule) solid var(--c-ink); }
.kc-stepper button { background: var(--c-surface); border: 0; font-family: var(--font-head); font-weight: 600; font-size: 24px; min-height: 56px; color: var(--c-ink); cursor: pointer; transition: background-color 160ms var(--ease); }
.kc-stepper button:hover { background: var(--c-accent); }
.kc-stepper button:active { background: var(--c-accent-2); }
.kc-stepper output { background: var(--c-surface); color: var(--c-ink); display: grid; place-items: center; font-family: var(--font-head); font-weight: 800; font-size: 36px; line-height: 1; }
.kc-g-range { -webkit-appearance: none; appearance: none; width: 100%; height: 24px; background: transparent; margin: 4px 0 0; cursor: pointer; accent-color: var(--c-ink); }
.kc-g-range::-webkit-slider-runnable-track { height: 2px; background: var(--c-ink); }
.kc-g-range::-moz-range-track { height: 2px; background: var(--c-ink); }
.kc-g-range::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; margin-top: -9px; background: var(--c-accent); border: var(--kc-rule) solid var(--c-ink); }
.kc-g-range::-moz-range-thumb { width: 16px; height: 16px; border-radius: 0; background: var(--c-accent); border: var(--kc-rule) solid var(--c-ink); }
.kc-g-range:focus-visible { outline-offset: 2px; }

.kc-till { grid-column: 9 / 13; grid-row: 1 / span 6; padding: 0 var(--kc-pad) var(--kc-pad); display: flex; flex-direction: column; }
.kc-slot { height: 16px; margin: 16px -8px 0; background: var(--c-ink); }
.kc-roll { overflow: hidden; margin: 0 8px; flex: 1; }
.kc-receipt { background: var(--c-surface); border: var(--kc-rule) solid var(--c-ink); border-top: 0; padding: 16px; display: flex; flex-direction: column; gap: 12px; animation: kc-print 720ms steps(18, end); }
@keyframes kc-print { from { transform: translateY(-100%); } }
.kc-receipt--still { animation: none; }
.kc-r-tag { font-size: 14px; color: var(--c-soft); margin: 4px 0 0; }
.kc-r-head { display: flex; justify-content: space-between; gap: 12px; font-family: var(--font-head); font-weight: 700; font-size: 14px; }
.kc-receipt dl { display: grid; gap: 4px; border-block: var(--kc-rule) dashed var(--c-ink); padding-block: 12px; margin: 0; }
.kc-receipt dl > div { display: flex; justify-content: space-between; gap: 16px; font-size: 15px; }
.kc-receipt dt { color: var(--c-soft); }
.kc-receipt dd { font-weight: 600; text-align: right; margin: 0; }
.kc-receipt h3 { font-family: var(--font-head); font-size: 20px; font-weight: 700; margin: 0; }
.kc-receipt ul { display: grid; gap: 4px; font-size: 14px; line-height: 1.4; margin: 0; padding: 0; list-style: none; }
.kc-receipt li { display: flex; gap: 8px; }
.kc-ico { width: 16px; height: 16px; margin-top: 2px; flex: none; }
.kc-r-note { font-size: 14px; line-height: 1.4; background: var(--c-surface); border: var(--kc-rule) dashed var(--c-ink); padding: 8px 12px; margin: 0; }
.kc-r-sum { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; border-top: var(--kc-rule) solid var(--c-ink); padding-top: 12px; }
.kc-r-sum span { font-size: 15px; font-weight: 600; }
.kc-r-sum b { font-family: var(--font-head); font-weight: 800; font-size: clamp(24px, 2.4vw, 34px); line-height: 1; white-space: nowrap; }
.kc-r-acts { display: grid; gap: var(--kc-rule); background: var(--c-ink); border: var(--kc-rule) solid var(--c-ink); }
.kc-btn { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; padding: 8px 16px; background: var(--c-accent); color: var(--c-on-accent); font-weight: 600; font-size: 16px; text-decoration: none; transition: background-color 160ms var(--ease); }
.kc-btn:hover { background: var(--c-accent-2); }
.kc-btn:active { transform: translateY(1px); }
.kc-btn--quiet { background: var(--c-surface); color: var(--c-ink); }
.kc-btn--quiet:hover { background: var(--c-accent); }
.kc-btn .kc-ico { width: 16px; height: 16px; }

@media (max-width: 959px) {
  .kc-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .kc-cashier { grid-column: 1 / -1; grid-row: auto; height: 300px; }
  .kc-ctl { grid-column: 1 / -1; grid-row: auto; }
  .kc-ctl-guests { grid-row: auto; }
  .kc-till { grid-column: 1 / -1; grid-row: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .kc-receipt { animation: none; }
}
`;

const SCENE_CALC_JS = `
// Касса: 3D-герой у прилавка подходит по прокрутке, калькулятор печатает чек с ценой «от».
// Расчёт и тарифы: ../shared/calc.js и TARIFFS в ../shared/data.js. Герой синхронизируется с витриной.
import * as THREE from 'three';
import { HeroStage } from '../shared/hero3d.js';
import { PROGRAMS, HEROES, BRAND } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, clamp, lerp, easeOut, reduced, absTop } from '../shared/scroll.js';

var IMG = '../shared/img/';
function ico(id, cls) { return '<svg class="' + cls + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
function heroById(id) { for (var i = 0; i < HEROES.length; i++) { if (HEROES[i].id === id) return HEROES[i]; } return HEROES[0]; }
function themeColor(name, fallback) {
  var c = new THREE.Color();
  var v = getComputedStyle(root).getPropertyValue(name).trim();
  try { c.set(v || fallback); } catch (e) { c.set(fallback); }
  return c;
}
var INK = themeColor('--c-ink', '#3a17a5');
var LIME = themeColor('--c-accent', '#b7f03c');
var PINK = themeColor('--c-accent-2', '#ff8fcf');
var PAPER = themeColor('--c-surface', '#fff8ec');

function tween(ms, fn) {
  var t0 = performance.now();
  var step = function (now) { var t = clamp((now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// прилавок и касса из плоских граней: у каждой грани свой тон одной краски
function counter() {
  var g = new THREE.Group();
  var tones = [0.84, 0.84, 1, 0.7, 0.93, 0.7];
  var box = function (w, h, d, c, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tones.map(function (k) { return new THREE.MeshBasicMaterial({ color: new THREE.Color().copy(c).multiplyScalar(k) }); }));
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  box(0.5, 0.44, 0.34, INK, 0, 0.22, 0);               // прилавок
  box(0.56, 0.035, 0.4, PAPER, 0, 0.4575, 0);          // столешница
  box(0.26, 0.15, 0.22, LIME, 0.06, 0.55, 0);          // кассовый аппарат
  box(0.16, 0.1, 0.012, PAPER, 0.06, 0.675, -0.05);    // чек из прорези
  box(0.06, 0.04, 0.06, PINK, -0.17, 0.495, 0.08);     // кнопка
  g.userData.receipt = g.children[3];
  return g;
}

var cash = { stage: null, hero: null, desk: null, token: 0, nod: 0, p: 0 };
var cashCell = root.querySelector('.kc-cashier');
var cashCanvas = root.querySelector('.kc-canvas');
var roll = root.querySelector('.kc-roll');

function cashUpdate() {
  if (!cash.hero) return;
  var k = easeOut(clamp(cash.p / 0.42));
  cash.hero.x = lerp(-1.1, -0.36, k);
  cash.hero.yaw = lerp(1.35, 0.75, k);
  cash.hero.walk = reduced ? 0 : k * 2.5;
  cash.hero.tilt = Math.sin(cash.nod * Math.PI) * 0.12;
  cash.stage.touch();
}
function cashShow(id) {
  if (!cash.stage) return;
  var token = ++cash.token;
  cash.stage.add(id, {}).then(function (h) {
    if (token !== cash.token) { cash.stage.remove(h); return; }
    if (cash.hero) cash.stage.remove(cash.hero);
    cash.hero = h;
    cash.stage.setRim(heroById(id).color, 1.4);
    cashUpdate();
  }, function (err) { console.error(err); });
}
function cashNod() {
  if (!cash.hero || reduced || !cash.desk) return;
  tween(460, function (t) {
    cash.nod = t; cashUpdate();
    cash.desk.userData.receipt.position.y = 0.675 + Math.sin(t * Math.PI) * 0.05;
  });
}
// герой с витрины: сцена «Витрина» сообщает выбор событием
var onHero = function (e) {
  if (!root.isConnected) { window.removeEventListener('astro-kiosk-hero', onHero); return; }
  cashShow(e.detail);
};
window.addEventListener('astro-kiosk-hero', onHero);

var cashIO = new IntersectionObserver(function (es, io) {
  if (!es.some(function (e) { return e.isIntersecting; })) return;
  io.disconnect();
  try {
    cash.stage = new HeroStage(cashCanvas, { fov: 26, distance: 4.35, camY: 0.8, lookY: 0.6, rim: LIME.getHex(), shadow: '#' + INK.getHexString(), shadowOpacity: 0.32, dprMax: 1.75 });
    cash.desk = counter();
    cash.desk.position.set(0.3, 0, 0);
    cash.desk.rotation.y = -0.55;
    cash.stage.scene.add(cash.desk);
    cashShow(window.astroKioskHero || HEROES[0].id);
  } catch (err) { console.error(err); }
}, { rootMargin: '900px 0px' });
cashIO.observe(cashCanvas);

// калькулятор: состояние и кнопки
var state = { type: 'birthday', guests: 12, hours: 2, program: PROGRAMS[0][0] };
var hoursList = [];
for (var h = LIMITS.hours.min; h <= LIMITS.hours.max; h += LIMITS.hours.step) hoursList.push([h, String(h)]);
function seg(el, items, key) {
  if (items) el.innerHTML = items.map(function (p) { return '<button type="button" data-v="' + p[0] + '" aria-pressed="' + (String(state[key]) === String(p[0]) ? 'true' : 'false') + '">' + p[1] + '</button>'; }).join('');
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    state[key] = key === 'hours' ? +b.dataset.v : b.dataset.v;
    Array.prototype.slice.call(el.querySelectorAll('button')).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    receipt();
  });
}
seg(root.querySelector('[data-seg="type"]'), null, 'type');
seg(root.querySelector('[data-seg="hours"]'), hoursList, 'hours');
seg(root.querySelector('[data-seg="program"]'), PROGRAMS, 'program');

var gOut = root.querySelector('.kc-g-out'), gRange = root.querySelector('.kc-g-range');
gRange.min = LIMITS.guests.min; gRange.max = LIMITS.guests.max;
function setGuests(n) {
  state.guests = clamp(Math.round(n), LIMITS.guests.min, LIMITS.guests.max);
  gOut.textContent = state.guests; gRange.value = state.guests;
  receipt();
}
gRange.addEventListener('input', function () { setGuests(+gRange.value); });
root.querySelector('.kc-g-minus').addEventListener('click', function () { setGuests(state.guests - 1); });
root.querySelector('.kc-g-plus').addEventListener('click', function () { setGuests(state.guests + 1); });

var printed = '';
function receipt() {
  var r = estimate(state);
  var key = state.type + ':' + r.tariff.id;
  var fresh = key !== printed;
  printed = key;
  var typeText = state.type === 'birthday' ? 'День рождения' : 'Корпоратив';
  var program = (PROGRAMS.find(function (p) { return p[0] === state.program; }) || PROGRAMS[0])[1];
  roll.innerHTML =
    '<div class="kc-receipt' + (fresh ? '' : ' kc-receipt--still') + '">'
    + '<p class="kc-r-head"><span>ASTRO VR</span><span>Предварительный расчёт</span></p>'
    + '<div><h3>' + r.tariff.name + '</h3><p class="kc-r-tag">' + r.tariff.tagline + '</p></div>'
    + '<dl>'
    + '<div><dt>Формат</dt><dd>' + typeText + '</dd></div>'
    + '<div><dt>Гости</dt><dd>' + state.guests + ' ' + plural(state.guests, 'гость', 'гостя', 'гостей') + '</dd></div>'
    + '<div><dt>Время</dt><dd>' + state.hours + ' ' + plural(state.hours, 'час', 'часа', 'часов') + '</dd></div>'
    + '<div><dt>Программа</dt><dd>' + program + '</dd></div>'
    + '</dl>'
    + '<ul>' + r.includes.map(function (t) { return '<li>' + ico('kc-i-check', 'kc-ico') + '<span>' + t + '</span></li>'; }).join('') + '</ul>'
    + r.notes.map(function (n) { return '<p class="kc-r-note">' + n + '</p>'; }).join('')
    + '<p class="kc-r-sum"><span>Итого</span><b>' + r.fromText + '</b></p>'
    + '<div class="kc-r-acts">'
    + '<a class="kc-btn" href="' + r.messageUrl + '" target="_blank" rel="noopener"><span>Отправить расчёт в Telegram</span>' + ico('kc-i-arrow', 'kc-ico') + '</a>'
    + '<a class="kc-btn kc-btn--quiet" href="' + BRAND.phoneHref + '"><span>Позвонить: ' + BRAND.phone + '</span></a>'
    + '</div></div>';
  if (fresh) cashNod();
}
receipt();

// общий кадр прокрутки: герой подходит к прилавку
var unsub = onScroll(function (y, vh) {
  if (!root.isConnected) { if (unsub) unsub(); return; }
  if (cash.stage) {
    var top = absTop(cashCell);
    cash.p = reduced ? 1 : clamp((y + vh - top) / (vh * 0.9));
    cashUpdate();
  }
});
`;

/* ======================================================================
   БЛОКИ СТРАНИЦЫ
   ====================================================================== */

const pad = { padTop: 24, padBottom: 24 };
const sceneBox = (cssClass, anchor) => ({ padTop: 0, padBottom: 0, width: 'full', anim: 'none', cssClass, anchor: anchor || '' });
const blk = (type, props, box) => newBlock(type, { props, box: { ...pad, ...(box || {}) } });

function buildBlocks() {
  const out = [];

  // шапка сайта
  out.push(blk('nav.bar', {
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
  }, { padTop: 0, padBottom: 0, anim: 'none' }));

  // первый экран: витрина, плитки разделов, касса
  out.push(blk('misc.scene', {
    html: SCENE_TOP_HTML,
    css: SCENE_TOP_CSS,
    js: SCENE_TOP_JS,
    minHeight: 0,
    note: 'Первый экран «Киоск»: витрина с героем на столике, плитки разделов, касса. Герои и цифры: shared/data.js.',
  }, sceneBox('kt-block', 'top')));

  // ASTRO Games
  out.push(blk('base.heading', { eyebrow: '', title: ASTRO_GAMES.title, subtitle: ASTRO_GAMES.lead, size: 'l' }, { anchor: 'astro-games', padTop: 56 }));
  out.push(blk('features.numbers', {
    title: '',
    items: ASTRO_GAMES.facts.map((f) => ({ value: f[0], text: f[1] })),
  }));
  out.push(blk('cards.grid', {
    title: 'Шесть миров',
    lead: '',
    items: ASTRO_GAMES.worlds.map((w) => ({
      img: '../shared/img/' + w.img,
      name: w.name,
      tags: w.genre,
      text: w.logline + ' ' + w.facts.map((f) => f[0] + ': ' + f[1]).join('. ') + '.',
    })),
  }));
  out.push(blk('features.grid', {
    title: 'Два формата',
    columns: '2',
    items: ASTRO_GAMES.formats.map((f, i) => ({ icon: i === 0 ? 'users' : 'house', title: f[0], text: f[1] })),
  }));

  // Галактические каникулы: трейлер, цифры, команды
  out.push(blk('astro.trailer', {
    title: KANIKULY.title,
    lead: KANIKULY.lead,
    video: '../shared/video/' + KANIKULY.trailer.video,
    poster: '../shared/img/' + KANIKULY.trailer.poster,
    button: 'Смотреть трейлер',
    caption: 'Трейлер, ' + KANIKULY.trailer.seconds + ' секунд',
  }, { anim: 'up' }));
  out.push(blk('features.numbers', {
    title: '',
    items: KANIKULY.facts.map((f) => ({ value: f[0], text: f[1] })),
  }));
  out.push(blk('text.note', {
    kind: 'tip',
    icon: 'users',
    title: 'Команды',
    text: KANIKULY.teams.join(' × '),
  }));

  // барабан восьми игр
  out.push(blk('misc.scene', {
    html: SCENE_DRUM_HTML,
    css: SCENE_DRUM_CSS,
    js: SCENE_DRUM_JS,
    minHeight: 0,
    note: 'Барабан восьми игр: карточки крутятся от прокрутки. Игры: KANIKULY.games в shared/data.js.',
  }, sceneBox('kd-block', 'games')));

  // Майнкрафт VR
  out.push(blk('base.heading', { eyebrow: '', title: MINECRAFT.title, subtitle: MINECRAFT.lead, size: 'l' }, { anchor: 'minecraft', padTop: 56 }));
  out.push(blk('base.image', { src: '../shared/img/' + MINECRAFT.hero, alt: 'Майнкрафт VR, кадр из квеста', caption: '' }));
  out.push(blk('features.numbers', {
    title: '',
    items: MINECRAFT.facts.map((f) => ({ value: f[1], text: f[0] })),
  }));
  out.push(blk('text.titleline', {
    caption: 'Квесты',
    title: MINECRAFT.quests.length + ' сюжетных историй с ведущим',
    linkText: '',
    link: '',
  }));
  out.push(blk('cards.grid', {
    title: '',
    lead: '',
    items: MINECRAFT.quests.map((q) => ({
      img: '../shared/img/' + q.img,
      name: q.name,
      tags: q.genre,
      text: q.logline + ' Игроки: ' + q.players + '. Возраст: ' + q.age + '. Время: ' + q.duration + '.',
    })),
  }));
  out.push(blk('text.titleline', {
    caption: 'Режимы',
    title: MINECRAFT.modes.length + ' соревновательных режима, раунды до 9 минут',
    linkText: '',
    link: '',
  }));
  out.push(blk('cards.grid', {
    title: '',
    lead: '',
    items: MINECRAFT.modes.map((m) => ({
      img: '../shared/img/' + m.img,
      name: m.name + '. ' + m.subtitle,
      tags: m.genre,
      text: m.logline + ' Состав: ' + m.teams + '. Раунд: ' + m.round + '.',
    })),
  }));

  // VR-игры (черновой список)
  out.push(blk('base.heading', { eyebrow: '', title: VR_GAMES.title, subtitle: VR_GAMES.lead, size: 'l' }, { anchor: 'vr-games', padTop: 56 }));
  out.push(blk('text.note', { kind: 'warn', icon: '', title: '', text: VR_GAMES.draftNote }));
  out.push(blk('cards.list', {
    title: '',
    lead: '',
    note: '',
    items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
  }));

  // Товары
  out.push(blk('base.heading', { eyebrow: '', title: PRODUCTS.title, subtitle: PRODUCTS.lead, size: 'l' }, { anchor: 'products', padTop: 56 }));
  out.push(blk('shop.products', {
    title: '',
    lead: '',
    items: PRODUCTS.groups.flatMap((g) => g.items.map((it) => ({
      group: g.name,
      img: it.img ? '../shared/img/' + it.img : '',
      name: it.name,
      text: it.text,
      price: it.price,
      buttonText: 'Спросить',
      href: BRAND.telegram,
    }))),
  }));

  // калькулятор тарифов: касса с чеком, затем вопросы
  out.push(blk('base.heading', {
    eyebrow: '',
    title: 'Калькулятор тарифов',
    subtitle: 'Выберите формат, число гостей и время. Касса подберёт тариф и напечатает чек с ценой «от». Точную сумму посчитает менеджер.',
    size: 'l',
  }, { anchor: 'calc', padTop: 56 }));
  out.push(blk('misc.scene', {
    html: SCENE_CALC_HTML,
    css: SCENE_CALC_CSS,
    js: SCENE_CALC_JS,
    minHeight: 0,
    note: 'Касса: герой у прилавка, форма расчёта и чек. Тарифы: shared/calc.js и TARIFFS в shared/data.js.',
  }, sceneBox('kc-block', '')));
  out.push(blk('fun.faq', {
    title: 'Частые вопросы',
    items: FAQ.map((f) => ({ question: f[0], answer: f[1] })),
    openFirst: true,
    single: false,
  }));

  // статьи и партнёры
  out.push(blk('base.heading', {
    eyebrow: '',
    title: 'Статьи',
    subtitle: 'Разбираемся, как устроен VR, какой шлем выбрать и как провести праздник или корпоратив в виртуальной реальности.',
    size: 'l',
  }, { anchor: 'articles', padTop: 56 }));
  out.push(blk('blog.feed', {
    title: '',
    lead: '',
    items: ARTICLES.map((a) => ({ date: dateRu(a.date), title: a.title, text: a.text, url: a.url })),
  }));
  out.push(blk('cta.band', {
    title: PARTNERS.title,
    text: PARTNERS.text,
    buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'outline', target: '_blank' }],
  }));

  // подвал
  out.push(blk('footer.contacts', {
    title: '',
    text: '',
    items: [
      { icon: 'phone', label: 'Телефон', value: BRAND.phone, href: BRAND.phoneHref },
      { icon: 'send', label: 'Написать', value: 'Telegram', href: BRAND.telegram },
      { icon: 'message-circle', label: 'Написать', value: 'MAX', href: BRAND.max },
    ],
    copyright: '',
  }, { padTop: 0, padBottom: 0, anim: 'none' }));
  out.push(blk('footer.simple', {
    logo: 'ASTRO VR',
    text: BRAND.slogan,
    links: BRAND.legal.map((l) => ({ label: l[0], href: l[1], target: '_blank' })),
    copyright: BRAND.copyright,
  }, { padTop: 24, padBottom: 24, anim: 'none' }));

  return out;
}

/* ======================================================================
   ШАБЛОН
   ====================================================================== */

export default {
  id: 'v4-kiosk',
  name: 'Киоск',
  description: 'Бумажные ячейки на фиолетовой сетке: витрина с героем на поворотном столике, барабан из восьми игр и касса с чеком.',
  thumb: '../_shots/v4.jpg',
  create() {
    const project = newProject('ASTRO VR', {
      theme: {
        palette: 'lavender',
        colors: { ...COLORS },
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'flat',
        radius: 0,
        container: 1280,
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR на праздники и мероприятия в Москве',
        description: SEO_DESCRIPTION,
        lang: 'ru',
      },
    });
    project.pages[0].title = 'Главная';
    project.pages[0].seo = { title: 'ASTRO VR — выездной VR на праздники и мероприятия в Москве', description: SEO_DESCRIPTION };
    project.pages[0].blocks = buildBlocks();
    return project;
  },
};
