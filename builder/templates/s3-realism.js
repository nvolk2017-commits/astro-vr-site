// Шаблон «3D Soft Realism» (вариант s3-realism). Страница собрана из блоков конструктора в том же порядке и с тем же контентом,
// что у варианта. Контент берётся из ../../shared/data.js, пути к файлам — только ../shared/…
// Вид: theme.skinCss придаёт блокам матовые панели, крупные экранные карточки и пилюли кнопок (только переменные темы).
// Сцены на прокрутке (миры ASTRO Games, лента «Галактических каникул») — блоками «Сцена с кодом» (misc.scene), код перенесён из варианта.
import { ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, ARTICLES, PARTNERS, FAQ, FACTS, INCLUDED, CLIENTS, BRAND } from '../../shared/data.js';
import { newProject, newBlock, normalizeBox } from '../engine/model.js';

const IMG = '../shared/img/';

// Блок с настройками по умолчанию из описания блока; поля ниже переопределяют пример.
function blk(type, props = {}, box = {}) {
  const base = newBlock(type);
  return { ...base, props: { ...base.props, ...props }, box: normalizeBox({ ...base.box, ...box }) };
}
const sec = (anchor = '', extra = {}) => ({ padTop: 80, padBottom: 80, anchor, ...extra });
// заголовок раздела — «заголовок-сцена» варианта: высокий, текст внизу, картинка раздела за ним в фокусе (flip — текст правее, герой слева)
const heading = (title, subtitle, anchor, flip = false) => blk('base.heading', { eyebrow: '', title, subtitle, size: 'l' }, sec(anchor, { padTop: 96, padBottom: 48, cssClass: 's3-air' + (flip ? ' s3-air--flip' : ''), anim: 'none' }));
// блоки раздела: свободная полоса сбоку под героя (r — герой справа, l — слева)
const side = (box, s) => ({ ...box, cssClass: ((box.cssClass || '') + ' s3-body-' + s).trim() });

const NAV_LINKS = [
  { label: 'ASTRO Games', href: '#astro-games' },
  { label: 'Майнкрафт VR', href: '#minecraft' },
  { label: 'VR-игры', href: '#vr-games' },
  { label: 'Товары', href: '#products' },
  { label: 'Калькулятор', href: '#calc' },
  { label: 'Статьи', href: '#articles' },
];

// Сцена «Миры ASTRO Games»: закреплённая карточка меняет мир по прокрутке. Миры — из shared/data.js (ASTRO_GAMES.worlds).
const WORLDS_CSS = `
.b-misc-scene { overflow: visible; }
.scn-stage { position: sticky; top: 0; height: 100vh; height: 100svh; display: grid; align-items: center; padding: 84px var(--gutter) 32px; overflow: clip; }
.scn-worlds__grid { display: grid; grid-template-columns: auto minmax(160px, 1fr) 320px; gap: 24px; align-items: center; width: 100%; max-width: var(--container); margin: 0 auto; }
.scn-worlds__air { align-self: stretch; }
.scn-screen { position: relative; isolation: isolate; overflow: hidden; height: min(78svh, 760px); aspect-ratio: 4 / 5; border-radius: calc(var(--radius) + 8px); background: var(--c-surface); box-shadow: var(--shadow); }
.scn-screen::after { content: ""; position: absolute; inset: 0; z-index: 3; border-radius: inherit; box-shadow: inset 0 0 0 1px var(--c-line); pointer-events: none; }
.scn-worlds__imgs img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.6s ease; will-change: transform; }
.scn-worlds__imgs img.is-on { opacity: 1; }
.scn-worlds__body { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; padding: 112px 32px 32px; background: linear-gradient(to top, var(--c-bg) 0%, color-mix(in srgb, var(--c-bg) 60%, transparent) 78%, transparent 100%); }
.scn-kicker { margin: 0; font-size: 14px; color: var(--c-soft); font-variant-numeric: tabular-nums; }
.scn-title { margin: 8px 0 0; font: 300 clamp(24px, 2.3vw, 34px)/1.1 var(--font-head); letter-spacing: -0.02em; color: var(--c-ink); }
.scn-text { margin: 16px 0 0; max-width: 46ch; color: var(--c-ink); }
.scn-facts { display: grid; gap: 4px; margin: 16px 0 0; padding-top: 16px; border-top: 1px solid var(--c-line); font-size: 14px; }
.scn-facts div { display: grid; grid-template-columns: 96px 1fr; gap: 12px; }
.scn-facts dt { color: var(--c-soft); }
.scn-facts dd { margin: 0; }
.scn-worlds__panel { max-height: min(78svh, 760px); overflow: hidden; padding: 24px; border-radius: calc(var(--radius) + 4px); background: color-mix(in srgb, var(--c-surface) 70%, transparent); border: var(--border); backdrop-filter: blur(28px) saturate(1.25); -webkit-backdrop-filter: blur(28px) saturate(1.25); box-shadow: var(--shadow); }
.scn-label { margin: 0 0 8px; padding: 0 12px; font: 500 13px/1.4 var(--font-text); color: var(--c-soft); }
.scn-label--gap { margin-top: 20px; }
.scn-worlds__list { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.scn-worlds__list button { display: grid; grid-template-columns: 8px minmax(0, 1fr); align-items: center; gap: 12px; width: 100%; padding: 8px 12px; border: 0; border-radius: 12px; background: none; color: var(--c-ink); text-align: left; font: 500 16px/1.3 var(--font-text); cursor: pointer; }
.scn-worlds__list button:hover { background: color-mix(in srgb, var(--c-ink) 8%, transparent); }
.scn-worlds__list button small { display: block; font-size: 13px; font-weight: 400; color: var(--c-soft); }
.scn-worlds__list i { width: 8px; height: 8px; border-radius: 50%; background: transparent; }
.scn-worlds__list button[aria-pressed="true"] { background: color-mix(in srgb, var(--c-ink) 11%, transparent); }
.scn-worlds__list button[aria-pressed="true"] i { background: var(--c-accent); }
.scn-program { display: grid; gap: 4px; margin: 0; padding: 0 12px; list-style: none; font-size: 14px; line-height: 1.35; color: var(--c-ink); }
.scn-program li { display: grid; grid-template-columns: 12px 1fr; gap: 8px; }
.scn-program li::before { content: ""; width: 4px; height: 4px; margin-top: 8px; border-radius: 50%; background: var(--c-soft); }
.scn-worlds__dots { display: none; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.scn-worlds__dots button { width: 32px; height: 32px; border: 1px solid var(--c-line); border-radius: 50%; background: none; color: var(--c-ink); font-size: 13px; font-variant-numeric: tabular-nums; cursor: pointer; }
.scn-worlds__dots button[aria-pressed="true"] { background: var(--c-accent); border-color: transparent; color: var(--c-on-accent); }
@media (max-width: 1099px) {
  .scn-worlds__grid { grid-template-columns: auto minmax(0, 1fr); }
  .scn-worlds__panel { display: none; }
  .scn-worlds__dots { display: flex; }
}
@media (max-width: 760px) {
  .scn-stage { padding-top: 72px; }
  .scn-worlds__grid { grid-template-columns: minmax(0, 1fr); }
  .scn-worlds__air { display: none; }
  .scn-screen { width: 100%; height: calc(100svh - 128px); aspect-ratio: auto; }
  .scn-worlds__body { padding: 88px 20px 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .scn-stage { position: relative; height: auto; overflow: visible; }
  .scn-worlds__imgs img { transition: none; }
}
`;

const WORLDS_HTML = `<div class="scn-stage">
  <div class="scn-worlds__grid">
    <article class="scn-screen" aria-live="polite">
      <div class="scn-worlds__imgs"></div>
      <div class="scn-worlds__body"></div>
    </article>
    <div class="scn-worlds__air" aria-hidden="true"></div>
    <div class="scn-worlds__panel">
      <h3 class="scn-label">Шесть миров</h3>
      <ul class="scn-worlds__list"></ul>
      <h3 class="scn-label scn-label--gap">В программе</h3>
      <ul class="scn-program"></ul>
      <div class="scn-worlds__dots"></div>
    </div>
  </div>
</div>`;

