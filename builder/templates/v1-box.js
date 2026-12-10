// Шаблон v1-box «Коробка героя»: тот же вариант, что ../v1-box/, собранный из блоков конструктора.
// Разделы и порядок — как у варианта. Три особые сцены на прокрутке (распаковка коробки, герои,
// картриджи «Каникул») перенесены блоками «Сцена с кодом» (misc.scene) с настоящим кодом варианта.
// Тексты, цены и картинки — из ../../shared/data.js (он же и источник сцен). Цвета — только переменные темы.
// Правки руками: тексты в блоках — в панели «Контент»; тексты сцен — в HTML своей сцены (ищите «Текст» в комментариях).

import {
  BRAND, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, ARTICLES, FAQ, PARTNERS, CLIENTS, dateRu,
} from '../../shared/data.js';
import { newProject, newBlock } from '../engine/model.js';

const S = (name) => '../shared/img/' + name;     // картинка из встроенной библиотеки
const V = (name) => '../shared/video/' + name;   // ролик из встроенной библиотеки

/* ───────────────────────── Переменные сцен ─────────────────────────
   Все цвета сцен выводятся из темы: --c-accent (жёлтый картон), --c-on-accent (фиолетовая печать),
   --c-bg (ночь), --c-surface (тёмный лоток), --c-ink (кремовая бумага), --c-accent-2 (лайм). */
const VARS = `
  --card: var(--c-accent);
  --card-hi: color-mix(in srgb, var(--c-accent) 82%, var(--c-ink));
  --card-lo: color-mix(in srgb, var(--c-accent) 90%, var(--c-bg));
  --card-deep: color-mix(in srgb, var(--c-accent) 74%, var(--c-bg));
  --ink: var(--c-on-accent);
  --ink-2: color-mix(in srgb, var(--c-on-accent) 84%, var(--c-accent));
  --night: var(--c-bg);
  --tray: var(--v1-tray);
  --tray-2: color-mix(in srgb, var(--v1-tray) 80%, var(--c-ink));
  --lilac: var(--v1-soft);
  --paper: var(--v1-paper);
  --paper-2: color-mix(in srgb, var(--v1-paper) 88%, var(--c-accent));
  --lime: var(--c-accent-2);
  --pad: clamp(20px, 5vw, 72px);
  --r-s: 12px;
  --r-m: 16px;
  --r-l: 32px;
  --shadow: 0 12px 28px color-mix(in srgb, var(--c-bg) 14%, transparent);
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  --font-display: var(--font-head);
  --bars: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 10' preserveAspectRatio='none'%3E%3Crect x='0' width='1' height='10'/%3E%3Crect x='2' width='2' height='10'/%3E%3Crect x='5' width='1' height='10'/%3E%3Crect x='9' width='1' height='10'/%3E%3Crect x='12' width='2' height='10'/%3E%3Crect x='15' width='2' height='10'/%3E%3Crect x='18' width='1' height='10'/%3E%3Crect x='20' width='2' height='10'/%3E%3Crect x='24' width='1' height='10'/%3E%3Crect x='26' width='1' height='10'/%3E%3Crect x='30' width='2' height='10'/%3E%3Crect x='33' width='2' height='10'/%3E%3Crect x='36' width='1' height='10'/%3E%3Crect x='40' width='1' height='10'/%3E%3Crect x='44' width='2' height='10'/%3E%3Crect x='48' width='1' height='10'/%3E%3Crect x='50' width='1' height='10'/%3E%3Crect x='54' width='1' height='10'/%3E%3Crect x='57' width='2' height='10'/%3E%3Crect x='60' width='2' height='10'/%3E%3Crect x='63' width='2' height='10'/%3E%3Crect x='67' width='2' height='10'/%3E%3Crect x='70' width='1' height='10'/%3E%3Crect x='74' width='2' height='10'/%3E%3Crect x='77' width='1' height='10'/%3E%3Crect x='79' width='2' height='10'/%3E%3Crect x='82' width='2' height='10'/%3E%3Crect x='85' width='2' height='10'/%3E%3Crect x='88' width='2' height='10'/%3E%3Crect x='93' width='2' height='10'/%3E%3Crect x='97' width='2' height='10'/%3E%3Crect x='102' width='2' height='10'/%3E%3Crect x='106' width='1' height='10'/%3E%3Crect x='108' width='1' height='10'/%3E%3Crect x='110' width='1' height='10'/%3E%3Crect x='114' width='1' height='10'/%3E%3C/svg%3E");
`;

// Общая типографика сцен (как в варианте): заголовки Unbounded, капслок, кнопки и «евро-прорезь».
const BASE = `
  h1, h2 { font-family: var(--font-display); font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; line-height: 1; }
  h1 { font-size: clamp(34px, 5vw, 80px); }
  h1 span { white-space: nowrap; }
  h2 { font-size: clamp(28px, 3.6vw, 56px); }
  h3 { font-family: var(--font-display); font-weight: 600; font-size: clamp(18px, 1.6vw, 22px); line-height: 1.2; letter-spacing: -0.01em; }
  .lead { font-size: clamp(17px, 1.35vw, 20px); line-height: 1.45; max-width: 34em; color: var(--ink-2); }
  .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 24px; border-radius: 14px; border: 0; font-weight: 600; font-size: 16px; line-height: 1.2; text-decoration: none; transition: background-color 0.2s var(--ease), transform 0.2s var(--ease); }
  .btn:active { transform: scale(0.98); }
  .btn-ink { background: var(--ink); color: var(--card); }
  .btn-ink:hover { background: color-mix(in srgb, var(--ink) 85%, var(--card)); }
  .btn-sun { background: var(--card); color: var(--ink); }
  .btn-sun:hover { background: var(--card-hi); }
  .textlink { font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
  .textlink:hover { text-decoration-thickness: 3px; }
  .eurohole { display: block; width: 3.2em; height: 0.9em; border-radius: 1em; background: var(--card-deep); }
`;

/* ───────────────────────── Сцена 1: распаковка коробки ─────────────────────────
   Коробка поворачивается, открывается, герой выходит и идёт к подставке. Шаги и герой — ниже. */
