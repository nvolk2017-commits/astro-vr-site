// Шаблон «Трейлер» (v2-trailer): вариант ../v2-trailer/ перенесён в блоки конструктора.
// Порядок разделов и тексты взяты из ../v2-trailer/index.html и ../shared/data.js.
// Сцены на прокрутке (кадры трейлера, четыре героя, склейки, киноплёнка, стена квестов) — блоками
// «Сцена с кодом» (misc.scene) с настоящим кодом варианта, приведённым к самодостаточному виду.
// Картинки и ролики внутри сцен подставляются скриптом сцены (поле data-src не нужно вручную).

import { BRAND, NAV, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, ARTICLES, PARTNERS, FAQ, CLIENTS } from '../../shared/data.js';
import { newProject, newBlock } from '../engine/model.js';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad2 = (n) => (n < 10 ? '0' : '') + n;
const SHARED_IMG = (name) => '../shared/img/' + name;
const SHARED_VIDEO = (name) => '../shared/video/' + name;

// Кольцо из ролика: три овала одного цвета (currentColor), блик — цвет текста темы.
const RING = '<svg viewBox="0 0 1000 400" fill="none" aria-hidden="true">'
  + '<ellipse cx="500" cy="204" rx="474" ry="166" stroke="currentColor" stroke-opacity=".55" stroke-width="30"/>'
  + '<ellipse cx="500" cy="198" rx="474" ry="166" stroke="currentColor" stroke-width="24"/>'
  + '<ellipse class="v2-ring__hi" cx="500" cy="192" rx="474" ry="166" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="14 36 5 45" stroke-dashoffset="-56"/>'
  + '</svg>';
const rings = (kind, list) => `<div class="v2-rings v2-rings--${kind}" aria-hidden="true">${list.map((k) => `<div class="v2-ring v2-ring--${k}">${RING}</div>`).join('')}</div>`;

// ---------- Разметка сцен ----------

function reelHtml() {
  const facts = ASTRO_GAMES && KANIKULY ? [
    ['от 4 м²', 'хватит для игры'], ['6+', 'игры для всех возрастов'], ['15 минут', 'на монтаж зоны'], ['до 30', 'игроков на арене в ASTRO Games'],
  ] : [];
  return `
<div class="v2-reel">
  <div class="v2-reel__pin">
    <canvas class="v2-reel__canvas" aria-hidden="true"></canvas>
    <div class="v2-reel__third">
      <h1 class="v2-reel__h1">VR-праздник приезжает к&nbsp;вам</h1>
      <p>Выездной VR в&nbsp;Москве: привозим автономные шлемы, за&nbsp;15&nbsp;минут собираем игровую зону и&nbsp;ведём игры с&nbsp;оператором. Дома, в&nbsp;офисе, школе или ресторане.</p>
      <div class="v2-reel__actions">
        <a class="btn btn--primary" href="#calc">Рассчитать праздник</a>
        <a class="btn btn--outline" href="#astro-games">Трейлер целиком</a>
      </div>
    </div>
    <div class="v2-reel__end" aria-hidden="true">
      <p class="v2-reel__endline">Надели шлемы — и&nbsp;вся компания уже в&nbsp;игре</p>
      <ul class="v2-reel__facts">${facts.map(([k, v]) => `<li><b>${esc(k)}</b> ${esc(v)}</li>`).join('')}</ul>
    </div>
    <div class="v2-reel__tc" aria-hidden="true">
      <span class="v2-reel__hint">Листайте, чтобы смотреть</span>
      <span class="v2-reel__time"><b class="v2-reel__now">00:00</b> / 00:12</span>
      <span class="v2-reel__bar"><i></i></span>
    </div>
  </div>
</div>`;
}

function castHtml() {
  return `
<div class="v2-cast">
  <div class="v2-cast__pin">
    ${rings('cast', ['a', 'b', 'c'])}
    <div class="v2-cast__floor" aria-hidden="true"></div>
    <canvas class="v2-cast__canvas" aria-hidden="true"></canvas>
    <div class="v2-cast__copy">
      <h2>Четыре героя на&nbsp;выбор</h2>
      <p>В&nbsp;«Галактических каникулах» каждый гость выбирает героя и&nbsp;играет за&nbsp;свою команду: «Звёзды» против «Комет».</p>
    </div>
    <ul class="v2-cast__names">${HEROES.map((h) => `<li><i style="background:${esc(h.color)}"></i>${esc(h.name)}</li>`).join('')}</ul>
  </div>
</div>`;
}

function cutHtml(kind) {
  if (kind === 'cut8') {
    return `
<div class="v2-cut v2-cut--lime">
  <div class="v2-cut__pin">
    <div class="v2-cut__field">
      ${rings('cut', ['b', 'c'])}
      <p class="v2-cut__title"><span class="v2-cut__num">8</span><span class="v2-cut__word">игр</span></p>
      <p class="v2-cut__pill">Галактические каникулы</p>
      <p class="v2-cut__sub">${esc(KANIKULY.lead)}</p>
    </div>
  </div>
</div>`;
  }
  const formats = [...ASTRO_GAMES.formats, ...ASTRO_GAMES.facts.slice(2)];
  return `
<div class="v2-cut v2-cut--duo">
  <div class="v2-cut__pin">
    <div class="v2-cut__field v2-cut__field--sun">
      <p class="v2-cut__title v2-cut__title--row"><span class="v2-cut__pre">до</span><span class="v2-cut__num">30</span><span class="v2-cut__word">игроков</span></p>
      <p class="v2-cut__pill v2-cut__pill--night">на арене одновременно</p>
    </div>
    <div class="v2-cut__field v2-cut__field--teal">
      <ul class="v2-formats">${formats.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('')}</ul>
    </div>
  </div>
</div>`;
}

function filmHtml() {
  const shots = KANIKULY.games.map((g, i) => `
    <li class="v2-shot">
      <div class="v2-shot__frame">
        <span class="v2-shot__no">${esc(g.no)}</span>
        <video muted playsinline loop preload="none" width="960" height="540" data-i="${i}" aria-label="Фрагмент игры «${esc(g.name)}»"></video>
      </div>
      <div class="v2-shot__body">
        <h3>${esc(g.name)}</h3>
        <p class="v2-shot__meta">${esc(g.place)} · ${esc(g.skill)}</p>
        <p class="v2-shot__rule">${esc(g.rule)}</p>
        <p class="v2-shot__twist"><b>Поворот:</b> ${esc(g.twist)}</p>
      </div>
    </li>`).join('');
  return `
<div class="v2-film">
  <div class="v2-film__pin">
    <header class="v2-film__head">
      <h2>Восемь игр — восемь миров</h2>
      <p class="v2-film__count" aria-hidden="true"><b class="v2-film__now">01</b> / 08</p>
      <div class="v2-film__segs" aria-hidden="true">${KANIKULY.games.map(() => '<i></i>').join('')}</div>
    </header>
    <div class="v2-film__viewport" tabindex="0" aria-label="Игры «Галактических каникул», прокрутите в сторону">
      <ol class="v2-film__track">${shots}</ol>
    </div>
  </div>
</div>`;
}