// Код сцены миров. Элементы ищутся только от root. Миры и картинки — из shared/data.js (ASTRO_GAMES.worlds).
// Чтобы сменить мир, поправьте shared/data.js. Высота прокрутки: PIN_DESKTOP и PIN_MOBILE (в высотах окна).
const WORLDS_JS = `import { ASTRO_GAMES } from '../shared/data.js';

var IMG = '../shared/img/';
var PIN_DESKTOP = 4.2, PIN_MOBILE = 3.6;
var worlds = ASTRO_GAMES.worlds;
var N = worlds.length;
var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var lenPx = 1, cur = -1;
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function pad2(n) { return String(n).padStart(2, '0'); }
function q(s) { return root.querySelector(s); }
var stage = q('.scn-stage'), imgs = q('.scn-worlds__imgs'), body = q('.scn-worlds__body');
var list = q('.scn-worlds__list'), prog = q('.scn-program'), dots = q('.scn-worlds__dots');

// картинки миров: первая сразу, остальные лениво
worlds.forEach(function (w, i) {
  var im = document.createElement('img');
  im.src = IMG + w.img;
  im.alt = w.name + ': ' + w.genre.toLowerCase();
  im.width = 1600; im.height = 900;
  if (i) im.loading = 'lazy';
  if (!i) im.className = 'is-on';
  imgs.appendChild(im);
});
// списки миров (панель) и точки (телефон) — одинаковые кнопки с data-i
list.innerHTML = worlds.map(function (w, i) {
  return '<li><button type="button" data-i="' + i + '" aria-pressed="false"><i></i><span>' + esc(w.name) + '<small>' + esc(w.genre) + '</small></span></button></li>';
}).join('');
dots.innerHTML = worlds.map(function (w, i) {
  return '<button type="button" data-i="' + i + '" aria-pressed="false" aria-label="' + esc(w.name) + '">' + (i + 1) + '</button>';
}).join('');

function setWorld(i) {
  if (i === cur) return;
  cur = i;
  var w = worlds[i];
  Array.prototype.forEach.call(imgs.children, function (im, k) { im.classList.toggle('is-on', k === i); });
  body.innerHTML = '<p class="scn-kicker">' + pad2(w.no) + ' / ' + pad2(N) + ' · ' + esc(w.genre) + '</p>' +
    '<h3 class="scn-title">' + esc(w.name) + '</h3>' +
    '<p class="scn-text">' + esc(w.logline) + '</p>' +
    '<dl class="scn-facts">' + w.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>';
  prog.innerHTML = w.program.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  Array.prototype.forEach.call(root.querySelectorAll('[data-i]'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.i === i)); });
}

function layout() {
  var vh = window.innerHeight;
  if (reduced) { root.style.height = ''; return; }
  var pin = window.innerWidth <= 760 ? PIN_MOBILE : PIN_DESKTOP;
  root.style.height = Math.round((1 + pin) * vh) + 'px';
  lenPx = Math.max(1, root.offsetHeight - vh);
}
function frame() {
  if (reduced) return;
  var r = root.getBoundingClientRect();
  var p = Math.min(1, Math.max(0, -r.top / lenPx));
  var pos = p * N;
  var i = Math.min(N - 1, Math.floor(pos));
  setWorld(i);
  var im = imgs.children[i];
  if (im) im.style.transform = 'scale(' + (1.03 + (pos - i) * 0.12).toFixed(4) + ')';
}
root.addEventListener('click', function (e) {
  var b = e.target.closest('[data-i]');
  if (!b) return;
  var i = +b.dataset.i;
  if (reduced) { setWorld(i); return; }
  var top = root.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top + (lenPx * (i + 0.5)) / N, behavior: 'smooth' });
});
window.addEventListener('scroll', frame, { passive: true });
window.addEventListener('resize', function () { layout(); frame(); });
layout();
setWorld(0);
frame();
`;

// Сцена «Галактические каникулы»: восемь экранов на дуге, в фокусе один; ролик игры играет в фокусе.
const REEL_CSS = `
.b-misc-scene { overflow: visible; }
.scn-reel-stage { position: sticky; top: 0; height: 100vh; height: 100svh; display: flex; flex-direction: column; gap: 20px; padding: 88px 0 24px; overflow: clip; }
.scn-reel__head { width: 100%; max-width: var(--container); margin: 0 auto; padding: 0 var(--gutter); }
.scn-reel__facts { display: flex; flex-wrap: wrap; gap: 4px 24px; margin: 0; font-size: 14px; color: var(--c-soft); }
.scn-reel__facts div { display: flex; gap: 6px; }
.scn-reel__facts dt { font-weight: 600; color: var(--c-ink); }
.scn-reel__facts dd { margin: 0; }
.scn-reel__teams { display: block; margin-top: 8px; font-size: 14px; color: var(--c-soft); }
.scn-reel__view { position: relative; flex: 1 1 auto; min-height: 0; perspective: 1400px; }
.scn-reel__track { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; transform-style: preserve-3d; }
.scn-card { position: absolute; left: 50%; top: 50%; height: 100%; max-height: 640px; max-width: 76vw; aspect-ratio: 3 / 4; margin: 0; overflow: hidden; isolation: isolate; border-radius: calc(var(--radius) + 8px); background: var(--c-surface); box-shadow: var(--shadow); cursor: pointer; will-change: transform, filter, opacity; }
.scn-card__scene { position: absolute; inset: 0; }
.scn-card__scene img, .scn-card__video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.scn-card__video { opacity: 0; transition: opacity 0.5s ease; }
.scn-card__video.is-on { opacity: 1; }
.scn-card__body { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; padding: 96px 24px 24px; background: linear-gradient(to top, var(--c-bg) 0%, color-mix(in srgb, var(--c-bg) 94%, transparent) 52%, transparent 100%); }
.scn-card__body p, .scn-card__body h3 { margin: 0; }
.scn-title { margin: 8px 0 0; font: 300 clamp(22px, 2.2vw, 32px)/1.1 var(--font-head); letter-spacing: -0.02em; color: var(--c-ink); }
.scn-text { margin: 12px 0 0; font-size: 15px; color: var(--c-ink); }
.scn-kicker { margin: 0; font-size: 14px; color: var(--c-soft); font-variant-numeric: tabular-nums; }
.scn-facts { display: grid; gap: 4px; margin: 16px 0 0; padding-top: 16px; border-top: 1px solid var(--c-line); font-size: 14px; }
.scn-facts div { display: grid; grid-template-columns: 80px 1fr; gap: 12px; }
.scn-facts dt { color: var(--c-soft); }
.scn-facts dd { margin: 0; }
.scn-reel__foot { display: flex; align-items: center; gap: 16px; width: 100%; max-width: var(--container); margin: 0 auto; padding: 0 var(--gutter); min-height: 44px; font-size: 14px; color: var(--c-soft); font-variant-numeric: tabular-nums; }
.scn-reel__bar { flex: 1; height: 2px; background: var(--c-line); }
.scn-reel__bar i { display: block; height: 100%; background: var(--c-accent); transform-origin: 0 50%; transform: scaleX(0); }
@media (max-width: 760px) {
  .scn-reel-stage { padding-top: 76px; gap: 12px; }
  .scn-reel__teams { display: none; }
  .scn-card__body { padding: 72px 20px 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .scn-reel-stage { position: relative; height: auto; overflow: visible; }
  .scn-reel__view { perspective: none; }
  .scn-reel__track { position: static; display: flex; gap: 16px; overflow-x: auto; }
  .scn-card { position: relative; left: auto; top: auto; flex: none; height: 520px; transform: none !important; }
  .scn-reel__foot { display: none; }
}
`;

const REEL_HTML = `<div class="scn-reel-stage">
  <header class="scn-reel__head">
    <dl class="scn-reel__facts"></dl>
    <span class="scn-reel__teams"></span>
  </header>
  <div class="scn-reel__view">
    <ol class="scn-reel__track"></ol>
  </div>
  <div class="scn-reel__foot">
    <span class="scn-reel__bar"><i></i></span>
    <span class="scn-reel__count">01 / 08</span>
  </div>
</div>`;

// Код ленты игр. Игры, тексты и ролики — из shared/data.js (KANIKULY.games, KANIKULY.facts, KANIKULY.teams).
const REEL_JS = `import { KANIKULY } from '../shared/data.js';

var IMG = '../shared/img/', VID = '../shared/video/';
var PIN_DESKTOP = 4.6, PIN_MOBILE = 4.2;
var games = KANIKULY.games;
var N = games.length;
var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var mob = window.innerWidth <= 760;
var lenPx = 1, active = -1, vid = null;
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function pad2(n) { return String(n).padStart(2, '0'); }
function q(s) { return root.querySelector(s); }
var track = q('.scn-reel__track'), count = q('.scn-reel__count'), bar = q('.scn-reel__bar i');
var facts = q('.scn-reel__facts'), teams = q('.scn-reel__teams');

facts.innerHTML = KANIKULY.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('');
teams.textContent = '«' + KANIKULY.teams[0] + '» против «' + KANIKULY.teams[1] + '»';

// карточки игр; картинка в фокусе — полная, рядом — миниатюра
var cards = games.map(function (g, i) {
  var li = document.createElement('li');
  li.className = 'scn-card';
  li.dataset.i = i;
  li.innerHTML = '<div class="scn-card__scene"></div><div class="scn-card__body">' +
    '<p class="scn-kicker">' + esc(g.no) + ' · ' + esc(g.place) + '</p>' +
    '<h3 class="scn-title">' + esc(g.name) + '</h3>' +
    '<p class="scn-text">' + esc(g.rule) + '</p>' +
    '<dl class="scn-facts"><div><dt>Навык</dt><dd>' + esc(g.skill) + '</dd></div><div><dt>Сюрприз</dt><dd>' + esc(g.twist) + '</dd></div></dl></div>';
  var im = document.createElement('img');
  im.alt = g.name + ': кадр из игры';
  im.width = 1600; im.height = 900;
  im.src = IMG + (i < 3 ? g.img : g.thumb);
  if (i >= 3) im.loading = 'lazy';
  li.querySelector('.scn-card__scene').appendChild(im);
  track.appendChild(li);
  return li;
});

function setActive(i) {
  if (i === active) return;
  active = i;
  count.textContent = pad2(games[i].no) + ' / ' + pad2(N);
  [i - 1, i, i + 1].forEach(function (k) {
    var c = cards[k];
    if (!c || c.dataset.full) return;
    c.dataset.full = '1';
    c.querySelector('img').src = IMG + games[k].img;
  });
  stopVideo();
  var v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
  v.className = 'scn-card__video';
  v.setAttribute('aria-hidden', 'true');
  v.src = VID + games[i].video;
  v.addEventListener('playing', function () { v.classList.add('is-on'); }, { once: true });
  cards[i].querySelector('.scn-card__scene').appendChild(v);
  v.play().catch(function () {});
  vid = v;
}
function stopVideo() { if (vid) { vid.remove(); vid = null; } active = -1; }

function layout() {
  var vh = window.innerHeight;
  if (reduced) { root.style.height = ''; return; }
  root.style.height = Math.round((1 + (mob ? PIN_MOBILE : PIN_DESKTOP)) * vh) + 'px';
  lenPx = Math.max(1, root.offsetHeight - vh);
}
function frame() {
  if (reduced) return;
  var r = root.getBoundingClientRect(), vh = window.innerHeight;
  var p = Math.min(1, Math.max(0, -r.top / lenPx));
  var pos = p * (N - 1);
  var w = cards[0].offsetWidth, step = w * (mob ? 0.92 : 0.86);
  cards.forEach(function (el, i) {
    var d = i - pos, a = Math.abs(d);
    if (a > 3.2) { el.style.visibility = 'hidden'; return; }
    var sc = 1 - 0.15 * Math.min(a, 2.4);
    var x = d * step - Math.sign(d) * Math.min(a, 3) * Math.min(a, 3) * w * 0.035;
    el.style.visibility = '';
    el.style.transform = 'translate(-50%, -50%) translate3d(' + x.toFixed(1) + 'px, ' + (a * a * 6).toFixed(1) + 'px, ' + (-a * 120).toFixed(0) + 'px) rotateY(' + (-d * 9).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
    var bl = Math.round(Math.min(a, 2.6) * 2.4 * 2) / 2;
    el.style.filter = bl > 0.4 ? 'blur(' + bl + 'px)' : '';
    el.style.opacity = Math.min(1, Math.max(0.2, 1.2 - a * 0.32)).toFixed(2);
    el.style.zIndex = String(50 - Math.round(a * 10));
  });
  bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  // ролик играет, пока лента на экране
  if (r.bottom < 0 || r.top > vh) { if (active !== -1) stopVideo(); }
  else setActive(Math.round(pos));
}
root.addEventListener('click', function (e) {
  var c = e.target.closest('.scn-card');
  if (!c || reduced) return;
  var top = root.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top + (lenPx * +c.dataset.i) / (N - 1), behavior: 'smooth' });
});
window.addEventListener('scroll', frame, { passive: true });
window.addEventListener('resize', function () { layout(); frame(); });
layout();
frame();
`;


