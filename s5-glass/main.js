// ASTRO VR · стиль «Стекло». Контент из shared/data.js; сцены на скролле; живые герои лежат под стеклом.
import { BRAND, NAV, FACTS, INCLUDED, CLIENTS, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, rub, dateRu } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, clamp, lerp, easeOut, easeInOut, reduced, refresh, absTop, viewProgress } from '../shared/scroll.js';
import { initPalette, onPalette, currentPalette } from '../shared/palette.js';

const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const two = (n) => String(n).padStart(2, '0');
const IC = {
  out: '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 14 14 6M7.500 6H14v6.500"/></svg>',
  phone: '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M6.600 3.200 4.900 3.600c-.9.2-1.500 1-1.400 1.900.6 5.600 5.400 10.400 11 11 .9.1 1.700-.5 1.900-1.400l.4-1.700c.1-.6-.2-1.200-.8-1.500l-2.300-1c-.5-.2-1.100-.1-1.500.3l-.9 1a9.500 9.500 0 0 1-4-4l1-.9c.4-.4.5-1 .3-1.500l-1-2.300c-.3-.6-.9-.9-1.500-.8Z"/></svg>',
  menu: '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M3.500 7h13M3.500 13h13"/></svg>',
  close: '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>',
};

/* ═════════ Наполнение из общего контента ═════════ */

// шапка и меню
{
  const links = NAV.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('');
  $('#nav-links').innerHTML = links;
  $('#nav-phone').innerHTML = IC.phone + `<span>${esc(BRAND.phone)}</span>`;
  $('#nav-phone').href = BRAND.phoneHref;
  const menu = $('#menu'), btn = $('.nav__menu');
  menu.innerHTML = links + `<a href="${BRAND.phoneHref}">${esc(BRAND.phone)}</a>`;
  btn.innerHTML = IC.menu;
  const toggle = (open) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.innerHTML = open ? IC.close : IC.menu; };
  btn.addEventListener('click', () => toggle(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); btn.focus(); } });
  $('.nav__cta').innerHTML = 'Рассчитать<span>&nbsp;праздник</span>';
}

// первый экран
$('#top-lead').textContent = BRAND.about;
$('#included').innerHTML = INCLUDED.map((t) => `<li>${esc(t)}</li>`).join('');
$('#clients').textContent = 'С нами уже играли: ' + CLIENTS.join(', ');
$('#facts').innerHTML = FACTS.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('');

// ASTRO Games
$('#ag-lead').textContent = ASTRO_GAMES.lead;
$('#ag-facts').innerHTML = ASTRO_GAMES.facts.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('');
$('#ag-formats').innerHTML = ASTRO_GAMES.formats.map(([n, t]) => `<article class="glass"><h3 class="h4">${esc(n)}</h3><p>${esc(t)}</p></article>`).join('');

