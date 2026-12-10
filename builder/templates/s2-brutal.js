// Шаблон «Необрутализм» (вариант s2-brutal) из блоков конструктора.
// Разделы идут в порядке ../s2-brutal/index.html, тексты и цифры — из ../../shared/data.js.
// Две сцены на прокрутке (ступени с героем и колода игр) перенесены блоком «Сцена с кодом» (misc.scene):
// код взят из ../s2-brutal/main.js и приведён к виду, где все элементы ищутся от root.
// Стили варианта (style.css) перенесены в theme.skinCss и опираются только на переменные темы --c-*.

import { newProject, newBlock } from '../engine/model.js';
import {
  BRAND, NAV, FACTS, INCLUDED, CLIENTS, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES,
  PRODUCTS, TARIFFS, ARTICLES, PARTNERS, FAQ,
} from '../../shared/data.js';

const img = (f) => '../shared/img/' + f;
// Классы разделов. Линию сверху ставит только первый блок раздела (SEC), фон второй ступени — ALT.
const SEC = 's2-sec';
const ALT = 's2-alt';
const blk = (type, props, b) => newBlock(type, { props, box: b });
const navLinks = NAV.map(([id, t]) => ({ label: t, href: '#' + id, target: '' }));

/* ---------- Сцены «Сцена с кодом» ---------- */

// Ступени: ступени открываются по прокрутке, герой поднимается по ним.
const STEPS_HTML = `<div class="s2-steps">
  <div class="s2-steps__pin">
    <canvas class="s2-steps__canvas" aria-hidden="true"></canvas>
    <div class="s2-steps__head">
      <h2>Что приезжает вместе с нами</h2>
      <p>Всё это уже входит в стоимость выезда</p>
    </div>
    <ol class="s2-stairs">
${INCLUDED.map((t, i) => `      <li class="s2-step" style="--i:${i}"><b>${i + 1}</b><span>${t}</span></li>`).join('\n')}
    </ol>
    <div class="s2-steps__count" aria-hidden="true"><b>1</b><span>из ${INCLUDED.length}</span></div>
    <img class="s2-steps__cut" alt="" width="900" height="1200" loading="lazy">
  </div>
</div>`;

const STEPS_CSS = `/* Сцена «Что приезжает вместе с нами»: классы только с префиксом s2-steps / s2-stairs / s2-step. */
.s2-steps { position: relative; height: 380vh; }
.s2-steps__pin { position: sticky; top: var(--s2-navh, 0px); height: calc(100vh - var(--s2-navh, 0px)); overflow: hidden; }
/* холст героя: поверх ступеней, клики пропускает */
.s2-steps__canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 3; }
.s2-steps__shadow { position: absolute; left: 0; top: 0; display: none; border-radius: 50%; background: var(--c-ink); pointer-events: none; z-index: 2; }
/* заголовок внизу слева. Меняйте текст прямо в HTML */
.s2-steps__head { position: absolute; left: 6%; bottom: 11vh; width: min(40%, 560px); z-index: 2; }
.s2-steps__head h2 { font-size: clamp(30px, 3.6vw, 52px); }
.s2-steps__head p { margin-top: 16px; font-size: 19px; }
/* ступени: положение задаётся --x0, --y0, --dx, --dy (проценты от ширины сцены, чтобы не выходить за контейнер) */
.s2-stairs { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; --w: 34%; --dx: 11%; --dy: max(11vh, 94px); --x0: 6%; --y0: 30vh; }
.s2-step { --sh: var(--c-ink); position: absolute; left: calc(var(--x0) + var(--i) * var(--dx)); top: calc(var(--y0) - var(--s2-navh, 0px) + var(--i) * var(--dy)); width: var(--w); min-height: 84px; display: flex; align-items: center; gap: 16px; padding: 12px 20px 12px 12px; font-size: 18px; font-weight: 600; line-height: 1.3; background: var(--c-bg); color: var(--c-ink); border: 3px dashed var(--c-ink); border-radius: 20px; transform: translate(8px, 8px); transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.15s; }
.s2-step b { flex: none; display: grid; place-items: center; width: 48px; height: 48px; font-family: var(--font-head); font-weight: 800; font-size: 20px; background: var(--c-surface); color: var(--c-ink); border: 3px solid var(--c-ink); border-radius: 12px; }
.s2-step.is-on { background: var(--c-surface); border-style: solid; transform: none; box-shadow: 8px 8px 0 var(--sh); }
.s2-step.is-now { background: var(--c-accent); color: var(--c-on-accent); }
.s2-step.is-now b { background: var(--c-ink); color: var(--c-bg); border-color: var(--c-ink); }
/* счётчик справа сверху */
.s2-steps__count { position: absolute; right: 7%; top: 7vh; z-index: 2; display: flex; align-items: baseline; gap: 12px; font-family: var(--font-head); }
.s2-steps__count b { font-weight: 900; font-size: clamp(96px, 13vw, 200px); line-height: 0.9; color: var(--c-accent); text-shadow: 2px 2px 0 var(--c-ink), 4px 4px 0 var(--c-ink), 6px 6px 0 var(--c-ink), -1px -1px 0 var(--c-ink), 1px -1px 0 var(--c-ink), -1px 1px 0 var(--c-ink); font-variant-numeric: tabular-nums; }
.s2-steps__count span { font-weight: 700; font-size: 20px; }
/* картинка осьминога: подставляется скриптом из общей папки (img/m-octopus-jump.webp) */
.s2-steps__cut { position: absolute; right: 24%; top: 5vh; z-index: 1; width: auto; height: 22vh; transform: rotate(-8deg); pointer-events: none; filter: drop-shadow(3px 0 0 var(--c-surface)) drop-shadow(-3px 0 0 var(--c-surface)) drop-shadow(0 3px 0 var(--c-surface)) drop-shadow(0 -3px 0 var(--c-surface)) drop-shadow(6px 6px 0 var(--c-ink)); }
@media (max-width: 899px) {
  .s2-steps { height: 340vh; }
  .s2-steps__pin { padding: 24px 16px 0; }
  .s2-steps__head { position: static; width: auto; }
  .s2-steps__head h2 { font-size: clamp(26px, 7.6vw, 36px); }
  .s2-steps__head p { margin-top: 8px; font-size: 16px; }
  .s2-stairs { position: relative; inset: auto; display: grid; gap: 12px; margin-top: 24px; }
  .s2-step { position: relative; left: auto; top: auto; width: calc(100% - 96px); margin-left: calc(var(--i) * 9px); min-height: 68px; padding: 8px 12px 8px 8px; gap: 10px; font-size: 15px; border-radius: 16px; transform: translate(5px, 5px); }
  .s2-step.is-on { box-shadow: 5px 5px 0 var(--sh); }
  .s2-step b { width: 36px; height: 36px; font-size: 16px; border-radius: 10px; }
  .s2-steps__count { right: 16px; top: auto; bottom: 12px; gap: 8px; }
  .s2-steps__count b { font-size: 64px; }
  .s2-steps__count span { font-size: 14px; }
  .s2-steps__cut { display: none; }
}
/* без движения: лестница становится обычным списком, сцены нет */
@media (prefers-reduced-motion: reduce) {
  .s2-steps { height: auto; }
  .s2-steps__pin { position: static; height: auto; overflow: visible; padding: 72px 0; display: grid; gap: 32px; max-width: 880px; margin: 0 auto; }
  .s2-steps__head, .s2-step { position: static; width: auto; }
  .s2-stairs { position: static; display: grid; gap: 16px; }
  .s2-steps__canvas, .s2-steps__count, .s2-steps__cut { display: none; }
  .s2-step { transform: none; transition: none; }
}`;

