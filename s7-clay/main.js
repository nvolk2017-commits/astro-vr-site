// s7-clay · «Пластилин»: герой перепрыгивает с плитки на плитку, плитки проминаются и надуваются.
import { BRAND, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, rub, dateRu } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, refresh, absTop, clamp, lerp, easeInOut, reduced } from '../shared/scroll.js';
import { initPalette, onPalette } from '../shared/palette.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const root = document.documentElement;
const DEG = Math.PI / 180;
root.classList.add(reduced ? 'static' : 'anim');

/* ── Содержимое из shared/data.js ───────────────────────────── */
const games = KANIKULY.games;
const quests = MINECRAFT.quests;

function fill() {
  $('#aboutText').textContent = BRAND.about;
  $('#spaceText').textContent = FAQ[0][1];
  $('#factBeads').innerHTML = FACTS.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('');
  $('#included').innerHTML = INCLUDED.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#clients').innerHTML = 'Нам доверяют: ' + CLIENTS.map((c) => `<b>${esc(c)}</b>`).join(', ');

  // сетка 3×3: шесть плиток-значков и три плитки, на которых стоит герой
  const fact = (i, c) => `<div class="tile" data-col="${i % 3}" style="--c:var(--clay-${c})"><b>${esc(FACTS[FACT_AT[i]][0])}</b><span>${esc(FACTS[FACT_AT[i]][1])}</span></div>`;
  const art = (i, g, c) => `<div class="tile tile--art" data-col="${i % 3}" style="--c:var(--clay-${c})"><img src="${img(g.thumb)}" alt="Игра «${esc(g.name)}»" width="800" height="451"></div>`;
  const stand = (i, c) => `<div class="tile tile--stand" data-stand="${i}" style="--c:var(--clay-${c})"><i></i></div>`;
  $('#padsGrid').innerHTML = [fact(0, 'a'), art(1, games[5], 'n'), fact(2, 'b'), art(3, games[1], 'n2'), fact(4, 'a'), fact(5, 'n'), stand(0, 'b'), stand(1, 'n2'), stand(2, 'a')].join('');

  $('#agLead').textContent = ASTRO_GAMES.lead;
  $('#agFacts').innerHTML = ASTRO_GAMES.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#worlds').innerHTML = ASTRO_GAMES.worlds.map((w) => `<article class="world"><div class="framed"><span class="world__no">${esc(w.no)}</span><img src="${img(w.img)}" alt="Мир «${esc(w.name)}»" width="1600" height="900" loading="lazy"></div><h3>${esc(w.name)}</h3><p class="world__genre">${esc(w.genre)}</p><p class="world__text">${esc(w.logline)}</p><ul>${w.facts.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('')}</ul></article>`).join('');
  $('#formats').innerHTML = ASTRO_GAMES.formats.map(([n, t]) => `<div><dt>${esc(n)}</dt><dd>${esc(t)}</dd></div>`).join('');

  $('#kanLead').textContent = KANIKULY.lead;
  $('#crewRow').innerHTML = HEROES.map((h) => `<div class="pad" data-hero="${h.id}"><i></i><img src="${img(h.art.front)}" alt="" width="472" height="1300" loading="lazy"><span>${esc(h.name)}</span></div>`).join('');
  $('#gdots').innerHTML = games.map((g, i) => `<li><button type="button" data-i="${i}" aria-label="Игра ${i + 1}: ${esc(g.name)}">${i + 1}</button></li>`).join('');
  $('#kanFacts').innerHTML = KANIKULY.facts.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('');
  const tv = $('#trailerVideo');
  tv.poster = img(KANIKULY.trailer.poster);
  tv.src = video(KANIKULY.trailer.video);
  tv.setAttribute('aria-label', 'Трейлер «Галактических каникул», ' + KANIKULY.trailer.seconds + ' секунд');

  $('#mcHero').src = img(MINECRAFT.hero);
  $('#mcLead').textContent = MINECRAFT.lead;
  $('#mcFacts').innerHTML = MINECRAFT.facts.map(([k, v]) => `<div><dt>${esc(v)}</dt><dd>${esc(k)}</dd></div>`).join('');
  $('#questTabs').innerHTML = quests.map((q, i) => `<button type="button" role="tab" id="qt${i}" aria-controls="questCard" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}"><b>${esc(q.name)}</b><span>${esc(q.genre)}</span></button>`).join('');
  $('#mcModes').innerHTML = MINECRAFT.modes.map((m) => `<article class="mode"><div class="framed"><img src="${img(m.img)}" alt="Режим ${esc(m.name)}" width="1200" height="675" loading="lazy"></div><h4>${esc(m.name)}</h4><p class="mode__sub">${esc(m.subtitle)} · ${esc(m.genre)}</p><p class="mode__text">${esc(m.logline)}</p><p class="mode__meta">${esc(m.teams)}. Раунд: ${esc(m.round)}</p></article>`).join('');

  $('#vrLead').textContent = VR_GAMES.lead;
  const draft = $('#vrDraft');
  if (VR_GAMES.draft) draft.innerHTML = `<b>Черновик</b><span>${esc(VR_GAMES.draftNote)}</span>`; else draft.remove();
  $('#vrList').innerHTML = VR_GAMES.list.map((g, i) => `<li><i aria-hidden="true">${String(i + 1).padStart(2, '0')}</i><b>${esc(g.name)}<span>${esc(g.genre)}</span></b></li>`).join('');

  $('#prLead').textContent = PRODUCTS.lead;
  const priceNote = PRODUCTS.priceNote || 'Цена по запросу';
  $('#shelves').innerHTML = PRODUCTS.groups.map((g) => `<div class="shelf"><h3>${esc(g.name)}</h3><div class="shelf__row">${g.items.map((it) => `<article class="item${it.img ? ' has-img' : ''}">${it.img ? `<div class="framed"><img src="${img(it.img)}" alt="${esc(it.name)}" width="1600" height="900" loading="lazy"></div>` : ''}<h4>${esc(it.name)}</h4><p class="item__text">${esc(it.text)}</p><p class="item__price">${it.price == null ? esc(priceNote) : esc(it.price)}</p></article>`).join('')}</div></div>`).join('');

  $('#progSeg').innerHTML = PROGRAMS.map(([id, name], i) => `<label class="pick"><input type="radio" name="program" value="${id}"${i === 0 ? ' checked' : ''}><span>${esc(name)}</span></label>`).join('');
  const all = [...TARIFFS.birthday.map((t) => ['birthday', 'День рождения', t]), ...TARIFFS.corporate.map((t) => ['corporate', 'Корпоратив', t])];
  $('#tariffs').innerHTML = all.map(([type, label, t]) => `<li data-key="${type}:${t.id}"><div><b>${esc(t.name)}</b><span>${esc(label)}. ${esc(t.tagline)}</span></div><strong>от ${esc(rub(t.from))}</strong></li>`).join('');

  $('#arts').innerHTML = ARTICLES.map((a) => `<li class="art"><time datetime="${a.date}">${dateRu(a.date)}</time><h3><a href="${a.url}" target="_blank" rel="noopener">${esc(a.title)}</a></h3><p>${esc(a.text)}</p><i aria-hidden="true"></i></li>`).join('');
  $('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  $('#partner').innerHTML = `<b>${esc(PARTNERS.title)}</b><p>${esc(PARTNERS.text)}</p><a class="textlink" href="${PARTNERS.url}" target="_blank" rel="noopener">Условия для агентств</a>`;

  $('#footSlogan').textContent = BRAND.slogan;
  $('#footTg').href = BRAND.telegram;
  $('#footMax').href = BRAND.max;
  $('#footMascots').innerHTML = HEROES.map((h) => `<img src="${img(h.art.front)}" alt="" width="472" height="1300" loading="lazy">`).join('');
  $('#legal').innerHTML = BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
  $('#copy').textContent = BRAND.copyright;
}
// какой факт на какой плитке сетки (индекс плитки → индекс в FACTS)
const FACT_AT = { 0: 0, 2: 1, 4: 2, 5: 3 };
fill();

/* ── Навигация ───────────────────────────── */
function nav() {
  const menu = $('#menu'), btn = $('.menu-btn');
  const links = $$('a', menu);
  const close = () => { menu.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });
  links.forEach((a) => a.addEventListener('click', close));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  const targets = links.map((a) => $(a.getAttribute('href')));
  let cur = -1;
  return (y, vh) => {
    let k = -1;
    targets.forEach((t, i) => { if (t && tops.get(t) - vh * 0.4 <= y) k = i; });
    if (k === cur) return;
    cur = k;
    links.forEach((a, i) => { if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
}

/* ── Квесты Майнкрафт: подушки-вкладки ───────────────────────────── */
function questTabs() {
  const tabs = $$('#questTabs button'), card = $('#questCard');
  const show = (i, focus) => {
    const q = quests[i];
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    card.setAttribute('aria-labelledby', 'qt' + i);
    card.innerHTML = `<div class="framed"><img src="${img(q.img)}" alt="Квест «${esc(q.name)}»" width="1600" height="900" loading="lazy"></div><h4>${esc(q.name)}</h4><p class="quest__genre">${esc(q.genre)}</p><p>${esc(q.logline)}</p><ul><li>Игроков: ${esc(q.players)}</li><li>Возраст: ${esc(q.age)}</li><li>${esc(q.duration)}</li></ul>`;
    card.classList.remove('is-swap'); void card.offsetWidth; card.classList.add('is-swap');
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      show((i + d + tabs.length) % tabs.length, true);
    });
  });
  show(0);
}

