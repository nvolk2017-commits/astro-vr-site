// Шаблон «Тёмный с подъёмом слоёв» (s4-dark): вариант ../s4-dark/ собран из блоков конструктора.
// Порядок разделов и контент — как в варианте; тексты и цифры — из ../../shared/data.js.
// Две сцены на прокрутке — «Герой в луче» и «Веер игр» — перенесены блоком «Сцена с кодом» (misc.scene):
// разметка, стили и скрипт взяты из варианта и приведены к виду, который работает внутри блока.
// Цвета только через переменные темы (--c-*), поэтому смена палитры в настройках перекрашивает шаблон.

import {
  BRAND, FACTS, INCLUDED, CLIENTS, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS,
  ARTICLES, PARTNERS, FAQ, dateRu,
} from '../../shared/data.js';
import { newProject, newPage, newBlock } from '../engine/model.js';
import { findBlock } from '../engine/registry.js';

const I = (name) => `../shared/img/${name}`;

// Блок с настройками по умолчанию из его defaults(); поля из overrides заменяют их целиком.
function make(type, overrides = {}, box = {}) {
  const def = findBlock(type);
  const base = def && typeof def.defaults === 'function' ? def.defaults() : {};
  return newBlock(type, { props: { ...base, ...overrides }, box });
}

// Раздел варианта: класс для стиля в skinCss, якорь для меню и ссылок.
const sec = (anchor = '', extra = {}) => ({ cssClass: 's4-sec', anchor, padTop: 96, padBottom: 0, anim: 'none', ...extra });
const dateText = (iso) => dateRu(iso).replace(/\s*г\.$/, '');

/* ------------------------------------------------------------------ */
/* Сцена 1. «Герой в луче»: четыре главы, 3D-герои на повороте, цвет луча.   */
/* Код варианта main.js (часть «Сцена «герой в луче»») и index.html (секция beam). */
/* Тексты глав берутся из ../../shared/data.js: поправьте там или здесь, в импорте.  */
/* ------------------------------------------------------------------ */

// Импорты сцены (верхний уровень модуля). Имена должны совпадать с тем, что использует функция ниже.
const BEAM_IMPORTS = `import { HEROES, TARIFFS, BRAND, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, rub } from '../shared/data.js';
import { clamp, lerp, easeOut, easeInOut, reduced, onScroll, refresh, absTop } from '../shared/scroll.js';
`;