const UNBOX_HTML = `
<div class="v1s-unbox">
<div class="unbox" aria-label="Выездной VR-праздник">
  <div class="unbox-stage">
    <div class="shelf" aria-hidden="true"></div>

    <!-- Текст: четыре шага сцены. Меняйте тексты здесь, в HTML. -->
    <div class="unbox-copy">
      <div class="step is-on" data-step="0">
        <h1><span>VR-праздник</span> в&nbsp;коробке</h1>
        <p class="lead">Привозим шлемы, свои игры и&nbsp;оператора туда, где удобно вам. Москва, от&nbsp;4&nbsp;м², монтаж за&nbsp;15&nbsp;минут</p>
        <div class="cta">
          <a class="btn btn-ink" href="#calc">Рассчитать праздник</a>
          <a class="textlink" href="#trailer">Смотреть трейлер</a>
        </div>
      </div>
      <div class="step" data-step="1">
        <h2>Помещается в&nbsp;любой комнате</h2>
        <p class="lead">Для игры хватит 4&nbsp;м². Играем дома, в&nbsp;офисе, в&nbsp;школе, в&nbsp;ресторане, летом на&nbsp;улице</p>
      </div>
      <div class="step" data-step="2">
        <h2>Всё уже в&nbsp;наборе</h2>
        <p class="lead">Доставка, монтаж, оператор, фото каждого гостя и&nbsp;видео на&nbsp;следующий день входят в&nbsp;стоимость</p>
      </div>
      <div class="step" data-step="3">
        <h2>Герои выходят играть</h2>
        <p class="lead">В&nbsp;«Галактических каникулах» каждый игрок выбирает своего героя и&nbsp;играет за&nbsp;него</p>
      </div>
    </div>

    <div class="boxwrap boxwrap-inner" aria-hidden="true">
      <div class="box">
        <div class="face in f-front"><i><svg class="frame" viewBox="0 0 320 500" preserveAspectRatio="none"><path fill-rule="evenodd" d="M0 0H320V500H0Z M26 96a18 18 0 0 1 18-18H276a18 18 0 0 1 18 18V392a18 18 0 0 1-18 18H44a18 18 0 0 1-18-18Z"/></svg></i></div>
        <div class="face in f-back"><i><svg viewBox="0 0 200 300" preserveAspectRatio="none"><ellipse cx="100" cy="150" rx="118" ry="52" transform="rotate(-18 100 150)" fill="none" style="stroke: var(--lime)" stroke-width="5"/><ellipse cx="100" cy="150" rx="104" ry="70" transform="rotate(24 100 150)" fill="none" style="stroke: var(--paper)" stroke-width="4"/><ellipse cx="100" cy="150" rx="86" ry="30" transform="rotate(-48 100 150)" fill="none" style="stroke: var(--card)" stroke-width="4"/></svg></i></div>
        <div class="face in f-right"><i></i></div>
        <div class="face in f-left"><i></i></div>
        <div class="face in f-top"><i></i></div>
        <div class="face f-floor"></div>
        <div class="face f-riser"></div>
      </div>
    </div>

    <canvas class="unbox-canvas" id="boxCanvas" aria-hidden="true"></canvas>

    <div class="boxwrap boxwrap-outer">
      <div class="box" id="box">
        <div class="face f-front">
          <svg class="frame" viewBox="0 0 320 500" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" d="M0 0H320V500H0Z M26 96a18 18 0 0 1 18-18H276a18 18 0 0 1 18 18V392a18 18 0 0 1-18 18H44a18 18 0 0 1-18-18Z"/></svg>
          <div class="plastic" aria-hidden="true"></div>
          <div class="print print-top"><b>ASTRO VR</b><span>Выездной VR</span></div>
          <div class="print print-bottom"><b id="boxHeroName">Кошка</b><span>Герой «Галактических каникул»</span></div>
          <div class="sticker sticker-age" aria-hidden="true">6+</div>
        </div>
        <div class="face f-back">
          <h3>В наборе</h3>
          <ul id="boxIncluded"></ul>
          <div class="barcode" aria-hidden="true"></div>
          <p class="tiny">+7 926 027 00 26 · astro-vr.ru</p>
        </div>
        <div class="face f-right">
          <dl id="boxFacts"></dl>
        </div>
        <div class="face f-left" aria-hidden="true"><span class="spine">ASTRO VR</span><span class="spine-age">6+</span></div>
        <div class="face f-top" aria-hidden="true"><i class="eurohole"></i><span>ASTRO VR</span></div>
        <div class="face f-bottom" aria-hidden="true"></div>
      </div>
    </div>

    <!-- Выбор героя: кружки строятся из HEROES в коде ниже. -->
    <div class="picker" role="group" aria-label="Кто в коробке">
      <span>Кто в&nbsp;коробке</span>
      <div class="picker-dots" id="picker"></div>
    </div>
    <ol class="unbox-ticks" aria-hidden="true"><li class="is-on">Коробка</li><li>Бок</li><li>Задник</li><li>Открываем</li></ol>
  </div>
</div>
</div>`;

const UNBOX_CSS = `
.v1s-unbox {
  ${VARS}
  background: var(--card);
  color: var(--ink);
  font-family: var(--font-body);
  overflow-x: clip;
  ${BASE}
  .unbox { height: 520vh; position: relative; }
  .unbox-stage { position: sticky; top: 0; height: 100vh; overflow: hidden; --H: min(60vh, 560px); --W: calc(var(--H) * 0.64); --D: calc(var(--H) * 0.4); --shelf: 84%; --boxx: 72%; }
  .shelf { position: absolute; inset: var(--shelf) 0 0 0; background: color-mix(in srgb, var(--card) 94%, var(--c-bg)); border-top: 2px solid var(--card-deep); }
  .shelf::after { content: ""; position: absolute; left: var(--boxx); top: 4px; width: calc(var(--W) * 1.5); height: 56px; transform: translateX(-50%) translateX(var(--tx, 0px)); background: radial-gradient(ellipse at 50% 50%, color-mix(in srgb, var(--c-bg) 30%, transparent), color-mix(in srgb, var(--c-bg) 0%, transparent) 68%); }
  .unbox-copy { position: absolute; left: var(--pad); top: 0; bottom: calc(100% - var(--shelf)); width: min(50%, 760px); display: grid; align-items: center; padding-top: 96px; z-index: 6; }
  .step { grid-area: 1 / 1; opacity: 0; transform: translateY(20px); pointer-events: none; transition: opacity 0.5s var(--ease), transform 0.5s var(--ease); }
  .step.is-on { opacity: 1; transform: none; pointer-events: auto; }
  .step h1, .step h2 { margin-bottom: 24px; }
  .step h2 { font-size: clamp(30px, 4.4vw, 68px); max-width: 10em; }
  .step .lead { max-width: 30em; }
  .cta { display: flex; align-items: center; flex-wrap: wrap; gap: 16px 28px; margin-top: 32px; }
  .boxwrap { position: absolute; inset: 0; perspective: var(--persp, 1900px); perspective-origin: 50% 50%; pointer-events: none; }
  .boxwrap-inner { z-index: 1; }
  .unbox-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; }
  .boxwrap-outer { z-index: 3; }
  .unbox-stage.is-out .unbox-canvas { z-index: 4; }
  .box { position: absolute; left: var(--boxx); top: calc(var(--shelf) - var(--H) / 2 - 1.5vh); width: var(--W); height: var(--H); font-size: calc(var(--H) * 0.05); transform-style: preserve-3d; transform: translate(-50%, -50%) translate3d(var(--tx, 0px), var(--ty, 0px), 0) rotateX(-8deg) rotateY(calc(var(--yaw, -22) * 1deg)) scale3d(var(--bs, 1), var(--bs, 1), var(--bs, 1)); will-change: transform; }
  .face { position: absolute; inset: 0; backface-visibility: hidden; }
  .f-front { transform-origin: 0 50%; transform: translateZ(calc(var(--D) / 2)) rotateY(calc(var(--door, 0) * -1deg)); }
  .f-back { transform: rotateY(180deg) translateZ(calc(var(--D) / 2)); }
  .f-right, .f-left { inset: 0 auto 0 calc((var(--W) - var(--D)) / 2); width: var(--D); }
  .f-right { transform: rotateY(90deg) translateZ(calc(var(--W) / 2)); }
  .f-left { transform: rotateY(-90deg) translateZ(calc(var(--W) / 2)); }
  .f-top { inset: 0 0 auto 0; height: var(--D); transform-origin: 50% 0; transform: translateZ(calc(var(--D) / -2)) rotateX(calc(90deg + var(--lid, 0) * 1deg)); }
  .f-bottom { inset: auto 0 0 0; height: var(--D); transform-origin: 50% 100%; transform: translateZ(calc(var(--D) / -2)) rotateX(-90deg); background: var(--card-deep); }
  .face.in { backface-visibility: visible; transform-style: preserve-3d; }
  .face.in > i { position: absolute; inset: 0; display: block; transform: rotateY(180deg); backface-visibility: hidden; background: color-mix(in srgb, var(--night) 80%, var(--c-bg)); }
  .boxwrap-outer .face { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c-bg) 20%, transparent); }
  .boxwrap-outer .f-front { box-shadow: none; }
  .f-back.in > i { background: var(--ink); }
  .f-back.in svg { width: 100%; height: 100%; }
  .unbox-stage.no-3d .f-back.in > i { background: var(--ink) var(--fallback) 50% 70% / auto 80% no-repeat; }
  .f-front.in > i { background: none; }
  .f-top.in > i { background: var(--card-deep); }
  .f-floor { inset: 82% 0 auto 0; height: var(--D); transform-origin: 50% 0; transform: translateZ(calc(var(--D) / -2)) rotateX(90deg); background: var(--night); }
  .f-riser { inset: 82% 0 0 0; transform: translateZ(calc(var(--D) / 2 - 2px)); background: var(--card-deep); }
  .f-front .frame { position: absolute; inset: 0; width: 100%; height: 100%; fill: var(--card); }
  .f-front.in .frame { fill: var(--card-deep); }
  .plastic { position: absolute; left: 8.125%; top: 15.6%; width: 83.75%; height: 66.4%; border-radius: calc(var(--W) * 0.056); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--c-ink) 60%, transparent); background: linear-gradient(112deg, color-mix(in srgb, var(--c-ink) 0%, transparent) 28%, color-mix(in srgb, var(--c-ink) 30%, transparent) 36%, color-mix(in srgb, var(--c-ink) 6%, transparent) 44%, color-mix(in srgb, var(--c-ink) 0%, transparent) 60%, color-mix(in srgb, var(--c-ink) 16%, transparent) 74%, color-mix(in srgb, var(--c-ink) 0%, transparent) 80%); }
  .print { position: absolute; left: 8%; right: 8%; display: flex; flex-direction: column; }
  .print b { font-family: var(--font-display); font-weight: 800; font-size: 1.5em; line-height: 1; letter-spacing: 0.01em; white-space: nowrap; }
  .print span { font-size: 0.72em; font-weight: 500; line-height: 1.2; margin-top: 0.3em; }
  .print-top { top: 3.6%; }
  .print-bottom { bottom: 3.4%; right: 30%; }
  .print-bottom b { font-size: 1.2em; font-weight: 700; }
  .sticker { display: grid; place-items: center; border-radius: 50%; background: var(--lime); color: var(--night); font-family: var(--font-display); font-weight: 800; }
  .sticker-age { position: absolute; right: 6%; bottom: 3%; width: 3.2em; height: 3.2em; transform: rotate(-10deg); font-size: 1em; }
  .boxwrap-outer .f-back { background: var(--card); padding: 9% 9% 6%; display: flex; flex-direction: column; }
  .f-back h3 { font-size: 1.5em; font-weight: 800; text-transform: uppercase; margin-bottom: 0.9em; }
  .f-back ul { display: grid; gap: 0.75em; font-size: 0.76em; line-height: 1.25; font-weight: 500; }
  .f-back li { position: relative; padding-left: 1.6em; }
  .f-back li::before { content: ""; position: absolute; left: 0; top: 0.1em; width: 1.05em; height: 1.05em; background: var(--ink); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 8.5l3.2 3.2L13 4.6'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 8.5l3.2 3.2L13 4.6'/%3E%3C/svg%3E") center / contain no-repeat; }
  .f-back .barcode { margin-top: auto; }
  .tiny { font-size: 0.6em; font-weight: 500; margin-top: 0.6em; font-variant-numeric: tabular-nums; }
  .barcode { height: 2.4em; width: 62%; background: var(--ink); -webkit-mask: var(--bars) center / 100% 100% no-repeat; mask: var(--bars) center / 100% 100% no-repeat; }
  .boxwrap-outer .f-right { background: var(--card-lo); padding: 14% 12%; }
  .f-right dl { height: 100%; display: flex; flex-direction: column; justify-content: space-between; }
  .f-right dt { font-family: var(--font-display); font-weight: 800; font-size: 0.92em; white-space: nowrap; line-height: 1; font-variant-numeric: tabular-nums; }
  .f-right dd { font-size: 0.58em; line-height: 1.25; font-weight: 500; margin-top: 0.4em; }
  .boxwrap-outer .f-left { background: var(--card-lo); display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 14% 0; }
  .spine { writing-mode: vertical-rl; transform: rotate(180deg); font-family: var(--font-display); font-weight: 800; font-size: 2em; letter-spacing: 0.04em; }
  .spine-age { font-family: var(--font-display); font-weight: 800; font-size: 1.6em; }
  .boxwrap-outer .f-top { background: var(--card-hi); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.6em; font-family: var(--font-display); font-weight: 700; font-size: 0.7em; }
  .picker { position: absolute; left: var(--boxx); top: calc(var(--shelf) + 68px); transform: translateX(-50%); z-index: 6; display: flex; align-items: center; gap: 16px; font-size: 14px; font-weight: 500; transition: opacity 0.4s var(--ease); white-space: nowrap; }
  .unbox-stage.is-open .picker { opacity: 0; pointer-events: none; }
  .picker-dots { display: flex; gap: 8px; }
  .picker-dots button { width: 36px; height: 36px; border-radius: 50%; border: 2px solid var(--ink); background: var(--c); padding: 0; position: relative; transition: transform 0.2s var(--ease); }
  .picker-dots button[aria-pressed="true"]::after { content: ""; position: absolute; inset: 9px; border-radius: 50%; background: var(--ink); }
  .picker-dots button:hover { transform: translateY(-2px); }
  .unbox-ticks { position: absolute; left: var(--pad); top: calc(var(--shelf) + 28px); z-index: 6; display: flex; gap: 8px; font-size: 13px; font-weight: 500; }
  .unbox-ticks li { padding: 4px 12px; border-radius: 20px; color: var(--ink-2); transition: background-color 0.3s var(--ease), color 0.3s var(--ease); }
  .unbox-ticks li.is-on { background: var(--ink); color: var(--card); }
  @media (max-width: 900px) {
    .unbox-stage { --H: min(36vh, 310px); --shelf: 82%; --boxx: 50%; }
    .unbox-copy { width: auto; right: var(--pad); bottom: auto; padding-top: 84px; display: grid; align-items: start; }
    .step h1, .step h2 { margin-bottom: 14px; }
    .step h2 { font-size: clamp(26px, 7.6vw, 40px); }
    .lead { font-size: 16px; }
    .cta { margin-top: 18px; gap: 12px 20px; }
    .unbox-ticks { display: none; }
    .picker { top: calc(var(--shelf) + 52px); }
    .picker span { display: none; }
    .picker-dots button { width: 44px; height: 44px; }
    .picker-dots button[aria-pressed="true"]::after { inset: 12px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .unbox { height: auto; }
    .unbox-stage { position: relative; height: auto; min-height: 100vh; }
    .unbox-copy { position: relative; display: block; padding-bottom: 46vh; width: auto; max-width: 640px; }
    .step { opacity: 1; transform: none; pointer-events: auto; margin-bottom: 40px; }
  }
}
`;