function wallHtml() {
  const quests = MINECRAFT.quests.map((q, i) => `
    <article class="v2-quest${i === 0 ? ' v2-quest--big' : ''}">
      <img data-q="${i}" alt="Квест «${esc(q.name)}»" width="1600" height="900" loading="lazy">
      <div class="v2-quest__body">
        <h3>${esc(q.name)}</h3>
        <div class="v2-quest__meta">${esc(q.genre)} · ${esc(q.age)} · ${esc(q.duration)}</div>
        <p>${esc(q.logline)}</p>
      </div>
    </article>`).join('');
  const modes = `
    <div class="v2-modes">
      <h3>Три соревновательных режима</h3>
      <ul>${MINECRAFT.modes.map((m) => `<li><b>${esc(m.name)}. ${esc(m.subtitle)}</b><span>${esc(m.round)}</span><small>${esc(m.genre)}. ${esc(m.teams)}</small></li>`).join('')}</ul>
    </div>`;
  return `
<div class="v2-wallsec">
  <div class="v2-wall">${quests}${modes}</div>
</div>`;
}

// ---------- Код сцен (JavaScript-модули). Текст пишется без шаблонных строк: код попадает в сайт как есть ----------

const REEL_JS = String.raw`// Сцена «Трейлер по кадрам» (первый экран). Кадры ../shared/frames/f001.webp … f144.webp листаются прокруткой.
// Тексты и кнопки правьте в HTML сцены выше. Кадры: 144 файла f001…f144 в папке ../shared/frames/.
import { clamp, map, reduced, onScroll } from '../shared/scroll.js';

var reel = root.querySelector('.v2-reel');
var pin = root.querySelector('.v2-reel__pin');
var cv = root.querySelector('.v2-reel__canvas');
var g = cv.getContext('2d');
var third = root.querySelector('.v2-reel__third');
var end = root.querySelector('.v2-reel__end');
var tcNow = root.querySelector('.v2-reel__now');
var tcBar = root.querySelector('.v2-reel__bar i');
var N = 144;
var frames = new Array(N), ready = new Array(N);
var want = 0, drawn = -1, band = false, bandK = 0.75;

function src(i) {
  var s = String(i + 1);
  while (s.length < 3) s = '0' + s;
  return '../shared/frames/f' + s + '.webp';
}
function cssVar(n) { return getComputedStyle(reel).getPropertyValue(n).trim(); }
function nearest(i) {
  for (var d = 0; d < N; d++) {
    if (i - d >= 0 && ready[i - d]) return i - d;
    if (i + d < N && ready[i + d]) return i + d;
  }
  return -1;
}
function paint(force) {
  var i = nearest(want);
  if (i < 0 || (i === drawn && !force)) return;
  drawn = i;
  var im = frames[i], W = cv.width, H = cv.height, iw = im.naturalWidth, ih = im.naturalHeight;
  var s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
  if (band) {
    g.fillStyle = cssVar('--c-bg') || '#1d0a4d';
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.38; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); g.globalAlpha = 1;
    var bh = W * bandK, sw = ih / bandK;
    g.drawImage(im, (iw - sw) / 2, 0, sw, ih, 0, 0, W, bh);
  } else {
    g.drawImage(im, (W - w) / 2, (H - h) * 0.4, w, h);
  }
}
function size() {
  var cw = cv.clientWidth, ch = cv.clientHeight;
  if (!cw || !ch) return;
  var dpr = Math.min(window.devicePixelRatio || 1, cw < 800 ? 2 : 1.5);
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  band = cw / ch < 1.15;
  bandK = clamp((ch - 440) / cw, 0.75, 0.82);
  reel.classList.toggle('is-band', band);
  if (band) pin.style.setProperty('--band-bottom', Math.round(cw * bandK) + 'px');
  paint(true);
}
function load(i, tries) {
  return new Promise(function (done) {
    var im = new Image();
    im.decoding = 'async';
    im.onload = function () {
      frames[i] = im; ready[i] = true;
      if (drawn < 0 || Math.abs(i - want) <= Math.abs(drawn - want)) paint(false);
      done();
    };
    im.onerror = function () {
      if (tries > 0) setTimeout(function () { load(i, tries - 1).then(done); }, 700);
      else done();
    };
    im.src = src(i);
  });
}
function loadRest() {
  // сначала редкая сетка кадров, чтобы листать можно было сразу, потом заполняются промежутки
  var order = [], seen = {};
  seen[0] = true;
  [24, 12, 6, 3, 2, 1].forEach(function (k) {
    for (var i = 0; i < N; i += k) if (!seen[i]) { seen[i] = true; order.push(i); }
  });
  var next = 0;
  function worker() {
    if (next >= order.length || !root.isConnected) return Promise.resolve();
    return load(order[next++], 2).then(worker);
  }
  return Promise.all([worker(), worker(), worker(), worker()]);
}
function frame() {
  if (!root.isConnected) return;
  var r = reel.getBoundingClientRect(), h = r.height - window.innerHeight;
  var p = h <= 0 ? 0 : clamp(-r.top / h);
  var fp = map(p, 0.04, 0.96);
  want = Math.round(fp * (N - 1));
  paint(false);
  var o = reduced ? 1 : 1 - map(p, 0.025, 0.1), e = map(p, 0.86, 0.94);
  third.style.opacity = o.toFixed(3);
  third.style.transform = 'translateY(' + ((1 - o) * 40).toFixed(1) + 'px)';
  third.style.visibility = o < 0.02 ? 'hidden' : '';
  end.style.opacity = e.toFixed(3);
  end.style.transform = band ? 'translateY(' + ((1 - e) * 24).toFixed(1) + 'px)' : 'translateY(-50%) translateX(' + ((e - 1) * 32).toFixed(1) + 'px)';
  var sec = Math.min(12, Math.floor(fp * 12));
  tcNow.textContent = '00:' + pad(sec);
  tcBar.style.transform = 'scaleX(' + fp.toFixed(4) + ')';
}
function pad(n) { return (n < 10 ? '0' : '') + n; }

if (reduced) reel.classList.add('is-static');
new ResizeObserver(function () { size(); frame(); }).observe(cv);
var off = onScroll(function () { if (!root.isConnected) { off(); return; } frame(); });
size();
frame();
load(0, 2).then(function () { paint(true); if (!reduced) loadRest(); });
`;