// Код сцены: функция получает root (элемент .b-scene__root) и ищет всё только внутри него.
function beamScene(root) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
  const go = `<span class="go">${ARROW}</span>`;
  const small = () => innerWidth <= 960;
  const pinP = (el, y, vh) => { const h = el.offsetHeight - vh; return h <= 0 ? 0 : clamp((y - absTop(el)) / h); };

  // Тексты: здесь меняются подписи глав и плиток (из data.js).
  const CHAPTERS = ['Все', 'ASTRO Games', 'Майнкрафт VR', 'VR-игры'];
  const LEADS = [BRAND.about, ASTRO_GAMES.lead, MINECRAFT.lead, VR_GAMES.lead];
  const beam = $('.s4-beam');
  const stageEl = $('.beam__stage');
  const canvas = $('.beam__canvas');
  const poster = $('.beam__poster');
  const who = $('.beam__who');
  const chapters = $$('.chapter');
  const pillsBox = $('.beam__pills');
  const numsBox = $('.beam__nums');
  if (reduced) beam.classList.add('rm');

  // Строим главы-пилюли и плитки цифр. Плитки ведут на разделы страницы (якоря блоков).
  const feat = TARIFFS.birthday[0].features[2].match(/^(\S+)\s/);
  const numTile = (tone, big, label, href, extra = '') => `
    <a class="num tile tile--${tone}" href="${href}">
      <span class="num__top"><span>${esc(label)}${extra ? `<span class="num__extra">${esc(extra)}</span>` : ''}</span>${go}</span>
      <span class="num__big${big.length > 6 ? ' num__big--long' : ''}">${esc(big)}</span>
    </a>`;
  // Четыре пары плиток: по одной паре на главу. Цифры и подписи — из data.js.
  const NUMS = [
    [['acc', 'от ' + rub(TARIFFS.birthday[0].from), 'День рождения', '#calc', ', тариф ' + TARIFFS.birthday[0].name],
     ['lite', 'от ' + rub(TARIFFS.corporate[0].from), 'Корпоратив', '#calc', ', тариф ' + TARIFFS.corporate[0].name]],
    [['acc', String(ASTRO_GAMES.worlds.length), 'миров для арены', '#astro-games'],
     ['lite', String(KANIKULY.games.length), 'игр в «Каникулах»', '#kanikuly']],
    [['acc2', String(MINECRAFT.quests.length), 'сюжетных квестов', '#minecraft'],
     ['lite', String(MINECRAFT.modes.length), 'режима на победу', '#minecraft']],
    [['lite', String(VR_GAMES.list.length), 'игр в черновом списке', '#vr-games'],
     ['l3', feat[1], 'игр в тарифе ' + TARIFFS.birthday[0].name, '#calc']],
  ];
  numsBox.innerHTML = NUMS.map((pair, k) => `<div class="numset${k === 0 ? ' is-on' : ''}" data-k="${k}">${pair.map((n) => numTile(...n)).join('')}</div>`).join('');
  pillsBox.innerHTML = CHAPTERS.map((c, k) => `<button type="button" data-k="${k}" aria-pressed="${k === 0}">${esc(c)}</button>`).join('');
  LEADS.forEach((t, k) => { const el = $(`[data-lead="${k}"]`); if (el) el.textContent = t; });
  const pills = $$('.beam__pills button');
  const numsets = $$('.numset');

  const N = CHAPTERS.length, HOLD = 0.62, RING = 0.82;
  // Цвет луча по главам: светлый, акцент, второй акцент, смесь.
  const BEAMS = ['var(--lite)', 'var(--acc)', 'var(--acc2)', 'color-mix(in srgb, var(--acc) 50%, var(--acc2))'];
  let stage = null, handles = [], chapterNow = -1, rimColors = ['#ffffff', '#ffffff', '#ffffff', '#ffffff'], three = null;

  function setChapter(k) {
    if (k === chapterNow) return;
    chapterNow = k;
    chapters.forEach((c, i) => c.classList.toggle('is-on', i === k));
    numsets.forEach((c, i) => c.classList.toggle('is-on', i === k));
    pills.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    stageEl.style.setProperty('--beam', BEAMS[k]);
    stageEl.style.setProperty('--bx', String(k));
    who.textContent = HEROES[k].name + ' · «Галактические каникулы»';
    if (stage) stage.setRim(rimColors[k], 3.2);
    syncPoster();
  }
  // Пока 3D-герой главы не загрузился, в луче стоит его картинка (art.front из data.js).
  function syncPoster() {
    const k = Math.max(0, chapterNow), ready = !!(stage && handles[k]);
    poster.classList.toggle('is-off', ready);
    if (!ready && !poster.src.endsWith(HEROES[k].art.front)) poster.src = '../shared/img/' + HEROES[k].art.front;
  }
  // Картинка героя до загрузки 3D: адрес задаёт скрипт (в разметке адрес не пишем, чтобы выгрузка его нашла).
  poster.src = '../shared/img/' + HEROES[0].art.front;
  pills.forEach((b, k) => b.addEventListener('click', () => {
    const span = beam.offsetHeight - innerHeight;
    scrollTo({ top: absTop(beam) + ((k + 0.25) / N) * span, behavior: reduced ? 'auto' : 'smooth' });
  }));

  function setCamera() {
    if (!stage) return;
    const f = 0.74, t = Math.tan((13 * Math.PI) / 180);
    const H = 1 / f, c = H * 0.38;
    Object.assign(stage.cam, { distance: 1 / (2 * t * f), y: c + 0.06, lookY: c, x: 0 });
    stage.resize();
  }
  function beamFrame(y, vh) {
    if (reduced) { setChapter(0); return; }
    const p = pinP(beam, y, vh);
    const u = Math.min(p * N, N - 0.0001), idx = Math.floor(u), f = u - idx;
    const turn = idx < N - 1 ? easeInOut(clamp((f - HOLD) / (1 - HOLD))) : 0;
    const pos = idx + turn;
    setChapter(Math.round(pos));
    if (!stage) return;
    for (let k = 0; k < handles.length; k++) {
      const h = handles[k];
      if (!h) continue;
      const d = k - pos, a = d * (Math.PI / 2);
      const on = Math.abs(d) < 0.94;
      h.visible = on;
      if (!on) continue;
      h.x = Math.sin(a) * RING;
      h.z = Math.cos(a) * RING - RING;
      // стоящий в луче герой медленно поворачивается, как на поворотном круге
      h.yaw = a + (k === idx ? lerp(-0.32, 0.32, clamp(f / HOLD)) * (1 - turn) : 0) + (k === idx + 1 ? -0.32 * (1 - turn) : 0);
      h.walk = pos * 2;
    }
    stage.cam.distance = (1 / (2 * Math.tan((13 * Math.PI) / 180) * 0.74)) * lerp(1.1, 1, easeOut(clamp(p * N * 0.6)));
    stage.touch();
  }
  // Цвета луча берутся из переменных темы, поэтому смена палитры перекрашивает сцену.
  function readRim() {
    const cs = getComputedStyle(beam), g = (n) => cs.getPropertyValue(n).trim();
    const lite = g('--c-ink'), a = g('--c-accent'), b = g('--c-accent-2');
    let mix = a;
    if (three) mix = '#' + new three.Color(a).lerp(new three.Color(b), 0.5).getHexString();
    rimColors = [lite, a, b, mix];
    if (stage && chapterNow >= 0) stage.setRim(rimColors[chapterNow], 3.2);
  }
  async function initHeroes() {
    if (reduced && innerWidth <= 960) return; // без анимаций на телефоне хватает картинки
    try {
      const [{ HeroStage }, T] = await Promise.all([import('../shared/hero3d.js'), import('three')]);
      three = T;
      const st = new HeroStage(canvas, { fov: 26, rim: 0xffffff, shadow: '#000000', shadowOpacity: 0.6, dprMax: small() ? 1.5 : 2 });
      // герой вылеплен светом: приглушаем заливку, усиливаем контровой
      st.scene.traverse((o) => {
        if (o.isAmbientLight) o.intensity = 0.16;
        else if (o.isDirectionalLight && o !== st.rim) o.intensity *= o.intensity > 1 ? 0.8 : 0.45;
      });
      st.scene.environmentIntensity = 0.38;
      st.rim.position.set(-1.2, 2.6, -3.2);
      stage = st;
      setCamera();
      readRim();
      // первый герой грузится один, остальные — сразу после него
      handles[0] = await st.add(HEROES[0].id, { visible: true });
      syncPoster();
      refresh();
      if (reduced) { st.touch(); return; }
      await Promise.all(HEROES.slice(1, N).map((h, i) => st.add(h.id, { visible: false }).then((hd) => { handles[i + 1] = hd; syncPoster(); refresh(); })));
    } catch (e) {
      canvas.hidden = true; // без WebGL остаётся картинка героя
      stage = null;
      syncPoster();
    }
  }

  addEventListener('resize', setCamera);
  setChapter(0);
  onScroll((y, vh) => beamFrame(y, vh));
  initHeroes();
}

/* ------------------------------------------------------------------ */
/* Сцена 2. «Веер игр»: восемь карточек раскладываются веером при прокрутке.   */
/* Код варианта main.js (часть «Веер восьми игр») и index.html (секция kanikuly). */
/* ------------------------------------------------------------------ */

const FAN_IMPORTS = `import { KANIKULY } from '../shared/data.js';
import { clamp, lerp, map, easeOut, reduced, onScroll, refresh, absTop } from '../shared/scroll.js';
`;