// Скрипт ступеней. Всё внутри функции: элементы ищем только через root, картинки и модуль — через ../shared/.
const STEPS_JS = `// Сцена «Что приезжает вместе с нами».
// Ступени включаются по прокрутке, герой (модель cat из ../shared/hero3d.js) поднимается по ним.
// Картинка осьминога ставится отсюда же. Герой грузится, когда раздел близко к экрану.
// Чтобы сменить героя, поменяйте 'cat' на id из ../shared/data.js: cat, alien, octopus, bunny.
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = '../shared/';
  var sec = root.querySelector('.s2-steps');
  var pin = root.querySelector('.s2-steps__pin');
  var canvas = root.querySelector('.s2-steps__canvas');
  var stairs = Array.prototype.slice.call(root.querySelectorAll('.s2-step'));
  var countEl = root.querySelector('.s2-steps__count b');
  var cut = root.querySelector('.s2-steps__cut');
  if (!sec || !pin || !canvas || !stairs.length) return;
  if (cut) cut.src = S + 'img/m-octopus-jump.webp';
  if (reduced) return;

  var CAM_D = 6, WORLD_H = 2 * CAM_D * Math.tan(13 * Math.PI / 180);
  var n = stairs.length, vh = window.innerHeight, navh = 0, lane = false, ppu = 1;
  var stage = null, hero = null, shadow = null, raf = 0, started = false, dead = false;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // высота липкой шапки сайта: ступени и сцена встают под неё
  function measure() {
    vh = window.innerHeight;
    var nav = document.querySelector('[data-type="nav.bar"]');
    navh = nav && getComputedStyle(nav).position !== 'static' ? nav.offsetHeight : 0;
    sec.style.setProperty('--s2-navh', navh + 'px');
    lane = window.innerWidth < 900;
  }

  function layoutStage() {
    if (!stage) return;
    stage.cam.distance = CAM_D; stage.cam.y = WORLD_H / 2; stage.cam.lookY = WORLD_H / 2; stage.cam.x = 0;
    stage.resize();
    ppu = canvas.clientHeight / WORLD_H || 1;
  }

  // o: точка под ногами героя в пикселях холста (x, y), высота h, наклон yaw, фаза шага walk, подъём lift
  function place(h, o) {
    var cw = canvas.clientWidth, ch = canvas.clientHeight;
    var vis = !!o && o.y - o.h < ch + 10 && o.y > -10 && o.h > 60;
    if (!vis) {
      if (h.visible) { h.visible = false; if (shadow) shadow.style.display = 'none'; }
      return;
    }
    var lift = o.lift || 0;
    h.visible = true;
    h.x = (o.x - cw / 2) / ppu;
    h.y = (ch - (o.y - lift)) / ppu;
    h.scale = o.h / ppu;
    h.yaw = o.yaw || 0;
    h.walk = o.walk || 0;
    if (shadow) {
      var w = o.h * 0.46 * (1 - Math.min(lift, 80) / 200), hh = o.h * 0.07;
      shadow.style.display = 'block';
      shadow.style.width = w.toFixed(1) + 'px';
      shadow.style.height = hh.toFixed(1) + 'px';
      shadow.style.transform = 'translate(' + (o.x - w / 2).toFixed(1) + 'px,' + (o.y - hh * 0.55).toFixed(1) + 'px)';
    }
  }

  // точка на ступени i: в обычном режиме у правого края, на телефоне у правого края холста
  function anchor(i, h) {
    var cr = canvas.getBoundingClientRect(), r = stairs[i].getBoundingClientRect();
    if (lane) return { x: canvas.clientWidth - 60, y: r.bottom - cr.top - 2 };
    return { x: r.right - cr.left - h * 0.3, y: r.top - cr.top + 3 };
  }

  function frame() {
    raf = 0;
    // позиция прокрутки внутри раздела: 0 в начале, 1 в конце
    var yl = navh - sec.getBoundingClientRect().top;
    var range = Math.max(1, sec.offsetHeight - (vh - navh)) * 0.92;
    var f = clamp(yl / range, 0, 1) * (n - 1);
    var now = Math.round(f);
    stairs.forEach(function (el, i) {
      el.classList.toggle('is-on', f >= i - 0.4);
      el.classList.toggle('is-now', i === now);
    });
    if (countEl && countEl.textContent !== String(now + 1)) countEl.textContent = String(now + 1);
    if (!stage || !hero) return;
    // герой виден, только когда сцена закреплена на экране (до и после закрепления его не показываем)
    var sr = sec.getBoundingClientRect();
    if (!(sr.top <= navh + 1 && sr.bottom >= vh - 1)) { place(hero, null); stage.touch(); return; }

    var size = lane ? clamp(vh * 0.2, 120, 150) : clamp(vh * 0.25, 170, 240);
    var i = Math.min(Math.floor(f), n - 1), u = f - i, a = anchor(i, size), o;
    if (i >= n - 1 || u < 0.4) {
      o = { x: a.x, y: a.y, h: size, yaw: 0.25 * Math.sin(f * 2.2), walk: i * 1.5 };
    } else {
      var kk = (u - 0.4) / 0.6, e = ease(kk), b = anchor(i + 1, size);
      o = { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), h: size, lift: Math.sin(Math.PI * kk) * (lane ? 14 : 30), yaw: (lane ? 0.5 : 1.1) * Math.sin(Math.PI * kk), walk: i * 1.5 + kk * 1.5 };
    }
    place(hero, o);
    stage.touch();
  }

  function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
  function onResize() { measure(); layoutStage(); onScroll(); }

  function startHero() {
    import('../shared/hero3d.js').then(function (m) {
      if (dead) return null;
      stage = new m.HeroStage(canvas, { fov: 26, distance: CAM_D, shadow: false, dprMax: window.innerWidth > 1200 ? 1.5 : 2 });
      layoutStage();
      shadow = document.createElement('i');
      shadow.className = 's2-steps__shadow';
      pin.appendChild(shadow);
      return stage.add('cat', { visible: false });
    }).then(function (h) {
      if (!h || dead) return;
      hero = h;
      frame();
    }).catch(function (err) {
      // без WebGL или при ошибке загрузки остаются ступени без героя
      console.warn('[Сцена «Что приезжает»] герой недоступен', err);
      canvas.style.display = 'none';
    });
  }

  measure();
  frame();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  var io = new IntersectionObserver(function (es) {
    if (!started && es.some(function (e) { return e.isIntersecting; })) { started = true; startHero(); }
  }, { rootMargin: '120% 0px' });
  io.observe(sec);

  // блок перерисован (правка в редакторе): отпускаем слушатели и контекст WebGL
  var timer = setInterval(function () {
    if (root.isConnected) return;
    dead = true;
    clearInterval(timer);
    io.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    if (stage) stage.dispose();
  }, 1000);
})();`;