// Код сцены: распаковка на прокрутке. Все элементы ищутся от root. Герои и их цвета — из HEROES (data.js).
const UNBOX_JS = `
import { HEROES, INCLUDED, FACTS, img } from '../shared/data.js';
import { onScroll, refresh, absTop, clamp, lerp, map, easeInOut, reduced } from '../shared/scroll.js';

const $ = (s, r = root) => r.querySelector(s);
const $$ = (s, r = root) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DEG = Math.PI / 180;
const narrow = matchMedia('(max-width: 900px)');
const FOV = 26, DIST = 4.6;
const unitPx = (stageH) => stageH / (2 * DIST * Math.tan((FOV / 2) * DEG));
// прогресс прокрутки сцены 0..1: 0 — верх блока у верха окна, 1 — низ блока у низа окна
const progress = (el, y, vh) => clamp((y - absTop(el)) / Math.max(1, el.offsetHeight - vh));

const sec = $('.unbox');
const stage = $('.unbox-stage', sec);

// Содержимое задней стенки коробки: состав и факты из data.js (INCLUDED, FACTS)
$('#boxIncluded').innerHTML = INCLUDED.map((t) => '<li>' + esc(t) + '</li>').join('');
$('#boxFacts').innerHTML = FACTS.map((f) => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('');

async function unbox() {
  const box = $('#box', stage), shelf = $('.shelf', stage);
  const steps = $$('.step', stage), ticks = $$('.unbox-ticks li', stage), picker = $('#picker'), nameEl = $('#boxHeroName');
  const TILT = 8 * DEG, REST = 0.25;
  let g = null, hs = null, hero = null, heroId = HEROES[0].id, sway = 0, swayTo = 0, lastP = 0;

  picker.innerHTML = HEROES.map((h, i) => '<button type="button" style="--c:' + h.color + '" aria-pressed="' + (i === 0) + '" aria-label="' + esc(h.name) + '" data-id="' + h.id + '"></button>').join('');

  function measure() {
    const W = stage.clientWidth, Hs = stage.clientHeight, U = unitPx(Hs);
    g = { W, Hs, U, H: box.offsetHeight, cx: box.offsetLeft, cy: box.offsetTop, shelfY: shelf.offsetTop, small: narrow.matches };
    stage.style.setProperty('--persp', (DIST * U).toFixed(1) + 'px');
  }
  // точка, где стоят ноги героя внутри коробки (на подставке), в координатах 3D-сцены
  function inBox(bs, tx) {
    const yoff = -(0.32 * g.H * bs) / g.U;
    return { x: (g.cx + tx - g.W / 2) / g.U, y: -(g.cy - g.Hs / 2) / g.U + yoff * Math.cos(TILT), z: yoff * Math.sin(TILT), s: (0.6 * g.H * bs) / g.U };
  }
  function onShelf() {
    const fx = g.small ? 0.5 : 0.62, fh = g.small ? 0.4 : 0.56;
    return { x: (fx * g.W - g.W / 2) / g.U, y: -(g.shelfY + 0.036 * g.Hs - g.Hs / 2) / g.U, z: 0, s: (fh * g.Hs) / g.U };
  }

  function render(p) {
    lastP = p;
    let yaw;
    if (p < 0.1) yaw = -22;
    else if (p < 0.28) yaw = lerp(-22, -78, easeInOut(map(p, 0.1, 0.28)));
    else if (p < 0.34) yaw = -78;
    else if (p < 0.5) yaw = lerp(-78, -166, easeInOut(map(p, 0.34, 0.5)));
    else if (p < 0.56) yaw = -166;
    else yaw = lerp(-166, -372, easeInOut(map(p, 0.56, 0.7)));
    const door = 122 * easeInOut(map(p, 0.7, 0.79));
    const lid = 112 * easeInOut(map(p, 0.71, 0.8));
    const walk = map(p, 0.8, 0.96), wt = easeInOut(walk);
    const away = easeInOut(map(p, 0.86, 0.98));
    yaw += sway * (1 - map(p, 0.6, 0.7));
    const bs = 1 - 0.18 * away, tx = away * g.W * (g.small ? 0.2 : 0.12);

    stage.style.setProperty('--yaw', yaw.toFixed(2));
    stage.style.setProperty('--door', door.toFixed(2));
    stage.style.setProperty('--lid', lid.toFixed(2));
    stage.style.setProperty('--bs', bs.toFixed(4));
    stage.style.setProperty('--tx', tx.toFixed(1) + 'px');
    stage.classList.toggle('is-open', p > 0.66);
    stage.classList.toggle('is-out', p > 0.795);

    const step = p < 0.12 ? 0 : p < 0.32 ? 1 : p < 0.55 ? 2 : 3;
    steps.forEach((el, i) => el.classList.toggle('is-on', reduced || i === step));
    ticks.forEach((el, i) => el.classList.toggle('is-on', i === step));

    if (hero) {
      const a = inBox(1, 0), b = onShelf();
      hero.x = lerp(a.x, b.x, wt); hero.y = lerp(a.y, b.y, wt) + Math.sin(Math.PI * wt) * 0.02; hero.z = lerp(a.z, b.z, wt);
      hero.scale = lerp(a.s, b.s, wt);
      hero.tilt = TILT * (1 - wt);
      hero.yaw = (yaw % 360) * DEG * (1 - wt) + Math.sin(Math.PI * wt) * -52 * DEG;
      hero.walk = REST + walk * 3;
      hs.touch();
    }
  }

  measure();
  render(0);
  const frame = (y, vh) => {
    if (Math.abs(swayTo - sway) > 0.02) { sway = lerp(sway, swayTo, 0.12); refresh(); }
    render(reduced ? 0 : progress(sec, y, vh));
  };
  onScroll(frame);
  addEventListener('resize', () => { measure(); render(lastP); });
  if (!reduced && matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', (e) => { swayTo = (e.clientX / innerWidth - 0.5) * -10; refresh(); });
  }

  // живой герой: сцена грузит модель из ../shared/hero3d.js; без WebGL остаётся картинка
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    hs = new HeroStage($('#boxCanvas'), { fov: FOV, distance: DIST, camY: 0, lookY: 0, shadowOpacity: 0.5 });
    const put = async (id) => {
      const h = await hs.add(id, { visible: false });
      if (hero) hs.remove(hero);
      hero = h; hero.visible = true; heroId = id;
      const d = HEROES.find((x) => x.id === id);
      hs.setRim(d.color, 1.6);
      nameEl.textContent = d.name;
      $$('button', picker).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      measure(); render(lastP);
    };
    await put(heroId);
    picker.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.id !== heroId) put(b.dataset.id); });
  } catch (err) {
    stage.style.setProperty('--fallback', 'url("' + img(HEROES[0].art.front) + '")');
    stage.classList.add('no-3d');
    console.warn('3D-герой не загрузился', err);
  }
}

unbox();
`;