// ===== Сцена на всю страницу (код варианта s3-realism/main.js: «Сцена: слои по разделам», «Маршруты героев», «Живые герои»,
// первый экран). Фон за блоками — картинка раздела не в фокусе, у заголовков разделов — в фокусе; четыре 3D-героя
// летают между разделами на разной глубине; первый экран — «экранная» карточка, в которую влетает камера.
// Разделы находятся по якорям блоков (Настройки блока → Якорь). Картинки разделов и роли героев — в начале кода сцены.
const STAGE_CSS = `
.blk.s3-stage-sec { overflow: visible; isolation: auto; }
.s3s-backdrop { position: fixed; inset: 0; z-index: -1; overflow: hidden; background: var(--c-bg); pointer-events: none; }
.s3s-bd { position: absolute; inset: 0; opacity: 0; visibility: hidden; will-change: opacity, transform; }
.s3s-bd img { position: absolute; left: -5%; top: -5%; width: 110%; height: 110%; max-width: none; object-fit: cover; }
.s3s-bd__soft { filter: blur(24px) saturate(1.12); }
.s3s-bd__crisp { opacity: var(--focus, 0); }
.s3s-backdrop::before, .s3s-backdrop::after { content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none; }
.s3s-backdrop::before { background: var(--c-accent); mix-blend-mode: soft-light; opacity: 0.2; }
.s3s-backdrop::after { background: var(--c-bg); opacity: calc(0.76 - 0.5 * var(--focus, 0)); }
.s3s-stage { position: fixed; inset: 0; z-index: 3; width: 100%; height: 100%; pointer-events: none; }
.s3s-ph { position: fixed; z-index: 3; width: auto; max-width: none; pointer-events: none; transform: translateX(-50%); }
.s3s-ph[hidden], .s3s-static .s3s-stage, .s3s-no3d .s3s-stage, .s3s-no3d .s3s-ph { display: none; }
.s3s-near { position: absolute; z-index: 4; height: auto; pointer-events: none; filter: blur(7px); will-change: translate; }
.s3s-near--a { right: -5vw; bottom: -24svh; width: clamp(140px, 20vw, 320px); rotate: -14deg; }
.s3s-near--b { left: -3vw; top: 9svh; width: clamp(96px, 12vw, 200px); rotate: 20deg; filter: blur(10px); }
.s3s-near--c { right: 3vw; top: 6svh; width: clamp(110px, 15vw, 240px); rotate: 12deg; filter: blur(9px); }
.s3s-near--d { left: 2vw; top: 10svh; width: clamp(110px, 16vw, 250px); rotate: -16deg; filter: blur(9px); }
.s3s-static .s3s-near { display: none; }
.s3s-top { position: relative; }
.s3s-top__stage { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: clip; display: grid; align-items: center; padding: 84px var(--gutter) 32px; }
.s3s-static .s3s-top__stage { position: relative; height: auto; }
.s3s-top__grid { display: grid; grid-template-columns: auto minmax(160px, 1fr) 320px; align-items: center; gap: 24px; width: 100%; max-width: var(--container); margin: 0 auto; }
.s3s-screen { position: relative; isolation: isolate; overflow: hidden; border-radius: 40px; background: var(--c-surface); box-shadow: 0 40px 80px -32px color-mix(in srgb, var(--c-bg) 62%, transparent), 0 12px 28px -16px color-mix(in srgb, var(--c-bg) 48%, transparent); }
.s3s-screen::after { content: ""; position: absolute; inset: 0; z-index: 3; border-radius: inherit; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c-ink) 18%, transparent); pointer-events: none; }
.s3s-screen__scene { position: absolute; inset: 0; }
.s3s-screen__scene img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; will-change: transform; }
.s3s-screen__scene::after { content: ""; position: absolute; inset: 0; background: var(--c-accent); mix-blend-mode: soft-light; opacity: 0.14; }
.s3s-screen__body { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; padding: 112px 32px 32px; background: linear-gradient(to top, var(--c-bg) 0%, color-mix(in srgb, var(--c-bg) 94%, transparent) 52%, color-mix(in srgb, var(--c-bg) 60%, transparent) 78%, transparent 100%); }
.s3s-screen__title { margin: 0; font: 300 clamp(32px, 3.5vw, 52px)/1.04 var(--font-head); letter-spacing: -0.02em; color: var(--c-ink); }
.s3s-screen__text { margin: 16px 0 0; max-width: 46ch; color: color-mix(in srgb, var(--c-ink) 88%, transparent); }
.s3s-top__screen { height: min(78svh, 760px); aspect-ratio: 4 / 5; transform-origin: 50% 60%; will-change: transform; }
.s3s-top__air { align-self: stretch; }
.s3s-slide { position: relative; display: flex; align-items: center; justify-content: center; height: 56px; margin-top: 24px; padding: 0 56px; border-radius: 999px; container-type: inline-size; background: color-mix(in srgb, var(--c-ink) 12%, transparent); border: 1px solid color-mix(in srgb, var(--c-ink) 13%, transparent); color: var(--c-ink); text-decoration: none; font-weight: 500; }
.s3s-slide__knob { position: absolute; left: 4px; top: 3px; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--c-accent); color: var(--c-on-accent); translate: calc(var(--k, 0) * (100cqw - 56px)) 0; }
.s3s-slide__text { opacity: calc(1 - var(--k, 0) * 1.6); }
.s3s-slide__end { position: absolute; right: 20px; display: grid; color: var(--c-soft); }
.s3s-slide svg, .s3s-panel svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.s3s-panel { padding: 24px; border-radius: 24px; background: color-mix(in srgb, var(--c-surface) 70%, transparent); -webkit-backdrop-filter: blur(28px) saturate(1.25); backdrop-filter: blur(28px) saturate(1.25); border: 1px solid color-mix(in srgb, var(--c-ink) 13%, transparent); box-shadow: 0 24px 56px -32px color-mix(in srgb, var(--c-bg) 60%, transparent); }
.s3s-label { margin: 0 0 8px; padding: 0 12px; font: 500 13px/1.4 var(--font-body); color: var(--c-soft); }
.s3s-label--gap { margin-top: 20px; }
.s3s-navrow { display: grid; grid-template-columns: 20px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; min-height: 40px; padding: 8px 12px; border-radius: 12px; color: var(--c-ink); text-decoration: none; font-weight: 500; line-height: 1.3; transition: background-color 0.2s; }
.s3s-navrow:hover { background: color-mix(in srgb, var(--c-ink) 8%, transparent); }
.s3s-navrow small { font-size: 13px; font-weight: 400; color: var(--c-soft); white-space: nowrap; }
.s3s-navsep { height: 1px; margin: 16px 12px; background: color-mix(in srgb, var(--c-ink) 13%, transparent); }
@media (max-width: 1099px) {
  .s3s-top__grid { grid-template-columns: auto minmax(0, 1fr); }
  .s3s-top__panel { display: none; }
}
@media (max-width: 760px) {
  .s3s-top__stage { padding: 72px var(--gutter) 16px; }
  .s3s-top__grid { grid-template-columns: minmax(0, 1fr); }
  .s3s-top__air { display: none; }
  .s3s-screen { border-radius: 32px; }
  .s3s-top__screen { width: 100%; height: calc(100svh - 96px); aspect-ratio: auto; background: var(--c-bg); }
  .s3s-top__screen .s3s-screen__scene { bottom: 34%; }
  .s3s-screen__body { padding: 88px 20px 20px; }
  .s3s-screen__text { font-size: 16px; }
  .s3s-slide { margin-top: 20px; }
}
`;