// Колода: восемь карт перекладываются по прокрутке, герой-инопланетянин стоит на тумбе.
const DECK_HTML = `<div class="s2-deck">
  <div class="s2-deck__pin">
    <canvas class="s2-deck__canvas" aria-hidden="true"></canvas>
    <div class="s2-deck__stage">
      <div class="s2-deck__side">
        <h3>Восемь игр в одной колоде</h3>
        <p class="s2-deck__hint">Листайте страницу: карты перекладываются</p>
        <div class="s2-deck__nav" role="group" aria-label="Игры «Галактических каникул»">
${KANIKULY.games.map((g, i) => `          <button type="button" data-i="${i}" data-shape="${i}" data-label="${i + 1}" data-tone="3" aria-label="Игра ${i + 1}: ${g.name}"></button>`).join('\n')}
        </div>
        <div class="s2-deck__plinth"><span>Инопланетянин</span></div>
      </div>
      <ol class="s2-deck__pile">
${KANIKULY.games.map((g, i) => `        <li class="s2-gcard" data-i="${i}" data-video="${g.video}" data-img="${g.img}">
          <i class="s2-gcard__shape" data-shape="${i}" data-label="${i + 1}" data-tone="${(i % 2) + 1}"></i>
          <div class="s2-gcard__media"><img data-src="${g.img}" alt="${g.name}" width="960" height="540" loading="lazy"></div>
          <div class="s2-gcard__body">
            <span class="s2-gcard__place">${g.place}</span>
            <h4>${g.name}</h4>
            <p>${g.rule}</p>
            <dl><div><dt>Навык</dt><dd>${g.skill}</dd></div><div><dt>Сюрприз</dt><dd>${g.twist}</dd></div></dl>
          </div>
        </li>`).join('\n')}
      </ol>
    </div>
  </div>
</div>`;

const DECK_CSS = `/* Колода «Восемь игр в одной колоде»: классы с префиксом s2-deck / s2-gcard / s2-shape. */
.s2-deck { position: relative; height: 520vh; }
.s2-deck__pin { position: sticky; top: var(--s2-navh, 0px); height: calc(100vh - var(--s2-navh, 0px)); padding: 16px 0 28px; overflow: hidden; }
/* холст героя: поверх карт, клики пропускает. Тумба — место героя */
.s2-deck__canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 3; }
.s2-deck__shadow { position: absolute; left: 0; top: 0; display: none; border-radius: 50%; background: var(--c-ink); pointer-events: none; z-index: 2; }
.s2-deck__stage { position: relative; z-index: 1; height: 100%; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 40px; padding: 40px 48px; overflow: clip; }
.s2-deck__side { display: flex; flex-direction: column; min-height: 0; }
.s2-deck__side h3 { font-family: var(--font-head); font-weight: 800; font-size: clamp(24px, 2.8vw, 40px); line-height: 1.08; }
.s2-deck__hint { margin-top: 12px; font-size: 16px; }
.s2-deck__nav { display: grid; grid-template-columns: repeat(4, 56px); gap: 12px; margin-top: 28px; }
.s2-deck__nav button { width: 56px; height: 56px; padding: 0; background: none; border: 0; border-radius: 12px; cursor: pointer; transition: transform 0.15s cubic-bezier(0.16, 1, 0.3, 1); }
.s2-deck__nav button:hover { transform: translateY(-3px) rotate(-6deg); }
.s2-deck__nav button[aria-current="true"] { transform: scale(1.14) rotate(8deg); }
.s2-deck__nav button[aria-current="true"] .s2-shape__f { fill: var(--c-ink); }
.s2-deck__nav button[aria-current="true"] text { fill: var(--c-bg); }
.s2-deck__plinth { margin-top: auto; align-self: flex-start; min-width: 220px; padding: 10px 20px; text-align: center; font-family: var(--font-head); font-weight: 700; font-size: 14px; background: var(--c-surface); color: var(--c-ink); border: 3px solid var(--c-ink); border-radius: 12px; box-shadow: 6px 6px 0 var(--c-ink); }
.s2-deck__pile { position: relative; align-self: center; justify-self: center; width: min(520px, 100%); height: min(600px, 100%); margin: 0; padding: 0; list-style: none; }
/* карта: верхняя уезжает вниз, остальные сдвигаются скриптом */
.s2-gcard { position: absolute; inset: 0 40px 40px 0; display: flex; flex-direction: column; overflow: hidden; background: var(--c-surface); color: var(--c-ink); border: 3px solid var(--c-ink); border-radius: var(--radius); box-shadow: 6px 6px 0 var(--c-ink); will-change: transform; transform-origin: 20% 90%; }
.s2-gcard__media { position: relative; flex: 1 1 0; min-height: 120px; border-bottom: 3px solid var(--c-ink); background: var(--c-accent-2); }
.s2-gcard__media img, .s2-gcard__media video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.s2-gcard__media video { opacity: 0; transition: opacity 0.2s linear; }
.s2-gcard__media video.is-on { opacity: 1; }
.s2-gcard__shape { position: absolute; left: 12px; top: 12px; z-index: 2; width: 64px; height: 64px; transform: rotate(-8deg); }
.s2-gcard__body { flex: none; padding: 16px 20px 20px; }
.s2-gcard__place { font-size: 14px; font-weight: 600; }
.s2-gcard h4 { margin: 4px 0 8px; font-family: var(--font-head); font-weight: 800; font-size: clamp(19px, 1.8vw, 24px); line-height: 1.15; }
.s2-gcard p { font-size: 16px; line-height: 1.4; }
.s2-gcard dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 12px; border: 3px solid var(--c-ink); border-radius: 12px; overflow: hidden; }
.s2-gcard dl > div { padding: 8px 12px; }
.s2-gcard dl > div:first-child { border-right: 3px solid var(--c-ink); background: color-mix(in srgb, var(--c-accent-2) 70%, var(--c-bg)); color: var(--c-ink); }
.s2-gcard dt { font-size: 12px; font-weight: 600; color: inherit; }
.s2-gcard dd { font-size: 14px; font-weight: 700; line-height: 1.25; color: inherit; }
/* фигуры-наклейки (SVG строит скрипт) */
.s2-shape { display: block; width: 100%; height: 100%; overflow: visible; }
.s2-shape__sh { fill: var(--c-ink); }
.s2-shape__f { fill: var(--c-accent); stroke: var(--c-ink); stroke-width: 3px; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.s2-shape text { font-family: var(--font-head); font-weight: 800; font-size: 32px; fill: var(--c-on-accent); }
.s2-shape--t2 .s2-shape__f { fill: var(--c-accent-2); }
.s2-shape--t2 text { fill: var(--c-on-accent-2); }
.s2-shape--t3 .s2-shape__f { fill: var(--c-surface); }
.s2-shape--t3 text { fill: var(--c-ink); }
.s2-shape--t4 .s2-shape__f { fill: var(--c-ink); }
.s2-shape--t4 text { fill: var(--c-bg); }
@media (max-width: 1023px) {
  .s2-deck__plinth { display: none; }
}
@media (max-width: 899px) {
  .s2-deck { height: 480vh; }
  .s2-deck__pin { padding: 10px 0 18px; }
  .s2-deck__stage { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); gap: 14px; padding: 16px 14px 14px; }
  .s2-deck__side h3 { font-size: 20px; }
  .s2-deck__hint { display: none; }
  .s2-deck__nav { grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; margin-top: 10px; }
  .s2-deck__nav button { width: 100%; height: auto; aspect-ratio: 1; }
  .s2-deck__pile { width: 100%; height: 100%; }
  .s2-gcard { inset: 0 24px 24px 0; border-radius: 22px; box-shadow: 4px 4px 0 var(--c-ink); }
  .s2-gcard__shape { width: 52px; height: 52px; left: 8px; top: 8px; }
  .s2-gcard__body { padding: 12px 14px 14px; }
  .s2-gcard p { font-size: 15px; }
  .s2-gcard dl { margin-top: 10px; }
  .s2-gcard dl > div { padding: 6px 10px; }
}
/* без движения: колода становится сеткой карт */
@media (prefers-reduced-motion: reduce) {
  .s2-deck { height: auto; padding: 0 0 72px; }
  .s2-deck__pin { position: static; height: auto; overflow: visible; }
  .s2-deck__stage { display: block; height: auto; }
  .s2-deck__canvas, .s2-deck__hint, .s2-deck__nav, .s2-deck__plinth { display: none; }
  .s2-deck__pile { width: auto; height: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 28px; margin-top: 28px; }
  .s2-gcard { position: relative; inset: auto; transform: none !important; }
  .s2-gcard__media { flex: none; aspect-ratio: 16 / 9; }
}`;

