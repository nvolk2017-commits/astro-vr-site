// Шаблон «Клей (пластилин)» — вариант s7-clay, перенесён в блоки конструктора.
// Блоки: шапка, разделы с теми же текстами из ../shared/data.js и в том же порядке.
// Сцены с кодом (misc.scene), как в варианте: первый экран (текст шагает вместе с прокруткой,
// герой прыгает по плиткам), «Галактические каникулы» (четыре героя, восемь игр), холмы у границ разделов.
// Тексты, картинки и героя правьте в блоках. Тексты первого экрана и «Каникул» — в HTML сцен
// (панель «Контент», поле «HTML сцены»), игры и плитки собираются из ../shared/data.js при создании шаблона.
// Цвета и шрифты — только через переменные темы; стиль блоков — в theme.skinCss (классы s7-…).
import { BRAND, CLIENTS, FACTS, INCLUDED, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, ARTICLES, PARTNERS, FAQ } from '../../shared/data.js';
import { newProject, newBlock, newPage } from '../engine/model.js';

const E = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Волны из sprite варианта (symbol wave1–wave3, viewBox 0 0 1440 240)
const WAVE = {
  w1: 'M0 120C240 20 420 200 720 110S1200 20 1440 130V240H0Z',
  w2: 'M0 80C200 180 520 10 800 120S1260 200 1440 60V240H0Z',
  w3: 'M0 160C300 60 500 220 760 150S1180 80 1440 170V240H0Z',
};
const wave = (name, cls) => `<svg class="${cls}" viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path fill="currentColor" d="${WAVE[name]}"/></svg>`;

/* ================= Сцена 1: первый экран ================= */
function introHtml() {
  const tile = (i, c, inner) => `<div class="s7-tile s7-tile--icon" data-col="${i % 3}" style="--c: var(--s7-clay-${c})">${inner}</div>`;
  const fact = (i, c, k) => tile(i, c, `<b>${E(FACTS[k][0])}</b><span>${E(FACTS[k][1])}</span>`);
  const art = (i, c, g) => tile(i, c, `<img data-src="${E(g.thumb)}" alt="Игра «${E(g.name)}»" width="800" height="451">`);
  const stand = (i, c) => `<div class="s7-tile s7-tile--stand" data-stand="${i}" style="--c: var(--s7-clay-${c})"><i></i></div>`;
  // порядок плиток: факт, игра, факт, игра, факт, факт, три плитки-подставки под героя
  const games = KANIKULY.games;
  const tiles = [fact(0, 'a', 0), art(1, 'n', games[5]), fact(2, 'b', 1), art(3, 'n2', games[1]), fact(4, 'a', 2), fact(5, 'n', 3), stand(0, 'b'), stand(1, 'n2'), stand(2, 'a')].join('');
  const beads = FACTS.map(([v, l]) => `<div><dt>${E(v)}</dt><dd>${E(l)}</dd></div>`).join('');
  const incl = INCLUDED.map((t) => `<li>${E(t)}</li>`).join('');
  return `<div class="s7-intro">
  <div class="s7-intro__pin">
    <div class="s7-layers" aria-hidden="true">
      ${wave('w2', 's7-layer s7-layer--3')}
      ${wave('w1', 's7-layer s7-layer--2')}
      ${wave('w3', 's7-layer s7-layer--1')}
    </div>
    <div class="s7-intro__grid">
      <div class="s7-intro__text">
        <div class="s7-step is-on" data-step="0">
          <!-- Заголовок и вступление: меняйте текст здесь. Вступление берётся из BRAND.about в data.js -->
          <h1>Выездной <span class="s7-nb">VR-праздник</span></h1>
          <p class="s7-lead">${E(BRAND.about)}</p>
          <div class="s7-actions">
            <a class="s7-pillow s7-pillow--accent s7-pillow--big" href="#calc">Рассчитать праздник</a>
            <a class="s7-pillow s7-pillow--big" href="#trailer">Смотреть трейлер</a>
          </div>
        </div>
        <div class="s7-step" data-step="1">
          <h2>Хватит четырёх квадратных метров</h2>
          <p class="s7-lead">${E(FAQ[0][1])}</p>
          <dl class="s7-beadlist">${beads}</dl>
        </div>
        <div class="s7-step" data-step="2">
          <h2>Всё уже включено</h2>
          <ul class="s7-ticks">${incl}</ul>
          <p class="s7-clients">Нам доверяют: ${CLIENTS.map((c) => `<b>${E(c)}</b>`).join(', ')}</p>
        </div>
      </div>
      <div class="s7-pads">
        <div class="s7-pads__grid">${tiles}</div>
        <canvas class="s7-stage1" aria-hidden="true"></canvas>
        <img class="s7-fallback" data-src="m-cat-front.webp" alt="Кошка, герой «Галактических каникул»" width="472" height="1300">
      </div>
    </div>
    <ol class="s7-beads" aria-hidden="true"><li class="is-on"></li><li></li><li></li></ol>
  </div>
</div>`;
}

