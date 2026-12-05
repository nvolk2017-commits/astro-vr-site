// «Soft 3D»: слева закреплённая сцена (капля, заголовок, живой герой), справа прокручивается «склад».
// Скролл ведёт всё: капля перетекает между формами и цветами, герой поворачивается, уходит шагом и уступает место следующему.
import { BRAND, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, rub, dateRu } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, clamp, lerp, easeOut, easeInOut, reduced, absTop, refresh } from '../shared/scroll.js';
import { initPalette, onPalette } from '../shared/palette.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const root = document.documentElement;
const TILT = [-5, 4, -3, 6];

/* ---------------- Содержимое «склада» ---------------- */
const thumb = (name, i, cut) => `<img class="thumb${cut ? ' thumb--cut' : ''}" src="${img(name)}" alt="" width="112" height="112" loading="lazy" decoding="async" style="--r:${TILT[i % 4]}deg">`;
const bead = (i) => `<i class="thumb thumb--blob" data-k="${i % 3}" style="--r:${TILT[i % 4] * 3}deg"></i>`;
const kv = (pairs) => `<dl class="kv">${pairs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
const facts = (list, flip) => list.map(([a, b]) => (flip ? `<li><b>${esc(b)}</b><span>${esc(a)}</span></li>` : `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`)).join('');

function fold({ group, name, sub, par, pic, i, body, big }) {
  return `<details class="row" name="${group}" data-img="${big || ''}"><summary><span class="row__name">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="row__par">${esc(par || '')}</span>${pic ? thumb(pic, i) : bead(i)}<span class="plus">${ic('plus')}</span></summary><div class="row__body">${big ? `<img class="row__img" src="${img(big)}" alt="" loading="lazy" decoding="async" width="640" height="360">` : ''}${body}</div></details>`;
}
const plain = ({ name, sub, par, pic, i, cls = '' }) => `<li class="row ${cls}"><div class="row__in"><span class="row__name">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="row__par">${esc(par || '')}</span>${pic ? thumb(pic, i) : bead(i)}</div></li>`;

$('#about').textContent = BRAND.about;
$('#facts').innerHTML = facts(FACTS);
$('#included').innerHTML = INCLUDED.map((t, i) => plain({ name: t, i })).join('');
$('#heroes').innerHTML = HEROES.map((h, i) => `<li class="row row--pick"><button class="row__in" type="button" data-hero="${h.id}" aria-pressed="${i === 0}"><span class="row__name">${esc(h.name)}<small>Герой «Галактических каникул»</small></span><span class="row__par">${i === 0 ? 'на сцене' : 'вывести'}</span>${thumb(h.art.front, i, true)}<span class="plus">${ic('plus', 'ic--off')}${ic('check', 'ic--on')}</span></button></li>`).join('');
$('#clients').textContent = 'С нами уже играли: ' + CLIENTS.join(', ');

$('#ag-lead').textContent = ASTRO_GAMES.lead;
$('#ag-facts').innerHTML = facts(ASTRO_GAMES.facts, true);
$('#ag-formats').innerHTML = ASTRO_GAMES.formats.map(([n, t], i) => plain({ name: n, sub: t, pic: i ? 'ag-astro-format.webp' : 'ag-arena.webp', i })).join('');
$('#worlds').innerHTML = ASTRO_GAMES.worlds.map((w, i) => fold({
  group: 'worlds', name: w.name, sub: w.genre, par: w.facts[0][1], pic: w.img, big: w.img, i,
  body: `<p>${esc(w.logline)}</p>${kv(w.facts)}<ul class="chips">${w.program.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`,
})).join('');

$('#kan-lead').textContent = KANIKULY.lead;
$('#kan-facts').innerHTML = facts(KANIKULY.facts);
$('#games').innerHTML = KANIKULY.games.map((g, i) => fold({
  group: 'games', name: g.name, sub: g.place, par: g.skill, pic: g.thumb, big: g.img, i,
  body: `<video muted loop playsinline preload="none" poster="${img(g.img)}" data-src="${video(g.video)}" width="640" height="360" aria-label="Фрагмент игры «${esc(g.name)}»"></video><p>${esc(g.rule)}</p>${kv([['Навык', g.skill], ['Сюрприз', g.twist]])}`,
})).join('');
$$('#games .row__img').forEach((el) => el.remove()); // в строке игры вместо картинки идёт ролик
$('#film-poster').src = img(KANIKULY.trailer.poster);

$('#mc-lead').textContent = MINECRAFT.lead;
$('#mc-facts').innerHTML = facts(MINECRAFT.facts, true);
$('#quests').innerHTML = MINECRAFT.quests.map((q, i) => fold({
  group: 'quests', name: q.name, sub: q.genre, par: q.duration, pic: q.img, big: q.img, i,
  body: `<p>${esc(q.logline)}</p>${kv([['Игроков', q.players], ['Возраст', q.age], ['Время', q.duration]])}`,
})).join('');
$('#modes').innerHTML = MINECRAFT.modes.map((m, i) => fold({
  group: 'quests', name: m.name, sub: m.subtitle + ' · ' + m.genre, par: m.round, pic: m.img, big: m.img, i: i + 1,
  body: `<p>${esc(m.logline)}</p>${kv([['Команды', m.teams], ['Раунд', m.round]])}`,
})).join('');

$('#vr-lead').textContent = VR_GAMES.lead;
$('#vr-draft').innerHTML = VR_GAMES.draft ? `<b>Черновик</b>${esc(VR_GAMES.draftNote)}` : '';
$('#vr-draft').hidden = !VR_GAMES.draft;
$('#vr-list').innerHTML = VR_GAMES.list.map((g, i) => plain({ name: g.name, par: g.genre, i })).join('');

$('#pr-lead').textContent = PRODUCTS.lead;
$('#pr-groups').innerHTML = PRODUCTS.groups.map((g, gi) => `<div class="head"><h3 class="label">${esc(g.name)}</h3><span class="label">Цена</span></div><div class="rows">${g.items.map((p, i) => fold({
  group: 'products', name: p.name, par: p.price == null ? PRODUCTS.priceNote : rub(p.price), pic: p.img, big: p.img, i: i + gi,
  body: `<p>${esc(p.text)}</p><p><a class="link" href="${BRAND.telegram}?text=${encodeURIComponent('Здравствуйте. Подскажите цену: ' + p.name)}" target="_blank" rel="noopener">Узнать цену в Telegram</a></p>`,
})).join('')}</div>`).join('');

$('#art-list').innerHTML = ARTICLES.map((a) => `<li class="row"><a class="row__in row__in--2" href="${a.url}" target="_blank" rel="noopener"><span class="row__name"><time datetime="${a.date}">${dateRu(a.date).replace(' г.', '')}</time>${esc(a.title)}<small>${esc(a.text)}</small></span><span class="row__go">${ic('up')}</span></a></li>`).join('');
$('#faq').innerHTML = FAQ.map(([q, a], i) => `<details class="row" name="faq"><summary class="row__in--2"><span class="row__name">${esc(q)}</span><span class="plus">${ic('plus')}</span></summary><div class="row__body"><p>${esc(a)}</p></div></details>`).join('');
$('#partner').innerHTML = `<b>${esc(PARTNERS.title)}</b><p>${esc(PARTNERS.text)}</p><a class="link" href="${PARTNERS.url}" target="_blank" rel="noopener">Условия для агентств</a>`;

$('#tg').href = BRAND.telegram;
$('#mx').href = BRAND.max;
$('#legal').innerHTML = BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
$('#copy').textContent = BRAND.copyright;

/* ролики игр играют, только пока строка раскрыта; трейлер запускается по нажатию */
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!(d instanceof HTMLDetailsElement)) return;
  const v = $('video', d);
  if (v) {
    if (d.open) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }
  if (d.open && d.dataset.img) setPebble(d.dataset.img);
  layoutSoon();
}, true);
$('#film-play').addEventListener('click', (e) => {
  const v = document.createElement('video');
  Object.assign(v, { src: video(KANIKULY.trailer.video), controls: true, autoplay: true, playsInline: true, poster: img(KANIKULY.trailer.poster) });
  v.setAttribute('aria-label', 'Трейлер «Галактических каникул»');
  e.currentTarget.replaceWith(v);
  v.focus();
});
$$('#sheet a').forEach((a) => a.addEventListener('click', () => $('#sheet').hidePopover && $('#sheet').hidePopover()));

/* ---------------- Калькулятор ---------------- */
const calc = { type: 'birthday', guests: 12, hours: TARIFFS.minHours, program: PROGRAMS[0][0] };
$('#programs').innerHTML = PROGRAMS.map(([id, name], i) => `<label><input type="radio" name="program" value="${id}"${i ? '' : ' checked'}><span>${esc(name)}</span></label>`).join('');
const range = $('#guests');
Object.assign(range, { min: LIMITS.guests.min, max: LIMITS.guests.max, step: LIMITS.guests.step, value: calc.guests });
const allTariffs = [...TARIFFS.birthday.map((t) => ({ ...t, kind: 'birthday', kindText: 'День рождения' })), ...TARIFFS.corporate.map((t) => ({ ...t, kind: 'corporate', kindText: 'Корпоратив' }))];
$('#tariffs').innerHTML = allTariffs.map((t, i) => `<li class="row" data-t="${t.kind}:${t.id}"><div class="row__in"><span class="row__name">${esc(t.name)}<small>${esc(t.kindText)}. ${esc(t.tagline)}</small></span><span class="row__par">от ${rub(t.from)}</span>${bead(2)}</div></li>`).join('');

function renderCalc() {
  const r = estimate(calc);
  $('#guests-out').textContent = calc.guests;
  range.style.setProperty('--fill', ((calc.guests - LIMITS.guests.min) / (LIMITS.guests.max - LIMITS.guests.min)) * 100 + '%');
  range.setAttribute('aria-valuetext', calc.guests + ' ' + plural(calc.guests, 'гость', 'гостя', 'гостей'));
  $('#hours-out').textContent = calc.hours + ' ' + plural(calc.hours, 'час', 'часа', 'часов');
  $('#hours-minus').disabled = calc.hours <= LIMITS.hours.min;
  $('#hours-plus').disabled = calc.hours >= LIMITS.hours.max;
  $('#bill').innerHTML = `<div><p class="bill__name">${esc(r.tariff.name)}</p><p class="bill__tag">${esc(r.tariff.tagline)}</p></div>
    <p class="bill__sum">${esc(r.fromText)}</p>
    <ul>${r.includes.map((t) => `<li>${ic('check')}<span>${esc(t)}</span></li>`).join('')}</ul>
    ${r.notes.map((n) => `<p class="bill__note">${esc(n)}</p>`).join('')}
    <p class="bill__note">${esc(r.summary)}. Точную сумму посчитает менеджер.</p>
    <a class="btn" href="${r.messageUrl}" target="_blank" rel="noopener">Отправить расчёт в Telegram</a>
    <a class="link bill__call" href="${BRAND.phoneHref}">или позвонить: ${BRAND.phone}</a>`;
  for (const li of $$('#tariffs .row')) li.classList.toggle('is-now', li.dataset.t === calc.type + ':' + r.tariff.id);
}
$('#calc-form').addEventListener('input', (e) => {
  const t = e.target;
  if (t.name === 'type') calc.type = t.value;
  if (t.name === 'program') calc.program = t.value;
  if (t.name === 'guests') calc.guests = +t.value;
  renderCalc();
});
$('#hours-minus').addEventListener('click', () => { calc.hours = Math.max(LIMITS.hours.min, calc.hours - 1); renderCalc(); });
$('#hours-plus').addEventListener('click', () => { calc.hours = Math.min(LIMITS.hours.max, calc.hours + 1); renderCalc(); });
renderCalc();

/* ---------------- Сцена ---------------- */
const stageEl = $('#stage'), canvas = $('#canvas'), blobPath = $('#blob-path'), titlesEl = $('#titles');
const ghost = $('#ghost'), tag = $('#tag'), pebble = $('#pebble');
const flyers = {};
let flyerOn = null;
function flyerOf(id) {
  if (!flyers[id]) {
    const el = new Image();
    el.alt = ''; el.className = 'flyer'; el.setAttribute('aria-hidden', 'true');
    el.src = img(heroById[id].art.jump);
    stageEl.append(el);
    flyers[id] = el;
  }
  if (flyerOn && flyerOn !== flyers[id]) flyerOn.style.opacity = '0';
  return flyers[id];
}
const heroById = Object.fromEntries(HEROES.map((h) => [h.id, h]));
const scenes = $$('.scene').map((el, k) => ({ el, k, id: el.id, hero: el.dataset.hero, tone: k % 2 ? 0 : 1, pebble: el.dataset.pebble, lines: el.dataset.title.split('|') }));
const NAV_OF = { kanikuly: 'astro-games' };

titlesEl.innerHTML = scenes.map((s) => `<div class="title" data-tone="${s.tone ? 'a' : 'b'}">${s.lines.map((l) => `<span>${esc(l)}</span>`).join('')}</div>`).join('');
const titleEls = $$('.title', titlesEl);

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
  let d = `M${P[0][0].toFixed(2)} ${P[0][1].toFixed(2)}`;
  for (let j = 0; j < n; j++) {
    const p0 = P[(j - 1 + n) % n], p1 = P[j], p2 = P[(j + 1) % n], p3 = P[(j + 2) % n];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(2)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(2)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(2)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d + 'Z';
}

/* картинка-«камешек» в капле: показывает то, на что смотрит гость в списке */
let pebbleNow = '';
const pebbleImgs = new Map(); // каждая картинка создаётся один раз: смена не обрывает загрузку
function setPebble(name) {
  if (!name || name === pebbleNow) return;
  pebbleNow = name;
  let el = pebbleImgs.get(name);
  if (!el) {
    el = new Image();
    el.alt = ''; el.decoding = 'async'; el.className = 'is-off';
    el.src = img(name);
    pebbleImgs.set(name, el);
  }
  const show = () => {
    if (pebbleNow !== name) return;
    pebble.append(el);
    requestAnimationFrame(() => { for (const [k, x] of pebbleImgs) x.classList.toggle('is-off', k !== name); });
  };
  if (el.complete && el.naturalWidth) show(); else el.addEventListener('load', show, { once: true });
}
document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  const r = e.target.closest && e.target.closest('details.row[data-img]');
  if (r && r.dataset.img) setPebble(r.dataset.img);
});

/* выбор героя из списка на первом экране: он же встретит гостя в конце страницы */
$('#heroes').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-hero]');
  if (!b) return;
  for (const x of $$('#heroes button')) { const on = x === b; x.setAttribute('aria-pressed', on); $('.row__par', x).textContent = on ? 'на сцене' : 'вывести'; }
  scenes[0].hero = scenes[scenes.length - 1].hero = b.dataset.hero;
  ensureHero(b.dataset.hero);
  state.key = ''; state.heroKey = ''; refresh();
});

/* ---------------- Раскладка и кадр ---------------- */
const wide = matchMedia('(min-width: 1024px)');
const FOV = 26, DIST = 4.6, HWORLD = 2 * DIST * Math.tan((FOV / 2) * Math.PI / 180), STRIDE = 0.8;
let vw = innerWidth, vh = innerHeight, desktop = wide.matches;
let band0 = 0, band1 = 0, tops = [], line = 0, zone = 1, cw = 1, ch = 1, titleSize = [];
const state = { key: '', shown: -1, band: -1, heroKey: '' };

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
  root.style.setProperty('--band0', band0 + 'px');
  if (desktop) root.style.removeProperty('--band');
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
    root.style.setProperty('--band', band + 'px');
    root.style.setProperty('--peb', clamp((band - band1) / Math.max(1, band0 - band1) * 2 - 0.6).toFixed(2));
  }
  const hh = desktop ? vh * 0.62 : band * 0.72, hf = desktop ? vh * 0.84 : band + 10, x0 = desktop ? vw * 0.49 : vw * 0.79;
  const exitX = -hh * 0.4;

  // капля: форма и цвет
  const key = i + ':' + e.toFixed(3) + ':' + Math.round(y / 6);
  if (key !== state.key) {
    state.key = key;
    blobPath.setAttribute('d', blobD(SHAPES[i % SHAPES.length], SHAPES[(i + 1) % SHAPES.length], e, reduced ? 0 : y * 0.0035));
    root.style.setProperty('--mix', lerp(A.tone, B ? B.tone : A.tone, e).toFixed(3));
    titleEls.forEach((el, k) => {
      const o = k === i ? 1 - clamp(t / 0.42) : k === i + 1 ? clamp((t - 0.58) / 0.42) : 0;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0 ? 'visible' : 'hidden';
      el.style.transform = `translate3d(0, ${(k === i ? -t * 40 : (1 - t) * 40).toFixed(1)}px, 0)`;
    });
    root.style.setProperty('--py', ((0.5 - u) * 32).toFixed(1) + 'px');
    root.style.setProperty('--bean', ((u - 0.5) * 56).toFixed(1) + 'px');
    root.style.setProperty('--puff', (u * 72 - t * 96).toFixed(1) + 'px');
    root.style.setProperty('--puff-r', (18 + u * 50 + t * 80).toFixed(1) + 'deg');
    // герой следующей сцены пролетает на переднем плане вне фокуса
    if (t > 0 && t < 1 && B) {
      const fl = flyerOf(B.hero);
      const fx = desktop ? lerp(-vw * 0.03, vw * 0.07, t) : lerp(-vw * 0.12, vw * 0.1, t);
      const fy = lerp(desktop ? vh : band + 40, -vh * 0.5, t);
      fl.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0) rotate(${lerp(-16, 12, t).toFixed(1)}deg)`;
      fl.style.opacity = Math.sin(Math.PI * t).toFixed(3);
      flyerOn = fl;
    } else if (flyerOn) { flyerOn.style.opacity = '0'; flyerOn = null; }
  }

  // что считается «текущей сценой» для подписи, картинки и навигации
  const shown = t > 0.5 && B ? i + 1 : i;
  if (shown !== state.shown) {
    state.shown = shown;
    const s = scenes[shown];
    setPebble(s.pebble);
    const nav = NAV_OF[s.id] || s.id;
    for (const a of $$('[data-nav]')) { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
  }
  tag.classList.toggle('is-off', t > 0.02 && t < 0.98);

  // герой: стоит и поворачивается за прокруткой; на стыке сцен уходит шагом влево, оттуда же выходит следующий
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
    if (state.tagId !== id) { state.tagId = id; $('span', tag).textContent = heroById[id].name; }
    for (const k in handles) handles[k].visible = k === id;
    if (h) {
      const ppu = ch / HWORLD;
      Object.assign(h, { scale: hh / ppu, x: (x - cw / 2) / ppu, y: (ch / 2 - hf) / ppu, yaw, walk, visible: true });
    }
    if (stage) stage.touch();
    // пока модель не загружена (или 3D недоступно) героя показывает вырезанная картинка
    ghost.classList.toggle('is-off', !!h);
    if (!h) {
      const src = img(heroById[id].art.front);
      if (ghost.dataset.src !== src) { ghost.dataset.src = src; ghost.src = src; }
    }
    root.style.setProperty('--hx', x.toFixed(1) + 'px');
    root.style.setProperty('--hf', hf.toFixed(1) + 'px');
    root.style.setProperty('--hh', hh.toFixed(1) + 'px');
  }
}

