// ASTRO VR · «3D Soft Realism». Сцены из игр во весь экран, живые герои на разной глубине,
// камера «влетает» в сцену от прокрутки. Контент — из shared/data.js.
import { BRAND, FACTS, INCLUDED, CLIENTS, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, rub, dateRu } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, clamp, lerp, easeInOut, reduced, refresh, absTop, pinProgress, viewProgress } from '../shared/scroll.js';
import { initPalette, onPalette } from '../shared/palette.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STATIC = reduced;
if (STATIC) root.classList.add('static');

/* ---------------- Значки (линия 1.5) ---------------- */
const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-up-right': '<path d="M7 17L17 7M8 7h9v9"/>',
  'chevrons-right': '<path d="M6 7l5 5-5 5M13 7l5 5-5 5"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  gamepad: '<path d="M7 8h10a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6h-4A4 4 0 0 1 3 13v-1a4 4 0 0 1 4-4zM8 11v3M6.5 12.5h3M16 11.5h.01M17.5 13.5h.01"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9"/>',
  goggles: '<path d="M4 8h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-4l-2-2.5h-4L8 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 5h8"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1"/>',
  calc: '<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13"/>',
  phone: '<path d="M6 3h3l1.5 5-2 1.5a12 12 0 0 0 6 6l1.5-2 5 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  wheel: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14a2 2 0 0 1 2-2h1v6H6a2 2 0 0 1-2-2zM20 14a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2z"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const ico = (n) => `<span data-icon="${n}">${icon(n)}</span>`;
const fillIcons = (r = document) => { for (const el of $$('[data-icon]', r)) if (!el.firstChild) el.innerHTML = icon(el.dataset.icon); };

/* ---------------- Контент ---------------- */
const minFrom = Math.min(...TARIFFS.birthday.map((t) => t.from));
const nW = ASTRO_GAMES.worlds.length, nQ = MINECRAFT.quests.length;
const NAV_ROWS = [
  ['Игры'],
  ['astro-games', 'ASTRO Games', 'gamepad', `${nW} ${plural(nW, 'мир', 'мира', 'миров')}`],
  ['minecraft', 'Майнкрафт VR', 'cube', `${nQ} ${plural(nQ, 'квест', 'квеста', 'квестов')}`],
  ['vr-games', 'VR-игры', 'goggles', ''],
  ['Праздник'],
  ['products', 'Товары', 'bag', ''],
  ['calc', 'Калькулятор', 'calc', 'от ' + rub(minFrom)],
  ['articles', 'Статьи', 'book', ''],
];
for (const nav of $$('[data-navlist]')) {
  let first = true;
  nav.innerHTML = NAV_ROWS.map((r) => {
    if (r.length === 1) { const h = `<p class="label${first ? '' : ' label--gap'}">${r[0]}</p>`; first = false; return h; }
    return `<a class="navrow" href="#${r[0]}">${ico(r[2])}<span>${r[1]}</span><small>${r[3]}</small></a>`;
  }).join('') + `<div class="navsep"></div><a class="navrow" href="${BRAND.phoneHref}">${ico('phone')}<span>${BRAND.phone}</span><small>${BRAND.city}</small></a>`;
}
$('[data-text="about"]').textContent = BRAND.about;
$('[data-text="astro"]').textContent = ASTRO_GAMES.lead;
$('[data-text="kanikuly"]').textContent = KANIKULY.lead;
$('[data-text="minecraft"]').textContent = MINECRAFT.lead;
$('[data-text="vr"]').textContent = VR_GAMES.lead;
$('[data-text="products"]').textContent = PRODUCTS.lead;