const INTRO_CSS = `
/* Первый экран (сцена с кодом): высота блока задаёт длину прокрутки, внутри закреплённый кадр. */
.s7-intro { position: relative; height: 330vh; font-family: var(--font-body); color: var(--c-ink); }
.s7-intro__pin { position: sticky; top: 0; height: 100vh; height: 100svh; padding: 88px 0 40px; overflow: clip; }
.s7-intro__grid { --tile: clamp(96px, min(14vw, (100svh - 216px) / 3.3), 200px); --gap: calc(var(--tile) * 0.1); position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 48px; width: min(1200px, 100% - 64px); height: 100%; margin-inline: auto; }
.s7-intro__text { display: grid; align-items: center; }
.s7-step { grid-area: 1 / 1; display: grid; gap: 20px; align-content: center; opacity: 0; transform: translateY(24px) scale(0.98); pointer-events: none; transition: opacity 0.35s ease, transform 0.6s var(--s7-spring); }
.s7-step.is-on { opacity: 1; transform: none; pointer-events: auto; }
.s7-step h1, .s7-step h2 { font-family: var(--font-head); font-weight: 700; letter-spacing: -0.01em; color: var(--c-ink); }
.s7-step h1 { font-size: clamp(32px, 4.6vw, 64px); line-height: 1.06; max-width: 13ch; }
.s7-step h2 { font-size: clamp(28px, 3.8vw, 52px); line-height: 1.1; max-width: 15ch; }
.s7-nb { white-space: nowrap; }
.s7-lead { color: var(--c-soft); font-size: 18px; max-width: 56ch; }
.s7-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; }
.s7-pillow { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 8px 20px; border: 0; border-radius: 22px; background: var(--s7-clay-n); color: var(--c-ink); font-family: var(--font-body); font-weight: 600; font-size: 15px; line-height: 1.2; text-decoration: none; text-align: center; box-shadow: var(--s7-clay-shadow-s); transition: transform 0.35s var(--s7-spring), box-shadow 0.2s ease; }
.s7-pillow:hover { transform: translateY(-2px); }
.s7-pillow:active { transform: translateY(2px) scale(0.97); box-shadow: var(--s7-clay-pressed); transition-duration: 0.08s; }
.s7-pillow--big { min-height: 56px; padding: 12px 28px; border-radius: 28px; font-size: 17px; }
.s7-pillow--accent { background: var(--c-accent); color: var(--c-on-accent); }
.s7-beadlist { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; max-width: 520px; }
.s7-beadlist > div { display: grid; gap: 2px; padding: 12px 16px; border-radius: 20px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow-s); }
.s7-beadlist dt { font-family: var(--font-head); font-weight: 700; font-size: 18px; }
.s7-beadlist dd { color: var(--c-soft); font-size: 14px; line-height: 1.35; }
.s7-ticks { display: grid; gap: 10px; max-width: 520px; }
.s7-ticks li { position: relative; padding-left: 36px; font-size: 17px; line-height: 1.35; }
.s7-ticks li::before { content: ""; position: absolute; left: 0; top: 0; width: 22px; height: 22px; border-radius: 50%; background: var(--c-accent); box-shadow: var(--s7-clay-shadow-s); }
.s7-ticks li::after { content: ""; position: absolute; left: 4px; top: 4px; width: 14px; height: 14px; background: var(--c-on-accent); -webkit-mask: var(--s7-ico-check) center / contain no-repeat; mask: var(--s7-ico-check) center / contain no-repeat; }
.s7-clients { color: var(--c-soft); font-size: 15px; max-width: 52ch; }
.s7-clients b { color: var(--c-ink); font-weight: 600; }

.s7-pads { position: relative; width: calc(var(--tile) * 3 + var(--gap) * 2); }
.s7-pads__grid { display: grid; grid-template-columns: repeat(3, var(--tile)); gap: var(--gap); }
.s7-tile { position: relative; display: grid; place-items: center; align-content: center; gap: 4px; width: var(--tile); aspect-ratio: 1; padding: 8%; border-radius: calc(var(--tile) * 0.26); background: var(--c, var(--s7-clay-n)); box-shadow: var(--s7-clay-shadow); text-align: center; transform: scale(calc(1 - var(--sq, 0))); opacity: calc(1 - var(--sq, 0) * 1.4); }
.s7-tile b { font-family: var(--font-head); font-weight: 700; font-size: max(15px, calc(var(--tile) * 0.14)); line-height: 1.05; text-wrap: balance; }
.s7-tile span { font-size: max(11px, calc(var(--tile) * 0.075)); line-height: 1.2; text-wrap: balance; }
.s7-tile--icon img { width: 100%; height: 100%; object-fit: cover; border-radius: calc(var(--tile) * 0.2); }
.s7-tile--icon:has(img)  { padding: 7%; }
.s7-tile--icon:has(img)::after { content: ""; position: absolute; inset: 7%; border-radius: calc(var(--tile) * 0.2); box-shadow: var(--s7-clay-groove); pointer-events: none; }
.s7-tile--stand { transform: none; opacity: 1; transition: transform 0.5s var(--s7-spring), box-shadow 0.25s ease; }
.s7-tile--stand i { position: absolute; left: 20%; right: 20%; top: 50%; height: 26%; border-radius: 50%; background: color-mix(in oklab, var(--c) 86%, var(--c-ink)); box-shadow: var(--s7-clay-groove); transition: transform 0.4s var(--s7-spring); }
.s7-tile--stand.is-pressed { transform: translateY(3%) scale(0.95); box-shadow: var(--s7-clay-pressed); }
.s7-tile--stand.is-pressed i { transform: scale(1.12); }
.s7-stage1 { max-width: none; position: absolute; left: calc(var(--tile) * -0.5); top: calc(var(--tile) * -0.7); width: calc(100% + var(--tile)); height: calc(100% + var(--tile) * 0.7); pointer-events: none; }
.s7-fallback { display: block; position: absolute; left: 50%; bottom: calc(var(--tile) * 0.36); width: auto; height: calc(var(--tile) * 2.3); max-width: none; transform: translateX(-50%); pointer-events: none; }
.s7-intro.is-3d .s7-fallback { display: none; }
.s7-intro.is-no3d .s7-stage1 { display: none; }

.s7-beads { position: absolute; left: 50%; bottom: 16px; z-index: 3; display: flex; gap: 8px; padding: 6px 8px; border-radius: 16px; background: var(--s7-groove); box-shadow: var(--s7-clay-groove); transform: translateX(-50%); }
.s7-beads li { width: 12px; height: 12px; border-radius: 50%; background: transparent; transition: background 0.3s ease, box-shadow 0.3s ease, transform 0.4s var(--s7-spring); }
.s7-beads li.is-on { background: var(--c-accent); box-shadow: var(--s7-clay-shadow-s); transform: scale(1.15); }

/* слоёные холмы у нижнего края первого экрана */
.s7-layers { position: absolute; inset: auto 0 0 0; height: 46%; z-index: 0; }
.s7-layer { position: absolute; left: 0; bottom: -2px; width: 100%; filter: drop-shadow(0 -8px 12px color-mix(in srgb, var(--c-ink) 16%, transparent)); will-change: transform; }
.s7-layer--3 { height: 100%; color: var(--s7-clay-b); transform: translateY(calc(var(--lp, 0) * -48px)); }
.s7-layer--2 { height: 76%; color: var(--s7-hill-mid); transform: translateY(calc(var(--lp, 0) * -16px)); }
.s7-layer--1 { height: 52%; color: var(--s7-clay-a); transform: translateY(calc(var(--lp, 0) * 24px)); }

/* без движения: все шаги видны сразу, без закрепления */
.s7-intro.is-static { height: auto; }
.s7-intro.is-static .s7-intro__pin { position: relative; height: auto; }
.s7-intro.is-static .s7-intro__grid { align-items: start; }
.s7-intro.is-static .s7-intro__text { gap: 48px; }
.s7-intro.is-static .s7-step { grid-area: auto; opacity: 1; transform: none; pointer-events: auto; }
.s7-intro.is-static .s7-beads { display: none; }

@media (max-width: 1340px) { .s7-intro__grid { gap: 32px; } }
@media (max-width: 900px) {
  .s7-intro { height: 300vh; }
  .s7-intro__pin { padding: 84px 0 64px; }
  .s7-intro__grid { --tile: clamp(72px, min(27vw, (100svh - 440px) / 3.3), 132px); grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto; align-content: center; align-items: start; gap: 16px; width: calc(100% - 32px); }
  .s7-intro__text { align-items: start; }
  .s7-step { gap: 12px; align-content: start; }
  .s7-step h1, .s7-step h2 { font-size: clamp(26px, 7.6vw, 34px); max-width: none; }
  .s7-pads { justify-self: center; }
  .s7-beads { display: none; }
  .s7-beadlist { gap: 8px; }
  .s7-beadlist > div { padding: 8px 12px; border-radius: 16px; }
  .s7-beadlist dt { font-size: 15px; }
  .s7-beadlist dd { font-size: 13px; }
  .s7-ticks { gap: 6px; }
  .s7-ticks li { font-size: 15px; padding-left: 32px; }
  .s7-clients { font-size: 13px; }
  .s7-pillow--big { min-height: 52px; padding: 10px 22px; font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .s7-pillow:hover { transform: none; }
}
`;