const STAGE_HTML = `<div class="s3s-backdrop" aria-hidden="true"></div>
<canvas class="s3s-stage" aria-hidden="true"></canvas>
<div class="s3s-top">
  <div class="s3s-top__stage">
    <img class="s3s-near s3s-near--a" src="../shared/img/m-alien-jump.webp" alt="" width="851" height="1178" data-near="1.6">
    <img class="s3s-near s3s-near--b" src="../shared/img/m-bunny-jump.webp" alt="" width="775" height="1200" data-near="0.9">
    <div class="s3s-top__grid">
      <article class="s3s-screen s3s-top__screen">
        <div class="s3s-screen__scene"><img class="s3s-top__img" src="../shared/img/lobby.webp" alt="Лобби «Галактических каникул»: купол над планетой, где игроки собираются перед раундом" width="1920" height="1080"></div>
        <div class="s3s-screen__body">
          <h1 class="s3s-screen__title">Выездной VR&#8209;праздник</h1>
          <p class="s3s-screen__text">Привозим шлемы, свои игры и оператора туда, где удобно вам. Москва, от 4&nbsp;м², монтаж за 15 минут</p>
          <a class="s3s-slide" href="#about">
            <span class="s3s-slide__knob"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
            <span class="s3s-slide__text">Листайте, чтобы начать</span>
            <span class="s3s-slide__end"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7l5 5-5 5M13 7l5 5-5 5"/></svg></span>
          </a>
        </div>
      </article>
      <div class="s3s-top__air" aria-hidden="true"></div>
      <nav class="s3s-panel s3s-top__panel" aria-label="Разделы сайта"></nav>
    </div>
  </div>
</div>`;