/** Список-вкладки с подвижной стеклянной плашкой. */
function tabs(box, items, label, onPick) {
  box.innerHTML = items.map((html, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-label="${esc(label(i))}">${html}</button>`).join('') + '<i class="vlist__thumb" aria-hidden="true"></i>';
  const btns = $$('button', box), thumb = $('.vlist__thumb', box);
  let cur = 0;
  const place = () => {
    const b = btns[cur];
    thumb.style.width = b.offsetWidth + 'px'; thumb.style.height = b.offsetHeight + 'px';
    thumb.style.transform = `translate3d(${b.offsetLeft}px, ${b.offsetTop}px, 0)`;
  };
  const set = (i) => {
    cur = i;
    btns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    place();
    if (box.scrollWidth > box.clientWidth + 4) {
      const b = btns[i];
      box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
    }
  };
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) onPick(Number(b.dataset.i)); });
  box.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (cur + d + btns.length) % btns.length;
    onPick(n); btns[n].focus({ preventScroll: true });
  });
  return { set, place, get cur() { return cur; } };
}

// миры
const worlds = ASTRO_GAMES.worlds;
const worldCard = $('#world-card');
let worldI = -1;
const worldTabs = tabs($('#world-tabs'), worlds.map((w) => `<b>${esc(w.name)}</b><small>${esc(w.genre)}</small>`), (i) => worlds[i].name, (i) => pickWorld(i));
function setWorld(i) {
  if (i === worldI) return;
  worldI = i;
  const w = worlds[i];
  worldTabs.set(i);
  worldCard.innerHTML = `<header><span class="worlds__no">${w.no} из ${two(worlds.length)}</span><span class="chip">${esc(w.genre)}</span></header>
    <h3>${esc(w.name)}</h3><p>${esc(w.logline)}</p>
    <dl class="kv">${w.facts.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <p class="worlds__prog"><b>В программе</b>${w.program.map(esc).join(' · ')}</p>`;
  worldCard.scrollTop = 0;
  syncBg();
}

// «Галактические каникулы»
$('#kan-lead').textContent = KANIKULY.lead;
$('#kan-facts').innerHTML = KANIKULY.facts.map(([v, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('');
const games = KANIKULY.games;
const kanCard = $('#kan-card'), kanArt = $('#kan-art'), lens = $('#lens');
const kanImgs = [$('#kan-img-a'), $('#kan-img-b')];
let gameI = -1, kanFlip = 0;
const kanTabs = tabs($('#kan-rail'), games.map((g) => `<img src="${img(g.thumb)}" alt="" width="800" height="451" loading="lazy"><span>${g.no}</span>`), (i) => `${games[i].no}. ${games[i].name}`, (i) => pickGame(i));
function setGame(i) {
  if (i === gameI) return;
  gameI = i;
  const g = games[i];
  kanTabs.set(i);
  kanFlip ^= 1;
  const a = kanImgs[kanFlip], b = kanImgs[kanFlip ^ 1];
  a.src = img(g.img); a.alt = `Игра «${g.name}»: ${g.place}`;
  a.classList.add('is-on'); b.classList.remove('is-on');
  lens.style.backgroundImage = `url("${img(g.img)}")`;
  kanCard.innerHTML = `<header><span class="worlds__no">${g.no} из ${two(games.length)}</span><span class="chip">${esc(g.place)}</span></header>
    <h3>${esc(g.name)}</h3><p>${esc(g.rule)}</p>
    <dl class="kv"><div><dt>Навык</dt><dd>${esc(g.skill)}</dd></div><div><dt>Сюрприз</dt><dd>${esc(g.twist)}</dd></div></dl>`;
}
{
  const tr = $('#trailer');
  $('#trailer-text').textContent = `${KANIKULY.trailer.seconds} секунд со звуком. Команды «${KANIKULY.teams[0]}» и «${KANIKULY.teams[1]}», восемь игр в космосе`;
  tr.poster = img(KANIKULY.trailer.poster);
  tr.src = video(KANIKULY.trailer.video);
  tr.setAttribute('aria-label', 'Трейлер «Галактических каникул», 60 секунд, со звуком');
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !tr.paused) tr.pause(); }).observe(tr);
}

// Майнкрафт VR
$('#mc-lead').textContent = MINECRAFT.lead;
$('#mc-facts').innerHTML = MINECRAFT.facts.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('');
$('#mc-track').innerHTML = MINECRAFT.quests.map((q, i) => `<li class="qcard glass">
  <img src="${img(q.img)}" alt="Квест «${esc(q.name)}»" width="1600" height="900" loading="lazy">
  <span class="qcard__no">Квест ${i + 1} из ${MINECRAFT.quests.length}</span>
  <h4>${esc(q.name)}</h4><p>${esc(q.logline)}</p>
  <ul><li class="chip">${esc(q.genre)}</li><li class="chip">${esc(q.players)} игроков</li><li class="chip">${esc(q.age)}</li><li class="chip">${esc(q.duration)}</li></ul>
</li>`).join('');
$('#mc-modes').innerHTML = MINECRAFT.modes.map((m) => `<article class="mode glass">
  <img src="${img(m.img)}" alt="Режим ${esc(m.name)}" width="1200" height="675" loading="lazy">
  <h4>${esc(m.name)}<small>${esc(m.subtitle)} · ${esc(m.genre)}</small></h4>
  <p>${esc(m.logline)}</p>
  <dl class="kv"><div><dt>Состав</dt><dd>${esc(m.teams)}</dd></div><div><dt>Раунд</dt><dd>${esc(m.round)}</dd></div></dl>
</article>`).join('');

// VR-игры: строка подбора
{
  $('#vr-lead').textContent = VR_GAMES.lead;
  const draft = $('#vr-draft');
  if (VR_GAMES.draft) draft.innerHTML = `<b>Черновик</b>${esc(VR_GAMES.draftNote)}`; else draft.remove();
  const genres = [...new Set(VR_GAMES.list.map((g) => g.genre))];
  const chips = $('#vr-chips'), q = $('#vr-q'), list = $('#vr-list'), count = $('#vr-count');
  let genre = '';
  chips.innerHTML = ['', ...genres].map((g) => `<button type="button" data-g="${esc(g)}" aria-pressed="${g === ''}">${g ? esc(g) : 'Все жанры'}</button>`).join('');
  const render = () => {
    const s = q.value.trim().toLowerCase();
    const found = VR_GAMES.list.filter((g) => (!genre || g.genre === genre) && (!s || g.name.toLowerCase().includes(s)));
    list.innerHTML = found.length ? found.map((g) => `<li><b>${esc(g.name)}</b><span>${esc(g.genre)}</span></li>`).join('') : '<li class="vr__empty">Такой игры в списке нет. Сотрите название или выберите «Все жанры»</li>';
    count.textContent = `${found.length} ${plural(found.length, 'игра', 'игры', 'игр')} из ${VR_GAMES.list.length}`;
  };
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    genre = b.dataset.g;
    $$('button', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });
  q.addEventListener('input', render);
  render();
}

// товары
$('#pr-lead').textContent = PRODUCTS.lead;
$('#pr-groups').innerHTML = PRODUCTS.groups.map((g) => `<div class="pgroup">
  <h3 class="title-chip glass h4">${esc(g.name)}</h3>
  <div class="pgrid${g.items.length === 1 ? ' pgrid--one' : g.items.length === 2 ? ' pgrid--wide' : ''}">${g.items.map((p) => `<article class="pcard glass${p.img ? '' : ' pcard--plain'}">
    ${p.img ? `<img src="${img(p.img)}" alt="${esc(p.name)}" width="1600" height="900" loading="lazy">` : ''}
    <h4>${esc(p.name)}</h4><p>${esc(p.text)}</p>
    <footer><span>${p.price ? rub(p.price) : 'Цена по запросу'}</span><a class="link" href="${BRAND.telegram}" target="_blank" rel="noopener" aria-label="Узнать цену: ${esc(p.name)}">Узнать цену${IC.out}</a></footer>
  </article>`).join('')}</div>
</div>`).join('');

// переключатели-вкладки в формах
function seg(el) {
  const thumb = document.createElement('i');
  thumb.className = 'seg__thumb'; thumb.setAttribute('aria-hidden', 'true');
  el.append(thumb);
  const place = () => {
    const l = $('input:checked', el)?.closest('label');
    if (!l) return;
    thumb.style.width = l.offsetWidth + 'px';
    thumb.style.transform = `translate3d(${l.offsetLeft}px, 0, 0)`;
  };
  el.addEventListener('change', place);
  return place;
}

// калькулятор
let placeSegs = () => {};
{
  $('#program-seg').innerHTML = PROGRAMS.map(([id, t], i) => `<label><input type="radio" name="program" value="${id}"${i === 0 ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('');
  const form = $('#calc-form'), range = $('#guests-range'), num = $('#guests'), hours = $('#hours'), hoursOut = $('#hours-out');
  const stepBtns = $$('[data-hours]', form);
  const places = $$('[data-seg]', form).map(seg);
  placeSegs = () => places.forEach((f) => f());
  const val = (name) => form.elements[name].value;
  $('#out-call').textContent = 'или позвонить: ' + BRAND.phone;
  $('#out-call').href = BRAND.phoneHref;
  const render = () => {
    const type = val('type');
    const max = type === 'corporate' ? LIMITS.guests.max : 60;
    range.max = max;
    const guests = clamp(Math.round(Number(num.value) || LIMITS.guests.min), LIMITS.guests.min, LIMITS.guests.max);
    range.value = Math.min(guests, max);
    range.style.setProperty('--fill', ((range.value - range.min) / (max - range.min)) * 100 + '%');
    const h = clamp(Number(hours.value) || LIMITS.hours.min, LIMITS.hours.min, LIMITS.hours.max);
    hours.value = h;
    hoursOut.textContent = `${h} ${plural(h, 'час', 'часа', 'часов')}`;
    stepBtns.forEach((b) => { b.disabled = Number(b.dataset.hours) < 0 ? h <= LIMITS.hours.min : h >= LIMITS.hours.max; });
    const r = estimate({ type, guests, hours: h, program: val('program') });
    $('#out-name').textContent = r.tariff.name;
    $('#out-price').textContent = r.fromText;
    $('#out-sum').textContent = r.summary;
    $('#out-list').innerHTML = r.includes.map((t) => `<li>${esc(t)}</li>`).join('');
    $('#out-notes').innerHTML = r.notes.map((t) => `<li>${esc(t)}</li>`).join('');
    $('#out-send').href = r.messageUrl;
    const list = TARIFFS[type];
    $('#guests-hint').textContent = list.map((t) => `${t.name}: ${t.guestsMax ? 'до ' + t.guestsMax + ' гостей' : 'больше гостей'}`).join(' · ');
    $('#tariffs-title').textContent = type === 'corporate' ? 'Тарифы для корпоратива' : 'Тарифы для дня рождения';
    $('#tariffs').innerHTML = list.map((t) => `<li class="${t === r.tariff ? 'is-on' : ''}"><div><b>${esc(t.name)}</b><small>${esc(t.tagline)}</small></div><p>${t.features.slice(0, 2).map(esc).join(' · ')}</p><strong>от ${rub(t.from)}</strong></li>`).join('');
  };
  range.addEventListener('input', () => { num.value = range.value; render(); });
  num.addEventListener('input', render);
  num.addEventListener('change', () => { num.value = clamp(Math.round(Number(num.value) || LIMITS.guests.min), LIMITS.guests.min, LIMITS.guests.max); render(); });
  form.addEventListener('change', (e) => { if (e.target.type === 'radio') { if (e.target.name === 'type' && e.target.value === 'birthday' && Number(num.value) > 60) num.value = 60; render(); } });
  stepBtns.forEach((b) => b.addEventListener('click', () => { hours.value = Number(hours.value) + Number(b.dataset.hours); render(); }));
  form.addEventListener('submit', (e) => e.preventDefault());
  render();
}

// статьи, вопросы, партнёрам, подвал
$('#art-list').innerHTML = ARTICLES.map((a) => `<li><a href="${a.url}" target="_blank" rel="noopener"><time datetime="${a.date}">${dateRu(a.date)}</time><b>${esc(a.title)}</b><p>${esc(a.text)}</p><i aria-hidden="true">${IC.out}</i></a></li>`).join('');
$('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
$('#partner').innerHTML = `<h3 class="h4">${esc(PARTNERS.title)}</h3><p>${esc(PARTNERS.text)}</p><a class="link" href="${PARTNERS.url}" target="_blank" rel="noopener">Условия для агентств${IC.out}</a>`;
$('#foot-slogan').textContent = BRAND.slogan;
$('#foot-phone').textContent = BRAND.phone;
$('#foot-phone').href = BRAND.phoneHref;
$('#foot-tg').href = BRAND.telegram;
$('#foot-max').href = BRAND.max;
$('#foot-legal').innerHTML = BRAND.legal.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('') + `<span>${esc(BRAND.copyright)}</span>`;

/* ═════════ Фон за стеклом: сцены растворяются по разделам ═════════ */

const bgWrap = $('#bg-pics'), bgFields = $('.bg__fields');
const pics = new Map();
let bgName = '', stops = [], stopI = -1;
function bgPic(name) {
  if (!pics.has(name)) {
    const d = document.createElement('div');
    d.className = 'bg__pic';
    d.style.backgroundImage = `url("${img(name)}")`;
    bgWrap.append(d);
    pics.set(name, d);
    void d.offsetWidth; // чтобы первое появление тоже шло плавно
  }
  return pics.get(name);
}
function setBg(name) {
  if (name === bgName) return;
  bgName = name;
  bgPic(name);
  for (const [n, d] of pics) d.classList.toggle('is-on', n === name);
}
const stopName = (s) => (s.world ? worlds[Math.max(0, worldI)].img : s.name);
function syncBg() {
  const s = stops[stopI];
  if (!s) return;
  setBg(stopName(s));
  if (s.veil) root.dataset.veil = s.veil; else delete root.dataset.veil; // светлым сценам — плотнее вуаль, чтобы текст на стекле читался
}

// заранее подгружаем картинки сцен, чтобы смена мира и игры шла без пустого кадра
const warmed = {};
function warm(y, vh) {
  if (!warmed.worlds && M.worlds && y + vh * 2.5 > M.worlds.top) { warmed.worlds = true; worlds.forEach((w) => bgPic(w.img)); }
  if (!warmed.kan && M.kan && y + vh * 2.5 > M.kan.top) { warmed.kan = true; games.forEach((g) => { new Image().src = img(g.img); }); }
}

/* ═════════ Раскладка и режимы ═════════ */

const mq = matchMedia('(min-width: 900px) and (min-height: 620px)');
const nav = $('#nav');
const sTop = $('#top'), sWorlds = $('#worlds'), sKan = $('#kanikuly'), sMc = $('#quests');
const topA = $('.top__a'), topB = $('.top__b'), topSpot = $('.top__spot');
const mcTrack = $('#mc-track'), mcView = $('#mc-view');
const M = {};
let mode = 'flow';

function layout() {
  mode = !reduced && mq.matches ? 'pin' : 'flow';
  root.dataset.mode = mode;
  mcTrack.style.transform = '';
  if (mode === 'pin') {
    M.mcTravel = Math.max(0, mcTrack.scrollWidth - innerWidth);
    sMc.style.height = innerHeight + M.mcTravel + 'px';
    mcView.removeAttribute('tabindex');
  } else {
    sMc.style.height = '';
    mcView.tabIndex = 0;
  }
  for (const k of ['top', 'worlds', 'kan', 'mc']) {
    const el = { top: sTop, worlds: sWorlds, kan: sKan, mc: sMc }[k];
    M[k] = { top: absTop(el), h: el.offsetHeight };
  }
  // путь героя на первом экране: из-под правой панели в просвет между панелями
  const pad = topA.offsetLeft;
  const bLeft = innerWidth - pad - topB.offsetWidth;
  M.x0 = bLeft + topB.offsetWidth * 0.5;
  M.x1 = (pad + topA.offsetWidth + bLeft) / 2;
  M.artW = kanArt.clientWidth; M.artH = kanArt.clientHeight; M.lensD = lens.offsetWidth;
  stops = $$('[data-bg]').map((el) => ({ el, top: absTop(el), name: el.dataset.bg, veil: el.dataset.veil, world: el.id === 'astro-games' || el.id === 'worlds', id: el.closest('section[id], footer')?.id }));
  worldTabs.place(); kanTabs.place(); placeSegs();
  refresh();
}

function pickWorld(i) {
  if (mode === 'pin') scrollTo({ top: M.worlds.top + ((i + 0.5) / worlds.length) * (M.worlds.h - innerHeight), behavior: 'smooth' });
  else setWorld(i);
}
function pickGame(i) {
  if (mode === 'pin') scrollTo({ top: M.kan.top + ((i + 0.5) / games.length) * (M.kan.h - innerHeight), behavior: 'smooth' });
  else setGame(i);
}

function lensAt(t) {
  const W = M.artW, H = M.artH, r = M.lensD / 2, z = 2.1;
  if (!W) return;
  const cx = lerp(0.16, 0.84, t) * W;
  const cy = (0.5 + 0.2 * Math.sin(t * Math.PI * 2 + gameI * 1.3)) * H;
  lens.style.transform = `translate3d(${(cx - r).toFixed(1)}px, ${(cy - r).toFixed(1)}px, 0)`;
  lens.style.backgroundSize = `${W * z}px ${H * z}px`;
  lens.style.backgroundPosition = `${(r - cx * z).toFixed(1)}px ${(r - cy * z).toFixed(1)}px`;
}

/* ═════════ Живые герои под стеклом ═════════ */

const canvas = $('#stage');
const spots = $$('.spot').map((el) => ({ el, id: el.dataset.hero, scene: el.dataset.scene, yaw: 0, walk: 0 }));
const spotOf = (scene) => spots.filter((s) => s.scene === scene);
const WORLD_H = 2; // высота кадра в единицах сцены; герой ростом 1
let stage = null;
const handles = {}, loading = {};

async function initStage() {
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    const d = WORLD_H / (2 * Math.tan((13 * Math.PI) / 180));
    stage = new HeroStage(canvas, { fov: 26, distance: d, camY: WORLD_H / 2, lookY: WORLD_H / 2, rim: currentPalette().accent, shadow: '#000000', shadowOpacity: 0.36 });
    canvas.addEventListener('hero:drawn', () => refresh());
    onPalette((p) => stage.setRim(p.accent, 1.7));
    refresh();
  } catch (e) {
    root.classList.add('no3d');
  }
}
function ensure(id) {
  if (!stage || handles[id] || loading[id]) return;
  loading[id] = stage.add(id, { visible: false }).then((h) => { handles[id] = h; refresh(); }).catch(() => { root.classList.add('no3d'); });
}
function frameHeroes(vh) {
  if (!stage) return;
  const vw = innerWidth, k = WORLD_H / vh, used = {};
  for (const s of spots) {
    const r = s.el.getBoundingClientRect();
    if (r.height < 40 || r.bottom < -vh || r.top > vh * 2) continue;
    ensure(s.id);
    if (r.bottom < -40 || r.top > vh + 40 || r.right < -r.width || r.left > vw + r.width) continue;
    const h = handles[s.id];
    if (!h || used[s.id]) continue;
    used[s.id] = true;
    h.scale = r.height * k;
    h.x = (r.left + r.width / 2 - vw / 2) * k;
    h.y = (vh - r.bottom) * k;
    h.yaw = s.yaw; h.walk = s.walk; h.visible = true;
    s.el.classList.toggle('is-3d', !!h.drawn); // пока герой не нарисован, на месте стоит вырезанная картинка
  }
  for (const id in handles) if (!used[id]) handles[id].visible = false;
  stage.touch();
}

/* ═════════ Кадр ═════════ */

const [spTop] = spotOf('top'), [spKan] = spotOf('kan'), [spMc] = spotOf('mc'), spFoot = spotOf('foot');
const FOOT_YAW = [0.34, 0.14, -0.14, -0.34];
let navCur = '';

function frame(y, vh) {
  const pin = mode === 'pin';

  // фон: нужная сцена, медленный ход, цветовые поля
  let si = 0;
  for (let i = 0; i < stops.length; i++) if (y + vh * 0.55 >= stops[i].top) si = i;
  if (si !== stopI) { stopI = si; syncBg(); }
  const nx = stops[si + 1];
  if (nx && y + vh * 2 > nx.top) bgPic(stopName(nx));
  warm(y, vh);
  const total = Math.max(1, document.documentElement.scrollHeight - vh), u = y / total;
  if (!reduced) {
    bgWrap.style.transform = `translate3d(0, ${(4 - u * 8).toFixed(3)}%, 0)`;
    bgFields.style.setProperty('--f', (u * 2 - 1).toFixed(3));
  }
  const cur = stops[si] && stops[si].id;
  const navId = { worlds: 'astro-games', 'kanikuly-head': 'astro-games', kanikuly: 'astro-games', 'trailer-block': 'astro-games', quests: 'minecraft', modes: 'minecraft', top: '' }[cur] ?? cur ?? '';
  if (navId !== navCur) {
    navCur = navId;
    for (const a of $$('#nav-links a')) { if (a.getAttribute('href') === '#' + navId) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
  }

  // 1. первый экран
  if (pin) {
    const p = clamp((y - M.top.top) / (M.top.h - vh));
    sTop.style.setProperty('--p', p.toFixed(4));
    sTop.style.setProperty('--b', easeOut(clamp((p - 0.04) / 0.5)).toFixed(4));
    const w = easeInOut(clamp((p - 0.08) / 0.62));
    const x = lerp(M.x0, M.x1, w);
    sTop.style.setProperty('--x', x.toFixed(1));
    const tin = easeInOut(clamp(w / 0.14)), tout = easeInOut(clamp((w - 0.8) / 0.2));
    spTop.yaw = lerp(lerp(-0.3, -1.25, tin), 0.12, tout) + clamp((p - 0.72) / 0.28) * 0.35;
    spTop.walk = (M.x0 - x) / (topSpot.offsetHeight * 0.8);
  } else {
    spTop.yaw = lerp(-0.7, 0.45, viewProgress(topSpot, y, vh));
    spTop.walk = 0;
  }

  // 2. миры
  if (pin) setWorld(Math.min(worlds.length - 1, Math.floor(clamp((y - M.worlds.top) / (M.worlds.h - vh)) * worlds.length)));

  // 3. игры «Каникул»: линза
  if (pin) {
    const pos = clamp((y - M.kan.top) / (M.kan.h - vh)) * games.length;
    const i = Math.min(games.length - 1, Math.floor(pos)), t = clamp(pos - i);
    setGame(i);
    lensAt(t);
    spKan.yaw = -0.3 + Math.PI * 2 * easeInOut(clamp(t / 0.4));
    spKan.walk = clamp(t / 0.4) * 2;
  } else {
    lensAt(reduced ? 0.5 : viewProgress(kanArt, y, vh));
  }

  // 4. квесты: карточки едут, герой идёт вдоль них за стеклом
  if (pin) {
    const p = clamp((y - M.mc.top) / (M.mc.h - vh));
    mcTrack.style.transform = `translate3d(${(-p * M.mcTravel).toFixed(1)}px, 0, 0)`;
    spMc.yaw = lerp(0.5, 1.05, easeInOut(clamp(p / 0.06))) - easeInOut(clamp((p - 0.94) / 0.06)) * 0.9;
    spMc.walk = (p * M.mcTravel) / (spMc.el.offsetHeight * 0.8);
  } else {
    spMc.yaw = lerp(0.6, -0.6, viewProgress(spMc.el, y, vh));
    spMc.walk = 0;
  }

  // подвал: герои поворачиваются к гостю
  const fp = reduced ? 1 : easeOut(clamp(viewProgress(spFoot[0].el, y, vh) * 2.4));
  spFoot.forEach((s, i) => { s.yaw = FOOT_YAW[i] + (1 - fp) * Math.PI * (i < 2 ? 1 : -1); s.walk = (1 - fp) * 1.5; });

  frameHeroes(vh);
}

/* ═════════ Запуск ═════════ */

// пока в шапке есть кнопка меню, кнопка палитры стоит рядом с ней, чтобы не лежать поверх текста
initPalette({ fallback: 'violet', dock: [{ el: $('#nav'), before: $('.nav__menu'), media: '(max-width: 1119px)' }] });
setWorld(0);
setGame(0);
layout();
onScroll(frame);
mq.addEventListener('change', layout);
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
addEventListener('load', layout);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(layout, 120); }).observe($('#main'));
setTimeout(initStage, 60);