const INTRO_JS_IMPORTS = "import { onScroll, refresh, absTop, clamp, easeInOut, reduced } from '../shared/scroll.js';\n";
// Первый экран: прогресс прокрутки двигает шаги текста, маршрут героя по плиткам и сплющивание плиток.
// Герой — настоящий 3D (hero3d.js); без WebGL остаётся картинка.
async function sceneIntro() {
  const intro = root.querySelector('.s7-intro');
  const c1 = root.querySelector('.s7-stage1');
  const stands = Array.from(root.querySelectorAll('.s7-tile--stand'));
  const iconTiles = Array.from(root.querySelectorAll('.s7-tile--icon'));
  const steps = Array.from(root.querySelectorAll('.s7-step'));
  const beads = Array.from(root.querySelectorAll('.s7-beads li'));
  // картинки ставим из кода: так адрес верен и на холсте, и после выгрузки
  root.querySelectorAll('[data-src]').forEach((el) => { el.setAttribute('src', '../shared/img/' + el.getAttribute('data-src')); });
  if (reduced) { intro.classList.add('is-static'); steps.forEach((s) => s.classList.add('is-on')); }

  const FOV = 18, DIST = 8, HALF = DIST * Math.tan((FOV / 2) * Math.PI / 180);
  const ROUTE = [1, 2, 0], REST_YAW = [-0.3, -0.35, 0.3];
  const HOP = [[0.2, 0.38], [0.52, 0.7]], SPIN = [0.8, 0.98];
  let g = null, hero = null, stage = null, lastStep = -1, lastOn = -2;

  function measure() {
    const W = c1.clientWidth, H = c1.clientHeight;
    if (!W || !H || !stands[0]) { g = null; return; }
    const unit = H / (2 * HALF);
    const t = stands[0].offsetWidth;
    const at = (el) => ({ x: (el.offsetLeft + t / 2 - c1.offsetLeft - W / 2) / unit, y: (H - (el.offsetTop + t * 0.63 - c1.offsetTop)) / unit });
    g = {
      unit, W, pitch: stands.length > 1 ? stands[1].offsetLeft - stands[0].offsetLeft : t,
      stands: stands.map(at), scale: (t * 2.3) / unit, arc: (t * 0.42) / unit,
      cols: iconTiles.map((el) => el.offsetLeft + t / 2),
    };
  }

  function frame(p) {
    const step = p < 0.29 ? 0 : p < 0.61 ? 1 : 2;
    if (step !== lastStep) {
      lastStep = step;
      steps.forEach((s, i) => s.classList.toggle('is-on', reduced || i === step));
      beads.forEach((b, i) => b.classList.toggle('is-on', i === step));
    }
    intro.style.setProperty('--lp', p.toFixed(3));
    if (!g) return;
    let seg = 0, u = 0;
    if (p >= HOP[1][1]) seg = 2;
    else if (p >= HOP[1][0]) { seg = 1; u = (p - HOP[1][0]) / (HOP[1][1] - HOP[1][0]); }
    else if (p >= HOP[0][1]) seg = 1;
    else if (p >= HOP[0][0]) { seg = 0; u = (p - HOP[0][0]) / (HOP[0][1] - HOP[0][0]); }
    const a = g.stands[ROUTE[seg]], b = g.stands[ROUTE[Math.min(2, seg + 1)]];
    const e = easeInOut(u), far = Math.abs(ROUTE[Math.min(2, seg + 1)] - ROUTE[seg]);
    const x = a.x + (b.x - a.x) * e;
    const y = a.y + (b.y - a.y) * e + Math.sin(Math.PI * u) * g.arc * (far > 1 ? 1.5 : 1);
    let yaw = REST_YAW[seg] + (REST_YAW[Math.min(2, seg + 1)] - REST_YAW[seg]) * e + Math.sin(Math.PI * u) * (b.x > a.x ? 1 : -1) * 0.95;
    if (seg === 2) yaw += Math.PI * 2 * easeInOut(clamp((p - SPIN[0]) / (SPIN[1] - SPIN[0])));
    const on = u > 0.06 && u < 0.94 ? -1 : ROUTE[u >= 0.94 ? Math.min(2, seg + 1) : seg];
    if (on !== lastOn) { lastOn = on; stands.forEach((s, i) => s.classList.toggle('is-pressed', i === on)); }
    // плитки над героем сплющиваются и уходят, как пластилин под пальцем
    const hx = x * g.unit + g.W / 2 + c1.offsetLeft;
    iconTiles.forEach((el, i) => {
      const d = Math.abs(hx - g.cols[i]) / g.pitch;
      const sq = easeInOut(clamp(1 - (d - 0.22) / 0.5));
      if (Math.abs((el._sq || 0) - sq) > 0.004) { el._sq = sq; el.style.setProperty('--sq', sq.toFixed(3)); }
    });
    if (hero) {
      Object.assign(hero, { x, y, yaw, walk: u, scale: g.scale, tilt: 0.08 });
      stage.touch();
    }
  }

  function webgl() {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (err) { return false; }
  }

  measure();
  try {
    if (!webgl()) throw new Error('нет WebGL');
    const { HeroStage } = await import('../shared/hero3d.js');
    const rim = getComputedStyle(root).getPropertyValue('--c-accent').trim() || '#7b5cff';
    stage = new HeroStage(c1, { fov: FOV, distance: DIST, camY: HALF, lookY: HALF, shadow: false, rim });
    hero = await stage.add('cat', { visible: true });
    intro.classList.add('is-3d');
    measure();
    refresh();
  } catch (err) {
    intro.classList.add('is-no3d');
  }
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); refresh(); }, 120); });
  onScroll((y, vh) => {
    const p = reduced ? 0 : clamp((y - absTop(intro)) / Math.max(1, intro.offsetHeight - vh));
    frame(p);
  });
}

/* ================= Сцена 2: «Галактические каникулы» ================= */
function crewHtml() {
  const games = KANIKULY.games;
  const cards = games.map((g, i) => `<article class="s7-gcard${i === 0 ? ' is-on' : ''}" data-i="${i}">
          <div class="s7-framed"><img data-src="${E(g.img)}" alt="Игра «${E(g.name)}»" width="1600" height="901"></div>
          <div class="s7-gcard__head"><span class="s7-gcard__no">${E(g.no)}</span><div><h3>${E(g.name)}</h3><p class="s7-gcard__place">${E(g.place)} · играет ${E(HEROES[i % 4].name)}</p></div></div>
          <p class="s7-gcard__rule">${E(g.rule)}</p>
          <dl><div><dt>Навык</dt><dd>${E(g.skill)}</dd></div><div><dt>Сюрприз</dt><dd>${E(g.twist)}</dd></div></dl>
        </article>`).join('');
  const dots = games.map((g, i) => `<li><button type="button" data-i="${i}"${i === 0 ? ' aria-current="true"' : ''} aria-label="Игра ${i + 1}: ${E(g.name)}">${i + 1}</button></li>`).join('');
  const pads = HEROES.map((h) => `<div class="s7-pad" data-hero="${h.id}"><i></i><img data-src="${E(h.art.front)}" alt="" width="472" height="1300"><span>${E(h.name)}</span></div>`).join('');
  return `<div class="s7-crew">
  <div class="s7-crew__pin">
    <div class="s7-crew__grid">
      <div class="s7-crew__info">
        <!-- Заголовок и вступление раздела. Восемь игр — из ../shared/data.js (KANIKULY.games) -->
        <h2>${E(KANIKULY.title)}</h2>
        <p class="s7-crew__lead">${E(KANIKULY.lead)}</p>
        <div class="s7-gcards">${cards}</div>
        <ol class="s7-gdots" aria-label="Восемь игр «Галактических каникул»">${dots}</ol>
      </div>
      <div class="s7-crew__pads">
        <div class="s7-crew__row">${pads}</div>
        <canvas class="s7-stage2" aria-hidden="true"></canvas>
      </div>
    </div>
  </div>
</div>`;
}