/* ───────────────────────── Сцена 2: коллекция героев ─────────────────────────
   Четыре героя поднимаются из блистеров и поворачиваются при прокрутке. */
const CREW_HTML = `
<div class="v1s-crew">
<div class="crew">
  <div class="crew-stage">
    <div class="crew-head">
      <!-- Заголовок и текст раздела: меняйте здесь -->
      <h2 id="crewTitle">Соберите всю команду</h2>
      <p class="lead">Четыре героя наших игр. Дети запоминают их с&nbsp;первого раунда и&nbsp;зовут по&nbsp;именам</p>
    </div>
    <div class="crew-row" id="crewRow"></div>
    <canvas class="crew-canvas" id="crewCanvas" aria-hidden="true"></canvas>
    <div class="crew-plastics" id="crewPlastics" aria-hidden="true"></div>
  </div>
</div>
</div>`;

const CREW_CSS = `
.v1s-crew {
  ${VARS}
  background: var(--card);
  color: var(--ink);
  font-family: var(--font-body);
  overflow-x: clip;
  ${BASE}
  .crew { height: 240vh; position: relative; }
  .crew-stage { position: sticky; top: 0; height: 100vh; overflow: hidden; }
  .crew-head { position: absolute; left: var(--pad); right: var(--pad); top: 96px; display: flex; align-items: flex-end; justify-content: space-between; gap: 32px; z-index: 4; }
  .crew-head .lead { max-width: 26em; }
  .crew-row, .crew-plastics { position: absolute; left: var(--pad); right: var(--pad); bottom: 5vh; height: min(60vh, 560px); display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(12px, 2vw, 28px); }
  .crew-row { z-index: 1; }
  .crew-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; }
  .crew-plastics { z-index: 3; pointer-events: none; }
  .blister { position: relative; border-radius: 20px; background: var(--tray); transform: translateY(var(--y, 0px)); display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }
  .blister .eurohole { position: absolute; top: 14px; left: 50%; margin-left: -24px; width: 48px; height: 14px; background: var(--card); }
  .blister-label { background: var(--paper); padding: 14px 18px 16px; }
  .blister svg { position: absolute; inset: 6% 0 18% 0; width: 100%; height: 76%; }
  .blister-label b { display: block; font-family: var(--font-display); font-weight: 700; font-size: clamp(15px, 1.5vw, 22px); line-height: 1.1; color: var(--night); }
  .blister-label b::before { content: ""; display: inline-block; width: 0.6em; height: 0.6em; border-radius: 50%; background: var(--c); margin-right: 0.45em; }
  .blister-label span { font-size: 13px; color: var(--ink-2); }
  .bubble { position: relative; transform: translateY(var(--y, 0px)); }
  .bubble i { position: absolute; inset: 44px 10% 82px 10%; border-radius: 24px; box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--c-ink) 65%, transparent); background: linear-gradient(112deg, color-mix(in srgb, var(--c-ink) 0%, transparent) 24%, color-mix(in srgb, var(--c-ink) 28%, transparent) 33%, color-mix(in srgb, var(--c-ink) 5%, transparent) 42%, color-mix(in srgb, var(--c-ink) 0%, transparent) 62%, color-mix(in srgb, var(--c-ink) 14%, transparent) 76%, color-mix(in srgb, var(--c-ink) 0%, transparent) 82%); }
  @media (max-width: 900px) {
    .crew-head { flex-direction: column; align-items: flex-start; gap: 12px; top: 80px; }
    .crew-row, .crew-plastics { grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); height: min(62vh, 560px); bottom: 3vh; }
    .blister-label { padding: 8px 12px 10px; }
    .blister-label span { display: none; }
    .blister-label b { font-size: 12px; }
    .blister-label b::before { display: none; }
    .bubble i { inset: 32px 12% 48px 12%; border-radius: 16px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .crew { height: auto; }
    .crew-stage { position: relative; }
  }
}
`;