// Скрипт колоды. Карты, фигуры, видео и герой считаются от прокрутки; всё внутри функции.
const DECK_JS = `// Сцена «Восемь игр в одной колоде».
// Карты перекладываются по прокрутке. Видео игры играет на верхней карте, герой (модель alien) стоит на тумбе.
// Поменяйте видео и картинки в data-video / data-img у карточек (файлы лежат в ../shared/video и ../shared/img).
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = '../shared/';
  var sec = root.querySelector('.s2-deck');
  var pin = root.querySelector('.s2-deck__pin');
  var canvas = root.querySelector('.s2-deck__canvas');
  var cards = Array.prototype.slice.call(root.querySelectorAll('.s2-gcard'));
  var navBtns = Array.prototype.slice.call(root.querySelectorAll('.s2-deck__nav button'));
  var plinth = root.querySelector('.s2-deck__plinth');
  var navBox = root.querySelector('.s2-deck__nav');
  var N = cards.length;
  if (!sec || !canvas || !N) return;

  // фигуры-наклейки: одна и та же форма, что в варианте
  function pts(n, inner, rot) {
    var out = [];
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? 46 * inner : 46, a = ((rot + (i * 180) / n) * Math.PI) / 180;
      out.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
    }
    return out.join(' ');
  }
  var SHAPES = [pts(8, 0.74, -90), pts(5, 0.52, -90), pts(2, 1, 0), pts(4, 0.46, -90), pts(12, 0.82, -90), pts(3, 1, -90), pts(6, 0.64, -90), pts(16, 0.88, -90)];
  function shapeSvg(i, label, tone) {
    var p = SHAPES[i % 8];
    return '<svg class="s2-shape s2-shape--t' + tone + '" viewBox="-2 -2 112 112" aria-hidden="true"><polygon class="s2-shape__sh" points="' + p + '" transform="translate(6 6)"/><polygon class="s2-shape__f" points="' + p + '"/><text x="50" y="52" text-anchor="middle" dominant-baseline="central">' + label + '</text></svg>';
  }
  navBtns.forEach(function (b) { b.innerHTML = shapeSvg(+b.getAttribute('data-shape'), b.getAttribute('data-label'), +b.getAttribute('data-tone')); });
  cards.forEach(function (c) {
    var sh = c.querySelector('.s2-gcard__shape');
    if (sh) sh.innerHTML = shapeSvg(+sh.getAttribute('data-shape'), sh.getAttribute('data-label'), +sh.getAttribute('data-tone'));
    var im = c.querySelector('img[data-src]');
    if (im) im.src = S + 'img/' + im.getAttribute('data-src');
  });
  if (reduced) return;

  var CAM_D = 6, WORLD_H = 2 * CAM_D * Math.tan(13 * Math.PI / 180);
  var vh = window.innerHeight, navh = 0, ppu = 1, raf = 0, dead = false, started = false;
  var stage = null, hero = null, shadow = null, topIdx = -1, lastOn = null;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function measure() {
    vh = window.innerHeight;
    var nav = document.querySelector('[data-type="nav.bar"]');
    navh = nav && getComputedStyle(nav).position !== 'static' ? nav.offsetHeight : 0;
    sec.style.setProperty('--s2-navh', navh + 'px');
  }
  function layoutStage() {
    if (!stage) return;
    stage.cam.distance = CAM_D; stage.cam.y = WORLD_H / 2; stage.cam.lookY = WORLD_H / 2; stage.cam.x = 0;
    stage.resize();
    ppu = canvas.clientHeight / WORLD_H || 1;
  }
  function place(h, o) {
    var cw = canvas.clientWidth, ch = canvas.clientHeight;
    var vis = !!o && o.y - o.h < ch + 10 && o.y > -10 && o.h > 60;
    if (!vis) {
      if (h.visible) { h.visible = false; if (shadow) shadow.style.display = 'none'; }
      return;
    }
    var lift = o.lift || 0;
    h.visible = true;
    h.x = (o.x - cw / 2) / ppu;
    h.y = (ch - (o.y - lift)) / ppu;
    h.scale = o.h / ppu;
    h.yaw = o.yaw || 0;
    h.walk = o.walk || 0;
    if (shadow) {
      var w = o.h * 0.46, hh = o.h * 0.07;
      shadow.style.display = 'block';
      shadow.style.width = w.toFixed(1) + 'px';
      shadow.style.height = hh.toFixed(1) + 'px';
      shadow.style.transform = 'translate(' + (o.x - w / 2).toFixed(1) + 'px,' + (o.y - hh * 0.55).toFixed(1) + 'px)';
    }
  }
  // место на тумбе; на узких экранах тумбы нет
  function plinthSpot(p) {
    if (window.innerWidth < 1024 || !plinth) return null;
    var r = plinth.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
    if (!(r.top < vh && r.bottom > navh && r.width)) return null;
    var room = r.top - navBox.getBoundingClientRect().bottom - 12;
    return { x: r.left - cr.left + r.width / 2, y: r.top - cr.top + 3, h: Math.min(room, vh * 0.34, 300), yaw: -0.35 + p * Math.PI * 4, walk: p * 6 };
  }

  // видео игры только на верхней карте и только пока раздел на экране
  function mountVideo(idx, on) {
    cards.forEach(function (c, i) {
      var media = c.querySelector('.s2-gcard__media');
      var v = media.querySelector('video');
      if (i === idx && on) {
        if (v) return;
        v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
        v.setAttribute('aria-hidden', 'true');
        v.poster = S + 'img/' + c.getAttribute('data-img');
        v.src = S + 'video/' + c.getAttribute('data-video');
        v.addEventListener('playing', function () { v.classList.add('is-on'); }, { once: true });
        media.appendChild(v);
        var pr = v.play();
        if (pr && pr.catch) pr.catch(function () {});
      } else if (v) {
        v.remove();
      }
    });
  }

  function frame() {
    raf = 0;
    var top0 = sec.getBoundingClientRect().top;
    var yl = navh - top0;
    var range = Math.max(1, sec.offsetHeight - (vh - navh));
    var p = clamp(yl / range, 0, 1);
    var inView = top0 < vh && sec.getBoundingClientRect().bottom > navh;

    var f = p * (N - 1) * 0.999, idx = Math.floor(f), u = f - idx;
    var k = ease(clamp((u - 0.5) / 0.5, 0, 1));
    var off = window.innerWidth < 900 ? 6 : 10;
    cards.forEach(function (c, i) {
      var s = (i - idx + N) % N;
      var slot = s - k, ty = 0, rot = 0, z = 100 - s;
      if (s === 0 && k > 0) {
        // верхняя карта ныряет вниз за край сцены и не закрывает заголовок слева
        var a = k < 0.5 ? k / 0.5 : (1 - k) / 0.5;
        ty = a * 124; rot = -a * 10;
        slot = k < 0.5 ? 0 : (N - 1) * ((k - 0.5) / 0.5);
        z = k < 0.5 ? 100 : 0;
      }
      var d = Math.min(Math.max(slot, 0), 4);
      c.style.transform = 'translate(' + (d * off).toFixed(1) + 'px, ' + (d * off).toFixed(1) + 'px) translateY(' + ty.toFixed(1) + '%) rotate(' + (rot + (i % 2 ? 1 : -1) * Math.min(slot, 3) * 0.7).toFixed(2) + 'deg)';
      c.style.zIndex = z;
    });
    var top = k > 0.5 ? Math.min(idx + 1, N - 1) : idx;
    if (top !== topIdx || inView !== lastOn) {
      topIdx = top; lastOn = inView;
      navBtns.forEach(function (b, i) { if (i === top) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      mountVideo(top, inView);
    }

    if (!stage || !hero) return;
    var sr = sec.getBoundingClientRect();
    var stuck = sr.top <= navh + 1 && sr.bottom >= vh - 1;
    place(hero, stuck ? plinthSpot(p) : null);
    stage.touch();
  }

  function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
  function onResize() { measure(); layoutStage(); onScroll(); }

  function startHero() {
    import('../shared/hero3d.js').then(function (m) {
      if (dead) return null;
      stage = new m.HeroStage(canvas, { fov: 26, distance: CAM_D, shadow: false, dprMax: window.innerWidth > 1200 ? 1.5 : 2 });
      layoutStage();
      shadow = document.createElement('i');
      shadow.className = 's2-deck__shadow';
      pin.appendChild(shadow);
      return stage.add('alien', { visible: false });
    }).then(function (h) {
      if (!h || dead) return;
      hero = h;
      frame();
    }).catch(function (err) {
      console.warn('[Сцена «Колода»] герой недоступен', err);
      canvas.style.display = 'none';
    });
  }

  // клик по игре прокручивает к её карте
  navBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var i = +b.getAttribute('data-i');
      var range = Math.max(1, sec.offsetHeight - (vh - navh));
      var y = window.scrollY + sec.getBoundingClientRect().top - navh + range * i / (N - 1) + 2;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  measure();
  frame();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  var io = new IntersectionObserver(function (es) {
    if (!started && es.some(function (e) { return e.isIntersecting; })) { started = true; startHero(); }
  }, { rootMargin: '120% 0px' });
  io.observe(sec);

  var timer = setInterval(function () {
    if (root.isConnected) return;
    dead = true;
    clearInterval(timer);
    io.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    if (stage) stage.dispose();
  }, 1000);
})();`;