const CREW_CSS = `
/* «Галактические каникулы» (сцена с кодом): прокрутка выбирает игру, герои по очереди прыгают на своих плитках. */
.s7-crew { position: relative; height: 560vh; font-family: var(--font-body); color: var(--c-ink); }
.s7-crew__pin { position: sticky; top: 0; height: 100vh; height: 100svh; padding: 88px 0 24px; overflow: clip; }
.s7-crew__grid { --pad: clamp(72px, min(11vw, (100svh - 168px) / 3.5), 172px); display: grid; grid-template-columns: minmax(0, 460px) auto; justify-content: space-between; align-items: center; gap: 40px; width: min(1200px, 100% - 64px); height: 100%; margin-inline: auto; }
.s7-crew__info { display: grid; gap: 16px; align-content: center; }
.s7-crew__info h2 { font-family: var(--font-head); font-weight: 700; font-size: clamp(26px, 3vw, 40px); line-height: 1.1; letter-spacing: -0.01em; color: var(--c-ink); }
.s7-crew__lead { color: var(--c-soft); font-size: 16px; max-width: 56ch; }
.s7-gcards { display: grid; }
.s7-gcard { display: none; gap: 8px; padding: 12px 12px 20px; border-radius: 32px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow); }
.s7-gcard.is-on { display: grid; }
.s7-gcard.is-swap { animation: s7-puff 0.5s var(--s7-spring); }
@keyframes s7-puff { from { transform: scale(0.95); } to { transform: none; } }
.s7-framed { position: relative; overflow: hidden; border-radius: 24px; background: var(--s7-groove); aspect-ratio: 2 / 1; max-height: 24svh; }
.s7-framed img { width: 100%; height: 100%; object-fit: cover; }
.s7-framed::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: var(--s7-clay-groove); pointer-events: none; }
.s7-gcard__head { display: flex; align-items: center; gap: 12px; padding: 4px 8px 0; }
.s7-gcard__no { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--c-accent); color: var(--c-on-accent); font-family: var(--font-head); font-weight: 700; font-size: 13px; box-shadow: var(--s7-clay-shadow-s); }
.s7-gcard h3 { font-family: var(--font-head); font-weight: 700; font-size: 20px; line-height: 1.2; color: var(--c-ink); }
.s7-gcard__place { color: var(--c-soft); font-size: 14px; }
.s7-gcard__rule { min-height: 4.2em; padding-inline: 8px; font-size: 16px; line-height: 1.4; }
.s7-gcard dl { display: flex; flex-wrap: wrap; gap: 8px; padding-inline: 8px; }
.s7-gcard dl > div { display: flex; gap: 8px; padding: 6px 12px; border-radius: 14px; background: var(--s7-groove); box-shadow: var(--s7-clay-groove); font-size: 14px; }
.s7-gcard dt { color: var(--c-soft); }
.s7-gcard dd { font-weight: 600; }
.s7-gdots { display: flex; flex-wrap: wrap; gap: 8px; }
.s7-gdots button { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%; background: var(--s7-groove); color: var(--c-ink); font: inherit; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; box-shadow: var(--s7-clay-groove); transition: transform 0.4s var(--s7-spring), background 0.2s ease, box-shadow 0.2s ease; cursor: pointer; }
.s7-gdots button[aria-current="true"] { background: var(--c-accent); color: var(--c-on-accent); box-shadow: var(--s7-clay-shadow-s); transform: scale(1.12); }
.s7-crew__pads { position: relative; padding-top: calc(var(--pad) * 2.15); }
.s7-crew__row { display: grid; grid-template-columns: repeat(4, var(--pad)); gap: calc(var(--pad) * 0.12); }
.s7-pad { position: relative; display: grid; align-items: end; justify-items: center; width: var(--pad); aspect-ratio: 1; padding-bottom: 10%; border-radius: calc(var(--pad) * 0.26); background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow); transition: transform 0.5s var(--s7-spring), box-shadow 0.25s ease; }
.s7-pad:nth-child(1) { background: var(--s7-clay-a); }
.s7-pad:nth-child(2) { background: var(--s7-clay-n2); }
.s7-pad:nth-child(3) { background: var(--s7-clay-b); }
.s7-pad:nth-child(4) { background: var(--s7-clay-n); }
.s7-pad i { position: absolute; left: 18%; right: 18%; top: 34%; height: 26%; border-radius: 50%; background: color-mix(in oklab, var(--c-ink) 14%, transparent); box-shadow: var(--s7-clay-groove); }
.s7-pad span { position: relative; font-size: max(11px, calc(var(--pad) * 0.085)); font-weight: 600; line-height: 1.1; text-align: center; }
.s7-pad.is-air { transform: translateY(-3%) scale(1.04); }
.s7-pad.is-hit { transform: translateY(3%) scale(0.95); box-shadow: var(--s7-clay-pressed); }
.s7-pad img { display: block; position: absolute; left: 50%; bottom: 52%; height: calc(var(--pad) * 2.1); width: auto; max-width: none; transform: translateX(-50%); pointer-events: none; }
.s7-crew.is-3d .s7-pad img { display: none; }
.s7-crew.is-no3d .s7-stage2 { display: none; }
.s7-stage2 { max-width: none; position: absolute; left: calc(var(--pad) * -0.3); top: calc(var(--pad) * -0.5); width: calc(100% + var(--pad) * 0.6); height: calc(100% + var(--pad) * 0.5); pointer-events: none; }
.s7-crew.is-static { height: auto; }
.s7-crew.is-static .s7-crew__pin { position: relative; height: auto; padding-bottom: 48px; }
@media (max-width: 1100px) { .s7-crew__pin { padding-top: 96px; } }
@media (max-height: 800px) and (min-width: 901px) { .s7-crew__lead { display: none; } }
@media (max-width: 900px) {
  .s7-crew { height: 520vh; }
  .s7-crew__pin { padding: 80px 0 64px; }
  .s7-crew__grid { --pad: clamp(60px, min(20.5vw, (100svh - 560px) / 3.2), 96px); grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; align-items: start; gap: 8px; width: calc(100% - 32px); }
  .s7-crew__info { gap: 10px; align-content: start; }
  .s7-crew__lead { display: none; }
  .s7-crew__info h2 { font-size: clamp(17px, 5.4vw, 22px); white-space: nowrap; }
  .s7-gcard { padding: 8px 8px 12px; border-radius: 24px; gap: 6px; }
  .s7-framed { aspect-ratio: auto; height: clamp(80px, 15svh, 160px); max-height: none; border-radius: 18px; }
  .s7-gcard__no { width: 32px; height: 32px; font-size: 12px; }
  .s7-gcard h3 { font-size: 17px; }
  .s7-gcard__rule { min-height: 4.2em; font-size: 14px; }
  .s7-gcard dl > div { padding: 4px 10px; font-size: 13px; }
  .s7-gdots { gap: 6px; }
  .s7-gdots button { width: 32px; height: 32px; }
  .s7-crew__pads { justify-self: center; }
  .s7-pad span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
}
@media (max-width: 900px) and (max-height: 720px) { .s7-gcard dl { display: none; } }
`;