/* ── Калькулятор ───────────────────────────── */
function calc() {
  const form = $('#calcForm'), guests = $('#guests');
  const st = { type: 'birthday', guests: 12, hours: 2, program: PROGRAMS[0][0] };
  Object.assign(guests, { min: LIMITS.guests.min, max: LIMITS.guests.max, step: LIMITS.guests.step, value: st.guests });
  const update = () => {
    const r = estimate(st);
    $('#guestsOut').textContent = st.guests;
    guests.style.setProperty('--fill', ((st.guests - LIMITS.guests.min) / (LIMITS.guests.max - LIMITS.guests.min) * 100).toFixed(1) + '%');
    guests.setAttribute('aria-valuetext', st.guests + ' ' + plural(st.guests, 'гость', 'гостя', 'гостей'));
    $('#guestsHint').textContent = r.tariff.tagline;
    $('#hoursOut').textContent = st.hours + ' ' + plural(st.hours, 'час', 'часа', 'часов');
    $('#hoursLess').disabled = st.hours <= LIMITS.hours.min;
    $('#hoursMore').disabled = st.hours >= LIMITS.hours.max;
    $('#rName').textContent = r.tariff.name;
    $('#rPrice').textContent = r.fromText;
    $('#rSummary').textContent = r.summary;
    $('#rIncludes').innerHTML = r.includes.map((t) => `<li>${esc(t)}</li>`).join('');
    $('#rNotes').innerHTML = r.notes.map((t) => `<li>${esc(t)}</li>`).join('');
    $('#rSend').href = r.messageUrl;
    const key = st.type + ':' + r.tariff.id;
    for (const li of $$('#tariffs li')) li.classList.toggle('is-on', li.dataset.key === key);
  };
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', () => {
    st.type = form.elements.type.value;
    st.program = form.elements.program.value;
    st.guests = +guests.value;
    update();
  });
  $('#hoursLess').addEventListener('click', () => { st.hours = Math.max(LIMITS.hours.min, st.hours - 1); update(); });
  $('#hoursMore').addEventListener('click', () => { st.hours = Math.min(LIMITS.hours.max, st.hours + 1); update(); });
  update();
}