const STAGE_JS = `import { BRAND, ASTRO_GAMES, MINECRAFT, TARIFFS, rub, img } from '../shared/data.js';
import { onScroll, clamp, lerp, easeInOut, reduced, refresh, absTop, viewProgress } from '../shared/scroll.js';

// ===== Что можно менять =====
// Картинка за каждым разделом: [якорь блока, файл из ../shared/img, положение картинки]
var SCENES = [
  ['about', 'fam-02.webp', '50% 30%'],
  ['astro-games', 'ag-w1.webp', ''],
  ['kanikuly', 'ka-main.webp', '70% 50%'],
  ['trailer', 'ka-cover.webp', ''],
  ['minecraft', 'mcq-hero.webp', ''],
  ['vr-games', 'ka-cover.webp', '80% 50%'],
  ['products', 'fam-01.webp', '50% 30%'],
  ['calc', 'lobby.webp', '50% 20%'],
  ['articles', 'ka-versus.webp', ''],
  ['contacts', 'lobby.webp', '50% 40%']
];
// Кто встречает гостя у заголовка раздела: [якорь, герой, сторона (1 справа, -1 слева), уход: fly | side | stay, спутники]
var CAST = [
  ['about', 'alien', 1, 'fly', ['bunny']],
  ['astro-games', 'octopus', -1, 'fly', []],
  ['minecraft', 'bunny', 1, 'fly', []],
  ['vr-games', 'cat', -1, 'fly', ['alien', 'octopus']],
  ['products', 'alien', 1, 'side', []],
  ['calc', 'octopus', 1, 'side', []],
  ['articles', 'bunny', -1, 'stay', []]
];
// Размытые фигуры у края кадра в заголовках разделов: [якорь, картинка, класс]
var NEARS = [['astro-games', 'm-octopus-jump.webp', 's3s-near--c', 1.3], ['vr-games', 'm-cat-jump.webp', 's3s-near--d', 1.2]];
var PIN = 2.2, PIN_M = 1.5;   // длина закреплённого первого экрана (в высотах окна): компьютер, телефон

var $ = function (s, r) { return (r || root).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
var byId = function (id) { return document.getElementById(id); };
var STATIC = reduced;
var docEl = document.documentElement;
if (STATIC) root.classList.add('s3s-static');

// ---------- Меню на первом экране ----------
var ICON = {
  gamepad: '<path d="M7 8h10a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6h-4A4 4 0 0 1 3 13v-1a4 4 0 0 1 4-4zM8 11v3M6.5 12.5h3M16 11.5h.01M17.5 13.5h.01"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9"/>',
  goggles: '<path d="M4 8h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-4l-2-2.5h-4L8 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 5h8"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1"/>',
  calc: '<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13"/>',
  phone: '<path d="M6 3h3l1.5 5-2 1.5a12 12 0 0 0 6 6l1.5-2 5 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>'
};
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var ico = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[n] || '') + '</svg>'; };
var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };
var nW = ASTRO_GAMES.worlds.length, nQ = MINECRAFT.quests.length;
var minFrom = Math.min.apply(null, TARIFFS.birthday.map(function (t) { return t.from; }));
var NAV_ROWS = [
  ['Игры'],
  ['astro-games', 'ASTRO Games', 'gamepad', nW + ' ' + plural(nW, 'мир', 'мира', 'миров')],
  ['minecraft', 'Майнкрафт VR', 'cube', nQ + ' ' + plural(nQ, 'квест', 'квеста', 'квестов')],
  ['vr-games', 'VR-игры', 'goggles', ''],
  ['Праздник'],
  ['products', 'Товары', 'bag', ''],
  ['calc', 'Калькулятор', 'calc', 'от ' + rub(minFrom)],
  ['articles', 'Статьи', 'book', '']
];
var first = true;
$('.s3s-top__panel').innerHTML = NAV_ROWS.map(function (r) {
  if (r.length === 1) { var h = '<p class="s3s-label' + (first ? '' : ' s3s-label--gap') + '">' + r[0] + '</p>'; first = false; return h; }
  return '<a class="s3s-navrow" href="#' + r[0] + '">' + ico(r[2]) + '<span>' + r[1] + '</span><small>' + r[3] + '</small></a>';
}).join('') + '<div class="s3s-navsep"></div><a class="s3s-navrow" href="' + esc(BRAND.phoneHref) + '">' + ico('phone') + '<span>' + esc(BRAND.phone) + '</span><small>' + esc(BRAND.city) + '</small></a>';

// размытые фигуры в заголовках разделов
NEARS.forEach(function (n) {
  var host = byId(n[0]);
  if (!host || host.querySelector('.s3s-near')) return;
  var im = document.createElement('img');
  im.className = 's3s-near ' + n[2]; im.alt = ''; im.loading = 'lazy'; im.setAttribute('aria-hidden', 'true');
  im.src = img(n[1]); im.dataset.near = n[3];
  host.appendChild(im);
});

// ---------- Сцена: слои по разделам ----------
var backdrop = $('.s3s-backdrop');
var layers = [];
function addLayer(src, pos) {
  var d = document.createElement('div');
  d.className = 's3s-bd';
  d.innerHTML = '<img class="s3s-bd__soft" alt=""><img class="s3s-bd__crisp" alt="">';
  Array.prototype.forEach.call(d.children, function (im) { im.style.objectPosition = pos || '50% 50%'; im.decoding = 'async'; });
  backdrop.appendChild(d);
  var L = { el: d, src: img(src), loaded: false, y: 0, op: -1, z: -1, on: false, host: null, world: 0 };
  layers.push(L);
  return L;
}
var worlds = ASTRO_GAMES.worlds;
var topLayer = addLayer('lobby.webp', '');
SCENES.forEach(function (s) {
  var el = byId(s[0]);
  if (!el) return;
  addLayer(s[1], s[2]).host = el;
  if (s[0] === 'astro-games') worlds.slice(1).forEach(function (w, k) { addLayer(w.img, '').world = k + 1; });
});
function loadLayer(L) { if (L.loaded) return; L.loaded = true; Array.prototype.forEach.call(L.el.children, function (im) { im.src = L.src; }); }

// ---------- Раскладка ----------
var vh = innerHeight, vw = innerWidth, mob = false, narrow = false;
var topPin = { el: $('.s3s-top'), top: 0, len: 1 };
var zones = [], nears = [];
var HERO_IDS = ['cat', 'alien', 'octopus', 'bunny'];
var PHASE = { cat: 0, alien: 1.7, octopus: 3.1, bunny: 4.6 };
var tracks = {}, blurKeys = [];
var P = function (fx, fy, s, yaw) { return { fx: fx, fy: fy, s: s, yaw: yaw || 0, v: 1 }; };
var G = function (fx, fy, s, yaw) { return { fx: fx, fy: fy, s: s, yaw: yaw || 0, v: 0 }; };
var add = function (id, y, pose) { tracks[id].push(Object.assign({ y: y }, pose)); };
var blurAt = function (y, b) { blurKeys.push({ y: y, b: b }); };
var px = function (x, feetTop, h, yaw, vis) { return { fx: x / vw - 0.5, fy: 1 - feetTop / vh, s: h / vh, yaw: yaw || 0, v: vis == null ? 1 : vis }; };
function relRect(el, stage) {
  var a = el.getBoundingClientRect(), b = stage.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
}
// закреплённые сцены миров и ленты игр — соседние блоки «Сцена с кодом»
function pinOfScene(sel) {
  var el = document.querySelector(sel);
  var r = el && el.closest('.b-scene__root');
  if (!r) return null;
  return { el: r, stage: el, top: absTop(r), len: Math.max(1, r.offsetHeight - vh) };
}
// тело раздела: блоки после заголовка до следующего якоря (кроме сцен)
var ANCHORS = SCENES.map(function (s) { return s[0]; });
function bodyOf(id) {
  var head = byId(id);
  if (!head) return null;
  var list = [], el = head.nextElementSibling;
  while (el && !(el.id && ANCHORS.indexOf(el.id) >= 0)) {
    if (el.matches('[data-block]') && !el.classList.contains('b-misc-scene')) list.push(el);
    el = el.nextElementSibling;
  }
  if (!list.length) return null;
  var a = list[0], b = list[list.length - 1];
  return { first: a, top: absTop(a), bottom: absTop(b) + b.offsetHeight };
}

function layout() {
  vh = innerHeight; vw = docEl.clientWidth;
  mob = vw <= 760; narrow = vw < 1100;
  topPin.el.style.height = STATIC ? '' : Math.round((1 + (mob ? PIN_M : PIN)) * vh) + 'px';
  topPin.top = absTop(topPin.el); topPin.len = Math.max(1, topPin.el.offsetHeight - vh);
  var wp = pinOfScene('.scn-worlds__grid');
  layers.forEach(function (L) {
    if (L.host) L.y = absTop(L.host);
    else if (L.world) L.y = STATIC || !wp ? Infinity : wp.top + (wp.len * L.world) / worlds.length + vh * 0.5;
  });
  topLayer.y = -1e6;
  layers.sort(function (a, b) { return a.y - b.y; });
  zones = CAST.map(function (c) { return byId(c[0]); }).concat([byId('contacts')]).filter(Boolean)
    .map(function (el) { return { c: absTop(el) + el.offsetHeight / 2, r: el.offsetHeight / 2 + vh * 0.28 }; });
  nears = $$('[data-near]', document).map(function (el) { return { el: el, host: el.parentElement, k: +el.dataset.near }; });
  buildTracks(wp);
  refresh();
}

// ---------- Маршруты героев ----------
function buildTracks(wp) {
  tracks = { cat: [], alien: [], octopus: [], bunny: [] };
  blurKeys = [{ y: -1, b: 0 }];
  if (STATIC) return;
  var pad = Math.min(56, Math.max(16, vw * 0.04));

  // 1. Первый экран: один герой в фокусе у края карточки, остальные дальше и мельче
  (function () {
    var p = topPin, st = $('.s3s-top__stage'), sr = relRect($('.s3s-top__screen'), st), ar = relRect($('.s3s-top__air'), st);
    var y0 = p.top, y1 = p.top + p.len * 0.62, y2 = p.top + p.len;
    if (mob) {
      add('cat', y0, px(sr.x + sr.w * 0.7, sr.y + sr.h * 0.5, sr.h * 0.36, -0.45));
      add('cat', y1, px(sr.x + sr.w * 0.62, sr.y + sr.h * 0.47, sr.h * 0.42, 0.4));
      add('alien', y0, px(sr.x + sr.w * 0.22, sr.y + sr.h * 0.3, sr.h * 0.16, 0.5));
      add('alien', y1, px(sr.x + sr.w * 0.16, sr.y + sr.h * 0.22, sr.h * 0.18, 0.9));
      add('bunny', y0, px(sr.x + sr.w * 0.5, sr.y + sr.h * 0.17, sr.h * 0.1, 0.2));
      add('bunny', y1, px(sr.x + sr.w * 0.46, sr.y + sr.h * 0.13, sr.h * 0.1, -0.3));
    } else {
      var cx = ar.x + ar.w * 0.2;
      add('cat', y0, px(cx, sr.y + sr.h * 0.985, sr.h * 0.74, -0.45));
      add('cat', y1, px(cx + ar.w * 0.16, sr.y + sr.h * 0.93, sr.h * 0.84, 0.4));
      add('alien', y0, px(sr.x + sr.w * 0.25, sr.y + sr.h * 0.36, sr.h * 0.2, 0.5));
      add('alien', y1, px(sr.x + sr.w * 0.19, sr.y + sr.h * 0.27, sr.h * 0.23, 0.95));
      add('bunny', y0, px(sr.x + sr.w * 0.72, sr.y + sr.h * 0.22, sr.h * 0.13, 0.25));
      add('bunny', y1, px(sr.x + sr.w * 0.68, sr.y + sr.h * 0.17, sr.h * 0.14, -0.3));
      add('octopus', y0, px(ar.x + ar.w * 0.8, sr.y + sr.h * 0.44, sr.h * 0.3, -0.6));
      add('octopus', y1, px(ar.x + ar.w * 0.9, sr.y + sr.h * 0.33, sr.h * 0.35, -0.1));
      add('octopus', y2, G(0.62, 0.9, 0.5));
    }
    add('cat', y2, G(0.04, -1.5, 2.9, 0.2));
    add('alien', y2, G(-0.62, 0.95, 0.3));
    add('bunny', y2, G(-0.1, 1.15, 0.14));
    blurAt(y1, 0); blurAt(y2, 13); blurAt(y2 + vh * 0.3, 0);
  })();

  // Заголовок раздела: герой подлетает из глубины и зависает рядом с заголовком
  function airPart(air, id, side, comps) {
    var c = absTop(air) + air.offsetHeight / 2 - vh / 2;
    add(id, c - vh * 0.5, mob ? G(side * 0.75, 0.5, 0.3) : G(side * 0.12, 0.58, 0.03));
    add(id, c, mob ? P(side * 0.2, 0.46, 0.4, -side * 0.5) : P(side * 0.3, 0.1, 0.72, -side * 0.55));
    var spots = mob ? [[-side * 0.26, 0.72, 0.13]] : [[-side * 0.04, 0.64, 0.15], [side * 0.44, 0.7, 0.11]];
    comps.slice(0, spots.length).forEach(function (cid, k) {
      var fx = spots[k][0], fy = spots[k][1], s = spots[k][2];
      add(cid, c - vh * 0.5, mob ? G(-side * 0.7, fy, s) : G(fx * 0.6, 0.6, 0.02));
      add(cid, c, P(fx, fy, s, side * 0.6));
      add(cid, c + vh * 0.6, G(fx * 1.3, 1.12, s * 1.2));
    });
  }
  // Блоки раздела: герой уходит в свободную полосу сбоку, в конце пролетает мимо камеры
  function bodyPart(body, id, side, exit, lead) {
    var y1 = body.top - vh * lead, y2 = Math.max(y1 + vh * 0.2, body.bottom - vh * 0.85);
    if (narrow) { add(id, y1, G(side * 0.8, 0.42, 0.4)); return; }
    var br = body.first.querySelector('.blk__inner').getBoundingClientRect();
    var fx = (side > 0 ? br.right - pad - 128 : br.left + pad + 128) / vw - 0.5;
    add(id, y1, P(fx, 0.27, 0.42, -side * 0.6));
    add(id, y2, P(fx, 0.34, 0.44, -side * 0.2));
    if (exit === 'stay') return;
    if (exit === 'side') { add(id, y2 + vh * 0.5, G(side * 0.95, 0.5, 0.5, -side * 0.8)); return; }
    add(id, y2 + vh * 0.42, G(side * 0.66, -1.05, 2.1));
    blurAt(y2 + vh * 0.1, 0); blurAt(y2 + vh * 0.42, 10); blurAt(y2 + vh * 0.62, 0);
  }

  CAST.forEach(function (c) {
    var air = byId(c[0]);
    if (!air) return;
    airPart(air, c[1], c[2], c[4]);
    // миры: осьминог встаёт между карточкой и списком и поворачивается на каждый мир
    if (c[0] === 'astro-games' && wp) {
      var st = wp.stage, scr = $('.scn-screen', wp.el), slot = $('.scn-worlds__air', wp.el) || scr;
      var sr = relRect(scr, st), ar = relRect(slot, st), n = worlds.length;
      for (var k = 0; k <= n; k++) {
        var y = wp.top + (wp.len * k) / n, yaw = -0.5 + (k * Math.PI * 2) / n;
        if (mob) add(c[1], y, px(sr.x + sr.w * 0.78, sr.y + sr.h * 0.33 - k * 4, sr.h * 0.24, yaw));
        else if (narrow) add(c[1], y, px(ar.x + ar.w * 0.5, sr.y + sr.h * 0.9, Math.min(sr.h * 0.6, ar.w * 1.5), yaw));
        else add(c[1], y, px(ar.x + ar.w * 0.5, sr.y + sr.h * 0.96 - k * 6, sr.h * 0.68, yaw));
      }
    }
    var body = bodyOf(c[0]);
    if (body) bodyPart(body, c[1], c[2], c[3], c[0] === 'astro-games' ? 0.2 : 0.45);
  });

  // Лента восьми игр: все четверо парят над лентой на разной глубине
  var rp = pinOfScene('.scn-reel-stage');
  if (rp && !mob) {
    var view = $('.scn-reel__view', rp.el), top = view.offsetTop + 4;
    [['cat', 0.6, 0.18], ['bunny', 0.7, 0.12], ['alien', 0.79, 0.16], ['octopus', 0.9, 0.13]].forEach(function (sp) {
      var id = sp[0], x = sp[1], s = sp[2];
      add(id, rp.top - vh * 0.3, G(x - 0.2, 0.66, 0.03));
      add(id, rp.top, px(vw * x, top, vh * s, -0.4));
      add(id, rp.top + rp.len, px(vw * (x - 0.07 - s * 0.3), top - vh * 0.01, vh * s, 0.6));
      add(id, rp.top + rp.len + vh * 0.5, G(x - 0.5, 1.2, s * 1.4));
    });
  }

  // Подвал: все четверо собираются вместе на плашке призыва (на компьютере справа, на телефоне в полосе над текстом)
  var foot = byId('contacts'), panel = foot && (foot.querySelector('.b-cta-band__panel') || foot);
  if (panel) {
    var maxY = Math.max(0, docEl.scrollHeight - vh);
    var order = ['octopus', 'cat', 'alien', 'bunny'], hs = [0.78, 0.92, 1, 0.84];
    // на телефоне подвал длинный: герои собираются, когда плашка целиком на экране
    var yG = narrow ? Math.min(maxY, absTop(panel) + panel.offsetHeight - vh * 0.92) : maxY;
    var pr = panel.getBoundingClientRect(), pTop = absTop(panel) - yG;   // верх плашки на экране в момент сбора
    var padT = parseFloat(getComputedStyle(panel).paddingTop) || 0;
    var x0, x1, feet, tall;
    if (narrow) { x0 = pr.left + pr.width * 0.04; x1 = pr.right - pr.width * 0.04; feet = pTop + padT - 8; tall = padT * 0.86; }
    else { x0 = pr.left + pr.width * 0.54; x1 = pr.right; feet = pTop + pr.height; tall = pr.height * 0.92; }
    order.forEach(function (id, k) {
      var cx = x0 + ((x1 - x0) * (k + 0.5)) / 4, h = tall * hs[k];
      var pose = px(cx, feet, h, (1.5 - k) * 0.22);
      var tr = tracks[id], lastY = tr.length ? Math.max.apply(null, tr.map(function (q) { return q.y; })) : -1;
      if (lastY < yG - vh * 0.9) add(id, yG - vh * 0.85, G(pose.fx * 0.4, 0.6, 0.03));
      add(id, yG - vh * 0.08, pose);
    });
  }
  HERO_IDS.forEach(function (id) { tracks[id].sort(function (a, b) { return a.y - b.y; }); });
  blurKeys.sort(function (a, b) { return a.y - b.y; });
}

function sample(track, y) {
  var n = track.length;
  if (!n) return null;
  if (y <= track[0].y) return track[0].v ? track[0] : null;
  if (y >= track[n - 1].y) return track[n - 1].v ? track[n - 1] : null;
  var i = 0;
  while (track[i + 1].y <= y) i++;
  var a = track[i], b = track[i + 1];
  if (!a.v && !b.v) return null;
  var t = easeInOut((y - a.y) / (b.y - a.y));
  return { fx: lerp(a.fx, b.fx, t), fy: lerp(a.fy, b.fy, t), s: lerp(a.s, b.s, t), yaw: lerp(a.yaw, b.yaw, t) };
}
function sampleBlur(y) {
  var k = blurKeys, n = k.length;
  if (y >= k[n - 1].y) return k[n - 1].b;
  var i = 0;
  while (k[i + 1].y <= y) i++;
  return lerp(k[i].b, k[i + 1].b, (y - k[i].y) / (k[i + 1].y - k[i].y));
}

// ---------- Живые герои ----------
var canvas = $('.s3s-stage');
var WORLD_H = 4;
var stage = null, lastBlur = -1, anyShown = false;
var handles = {}, phEl = {}, phDrawn = {};
function phFor(id) {
  if (!phEl[id]) {
    var im = document.createElement('img');
    im.className = 's3s-ph'; im.alt = ''; im.hidden = true; im.decoding = 'async';
    im.src = img('m-' + id + '-front.webp');
    canvas.before(im);
    phEl[id] = im;
  }
  return phEl[id];
}
function placePh(id, p) {
  var im = phFor(id);
  if (!p || p.s < 0.012 || phDrawn[id]) { im.hidden = true; return; }
  im.hidden = false;
  im.style.height = (p.s * vh) + 'px';
  im.style.left = ((0.5 + p.fx) * vw) + 'px';
  im.style.bottom = (p.fy * vh) + 'px';
  im.style.filter = canvas.style.filter;
}
canvas.addEventListener('hero:drawn', function (e) { phDrawn[e.detail] = true; if (phEl[e.detail]) phEl[e.detail].hidden = true; });
function heroFrame(y) {
  var aspect = vw / vh, shown = false;
  HERO_IDS.forEach(function (id) {
    var h = handles[id];
    var p = tracks[id] ? sample(tracks[id], y) : null;
    if (!STATIC) placePh(id, p);
    if (!h || !stage) return;
    if (!p || p.s < 0.012) { if (h.visible) { h.visible = false; shown = true; } return; }
    var ph = PHASE[id], bob = Math.sin(y * 0.0034 + ph);
    h.visible = true;
    h.scale = p.s * WORLD_H;
    h.x = p.fx * WORLD_H * aspect;
    h.y = (p.fy + bob * 0.012 * Math.min(1, p.s * 3)) * WORLD_H;
    h.z = Math.min(p.s, 1.2) * 0.4;
    h.yaw = p.yaw + Math.sin(y * 0.0021 + ph) * 0.14;
    h.tilt = Math.cos(y * 0.0027 + ph) * 0.07;
    h.walk = y / 950 + ph;
    shown = true;
  });
  if (stage && (shown || anyShown)) stage.touch();
  anyShown = shown;
  var b = Math.round(sampleBlur(y) * 2) / 2;
  if (b !== lastBlur) { lastBlur = b; canvas.style.filter = b > 0.4 ? 'blur(' + b + 'px)' : ''; }
}
async function initHeroes() {
  if (STATIC) return;
  try {
    var mod = await import('../shared/hero3d.js');
    var d = WORLD_H / (2 * Math.tan((13 * Math.PI) / 180));
    stage = new mod.HeroStage(canvas, { fov: 26, distance: d, camY: WORLD_H / 2, lookY: WORLD_H / 2, shadow: false, dprMax: mob ? 1.5 : 2 });
    // подсветка героев — цветом акцента палитры
    var cs = getComputedStyle(docEl), acc = cs.getPropertyValue('--c-accent').trim();
    if (acc && stage.setRim) stage.setRim(acc, 2);
    for (var i = 0; i < HERO_IDS.length; i++) {
      var id = HERO_IDS[i];
      handles[id] = await stage.add(id, { visible: false });
      heroFrame(scrollY);
      if (i === 0) HERO_IDS.slice(1).forEach(function (x) { mod.preloadHero(x); });
    }
  } catch (err) {
    console.warn('3D-герои не запустились, показываем картинки', err);
    root.classList.add('s3s-no3d');
  }
}

// ---------- Кадр ----------
var topImg = $('.s3s-top__img'), topScreen = $('.s3s-top__screen'), slide = $('.s3s-slide');
function frame(y) {
  if (!root.isConnected) return;
  var a = 0, i;
  for (i = 0; i < layers.length; i++) if (y >= layers[i].y - vh * 0.75) a = i;
  for (i = 0; i < layers.length; i++) {
    var L = layers[i];
    var op = i < a - 1 || i > a ? 0 : i === a ? (STATIC ? 1 : clamp((y - (L.y - vh * 0.75)) / (vh * 0.5))) : 1;
    var on = op > 0;
    if (on !== L.on) { L.on = on; L.el.style.visibility = on ? 'visible' : 'hidden'; }
    if (on || i === a + 1) loadLayer(L);
    if (op !== L.op) { L.op = op; L.el.style.opacity = op.toFixed(3); }
    if (on && !STATIC) {
      var from = Math.max(L.y, 0) - vh, to = (layers[i + 1] ? Math.min(layers[i + 1].y, from + vh * 6) : from + vh * 3);
      var z = 1 + 0.16 * clamp((y - from) / Math.max(1, to - from));
      if (Math.abs(z - L.z) > 0.0004) { L.z = z; L.el.style.transform = 'scale(' + z.toFixed(4) + ')'; }
    }
  }
  var f = 0, mid = y + vh / 2;
  zones.forEach(function (zn) { var t = clamp(1 - Math.abs(mid - zn.c) / zn.r); if (t > f) f = t; });
  backdrop.style.setProperty('--focus', (f * f * (3 - 2 * f)).toFixed(3));
  if (STATIC) return;
  // первый экран: камера влетает в окно карточки, ползунок едет вместе с прокруткой
  var pt = clamp((y - topPin.top) / topPin.len);
  if (y - topPin.top < topPin.len * 1.01) {
    topImg.style.transform = 'scale(' + (1.02 + pt * 0.34).toFixed(4) + ') translateY(' + (-pt * 3).toFixed(2) + '%)';
    topScreen.style.transform = 'scale(' + (1 + pt * 0.05).toFixed(4) + ')';
    slide.style.setProperty('--k', clamp(pt / 0.7).toFixed(3));
  }
  // ближний план едет быстрее страницы
  nears.forEach(function (nr) {
    var v = viewProgress(nr.host, y, vh);
    if (v > 0 && v < 1) nr.el.style.translate = '0 ' + ((0.5 - v) * nr.k * 320).toFixed(1) + 'px';
  });
  heroFrame(y);
}

// ---------- Запуск ----------
slide.addEventListener('click', function (e) {
  var about = byId('about');
  if (STATIC || !about) return;
  e.preventDefault();
  scrollTo({ top: absTop(about), behavior: 'smooth' });
});
layout();
onScroll(frame);
var rt = 0;
var relayout = function () { clearTimeout(rt); rt = setTimeout(layout, 120); };
addEventListener('resize', relayout);
addEventListener('load', layout);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
new ResizeObserver(relayout).observe(document.body);
initHeroes();
`;