const CREW_JS_IMPORTS = "import { onScroll, refresh, absTop, clamp, easeInOut, reduced } from '../shared/scroll.js';\n";
// «Галактические каникулы»: прокрутка переключает игру (восемь карточек) и прыжок героя (четыре героя).
async function sceneCrew() {
  const crew = root.querySelector('.s7-crew');
  const c2 = root.querySelector('.s7-stage2');
  const pads = Array.from(root.querySelectorAll('.s7-pad'));
  const cards = Array.from(root.querySelectorAll('.s7-gcard'));
  const dotList = Array.from(root.querySelectorAll('.s7-gdots button'));
  root.querySelectorAll('[data-src]').forEach((el) => { el.setAttribute('src', '../shared/img/' + el.getAttribute('data-src')); });
  if (reduced) crew.classList.add('is-static');
  const CREW_YAW = [0.35, 0.14, -0.14, -0.35];
  const FOV = 18, DIST = 8, HALF = DIST * Math.tan((FOV / 2) * Math.PI / 180);
  let g2 = null, heroes = [], stage = null, lastGame = -1, shownGame = -1;

  function measure() {
    const W = c2.clientWidth, H = c2.clientHeight;
    if (!W || !H || !pads[0]) { g2 = null; return; }
    const unit = H / (2 * HALF);
    const t = pads[0].offsetWidth;
    g2 = {
      unit, scale: (t * 2.18) / unit, arc: (t * 0.34) / unit,
      at: pads.map((el) => ({ x: (el.offsetLeft + t / 2 - c2.offsetLeft - W / 2) / unit, y: (H - (el.offsetTop + t * 0.47 - c2.offsetTop)) / unit })),
    };
  }

  function showGame(i) {
    if (i === shownGame) return;
    shownGame = i;
    cards.forEach((c, k) => c.classList.toggle('is-on', k === i));
    const card = cards[i];
    card.classList.remove('is-swap'); void card.offsetWidth; card.classList.add('is-swap');
    dotList.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }

  function frame(q) {
    const step = Math.min(7, Math.floor(q * 8)), f = clamp(q * 8 - step);
    if (!reduced && step !== lastGame) { lastGame = step; showGame(step); }
    const active = reduced ? -1 : step % 4;
    const t = clamp(f / 0.55), air = t > 0.04 && t < 0.96;
    pads.forEach((el, k) => {
      const state = k !== active ? '' : air ? 'air' : f >= 0.52 && f < 0.8 ? 'hit' : '';
      if (el._st !== state) { el._st = state; el.classList.toggle('is-air', state === 'air'); el.classList.toggle('is-hit', state === 'hit'); }
    });
    if (!g2 || !heroes.length) return;
    heroes.forEach((h, k) => {
      const at = g2.at[k], on = k === active;
      h.x = at.x;
      h.y = at.y + (on ? Math.sin(Math.PI * t) * g2.arc : 0);
      h.yaw = CREW_YAW[k] + (on ? Math.PI * 2 * easeInOut(clamp((f - 0.04) / 0.72)) : 0);
      h.walk = on ? f : 0;
      h.scale = g2.scale;
      h.tilt = 0.08;
    });
    stage.touch();
  }

  function webgl() {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (err) { return false; }
  }

  showGame(0);
  measure();
  // кнопки с номерами игр: прокрутка к нужной игре
  root.querySelector('.s7-gdots').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = Number(b.getAttribute('data-i'));
    if (reduced) return showGame(i);
    const top = absTop(crew), range = crew.offsetHeight - innerHeight;
    scrollTo({ top: top + ((i + 0.35) / 8) * range, behavior: 'smooth' });
  });

  setTimeout(async () => {
    if (!webgl()) { crew.classList.add('is-no3d'); return; }
    try {
      const { HeroStage } = await import('../shared/hero3d.js');
      const rim = getComputedStyle(root).getPropertyValue('--c-accent').trim() || '#7b5cff';
      stage = new HeroStage(c2, { fov: FOV, distance: DIST, camY: HALF, lookY: HALF, shadow: false, rim });
      stage.setRim(rim, 1.4);
      heroes = await Promise.all(pads.map((el) => stage.add(el.getAttribute('data-hero'), {})));
      crew.classList.add('is-3d');
      measure();
      refresh();
    } catch (err) {
      crew.classList.add('is-no3d');
      console.warn('Герои «Каникул» не загрузились', err);
    }
  }, 400);

  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); refresh(); }, 120); });
  onScroll((y, vh) => {
    const q = reduced ? 0 : clamp((y - absTop(crew)) / Math.max(1, crew.offsetHeight - vh));
    frame(q);
  });
}

/* ================= Холмы на границе разделов ================= */
const HILL_CSS = `
/* Холмы на границе разделов (сцена с кодом): поднимаются при прокрутке, цвет переднего холма — фон следующего раздела. */
.s7-hills { position: relative; height: clamp(80px, 10vw, 144px); overflow: clip; font-family: var(--font-body); }
.s7-hill { position: absolute; left: 0; bottom: -2px; width: 100%; filter: drop-shadow(0 -8px 12px color-mix(in srgb, var(--c-ink) 16%, transparent)); will-change: transform; }
.s7-hill--3 { height: 100%; color: var(--s7-clay-b); transform: translateY(calc((1 - var(--hp, 1)) * 56px)); }
.s7-hill--2 { height: 80%; color: var(--s7-hill-mid); transform: translateY(calc((1 - var(--hp, 1)) * 32px)); }
.s7-hill--1 { height: 58%; color: var(--front, var(--c-bg)); }
@media (prefers-reduced-motion: reduce) { .s7-hill { transform: none !important; } }
`;

const HILL_JS_IMPORTS = "import { onScroll, absTop, clamp, reduced } from '../shared/scroll.js';\n";
// Холм поднимается, когда его край входит в окно: прогресс от 0 до 1 пишем в --hp.
function sceneHills() {
  const el = root.querySelector('.s7-hills');
  if (!el || reduced) return;
  onScroll((y, vh) => {
    const hp = clamp((y + vh - absTop(el)) / (vh * 0.5));
    el.style.setProperty('--hp', hp.toFixed(3));
  });
}

// Холмы: порядок волн и цвет переднего холма — как в варианте для каждой границы
function hillsHtml(names, front) {
  return `<div class="s7-hills" style="--front: ${front}">
  ${wave(names[0], 's7-hill s7-hill--3')}
  ${wave(names[1], 's7-hill s7-hill--2')}
  ${wave(names[2], 's7-hill s7-hill--1')}
</div>`;
}

/* ================= Сборка страницы ================= */
const ASTRO_WORLD_TEXT = (w) => [w.logline, ...w.facts.map(([k, v]) => `${k}: ${v}`)].join('\n');