// Код сцены: герои поднимаются из блистеров и поворачиваются при прокрутке.
const CREW_JS = `
import { HEROES } from '../shared/data.js';
import { onScroll, refresh, absTop, clamp, map, easeOut, easeInOut, reduced } from '../shared/scroll.js';

const $ = (s, r = root) => r.querySelector(s);
const $$ = (s, r = root) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DEG = Math.PI / 180;
const FOV = 26, DIST = 4.6;
const unitPx = (stageH) => stageH / (2 * DIST * Math.tan((FOV / 2) * DEG));
const progress = (el, y, vh) => clamp((y - absTop(el)) / Math.max(1, el.offsetHeight - vh));

const sec = $('.crew');
const stage = $('.crew-stage', sec);
const plastics = $('#crewPlastics');

// Блистеры с именами героев: имена и цвета — из HEROES (data.js)
$('#crewRow').innerHTML = HEROES.map((h) => '<article class="blister" style="--c:' + h.color + '"><svg viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="160" rx="112" ry="46" transform="rotate(-20 100 160)" fill="none" stroke="' + h.color + '" stroke-width="5"/></svg><i class="eurohole" aria-hidden="true"></i><div class="blister-label"><b>' + esc(h.name) + '</b><span>Герой «Галактических каникул»</span></div></article>').join('');
plastics.innerHTML = HEROES.map(() => '<div class="bubble"><i></i></div>').join('');

const cards = $$('.blister', stage), bubbles = $$('.bubble', plastics);
const BASE_ANGLE = [0.3, 0.12, -0.12, -0.3];
let hs = null, hands = [], rects = [], g = null, started = false;

function measure() {
  const W = stage.clientWidth, Hs = stage.clientHeight;
  g = { W, Hs, U: unitPx(Hs) };
  rects = bubbles.map((b) => {
    const i = b.firstElementChild;
    return { x: plastics.offsetLeft + b.offsetLeft + i.offsetLeft, y: plastics.offsetTop + b.offsetTop + i.offsetTop, w: i.offsetWidth, h: i.offsetHeight };
  });
}

function render(y, vh) {
  if (!g) return;
  const top = absTop(sec);
  const q = reduced ? 0 : progress(sec, y, vh);
  const enter = reduced ? 1 : map(y, top - vh, top - vh * 0.2);
  cards.forEach((card, i) => {
    const t = map(q, 0.06 + i * 0.2, 0.4 + i * 0.2);
    const inT = easeOut(map(enter, i * 0.14, 0.58 + i * 0.14));
    const dy = (1 - inT) * 120 - Math.sin(Math.PI * t) * 20;
    card.style.setProperty('--y', dy.toFixed(1) + 'px');
    bubbles[i].style.setProperty('--y', dy.toFixed(1) + 'px');
    const h = hands[i], r = rects[i];
    if (!h || !r) return;
    const hh = Math.min(r.h * 0.84, r.w * 1.3);
    h.x = (r.x + r.w / 2 - g.W / 2) / g.U;
    h.y = -(r.y + r.h * 0.95 + dy - g.Hs / 2) / g.U;
    h.scale = hh / g.U;
    h.yaw = BASE_ANGLE[i] + easeInOut(t) * Math.PI * 2 + (1 - inT) * -1.2;
    h.walk = t * 2;
    h.visible = true;
  });
  if (hs) hs.touch();
}

measure();
onScroll(render);
addEventListener('resize', () => { measure(); refresh(); });

// 3D-герои грузятся, когда блок подходит к экрану; без WebGL остаются блистеры
const io = new IntersectionObserver(async ([e]) => {
  if (!e.isIntersecting || started) return;
  started = true; io.disconnect();
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    hs = new HeroStage($('#crewCanvas'), { fov: FOV, distance: DIST, camY: 0, lookY: 0, shadowOpacity: 0.55, rim: 0xffffff });
    hands = await Promise.all(HEROES.map((h) => hs.add(h.id, { visible: false })));
    measure(); refresh();
  } catch (err) { console.warn('Герои коллекции не загрузились', err); }
}, { rootMargin: '120% 0px' });
io.observe(sec);
`;

/* ───────────────────────── Сцена 3: картриджи «Каникул» ─────────────────────────
   Восемь игр на стойке: при прокрутке выбранная игра меняет экран и описание. */
const CARTS_HTML = `
<div class="v1s-carts">
<div class="carts" id="carts">
  <div class="carts-stage">
    <div class="cart-detail" id="cartPanel" role="tabpanel" aria-label="Игра">
      <div class="cart-screen">
        <img id="cartPoster" alt="Кадр из игры «Лунные питомцы»" width="1600" height="900" loading="lazy">
        <video id="cartVideo" muted playsinline loop preload="none" width="960" height="540"></video>
      </div>
      <div class="cart-info" aria-live="polite">
        <p class="cart-no"><span id="cartNo">01</span> из&nbsp;08 · <span id="cartPlace"></span></p>
        <h3 id="cartName"></h3>
        <p id="cartRule"></p>
        <dl class="cart-tags"><div><dt>Навык</dt><dd id="cartSkill"></dd></div><div><dt>Сюрприз</dt><dd id="cartTwist"></dd></div></dl>
      </div>
    </div>
    <div class="rack" id="rack" role="tablist" aria-label="Восемь игр"></div>
  </div>
</div>
</div>`;

const CARTS_CSS = `
.v1s-carts {
  ${VARS}
  background: var(--card);
  color: var(--ink);
  font-family: var(--font-body);
  overflow-x: clip;
  .carts { height: calc(100vh + 8 * 46vh); position: relative; }
  .carts-stage { position: sticky; top: 0; height: 100vh; padding: 84px var(--pad) 20px; display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 20px; color: var(--paper); isolation: isolate; }
  .carts-stage::before { content: ""; position: absolute; inset: 76px calc(var(--pad) - 24px) 12px; background: var(--tray); border-radius: var(--r-l); z-index: -1; }
  .cart-detail { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 24px; align-items: center; min-height: 0; padding: 24px 16px 0; }
  .cart-screen { position: relative; aspect-ratio: 16 / 9; max-height: 100%; border-radius: 16px; overflow: hidden; background: var(--night); justify-self: center; width: 100%; max-width: calc((100vh - 84px - 20px - 260px) * 16 / 9); }
  .cart-screen img, .cart-screen video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.4s var(--ease); }
  .cart-screen img.is-on { opacity: 1; }
  .cart-screen video.is-playing { opacity: 1; }
  .cart-info { background: var(--tray); padding: 16px; border-radius: 16px; }
  .cart-no { font-size: 15px; font-weight: 500; color: var(--lilac); font-variant-numeric: tabular-nums; margin-bottom: 12px; }
  .cart-no span:first-child { font-family: var(--font-display); font-weight: 700; color: var(--lime); }
  .cart-info h3 { font-size: clamp(24px, 2.8vw, 40px); font-weight: 800; text-transform: uppercase; line-height: 1.02; margin-bottom: 16px; }
  .cart-info > p:not(.cart-no) { font-size: clamp(16px, 1.3vw, 19px); max-width: 30em; }
  .cart-tags { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 24px; margin-top: 24px; padding-top: 20px; border-top: 1px solid color-mix(in srgb, var(--c-ink) 28%, transparent); }
  .cart-tags dt { font-size: 13px; color: var(--lilac); margin-bottom: 2px; }
  .cart-tags dd { font-weight: 600; font-size: 16px; line-height: 1.3; }
  .rack { position: relative; display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: clamp(8px, 1.2vw, 20px); padding: 28px 24px 0; perspective: 1200px; perspective-origin: 50% 0%; }
  .rack::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 36px; background: var(--tray-2); border-radius: 12px 12px 22px 22px; box-shadow: 0 -2px 0 color-mix(in srgb, var(--c-ink) 20%, transparent); }
  .cart { position: relative; border: 0; padding: 10px 10px 44px; border-radius: 12px 12px 4px 4px; background: var(--paper); color: var(--night); text-align: left; transform-origin: 50% 100%; transform: rotateX(16deg); transition: transform 0.5s var(--ease), background-color 0.3s var(--ease); display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .cart::before { content: ""; position: absolute; left: 18%; right: 18%; top: -6px; height: 8px; border-radius: 6px 6px 0 0; background: inherit; }
  .cart:hover { transform: rotateX(8deg) translateY(-6px); }
  .cart[aria-selected="true"] { background: var(--lime); transform: rotateX(0deg) translateY(-22px); }
  .cart img { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 6px; }
  .cart b { font-family: var(--font-display); font-weight: 700; font-size: 13px; font-variant-numeric: tabular-nums; }
  .cart span { font-size: 13px; font-weight: 600; line-height: 1.15; overflow-wrap: anywhere; }
  @media (max-width: 900px) {
    .carts { height: auto; }
    .carts-stage { position: relative; height: auto; padding: 28px var(--pad) 28px; grid-template-rows: auto auto; }
    .carts-stage::before { inset: 0 8px; }
    .cart-detail { grid-template-columns: 1fr; gap: 8px; padding: 0; }
    .cart-info { padding: 12px 8px; }
    .cart-screen { max-width: none; }
    .rack { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; padding: 28px 4px 0; margin: 0 -4px; perspective: none; scrollbar-width: none; }
    .rack::-webkit-scrollbar { display: none; }
    .rack::after { display: none; }
    .cart { flex: 0 0 116px; scroll-snap-align: start; transform: none; padding-bottom: 12px; border-radius: 12px; }
    .cart:hover { transform: none; }
    .cart[aria-selected="true"] { transform: translateY(-10px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .carts { height: auto; }
    .carts-stage { position: relative; height: auto; }
  }
}
`;