/* ── Появление: плитки надуваются по очереди ───────────────────────────── */
function puffs() {
  if (reduced) return;
  const groups = ['.chips > div', '.worlds > *', '.formats > div', '.tilefacts > div', '.modes > *', '.icons > li', '.shelf__row > *', '.tariffs > li', '.arts > li', '.faq > details'];
  const singles = ['.screen', '.frame', '.quest', '.calc__form', '.price', '.partner'];
  const els = [];
  for (const s of groups) {
    const byParent = new Map();
    for (const el of $$(s)) {
      const n = byParent.get(el.parentNode) || 0;
      byParent.set(el.parentNode, n + 1);
      el.style.setProperty('--i', n % 6);
      els.push(el);
    }
  }
  for (const s of singles) els.push(...$$(s));
  const io = new IntersectionObserver((list) => {
    for (const e of list) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      e.target.classList.add('is-in');
      // после появления возвращаем элементу его обычные состояния (наведение, нажатие)
      setTimeout(() => { e.target.removeAttribute('data-puff'); e.target.classList.remove('is-in'); }, 1400);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  for (const el of els) { el.setAttribute('data-puff', ''); io.observe(el); }
}

/* ── Замеры страницы ───────────────────────────── */
const tops = new Map();
const intro = $('#top'), crew = $('#kanikuly');
const steps = $$('.step'), beads = $$('#introBeads li');
const stands = $$('.tile--stand'), iconTiles = $$('#padsGrid .tile:not(.tile--stand)');
const pads = $$('#crewRow .pad');
const hills = $$('.hills');
let vhNow = innerHeight;

function measure() {
  vhNow = innerHeight;
  for (const el of [intro, crew, ...hills, ...$$('#menu a').map((a) => $(a.getAttribute('href')))]) if (el) tops.set(el, absTop(el));
  measureStage1();
  measureStage2();
  refresh();
}

/* ── Сцена 1: герой шагает по плиткам ───────────────────────────── */
const FOV = 18, DIST = 8, HALF = DIST * Math.tan((FOV / 2) * DEG);
const c1 = $('#stage1'), c2 = $('#stage2');
let stage1 = null, hero1 = null, g1 = null;
let stage2 = null, crewHeroes = [], g2 = null;

function measureStage1() {
  const W = c1.clientWidth, H = c1.clientHeight;
  if (!W || !H) { g1 = null; return; }
  const unit = H / (2 * HALF);
  const t = stands[0].offsetWidth;
  const at = (el) => ({ px: el.offsetLeft + t / 2, x: (el.offsetLeft + t / 2 - c1.offsetLeft - W / 2) / unit, y: (H - (el.offsetTop + t * 0.63 - c1.offsetTop)) / unit });
  g1 = { unit, W, tile: t, pitch: stands.length > 1 ? stands[1].offsetLeft - stands[0].offsetLeft : t, stands: stands.map(at), scale: (t * 2.3) / unit, arc: (t * 0.42) / unit, cols: iconTiles.map((el) => el.offsetLeft + t / 2) };
}

// Маршрут: центр → правая → левая плитка. Числа — доли прокрутки закреплённой сцены.
const ROUTE = [1, 2, 0], REST_YAW = [-0.3, -0.35, 0.3];
const HOP = [[0.2, 0.38], [0.52, 0.7]], SPIN = [0.8, 0.98];
let lastStep = -1, lastOn = -2;

function frame1(p) {
  const step = p < 0.29 ? 0 : p < 0.61 ? 1 : 2;
  if (step !== lastStep) {
    lastStep = step;
    steps.forEach((s, i) => s.classList.toggle('is-on', reduced || i === step));
    beads.forEach((b, i) => b.classList.toggle('is-on', i === step));
  }
  intro.style.setProperty('--lp', p.toFixed(3));
  if (!g1) return;

  let seg = 0, u = 0;                       // seg — на какой по счёту плитке маршрута стоит герой; u — доля прыжка к следующей
  if (p >= HOP[1][1]) seg = 2;
  else if (p >= HOP[1][0]) { seg = 1; u = (p - HOP[1][0]) / (HOP[1][1] - HOP[1][0]); }
  else if (p >= HOP[0][1]) seg = 1;
  else if (p >= HOP[0][0]) { seg = 0; u = (p - HOP[0][0]) / (HOP[0][1] - HOP[0][0]); }

  const a = g1.stands[ROUTE[seg]], b = g1.stands[ROUTE[Math.min(2, seg + 1)]];
  const e = easeInOut(u), far = Math.abs(ROUTE[Math.min(2, seg + 1)] - ROUTE[seg]);
  const x = lerp(a.x, b.x, e);
  const y = lerp(a.y, b.y, e) + Math.sin(Math.PI * u) * g1.arc * (far > 1 ? 1.5 : 1);
  let yaw = lerp(REST_YAW[seg], REST_YAW[Math.min(2, seg + 1)], e) + Math.sin(Math.PI * u) * (b.x > a.x ? 1 : -1) * 0.95;
  if (seg === 2) yaw += Math.PI * 2 * easeInOut(clamp((p - SPIN[0]) / (SPIN[1] - SPIN[0])));
  const on = u > 0.06 && u < 0.94 ? -1 : ROUTE[u >= 0.94 ? Math.min(2, seg + 1) : seg];

  if (on !== lastOn) { lastOn = on; stands.forEach((s, i) => s.classList.toggle('is-pressed', i === on)); }
  // плитки над героем сплющиваются и уходят, как пластилин под пальцем
  const hx = x * g1.unit + g1.W / 2 + c1.offsetLeft;
  iconTiles.forEach((el, i) => {
    const d = Math.abs(hx - g1.cols[i]) / g1.pitch;
    const sq = easeInOut(clamp(1 - (d - 0.22) / 0.5));
    if (Math.abs((el._sq || 0) - sq) > 0.004) { el._sq = sq; el.style.setProperty('--sq', sq.toFixed(3)); }
  });
  if (hero1) {
    Object.assign(hero1, { x, y, yaw, walk: u, scale: g1.scale, tilt: 0.08 });
    stage1.touch();
  }
}

/* ── Сцена 2: четыре героя на четырёх плитках, восемь игр ───────────────────────────── */
const CREW_YAW = [0.35, 0.14, -0.14, -0.35];
let lastGame = -1, shownGame = -1;

function measureStage2() {
  const W = c2.clientWidth, H = c2.clientHeight;
  if (!W || !H) { g2 = null; return; }
  const unit = H / (2 * HALF);
  const t = pads[0].offsetWidth;
  g2 = { unit, scale: (t * 2.18) / unit, arc: (t * 0.34) / unit, at: pads.map((el) => ({ x: (el.offsetLeft + t / 2 - c2.offsetLeft - W / 2) / unit, y: (H - (el.offsetTop + t * 0.47 - c2.offsetTop)) / unit })) };
}

function showGame(i) {
  if (i === shownGame) return;
  shownGame = i;
  const g = games[i], card = $('#gcard');
  card.innerHTML = `<div class="framed"><img src="${img(g.img)}" alt="Игра «${esc(g.name)}»" width="1600" height="901"></div><div class="gcard__head"><span class="gcard__no">${esc(g.no)}</span><div><h3>${esc(g.name)}</h3><p class="gcard__place">${esc(g.place)} · играет ${esc(HEROES[i % 4].name)}</p></div></div><p class="gcard__rule">${esc(g.rule)}</p><dl><div><dt>Навык</dt><dd>${esc(g.skill)}</dd></div><div><dt>Сюрприз</dt><dd>${esc(g.twist)}</dd></div></dl>`;
  card.classList.remove('is-swap'); void card.offsetWidth; card.classList.add('is-swap');
  $$('#gdots button').forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}

function frame2(q) {
  const step = Math.min(7, Math.floor(q * 8)), f = clamp(q * 8 - step);
  if (!reduced && step !== lastGame) { lastGame = step; showGame(step); }
  const active = reduced ? -1 : step % 4;
  const t = clamp(f / 0.55), air = t > 0.04 && t < 0.96;
  pads.forEach((el, k) => {
    const state = k !== active ? '' : air ? 'air' : f >= 0.52 && f < 0.8 ? 'hit' : '';
    if (el._st !== state) { el._st = state; el.classList.toggle('is-air', state === 'air'); el.classList.toggle('is-hit', state === 'hit'); }
  });
  if (!g2 || !crewHeroes.length) return;
  crewHeroes.forEach((h, k) => {
    const at = g2.at[k], on = k === active;
    h.x = at.x;
    h.y = at.y + (on ? Math.sin(Math.PI * t) * g2.arc : 0);
    h.yaw = CREW_YAW[k] + (on ? Math.PI * 2 * easeInOut(clamp((f - 0.04) / 0.72)) : 0);
    h.walk = on ? f : 0;
    h.scale = g2.scale;
    h.tilt = 0.08;
  });
  stage2.touch();
}

function gameDots() {
  $('#gdots').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = +b.dataset.i;
    if (reduced) return showGame(i);
    const range = crew.offsetHeight - innerHeight;
    scrollTo({ top: tops.get(crew) + ((i + 0.35) / 8) * range, behavior: 'smooth' });
  });
  showGame(0);
}