function buildPage() {
  const B = [];
  const box = (extra) => ({ anim: 'up', width: 'container', padTop: 0, padBottom: 0, ...extra });
  const add = (type, props, extra = {}) => B.push(newBlock(type, { props, box: box(extra) }));
  const head = (title, sub, extra = {}) => add('base.heading', { eyebrow: '', title, subtitle: sub || '', size: 'l' }, { padTop: 96, padBottom: 24, ...extra });
  const sub = (title, extra = {}) => add('base.heading', { eyebrow: '', title, subtitle: '', size: 'm' }, { padTop: 48, padBottom: 24, ...extra });
  const scene = (html, css, imports, fn, note, extra = {}) => B.push(newBlock('misc.scene', {
    props: { html, css, js: imports + '(' + fn.toString() + ')();\n', minHeight: 0, note },
    box: { anim: 'none', width: 'full', padTop: 0, padBottom: 0, ...extra },
  }));
  const hills = (names, front, cls, extra = {}) => scene(
    hillsHtml(names, front), HILL_CSS, HILL_JS_IMPORTS, sceneHills,
    'Холмы на границе разделов: поднимаются при прокрутке',
    { cssClass: `s7-hill-sec ${cls}`.trim(), padTop: 48, padBottom: 0, ...extra },
  );

  // шапка сайта: логотип, пункты меню, телефон, кнопка
  B.push(newBlock('nav.bar', {
    props: {
      logo: BRAND.name, logoImage: '', logoHref: '#top',
      links: [
        { label: 'ASTRO Games', href: '#astro-games', target: '' },
        { label: 'Майнкрафт VR', href: '#minecraft', target: '' },
        { label: 'VR-игры', href: '#vr-games', target: '' },
        { label: 'Товары', href: '#products', target: '' },
        { label: 'Калькулятор', href: '#calc', target: '' },
        { label: 'Статьи', href: '#articles', target: '' },
      ],
      phone: BRAND.phone, phoneHref: BRAND.phoneHref,
      cta: { text: 'Рассчитать праздник', href: '#calc' }, sticky: true,
    },
    box: { anim: 'none', width: 'wide', padTop: 0, padBottom: 0, cssClass: 's7-nav' },
  }));

  // 1. Первый экран (сцена)
  scene(introHtml(), INTRO_CSS, INTRO_JS_IMPORTS, sceneIntro,
    'Первый экран варианта «Пластилин»: текст, плитки и герой. Тексты — в HTML сцены, плитки — из data.js',
    { cssClass: 's7-pin', anchor: 'top' });

  // 2. ASTRO Games
  head('ASTRO Games', ASTRO_GAMES.lead, { anchor: 'astro-games' });
  add('features.numbers', { title: '', items: ASTRO_GAMES.facts.map(([k, v]) => ({ value: v, text: k })) }, { padTop: 24, padBottom: 24, anim: 'zoom' });
  add('cards.grid', { title: '', lead: '', items: ASTRO_GAMES.worlds.map((w) => ({
    img: '../shared/img/' + w.img, name: w.name, tags: w.genre, text: ASTRO_WORLD_TEXT(w),
  })) }, { padTop: 24, padBottom: 24, anim: 'zoom' });
  add('cards.list', { title: '', lead: '', note: '', items: ASTRO_GAMES.formats.map(([name, genre]) => ({ name, genre })) }, { padTop: 24, padBottom: 0, anim: 'zoom' });

  // 3. «Галактические каникулы» (сцена: четыре героя, восемь игр)
  scene(crewHtml(), CREW_CSS, CREW_JS_IMPORTS, sceneCrew,
    'Галактические каникулы: прокрутка выбирает игру и героя. Восемь игр — из KANIKULY.games в data.js',
    { cssClass: 's7-pin', anchor: 'kanikuly' });

  // 4. Трейлер
  add('astro.trailer', {
    title: 'Трейлер за одну минуту',
    lead: 'Семья надевает шлемы, становится героями и проходит все восемь игр. Ролик со звуком',
    video: '../shared/video/' + KANIKULY.trailer.video,
    poster: '../shared/img/' + KANIKULY.trailer.poster,
    button: 'Смотреть со звуком',
    caption: 'Трейлер, ' + KANIKULY.trailer.seconds + ' секунд, со звуком',
  }, { padTop: 96, padBottom: 24, anchor: 'trailer', anim: 'up' });
  add('features.numbers', { title: '', items: KANIKULY.facts.map(([value, text]) => ({ value, text })) }, { padTop: 24, padBottom: 0, anim: 'zoom' });
  hills(['w1', 'w2', 'w3'], 'var(--s7-band-1)', '', {});

  // 5. Майнкрафт VR (фон раздела — s7-band1)
  const band1 = 's7-band1';
  head('Майнкрафт VR', MINECRAFT.lead, { anchor: 'minecraft', cssClass: band1 });
  add('media.image', {
    src: '../shared/img/' + MINECRAFT.hero, alt: 'Игроки в шлемах в мире Майнкрафт VR', caption: '',
    ratio: '16/9', fit: 'cover', position: 'center', size: 'full', rounded: true, link: '',
  }, { padTop: 24, padBottom: 24, cssClass: band1 });
  add('features.numbers', { title: '', items: MINECRAFT.facts.map(([k, v]) => ({ value: v, text: k })) }, { padTop: 0, padBottom: 24, anim: 'zoom', cssClass: band1 });
  sub('Семь сюжетных квестов', { cssClass: band1 });
  add('cards.tabs', { title: '', lead: '', items: MINECRAFT.quests.map((q) => ({
    tab: q.name, img: '../shared/img/' + q.img, name: q.name,
    tags: `${q.players} игроков · ${q.age} · ${q.duration}`, text: q.logline,
  })) }, { padTop: 0, padBottom: 24, anim: 'zoom', cssClass: band1 });
  sub('Три соревновательных режима', { cssClass: band1 });
  add('cards.grid', { title: '', lead: '', items: MINECRAFT.modes.map((m) => ({
    img: '../shared/img/' + m.img, name: `${m.name} · ${m.subtitle}`, tags: `${m.genre} · ${m.round}`,
    text: `${m.logline}\n${m.teams}. Раунд: ${m.round}`,
  })) }, { padTop: 0, padBottom: 0, anim: 'zoom', cssClass: band1 });
  hills(['w3', 'w1', 'w2'], 'var(--c-bg)', band1, {});

  // 6. VR-игры
  head('VR-игры', VR_GAMES.lead, { anchor: 'vr-games' });
  if (VR_GAMES.draft) add('text.note', { kind: 'warn', icon: 'info', title: 'Черновик', text: VR_GAMES.draftNote }, { padTop: 0, padBottom: 24 });
  add('cards.list', { title: '', lead: '', note: '', items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })) }, { padTop: 0, padBottom: 0, anim: 'zoom' });

  // 7. Товары: по группам, каждая группа — отдельный блок с заголовком
  head('Товары', PRODUCTS.lead, { anchor: 'products', padBottom: 0 });
  PRODUCTS.groups.forEach((g, gi) => {
    add('shop.products', { title: g.name, lead: '', items: g.items.map((p) => ({
      group: '', img: p.img ? '../shared/img/' + p.img : '', name: p.name, text: p.text, price: p.price,
      buttonText: 'Узнать цену в Telegram',
      href: BRAND.telegram + '?text=' + encodeURIComponent('Здравствуйте. Подскажите цену: ' + p.name),
    })) }, { padTop: gi === 0 ? 48 : 24, padBottom: 0, anim: 'zoom' });
  });
  hills(['w2', 'w3', 'w1'], 'var(--s7-band-2)', '', {});

  // 8. Калькулятор и тарифы (фон раздела — s7-band2)
  const band2 = 's7-band2';
  head('Калькулятор тарифов', 'Четыре ответа, и калькулятор подберёт тариф. Цена «от» указана за два часа, точную сумму посчитает менеджер', { anchor: 'calc', cssClass: band2, padBottom: 24 });
  add('price.calc', {
    title: '', lead: '', labelType: 'Формат', labelGuests: 'Гостей', labelHours: 'Сколько часов',
    labelProgram: 'Программа', note: 'Точную сумму посчитает менеджер', ctaText: 'Отправить расчёт в Telegram',
  }, { padTop: 0, padBottom: 24, anim: 'zoom', cssClass: band2 });
  add('price.plans', {
    title: 'Все тарифы, минимум два часа', lead: '', note: 'Минимум ' + TARIFFS.minHours + ' часа',
    items: [
      ...TARIFFS.birthday.map((t) => ({ kind: 'День рождения', name: t.name, from: t.from, tagline: t.tagline, features: t.features.join('\n'), hit: !!t.hit, buttonText: 'Выбрать', href: BRAND.telegram })),
      ...TARIFFS.corporate.map((t) => ({ kind: 'Корпоратив', name: t.name, from: t.from, tagline: t.tagline, features: t.features.join('\n'), hit: !!t.hit, buttonText: 'Выбрать', href: BRAND.telegram })),
    ],
  }, { padTop: 0, padBottom: 0, anim: 'zoom', cssClass: band2 });
  hills(['w1', 'w3', 'w2'], 'var(--c-bg)', band2, {});

  // 9. Статьи, вопросы, агентствам
  head('Статьи', 'Разбираем, как устроен VR и как выбрать формат для праздника', { anchor: 'articles' });
  add('blog.feed', { title: '', lead: '', items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })) }, { padTop: 0, padBottom: 24, anim: 'zoom' });
  add('fun.faq', { title: 'Частые вопросы', items: FAQ.map(([question, answer]) => ({ question, answer })), openFirst: false, single: true }, { padTop: 48, padBottom: 24 });
  add('cta.band', {
    title: PARTNERS.title, text: PARTNERS.text,
    buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'outline', target: '_blank' }],
  }, { padTop: 0, padBottom: 0 });
  hills(['w3', 'w2', 'w1'], 'var(--s7-clay-a)', 's7-foot', {});

  // 10. Подвал (фон — s7-foot)
  const foot = 's7-foot';
  head(BRAND.slogan, '', { cssClass: foot, padTop: 48, padBottom: 0 });
  add('base.buttons', { items: [
    { text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' },
    { text: 'Telegram', href: BRAND.telegram, kind: 'outline', target: '_blank' },
    { text: 'MAX', href: BRAND.max, kind: 'outline', target: '_blank' },
    { text: BRAND.phone, href: BRAND.phoneHref, kind: 'ghost', target: '' },
  ] }, { padTop: 24, padBottom: 24, cssClass: foot });
  add('astro.cast', { title: '', lead: '', pose: 'front', showNames: false }, { padTop: 0, padBottom: 24, cssClass: foot });
  add('footer.simple', {
    logo: BRAND.name, text: '',
    links: BRAND.legal.map(([label, href]) => ({ label, href, target: '_blank' })),
    copyright: BRAND.copyright,
  }, { padTop: 0, padBottom: 96, cssClass: foot });

  return B;
}