// Код сцены: выбранная игра следует за прокруткой (на телефоне и при «меньше движения» — по нажатию).
const CARTS_JS = `
import { KANIKULY, img, video } from '../shared/data.js';
import { onScroll, absTop, clamp, reduced } from '../shared/scroll.js';


const $ = (s, r = root) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const narrow = matchMedia('(max-width: 900px)');
const progress = (el, y, vh) => clamp((y - absTop(el)) / Math.max(1, el.offsetHeight - vh));

const sec = $('.carts');
const rack = $('#rack'), games = KANIKULY.games;
const first = $('#cartPoster'), vid = $('#cartVideo');
first.src = img(games[0].img); // первый кадр: адрес берём из data.js, работает на любой глубине папки
// кадры ложатся стопкой по мере показа: уже загруженный не перезагружается
const posters = [first];
const posterOf = (i) => {
  if (!posters[i]) {
    const im = new Image(1600, 900);
    im.alt = 'Кадр из игры «' + games[i].name + '»'; im.loading = 'lazy'; im.src = img(games[i].img);
    vid.before(im); posters[i] = im;
  }
  return posters[i];
};
let cur = -1, inView = false, timer = 0;

// Карточки игр на стойке: номер, название, из KANIKULY.games (data.js)
rack.innerHTML = games.map((gm, i) => '<button class="cart" type="button" role="tab" id="cart-' + i + '" aria-controls="cartPanel" aria-selected="false" tabindex="-1"><img src="' + img(gm.thumb) + '" alt="" width="640" height="360" loading="lazy"><b>' + esc(gm.no) + '</b><span>' + esc(gm.name) + '</span></button>').join('');
const tabs = Array.from(rack.querySelectorAll('.cart'));
const pinned = () => !narrow.matches && !reduced;

function playNow() {
  const gm = games[cur];
  if (!inView || !gm) return;
  const src = video(gm.video);
  if (vid.dataset.src !== src) { vid.dataset.src = src; vid.src = src; }
  vid.play().catch(() => {});
}

function show(i) {
  if (i === cur) return;
  cur = i;
  const gm = games[i];
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
  posterOf(i);
  posters.forEach((im, k) => im.classList.toggle('is-on', k === i));
  $('#cartNo').textContent = gm.no; $('#cartPlace').textContent = gm.place;
  $('#cartName').textContent = gm.name; $('#cartRule').textContent = gm.rule;
  $('#cartSkill').textContent = gm.skill; $('#cartTwist').textContent = gm.twist;
  vid.classList.remove('is-playing'); vid.pause();
  clearTimeout(timer); timer = setTimeout(playNow, 280);
  if (narrow.matches) tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'auto' : 'smooth' });
}

vid.addEventListener('playing', () => vid.classList.add('is-playing'));
const go = (i) => {
  i = clamp(i, 0, games.length - 1);
  if (pinned()) scrollTo({ top: absTop(sec) + ((i + 0.5) / games.length) * (sec.offsetHeight - innerHeight), behavior: 'smooth' });
  else show(i);
};
rack.addEventListener('click', (e) => { const b = e.target.closest('.cart'); if (b) go(tabs.indexOf(b)); });
rack.addEventListener('keydown', (e) => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!d) return;
  e.preventDefault();
  const n = clamp(cur + d, 0, games.length - 1);
  go(n); tabs[n].focus({ preventScroll: true });
});
// видео играет, только пока экран виден на странице
new IntersectionObserver(([e]) => { inView = e.isIntersecting; clearTimeout(timer); if (inView) timer = setTimeout(playNow, 320); else vid.pause(); }, { threshold: 0.25 }).observe($('.cart-screen'));
show(0);
onScroll((y, vh) => { if (pinned()) show(Math.min(games.length - 1, Math.floor(progress(sec, y, vh) * games.length))); });
`;

/* ───────────────────────── Тема, страница, блоки ───────────────────────── */