const CAST_JS = String.raw`// Сцена «Четыре героя в ряд»: 3D-герои из ../shared/hero3d.js выходят справа и поворачиваются к зрителю.
// Имена в HTML сцены выше. Порядок героев — массив IDS: кошка, инопланетянин, осьминог, зайка.
import { clamp, lerp, map, easeOut, easeInOut, reduced, onScroll } from '../shared/scroll.js';

var IDS = ['cat', 'alien', 'octopus', 'bunny'];
var sec = root.querySelector('.v2-cast');
var pin = root.querySelector('.v2-cast__pin');
var cvs = root.querySelector('.v2-cast__canvas');
var names = [].slice.call(root.querySelectorAll('.v2-cast__names li'));
var TAN = Math.tan((26 / 2) * Math.PI / 180);
var STRIDE = 1.15;
var stage = null, cast = [], lay = null, castP = 0, started = false;

function cssVar(n) { return getComputedStyle(pin).getPropertyValue(n).trim(); }
function layout() {
  var W = pin.clientWidth, H = pin.clientHeight;
  if (!W || !H) return;
  var aspect = W / H, narrow = W < 720;
  // на телефоне герои стоят плотнее и в шахматном порядке по глубине
  var gap = narrow ? 0.37 : 0.72, span = 3 * gap + (narrow ? 0.46 : 0.6);
  var d = Math.max(narrow ? 5 : 4.4, span / (2 * TAN * aspect * (narrow ? 0.97 : 0.8)));
  var visH = 2 * TAN * d, feet = narrow ? 0.72 : 0.84;
  var lookY = (feet - 0.5) * visH, camY = lookY + 0.1;
  lay = { d: d, visW: visH * aspect, lookY: lookY, camY: camY, narrow: narrow, xs: IDS.map(function (_, i) { return (i - 1.5) * gap; }) };
  // подписи под ногами: проецируем точку пола через конечное положение камеры
  var fy = lookY - camY, fz = -d, fl = Math.hypot(fy, fz);
  lay.xs.forEach(function (x, i) {
    var ry = -camY, rz = -d;
    var depth = (ry * fy + rz * fz) / fl, up = (ry * -fz + rz * fy) / fl;
    var sx = x / (depth * TAN * aspect), sy = up / (depth * TAN);
    var el = names[i];
    if (!el) return;
    el.style.left = ((0.5 + sx / 2) * W).toFixed(1) + 'px';
    el.style.top = ((0.5 - sy / 2) * H + (narrow ? 16 + (i % 2) * 40 : 20)).toFixed(1) + 'px';
  });
  pose();
}
function pose() {
  if (!lay) return;
  var p = reduced ? 1 : castP;
  pin.style.setProperty('--p', p.toFixed(4));
  names.forEach(function (el, i) {
    var o = map(p, 0.76 + i * 0.025, 0.84 + i * 0.025);
    el.style.opacity = o.toFixed(3);
    el.style.transform = 'translate(-50%, ' + ((1 - o) * 12).toFixed(1) + 'px)';
  });
  if (!stage || !cast.length) return;
  var dolly = lerp(1.12, 1, easeOut(map(p, 0, 0.7)));
  stage.cam.distance = lay.d * dolly; stage.cam.y = lay.camY; stage.cam.lookY = lay.lookY; stage.cam.x = 0;
  var travel = lay.visW * 1.12 + 0.9;
  cast.forEach(function (h, i) {
    var t0 = 0.03 + i * 0.07, k = clamp((p - t0) / 0.4);
    var left = (1 - k) * travel;
    var q = clamp((p - t0 - 0.4) / 0.09);
    h.x = lay.xs[i] + left;
    h.z = lay.narrow ? (i % 2 ? -0.32 : 0.12) : 0;
    h.walk = -left * STRIDE;
    h.yaw = lerp(-Math.PI / 2, 0, easeInOut(q));
    h.y = Math.sin(q * Math.PI) * 0.035;
  });
  stage.touch();
}
function start() {
  if (started) return;
  started = true;
  import('../shared/hero3d.js').then(function (m) {
    var st = new m.HeroStage(cvs, { rim: 0xb7f03c, shadow: '#000000', shadowOpacity: 0.5, dprMax: window.innerWidth < 800 ? 1.5 : 2 });
    var hs = [], chain = Promise.resolve();
    IDS.forEach(function (id) {
      chain = chain.then(function () { return st.add(id, { x: 99 }).then(function (h) { hs.push(h); }); });
    });
    return chain.then(function () {
      try { st.setRim(cssVar('--c-accent-2') || '#b7f03c', 2.4); } catch (e) { /* контровый свет не обязателен */ }
      stage = st; cast = hs; layout();
    });
  }).catch(function () { cvs.hidden = true; });
}
function frame() {
  if (!root.isConnected) return;
  var r = sec.getBoundingClientRect(), h = r.height - window.innerHeight;
  castP = h <= 0 ? 0 : clamp(-r.top / h);
  pose();
}

if (reduced) sec.classList.add('is-static');
var io = new IntersectionObserver(function (es) {
  if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
}, { rootMargin: '250% 0px' });
io.observe(sec);
new ResizeObserver(function () { layout(); }).observe(pin);
var off = onScroll(function () {
  if (!root.isConnected) { off(); if (stage) stage.dispose(); return; }
  frame();
});
frame();
`;

const CUT_JS = String.raw`// Склейка: цветное поле расширяется при прокрутке, текст и подпись появляются по очереди.
import { clamp, map, easeOut, easeInOut, reduced, onScroll } from '../shared/scroll.js';

var MODE = '__MODE__';
var cut = root.querySelector('.v2-cut');
function frame() {
  if (!root.isConnected) return;
  if (reduced) return;
  var r = cut.getBoundingClientRect(), vh = window.innerHeight, h = r.height - vh;
  var p = h <= 0 ? 0 : clamp(-r.top / h);
  var e = clamp((vh - r.top) / vh);
  var s = cut.style;
  if (MODE === 'cut8') {
    s.setProperty('--a', (map(e, 0.35, 1) * 0.3 + easeInOut(map(p, 0, 0.32)) * 0.7).toFixed(4));
    s.setProperty('--b', easeOut(map(p, 0.02, 0.5)).toFixed(4));
    s.setProperty('--c', easeOut(map(p, 0.36, 0.56)).toFixed(4));
  } else {
    s.setProperty('--a', easeOut(map(e, 0.15, 0.95)).toFixed(4));
    s.setProperty('--b', easeOut(map(p, 0, 0.3)).toFixed(4));
    s.setProperty('--c', easeInOut(map(p, 0.06, 0.42)).toFixed(4));
    s.setProperty('--d', easeOut(map(p, 0.34, 0.54)).toFixed(4));
  }
}
if (reduced) cut.classList.add('is-static');
var off = onScroll(function () { if (!root.isConnected) { off(); return; } frame(); });
frame();
`;