const shopItems = PRODUCTS.groups.flatMap((g) => g.items.map((it) => ({
  group: g.name,
  img: it.img ? IMG + it.img : '',
  name: it.name,
  text: it.text,
  price: it.price,
  buttonText: 'Узнать цену',
  href: BRAND.telegram,
})));

function buildBlocks() {
  const list = [];

  // Шапка
  list.push(blk('nav.bar', {
    logo: 'ASTRO VR',
    logoHref: 'index.html',
    links: NAV_LINKS,
    phone: BRAND.phone,
    phoneHref: BRAND.phoneHref,
    cta: { text: 'Рассчитать праздник', href: '#calc' },
    sticky: true,
  }, { padTop: 12, padBottom: 0, cssClass: 's3-nav' }));

  // 1. Первый экран и сцена на всю страницу: фон по разделам, летающие 3D-герои (код варианта)
  list.push(blk('misc.scene', {
    html: STAGE_HTML,
    css: STAGE_CSS,
    js: STAGE_JS,
    minHeight: 0,
    note: 'Первый экран и сцена на всю страницу: картинки разделов (SCENES), герои у заголовков (CAST) и длина первого экрана (PIN) — в начале кода сцены. Разделы ищутся по якорям блоков.',
  }, { padTop: 0, padBottom: 0, anchor: 'top', cssClass: 's3-stage-sec', anim: 'none' }));

  // 2. Что такое выезд
  list.push(heading(BRAND.slogan, BRAND.about, 'about'));
  list.push(blk('features.numbers', {
    title: '',
    items: FACTS.map(([value, text]) => ({ value, text })),
  }, sec('', { padTop: 0, padBottom: 32 })));
  list.push(blk('features.checklist', {
    title: 'Что входит в выезд',
    columns: '2',
    items: INCLUDED.map((text) => ({ text })),
  }, sec('', { padTop: 0, padBottom: 32 })));
  list.push(blk('people.logos', {
    title: 'С нами уже играли',
    lead: '',
    items: CLIENTS.map((name) => ({ name, href: '' })),
  }, sec('', { padTop: 0, padBottom: 80 })));

  // 3. ASTRO Games: шесть миров по прокрутке
  list.push(heading('ASTRO Games', ASTRO_GAMES.lead, 'astro-games'));
  list.push(blk('misc.scene', {
    html: WORLDS_HTML,
    css: WORLDS_CSS,
    js: WORLDS_JS,
    minHeight: 0,
    note: 'Миры по прокрутке: тексты и картинки в shared/data.js (ASTRO_GAMES.worlds). Высота прокрутки — PIN_DESKTOP и PIN_MOBILE в коде.',
  }, { padTop: 0, padBottom: 0 }));
  list.push(blk('features.numbers', {
    title: '',
    items: ASTRO_GAMES.facts.map(([label, value]) => ({ value, text: label })),
  }, sec('', { padTop: 80, padBottom: 32 })));
  list.push(blk('features.grid', {
    title: '',
    columns: '2',
    items: ASTRO_GAMES.formats.map(([title, text]) => ({ icon: 'gamepad', title, text })),
  }, sec('', { padTop: 0, padBottom: 80 })));

  // 4. «Галактические каникулы»: лента восьми игр и трейлер по кадрам
  list.push(heading('Галактические каникулы', KANIKULY.lead, 'kanikuly'));
  list.push(blk('misc.scene', {
    html: REEL_HTML,
    css: REEL_CSS,
    js: REEL_JS,
    minHeight: 0,
    note: 'Лента восьми игр: игры и ролики в shared/data.js (KANIKULY.games). Высота прокрутки — PIN_DESKTOP и PIN_MOBILE в коде.',
  }, { padTop: 0, padBottom: 0 }));
  list.push(blk('astro.scrub', {
    title: 'Трейлер за одну минуту',
    lead: 'Семья надевает шлемы, становится героями и проходит все восемь игр',
    pin: 240,
  }, sec('trailer', { padTop: 80, padBottom: 0 })));
  list.push(blk('astro.trailer', {
    title: '',
    lead: '',
    video: '../shared/video/trailer.mp4',
    poster: '../shared/img/trailer-poster.webp',
    button: 'Смотреть со звуком',
    caption: 'Трейлер, ' + KANIKULY.trailer.seconds + ' секунд',
  }, sec('', { padTop: 40, padBottom: 80 })));

  // 5. Майнкрафт VR
  list.push(heading('Майнкрафт VR', MINECRAFT.lead, 'minecraft'));
  list.push(blk('features.numbers', {
    title: '',
    items: MINECRAFT.facts.map(([label, value]) => ({ value, text: label })),
  }, sec('', { padTop: 0, padBottom: 32 })));
  list.push(blk('cards.tabs', {
    title: 'Семь сюжетных квестов',
    lead: '',
    items: MINECRAFT.quests.map((q) => ({
      tab: q.name,
      img: IMG + q.img,
      name: q.name,
      tags: q.genre,
      text: q.logline + ' Игроков: ' + q.players + ', возраст ' + q.age + ', время ' + q.duration + '.',
    })),
  }, sec('', { padTop: 0, padBottom: 32 })));
  list.push(blk('cards.grid', {
    title: 'Три соревновательных режима',
    lead: '',
    items: MINECRAFT.modes.map((m) => ({
      img: IMG + m.img,
      name: m.name,
      tags: m.subtitle + ' · ' + m.genre,
      text: m.logline,
    })),
  }, sec('', { padTop: 0, padBottom: 80 })));

  // 6. VR-игры (черновой список)
  list.push(heading('VR-игры', VR_GAMES.lead, 'vr-games'));
  list.push(blk('text.note', {
    kind: 'info',
    icon: 'info',
    title: '',
    text: VR_GAMES.draftNote,
  }, sec('', { padTop: 0, padBottom: 24 })));
  list.push(blk('cards.list', {
    title: '',
    lead: '',
    note: '',
    items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
  }, sec('', { padTop: 0, padBottom: 80 })));

  // 7. Товары
  list.push(heading('Товары', PRODUCTS.lead, 'products'));
  list.push(blk('shop.products', {
    title: '',
    lead: '',
    items: shopItems,
  }, sec('', { padTop: 0, padBottom: 80 })));

  // 8. Калькулятор тарифов
  list.push(heading('Калькулятор тарифов', 'Выберите формат, число гостей и время. Покажем подходящий тариф и цену «от», точную сумму посчитает менеджер', 'calc'));
  list.push(blk('price.calc', {
    title: '',
    lead: '',
    labelType: 'Формат',
    labelGuests: 'Гостей',
    labelHours: 'Сколько часов',
    labelProgram: 'Программа',
    note: 'Точную сумму считает менеджер',
  }, sec('', { padTop: 0, padBottom: 80 })));

  // 9. Статьи, вопросы, агентствам
  list.push(heading('Статьи', 'Пишем о VR простыми словами: как выбрать шлем, во что играть и как устроить праздник', 'articles'));
  list.push(blk('blog.feed', {
    title: '',
    lead: '',
    items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })),
  }, sec('', { padTop: 0, padBottom: 40 })));
  list.push(blk('fun.faq', {
    title: 'Частые вопросы',
    items: FAQ.map(([question, answer]) => ({ question, answer })),
    openFirst: false,
    single: true,
  }, sec('', { padTop: 40, padBottom: 40 })));
  list.push(blk('cta.band', {
    title: PARTNERS.title,
    text: PARTNERS.text,
    tone: 'surface',
    buttons: [{ text: 'Условия для агентств', href: PARTNERS.url, kind: 'outline', target: '_blank' }],
  }, sec('', { padTop: 0, padBottom: 80 })));

  // Призыв перед подвалом
  list.push(blk('cta.band', {
    title: 'Привезём праздник туда, где удобно вам',
    text: 'Дом, офис, школа, ресторан, летом улица. Хватит четырёх квадратных метров',
    buttons: [
      { text: 'Рассчитать праздник', href: '#calc', kind: 'primary', target: '' },
      { text: BRAND.phone, href: BRAND.phoneHref, kind: 'outline', target: '' },
    ],
  }, sec('contacts', { padTop: 80, padBottom: 40, cssClass: 's3-foot' })));

  // Подвал
  list.push(blk('footer.columns', {
    brandName: 'ASTRO VR',
    brandText: BRAND.about,
    columns: [
      { title: 'Разделы', links: NAV_LINKS.map((l) => ({ label: l.label, href: l.href, target: '' })) },
      {
        title: 'Связь',
        links: [
          { label: BRAND.phone, href: BRAND.phoneHref, target: '' },
          { label: 'Telegram', href: BRAND.telegram, target: '_blank' },
          { label: 'MAX', href: BRAND.max, target: '_blank' },
        ],
      },
      { title: 'Документы', links: BRAND.legal.map(([label, href]) => ({ label, href, target: '_blank' })) },
    ],
    copyright: BRAND.copyright,
  }, { padTop: 48, padBottom: 48 }));

  // Стороны героя по разделам (как в варианте): r — справа, l — слева. Заголовок «слева» сдвигает текст вправо.
  const SIDES = { about: 'r', 'astro-games': 'l', minecraft: 'r', 'vr-games': 'l', products: 'r', calc: 'r', articles: 'l' };
  let cur = '';
  for (const b of list) {
    const a = b.box.anchor;
    if (a) cur = a;
    if (a && SIDES[a] === 'l' && b.type === 'base.heading') b.box.cssClass += ' s3-air--flip';
    else if (!a && SIDES[cur] && b.type !== 'misc.scene') b.box = side(b.box, SIDES[cur]);
  }
  return list;
}