function fanScene(root) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const small = () => innerWidth <= 960;
  const pinP = (el, y, vh) => { const h = el.offsetHeight - vh; return h <= 0 ? 0 : clamp((y - absTop(el)) / h); };
  const fan = $('.s4-fan');
  if (reduced) fan.classList.add('rm');

  // Тексты и файлы: поправьте в ../shared/data.js (KANIKULY). Пути к видео и картинкам — ../shared/…
  $('.fan__lead').textContent = KANIKULY.lead;
  $('.fan__teams').innerHTML = `<li class="team-a"><b>${esc(KANIKULY.teams[0])}</b></li><li class="team-b"><b>${esc(KANIKULY.teams[1])}</b></li>` +
    KANIKULY.facts.map(([k, v]) => `<li><b>${esc(k)}</b>${esc(v)}</li>`).join('');
  $('.fan__deck').innerHTML = KANIKULY.games.map((g, i) => `
    <article class="fan-card" data-i="${i}">
      <video muted playsinline loop preload="none" poster="../shared/img/${g.img}" src="../shared/video/${g.video}" width="960" height="540"></video>
      <div class="fan-card__foot"><span class="fan-card__no">${esc(g.no)}</span><span class="fan-card__name">${esc(g.name)}</span></div>
      <p class="fan-card__more">${esc(g.place)}. ${esc(g.rule)} Навык: ${esc(g.skill.toLowerCase())}. Сюрприз: ${esc(g.twist)}</p>
    </article>`).join('');
  $('.fan__dots').innerHTML = KANIKULY.games.map((g, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}" aria-label="Игра ${i + 1}: ${esc(g.name)}"></button>`).join('');

  const OPEN = 0.12, END = 0.95;
  const cards = $$('.fan-card'), fanInfo = $('.fan__info'), dots = $$('.fan__dots button');
  let fanNow = -1, fanLive = false;
  function setGame(i) {
    if (i === fanNow) return;
    fanNow = i;
    const g = KANIKULY.games[i];
    fanInfo.innerHTML = `
      <p class="caps caps--acc">Игра ${esc(g.no)} из ${String(KANIKULY.games.length).padStart(2, '0')} · ${esc(g.place)}</p>
      <h3>${esc(g.name)}</h3>
      <p>${esc(g.rule)}</p>
      <dl><div><dt>Навык</dt><dd>${esc(g.skill)}</dd></div><div><dt>Сюрприз</dt><dd>${esc(g.twist)}</dd></div></dl>`;
    cards.forEach((c, k) => {
      c.classList.toggle('is-on', k === i);
      const v = c.querySelector('video');
      if (k === i && !reduced && fanLive) v.play().catch(() => {}); else v.pause();
    });
    dots.forEach((d, k) => d.setAttribute('aria-pressed', String(k === i)));
  }
  function fanFrame(y, vh) {
    if (reduced) return;
    const p = pinP(fan, y, vh);
    const live = y + vh > absTop(fan) && y < absTop(fan) + fan.offsetHeight;
    if (live !== fanLive) {
      fanLive = live;
      if (!live) cards.forEach((c) => c.querySelector('video').pause());
      else if (fanNow >= 0) { const i = fanNow; fanNow = -1; setGame(i); }
    }
    if (!live) return;
    const open = easeOut(clamp(p / OPEN));
    const af = map(p, OPEN, END, 0, cards.length - 1);
    const step = small() ? 7.5 : 9.5, reach = small() ? 2.2 : 3.4;
    cards.forEach((c, i) => {
      const d = i - af, ad = Math.abs(d);
      const lift = Math.max(0, 1 - ad);
      const ang = d * step * open + (1 - open) * (i - 3.5) * 1.1;
      const up = -lift * 28 * open + (1 - open) * i * -2;
      const sc = 0.9 + 0.1 * lift * open + (1 - open) * 0.06;
      c.style.transform = `translateX(-50%) rotate(${ang.toFixed(2)}deg) translateY(${up.toFixed(1)}px) scale(${sc.toFixed(3)})`;
      c.style.zIndex = String(100 - Math.round(ad * 10));
      c.style.opacity = clamp(reach + 1 - ad).toFixed(2);
    });
    setGame(Math.round(af));
  }
  dots.forEach((d, i) => d.addEventListener('click', () => {
    const span = fan.offsetHeight - innerHeight;
    scrollTo({ top: absTop(fan) + lerp(OPEN, END, i / (cards.length - 1)) * span + 2, behavior: reduced ? 'auto' : 'smooth' });
  }));

  setGame(0);
  onScroll((y, vh) => fanFrame(y, vh));
}

const BEAM_HTML = `
<div class="s4-beam" aria-label="ASTRO VR: что привозим">
  <div class="beam__pin">
    <div class="beam__copy">
      <div class="s4-pills beam__pills" role="group" aria-label="Главы сцены"></div>
      <div class="beam__panels">
        <div class="chapter is-on" data-k="0">
          <h1>Выездной <span class="nb">VR-праздник</span> там, где удобно вам</h1>
          <p class="lead" data-lead="0"></p>
          <div class="s4-row">
            <a class="s4-btn s4-btn--acc" href="#calc">Рассчитать праздник</a>
            <a class="s4-btn s4-btn--ghost" href="#trailer">Смотреть трейлер</a>
          </div>
        </div>
        <div class="chapter" data-k="1">
          <h2>ASTRO Games</h2>
          <p class="lead" data-lead="1"></p>
          <a class="more" href="#astro-games">Шесть миров для арены</a>
        </div>
        <div class="chapter" data-k="2">
          <h2>Майнкрафт VR</h2>
          <p class="lead" data-lead="2"></p>
          <a class="more" href="#minecraft">Квесты и режимы</a>
        </div>
        <div class="chapter" data-k="3">
          <h2>VR-игры</h2>
          <p class="lead" data-lead="3"></p>
          <a class="more" href="#vr-games">Список игр</a>
        </div>
      </div>
      <div class="beam__nums"></div>
    </div>
    <div class="beam__stage">
      <svg class="blobs" viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g transform="translate(-52 30) scale(0.86)"><path class="blob blob--a" d="M92 310c-30-96 34-214 132-232 76-14 118 46 108 118-8 60 40 78 30 150-12 86-110 122-188 88-44-20-70-74-82-124Z"/></g>
        <g transform="translate(176 150) scale(0.76)"><path class="blob blob--b" d="M380 420c70-40 168-10 190 70 20 74-36 150-112 162-88 14-170-48-164-124 4-48 44-84 86-108Z"/></g>
        <g transform="translate(150 10) scale(0.74)"><path class="blob blob--c" d="M356 96c54-36 150-22 172 44 18 54-22 104-78 116-64 14-128-18-134-74-4-36 14-68 40-86Z"/></g>
        <path class="blob-line" d="M60 560C150 380 330 300 560 330" />
      </svg>
      <div class="light" aria-hidden="true"><i class="light__cone"></i><i class="light__pool"></i></div>
      <img class="beam__poster" alt="Кошка, героиня игры «Галактические каникулы»" width="780" height="1300">
      <canvas class="beam__canvas" aria-hidden="true"></canvas>
      <p class="beam__who" aria-live="polite"></p>
    </div>
  </div>
</div>`;