/* ================= Тема и стиль варианта ================= */
// Переменные варианта выражены через цвета темы: смена палитры в настройках перекрашивает всё.
// Стиль блоков — классы b-… и s7-…; правьте по разделам.
const SKIN_CSS = `
/* ---- Переменные «пластилина» (из цветов темы) ---- */
:root {
  --s7-mix: 38%;
  --s7-clay-a: color-mix(in oklab, var(--c-accent) var(--s7-mix), var(--c-bg));
  --s7-clay-b: color-mix(in oklab, var(--c-accent-2) var(--s7-mix), var(--c-bg));
  --s7-clay-n: var(--c-surface);
  --s7-clay-n2: color-mix(in srgb, var(--c-surface) 88%, var(--c-ink));
  --s7-band-1: color-mix(in oklab, var(--c-accent-2) 12%, var(--c-bg));
  --s7-band-2: color-mix(in oklab, var(--c-accent) 12%, var(--c-bg));
  --s7-hill-mid: color-mix(in oklab, var(--c-accent) 20%, var(--c-bg));
  --s7-groove: color-mix(in oklab, var(--c-ink) 10%, var(--c-bg));
  --s7-hi: color-mix(in srgb, var(--c-surface) 85%, transparent);
  --s7-lo: color-mix(in srgb, var(--c-ink) 20%, transparent);
  --s7-drop: color-mix(in srgb, var(--c-ink) 36%, transparent);
  --s7-spring: cubic-bezier(0.34, 1.36, 0.64, 1);
  --s7-clay-shadow: inset 6px 6px 12px var(--s7-hi), inset -6px -8px 14px var(--s7-lo), 0 20px 32px -16px var(--s7-drop);
  --s7-clay-shadow-s: inset 3px 3px 6px var(--s7-hi), inset -3px -4px 8px var(--s7-lo), 0 10px 16px -8px var(--s7-drop);
  --s7-clay-pressed: inset 4px 5px 10px var(--s7-lo), inset -3px -3px 6px var(--s7-hi), 0 2px 4px -2px var(--s7-drop);
  --s7-clay-groove: inset 3px 4px 8px var(--s7-lo), inset -2px -2px 4px var(--s7-hi);
  --s7-ico-check: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
}
.blk { overflow: visible; }
.blk.s7-pin { overflow: clip; }
.blk.s7-pin > .blk__inner { max-width: none; padding-left: 0; padding-right: 0; }
.blk.s7-hill-sec { overflow: clip; }
.blk.s7-hill-sec > .blk__inner { padding-left: 0; padding-right: 0; }
.blk.s7-band1 { background: var(--s7-band-1); }
.blk.s7-band2 { background: var(--s7-band-2); }
.blk.s7-foot { background: var(--s7-clay-a); }

/* ---- Шапка: плавающая пластилиновая планка ---- */
.blk.s7-nav { background: transparent; }
.blk.s7-nav > .blk__inner { padding: 0; }
.blk.s7-nav:has(> .blk__inner > .b-nav-bar__bar--sticky) { top: 12px; z-index: 80; background: transparent; pointer-events: none; }
.blk.s7-nav .b-nav-bar__bar { pointer-events: auto; width: min(1320px, 100% - 32px); margin-inline: auto; min-height: 56px; padding: 6px 6px 6px 24px; border: 0; border-radius: 28px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow-s); }
.blk.s7-nav .b-nav-bar__brand { font-family: var(--font-head); font-weight: 800; font-size: 17px; margin-right: auto; }
.blk.s7-nav .b-nav-bar__link { padding: 10px 12px; border-radius: 16px; font-size: 15px; font-weight: 500; text-decoration: none; transition: background 0.2s ease, box-shadow 0.2s ease; }
.blk.s7-nav .b-nav-bar__link:hover { background: var(--s7-groove); text-decoration: none; }
.blk.s7-nav .b-nav-bar__phone { padding: 10px 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
.blk.s7-nav .b-nav-bar__menu .btn { border-radius: 22px; min-height: 44px; box-shadow: var(--s7-clay-shadow-s); }
.blk.s7-nav .b-nav-bar__toggle { border: 0; border-radius: 16px; background: var(--s7-groove); box-shadow: var(--s7-clay-groove); }
@media (max-width: 1340px) { .blk.s7-nav .b-nav-bar__phone { display: none; } }
@media (max-width: 1100px) {
  .blk.s7-nav .b-nav-bar__menu { border-radius: 28px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow); }
}
@media (max-width: 767px) {
  .blk.s7-nav .b-nav-bar__bar { padding-left: 20px; }
  .blk.s7-nav .b-nav-bar__menu { padding: 12px; border-radius: 28px; }
}

/* ---- Заголовки разделов и текст ---- */
.b-base-heading__title { font-family: var(--font-head); font-weight: 700; letter-spacing: -0.01em; line-height: 1.1; color: var(--c-ink); text-wrap: balance; }
.b-base-heading__title--l { font-size: clamp(28px, 3.4vw, 48px); }
.b-base-heading__title--m { font-size: clamp(20px, 2vw, 26px); line-height: 1.2; }
.b-base-heading__sub { color: var(--c-soft); font-size: 18px; max-width: 56ch; margin-top: 16px; }
.b-text-lead__p { color: var(--c-soft); font-size: 18px; max-width: 56ch; }

/* ---- Кнопки: пухлые, с объёмной тенью ---- */
.btn { border-radius: var(--radius-btn); min-height: 52px; font-weight: 600; box-shadow: var(--s7-clay-shadow-s); }
.btn:active { transform: translateY(2px) scale(0.97); box-shadow: var(--s7-clay-pressed); }
.btn--primary { background: var(--c-accent); color: var(--c-on-accent); }
.btn--outline { background: var(--s7-clay-n); color: var(--c-ink); border: 0; }
.btn--ghost { box-shadow: none; text-decoration: none; padding: 8px 16px; background: var(--s7-groove); border-radius: 22px; }

/* ---- Цифры: пластилиновые подушки ---- */
.b-features-numbers__item { border: 0; border-radius: 28px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow-s); padding: 20px 20px 16px; }
.b-features-numbers__value { font-family: var(--font-head); font-weight: 700; font-size: clamp(17px, 1.6vw, 21px); line-height: 1.2; color: var(--c-ink); }
.b-features-numbers__text { color: var(--c-soft); font-size: 14px; }

/* ---- Карточки миров, квестов, режимов: большие скругления, объём ---- */
.b-cards-grid__card, .b-cards-tabs__card { border-radius: 36px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow); border: 0; padding: 12px; }
/* миры ASTRO Games и режимы: плитки чередуют два цвета пластилина, как в варианте */
.b-cards-grid__card:nth-child(3n + 2) { background: var(--s7-clay-a); }
.b-cards-grid__card:nth-child(3n) { background: var(--s7-clay-b); }
.b-cards-grid__media, .b-cards-tabs__media { border-radius: 26px; overflow: hidden; box-shadow: var(--s7-clay-groove); }
.b-cards-grid__body, .b-cards-tabs__body { padding: 16px 12px 16px; }
.b-cards-grid__name, .b-cards-tabs__name { font-family: var(--font-head); font-weight: 700; font-size: 20px; line-height: 1.2; color: var(--c-ink); }
.b-cards-grid__tag, .b-cards-tabs__tag { color: var(--c-soft); font-size: 14px; font-weight: 600; }
.b-cards-grid__text, .b-cards-tabs__text { color: var(--c-soft); font-size: 15px; }
.b-cards-grid__list { gap: 24px; }
/* вкладки квестов: пухлые кнопки, выбранная — утопленная */
.b-cards-tabs__tabs { gap: 10px; }
.b-cards-tabs__tab { border-radius: 22px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow-s); border: 0; font-family: var(--font-head); font-weight: 600; font-size: 15px; transition: transform 0.35s var(--s7-spring), box-shadow 0.2s ease; }
.b-cards-tabs__tab[aria-selected="true"] { background: var(--c-accent); color: var(--c-on-accent); box-shadow: var(--s7-clay-pressed); transform: translateY(2px) scale(0.98); }
/* квесты: одна карточка на вкладку, картинка слева, текст справа, как в варианте */
.b-cards-tabs__panel { grid-template-columns: minmax(0, 1fr); gap: 16px; }
.b-cards-tabs__card { flex-direction: row; align-items: stretch; }
.b-cards-tabs__media { width: 52%; flex: none; aspect-ratio: auto; min-height: 260px; }
.b-cards-tabs__body { display: grid; align-content: center; padding: 28px 32px; gap: 14px; }
.b-cards-tabs__name { font-size: clamp(22px, 2.4vw, 30px); line-height: 1.15; }
@media (max-width: 767px) {
  .b-cards-tabs__card { flex-direction: column; }
  .b-cards-tabs__media { width: 100%; min-height: 0; aspect-ratio: 16 / 10; }
  .b-cards-tabs__body { padding: 16px 12px 12px; }
}

/* ---- Список строками (игры, форматы) ---- */
.b-cards-list__row { border-radius: 24px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow-s); border: 0; }
.b-cards-list__row:nth-child(even) { background: var(--s7-clay-n2); }
.b-cards-list__name { font-family: var(--font-head); font-weight: 600; font-size: 16px; }

/* ---- Товары ---- */
.b-shop-products__item { border-radius: 32px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow); border: 0; padding: 12px 12px 20px; }
.b-shop-products__media { border-radius: 22px; overflow: hidden; box-shadow: var(--s7-clay-groove); }
.b-shop-products__name { font-family: var(--font-head); font-weight: 700; font-size: 18px; }
.b-shop-products__price { font-family: var(--font-head); font-weight: 600; font-size: 15px; border-radius: 14px; background: var(--s7-groove); box-shadow: var(--s7-clay-groove); padding: 6px 14px; display: inline-block; justify-self: start; }
.b-shop-products__btn { border-radius: 22px; }

/* ---- Калькулятор и тарифы ---- */
.b-price-calc__box { border-radius: 40px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow); padding: 32px; }
.b-price-calc__sum { font-family: var(--font-head); font-weight: 800; font-size: clamp(36px, 4.4vw, 60px); line-height: 1.05; font-variant-numeric: tabular-nums; }
.b-price-calc__field input, .b-price-calc__field select { min-height: 52px; border-radius: 22px; background: var(--s7-groove); border: 0; box-shadow: var(--s7-clay-groove); padding: 12px 18px; }
.b-price-plans__item { border-radius: 32px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow-s); border: 0; }
.b-price-plans__item--hit { background: var(--s7-clay-a); box-shadow: var(--s7-clay-pressed); }
.b-price-plans__name { font-family: var(--font-head); font-weight: 600; font-size: 18px; }
.b-price-plans__sum { font-family: var(--font-head); font-weight: 700; font-size: 20px; font-variant-numeric: tabular-nums; }

/* ---- Статьи, вопросы, для агентств ---- */
.b-blog-feed__item { border-radius: 36px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow); border: 0; }
.b-blog-feed__name { font-family: var(--font-head); font-weight: 600; font-size: 19px; line-height: 1.25; }
.b-blog-feed__date { font-size: 14px; font-weight: 600; color: var(--c-soft); }
.b-fun-faq__item { border-radius: 24px; background: var(--s7-clay-n); box-shadow: var(--s7-clay-shadow-s); border: 0; }
.b-fun-faq__q { font-family: var(--font-body); font-weight: 600; }
.b-cta-band__panel { border-radius: 36px; background: var(--s7-clay-b); box-shadow: var(--s7-clay-shadow); border: 0; }
.b-cta-band__title { font-family: var(--font-head); font-weight: 700; font-size: 20px; }

/* ---- Герои и подвал: герои стоят на фоне раздела, без карточек, как в варианте ---- */
.b-astro-cast__item { background: transparent; box-shadow: none; border: 0; padding: 0; }
.b-astro-cast__pic { height: clamp(170px, 16vw, 230px); }
.b-astro-cast__name { font-family: var(--font-head); font-weight: 600; }
.b-footer-simple__logo { font-family: var(--font-head); font-weight: 800; font-size: 17px; }
.b-footer-simple__link { color: var(--c-ink); text-decoration: underline; text-underline-offset: 3px; }
.b-footer-simple__copy { color: var(--c-soft); }

/* ---- Черновая плашка ---- */
.b-text-note { border-radius: 24px; background: var(--s7-groove); box-shadow: var(--s7-clay-groove); border: 0; }
`;

/* ================= Шаблон ================= */
export default {
  id: 's7-clay',
  name: 'Клей (пластилин)',
  description: 'Всё вылеплено и выпукло: пухлые карточки и кнопки, герой прыгает по плиткам, холмы на границах разделов.',
  thumb: '../_shots/s7.jpg',
  create() {
    const project = newProject('ASTRO VR', {
      theme: {
        palette: 'lavender',
        colors: {},
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'clay',
        radius: null,
        container: 1200,
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR-праздник в Москве',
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