$('#facts').innerHTML = FACTS.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('');
$('#included').innerHTML = INCLUDED.map((t) => `<li>${ico('check')}<span>${esc(t)}</span></li>`).join('');
$('#clients').innerHTML = CLIENTS.map((t) => `<li>${esc(t)}</li>`).join('');
const kv = (list) => list.map(([l, v]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('');
$('#agFacts').classList.add('facts--kv'); $('#agFacts').innerHTML = kv(ASTRO_GAMES.facts);
$('#mcFacts').classList.add('facts--kv'); $('#mcFacts').innerHTML = kv(MINECRAFT.facts);
$('#formats').innerHTML = ASTRO_GAMES.formats.map(([n, t]) => `<div class="panel"><h3 class="h3">${esc(n)}</h3><p>${esc(t)}</p></div>`).join('');

// Миры ASTRO Games
const worlds = ASTRO_GAMES.worlds;
$('#worldImgs').innerHTML = worlds.map((w, i) => `<img ${i ? 'data-' : ''}src="${img(w.img)}" alt="${esc(w.name)}: ${esc(w.genre.toLowerCase())}" width="1600" height="900"${i ? '' : ' class="is-on"'}>`).join('');
$('#worldList').innerHTML = worlds.map((w, i) => `<li><button type="button" data-i="${i}" aria-pressed="${!i}">${ico('flag')}<span>${esc(w.name)}<small>${esc(w.genre)}</small></span><i></i></button></li>`).join('');
let worldNow = -1;
function setWorld(i) {
  if (i === worldNow) return;
  worldNow = i;
  const w = worlds[i];
  $$('#worldImgs img').forEach((im, k) => {
    if (Math.abs(k - i) <= 1 && im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
    im.classList.toggle('is-on', k === i);
  });
  $('#worldBody').innerHTML = `<p class="screen__kicker">${w.no} / ${String(worlds.length).padStart(2, '0')} · ${esc(w.genre)}</p>
    <h3 class="screen__title screen__title--s">${esc(w.name)}</h3>
    <p class="screen__text">${esc(w.logline)}</p>
    <dl class="screen__facts">${w.facts.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="worlds__dots" role="group" aria-label="Миры">${worlds.map((x, k) => `<button type="button" data-i="${k}" aria-pressed="${k === i}" aria-label="${esc(x.name)}">${k + 1}</button>`).join('')}</div>`;
  $$('#worldList button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  $('#worldProgram').innerHTML = w.program.map((t) => `<li>${esc(t)}</li>`).join('');
}
setWorld(0);

// «Галактические каникулы»
const games = KANIKULY.games;
$('#kanFacts').innerHTML = KANIKULY.facts.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('');
$('#reelTeams').textContent = `«${KANIKULY.teams[0]}» против «${KANIKULY.teams[1]}»`;
$('#reelTrack').innerHTML = games.map((g, i) => `<li class="screen reel__card" data-i="${i}">
  <div class="screen__scene"><img src="${img(i < 3 ? g.img : g.thumb)}" data-full="${img(g.img)}" alt="${esc(g.name)}: кадр из игры" width="1600" height="900" ${i < 2 ? '' : 'loading="lazy"'}></div>
  <div class="screen__body"><p class="screen__kicker">${g.no} · ${esc(g.place)}</p><h3 class="screen__title screen__title--s">${esc(g.name)}</h3><p class="screen__text">${esc(g.rule)}</p>
  <dl class="screen__facts"><div><dt>Навык</dt><dd>${esc(g.skill)}</dd></div><div><dt>Сюрприз</dt><dd>${esc(g.twist)}</dd></div></dl></div></li>`).join('');

// Майнкрафт
const quests = MINECRAFT.quests;
$('#questList').innerHTML = quests.map((q, i) => `<li><button type="button" data-i="${i}" aria-pressed="${!i}">${ico('cube')}<span>${esc(q.name)}<small>${esc(q.genre)}</small></span><i></i></button></li>`).join('');
function setQuest(i) {
  const q = quests[i];
  const im = $('#questImg'); im.src = img(q.img); im.alt = `${q.name}: ключевой кадр квеста`;
  $('#questBody').innerHTML = `<p class="screen__kicker">${String(i + 1).padStart(2, '0')} / ${String(quests.length).padStart(2, '0')} · ${esc(q.genre)}</p>
    <h3 class="screen__title screen__title--s">${esc(q.name)}</h3><p class="screen__text">${esc(q.logline)}</p>
    <dl class="screen__facts"><div><dt>Игроков</dt><dd>${esc(q.players)}</dd></div><div><dt>Возраст</dt><dd>${esc(q.age)}</dd></div><div><dt>Время</dt><dd>${esc(q.duration)}</dd></div></dl>`;
  $$('#questList button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
}
setQuest(0);
$('#questList').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setQuest(+b.dataset.i); });
$('#modes').innerHTML = MINECRAFT.modes.map((m) => `<article class="screen mode">
  <div class="screen__scene"><img src="${img(m.img)}" alt="${esc(m.name)}: ${esc(m.subtitle)}" width="1200" height="675"></div>
  <div class="screen__body"><p class="screen__kicker">${esc(m.subtitle)} · ${esc(m.genre)}</p><h4 class="screen__title screen__title--s">${esc(m.name)}</h4><p class="screen__text">${esc(m.logline)}</p>
  <dl class="screen__facts"><div><dt>Раунд</dt><dd>${esc(m.round)}</dd></div></dl></div></article>`).join('');

// VR-игры (черновик)
$('#vrDraft').innerHTML = `<b>Черновик</b><span>${esc(VR_GAMES.draftNote)}</span>`;
$('#vrList').innerHTML = VR_GAMES.list.map((g) => `<li><span>${esc(g.name)}</span><small>${esc(g.genre)}</small></li>`).join('');

// Товары
const GOOD_ICON = { 'Колесо фортуны': 'wheel', 'Игры по QR': 'qr', 'Комплект арены': 'headset' };
const groupHtml = (g) => `<div class="panel"><h3 class="label">${esc(g.name)}</h3>${g.items.map((it) => `<div class="good">
  <div class="good__pic">${it.img ? `<img src="${img(it.img)}" alt="" width="192" height="192">` : ico(GOOD_ICON[it.name] || 'bag')}</div>
  <div><h4>${esc(it.name)}</h4><p>${esc(it.text)}</p><p class="good__price"><span>${it.price ? rub(it.price) : esc(PRODUCTS.priceNote)}</span><a href="${BRAND.telegram}" target="_blank" rel="noopener">Узнать цену</a></p></div></div>`).join('')}</div>`;
const [gEvent, ...gRest] = PRODUCTS.groups;
$('#goods').innerHTML = groupHtml(gEvent) + `<div class="goods__col">${gRest.map(groupHtml).join('')}</div>`;

// Статьи, вопросы, агентствам, подвал
$('#posts').innerHTML = ARTICLES.map((a) => `<li><a href="${a.url}" target="_blank" rel="noopener"><time datetime="${a.date}">${dateRu(a.date)}</time><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p>${ico('arrow-up-right')}</a></li>`).join('');
$('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}${ico('plus')}</summary><p>${esc(a)}</p></details>`).join('');
$('#partner').innerHTML = `<h3>${esc(PARTNERS.title)}</h3><p>${esc(PARTNERS.text)}</p><a href="${PARTNERS.url}" target="_blank" rel="noopener">Условия для агентств</a>`;
$('#footLinks').innerHTML = `<a href="${BRAND.telegram}" target="_blank" rel="noopener">Telegram</a><a href="${BRAND.max}" target="_blank" rel="noopener">MAX</a><a href="${PARTNERS.url}" target="_blank" rel="noopener">Партнёрам</a>`;
$('#legal').innerHTML = BRAND.legal.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('');
$('#copy').textContent = BRAND.copyright;

/* ---------------- Калькулятор ---------------- */
const calc = { type: 'birthday', guests: 12, hours: 2, program: PROGRAMS[0][0] };
$('#calcProgram').innerHTML = PROGRAMS.map(([id, n], i) => `<label><input type="radio" name="program" value="${id}"${i ? '' : ' checked'}><span>${esc(n)}</span></label>`).join('');
const gIn = $('#calcGuests');
gIn.min = LIMITS.guests.min; gIn.max = LIMITS.guests.max;
const allTariffs = [...TARIFFS.birthday.map((t) => ['birthday', 'День рождения', t]), ...TARIFFS.corporate.map((t) => ['corporate', 'Корпоратив', t])];
function renderCalc() {
  const r = estimate(calc);
  $('#calcGuestsOut').textContent = calc.guests;
  gIn.style.setProperty('--fill', ((calc.guests - LIMITS.guests.min) / (LIMITS.guests.max - LIMITS.guests.min)) * 100 + '%');
  $('#calcHours').textContent = `${calc.hours} ${plural(calc.hours, 'час', 'часа', 'часов')}`;
  $('#hoursMinus').disabled = calc.hours <= LIMITS.hours.min;
  $('#hoursPlus').disabled = calc.hours >= LIMITS.hours.max;
  $('#calcResult').innerHTML = `<p class="label">Подходящий тариф</p>
    <div><p class="calc__name">${esc(r.tariff.name)}</p><p class="calc__sum">${esc(r.tariff.tagline)}</p></div>
    <p class="calc__price">${r.fromText}</p>
    <p class="calc__sum">${esc(r.summary)}</p>
    <ul class="ticks">${r.includes.map((t) => `<li>${ico('check')}<span>${esc(t)}</span></li>`).join('')}</ul>
    ${r.notes.length ? `<div class="calc__notes">${r.notes.map((n) => `<p>${esc(n)}</p>`).join('')}</div>` : ''}
    <div class="calc__acts"><a class="btn btn--accent" href="${r.messageUrl}" target="_blank" rel="noopener">Отправить расчёт в Telegram</a><a href="${BRAND.phoneHref}">${BRAND.phone}</a></div>`;
  $('#tariffs').innerHTML = allTariffs.map(([type, tn, t]) => `<li${type === calc.type && t.id === r.tariff.id ? ' aria-current="true"' : ''}><b>${esc(t.name)}</b><span>${tn}. ${esc(t.tagline)}</span><em>от ${rub(t.from)}</em></li>`).join('');
}
$('#calcForm').addEventListener('input', (e) => {
  const t = e.target;
  if (t.name === 'type') calc.type = t.value;
  if (t.name === 'program') calc.program = t.value;
  if (t === gIn) calc.guests = +t.value;
  renderCalc();
});
$('#hoursMinus').addEventListener('click', () => { calc.hours = Math.max(LIMITS.hours.min, calc.hours - 1); renderCalc(); });
$('#hoursPlus').addEventListener('click', () => { calc.hours = Math.min(LIMITS.hours.max, calc.hours + 1); renderCalc(); });
renderCalc();
fillIcons();

/* ---------------- Меню ---------------- */
const menu = $('#menu'), menuBtn = $('#menuBtn');
function toggleMenu(open) {
  menu.hidden = !open;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.firstElementChild.innerHTML = icon(open ? 'x' : 'menu');
}
menuBtn.addEventListener('click', () => toggleMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { toggleMenu(false); menuBtn.focus(); } });
// composedPath, а не closest: иконка кнопки меняется при открытии, и e.target к этому моменту уже вне документа
document.addEventListener('click', (e) => { if (!menu.hidden && !e.composedPath().some((n) => n === menu || n === menuBtn)) toggleMenu(false); });

/* ---------------- Сцена: слои по разделам ---------------- */
const backdrop = $('#backdrop');
const sceneEls = $$('[data-scene]');
const layers = [];
function addLayer(src, pos) {
  const d = document.createElement('div');
  d.className = 'bd';
  d.innerHTML = '<img class="bd__soft" alt=""><img class="bd__crisp" alt="">';
  for (const im of d.children) { im.style.objectPosition = pos || '50% 50%'; im.decoding = 'async'; }
  backdrop.append(d);
  const L = { el: d, src: img(src), loaded: false, y: 0, op: -1, z: -1, on: false };
  layers.push(L);
  return L;
}
const sectionLayers = sceneEls.map((el) => ({ el, L: null }));
// порядок слоёв = порядок на странице: разделы, а внутри ASTRO Games — ещё пять миров
for (const s of sectionLayers) {
  s.L = addLayer(s.el.dataset.scene, s.el.dataset.pos);
  if (s.el.id === 'ag-worlds') worlds.slice(1).forEach((w, k) => { addLayer(w.img).world = k + 1; });
}
function loadLayer(L) { if (L.loaded) return; L.loaded = true; for (const im of L.el.children) im.src = L.src; }

/* ---------------- Раскладка ---------------- */
let vh = innerHeight, vw = innerWidth, mob = false, narrow = false;
const pins = $$('[data-pin]').map((el) => ({ el, top: 0, len: 0 }));
const pinOf = (id) => pins.find((p) => p.el.id === id);
let zones = [], nears = [];
const HERO_IDS = ['cat', 'alien', 'octopus', 'bunny'];
const PHASE = { cat: 0, alien: 1.7, octopus: 3.1, bunny: 4.6 };
let tracks = {}, blurKeys = [];

const P = (fx, fy, s, yaw = 0) => ({ fx, fy, s, yaw, v: 1 });
const G = (fx, fy, s, yaw = 0) => ({ fx, fy, s, yaw, v: 0 });
const add = (id, y, pose) => tracks[id].push({ y, ...pose });
const blurAt = (y, b) => blurKeys.push({ y, b });
// положение на экране в пикселях → доли окна: x от центра, ноги от низа, рост от высоты
const px = (x, feetTop, h, yaw = 0, vis = 1) => ({ fx: x / vw - 0.5, fy: 1 - feetTop / vh, s: h / vh, yaw, v: vis });
function relRect(el, stage) {
  const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
}

function layout() {
  vh = innerHeight; vw = document.documentElement.clientWidth;
  mob = vw <= 760; narrow = vw < 1100;
  for (const p of pins) {
    p.el.style.height = STATIC ? '' : Math.round((1 + +(mob ? p.el.dataset.pinM : p.el.dataset.pin)) * vh) + 'px';
  }
  for (const p of pins) { p.top = absTop(p.el); p.len = Math.max(1, p.el.offsetHeight - vh); }

  // точки смены сцены
  const wp = pinOf('worlds');
  for (const s of sectionLayers) s.L.y = absTop(s.el);
  for (const L of layers) if (L.world) L.y = STATIC ? Infinity : wp.top + (wp.len * L.world) / worlds.length + vh * 0.5;
  layers[0].y = -1e6;
  // где сцена в фокусе
  zones = $$('[data-air]').map((el) => ({ c: absTop(el) + el.offsetHeight / 2, r: el.offsetHeight / 2 + vh * 0.28 }));
  nears = $$('[data-near]').map((el) => ({ el, host: el.parentElement, k: +el.dataset.near }));

  buildTracks();
  refresh();
}

/* ---------------- Маршруты героев ---------------- */
function buildTracks() {
  tracks = { cat: [], alien: [], octopus: [], bunny: [] };
  blurKeys = [{ y: -1, b: 0 }];
  if (STATIC) return;
  const pad = parseFloat(getComputedStyle(root).getPropertyValue('--pad')) || Math.min(56, Math.max(16, vw * 0.04));

  // 1. Первый экран: один герой в фокусе у края карточки, остальные дальше и мельче
  {
    const p = pinOf('top'), st = $('.top__stage'), sr = relRect($('#topScreen'), st), ar = relRect($('#slotTop'), st);
    const y0 = p.top, y1 = p.top + p.len * 0.62, y2 = p.top + p.len;
    if (mob) {
      add('cat', y0, px(sr.x + sr.w * 0.7, sr.y + sr.h * 0.5, sr.h * 0.36, -0.45));
      add('cat', y1, px(sr.x + sr.w * 0.62, sr.y + sr.h * 0.47, sr.h * 0.42, 0.4));
      add('alien', y0, px(sr.x + sr.w * 0.22, sr.y + sr.h * 0.3, sr.h * 0.16, 0.5));
      add('alien', y1, px(sr.x + sr.w * 0.16, sr.y + sr.h * 0.22, sr.h * 0.18, 0.9));
      add('bunny', y0, px(sr.x + sr.w * 0.5, sr.y + sr.h * 0.17, sr.h * 0.1, 0.2));
      add('bunny', y1, px(sr.x + sr.w * 0.46, sr.y + sr.h * 0.13, sr.h * 0.1, -0.3));
    } else {
      const cx = ar.x + ar.w * 0.2;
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
  }

  // Заголовок-сцена: герой подлетает из глубины и зависает рядом с заголовком
  const airPart = (sec, id, side, comps = []) => {
    const air = $('[data-air]', sec), c = absTop(air) + air.offsetHeight / 2 - vh / 2;
    // на телефоне герой влетает сбоку, чтобы по пути не закрывать текст; на широком экране — из глубины
    add(id, c - vh * 0.5, mob ? G(side * 0.75, 0.5, 0.3) : G(side * 0.12, 0.58, 0.03));
    add(id, c, mob ? P(side * 0.2, 0.46, 0.4, -side * 0.5) : P(side * 0.3, 0.1, 0.72, -side * 0.55));
    const spots = mob ? [[-side * 0.26, 0.72, 0.13]] : [[-side * 0.04, 0.64, 0.15], [side * 0.44, 0.7, 0.11]];
    comps.slice(0, spots.length).forEach((cid, k) => {
      const [fx, fy, s] = spots[k];
      add(cid, c - vh * 0.5, mob ? G(-side * 0.7, fy, s) : G(fx * 0.6, 0.6, 0.02));
      add(cid, c, P(fx, fy, s, side * 0.6));
      add(cid, c + vh * 0.6, G(fx * 1.3, 1.12, s * 1.2));
    });
  };
  // Блок с текстом: герой уходит в свободную полосу сбоку, в конце пролетает мимо камеры
  // exit: 'fly' — пролёт мимо камеры у края кадра, 'side' — уход вбок (там, где много текста), 'stay' — остаётся
  const bodyPart = (sec, id, side, exit = 'fly', lead = 0.45) => {
    const body = $('[data-body]', sec), bT = absTop(body), bB = bT + body.offsetHeight;
    const y1 = bT - vh * lead, y2 = Math.max(y1 + vh * 0.2, bB - vh * 0.85);
    if (narrow) { add(id, y1, G(side * 0.8, 0.42, 0.4)); return; }
    const br = body.getBoundingClientRect();
    const fx = (side > 0 ? br.right - pad - 128 : br.left + pad + 128) / vw - 0.5;
    add(id, y1, P(fx, 0.27, 0.42, -side * 0.6));
    add(id, y2, P(fx, 0.34, 0.44, -side * 0.2));
    if (exit === 'stay') return;
    if (exit === 'side') { add(id, y2 + vh * 0.5, G(side * 0.95, 0.5, 0.5, -side * 0.8)); return; }
    // пролёт у края кадра: ближний план почти целиком за рамкой, текст в центре остаётся открытым
    add(id, y2 + vh * 0.42, G(side * 0.66, -1.05, 2.1));
    blurAt(y2 + vh * 0.1, 0); blurAt(y2 + vh * 0.42, 10); blurAt(y2 + vh * 0.62, 0);
  };
  const sec = (id) => document.getElementById(id);

  airPart(sec('about'), 'alien', 1, ['bunny']);
  bodyPart(sec('about'), 'alien', 1);

  // 3. Миры: осьминог встаёт между карточкой и списком и поворачивается на каждый мир
  airPart(sec('ag-worlds'), 'octopus', -1);
  {
    const p = pinOf('worlds'), st = $('.worlds__stage'), sr = relRect($('#worldScreen'), st), ar = relRect($('#slotWorld'), st);
    const n = worlds.length;
    for (let k = 0; k <= n; k++) {
      const y = p.top + (p.len * k) / n, yaw = -0.5 + (k * Math.PI * 2) / n;
      if (mob) add('octopus', y, px(sr.x + sr.w * 0.78, sr.y + sr.h * 0.33 - k * 4, sr.h * 0.24, yaw));
      else if (narrow) add('octopus', y, px(ar.x + ar.w * 0.5, sr.y + sr.h * 0.9, Math.min(sr.h * 0.6, ar.w * 1.5), yaw));
      else add('octopus', y, px(ar.x + ar.w * 0.5, sr.y + sr.h * 0.96 - k * 6, sr.h * 0.68, yaw));
    }
  }
  bodyPart(sec('ag-worlds'), 'octopus', -1, 'fly', 0.2);

  // 4. Восемь экранов: все четверо парят над лентой на разной глубине
  if (!mob) {
    const p = pinOf('reel'), st = $('.reel__stage'), vr = relRect($('.reel__view'), st);
    const top = vr.y + 4, spots = [['cat', 0.6, 0.18], ['bunny', 0.7, 0.12], ['alien', 0.79, 0.16], ['octopus', 0.9, 0.13]];
    for (const [id, x, s] of spots) {
      add(id, p.top - vh * 0.3, G(x - 0.2, 0.66, 0.03));
      add(id, p.top, px(vw * x, top, vh * s, -0.4));
      add(id, p.top + p.len, px(vw * (x - 0.07 - s * 0.3), top - vh * 0.01, vh * s, 0.6));
      add(id, p.top + p.len + vh * 0.5, G(x - 0.5, 1.2, s * 1.4));
    }
  }

  airPart(sec('minecraft'), 'bunny', 1);
  bodyPart(sec('minecraft'), 'bunny', 1);
  airPart(sec('vr-games'), 'cat', -1, ['alien', 'octopus']);
  bodyPart(sec('vr-games'), 'cat', -1);
  airPart(sec('products'), 'alien', 1);
  bodyPart(sec('products'), 'alien', 1, 'side');
  airPart(sec('calc'), 'octopus', 1);
  bodyPart(sec('calc'), 'octopus', 1, 'side');
  airPart(sec('articles'), 'bunny', -1);
  bodyPart(sec('articles'), 'bunny', -1, 'stay');

  // Подвал: все четверо собираются вместе
  {
    const maxY = Math.max(0, document.documentElement.scrollHeight - vh);
    const order = ['octopus', 'cat', 'alien', 'bunny'];
    $$('#slotFoot i').forEach((el, k) => {
      const r = el.getBoundingClientRect(), top = r.top + scrollY - maxY;
      const pose = px(r.left + r.width / 2, top + r.height, r.height, (1.5 - k) * 0.22);
      const tr = tracks[order[k]], lastY = tr.length ? Math.max(...tr.map((q) => q.y)) : -1;
      if (lastY < maxY - vh * 0.9) add(order[k], maxY - vh * 0.85, G(pose.fx * 0.4, 0.6, 0.03));
      add(order[k], maxY - vh * 0.08, pose);
    });
  }
  for (const id of HERO_IDS) tracks[id].sort((a, b) => a.y - b.y);
  blurKeys.sort((a, b) => a.y - b.y);
}

function sample(track, y) {
  const n = track.length;
  if (!n) return null;
  if (y <= track[0].y) return track[0].v ? track[0] : null;
  if (y >= track[n - 1].y) return track[n - 1].v ? track[n - 1] : null;
  let i = 0;
  while (track[i + 1].y <= y) i++;
  const a = track[i], b = track[i + 1];
  if (!a.v && !b.v) return null;
  const t = easeInOut((y - a.y) / (b.y - a.y));
  return { fx: lerp(a.fx, b.fx, t), fy: lerp(a.fy, b.fy, t), s: lerp(a.s, b.s, t), yaw: lerp(a.yaw, b.yaw, t) };
}
function sampleBlur(y) {
  const k = blurKeys, n = k.length;
  if (y >= k[n - 1].y) return k[n - 1].b;
  let i = 0;
  while (k[i + 1].y <= y) i++;
  return lerp(k[i].b, k[i + 1].b, (y - k[i].y) / (k[i + 1].y - k[i].y));
}

/* ---------------- Живые герои ---------------- */
const canvas = $('#stage');
const WORLD_H = 4;                       // высота кадра в единицах сцены: герой ростом 1 → четверть окна
let stage = null, lastBlur = -1, anyShown = false;
const handles = {};
// Пока герой грузится, на его месте стоит вырезанная картинка (та же точка и размер, что у 3D-героя)
const phEl = {}, phDrawn = {};
function phFor(id) {
  if (!phEl[id]) {
    const im = document.createElement('img');
    im.className = 'hero-ph'; im.alt = ''; im.hidden = true; im.decoding = 'async';
    im.src = `../shared/img/m-${id}-front.webp`;
    canvas.before(im); // под канвасом той же z-позиции: когда герой нарисован, он его закрывает
    phEl[id] = im;
  }
  return phEl[id];
}
function placePh(id, p) {
  const im = phFor(id);
  if (!p || p.s < 0.012 || phDrawn[id]) { im.hidden = true; return; }
  im.hidden = false;
  im.style.height = (p.s * vh) + 'px';
  im.style.left = ((0.5 + p.fx) * vw) + 'px';
  im.style.bottom = (p.fy * vh) + 'px';
  im.style.filter = canvas.style.filter;
}
canvas.addEventListener('hero:drawn', (e) => { phDrawn[e.detail] = true; if (phEl[e.detail]) phEl[e.detail].hidden = true; });
function heroFrame(y) {
  const aspect = vw / vh;
  let shown = false;
  for (const id of HERO_IDS) {
    const h = handles[id];
    const p = tracks[id] ? sample(tracks[id], y) : null;
    if (!STATIC) placePh(id, p);
    if (!h || !stage) continue;
    if (!p || p.s < 0.012) { if (h.visible) { h.visible = false; shown = true; } continue; }
    const ph = PHASE[id], bob = Math.sin(y * 0.0034 + ph);
    h.visible = true;
    h.scale = p.s * WORLD_H;
    h.x = p.fx * WORLD_H * aspect;
    h.y = (p.fy + bob * 0.012 * Math.min(1, p.s * 3)) * WORLD_H;
    h.z = Math.min(p.s, 1.2) * 0.4;
    h.yaw = p.yaw + Math.sin(y * 0.0021 + ph) * 0.14;
    h.tilt = Math.cos(y * 0.0027 + ph) * 0.07;
    h.walk = y / 950 + ph;
    shown = true;
  }
  if (shown || anyShown) stage.touch();
  anyShown = shown;
  const b = Math.round(sampleBlur(y) * 2) / 2;
  if (b !== lastBlur) { lastBlur = b; canvas.style.filter = b > 0.4 ? `blur(${b}px)` : ''; }
}
async function initHeroes() {
  if (STATIC) return;
  try {
    const { HeroStage, preloadHero } = await import('../shared/hero3d.js');
    const d = WORLD_H / (2 * Math.tan((13 * Math.PI) / 180));
    stage = new HeroStage(canvas, { fov: 26, distance: d, camY: WORLD_H / 2, lookY: WORLD_H / 2, shadow: false, dprMax: mob ? 1.5 : 2 });
    onPalette((p) => stage.setRim(p.accent, p.scheme === 'dark' ? 2 : 1.4));
    for (const id of HERO_IDS) {
      handles[id] = await stage.add(id, { visible: false });
      heroFrame(scrollY);
      // первый герой качается один; остальные трое — сразу после него, параллельно
      if (id === HERO_IDS[0]) HERO_IDS.slice(1).forEach((x) => preloadHero(x));
    }
  } catch (err) {
    console.warn('3D-герои не запустились, показываем картинки', err);
    root.classList.add('no3d');
  }
}

/* ---------------- Кадры трейлера ---------------- */
const film = { N: 144, frames: [], ready: null, started: false, drawn: -1, want: 0, playing: false };
film.ready = new Uint8Array(film.N);
const filmCanvas = $('#filmCanvas'), filmCtx = filmCanvas.getContext('2d');
const frameUrl = (i) => new URL(`../shared/frames/f${String(i + 1).padStart(3, '0')}.webp`, import.meta.url).href;
function paintFilm() {
  let i = film.want;
  if (!film.ready[i]) { let best = -1; for (let d = 1; d < film.N && best < 0; d++) { if (film.ready[i - d]) best = i - d; else if (film.ready[i + d]) best = i + d; } i = best; }
  if (i < 0 || i === film.drawn) return;
  film.drawn = i;
  filmCtx.drawImage(film.frames[i], 0, 0, filmCanvas.width, filmCanvas.height);
}
function loadFilm() {
  if (film.started || STATIC) return;
  film.started = true;
  let next = 0, live = 0;
  const tries = new Uint8Array(film.N);
  const load = (i) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { film.frames[i] = im; film.ready[i] = 1; live--; if (film.drawn < 0 || Math.abs(i - film.want) < Math.abs(film.drawn - film.want)) paintFilm(); pump(); };
    // сеть иногда рвёт запрос: кадр повторяем, пока не получится
    im.onerror = () => { if (++tries[i] < 3) load(i); else { live--; pump(); } };
    im.src = frameUrl(i);
  };
  const pump = () => {
    while (live < 3 && next < film.N) { const i = next++; live++; load(i); }
  };
  pump();
}
$('#filmPlay').addEventListener('click', () => {
  const scr = $('#filmScreen'), v = document.createElement('video');
  v.src = video(KANIKULY.trailer.video); v.poster = img(KANIKULY.trailer.poster);
  v.controls = true; v.playsInline = true; v.autoplay = true;
  v.setAttribute('aria-label', 'Трейлер «Галактические каникулы», 60 секунд');
  scr.append(v); scr.classList.add('is-playing'); film.playing = true;
  v.play().catch(() => {});
  v.focus();
});

/* ---------------- Лента восьми игр ---------------- */
const reelCards = $$('.reel__card');
let reelActive = -1, reelVideo = null;
if (STATIC) for (const im of $$('.reel__card img')) if (im.dataset.full) { im.src = im.dataset.full; delete im.dataset.full; }
function setReelActive(i) {
  if (i === reelActive) return;
  reelActive = i;
  $('#reelCount').textContent = `${games[i].no} / ${String(games.length).padStart(2, '0')}`;
  for (const k of [i - 1, i, i + 1]) {
    const im = reelCards[k] && $('img', reelCards[k]);
    if (im && im.dataset.full) { im.src = im.dataset.full; delete im.dataset.full; }
  }
  if (reelVideo) { reelVideo.remove(); reelVideo = null; }
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
  v.src = video(games[i].video);
  v.setAttribute('aria-hidden', 'true');
  v.style.opacity = '0'; v.style.transition = 'opacity .5s';
  v.addEventListener('playing', () => { v.style.opacity = '1'; }, { once: true });
  $('.screen__scene', reelCards[i]).append(v);
  v.play().catch(() => {});
  reelVideo = v;
}
function reelFrame(p) {
  const n = games.length, pos = p * (n - 1);
  const w = reelCards[0].offsetWidth, step = w * (mob ? 0.92 : 0.86);
  reelCards.forEach((el, i) => {
    const d = i - pos, a = Math.abs(d);
    if (a > 3.2) { el.style.visibility = 'hidden'; return; }
    const sc = 1 - 0.15 * Math.min(a, 2.4);
    const x = d * step - Math.sign(d) * Math.min(a, 3) * Math.min(a, 3) * w * 0.035;
    el.style.visibility = '';
    el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${(a * a * 6).toFixed(1)}px, ${(-a * 120).toFixed(0)}px) rotateY(${(-d * 9).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    const bl = Math.round(Math.min(a, 2.6) * 2.4 * 2) / 2;
    if (el._bl !== bl) { el._bl = bl; el.style.filter = bl > 0.4 ? `blur(${bl}px)` : ''; }
    el.style.opacity = clamp(1.2 - a * 0.32, 0.2, 1).toFixed(2);
    el.style.zIndex = String(50 - Math.round(a * 10));
  });
  $('#reelBar').style.transform = `scaleX(${p.toFixed(4)})`;
  setReelActive(Math.round(pos));
}

/* ---------------- Кадр ---------------- */
const topImg = $('#topImg'), topScreen = $('#topScreen'), slide = $('#slide');
const filmScreen = $('#filmScreen');
let reelNear = false;
function frame(y) {
  // сцена: какой слой виден, насколько приближен, в фокусе ли
  let a = 0;
  for (let i = 0; i < layers.length; i++) if (y >= layers[i].y - vh * 0.75) a = i;
  for (let i = 0; i < layers.length; i++) {
    const L = layers[i];
    const op = i < a - 1 || i > a ? 0 : i === a ? (STATIC ? 1 : clamp((y - (L.y - vh * 0.75)) / (vh * 0.5))) : 1;
    const on = op > 0;
    if (on !== L.on) { L.on = on; L.el.style.visibility = on ? 'visible' : 'hidden'; }
    if (on || i === a + 1) loadLayer(L);
    if (op !== L.op) { L.op = op; L.el.style.opacity = op.toFixed(3); }
    if (on && !STATIC) {
      const from = Math.max(L.y, 0) - vh, to = (layers[i + 1] ? Math.min(layers[i + 1].y, from + vh * 6) : from + vh * 3);
      const z = 1 + 0.16 * clamp((y - from) / Math.max(1, to - from));
      if (Math.abs(z - L.z) > 0.0004) { L.z = z; L.el.style.transform = `scale(${z.toFixed(4)})`; }
    }
  }
  let f = 0;
  const mid = y + vh / 2;
  for (const zn of zones) { const t = clamp(1 - Math.abs(mid - zn.c) / zn.r); if (t > f) f = t; }
  backdrop.style.setProperty('--focus', (f * f * (3 - 2 * f)).toFixed(3));

  if (STATIC) return;
  // первый экран: камера влетает в окно карточки, ползунок едет вместе с прокруткой
  const pt = pinProgress(pinOf('top').el, y, vh);
  if (pt < 1.01) {
    topImg.style.transform = `scale(${(1.02 + pt * 0.34).toFixed(4)}) translateY(${(-pt * 3).toFixed(2)}%)`;
    topScreen.style.transform = `scale(${(1 + pt * 0.05).toFixed(4)})`;
    slide.style.setProperty('--k', clamp(pt / 0.7).toFixed(3));
  }
  // миры
  const wp = pinOf('worlds'), pw = clamp((y - wp.top) / wp.len);
  if (y > wp.top - vh && y < wp.top + wp.len + vh) {
    const n = worlds.length, pos = pw * n, i = Math.min(n - 1, Math.floor(pos));
    setWorld(i);
    const im = $$('#worldImgs img')[i];
    if (im) im.style.transform = `scale(${(1.03 + (pos - i) * 0.12).toFixed(4)})`;
  }
  // лента игр
  const rp = pinOf('reel'), near = y > rp.top - vh * 1.2 && y < rp.top + rp.len + vh * 1.2;
  if (near) reelFrame(clamp((y - rp.top) / rp.len));
  if (near !== reelNear) { reelNear = near; if (!near && reelVideo) { reelVideo.remove(); reelVideo = null; reelActive = -1; } }
  // трейлер: экран вырастает до края окна
  const fp = pinOf('trailer');
  if (y > fp.top - vh * 2.5) loadFilm();
  if (y > fp.top - vh && y < fp.top + fp.len + vh) {
    const p = clamp((y - fp.top) / fp.len), g = easeInOut(clamp(p / 0.5));
    const w0 = mob ? 88 : 64;
    filmScreen.style.setProperty('--w', lerp(w0, 100, g).toFixed(2) + 'vw');
    filmScreen.style.setProperty('--r', lerp(mob ? 24 : 40, 0, g).toFixed(1) + 'px');
    filmScreen.style.setProperty('--cap', clamp((p - 0.72) / 0.18).toFixed(3));
    film.want = Math.round(clamp(p / 0.9) * (film.N - 1));
    if (!film.playing) paintFilm();
  }
  // ближний план едет быстрее страницы
  for (const nr of nears) {
    const v = viewProgress(nr.host, y, vh);
    if (v > 0 && v < 1) nr.el.style.translate = `0 ${((0.5 - v) * nr.k * 320).toFixed(1)}px`;
  }
  heroFrame(y);
}

/* ---------------- Запуск ---------------- */
// на телефоне ряд палитр живёт в меню «Разделы», чтобы не лежать поверх текста
initPalette({ fallback: 'amber', dock: [{ el: $('#menu'), inline: true, media: '(max-width: 760px)' }] });
// выбор мира и игры кнопкой: в закреплённой сцене — прокрутка к нужному месту
document.addEventListener('click', (e) => {
  const wb = e.target.closest('#worldList button, .worlds__dots button');
  if (wb) {
    const i = +wb.dataset.i, p = pinOf('worlds');
    if (STATIC) setWorld(i); else scrollTo({ top: p.top + (p.len * (i + 0.5)) / worlds.length, behavior: 'smooth' });
    return;
  }
  const card = e.target.closest('.reel__card');
  if (card && !STATIC) { const p = pinOf('reel'); scrollTo({ top: p.top + (p.len * +card.dataset.i) / (games.length - 1), behavior: 'smooth' }); }
});
slide.addEventListener('click', (e) => {
  if (STATIC) return;
  e.preventDefault();
  scrollTo({ top: absTop($('#about')), behavior: 'smooth' });
});

layout();
onScroll(frame);
let rt = 0;
const relayout = () => { clearTimeout(rt); rt = setTimeout(layout, 120); };
addEventListener('resize', relayout);
addEventListener('load', layout);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
new ResizeObserver(relayout).observe(document.body);
initHeroes();