// Стили сцены «Герой в луче». Переменные объявлены на .s4-beam и берут цвета из темы.
const BEAM_CSS = `
/* Сцена «Герой в луче». Цвета и шрифты — только из темы (--c-*, --font-head). */
@property --beam { syntax: "<color>"; inherits: true; initial-value: #ffffff; }
.s4-beam, .s4-fan {
  --d-0: var(--c-bg);
  --d-1: var(--c-surface);
  --d-2: color-mix(in srgb, var(--c-surface) 84%, var(--c-ink));
  --d-3: color-mix(in srgb, var(--c-surface) 70%, var(--c-ink));
  --t: var(--c-ink);
  --t2: var(--c-soft);
  --lite: var(--c-ink);
  --on-lite: var(--c-bg);
  --acc: var(--c-accent);
  --on-acc: var(--c-on-accent);
  --acc2: var(--c-accent-2);
  --on-acc2: var(--c-on-accent-2);
  --acc-ink: var(--c-accent);
  --acc2-ink: var(--c-accent-2);
  --edge: color-mix(in srgb, var(--c-ink) 14%, transparent);
  --shade: color-mix(in srgb, #000 55%, transparent);
  --r: 28px;
  --pad: max(24px, calc((100vw - 1320px) / 2));
  color: var(--t);
}
.s4-beam h1, .s4-beam h2 { font-family: var(--font-head); font-weight: 600; letter-spacing: -0.02em; line-height: 1.04; margin: 0; }
.s4-beam h1 { font-size: clamp(30px, 4.3vw, 64px); }
.s4-beam .lead { color: var(--t2); font-size: clamp(16px, 1.25vw, 19px); max-width: 56ch; margin: 0; }
.s4-beam .nb { white-space: nowrap; }
.s4-beam .more { display: inline-flex; margin-top: 20px; color: var(--t); font-weight: 600; text-decoration: underline; text-decoration-color: var(--acc-ink); text-decoration-thickness: 2px; text-underline-offset: 6px; }

.s4-beam .beam__pin { position: sticky; top: 0; height: 100vh; height: 100svh; display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: 32px; padding: 40px var(--pad) 32px; overflow: clip; box-sizing: border-box; }
.s4-beam { position: relative; height: 420vh; }
.s4-beam .beam__copy { position: relative; z-index: 2; display: flex; flex-direction: column; min-height: 0; }
.s4-beam .beam__panels { position: relative; flex: 1; min-height: 0; margin-top: clamp(24px, 5vh, 56px); }
.s4-beam .chapter { position: absolute; inset: 0 0 auto 0; opacity: 0; visibility: hidden; transform: translateY(28px); transition: opacity 0.35s, transform 0.6s var(--ease, ease), visibility 0s 0.35s; }
.s4-beam .chapter.is-on { opacity: 1; visibility: visible; transform: none; transition-delay: 0.08s, 0.08s, 0s; }
.s4-beam .chapter h1, .s4-beam .chapter h2 { max-width: 13em; }
.s4-beam .chapter h2 { font-size: clamp(30px, 4.3vw, 64px); }
.s4-beam .chapter .lead { margin-top: 20px; }
.s4-beam .chapter .s4-row { margin-top: 28px; display: flex; flex-wrap: wrap; gap: 12px; }

.s4-beam .s4-pills { display: flex; gap: 8px; }
.s4-beam .s4-pills button { flex: none; height: 40px; padding: 0 16px; border: 0; border-radius: 999px; background: var(--d-2); color: var(--t2); font: 500 15px/1 var(--font-body); box-shadow: inset 0 1px 0 var(--edge); cursor: pointer; transition: background-color 0.3s, color 0.3s; }
.s4-beam .s4-pills button[aria-pressed="true"] { background: var(--lite); color: var(--on-lite); box-shadow: none; }

.s4-beam .s4-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; font: 600 16px/1 var(--font-body); text-decoration: none; white-space: nowrap; transition: transform 0.25s, background-color 0.25s; }
.s4-beam .s4-btn:active { transform: scale(0.97); }
.s4-beam .s4-btn--acc { background: var(--acc); color: var(--on-acc); }
.s4-beam .s4-btn--acc:hover { background: color-mix(in srgb, var(--acc) 88%, var(--t)); }
.s4-beam .s4-btn--ghost { background: var(--d-2); color: var(--t); box-shadow: inset 0 1px 0 var(--edge); }
.s4-beam .s4-btn--ghost:hover { background: var(--d-3); }

.s4-beam .beam__nums { position: relative; height: 164px; }
.s4-beam .numset { position: absolute; inset: 0; display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 12px; opacity: 0; visibility: hidden; transition: opacity 0.3s, visibility 0s 0.3s; }
.s4-beam .numset.is-on { opacity: 1; visibility: visible; transition-delay: 0s; }
.s4-beam .numset .num { transform: translateY(32px) scale(0.94); transition: transform 0.7s var(--ease, ease); }
.s4-beam .numset .num:nth-child(2) { transition-delay: 0.07s; }
.s4-beam .numset.is-on .num { transform: none; }
.s4-beam .num { display: flex; flex-direction: column; justify-content: space-between; min-height: 164px; padding: 20px; border-radius: var(--r); text-decoration: none; color: inherit; }
.s4-beam .num__top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; font-size: 15px; font-weight: 500; line-height: 1.25; }
.s4-beam .num__big { font-family: var(--font-head); font-weight: 500; font-size: clamp(40px, 4.4vw, 64px); line-height: 0.95; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.s4-beam .num__big--long { font-size: clamp(22px, 2.2vw, 32px); line-height: 1.1; letter-spacing: -0.02em; }
.s4-beam .num__extra { display: none; }
.s4-beam .tile { position: relative; border-radius: var(--r); background: var(--d-1); padding: 28px; }
.s4-beam .tile--acc { background: var(--acc); color: var(--on-acc); }
.s4-beam .tile--acc2 { background: var(--acc2); color: var(--on-acc2); }
.s4-beam .tile--lite { background: var(--lite); color: var(--on-lite); }
.s4-beam .tile--l3 { background: var(--d-3); }
.s4-beam .go { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--d-0); color: var(--t); }
.s4-beam .tile--acc .go, .s4-beam .tile--acc2 .go, .s4-beam .tile--lite .go { background: var(--d-0); color: var(--t); }

.s4-beam .beam__stage { position: relative; min-height: 0; --beam: var(--lite); transition: --beam 0.8s; }
.s4-beam .blobs { position: absolute; inset: -4% -8%; width: 116%; height: 108%; overflow: visible; }
.s4-beam .blob { transform-box: fill-box; transform-origin: center; transition: transform 1.2s var(--ease, ease); }
.s4-beam .blob--a { fill: var(--acc); transform: translate(calc(var(--bx, 0) * -10px), calc(var(--bx, 0) * 22px)) rotate(calc(var(--bx, 0) * 14deg)); }
.s4-beam .blob--b { fill: var(--acc2); transform: translate(calc(var(--bx, 0) * 10px), calc(var(--bx, 0) * -24px)) rotate(calc(var(--bx, 0) * -18deg)); }
.s4-beam .blob--c { fill: var(--lite); transform: translate(calc(var(--bx, 0) * -12px), calc(var(--bx, 0) * 18px)) rotate(calc(var(--bx, 0) * 22deg)); }
.s4-beam .blob-line { fill: none; stroke: var(--lite); stroke-width: 10; stroke-linecap: round; }
.s4-beam .light { position: absolute; inset: 0; pointer-events: none; }
.s4-beam .light__cone { position: absolute; left: 50%; top: -8%; width: 64%; height: 96%; transform: translateX(-50%); clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); background: linear-gradient(to bottom, color-mix(in srgb, var(--beam) 50%, transparent), color-mix(in srgb, var(--beam) 4%, transparent)); filter: blur(18px); opacity: 0.6; }
.s4-beam .light__pool { position: absolute; left: 50%; top: 88%; width: 72%; aspect-ratio: 3.6 / 1; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--beam) 70%, transparent), color-mix(in srgb, var(--beam) 18%, transparent) 60%, transparent); }
.s4-beam .beam__stage::after { content: ""; position: absolute; inset: -4% -8%; pointer-events: none; background: radial-gradient(ellipse 58% 62% at 50% 52%, transparent 40%, color-mix(in srgb, var(--d-0) 82%, transparent) 100%); }
.s4-beam .beam__canvas { position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; -webkit-mask-image: linear-gradient(to right, transparent, #000 16%, #000 84%, transparent); mask-image: linear-gradient(to right, transparent, #000 16%, #000 84%, transparent); }
.s4-beam .beam__poster { position: absolute; z-index: 1; left: 50%; bottom: 10%; height: 74%; width: auto; transform: translateX(-50%); transition: opacity 0.4s; }
.s4-beam .beam__poster.is-off { opacity: 0; }
.s4-beam .beam__who { position: absolute; z-index: 2; left: 6%; bottom: 0; display: flex; align-items: center; gap: 8px; height: 36px; margin: 0; padding: 0 16px; border-radius: 999px; background: var(--d-2); box-shadow: inset 0 1px 0 var(--edge); font-size: 14px; white-space: nowrap; }
.s4-beam .beam__who::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--beam); }
.s4-beam .beam__who:empty { display: none; }

@media (max-width: 960px) {
  .s4-beam { height: 440vh; }
  .s4-beam .beam__pin { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); gap: 8px; padding: 24px 16px 124px; }
  .s4-beam .s4-pills { overflow-x: auto; margin: 0 -16px; padding: 0 16px; scrollbar-width: none; }
  .s4-beam .beam__panels { flex: none; height: 252px; margin-top: 20px; }
  .s4-beam .chapter .lead { margin-top: 12px; font-size: 15px; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
  .s4-beam .chapter .s4-row { flex-wrap: nowrap; margin-top: 16px; gap: 8px; }
  .s4-beam .chapter .s4-btn { min-height: 44px; padding: 0 14px; font-size: 14px; }
  .s4-beam .beam__copy { position: static; }
  .s4-beam .beam__nums { position: absolute; left: 16px; right: 16px; bottom: 16px; height: 96px; }
  .s4-beam .numset { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .s4-beam .num { min-height: 96px; padding: 12px 12px 12px 16px; border-radius: 24px; }
  .s4-beam .num__top { font-size: 13px; }
  .s4-beam .num__big { font-size: 34px; }
  .s4-beam .num__big--long { font-size: 19px; }
  .s4-beam .beam__who { left: 50%; transform: translateX(-50%); bottom: 4px; height: 32px; font-size: 13px; }
}
/* без анимаций: всё видно сразу (prefers-reduced-motion, класс rm ставит сцена) */
.s4-beam.rm { height: auto; }
.s4-beam.rm .beam__pin { position: static; height: auto; overflow: visible; }
.s4-beam.rm .beam__panels { height: auto; display: grid; gap: 40px; }
.s4-beam.rm .chapter { position: static; opacity: 1; visibility: visible; transform: none; }
.s4-beam.rm .s4-pills { display: none; }
.s4-beam.rm .beam__nums { position: static; height: auto; display: grid; gap: 12px; margin-top: 32px; }
.s4-beam.rm .numset { position: static; opacity: 1; visibility: visible; }
.s4-beam.rm .numset .num { transform: none; }
.s4-beam.rm .beam__stage { position: relative; height: min(76vh, 680px); min-height: 520px; }
@media (max-width: 960px) { .s4-beam.rm .beam__stage { height: 480px; min-height: 0; } }
`;