// Стиль поверх блоков: вид варианта (жёлтый картон, фиолетовая печать, лоток, вкладыш).
// Только переменные темы: при смене палитры всё перекрашивается.
const SKIN_CSS = `
/* ===== Коробка героя: вид поверх блоков =====
   Цвета — только через переменные темы. В палитре «Трейлер»: --c-accent — жёлтый картон,
   --c-on-accent — фиолетовая печать, --c-bg — ночь, --c-surface — тёмный лоток, --c-ink — кремовая бумага.
   Алиасы --v1-* объявлены на корне, чтобы блоки могли менять --c-ink и --c-surface внутри себя, не ломая сцены. */
:root {
  --v1-accent: var(--c-accent);
  --v1-print: var(--c-on-accent);
  --v1-paper: var(--c-ink);
  --v1-night: var(--c-bg);
  --v1-tray: var(--c-surface);
  --v1-soft: var(--c-soft);
  --v1-lime: var(--c-accent-2);
}
body { background: var(--v1-accent); color: var(--v1-print); }
.blk[id] { scroll-margin-top: 80px; }

/* Общие правила секций: текст печатью на картоне, карточки кремовые, скругления 18px, без рамок */
.blk {
  --c-ink: var(--v1-print);
  --c-soft: color-mix(in srgb, var(--v1-print) 78%, transparent);
  --c-line: color-mix(in srgb, var(--v1-print) 24%, transparent);
  --c-surface: var(--v1-paper);
  --card-bg: var(--v1-paper);
  --radius: 18px;
  --radius-btn: 14px;
  --shadow: 0 12px 28px color-mix(in srgb, var(--c-bg) 14%, transparent);
  --border: 0px solid transparent;
  --btn-shadow: none;
  --btn-border: 0px solid transparent;
}
.blk h2 { text-transform: uppercase; letter-spacing: -0.02em; font-weight: 800; line-height: 1; }
.blk h3 { font-weight: 600; }
.blk .btn--primary { background: var(--v1-print); color: var(--v1-accent); }
.blk .btn--primary:hover { background: color-mix(in srgb, var(--v1-print) 85%, var(--v1-accent)); }
.blk .btn--outline { border-color: var(--v1-print); color: var(--v1-print); }
.blk .btn--ghost { color: var(--v1-print); }

/* Шапка: картон поверх страницы, как в варианте (фиксирована, сцена начинается под ней) */
.blk.v1-nav { --blk-bg: var(--v1-accent); --c-ink: var(--v1-print); border-bottom: 0; }
.blk.v1-nav:has(> .blk__inner > .b-nav-bar__bar) { position: fixed; top: 0; left: 0; right: 0; }
.blk.v1-nav .b-nav-bar__bar--sticky { border-bottom: 0; }
.blk.v1-nav .b-nav-bar__brand { font-family: var(--font-head); font-weight: 800; font-size: 20px; letter-spacing: 0.02em; }

/* Сцены во всю ширину: блок не обрезает содержимое (иначе липкая сцена не работает) */
.blk.v1-bleed { overflow: visible; }
.blk.v1-bleed > .blk__inner { padding-left: 0; padding-right: 0; }

/* Линия отрыва: пунктир печатью */
.blk.v1-tear .b-misc-divider__line { border-color: color-mix(in srgb, var(--v1-print) 45%, transparent); }

/* Цифры в линейку (факты об ASTRO Games и о Майнкрафте) */
.blk.v1-spec .b-features-numbers__list { border-top: 2px solid var(--c-ink); border-bottom: 2px solid var(--c-ink); }
.blk.v1-spec .b-features-numbers__item { border-top: 0; padding: 20px 20px 20px 0; }
.blk.v1-spec .b-features-numbers__item + .b-features-numbers__item { padding-left: 20px; box-shadow: -1px 0 0 color-mix(in srgb, var(--c-ink) 28%, transparent); }
.blk.v1-spec .b-features-numbers__value { font-size: clamp(18px, 1.7vw, 24px); overflow-wrap: normal; }
.blk.v1-spec .b-features-numbers__text { font-size: 14px; }

/* Кружки-наклейки «Каникул» (восемь игр, 6+ и т. п.) */
.blk.v1-kan-facts .b-features-numbers__list { display: flex; flex-wrap: wrap; gap: 12px; }
.blk.v1-kan-facts .b-features-numbers__item { width: 120px; height: 120px; border-radius: 50%; background: var(--v1-lime); color: var(--v1-night); display: grid; place-content: center; text-align: center; padding: 0; overflow: hidden; }
.blk.v1-kan-facts .b-features-numbers__value { font-size: 24px; }
.blk.v1-kan-facts .b-features-numbers__text { font-size: 12px; line-height: 1.15; max-width: 92px; margin: 2px auto 0; }
.blk.v1-kan-facts .b-features-numbers__item:nth-child(odd) { transform: rotate(-6deg); }
.blk.v1-kan-facts .b-features-numbers__item:nth-child(even) { transform: rotate(5deg); background: var(--v1-paper); }

/* Трейлер: кадр как бумажная рамка с наклоном */
.blk.v1-trailer .b-astro-trailer__frame { margin: 24px 20px 0; border-radius: 14px; outline: 16px solid var(--v1-paper); box-shadow: var(--shadow); transform: rotate(1.2deg); }

/* Мир-афиши: картинка на картоне, метка жанра лаймом */
.blk.v1-worlds .b-cards-grid__card { background: transparent; border: 0; box-shadow: none; padding: 0; }
.blk.v1-worlds .b-cards-grid__media img { border-radius: 10px 10px 0 0; }
.blk.v1-worlds .b-cards-grid____tag { background: var(--v1-lime); color: var(--v1-night); border-radius: 20px; }

/* Лоток Майнкрафта: тёмная панель, верх и низ скруглены, внутри без рамок */
.blk.v1-tray { --blk-bg: var(--v1-tray); --c-ink: var(--v1-paper); --c-soft: var(--v1-soft); --c-line: color-mix(in srgb, var(--v1-paper) 22%, transparent); --c-surface: var(--v1-tray); --card-bg: color-mix(in srgb, var(--v1-paper) 8%, transparent); margin: 0 clamp(12px, 2.4vw, 32px); }
.blk.v1-tray-top { border-radius: 32px 32px 0 0; padding-top: 72px; }
.blk.v1-tray-bottom { border-radius: 0 0 32px 32px; }
.blk.v1-tray .btn--primary { background: var(--v1-accent); color: var(--v1-print); }
.blk.v1-tray .btn--outline { border-color: var(--v1-paper); color: var(--v1-paper); }

/* Вкладыш: кремовая бумага с тёмным текстом */
.blk.v1-leaf { --blk-bg: var(--v1-paper); --c-ink: var(--v1-night); --c-soft: color-mix(in srgb, var(--v1-night) 72%, transparent); --c-line: color-mix(in srgb, var(--v1-night) 18%, transparent); --c-surface: var(--v1-paper); --card-bg: var(--v1-paper); margin: 0 clamp(12px, 2.4vw, 32px) 24px; border-radius: 24px; box-shadow: var(--shadow); }
.blk.v1-leaf .btn--outline { border-color: var(--v1-night); color: var(--v1-night); }

/* Товары и список игр: кремовые карточки с тенью */
.blk.v1-products .b-shop-products__item { background: var(--card-bg); border-radius: 18px; box-shadow: var(--shadow); }
.blk.v1-vr .b-cards-list__rows { grid-template-columns: minmax(0, 1fr); }
.blk.v1-vr .b-cards-list__row { background: var(--card-bg); border-radius: 12px; box-shadow: 0 4px 10px color-mix(in srgb, var(--c-bg) 10%, transparent); padding: 14px 20px; margin-bottom: 8px; border-bottom: 0; }
.blk.v1-vr .b-cards-list__note { display: inline-block; background: var(--v1-lime); color: var(--v1-night); border-radius: 8px; padding: 8px 16px; transform: rotate(-1.5deg); }

/* Футер: ночь, картон-кнопка */
.blk.v1-foot { --blk-bg: var(--v1-night); --c-ink: var(--v1-paper); --c-soft: var(--v1-soft); --c-line: color-mix(in srgb, var(--v1-paper) 20%, transparent); --c-surface: var(--v1-tray); --card-bg: var(--v1-tray); }
.blk.v1-foot .btn--primary { background: var(--v1-accent); color: var(--v1-print); }
.blk.v1-foot h2 { color: var(--v1-accent); }
/* финальный призыв крупно, как в варианте */
.blk.v1-foot-top h2 { font-size: clamp(40px, 6vw, 92px); line-height: 0.95; letter-spacing: -0.02em; max-width: 12em; }
.blk.v1-legal { padding-top: 24px; }
`;

const THEME = {
  palette: 'trailer',
  style: 'soft',
  fontHead: 'Unbounded',
  fontBody: 'Golos Text',
  container: 1480,
  skinCss: SKIN_CSS,
};

const SITE = {
  title: 'ASTRO VR — выездной VR-праздник в Москве',
  description: 'Привозим шлемы, свои игры и оператора туда, где удобно вам. ASTRO Games, Майнкрафт VR, калькулятор тарифов.',
  lang: 'ru',
};

// Блок с настройками секции: отступы, класс для вида, якорь для ссылок из шапки и кнопок.
const box = (cssClass, extra = {}) => ({ cssClass, ...extra });