const FILM_JS = String.raw`// Киноплёнка восьми игр: на компьютере лента едет по прокрутке, на телефоне листается пальцем.
// Ролики и постеры подставляются из списков ниже (пути к файлам в shared/video и shared/img).
import { clamp, reduced, onScroll } from '../shared/scroll.js';

var VIDEOS = __VIDEOS__;
var POSTERS = __POSTERS__;
var film = root.querySelector('.v2-film');
var vp = root.querySelector('.v2-film__viewport');
var track = root.querySelector('.v2-film__track');
var now = root.querySelector('.v2-film__now');
var segs = [].slice.call(root.querySelectorAll('.v2-film__segs i'));
var shots = [].slice.call(root.querySelectorAll('.v2-shot'));
var vids = [].slice.call(root.querySelectorAll('.v2-shot video'));
var dist = 0, swipe = false, idx = -1;

vids.forEach(function (v, i) { v.src = VIDEOS[i]; v.poster = POSTERS[i]; });
function setIdx(i) {
  if (i === idx) return;
  idx = i;
  now.textContent = (i < 9 ? '0' : '') + (i + 1);
  segs.forEach(function (s, k) { s.classList.toggle('is-on', k <= i); });
}
function centerIdx(offset) {
  var mid = offset + vp.clientWidth / 2, best = 0, bd = 1e9;
  shots.forEach(function (s, i) {
    var d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}
function frame() {
  if (!root.isConnected) return;
  if (swipe) { setIdx(centerIdx(vp.scrollLeft)); return; }
  if (dist <= 0) return;
  var r = film.getBoundingClientRect(), h = r.height - window.innerHeight;
  var p = h <= 0 ? 0 : clamp(-r.top / h);
  var off2 = p * dist;
  track.style.transform = 'translate3d(' + (-off2).toFixed(1) + 'px,0,0)';
  setIdx(centerIdx(off2));
}
function size() {
  swipe = reduced || window.innerWidth < 800;
  film.classList.toggle('is-swipe', swipe);
  if (swipe) { film.style.height = ''; track.style.transform = ''; dist = 0; }
  else {
    dist = Math.max(0, track.scrollWidth - vp.clientWidth);
    film.style.height = 'calc(100svh + ' + Math.round(dist) + 'px)';
  }
  frame();
}
if (!reduced) {
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) v.play().catch(function () {}); else v.pause();
    });
  }, { threshold: 0.5 });
  vids.forEach(function (v) { vio.observe(v); });
}
vp.addEventListener('scroll', function () { if (swipe) setIdx(centerIdx(vp.scrollLeft)); }, { passive: true });
new ResizeObserver(size).observe(track);
var off = onScroll(function () { if (!root.isConnected) { off(); return; } frame(); });
size();
setIdx(0);
`;

const WALL_JS = String.raw`// Стена квестов: при прокрутке стена поворачивается к зрителю и встаёт прямо. Картинки квестов подставляются ниже.
import { clamp, map, easeOut, reduced, onScroll } from '../shared/scroll.js';

var IMGS = __QUESTS__;
var wall = root.querySelector('.v2-wall');
[].slice.call(root.querySelectorAll('.v2-quest img')).forEach(function (im, i) { im.src = IMGS[i]; });
function frame() {
  if (!root.isConnected || reduced) return;
  var r = wall.getBoundingClientRect(), vh = window.innerHeight;
  var vp = clamp((vh - r.top) / (vh + r.height));
  wall.style.setProperty('--t', easeOut(map(vp, 0.04, 0.38)).toFixed(4));
}
var off = onScroll(function () { if (!root.isConnected) { off(); return; } frame(); });
frame();
`;

// ---------- Стили сцен (только переменные темы) ----------

const SHADOW_CSS = (() => {
  const parts = [];
  for (let i = 1; i <= 8; i++) parts.push(`${i}px ${i * 2}px 0 var(--c-bg)`);
  return parts.join(', ');
})();