const FAN_HTML = `
<div class="s4-fan" aria-label="Галактические каникулы: восемь игр">
  <div class="fan__pin">
    <header class="fan__head">
      <p class="caps caps--acc">Мир 06 · семейные мини-игры</p>
      <h2>Галактические каникулы</h2>
      <p class="lead fan__lead"></p>
      <ul class="teams fan__teams"></ul>
    </header>
    <div class="fan__deck" aria-hidden="true"></div>
    <article class="tile tile--l2 fan__info" aria-live="polite"></article>
    <div class="fan__dots" role="group" aria-label="Игры по порядку"></div>
  </div>
</div>`;

// Стили веера восьми игр. Карточки — .fan-card (не .card: этот класс занят движком).
const FAN_CSS = `
/* Сцена «Веер игр». Цвета и шрифты — только из темы. */
.s4-fan { position: relative; height: 620vh; }
.s4-fan .fan__pin { position: sticky; top: 0; height: 100vh; height: 100svh; display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); grid-template-rows: auto minmax(0, 1fr) auto; column-gap: 48px; padding: 40px var(--pad) 28px; overflow: clip; box-sizing: border-box; }
.s4-fan .fan__head { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); column-gap: 48px; row-gap: 12px; align-items: end; }
.s4-fan .fan__head .caps, .s4-fan .fan__head h2 { grid-column: 1; }
.s4-fan .fan__head h2 { font-family: var(--font-head); font-weight: 600; font-size: clamp(28px, 3.5vw, 52px); letter-spacing: -0.02em; line-height: 1.04; margin: 0; }
.s4-fan .fan__lead { grid-column: 2; grid-row: 1 / 3; color: var(--t2); font-size: 16px; max-width: 56ch; margin: 0; }
.s4-fan .caps { font-family: var(--font-head); font-weight: 700; font-size: 12px; letter-spacing: 0.03em; text-transform: uppercase; color: var(--t2); margin: 0; }
.s4-fan .caps--acc { color: var(--acc-ink); }
.s4-fan .teams { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 0; padding: 0; list-style: none; }
.s4-fan .teams li { display: flex; align-items: baseline; gap: 8px; padding: 8px 16px; border-radius: 999px; background: var(--d-1); font-size: 14px; color: var(--t2); box-shadow: inset 0 1px 0 var(--edge); }
.s4-fan .teams b { font-family: var(--font-head); font-weight: 600; font-size: 15px; color: var(--t); }
.s4-fan .teams li.team-a { background: var(--acc); color: var(--on-acc); box-shadow: none; }
.s4-fan .teams li.team-b { background: var(--acc2); color: var(--on-acc2); box-shadow: none; }
.s4-fan .teams li.team-a b, .s4-fan .teams li.team-b b { color: inherit; }
.s4-fan .fan__deck { grid-column: 1; grid-row: 2; position: relative; min-height: 0; }
.s4-fan .fan-card { position: absolute; left: 50%; top: 36px; height: min(calc(100% - 72px), 440px); aspect-ratio: 3 / 4; padding: 8px; border-radius: 28px; background: var(--d-2); box-shadow: inset 0 1px 0 var(--edge), 0 24px 40px -16px var(--shade); transform: translateX(-50%); transform-origin: 50% 170%; will-change: transform; margin: 0; }
.s4-fan .fan-card video, .s4-fan .fan-card img { width: 100%; height: calc(100% - 64px); object-fit: cover; border-radius: 20px; background: var(--d-0); }
.s4-fan .fan-card__foot { display: flex; align-items: center; gap: 12px; height: 64px; padding: 0 12px; }
.s4-fan .fan-card__no { font-family: var(--font-head); font-weight: 700; font-size: 12px; color: var(--t2); }
.s4-fan .fan-card__name { font-family: var(--font-head); font-weight: 500; font-size: 15px; line-height: 1.15; letter-spacing: -0.01em; }
.s4-fan .fan-card__more { display: none; }
.s4-fan .fan-card.is-on { background: var(--acc); color: var(--on-acc); }
.s4-fan .fan__info { grid-column: 2; grid-row: 2 / 4; z-index: 150; align-self: center; padding: 32px; border-radius: var(--r); background: var(--d-2); box-shadow: inset 0 1px 0 var(--edge), 0 32px 56px -16px var(--shade); }
.s4-fan .fan__info h3 { margin: 12px 0 0; font-family: var(--font-head); font-weight: 600; font-size: clamp(24px, 2.4vw, 36px); letter-spacing: -0.02em; }
.s4-fan .fan__info > p { margin: 16px 0 0; color: var(--t2); font-size: 17px; min-height: 4.5em; }
.s4-fan .fan__info dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin: 20px 0 0; }
.s4-fan .fan__info dl div { padding: 16px; border-radius: 16px; background: var(--d-1); }
.s4-fan .fan__info dt { font-size: 13px; color: var(--t2); }
.s4-fan .fan__info dd { margin: 4px 0 0; font-size: 15px; font-weight: 600; line-height: 1.3; }
.s4-fan .fan__dots { grid-column: 1; grid-row: 3; position: relative; z-index: 200; justify-self: center; width: min(100%, 420px); display: flex; gap: 4px; padding: 0 12px; border-radius: 999px; background: color-mix(in srgb, var(--d-0) 72%, transparent); }
.s4-fan .fan__dots button { flex: 1; height: 44px; padding: 0; border: 0; background: none; cursor: pointer; }
.s4-fan .fan__dots button::before { content: ""; display: block; height: 4px; border-radius: 2px; background: var(--d-3); transition: background-color 0.3s; }
.s4-fan .fan__dots button[aria-pressed="true"]::before { background: var(--acc-ink); }
@media (max-width: 960px) {
  .s4-fan { height: 560vh; }
  .s4-fan .fan__pin { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto auto; padding: 24px 16px 12px; }
  .s4-fan .fan__head { grid-template-columns: minmax(0, 1fr); }
  .s4-fan .fan__lead { display: none; }
  .s4-fan .fan__head h2 { font-size: 26px; }
  .s4-fan .teams li:not(.team-a):not(.team-b) { display: none; }
  .s4-fan .fan-card { top: 36px; height: min(calc(100% - 44px), 340px); padding: 6px; border-radius: 22px; }
  .s4-fan .fan-card video, .s4-fan .fan-card img { height: calc(100% - 48px); border-radius: 16px; }
  .s4-fan .fan-card__foot { height: 48px; padding: 0 8px; gap: 8px; }
  .s4-fan .fan-card__name { font-size: 13px; }
  .s4-fan .fan__info { grid-column: 1; grid-row: 3; padding: 20px; }
  .s4-fan .fan__info h3 { margin-top: 8px; font-size: 20px; }
  .s4-fan .fan__info > p { margin-top: 8px; font-size: 15px; min-height: 5.8em; }
  .s4-fan .fan__info dl { margin-top: 12px; gap: 8px; }
  .s4-fan .fan__info dl div { padding: 12px; }
  .s4-fan .fan__info dd { font-size: 14px; }
  .s4-fan .fan__dots { grid-column: 1; grid-row: 4; width: 100%; }
  .s4-fan .fan__dots button { height: 32px; }
}
.s4-fan.rm { height: auto; }
.s4-fan.rm .fan__pin { position: static; height: auto; overflow: visible; display: block; }
.s4-fan.rm .fan__deck { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; margin-top: 32px; }
.s4-fan.rm .fan-card { position: static; height: auto; aspect-ratio: auto; transform: none; }
.s4-fan.rm .fan-card video, .s4-fan.rm .fan-card img { height: auto; aspect-ratio: 16 / 10; }
.s4-fan.rm .fan-card__foot { height: auto; padding: 16px 12px 4px; }
.s4-fan.rm .fan-card__more { display: block; padding: 4px 12px 12px; font-size: 15px; color: var(--t2); }
.s4-fan.rm .fan__info, .s4-fan.rm .fan__dots { display: none; }
`;