function blocks() {
  return [
    // Шапка: ссылки на разделы страницы
    newBlock('nav.bar', {
      props: {
        logo: 'ASTRO VR',
        logoImage: '',
        logoHref: '#top',
        links: [
          { label: 'ASTRO Games', href: '#astro-games', target: '' },
          { label: 'Майнкрафт VR', href: '#minecraft', target: '' },
          { label: 'VR-игры', href: '#vr-games', target: '' },
          { label: 'Товары', href: '#products', target: '' },
          { label: 'Статьи', href: '#articles', target: '' },
          { label: 'Калькулятор тарифов', href: '#calc', target: '' },
        ],
        phone: BRAND.phone,
        phoneHref: BRAND.phoneHref,
        cta: { text: 'Рассчитать праздник', href: '#calc' },
        sticky: true,
      },
      box: box('v1-nav', { width: 'wide', padTop: 0, padBottom: 0, anim: 'none' }),
    }),

    // Сцена 1: распаковка коробки (первый экран)
    newBlock('misc.scene', {
      props: {
        html: UNBOX_HTML, css: UNBOX_CSS, js: UNBOX_JS, minHeight: 0,
        note: 'Коробка героя: распаковка на прокрутке. Тексты шагов — в HTML, герои и их цвета — в JS (HEROES из data.js)',
      },
      box: box('v1-bleed v1-unbox', { anchor: 'top', width: 'full', padTop: 0, padBottom: 0, anim: 'none' }),
    }),

    // Сцена 2: коллекция героев на прокрутке
    newBlock('misc.scene', {
      props: {
        html: CREW_HTML, css: CREW_CSS, js: CREW_JS, minHeight: 0,
        note: 'Герои на прокрутке: блистеры и 3D-герои. Имена и цвета — из HEROES (data.js)',
      },
      box: box('v1-bleed v1-crew', { width: 'full', padTop: 0, padBottom: 0, anim: 'none' }),
    }),

    newBlock('misc.divider', { props: { variant: 'dashed', width: 'full' }, box: box('v1-tear', { padTop: 24, padBottom: 24, anim: 'none' }) }),

    // ASTRO Games
    newBlock('base.heading', {
      props: { eyebrow: '', title: 'ASTRO Games', subtitle: ASTRO_GAMES.lead, size: 'l' },
      box: box('v1-sec v1-ag-head', { anchor: 'astro-games', padTop: 96, padBottom: 40 }),
    }),
    newBlock('features.numbers', {
      props: { title: '', items: ASTRO_GAMES.facts.map(([value, text]) => ({ value, text })) },
      box: box('v1-sec v1-spec', { padTop: 0, padBottom: 64 }),
    }),
    newBlock('cards.grid', {
      props: {
        title: '', lead: '',
        items: ASTRO_GAMES.worlds.map((w) => ({
          img: S(w.img),
          name: w.name,
          tags: w.no + ' · ' + w.genre,
          text: w.logline + ' ' + w.facts.map(([k, v]) => k + ': ' + v).join(' · '),
        })),
      },
      box: box('v1-sec v1-worlds', { padTop: 0, padBottom: 72 }),
    }),
    newBlock('features.grid', {
      props: {
        title: '', columns: '2',
        items: ASTRO_GAMES.formats.map(([t, d]) => ({ icon: '', title: t, text: d })),
      },
      box: box('v1-sec v1-formats', { padTop: 0, padBottom: 96 }),
    }),

    // Галактические каникулы: текст, факты, трейлер, картриджи
    newBlock('base.heading', {
      props: { eyebrow: '', title: KANIKULY.title, subtitle: KANIKULY.lead, size: 'l' },
      box: box('v1-sec v1-kan-head', { anchor: 'kanikuly', padTop: 0, padBottom: 40 }),
    }),
    newBlock('features.numbers', {
      props: { title: '', items: KANIKULY.facts.map(([value, text]) => ({ value, text })) },
      box: box('v1-sec v1-kan-facts', { padTop: 0, padBottom: 56 }),
    }),
    newBlock('astro.trailer', {
      props: {
        title: '', lead: '',
        video: V(KANIKULY.trailer.video),
        poster: S(KANIKULY.trailer.poster),
        button: 'Смотреть трейлер',
        caption: 'Трейлер, 60 секунд',
      },
      box: box('v1-sec v1-trailer', { anchor: 'trailer', padTop: 0, padBottom: 40 }),
    }),
    // Сцена 3: восемь картриджей на стойке, при прокрутке меняется игра
    newBlock('misc.scene', {
      props: {
        html: CARTS_HTML, css: CARTS_CSS, js: CARTS_JS, minHeight: 0,
        note: 'Картриджи «Каникул»: восемь игр, названия и описания — из KANIKULY.games (data.js)',
      },
      box: box('v1-bleed v1-carts', { width: 'full', padTop: 0, padBottom: 0, anim: 'none' }),
    }),

    // Майнкрафт VR: лоток (три блока подряд, один лоток)
    newBlock('base.heading', {
      props: { eyebrow: '', title: MINECRAFT.title, subtitle: MINECRAFT.lead, size: 'l' },
      box: box('v1-tray v1-tray-top v1-mc-head', { anchor: 'minecraft', padTop: 96, padBottom: 40 }),
    }),
    newBlock('features.numbers', {
      props: { title: '', items: MINECRAFT.facts.map(([value, text]) => ({ value, text })) },
      box: box('v1-tray v1-spec v1-spec-dark', { padTop: 0, padBottom: 56 }),
    }),
    newBlock('cards.tabs', {
      props: {
        title: '', lead: '',
        items: MINECRAFT.quests.map((q) => ({
          tab: q.name,
          img: S(q.img),
          name: q.name,
          tags: q.players + ' игроков · ' + q.age + ' · ' + q.duration,
          text: q.logline,
        })),
      },
      box: box('v1-tray v1-quests', { padTop: 0, padBottom: 64 }),
    }),
    newBlock('cards.grid', {
      props: {
        title: 'Три соревновательных режима', lead: '',
        items: MINECRAFT.modes.map((m) => ({
          img: S(m.img),
          name: m.name,
          tags: m.genre + ' · ' + m.round,
          text: m.logline,
        })),
      },
      box: box('v1-tray v1-tray-bottom v1-modes', { padTop: 0, padBottom: 96 }),
    }),

    // VR-игры: черновой список
    newBlock('cards.list', {
      props: {
        title: VR_GAMES.title,
        lead: VR_GAMES.lead,
        note: VR_GAMES.draft ? VR_GAMES.draftNote : '',
        items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
      },
      box: box('v1-sec v1-vr', { anchor: 'vr-games', padTop: 96, padBottom: 96 }),
    }),

    newBlock('misc.divider', { props: { variant: 'dashed', width: 'full' }, box: box('v1-tear', { padTop: 24, padBottom: 24, anim: 'none' }) }),

    // Товары: три группы, цена по запросу
    newBlock('shop.products', {
      props: {
        title: PRODUCTS.title,
        lead: PRODUCTS.lead,
        items: PRODUCTS.groups.flatMap((g) => g.items.map((it) => ({
          group: g.name,
          img: it.img ? S(it.img) : '',
          name: it.name,
          text: it.text,
          price: it.price,
          buttonText: 'Узнать условия',
          href: BRAND.telegram,
        }))),
      },
      box: box('v1-sec v1-products', { anchor: 'products', padTop: 96, padBottom: 96 }),
    }),

    // Калькулятор тарифов
    newBlock('price.calc', {
      props: {
        title: 'Калькулятор тарифов',
        lead: 'Четыре вопроса, и касса выбьет чек с тарифом. Точную сумму посчитает менеджер',
        labelType: 'Тип события',
        labelGuests: 'Гостей',
        labelHours: 'Часов',
        labelProgram: 'Программа',
        note: 'Точную сумму считает менеджер',
        ctaText: 'Отправить расчёт в Telegram',
      },
      box: box('v1-sec v1-calc', { anchor: 'calc', padTop: 96, padBottom: 96 }),
    }),

    // Статьи и вопросы
    newBlock('blog.feed', {
      props: {
        title: 'Статьи', lead: '',
        items: ARTICLES.map((a) => ({ date: dateRu(a.date), title: a.title, text: a.text, url: a.url })),
      },
      box: box('v1-leaf v1-articles', { anchor: 'articles', padTop: 56, padBottom: 56 }),
    }),
    newBlock('fun.faq', {
      props: {
        title: 'Частые вопросы',
        items: FAQ.map(([q, a]) => ({ question: q, answer: a })),
        openFirst: false,
        single: false,
      },
      box: box('v1-leaf v1-faq', { padTop: 56, padBottom: 56 }),
    }),
    newBlock('cta.band', {
      props: {
        title: PARTNERS.title,
        text: PARTNERS.text,
        buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'outline', target: '_blank' }],
      },
      box: box('v1-leaf v1-partner', { padTop: 40, padBottom: 40 }),
    }),
    newBlock('people.logos', {
      props: {
        title: 'Нам доверяют', lead: '',
        items: CLIENTS.map((c) => ({ name: c, href: '' })),
      },
      box: box('v1-sec v1-clients', { padTop: 56, padBottom: 72 }),
    }),

    // Подвал: призыв, контакты, юридическая строка
    newBlock('cta.buttons', {
      props: {
        title: BRAND.slogan, text: '', size: 'l',
        buttons: [{ text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' }],
      },
      box: box('v1-foot v1-foot-top', { anchor: 'contacts', padTop: 96, padBottom: 40 }),
    }),
    newBlock('footer.contacts', {
      props: {
        title: '', text: '',
        items: [
          { icon: 'phone', label: 'Телефон', value: BRAND.phone, href: BRAND.phoneHref },
          { icon: 'send', label: 'Telegram', value: 't.me/ASTRO_vr_arena', href: BRAND.telegram },
          { icon: 'message-circle', label: 'MAX', value: 'MAX', href: BRAND.max },
        ],
        copyright: '',
      },
      box: box('v1-foot', { padTop: 40, padBottom: 40 }),
    }),
    newBlock('footer.simple', {
      props: {
        logo: 'ASTRO VR', text: '',
        links: BRAND.legal.map(([label, href]) => ({ label, href, target: '' })),
        copyright: BRAND.copyright,
      },
      box: box('v1-foot v1-legal', { padTop: 0, padBottom: 48 }),
    }),
  ];
}

export default {
  id: 'v1-box',
  name: 'Коробка героя',
  description: 'Жёлтый картон и фиолетовая печать: коробка с героем на первом экране, герои на прокрутке и восемь картриджей «Каникул».',
  thumb: '../_shots/v1.jpg',
  create() {
    const project = newProject('ASTRO VR', { theme: THEME, site: SITE });
    project.pages[0].title = 'Главная';
    project.pages[0].blocks = blocks();
    return project;
  },
};