/* ---------- Блоки ---------- */

// Разделы главной в порядке варианта. Первый блок каждого раздела несёт линию сверху.
function pageBlocks() {
  const list = [];
  const add = (type, props, b) => list.push(blk(type, props, b));

  // Шапка
  add('nav.bar', {
    logo: 'ASTRO VR', logoImage: '', logoHref: '#top', links: navLinks,
    phone: BRAND.phone, phoneHref: BRAND.phoneHref,
    cta: { text: 'Рассчитать праздник', href: '#calc' }, sticky: true,
  }, { padTop: 0, padBottom: 0, width: 'wide', anim: 'none', cssClass: 's2-nav' });

  // Первый экран: текст слева, 3D-герой в «окне» справа
  add('astro.hero3d', {
    eyebrow: 'Выездной VR · Москва',
    title: 'VR-праздник приезжает к вам',
    lead: BRAND.about,
    hero: 'cat',
    rotate: true,
    buttons: [
      { text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' },
      { text: 'Смотреть трейлер', href: '#trailer', kind: 'outline', target: '' },
    ],
  }, { anim: 'none', padTop: 48, padBottom: 0, width: 'wide', anchor: 'top', cssClass: 's2-hero' });

  // Бегущая строка с фактами о выезде
  add('fun.marquee', {
    items: FACTS.map(([a, b]) => ({ text: a + ' ' + b })),
    speed: 30, direction: 'left', size: 'm',
  }, { anim: 'none', padTop: 32, padBottom: 0, width: 'full', cssClass: 's2-marquee' });

  // Сцена: ступени и герой (блок «Сцена с кодом»)
  add('misc.scene', {
    html: STEPS_HTML, css: STEPS_CSS, js: STEPS_JS, minHeight: 0,
    note: 'Сцена «Что приезжает вместе с нами». Пункты — в HTML (li.s2-step), герой — cat в скрипте.',
  }, { anim: 'none', padTop: 0, padBottom: 0, anchor: 'included', cssClass: 's2-sec' });

  // Полоса с фактами и клиентами
  add('features.numbers', {
    title: '',
    items: FACTS.map(([value, text]) => ({ value, text })),
  }, { anim: 'up', padTop: 72, padBottom: 24, cssClass: ALT });
  add('people.logos', {
    title: 'С нами уже играли', lead: '',
    items: CLIENTS.map((name) => ({ name, href: '' })),
  }, { anim: 'up', padTop: 0, padBottom: 96, cssClass: ALT });

  // ASTRO Games
  add('base.heading', {
    eyebrow: '', title: 'ASTRO Games', subtitle: ASTRO_GAMES.lead, size: 'l',
  }, sec0({ padTop: 96, padBottom: 40, anchor: 'astro-games' }));
  add('features.checklist', {
    title: '',
    items: ASTRO_GAMES.facts.map(([a, b]) => ({ text: a + ': ' + b })),
  }, { anim: 'up', padTop: 0, padBottom: 40 });
  add('features.rows', {
    items: ASTRO_GAMES.formats.map(([name, text], i) => ({
      image: img(i ? 'ag-astro-format.webp' : 'ag-arena.webp'),
      alt: name, title: name, text,
    })),
  }, { anim: 'up', padTop: 0, padBottom: 56 });
  add('cards.grid', {
    title: 'Шесть миров на выбор', lead: '',
    items: ASTRO_GAMES.worlds.map((w) => ({
      img: img(w.img),
      name: w.name,
      tags: w.genre + ' · ' + w.facts[2][1],
      text: w.logline + ' Игроки: ' + w.facts[0][1] + '. Время: ' + w.facts[1][1] + '.',
    })),
  }, { anim: 'up', padTop: 0, padBottom: 96 });

  // Галактические каникулы
  add('base.heading', {
    eyebrow: 'Мир 06 · Семейные мини-игры',
    title: 'Галактические каникулы',
    subtitle: KANIKULY.lead, size: 'l',
  }, sec0({ padTop: 96, padBottom: 32, anchor: 'kanikuly', cssClass: ALT }));
  add('features.numbers', {
    title: '',
    items: KANIKULY.facts.map(([value, text]) => ({ value, text })),
  }, { anim: 'up', padTop: 0, padBottom: 40, cssClass: ALT });
  add('astro.trailer', {
    title: 'Трейлер', lead: '',
    video: '../shared/video/trailer.mp4',
    poster: '../shared/img/trailer-poster.webp',
    caption: 'Трейлер, ' + KANIKULY.trailer.seconds + ' секунд, со звуком',
    button: 'Смотреть со звуком',
  }, { anim: 'up', padTop: 0, padBottom: 96, anchor: 'trailer', cssClass: ALT });

  // Колода игр (блок «Сцена с кодом»)
  add('misc.scene', {
    html: DECK_HTML, css: DECK_CSS, js: DECK_JS, minHeight: 0,
    note: 'Колода «Восемь игр в одной колоде». Карточки в HTML (li.s2-gcard), видео и картинки — в data-video и data-img.',
  }, { anim: 'none', padTop: 0, padBottom: 0, anchor: 'deck', cssClass: 's2-sec ' + ALT });

  // Майнкрафт VR
  add('base.heading', {
    eyebrow: '', title: 'Майнкрафт VR', subtitle: MINECRAFT.lead, size: 'l',
  }, sec0({ padTop: 96, padBottom: 40, anchor: 'minecraft' }));
  add('features.checklist', {
    title: '',
    items: MINECRAFT.facts.map(([a, b]) => ({ text: a + ': ' + b })),
  }, { anim: 'up', padTop: 0, padBottom: 40 });
  add('base.image', {
    src: img('mcq-hero.webp'), alt: 'Игроки в мире Майнкрафт VR', caption: '', ratio: '16/9', rounded: true,
  }, { anim: 'up', padTop: 0, padBottom: 56 });
  add('cards.grid', {
    title: 'Семь сюжетных квестов', lead: '',
    items: MINECRAFT.quests.map((q) => ({
      img: img(q.img), name: q.name,
      tags: q.genre + ' · ' + q.age,
      text: q.logline + ' Игроков: ' + q.players + '. Длительность: ' + q.duration + '.',
    })),
  }, { anim: 'up', padTop: 0, padBottom: 64 });
  add('cards.grid', {
    title: 'И три режима на победу', lead: '',
    items: MINECRAFT.modes.map((m) => ({
      img: img(m.img), name: m.name + ': ' + m.subtitle,
      tags: m.genre,
      text: m.logline + ' ' + m.teams + '. Раунд: ' + m.round + '.',
    })),
  }, { anim: 'up', padTop: 0, padBottom: 96 });

  // VR-игры (черновой список)
  add('base.heading', {
    eyebrow: '', title: 'VR-игры', subtitle: VR_GAMES.lead, size: 'l',
  }, sec0({ padTop: 96, padBottom: 40, anchor: 'vr-games', cssClass: ALT }));
  add('cards.list', {
    title: '', lead: '',
    note: VR_GAMES.draftNote,
    items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
  }, { anim: 'up', padTop: 0, padBottom: 96, cssClass: ALT });

  // Товары
  add('base.heading', {
    eyebrow: '', title: 'Товары', subtitle: PRODUCTS.lead, size: 'l',
  }, sec0({ padTop: 96, padBottom: 40, anchor: 'products' }));
  add('shop.products', {
    title: '', lead: '',
    items: PRODUCTS.groups.flatMap((g) => g.items.map((it) => ({
      group: g.name, name: it.name, text: it.text,
      img: it.img ? img(it.img) : '',
      price: null,
      buttonText: 'Узнать цену', href: BRAND.telegram,
    }))),
  }, { anim: 'up', padTop: 0, padBottom: 96 });

  // Калькулятор и тарифы
  add('base.heading', {
    eyebrow: '', title: 'Калькулятор тарифов',
    subtitle: 'Четыре ответа, и пульт подберёт тариф. Цена «от» указана за два часа, точную сумму посчитает менеджер',
    size: 'l',
  }, sec0({ padTop: 96, padBottom: 40, anchor: 'calc', cssClass: ALT }));
  add('price.calc', {
    title: '', lead: '',
    labelType: 'Что празднуем', labelGuests: 'Сколько гостей', labelHours: 'Сколько часов', labelProgram: 'Во что играем',
    note: 'Точную сумму считает менеджер',
    ctaText: 'Отправить расчёт в Telegram',
  }, { anim: 'up', padTop: 0, padBottom: 40, cssClass: ALT });
  add('price.plans', {
    title: 'Все тарифы, минимум 2 часа', lead: '', note: '',
    items: [
      ...TARIFFS.birthday.map((t) => ({ kind: 'День рождения', name: t.name, from: t.from, tagline: t.tagline, features: t.features.join('\n'), hit: !!t.hit, buttonText: '', href: '' })),
      ...TARIFFS.corporate.map((t) => ({ kind: 'Корпоратив', name: t.name, from: t.from, tagline: t.tagline, features: t.features.join('\n'), hit: !!t.hit, buttonText: '', href: '' })),
    ],
  }, { anim: 'up', padTop: 0, padBottom: 96, cssClass: ALT });

  // Статьи, вопросы, партнёры
  add('base.heading', {
    eyebrow: '', title: 'Статьи',
    subtitle: 'Пишем о том, как устроен VR и как выбрать формат для праздника',
    size: 'l',
  }, sec0({ padTop: 96, padBottom: 40, anchor: 'articles' }));
  add('blog.feed', {
    title: '', lead: '',
    items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })),
  }, { anim: 'up', padTop: 0, padBottom: 56 });
  add('fun.faq', {
    title: 'Частые вопросы',
    items: FAQ.map(([question, answer]) => ({ question, answer })),
    openFirst: false, single: true,
  }, { anim: 'up', padTop: 0, padBottom: 56 });
  add('cta.band', {
    title: PARTNERS.title, text: PARTNERS.text,
    buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'outline', target: '_blank' }],
  }, { anim: 'up', padTop: 0, padBottom: 96 });

  // Подвал: призыв, колонки ссылок, копирайт
  add('cta.buttons', {
    title: BRAND.slogan, text: '', size: 'l',
    buttons: [
      { text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' },
      { text: 'Telegram', href: BRAND.telegram, kind: 'outline', target: '_blank' },
      { text: 'MAX', href: BRAND.max, kind: 'outline', target: '_blank' },
    ],
  }, { anim: 'none', padTop: 96, padBottom: 40, anchor: 'contacts', cssClass: 's2-sec s2-foot' });
  add('footer.columns', {
    brandName: 'ASTRO VR', brandText: BRAND.about,
    columns: [
      { title: 'Разделы', links: navLinks },
      { title: 'Документы', links: BRAND.legal.map(([label, href]) => ({ label, href, target: '_blank' })) },
      { title: 'Контакты', links: [
        { label: BRAND.phone, href: BRAND.phoneHref, target: '' },
        { label: 'Telegram', href: BRAND.telegram, target: '_blank' },
        { label: 'MAX', href: BRAND.max, target: '_blank' },
      ] },
    ],
    copyright: BRAND.copyright,
  }, { anim: 'none', padTop: 0, padBottom: 48, cssClass: 's2-foot' });

  return list;

  // первый блок раздела: линия сверху (SEC), поля раздела; extra.cssClass добавляется к классам
  function sec0(extra = {}) {
    const { cssClass = '', ...rest } = extra;
    return { anim: 'up', padTop: 96, padBottom: 96, ...rest, cssClass: [SEC, cssClass].filter(Boolean).join(' ') };
  }
}