// Сборка кода сцен: импорты + функция + вызов. Движок ставит перед кодом строку const root = …
const BEAM_JS = `${BEAM_IMPORTS}\n${beamScene.toString()}\nbeamScene(root);\n`;
const FAN_JS = `${FAN_IMPORTS}\n${fanScene.toString()}\nfanScene(root);\n`;

// Стиль варианта поверх блоков. Только переменные темы; классы — блоков (.b-…) и секций (.s4-sec).
const SKIN_CSS = `
/* ---------- Основа: почти чёрный фон, плитки поднимаются ступенями ---------- */
.s4-sec { color: var(--c-ink); }
/* Закреплённые сцены: секция не должна обрезать липкий блок (overflow: hidden ломает position: sticky) */
.blk.s4-beam-box, .blk.s4-fan-box { overflow: clip; }
.s4-sec .t-eyebrow { font-family: var(--font-head); font-weight: 700; font-size: 12px; letter-spacing: 0.03em; text-transform: uppercase; color: var(--c-accent); }
.s4-sec .t-h2, .s4-sec h2 { font-family: var(--font-head); font-weight: 600; letter-spacing: -0.02em; line-height: 1.04; }

/* ---------- Шапка: плавающая пилюля с тенью ---------- */
.b-nav-bar { background: transparent; }
.b-nav-bar__bar { margin: 12px auto 0; width: min(1320px, calc(100vw - 24px)); border-radius: 28px; background: color-mix(in srgb, var(--c-surface) 92%, transparent); box-shadow: inset 0 1px 0 var(--c-line), 0 20px 40px -16px #000; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
.b-nav-bar__logo { font-family: var(--font-head); font-weight: 700; }
.b-nav-bar .btn { border-radius: 999px; }

/* ---------- Плитки: подъём ступенями (CSS-версия сцены подъёма; без поддержки — статично) ---------- */
.b-features-numbers__item, .b-features-checklist__item, .b-cards-grid__item, .b-features-rows__row,
.b-cards-list .card, .b-blog-feed__item, .b-price-calc, .b-cta-band, .b-shop-products__item {
  border-radius: var(--r, 28px);
}
@supports (animation-timeline: view()) {
  .s4-sec .b-features-numbers__item, .s4-sec .b-cards-grid__item, .s4-sec .b-blog-feed__item,
  .s4-sec .b-shop-products__item, .s4-sec .b-features-rows__row {
    animation: s4-rise linear both;
    animation-timeline: view();
    animation-range: entry 0% cover 40%;
  }
}
@keyframes s4-rise { from { transform: translateY(44px) scale(0.94); opacity: 0.35; } to { transform: none; opacity: 1; } }

/* ---------- Цифры: яркие плитки по очереди (акцент, светлая, акцент 2, тёмная) ---------- */
.b-features-numbers__item { background: var(--c-surface); box-shadow: inset 0 1px 0 var(--c-line), 0 24px 40px -20px #000; padding: 28px; }
.b-features-numbers__item:nth-child(4n+1) { background: var(--c-accent); color: var(--c-on-accent); }
.b-features-numbers__item:nth-child(4n+3) { background: var(--c-accent-2); color: var(--c-on-accent-2); }
/* в цветных плитках цифра и подпись берут цвет плитки (у блока они прибиты к --c-ink и --c-soft) */
.b-features-numbers__item:not(:nth-child(4n+2)) .b-features-numbers__value { color: inherit; }
.b-features-numbers__item:not(:nth-child(4n+2)) .b-features-numbers__text { color: inherit; opacity: 0.78; }
.b-features-numbers__value { font-family: var(--font-head); font-weight: 500; letter-spacing: -0.03em; }
.b-features-checklist__item { background: var(--c-surface); padding: 20px 24px; }

/* ---------- Кнопки: пилюли ---------- */
.s4-sec .btn, .s4-sec .btn--primary { border-radius: 999px; box-shadow: none; }
.s4-sec .btn--primary { background: var(--c-accent); color: var(--c-on-accent); }
.s4-sec .btn--outline { border-radius: 999px; }

/* ---------- Карточки и картинки: скругление, без обводок ---------- */
.b-cards-grid .card, .b-cards-list .card, .b-features-rows .card { background: var(--c-surface); box-shadow: inset 0 1px 0 var(--c-line), 0 24px 40px -20px #000; border-radius: 28px; }
.b-cards-grid img, .b-features-rows img, .b-media-image img { border-radius: 20px; }

/* ---------- Калькулятор: тариф — заметная плитка акцента ---------- */
.b-price-calc { background: var(--c-surface); box-shadow: inset 0 1px 0 var(--c-line), 0 32px 56px -20px #000; padding: 28px; }

/* ---------- Подвал: большие скругления сверху ---------- */
.b-footer-columns { background: var(--c-surface); border-radius: 40px 40px 0 0; }
.b-footer-columns .b-footer-columns__brand { font-family: var(--font-head); font-weight: 600; }

@media (prefers-reduced-motion: reduce) {
  .s4-sec * { animation: none !important; transition: none !important; }
}
`;