/* ---------------- Живые 3D-герои ---------------- */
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
async function init3d() {
  if (reduced) return;
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    stage = new HeroStage(canvas, { fov: FOV, distance: DIST, camY: 0, lookY: 0, dprMax: desktop ? 1.5 : 2, shadowOpacity });
    onPalette((p) => { if (stage) stage.setRim(p.accent, p.scheme === 'light' ? 1.3 : 1.7); });
    cw = canvas.clientWidth; ch = canvas.clientHeight;
    const first = scenes[Math.max(0, state.shown)].hero;
    await ensureHero(first);
    await Promise.all(HEROES.map((h) => ensureHero(h.id))); // после первого — остальные разом
  } catch (err) {
    stage = null; // без WebGL остаются вырезанные герои
  }
}

/* ---------------- Запуск ---------------- */
// на телефоне и планшете ряд палитр живёт в меню «Разделы», чтобы не лежать поверх текста
initPalette({ fallback: 'lavender', mount: $('#palbox'), collapsible: true, dock: [{ el: $('#sheet'), inline: true, media: '(max-width: 1023px)' }] });
onPalette((p) => {
  const cs = getComputedStyle(root);
  shadowColor = p.scheme === 'light' ? (cs.getPropertyValue('--p-shadow').trim() || '#3a2f7a') : '#000000';
  shadowOpacity = p.scheme === 'light' ? 0.32 : 0.55;
  for (const k in handles) tintShadow(handles[k]);
  if (stage) stage.touch();
});

layout();
onScroll(frame);
addEventListener('resize', layout);
wide.addEventListener('change', layout);
if (document.fonts) {
  // заголовки подгоняются по ширине, поэтому раскладку пересчитываем, когда шрифты действительно загрузились
  document.fonts.ready.then(layout);
  document.fonts.addEventListener('loadingdone', layout);
  Promise.all([document.fonts.load('600 40px "Unbounded"', 'Аб Ab'), document.fonts.load('400 16px "Golos Text"', 'Аб Ab')]).then(layout).catch(() => {});
}
addEventListener('load', () => {
  layout();
  // миниатюры «склада» маленькие: после загрузки страницы догружаем их все, чтобы при быстрой прокрутке не было пустых плашек
  setTimeout(() => { for (const el of $$('img.thumb[loading="lazy"]')) el.loading = 'eager'; }, 1200);
});
new ResizeObserver(layoutSoon).observe($('#main'));
init3d();