/* ---------- Тема ---------- */

const SKIN_CSS = `/* ================================================================
   Необрутализм: вид варианта s2-brutal поверх блоков конструктора.
   Только переменные темы (--c-*, --radius, --font-head): смена палитры в настройках перекрашивает всё.
   Классы блоков — .b-<пак>-<имя>; классы s2-… стоят в box.cssClass у блоков.
   ================================================================ */

/* ---------- Разделы ---------- */
/* тонкая жёсткая линия между разделами (ставит первый блок раздела) */
.s2-sec { border-top: 3px solid var(--c-ink); }
/* вторая ступень фона: тёплый оттенок основного цвета */
.s2-alt { background: color-mix(in srgb, var(--c-ink) 7%, var(--c-bg)); }
/* сцены на прокрутке не должны обрезаться: липкий блок работает только при видимом переполнении */
.b-misc-scene { overflow: visible; }

/* ---------- Шапка ---------- */
.b-nav-bar__bar { background: var(--c-bg); border-bottom: 3px solid var(--c-ink); }
.b-nav-bar__brand { font-family: var(--font-head); font-weight: 900; letter-spacing: -0.02em; }
.b-nav-bar__link { font-weight: 600; border: 3px solid transparent; border-radius: 999px; }
.b-nav-bar__link:hover { border-color: var(--c-ink); }
.b-nav-bar__phone { font-weight: 700; }

/* ---------- Первый экран: окно с героем ---------- */
.b-astro-hero3d__title { font-family: var(--font-head); font-size: clamp(38px, 5.3vw, 80px); font-weight: 900; line-height: 1.06; letter-spacing: -0.02em; hyphens: manual; overflow-wrap: normal; }
@media (max-width: 767px) { .b-astro-hero3d__title { font-size: clamp(32px, 9.4vw, 56px); } }
.b-astro-hero3d__eyebrow { display: inline-block; padding: 2px 12px; font-weight: 600; background: var(--c-surface); color: var(--c-ink); border: 3px solid var(--c-ink); border-radius: 999px; }
.b-astro-hero3d__stage { transform: rotate(1.2deg); background: var(--c-accent); border: 3px solid var(--c-ink); border-radius: 32px; box-shadow: 12px 12px 0 var(--c-ink); overflow: hidden; }

/* ---------- Бегущая строка ---------- */
.b-fun-marquee__viewport { background: var(--c-accent-2); color: var(--c-on-accent-2); border-top: 3px solid var(--c-ink); border-bottom: 3px solid var(--c-ink); transform: rotate(-1.2deg) scale(1.02); }
.b-fun-marquee__item { font-family: var(--font-head); font-weight: 800; }
.b-fun-marquee__item::after { border-radius: 0; background: var(--c-ink); }

/* ---------- Заголовки разделов ---------- */
.b-features-numbers__text { color: inherit; }
.b-base-heading__title { font-family: var(--font-head); font-weight: 800; letter-spacing: -0.02em; line-height: 1.04; }
.b-base-heading__sub { font-size: 19px; }

/* ---------- Карточки и наклейки ---------- */
/* карточка: толстая обводка, жёсткая тень, лёгкий наклон через чётность */
.card { border: 3px solid var(--c-ink); border-radius: var(--radius); box-shadow: 8px 8px 0 var(--c-ink); }
.b-cards-grid__card:nth-child(odd), .b-features-numbers__item:nth-child(odd) { transform: rotate(-0.4deg); }
.b-cards-grid__card:nth-child(even) { transform: rotate(0.4deg); box-shadow: 8px 8px 0 var(--c-accent-2); }
.b-cards-grid__media { border-bottom: 3px solid var(--c-ink); }
.b-cards-grid__name { font-family: var(--font-head); font-weight: 800; }
.b-cards-grid__tag { font-weight: 600; border: 2px solid var(--c-ink); border-radius: 999px; background: var(--c-surface); color: var(--c-ink); }

/* цифры: плашки разного цвета, как в варианте */
.b-features-numbers__item { background: var(--c-surface); border: 3px solid var(--c-ink); border-radius: var(--radius); box-shadow: 8px 8px 0 var(--c-ink); }
.b-features-numbers__item:nth-child(1) { background: var(--c-accent); color: var(--c-on-accent); }
.b-features-numbers__item:nth-child(4) { background: var(--c-accent-2); color: var(--c-on-accent-2); }
.b-features-numbers__value { font-family: var(--font-head); font-weight: 900; letter-spacing: -0.02em; }

/* ряды с картинками и список пунктов */
.b-features-rows__img { border: 3px solid var(--c-ink); border-radius: 16px; box-shadow: 6px 6px 0 var(--c-ink); }
.b-features-rows__head { font-family: var(--font-head); font-weight: 800; }
.b-features-checklist__item { border-bottom: 2px solid var(--c-ink); }
.b-features-checklist__ico { color: var(--c-accent); }

/* логотипы-клиенты: пилюли с обводкой */
.b-people-logos__item { border: 3px solid var(--c-ink); border-radius: 999px; background: var(--c-surface); box-shadow: 4px 4px 0 var(--c-ink); }
.b-people-logos__name { font-weight: 700; }

/* строки игр: чередуем тени */
.b-cards-list__row { padding: 10px 16px; border: 3px solid var(--c-ink); border-radius: 16px; box-shadow: 5px 5px 0 var(--c-ink); background: var(--c-surface); }
.b-cards-list__row:nth-child(3n + 1) { transform: rotate(-0.8deg); }
.b-cards-list__row:nth-child(3n + 2) { transform: rotate(0.6deg); }
.b-cards-list__row:nth-child(3n) { transform: rotate(-0.4deg); box-shadow: 5px 5px 0 var(--c-accent-2); }
.b-cards-list__note { font-weight: 600; border: 2px dashed var(--c-ink); border-radius: 10px; padding: 6px 12px; }

/* товары */
.b-shop-products__item { border: 3px solid var(--c-ink); border-radius: 24px; box-shadow: 8px 8px 0 var(--c-ink); }
.b-shop-products__item:nth-child(even) { transform: rotate(0.4deg); box-shadow: 8px 8px 0 var(--c-accent-2); }
.b-shop-products__media { border: 3px solid var(--c-ink); border-radius: 16px; }
.b-shop-products__price { border: 2px dashed var(--c-ink); border-radius: 999px; }

/* ---------- Изображение с обводкой ---------- */
.b-base-image__img { border: 3px solid var(--c-ink); box-shadow: 10px 10px 0 var(--c-ink); }

/* ---------- Калькулятор и тарифы ---------- */
.b-price-calc__box { border: 3px solid var(--c-ink); border-radius: 28px; box-shadow: 10px 10px 0 var(--c-ink); background: var(--c-surface); }
.b-price-calc__sum { font-family: var(--font-head); font-weight: 900; letter-spacing: -0.02em; background: var(--c-surface); border: 3px solid var(--c-ink); border-radius: 20px; box-shadow: 8px 8px 0 var(--c-ink); }
.b-price-calc__cta { border-radius: 12px; }
.b-price-plans__item { border: 3px solid var(--c-ink); border-radius: 24px; box-shadow: 8px 8px 0 var(--c-ink); }
.b-price-plans__item--hit { background: var(--c-accent); color: var(--c-on-accent); }
.b-price-plans__name { font-family: var(--font-head); font-weight: 800; }
.b-price-plans__from { font-family: var(--font-head); font-weight: 800; }

/* ---------- Статьи и вопросы ---------- */
.b-blog-feed__item { border: 3px solid var(--c-ink); border-radius: 26px; box-shadow: 8px 8px 0 var(--c-ink); }
.b-blog-feed__item:nth-child(even) { box-shadow: 8px 8px 0 var(--c-accent); }
.b-blog-feed__date { border: 2px solid var(--c-ink); border-radius: 999px; }
.b-blog-feed__title { font-family: var(--font-head); font-weight: 800; }
.b-fun-faq__item { background: var(--c-surface); border: 3px solid var(--c-ink); border-radius: 16px; box-shadow: 6px 6px 0 var(--c-ink); margin-bottom: 12px; }
.b-fun-faq__q { font-family: var(--font-head); font-weight: 700; }
.b-cta-band__panel { background: var(--c-accent); color: var(--c-on-accent); border: 3px solid var(--c-ink); border-radius: 28px; box-shadow: 12px 12px 0 var(--c-ink); transform: rotate(-0.6deg); }
.b-cta-band__title { font-family: var(--font-head); font-weight: 900; }

/* ---------- Подвал: зона акцента, текст на нём ---------- */
.s2-foot { background: var(--c-accent); --c-ink: var(--c-on-accent); --c-soft: var(--c-on-accent); --c-line: var(--c-on-accent); }
.s2-foot .b-cta-buttons__title { font-family: var(--font-head); font-weight: 900; letter-spacing: -0.02em; line-height: 1.04; }
.s2-foot .btn--primary { background: var(--c-ink); color: var(--c-bg); }
.s2-foot .btn--outline { background: transparent; color: var(--c-on-accent); border-color: var(--c-on-accent); }
.b-footer-columns__title { font-family: var(--font-head); font-weight: 700; }
.b-footer-columns__copy { font-size: 14px; }

/* ---------- Кнопки ---------- */
.btn { border-radius: 12px; font-family: var(--font-head); font-weight: 700; transition: transform 0.12s ease-out, box-shadow 0.12s ease-out; }
.btn:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 0 var(--c-ink); }
.btn:active { transform: translate(4px, 4px); box-shadow: 0 0 0 0 var(--c-ink); }

/* ---------- Движение ---------- */
@media (prefers-reduced-motion: reduce) {
  .btn { transition: none; }
  .b-fun-marquee__track { animation: none; }
}

/* ---------- Телефон ---------- */
@media (max-width: 899px) {
  .b-astro-hero3d__title { font-size: clamp(34px, 10.4vw, 56px); }
  .b-astro-hero3d__stage { transform: rotate(0.8deg); margin-right: 12px; box-shadow: 8px 8px 0 var(--c-ink); }
  .card { box-shadow: 6px 6px 0 var(--c-ink); border-radius: 24px; }
  .b-cards-grid__card:nth-child(even) { box-shadow: 6px 6px 0 var(--c-accent-2); }
  .b-price-plans__item, .b-shop-products__item { box-shadow: 6px 6px 0 var(--c-ink); }
}`;

const SITE_DESCRIPTION = 'Выездной VR на день рождения и корпоратив в Москве. Привозим автономные шлемы, свои игры ASTRO Games и Майнкрафт VR, оператор ведёт раунды. Калькулятор тарифов.';

export default {
  id: 's2-brutal',
  name: 'Необрутализм',
  description: 'Толстые чёрные обводки, жёсткие тени и наклонные плашки; герои поднимаются по ступеням и перекладывают колоду игр при прокрутке.',
  thumb: '../_shots/s2.jpg',
  create() {
    const project = newProject('ASTRO VR', {
      theme: {
        palette: 'oat',
        colors: {},
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        style: 'brutal',
        radius: 24,
        container: 1280,
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR-праздник в Москве',
        description: SITE_DESCRIPTION,
      },
    });
    project.pages[0].blocks = pageBlocks();
    return project;
  },
};