export default {
  id: 's4-dark',
  name: 'Тёмный с подъёмом слоёв',
  description: 'Почти чёрная основа, плитки поднимаются ступенями, герой в луче и веер из восьми игр на прокрутке.',
  thumb: '../_shots/s4.jpg',
  create() {
    const project = newProject('ASTRO VR · Тёмный с подъёмом слоёв', {
      theme: {
        palette: 'lime',
        colors: {},
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'dark',
        radius: 28,
        container: 1320,
        // Стиль варианта поверх блоков: тёмные ступени, плитки с подъёмом, пилюли.
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR-праздник в Москве',
        description: 'Привозим VR-праздник туда, где удобно вам: автономные шлемы, собственные игры ASTRO Games и Майнкрафт VR, оператор и монтаж за 15 минут. День рождения от 29 900 ₽.',
      },
    });

    const blocks = [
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
      }, { cssClass: 's4-nav', padTop: 0, padBottom: 0, anim: 'none' }),

      // Герой в луче: закреплённая сцена с четырьмя главами (код варианта, блок «Сцена с кодом»).
      make('misc.scene', {
        html: BEAM_HTML,
        css: BEAM_CSS,
        js: BEAM_JS,
        minHeight: 0,
        note: 'Герой в луче: главы, 3D-герои и цвет луча. Тексты глав — в ../../shared/data.js (BRAND.about, ASTRO_GAMES.lead и т. д.), героев меняет список HEROES.',
      }, { cssClass: 's4-sec s4-beam-box', anchor: 'top', width: 'full', padTop: 0, padBottom: 0, anim: 'none' }),

      // Коротко о выезде: четыре плитки с крупными цифрами, состав и клиенты.
      make('features.numbers', {
        title: '',
        items: FACTS.map(([value, text]) => ({ value, text })),
      }, sec()),
      make('features.checklist', {
        title: 'Что входит в каждый выезд',
        columns: '2',
        items: INCLUDED.map((text) => ({ text })),
      }, sec('included')),
      make('people.logos', {
        title: 'С нами уже играли',
        items: CLIENTS.map((name) => ({ name, href: '' })),
      }, sec()),

      // ASTRO Games: заголовок, факты, миры по вкладкам, два формата.
      make('base.heading', {
        eyebrow: 'Собственные игры',
        title: 'ASTRO Games',
        subtitle: ASTRO_GAMES.lead,
        size: 'l',
      }, sec('astro-games')),
      make('features.numbers', {
        title: '',
        items: ASTRO_GAMES.facts.map(([k, v]) => ({ value: v, text: k })),
      }, sec()),
      make('cards.tabs', {
        title: 'Шесть миров на одну арену',
        lead: '',
        items: ASTRO_GAMES.worlds.map((w) => ({
          tab: `${w.no} · ${w.genre}`,
          img: I(w.img),
          name: w.name,
          tags: `${w.no} · ${w.genre}`,
          text: `${w.logline} ${w.facts.map(([k, v]) => `${k}: ${v}`).join('. ')}.`,
        })),
      }, sec()),
      make('features.rows', {
        title: 'Два формата под любой зал',
        items: ASTRO_GAMES.formats.map(([name, text], i) => ({
          image: I(['ag-arena.webp', 'ag-astro-format.webp'][i]),
          alt: name + ': схема площадки',
          title: name,
          text,
        })),
      }, sec()),

      // Галактические каникулы: веер восьми игр (код варианта, блок «Сцена с кодом»).
      make('misc.scene', {
        html: FAN_HTML,
        css: FAN_CSS,
        js: FAN_JS,
        minHeight: 0,
        note: 'Веер из восьми игр. Список игр и тексты — в ../../shared/data.js (KANIKULY). Видео и картинки — ../shared/video и ../shared/img.',
      }, sec('kanikuly', { padTop: 0, cssClass: 's4-sec s4-fan-box' })),

      // Трейлер.
      make('astro.trailer', {
        title: 'Как это выглядит в шлеме',
        lead: 'Семья надевает шлемы, выбирает героев и проходит все восемь игр. Ролик со звуком',
        video: '../shared/video/' + KANIKULY.trailer.video,
        poster: I(KANIKULY.trailer.poster),
        button: 'Смотреть трейлер',
        caption: `Трейлер «Галактических каникул», ${KANIKULY.trailer.seconds} секунд`,
      }, sec('trailer')),

      // Майнкрафт VR.
      make('base.heading', {
        eyebrow: 'Сюжетные квесты',
        title: 'Майнкрафт VR',
        subtitle: MINECRAFT.lead,
        size: 'l',
      }, sec('minecraft')),
      make('base.image', {
        src: I(MINECRAFT.hero),
        alt: 'Игроки в мире Майнкрафт VR',
        caption: '',
        ratio: '16:9',
        rounded: true,
      }, sec()),
      make('features.checklist', {
        title: '',
        columns: '2',
        items: MINECRAFT.facts.map(([k, v]) => ({ text: `${k}: ${v}` })),
      }, sec()),
      make('cards.grid', {
        title: 'Семь сюжетных квестов',
        lead: '',
        items: MINECRAFT.quests.map((q) => ({
          img: I(q.img),
          name: q.name,
          tags: `${q.genre} · ${q.players} игроков · ${q.age} · ${q.duration}`,
          text: q.logline,
        })),
      }, sec()),
      make('features.rows', {
        title: 'И три режима на победу',
        items: MINECRAFT.modes.map((m) => ({
          image: I(m.img),
          alt: 'Режим «' + m.name + '»',
          title: `${m.name}. ${m.subtitle}`,
          text: `${m.logline}\n${m.teams}. Раунд: ${m.round}.`,
        })),
      }, sec()),

      // VR-игры.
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

      // Калькулятор тарифов: подбор по формату, гостям и времени.
      make('price.calc', {
        title: 'Калькулятор тарифов',
        note: 'Цена «от» указана за два часа, точную сумму посчитает менеджер',
      }, sec('calc')),

      // Статьи, вопросы и партнёры.
      make('blog.feed', {
        title: 'Статьи',
        lead: '',
        items: ARTICLES.map((a) => ({ date: dateText(a.date), title: a.title, text: a.text, url: a.url })),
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
        brandName: 'Astro VR',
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
      }, { cssClass: 's4-sec', anchor: 'contacts', padTop: 96, padBottom: 48, anim: 'none' }),
    ];

    const page = newPage('Главная', '');
    page.seo = { title: project.site.title, description: project.site.description };
    page.blocks = blocks;
    project.pages = [page];
    return project;
  },
};