const SCENE_CSS = `
/* Сцена 1: трейлер по кадрам. Высота 460vh, кадр липкий на весь экран, текст поверх. */
.v2-reel { height: 460vh; background: var(--c-bg); }
.v2-reel__pin { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; }
.v2-reel__canvas { position: absolute; inset: 0; width: 100%; height: 100%; background: var(--c-surface); }
.v2-reel__third { position: absolute; left: 24px; bottom: 40px; width: min(760px, calc(100% - 48px)); padding: 32px 40px 36px; background: var(--c-bg); border: 1px solid var(--c-line); border-radius: var(--radius); will-change: transform, opacity; }
.v2-reel__h1 { font-family: var(--font-head); font-weight: 800; font-size: clamp(28px, 3.7vw, 54px); line-height: 1.04; text-transform: uppercase; }
.v2-reel__third p { margin-top: 16px; color: var(--c-soft); font-size: clamp(16px, 1.3vw, 18px); max-width: 56ch; }
.v2-reel__actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.v2-reel__end { position: absolute; left: 24px; top: 50%; width: min(440px, 36vw); padding: 28px 32px; background: var(--c-bg); border: 1px solid var(--c-line); border-radius: var(--radius); opacity: 0; transform: translateY(-50%); will-change: transform, opacity; }
.v2-reel__endline { font-family: var(--font-head); font-weight: 700; font-size: clamp(20px, 2vw, 28px); line-height: 1.2; }
.v2-reel__facts { margin-top: 20px; display: grid; gap: 8px; color: var(--c-soft); list-style: none; padding: 0; }
.v2-reel__facts b { color: var(--c-accent-2); font-weight: 600; font-variant-numeric: tabular-nums; }
.v2-reel__tc { position: absolute; right: 24px; bottom: 40px; display: grid; grid-template-columns: auto auto; align-items: center; gap: 8px 16px; padding: 12px 16px; background: var(--c-bg); border: 1px solid var(--c-line); border-radius: 16px; font-size: 14px; color: var(--c-soft); }
.v2-reel__time { font-variant-numeric: tabular-nums; text-align: right; }
.v2-reel__time b { color: var(--c-ink); font-weight: 600; }
.v2-reel__bar { grid-column: 1 / -1; position: relative; height: 4px; border-radius: 2px; background: var(--c-line); overflow: hidden; }
.v2-reel__bar i { position: absolute; inset: 0; transform-origin: left; transform: scaleX(0); background: var(--c-accent-2); }
.v2-reel.is-band .v2-reel__canvas { background: var(--c-bg); }
.v2-reel.is-band .v2-reel__third { left: 12px; right: 12px; bottom: 12px; width: auto; padding: 20px; }
.v2-reel.is-band .v2-reel__third p { margin-top: 12px; font-size: 15px; line-height: 1.45; }
.v2-reel.is-band .v2-reel__actions { margin-top: 16px; }
.v2-reel.is-band .v2-reel__actions .btn { flex: 1 1 100%; }
.v2-reel.is-band .v2-reel__tc { right: 12px; left: 12px; bottom: auto; top: calc(var(--band-bottom, 290px) + 12px); grid-template-columns: 1fr auto; }
.v2-reel.is-band .v2-reel__end { left: 12px; right: 12px; top: auto; bottom: 12px; width: auto; transform: none; padding: 20px; }
@media (max-height: 700px) { .v2-reel.is-band .v2-reel__third p { display: none; } }
.v2-reel.is-static { height: 100vh; height: 100svh; }
.v2-reel.is-static .v2-reel__third { opacity: 1; }
.v2-reel.is-static .v2-reel__end, .v2-reel.is-static .v2-reel__tc { display: none; }

/* Сцена 2: четыре героя выходят в ряд (3D) */
.v2-cast { height: 340vh; background: var(--c-bg); }
.v2-cast__pin { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; background: var(--c-bg); }
.v2-cast__canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.v2-cast__floor { position: absolute; left: -15vw; right: -15vw; bottom: -22vh; height: 52vh; border-radius: 50%; background: var(--c-surface); }
.v2-cast__copy { position: absolute; left: 24px; right: 24px; top: clamp(24px, 5vh, 56px); text-align: center; z-index: 2; }
.v2-cast__copy h2 { font-family: var(--font-head); font-weight: 800; font-size: clamp(28px, 3.5vw, 52px); line-height: 1.06; text-transform: uppercase; }
.v2-cast__copy p { margin: 16px auto 0; max-width: 52ch; color: var(--c-soft); font-size: clamp(16px, 1.3vw, 19px); }
.v2-cast__names { position: absolute; inset: 0; pointer-events: none; z-index: 2; list-style: none; margin: 0; padding: 0; }
.v2-cast__names li { position: absolute; left: 0; top: 0; transform: translate(-50%, 0); padding: 8px 16px; border-radius: 999px; background: var(--c-ink); color: var(--c-bg); font-family: var(--font-head); font-weight: 700; font-size: clamp(11px, 1.1vw, 16px); white-space: nowrap; opacity: 0; will-change: transform, opacity; }
.v2-cast__names i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 8px; vertical-align: 1px; }
.v2-cast.is-static { height: 100vh; height: 100svh; }

/* Кольца из ролика (общие для сцен героев и склеек) */
.v2-rings { position: absolute; inset: 0; pointer-events: none; }
.v2-ring { position: absolute; left: 50%; top: 50%; width: 130vw; height: auto; will-change: transform; }
.v2-ring svg { display: block; width: 100%; height: auto; overflow: visible; }
.v2-ring__hi { stroke: var(--c-ink); stroke-opacity: 0.8; fill: none; }
.v2-ring--a { color: var(--c-accent-2); }
.v2-ring--b { color: var(--c-accent); }
.v2-ring--c { color: var(--c-soft); }
.v2-rings--cast .v2-ring--a { width: 150vw; top: 78%; transform: translate(-50%, -50%) rotate(calc(-6deg + var(--p, 0) * 8deg)); }
.v2-rings--cast .v2-ring--b { width: 120vw; top: 70%; transform: translate(-50%, -50%) rotate(calc(8deg - var(--p, 0) * 13deg)); }
.v2-rings--cast .v2-ring--c { width: 92vw; top: 72%; transform: translate(-50%, -50%) rotate(calc(-3deg + var(--p, 0) * 7deg)); }
.v2-rings--cut .v2-ring--b { width: 180vw; transform: translate(-50%, -50%) rotate(calc(-10deg + var(--b, 1) * 12deg)); }
.v2-rings--cut .v2-ring--c { width: 160vw; top: 54%; transform: translate(-50%, -50%) rotate(calc(20deg - var(--b, 1) * 12deg)); }
@media (max-aspect-ratio: 1/1) {
  .v2-rings--cast .v2-ring--a { width: 330vw; top: 74%; }
  .v2-rings--cast .v2-ring--b { width: 270vw; top: 66%; }
  .v2-rings--cast .v2-ring--c { width: 200vw; top: 66%; }
  .v2-rings--cut .v2-ring--b { width: 440vw; }
  .v2-rings--cut .v2-ring--c { width: 370vw; }
}

/* Сцены 3 и 4: склейки на цветных полях («8 игр», «до 30 игроков») */
.v2-cut { height: 230vh; background: var(--c-bg); }
.v2-cut__pin { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; background: var(--c-bg); color: var(--c-bg); }
.v2-cut__field { position: absolute; inset: 0; display: grid; align-content: center; justify-items: center; text-align: center; padding: 40px 24px; background: var(--c-accent-2); color: var(--c-on-accent-2); clip-path: circle(calc(var(--a, 1) * 90vmax) at 50% 56%); will-change: clip-path; }
.v2-cut__title { position: relative; display: flex; align-items: baseline; justify-content: center; gap: 0.06em; font-family: var(--font-head); font-weight: 900; text-transform: uppercase; line-height: 0.84; transform: scale(calc(0.7 + var(--b, 1) * 0.3)); will-change: transform; }
.v2-cut__num { font-size: clamp(200px, 30vw, 440px); color: color-mix(in oklch, var(--c-on-accent) 88%, var(--c-ink)); letter-spacing: -0.04em; text-shadow: ${SHADOW_CSS}; }
.v2-cut__word { font-size: clamp(56px, 11vw, 176px); color: var(--c-bg); }
.v2-cut__pre { font-size: clamp(32px, 5vw, 80px); color: var(--c-bg); align-self: flex-start; margin-top: 0.5em; }
.v2-cut__pill { position: relative; margin-top: 32px; padding: 12px 24px; border-radius: 999px; background: var(--c-bg); color: var(--c-accent-2); font-family: var(--font-head); font-weight: 700; font-size: clamp(14px, 1.6vw, 22px); opacity: var(--c, 1); transform: translateY(calc((1 - var(--c, 1)) * 24px)); }
.v2-cut__pill--night { color: var(--c-ink); }
.v2-cut__sub { position: relative; margin-top: 20px; max-width: 46ch; font-size: clamp(17px, 1.5vw, 21px); font-weight: 500; color: var(--c-bg); opacity: var(--c, 1); transform: translateY(calc((1 - var(--c, 1)) * 24px)); }
.v2-cut--duo .v2-cut__field--sun { background: var(--c-accent); color: var(--c-on-accent); clip-path: ellipse(calc(var(--a, 1) * 62%) 140% at 0% 50%); justify-items: start; text-align: left; padding-left: 24px; z-index: 2; }
.v2-cut--duo .v2-cut__field--teal { background: var(--c-soft); color: var(--c-bg); clip-path: circle(calc(var(--c, 1) * 130vmax) at 100% 50%); justify-items: end; align-content: center; text-align: left; padding-right: 24px; }
.v2-cut--duo .v2-cut__title { transform-origin: left center; flex-wrap: wrap; justify-content: flex-start; max-width: 56vw; }
.v2-cut--duo .v2-cut__title .v2-cut__num, .v2-cut--duo .v2-cut__title .v2-cut__pre { color: var(--c-bg); }
.v2-cut--duo .v2-cut__num { font-size: clamp(160px, 26vw, 400px); }
.v2-cut--duo .v2-cut__word { font-size: clamp(40px, 6.4vw, 104px); flex-basis: 100%; margin-top: 0.1em; }
.v2-formats { width: min(360px, 30vw); display: grid; gap: 0; list-style: none; margin: 0; padding: 0; opacity: var(--d, 1); transform: translateX(calc((1 - var(--d, 1)) * 40px)); }
.v2-formats li { padding: 16px 0; border-top: 2px solid color-mix(in srgb, var(--c-bg) 28%, transparent); }
.v2-formats li:first-child { border-top: 0; }
.v2-formats b { display: block; font-family: var(--font-head); font-weight: 700; font-size: clamp(16px, 1.5vw, 22px); }
.v2-formats span { display: block; margin-top: 4px; font-size: 16px; line-height: 1.4; }
@media (max-width: 820px) {
  .v2-cut--duo .v2-cut__field--sun { clip-path: ellipse(140% calc(var(--a, 1) * 52%) at 50% 0%); align-content: start; padding-top: 32px; }
  .v2-cut--duo .v2-cut__title { max-width: none; }
  .v2-cut--duo .v2-cut__field--teal { clip-path: circle(calc(var(--c, 1) * 140vmax) at 50% 100%); justify-items: start; align-content: end; padding: 0 24px 28px; }
  .v2-formats { width: 100%; }
  .v2-formats li { padding: 10px 0; }
  .v2-formats span { font-size: 15px; }
}
.v2-cut.is-static { height: 100vh; height: 100svh; }

/* Сцена 5: киноплёнка восьми игр */
.v2-film { background: color-mix(in srgb, var(--c-bg) 84%, #000); }
.v2-film__pin { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; display: flex; flex-direction: column; background: color-mix(in srgb, var(--c-bg) 84%, #000); }
.v2-film__head { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 16px 24px; padding: clamp(24px, 4vh, 40px) 24px clamp(12px, 2vh, 24px); }
.v2-film__head h2 { font-family: var(--font-head); font-weight: 800; font-size: clamp(22px, 2.8vw, 40px); text-transform: uppercase; line-height: 1.06; }
.v2-film__count { font-family: var(--font-head); font-weight: 700; font-size: 18px; font-variant-numeric: tabular-nums; color: var(--c-soft); margin: 0; }
.v2-film__count b { color: var(--c-accent-2); font-weight: 700; }
.v2-film__segs { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; }
.v2-film__segs i { height: 6px; border-radius: 3px; background: var(--c-line); transition: background-color 0.3s ease; }
.v2-film__segs i.is-on { background: var(--c-accent-2); }
.v2-film__viewport { flex: 1; min-height: 0; display: flex; align-items: center; overflow: hidden; }
.v2-film__track { --shot-w: clamp(280px, min(44vw, calc((100svh - 470px) * 1.7778)), 640px); position: relative; display: flex; gap: 24px; width: max-content; list-style: none; margin: 0; padding: 48px 24px; background: color-mix(in srgb, var(--c-bg) 60%, #000); will-change: transform; }
.v2-film__track::before, .v2-film__track::after { content: ""; position: absolute; left: 0; right: 0; height: 6px; background-image: radial-gradient(circle, var(--c-line) 2.5px, transparent 3px); background-size: 24px 6px; background-repeat: repeat-x; }
.v2-film__track::before { top: 12px; }
.v2-film__track::after { bottom: 12px; }
.v2-shot { width: var(--shot-w); flex: none; }
.v2-shot__frame { position: relative; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; background: var(--c-surface); }
.v2-shot__frame video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.v2-shot__no { position: absolute; left: 12px; top: 12px; z-index: 1; min-width: 44px; height: 44px; padding: 0 8px; border-radius: 999px; display: grid; place-items: center; background: var(--c-accent-2); color: var(--c-on-accent-2); font-family: var(--font-head); font-weight: 800; font-size: 16px; font-variant-numeric: tabular-nums; }
.v2-shot__body { padding: 16px 4px 0; }
.v2-shot h3 { font-family: var(--font-head); font-size: clamp(18px, 1.7vw, 24px); line-height: 1.15; }
.v2-shot__meta { margin-top: 4px; font-size: 14px; color: var(--c-soft); }
.v2-shot__rule { margin-top: 8px; font-size: 16px; line-height: 1.45; color: var(--c-soft); }
.v2-shot__twist { margin-top: 8px; font-size: 14px; color: var(--c-ink); }
.v2-shot__twist b { color: var(--c-accent); font-weight: 600; }
.v2-film.is-swipe .v2-film__pin { position: static; height: auto; overflow: visible; }
.v2-film.is-swipe .v2-film__head { padding-top: clamp(56px, 8vw, 96px); }
.v2-film.is-swipe .v2-film__viewport { overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.v2-film.is-swipe .v2-film__viewport::-webkit-scrollbar { display: none; }
.v2-film.is-swipe .v2-film__track { --shot-w: min(82vw, 420px); gap: 16px; }
.v2-film.is-swipe .v2-shot { scroll-snap-align: center; }
.v2-film.is-swipe { padding-bottom: 40px; }

/* Сцена 6: стена квестов, поворачивается при прокрутке */
.v2-wallsec { max-width: 1280px; margin: 0 auto; padding: 24px; }
.v2-wall { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; transform-origin: 50% 0; transform: perspective(1400px) rotateX(calc((1 - var(--t, 1)) * 22deg)) scale(calc(0.92 + var(--t, 1) * 0.08)); will-change: transform; }
.v2-quest { position: relative; border-radius: var(--radius); overflow: hidden; background: var(--c-surface); border: 1px solid var(--c-line); display: grid; grid-template-rows: auto 1fr; }
.v2-quest img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; background: var(--c-surface); }
.v2-quest__body { padding: 16px 16px 20px; }
.v2-quest h3 { font-family: var(--font-head); font-size: 17px; line-height: 1.2; }
.v2-quest__meta { margin-top: 6px; font-size: 14px; color: var(--c-soft); font-variant-numeric: tabular-nums; }
.v2-quest p { margin-top: 8px; font-size: 15px; line-height: 1.45; color: var(--c-soft); }
.v2-quest--big { grid-column: span 2; grid-row: span 2; }
.v2-quest--big h3 { font-size: clamp(22px, 2.2vw, 30px); }
.v2-quest--big p { font-size: 17px; }
.v2-quest:not(.v2-quest--big) p { display: none; }
.v2-modes { grid-column: span 2; border-radius: var(--radius); background: var(--c-accent-2); color: var(--c-on-accent-2); padding: 20px 24px 8px; }
.v2-modes h3 { font-family: var(--font-head); font-size: 20px; line-height: 1.2; }
.v2-modes li { display: grid; grid-template-columns: 1fr auto; gap: 4px 16px; padding: 12px 0; border-top: 2px solid color-mix(in srgb, var(--c-on-accent-2) 20%, transparent); margin-top: 12px; }
.v2-modes li + li { margin-top: 0; }
.v2-modes b { font-weight: 700; }
.v2-modes span { font-size: 14px; font-variant-numeric: tabular-nums; text-align: right; }
.v2-modes small { grid-column: 1 / -1; font-size: 14px; line-height: 1.4; opacity: 0.8; }
@media (max-width: 1000px) { .v2-wall { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 560px) { .v2-wall { grid-template-columns: 1fr; transform: none; } .v2-quest--big, .v2-modes { grid-column: auto; grid-row: auto; } }
@media (prefers-reduced-motion: reduce) { .v2-wall { transform: none; } }
`;