/* ── Запуск 3D ───────────────────────────── */
function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
let rimColor = '#b7f03c';

async function start3d() {
  if (!webgl()) { root.classList.add('no3d'); return; }
  let HeroStage;
  try { ({ HeroStage } = await import('../shared/hero3d.js')); } catch { root.classList.add('no3d'); return; }
  const opts = { fov: FOV, distance: DIST, camY: HALF, lookY: HALF, shadow: false, rim: rimColor };
  try {
    stage1 = new HeroStage(c1, opts);
    hero1 = await stage1.add('cat', { visible: true });
    measure();
    requestAnimationFrame(() => root.classList.add('is3d1'));
  } catch (e) { root.classList.add('no3d'); return; }

  // четыре героя «Каникул» грузятся следом, пока гость смотрит первый экран
  setTimeout(async () => {
    try {
      stage2 = new HeroStage(c2, opts);
      stage2.setRim(rimColor, 1.4);
      crewHeroes = await Promise.all(HEROES.map((h) => stage2.add(h.id, {})));
      measure();
      requestAnimationFrame(() => root.classList.add('is3d2'));
    } catch (err) { console.warn('Герои «Каникул» не загрузились', err); }
  }, 400);
}
// арты восьми игр подгружаем заранее, чтобы карточка менялась без пустого кадра
function preloadGames() {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    for (const g of games) { const im = new Image(); im.src = img(g.img); }
  }, { rootMargin: '200% 0px' });
  io.observe(crew);
}