// Стиль варианта поверх блоков. Цвета и размеры — только переменные темы (--c-*), без жёстких значений.
const SKIN_CSS = `
/* ===== «3D Soft Realism»: общие приёмы ===== */
/* крупнее скругления и пилюли-кнопки; тень тонируется фоном палитры */
:root {
  --radius: 32px;
  --radius-btn: 999px;
  --border: 1px solid var(--c-line);
  --shadow: 0 40px 80px -32px color-mix(in srgb, var(--c-bg) 62%, transparent), 0 12px 28px -16px color-mix(in srgb, var(--c-bg) 48%, transparent);
}
/* заголовки: тонкий крупный шрифт, как у варианта */
.t-h1, .t-h2, .t-h3, .t-h4,
.b-base-heading__title, .b-astro-hero3d__title, .b-features-numbers__value, .b-footer-columns__brand, .b-cta-band__title {
  font-weight: 300;
  letter-spacing: -0.03em;
  line-height: 1.02;
}
.t-lead, .b-base-heading__sub, .b-astro-hero3d__lead, .b-features-numbers__text { color: color-mix(in srgb, var(--c-ink) 88%, transparent); }
.t-eyebrow, .b-astro-hero3d__eyebrow { color: var(--c-soft); font-weight: 500; }

/* ===== 0. Шапка: матовая пилюля ===== */
.b-nav-bar__bar {
  border-radius: 999px;
  border: var(--border);
  background: color-mix(in srgb, var(--c-surface) 70%, transparent);
  backdrop-filter: blur(24px) saturate(1.2);
  -webkit-backdrop-filter: blur(24px) saturate(1.2);
}
.b-nav-bar__link { color: var(--c-ink); font-weight: 500; }

/* ===== 1. Первый экран: 3D-герой и текст ===== */
.b-astro-hero3d__stage { border-radius: calc(var(--radius) + 8px); }
.b-astro-hero3d .btn { font-weight: 600; }

/* ===== 2. О выезде: матовые панели с фактами, пункты и клиенты ===== */
.b-features-numbers__item, .b-features-checklist__item, .b-people-logos__item {
  border-radius: 24px;
  backdrop-filter: blur(28px) saturate(1.25);
  -webkit-backdrop-filter: blur(28px) saturate(1.25);
}
.b-people-logos__item { border-radius: 999px; }

/* ===== 3. ASTRO Games: миры по прокрутке (блок «Сцена с кодом») ===== */
.b-misc-scene .scn-screen { border-radius: calc(var(--radius) + 8px); }
.b-features-numbers__value { font-size: clamp(22px, 2vw, 30px); }

/* ===== 4. Галактические каникулы: лента и трейлер ===== */
.b-astro-scrub__stage, .b-astro-trailer__frame { border-radius: calc(var(--radius) + 8px); }

/* ===== 5. Майнкрафт и 9. Калькулятор: карточки-экраны ===== */
.b-cards-tabs__card, .b-cards-grid__card, .b-cards-list__row { border-radius: calc(var(--radius) + 8px); }
.b-cards-grid__card, .b-cards-tabs__card { overflow: hidden; backdrop-filter: blur(28px) saturate(1.25); -webkit-backdrop-filter: blur(28px) saturate(1.25); }
.b-price-calc__result { border-radius: 28px; }

/* ===== 6. VR-игры: плашка-черновик ===== */
.b-text-note { border-radius: 999px; }

/* ===== 7. Товары: карточки ===== */
.b-shop-products__item { border-radius: 24px; }

/* ===== 9. Статьи: лента и вопросы ===== */
.b-blog-feed__item { border-radius: 24px; }
.b-fun-faq__item { border-radius: 16px; }

/* ===== Призыв и подвал: полоса поверх фона ===== */
.b-cta-band__box { border-radius: calc(var(--radius) + 8px); backdrop-filter: blur(28px) saturate(1.2); -webkit-backdrop-filter: blur(28px) saturate(1.2); }
.b-footer-columns { border-top: var(--border); }

/* ===== Кнопки и карточки общего вида ===== */
.btn { font-weight: 600; }
.card { backdrop-filter: blur(28px) saturate(1.25); -webkit-backdrop-filter: blur(28px) saturate(1.25); }
@media (prefers-reduced-motion: reduce) { .card { backdrop-filter: none; } }

/* ===== Сцена на всю страницу: блоки прозрачные, за ними фон раздела; панели матовые ===== */
body { background: var(--c-bg); }
.blk { background: transparent; }
.card, .b-features-numbers__item, .b-features-checklist__item, .b-shop-products__item, .b-blog-feed__item, .b-fun-faq__item, .b-cards-list__row, .b-price-calc__box, .b-text-note, .b-features-grid__item {
  background: color-mix(in srgb, var(--c-surface) 70%, transparent);
  border: 1px solid color-mix(in srgb, var(--c-ink) 13%, transparent);
  backdrop-filter: blur(28px) saturate(1.25); -webkit-backdrop-filter: blur(28px) saturate(1.25);
}

/* шапка — матовая пилюля поверх первого экрана, как в варианте */
.blk.s3-nav { --blk-bg: transparent; background: transparent; margin-bottom: -84px; padding-left: 0; padding-right: 0; }
.s3-nav > .blk__inner { max-width: none; padding-left: clamp(16px, 4vw, 56px); padding-right: clamp(16px, 4vw, 56px); }
.s3-nav .b-nav-bar__bar { min-height: 56px; padding: 6px 8px 6px 20px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--c-ink) 13%, transparent); background: color-mix(in srgb, var(--c-surface) 70%, transparent); backdrop-filter: blur(24px) saturate(1.2); -webkit-backdrop-filter: blur(24px) saturate(1.2); }
.s3-nav .btn { min-height: 40px; padding: 0 20px; }

/* заголовок раздела — «заголовок-сцена»: высокий, текст внизу на спокойной подложке */
.blk.s3-air { display: flex; align-items: flex-end; min-height: 92vh; min-height: 92svh; overflow: visible; }
.blk.s3-air::before { content: ""; position: absolute; inset: 18% 0 -96px; z-index: -1; background: linear-gradient(to top, transparent 0%, color-mix(in srgb, var(--c-bg) 78%, transparent) 20%, color-mix(in srgb, var(--c-bg) 84%, transparent) 46%, transparent 100%); pointer-events: none; }
.s3-air .b-base-heading__title { max-width: 12ch; font-size: clamp(38px, 7vw, 108px); line-height: 0.98; letter-spacing: -0.035em; font-weight: 300; }
.s3-air .b-base-heading__sub { max-width: 50ch; margin-top: 24px; font-size: clamp(17px, 1.35vw, 20px); }
@media (min-width: 1100px) {
  .s3-air--flip .b-base-heading__box > * { margin-left: min(44%, 560px); }
  .s3-body-r > .blk__inner { padding-right: calc(var(--gutter) + 256px); }
  .s3-body-l > .blk__inner { padding-left: calc(var(--gutter) + 256px); }
}
@media (max-width: 760px) {
  .blk.s3-air { min-height: 88svh; }
  .blk.s3-air::before { inset: 30% 0 -72px; }
}
/* призыв перед подвалом — как подвал варианта: крупный текст слева на фоне сцены, справа собираются четыре героя */
.s3-foot .b-cta-band__panel { --band-bg: transparent; --band-ink: var(--c-ink); min-height: 52vh; min-height: 52svh; padding: 0; box-shadow: none; border: 0; background: linear-gradient(to right, color-mix(in srgb, var(--c-bg) 80%, transparent) 0%, color-mix(in srgb, var(--c-bg) 40%, transparent) 48%, transparent 70%); }
.blk.s3-foot .b-cta-band__panel { grid-template-columns: minmax(0, 1fr); align-content: center; gap: 32px; }
.s3-foot .b-cta-band__text, .s3-foot .b-cta-band__buttons { max-width: 52%; }
.s3-foot .b-cta-band__title { max-width: 15ch; font-weight: 300; font-size: clamp(34px, 4.2vw, 64px); line-height: 1.02; letter-spacing: -0.03em; }
.blk.s3-foot .b-cta-band__buttons .btn--primary { background: var(--c-accent); color: var(--c-on-accent); }
@media (max-width: 1099px) {
  .s3-foot .b-cta-band__panel { padding-top: 40vh; padding-top: 40svh; background: linear-gradient(to top, color-mix(in srgb, var(--c-bg) 86%, transparent) 0%, color-mix(in srgb, var(--c-bg) 50%, transparent) 50%, transparent 72%); }
  .s3-foot .b-cta-band__text, .s3-foot .b-cta-band__buttons { max-width: none; }
}
`;

export default {
  id: 's3-realism',
  name: '3D Soft Realism',
  description: 'Тёмная янтарная палитра, матовые панели и крупные экранные карточки, 3D-герой на первом экране и сцены, которые двигаются от прокрутки.',
  thumb: '../_shots/s3.jpg',
  create() {
    const project = newProject('ASTRO VR', {
      theme: {
        palette: 'amber',
        style: 'realism',
        fontHead: 'Unbounded',
        fontBody: 'Golos Text',
        radius: null,
        container: 1280,
        skinCss: SKIN_CSS,
      },
      site: {
        title: 'ASTRO VR: выездной VR-праздник в Москве',
        description: BRAND.about,
      },
    });
    project.pages[0].title = 'Главная';
    project.pages[0].blocks = buildBlocks();
    return project;
  },
};