// Части CSS сцен: каждая сцена несёт свои стили в поле css своего блока.
const cssPart = (from, to) => {
  const a = SCENE_CSS.indexOf(from);
  const b = to ? SCENE_CSS.indexOf(to) : -1;
  return SCENE_CSS.slice(a, b > a ? b : undefined);
};
const CSS_REEL = cssPart('/* Сцена 1', '/* Сцена 2');
const CSS_CAST = cssPart('/* Сцена 2', '/* Сцены 3 и 4');
const CSS_RINGS = cssPart('/* Кольца', '/* Сцены 3 и 4');
const CSS_CUT = cssPart('/* Сцены 3 и 4', '/* Сцена 5');
const CSS_FILM = cssPart('/* Сцена 5', '/* Сцена 6');
const CSS_WALL = cssPart('/* Сцена 6');

// ---------- Стиль варианта поверх блоков (theme.skinCss): только переменные темы ----------

const SKIN_CSS = `
/* ASTRO VR «Трейлер»: вид варианта v2-trailer поверх блоков.
   Цвета, радиусы и шрифты берутся из переменных темы, поэтому смена палитры в настройках перекрашивает всё. */

/* 1. Заголовки: капсом, плотный Unbounded (как в варианте) */
.blk h2, .blk .t-h2 { font-family: var(--font-head); font-weight: 800; text-transform: uppercase; letter-spacing: -0.01em; line-height: 1.06; }

/* 2. Кнопки: пилюли. Главная кнопка лаймовая (акцент 2 палитры), как «Рассчитать праздник» в варианте */
.blk .btn { min-height: 52px; padding: 12px 28px; border-radius: 999px; font-weight: 600; box-shadow: none; }
.blk .btn--primary { background: var(--c-accent-2); color: var(--c-on-accent-2); }
.blk .btn--primary:hover { filter: brightness(1.06); }
.blk .btn--outline { border: 1.5px solid color-mix(in srgb, var(--c-ink) 45%, transparent); }
.blk .btn--ghost { text-decoration: none; padding-left: 28px; padding-right: 28px; box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c-ink) 45%, transparent); }

/* 3. Карточки и плашки: тонкая обводка без теней, скругление как у плашек ролика */
.blk .card { border-radius: var(--radius); border: 1px solid var(--c-line); box-shadow: none; background: var(--c-surface); }

/* 4. Фоны разделов: через класс секции (поле «CSS-класс» в настройках блока). v2-deep — более тёмный тон */
.blk.v2-deep { background: color-mix(in srgb, var(--c-bg) 84%, #000); }
.blk.v2-foot { background: color-mix(in srgb, var(--c-bg) 84%, #000); border-top: 1px solid var(--c-line); }

/* 5. Шапка: закреплена сверху, тонкая линия снизу */
.blk.v2-nav { position: sticky; top: 0; z-index: 50; overflow: visible; background: var(--c-bg); border-bottom: 1px solid var(--c-line); }

/* 6. Сцены на прокрутке (класс v2-scene): липкий блок должен работать внутри секции, поэтому без overflow и полей */
.blk.v2-scene { overflow: visible; padding-top: 0; padding-bottom: 0; }
.blk.v2-scene > .blk__inner { max-width: none; padding-left: 0; padding-right: 0; }

/* 7. Финальный кадр: затемнение фотографии на фоне раздела */
.blk.v2-final { isolation: isolate; }
`;