/* ── Старт ───────────────────────────── */
// на компьютере ряд кружков открыт в шапке, на телефоне в шапке свёрнутая кнопка
initPalette({ fallback: 'lavender', mount: $('#navPal'), label: false, collapsible: true, dock: [{ el: $('#navPal'), inline: true, media: '(min-width: 901px)' }] });
onPalette((p) => {
  rimColor = p.accent;
  if (stage1) stage1.setRim(p.accent, 1.4);
  if (stage2) stage2.setRim(p.accent, 1.4);
});
questTabs();
calc();
gameDots();
preloadGames();
puffs();
const navFrame = nav();
measure();

onScroll((y, vh) => {
  navFrame(y, vh);
  const p = reduced ? 0 : clamp((y - tops.get(intro)) / Math.max(1, intro.offsetHeight - vh));
  frame1(p);
  const q = reduced ? 0 : clamp((y - tops.get(crew)) / Math.max(1, crew.offsetHeight - vh));
  frame2(q);
  if (!reduced) for (const h of hills) {
    const hp = clamp((y + vh - tops.get(h)) / (vh * 0.5));
    if (Math.abs((h._hp ?? -1) - hp) > 0.004) { h._hp = hp; h.style.setProperty('--hp', hp.toFixed(3)); }
  }
});

let rt = 0;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 120); });
addEventListener('load', measure);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(measure, 120); }).observe(document.body);

start3d();