// ---------- Блоки страницы ----------

// Блок с настройками по умолчанию из описания, затем свои значения. box — настройки секции.
function blk(type, props = {}, box = {}) {
  const b = newBlock(type, { box });
  Object.assign(b.props, props);
  return b;
}
const section = (padTop = 110, padBottom = 110, extra = {}) => ({ padTop, padBottom, anim: 'up', ...extra });
const scene = (extra = {}) => ({ padTop: 0, padBottom: 0, anim: 'none', width: 'full', cssClass: 'v2-scene', ...extra });
const sceneProps = (html, css, js, note) => ({ html, css, js, minHeight: 0, note });

function buildBlocks() {
  const list = [];
  const navLinks = NAV.map(([id, label]) => ({ label, href: '#' + id, target: '' }));
  list.push(blk('nav.bar', {
    logo: 'ASTRO VR',
    logoHref: '#top',
    links: navLinks,
    phone: BRAND.phone,
    phoneHref: BRAND.phoneHref,
    cta: { text: 'Рассчитать праздник', href: '#calc' },
    sticky: true,
  }, { padTop: 0, padBottom: 0, width: 'full', anim: 'none', cssClass: 'v2-nav' }));

  // 1. Первый экран: трейлер по кадрам
  list.push(blk('misc.scene', sceneProps(reelHtml(), CSS_REEL, REEL_JS, 'Первый экран варианта: кадры трейлера листаются прокруткой. Тексты — в HTML, кадры — ../shared/frames/. Высота 460vh задаётся в CSS сцены.'), scene({ anchor: 'top' })));

  // 2. Четыре героя в ряд (3D)
  list.push(blk('misc.scene', sceneProps(castHtml(), CSS_CAST, CAST_JS, '3D-герои из ../shared/hero3d.js. Порядок героев — массив IDS в коде. Имена — в HTML сцены.'), scene({ anchor: 'heroes' })));

  // 3. ASTRO Games: вступление и трейлер
  list.push(blk('cover.split', {
    eyebrow: 'Собственные игры для арены',
    title: ASTRO_GAMES.title,
    text: ASTRO_GAMES.lead,
    buttons: [],
    image: SHARED_IMG('ag-arena.webp'),
    imageAlt: 'Арена ASTRO Games',
    imageSide: 'right',
  }, section(110, 40, { anchor: 'astro-games' })));
  list.push(blk('features.checklist', {
    title: 'Параметры',
    columns: '1',
    items: ASTRO_GAMES.facts.map(([k, v]) => ({ text: `${k}: ${v}` })),
  }, section(0, 40)));
  list.push(blk('astro.trailer', {
    title: 'Трейлер «Галактических каникул»',
    lead: KANIKULY.lead,
    video: SHARED_VIDEO('trailer.mp4'),
    poster: SHARED_IMG('trailer-poster.webp'),
    button: 'Смотреть трейлер, 60 секунд со звуком',
    caption: `Трейлер, ${KANIKULY.trailer.seconds} секунд`,
  }, section(40, 110)));

  // 4. Склейка «8 игр»
  list.push(blk('misc.scene', sceneProps(cutHtml('cut8'), CSS_RINGS + CSS_CUT, CUT_JS.replace('__MODE__', 'cut8'), 'Склейка «8 игр»: поле раскрывается при прокрутке. Числа и подписи — в HTML.'), scene({ anchor: 'cut8' })));

  // 5. Киноплёнка восьми игр
  const VIDEOS = KANIKULY.games.map((g) => SHARED_VIDEO(g.video));
  const POSTERS = KANIKULY.games.map((g) => SHARED_IMG(g.thumb));
  list.push(blk('misc.scene', sceneProps(filmHtml(), CSS_FILM, FILM_JS.replace('__VIDEOS__', JSON.stringify(VIDEOS)).replace('__POSTERS__', JSON.stringify(POSTERS)), 'Киноплёнка восьми игр. Ролики — ../shared/video/gNN.mp4, постеры — ../shared/img/gNN-s.webp; списки VIDEOS и POSTERS в коде.'), scene({})));

  // 6. Склейка «до 30 игроков»
  list.push(blk('misc.scene', sceneProps(cutHtml('cut30'), CSS_RINGS + CSS_CUT, CUT_JS.replace('__MODE__', 'cut30'), 'Склейка «до 30 игроков»: жёлтое и бирюзовое поля при прокрутке, список форматов — в HTML.'), scene({})));

  // 7. Шесть миров
  list.push(blk('cards.grid', {
    title: 'Шесть миров ASTRO Games',
    lead: '',
    items: ASTRO_GAMES.worlds.map((w) => ({
      img: SHARED_IMG(w.img),
      name: w.name,
      tags: w.genre,
      text: `${w.logline} ${w.facts.map(([k, v]) => k + ': ' + v).join('. ')}.`,
    })),
  }, section(110, 110)));

  // 8. Майнкрафт VR: шапка
  list.push(blk('cover.split', {
    eyebrow: '',
    title: MINECRAFT.title,
    text: MINECRAFT.lead,
    buttons: [],
    image: SHARED_IMG(MINECRAFT.hero),
    imageAlt: 'Команда на краю скалы перед порталами в семь воксельных миров',
    imageSide: 'right',
  }, section(110, 40, { anchor: 'minecraft', cssClass: 'v2-deep' })));
  list.push(blk('features.checklist', {
    title: 'Параметры',
    columns: '1',
    items: MINECRAFT.facts.map(([k, v]) => ({ text: `${k}: ${v}` })),
  }, section(0, 40, { cssClass: 'v2-deep' })));

  // 9. Стена квестов (сцена с поворотом при прокрутке)
  const QUESTS = MINECRAFT.quests.map((q) => SHARED_IMG(q.img));
  list.push(blk('misc.scene', sceneProps(wallHtml(), CSS_WALL, WALL_JS.replace('__QUESTS__', JSON.stringify(QUESTS)), 'Стена квестов: поворачивается при прокрутке. Картинки — ../shared/img/mcq-qN-key.webp, список IMGS в коде.'), scene({ cssClass: 'v2-deep' })));

  // 10. VR-игры: титры
  list.push(blk('cards.list', {
    title: 'VR-игры',
    lead: VR_GAMES.lead,
    note: VR_GAMES.draft ? VR_GAMES.draftNote : '',
    items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
  }, section(110, 110, { anchor: 'vr-games' })));

  // 11. Товары
  list.push(blk('shop.products', {
    title: 'Товары',
    lead: PRODUCTS.lead,
    items: PRODUCTS.groups.flatMap((g) => g.items.map((it) => ({
      group: g.name,
      img: it.img ? SHARED_IMG(it.img) : '',
      name: it.name,
      text: it.text,
      price: it.price == null ? null : it.price,
      buttonText: '',
      href: '',
    }))),
  }, section(110, 110, { anchor: 'products', cssClass: 'v2-deep' })));

  // 12. Калькулятор тарифов
  list.push(blk('price.calc', {
    title: 'Сколько стоит праздник',
    lead: 'Выберите формат, число гостей и время. Покажем подходящий тариф и цену «от», точную сумму посчитает менеджер.',
  }, section(110, 110, { anchor: 'calc' })));

  // 13. Статьи
  list.push(blk('blog.feed', {
    title: 'Статьи',
    lead: '',
    items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })),
  }, section(110, 110, { anchor: 'articles', cssClass: 'v2-deep' })));

  // 14. Вопросы, партнёрам, клиенты
  list.push(blk('fun.faq', {
    title: 'Частые вопросы',
    items: FAQ.map(([q, a]) => ({ question: q, answer: a })),
    openFirst: false,
    single: false,
  }, section(110, 40)));
  list.push(blk('cta.band', {
    title: PARTNERS.title,
    text: PARTNERS.text,
    buttons: [{ text: 'Условия сотрудничества', href: PARTNERS.url, kind: 'primary', target: '_blank' }],
  }, section(0, 40)));
  list.push(blk('people.logos', {
    title: 'Клиенты',
    lead: '',
    items: CLIENTS.map((name) => ({ name, href: '' })),
  }, section(0, 110)));

  // 15. Финальный кадр
  list.push(blk('cover.center', {
    eyebrow: '',
    title: 'Соберём праздник под вашу компанию',
    text: 'Доставка, монтаж и демонтаж входят в стоимость.',
    buttons: [
      { text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' },
      { text: BRAND.phone, href: BRAND.phoneHref, kind: 'outline', target: '' },
    ],
  }, section(140, 140, {
    cssClass: 'v2-final',
    bg: { kind: 'image', color: '', color2: '', angle: 180, src: SHARED_IMG('ka-main.webp'), overlay: 0.55 },
  })));

  // 16. Подвал
  list.push(blk('footer.columns', {
    brandName: 'ASTRO VR',
    brandText: 'Играем там, где удобно вам',
    columns: [
      { title: 'Разделы', links: navLinks },
      {
        title: 'Связь',
        links: [
          { label: BRAND.phone, href: BRAND.phoneHref, target: '' },
          { label: 'Telegram', href: BRAND.telegram, target: '_blank' },
          { label: 'MAX', href: BRAND.max, target: '_blank' },
        ],
      },
      { title: 'Документы', links: BRAND.legal.map(([t, u]) => ({ label: t, href: u, target: '_blank' })) },
    ],
    copyright: BRAND.copyright,
  }, section(64, 48, { cssClass: 'v2-foot' })));

  return list;
}

export default {
  id: 'v2-trailer',
  name: 'Трейлер',
  description: 'Страница-ролик: первый экран листается кадрами, герои выходят в ряд, игры едут киноплёнкой. Тёмно-фиолетовая тема с лаймовыми кнопками и плоскими плашками.',
  thumb: '../_shots/v2.jpg',
  create() {
    const project = newProject('ASTRO VR', {
      theme: {
        palette: 'trailer',
        style: 'flat',
        radius: 28,
        container: 1280,
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR — выездной VR на праздники и мероприятия в Москве',
        description: 'Привозим VR-праздник туда, где удобно вам: автономные шлемы, собственные игры ASTRO Games и Майнкрафт VR, оператор и монтаж за 15 минут. День рождения от 29 900 ₽.',
        lang: 'ru',
      },
    });
    const page = project.pages[0];
    page.title = 'Главная';
    page.seo = {
      title: 'ASTRO VR — выездной VR на праздники и мероприятия в Москве',
      description: 'Привозим VR-праздник туда, где удобно вам: автономные шлемы, собственные игры ASTRO Games и Майнкрафт VR, оператор и монтаж за 15 минут.',
    };
    page.blocks = buildBlocks();
    return project;
  },
};
