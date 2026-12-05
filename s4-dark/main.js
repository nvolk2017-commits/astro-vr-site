// s4-dark «Dark Mode Elevation»: герой в луче, плитки поднимаются по уровням, восемь игр раскладываются веером.
import { BRAND, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, rub, dateRu } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { clamp, lerp, map, easeOut, easeInOut, reduced, onScroll, refresh, absTop } from '../shared/scroll.js';
import { initPalette, onPalette } from '../shared/palette.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const root = document.documentElement;
if (reduced) root.classList.add('rm');
const small = () => innerWidth <= 960;
const pinP = (el, y, vh) => { const h = el.offsetHeight - vh; return h <= 0 ? 0 : clamp((y - absTop(el)) / h); };
const ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>';
const go = `<span class="go">${ARROW}</span>`;

/* ================= Контент из data.js ================= */
$('#aboutLead').textContent = BRAND.about;
$('#ch1Lead').textContent = ASTRO_GAMES.lead;
$('#ch2Lead').textContent = MINECRAFT.lead;
$('#ch3Lead').textContent = VR_GAMES.lead;

const numTile = (tone, big, label, href, extra = '') => `
  <a class="num tile tile--${tone}" href="${href}">
    <span class="num__top"><span>${esc(label)}${extra ? `<span class="num__extra">${esc(extra)}</span>` : ''}</span>${go}</span>
    <span class="num__big${big.length > 6 ? ' num__big--long' : ''}">${esc(big)}</span>
  </a>`;
const feat = TARIFFS.birthday[0].features[2].match(/^(\S+)\s/);
const NUMS = [
  [['acc', 'от ' + rub(TARIFFS.birthday[0].from), 'День рождения', '#calc', ', тариф ' + TARIFFS.birthday[0].name], ['lite', 'от ' + rub(TARIFFS.corporate[0].from), 'Корпоратив', '#calc', ', тариф ' + TARIFFS.corporate[0].name]],
  [['acc', String(ASTRO_GAMES.worlds.length), 'миров для арены', '#astro-games'], ['lite', String(KANIKULY.games.length), 'игр в «Каникулах»', '#kanikuly']],
  [['acc2', String(MINECRAFT.quests.length), 'сюжетных квестов', '#minecraft'], ['lite', String(MINECRAFT.modes.length), 'режима на победу', '#minecraft']],
  [['lite', String(VR_GAMES.list.length), 'игр в черновом списке', '#vr-games'], ['l3', feat[1], 'игр в тарифе ' + TARIFFS.birthday[0].name, '#calc']],
];
$('#beamNums').innerHTML = NUMS.map((pair, k) => `<div class="numset${k === 0 ? ' is-on' : ''}" data-k="${k}">${pair.map((n) => numTile(...n)).join('')}</div>`).join('');
const CHAPTERS = ['Все', 'ASTRO Games', 'Майнкрафт VR', 'VR-игры'];
$('#beamPills').innerHTML = CHAPTERS.map((c, k) => `<button type="button" data-k="${k}" aria-pressed="${k === 0}">${esc(c)}</button>`).join('');

const FACT_TONES = ['acc', 'lite', 'acc2', 'l3'], FACT_LINKS = ['#faq', '#vr-games', '#included', '#astro-games'];
$('#factTiles').innerHTML = FACTS.map(([big, label], i) => `
  <a class="num fact tile tile--${FACT_TONES[i]}" href="${FACT_LINKS[i]}" data-lift>
    <span class="num__top"><span>${esc(label)}</span>${go}</span>
    <span class="num__big">${esc(big)}</span>
  </a>`).join('');
$('#inclList').innerHTML = INCLUDED.map((t) => `<li>${esc(t)}</li>`).join('');
$('#clientList').innerHTML = CLIENTS.map((t) => `<li>${esc(t)}</li>`).join('');

const spec = (rows) => rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
$('#agLead').textContent = ASTRO_GAMES.lead;
$('#agFacts').innerHTML = spec(ASTRO_GAMES.facts);
$('#worldTabs').innerHTML = ASTRO_GAMES.worlds.map((w, i) => `
  <button class="wtab" type="button" role="tab" id="wtab${i}" aria-controls="worldPanel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">
    <span class="wtab__no">${esc(w.no)}</span><span class="wtab__name">${esc(w.name)}</span><span class="wtab__genre">${esc(w.genre)}</span>
  </button>`).join('');
const FORMAT_IMG = ['ag-arena.webp', 'ag-astro-format.webp'], FORMAT_DIM = [[1800, 686], [1600, 609]];
$('#formats').innerHTML = ASTRO_GAMES.formats.map(([name, text], i) => `
  <article class="tile tile--l1 format" data-lift>
    <img src="${img(FORMAT_IMG[i])}" alt="${esc(name)}: схема площадки" width="${FORMAT_DIM[i][0]}" height="${FORMAT_DIM[i][1]}" loading="lazy">
    <h3>${esc(name)}</h3><p>${esc(text)}</p>
  </article>`).join('');

$('#kanLead').textContent = KANIKULY.lead;
$('#kanFacts').innerHTML = `<li class="team-a"><b>${esc(KANIKULY.teams[0])}</b></li><li class="team-b"><b>${esc(KANIKULY.teams[1])}</b></li>` +
  KANIKULY.facts.map(([k, v]) => `<li><b>${esc(k)}</b>${esc(v)}</li>`).join('');
$('#deck').innerHTML = KANIKULY.games.map((g, i) => `
  <article class="card" data-i="${i}">
    <video muted playsinline loop preload="none" poster="${img(g.img)}" src="${video(g.video)}" width="960" height="540"></video>
    <div class="card__foot"><span class="card__no">${esc(g.no)}</span><span class="card__name">${esc(g.name)}</span></div>
    <p class="card__more">${esc(g.place)}. ${esc(g.rule)} Навык: ${esc(g.skill.toLowerCase())}. Сюрприз: ${esc(g.twist)}</p>
  </article>`).join('');
$('#fanDots').innerHTML = KANIKULY.games.map((g, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}" aria-label="Игра ${i + 1}: ${esc(g.name)}"></button>`).join('');
const tv = $('#trailerVideo');
tv.poster = img(KANIKULY.trailer.poster);
tv.src = video(KANIKULY.trailer.video);

$('#mcLead').textContent = MINECRAFT.lead;
$('#mcHero').src = img(MINECRAFT.hero);
$('#mcFacts').innerHTML = spec(MINECRAFT.facts);
$('#quests').innerHTML = MINECRAFT.quests.map((q, i) => `
  <article class="tile tile--l1 quest${i === 0 ? ' quest--big' : ''}" data-lift>
    <img src="${img(q.img)}" alt="Квест «${esc(q.name)}»" width="1600" height="900" loading="lazy">
    <h4>${esc(q.name)}</h4>
    <p class="quest__meta">${esc(q.genre)} · ${esc(q.players)} игроков · ${esc(q.age)} · ${esc(q.duration)}</p>
    <p>${esc(q.logline)}</p>
  </article>`).join('');
const MODE_TONES = ['acc', 'lite', 'acc2'];
$('#modes').innerHTML = MINECRAFT.modes.map((m, i) => `
  <article class="tile tile--${MODE_TONES[i]} mode" data-lift>
    <div class="mode__top"><div><p class="caps">${esc(m.genre)}</p><h4>${esc(m.name)}</h4></div><img src="${img(m.img)}" alt="Режим «${esc(m.name)}»" width="1200" height="675" loading="lazy"></div>
    <p><b>${esc(m.subtitle)}.</b> ${esc(m.logline)}</p>
    <p class="mode__meta">${esc(m.teams)} · ${esc(m.round)}</p>
  </article>`).join('');

$('#vrLead').textContent = VR_GAMES.lead;
$('#vrDraft').innerHTML = VR_GAMES.draft ? `<b>Черновик</b><span>${esc(VR_GAMES.draftNote)}</span>` : '';
if (!VR_GAMES.draft) $('#vrDraft').hidden = true;
$('#vrList').innerHTML = VR_GAMES.list.map((g) => `<li class="tile tile--l1" data-lift><span class="caps">${esc(g.genre)}</span><b>${esc(g.name)}</b></li>`).join('');

$('#prLead').textContent = PRODUCTS.lead;
const ask = (name) => BRAND.telegram + '?text=' + encodeURIComponent('Здравствуйте. Подскажите цену: ' + name);
$('#prGroups').innerHTML = PRODUCTS.groups.map((g) => `
  <div class="pgroup">
    <h3>${esc(g.name)}</h3>
    <div class="pgroup__items">${g.items.map((p) => `
      <article class="tile tile--l1 prod" data-lift>
        ${p.img ? `<img src="${img(p.img)}" alt="${esc(p.name)}" width="1600" height="900" loading="lazy">` : ''}
        <h4>${esc(p.name)}</h4><p>${esc(p.text)}</p>
        <div class="prod__foot"><span class="prod__price">${p.price ? esc(rub(p.price)) : 'Цена по запросу'}</span><a href="${ask(p.name)}" target="_blank" rel="noopener">Узнать цену</a></div>
      </article>`).join('')}
    </div>
  </div>`).join('');

$('#arts').innerHTML = ARTICLES.map((a) => `
  <a class="tile tile--l1 art" href="${a.url}" target="_blank" rel="noopener" data-lift>
    <time class="caps" datetime="${a.date}">${esc(dateRu(a.date))}</time>${go}
    <h3>${esc(a.title)}</h3><p>${esc(a.text)}</p>
  </a>`).join('');
$('#faqList').innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}${PLUS}</summary><p>${esc(a)}</p></details>`).join('');
$('#partner').innerHTML = `<h3 class="caps">${esc(PARTNERS.title)}</h3><p>${esc(PARTNERS.text)}</p><a class="btn btn--dark" href="${PARTNERS.url}" target="_blank" rel="noopener">Условия для агентств</a>`;

$('#footSlogan').textContent = BRAND.slogan;
$('#footTg').href = BRAND.telegram;
$('#footMax').href = BRAND.max;
$('#footCast').innerHTML = HEROES.map((h) => `<img src="${img(h.art.pose)}" alt="" width="460" height="1300" loading="lazy">`).join('');
$('#footLegal').innerHTML = BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
$('#footCopy').textContent = BRAND.copyright;

/* ================= Миры ASTRO Games ================= */
const worldPanel = $('#worldPanel'), wtabs = $$('.wtab');
function showWorld(i, focus) {
  const w = ASTRO_GAMES.worlds[i];
  wtabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
  worldPanel.setAttribute('aria-labelledby', 'wtab' + i);
  worldPanel.innerHTML = `
    <img src="${img(w.img)}" alt="Мир «${esc(w.name)}»" width="1600" height="900">
    <div class="world__body">
      <p class="caps caps--acc">Мир ${esc(w.no)} · ${esc(w.genre)}</p>
      <h3>${esc(w.name)}</h3>
      <p>${esc(w.logline)}</p>
      <dl class="world__facts">${spec(w.facts)}</dl>
      <ul class="world__prog" aria-label="В программе">${w.program.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </div>`;
  if (focus) wtabs[i].focus();
  if (focus !== undefined || i) { const box = wtabs[i].parentElement; if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: wtabs[i].offsetLeft - 16, behavior: reduced ? 'auto' : 'smooth' }); }
  queueMeasure();
}
wtabs.forEach((t, i) => {
  t.addEventListener('click', () => showWorld(i));
  t.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    showWorld((i + d + wtabs.length) % wtabs.length, true);
  });
});

/* ================= Навигация ================= */
const menu = $('#menu'), menuBtn = $('.nav__menu');
const setMenu = (open) => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); };
menuBtn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
const SPY = ['top', 'astro-games', 'minecraft', 'vr-games', 'products', 'calc', 'articles'];
const navLinks = $$('.nav__pills a');
let spyTops = [], spyNow = '';

/* ================= Подъём плиток по мере прокрутки ================= */
let lifts = [], measureTimer = 0;
function measure() {
  const groups = new Map();
  lifts = $$('[data-lift]').map((el) => {
    const top = absTop(el);
    const key = el.parentElement;
    const n = groups.get(key) || 0;
    groups.set(key, n + 1);
    // плитки одного ряда поднимаются по очереди
    return { el, top: top + (small() ? 0 : (n % 4) * 36), v: -1 };
  });
  spyTops = SPY.map((id) => [id, absTop(document.getElementById(id))]);
  refresh();
}
function queueMeasure() { clearTimeout(measureTimer); measureTimer = setTimeout(measure, 80); }
function liftFrame(y, vh) {
  for (const l of lifts) {
    const v = reduced ? 1 : easeOut(clamp((y + vh * 0.96 - l.top) / (vh * 0.34)));
    if (Math.abs(v - l.v) < 0.004) continue;
    l.v = v;
    l.el.style.setProperty('--lift', v.toFixed(3));
  }
  let cur = 'top';
  for (const [id, top] of spyTops) if (y + vh * 0.45 >= top) cur = id;
  if (cur !== spyNow) {
    spyNow = cur;
    for (const a of navLinks) {
      if (a.getAttribute('href') === '#' + cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
  }
}

/* ================= Сцена «герой в луче» ================= */
const beam = $('#top'), stageEl = $('#beamStage'), canvas = $('#stage'), poster = $('#beamPoster'), who = $('#beamWho');
const chapters = $$('.chapter'), numsets = $$('.numset'), pills = $$('#beamPills button');
const N = CHAPTERS.length, HOLD = 0.62, RING = 0.82;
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
// пока 3D-герой главы не загрузился, в луче стоит его картинка, а не чужой герой
function syncPoster() {
  const k = Math.max(0, chapterNow), ready = !!(stage && handles[k]);
  poster.classList.toggle('is-off', ready);
  if (!ready && !poster.src.endsWith(HEROES[k].art.front)) poster.src = img(HEROES[k].art.front);
}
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
function readRim() {
  const cs = getComputedStyle(root), g = (n) => cs.getPropertyValue(n).trim();
  const lite = g('--p-scheme') === 'light' ? g('--p-bg') : g('--p-strong');
  const a = g('--p-accent'), b = g('--p-accent-2');
  let mix = a;
  if (three) mix = '#' + new three.Color(a).lerp(new three.Color(b), 0.5).getHexString();
  rimColors = [lite, a, b, mix];
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = g('--p-scheme') === 'light' ? g('--p-strong') : g('--p-bg'); // страница всегда тёмная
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
    // первый герой грузится один (иначе три других делят канал и он приходит позже в ~3-4 раза);
    // остальные — сразу после него, параллельно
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

/* ================= Веер восьми игр ================= */
const fan = $('#kanikuly'), cards = $$('.card'), fanInfo = $('#fanInfo'), dots = $$('#fanDots button');
const OPEN = 0.12, END = 0.95;
let fanNow = -1;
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
    const v = $('video', c);
    if (k === i && !reduced && fanLive) v.play().catch(() => {}); else v.pause();
  });
  dots.forEach((d, k) => d.setAttribute('aria-pressed', String(k === i)));
}
let fanLive = false;
function fanFrame(y, vh) {
  if (reduced) return;
  const p = pinP(fan, y, vh);
  const live = y + vh > absTop(fan) && y < absTop(fan) + fan.offsetHeight;
  if (live !== fanLive) { fanLive = live; if (!live) cards.forEach((c) => $('video', c).pause()); else if (fanNow >= 0) { const i = fanNow; fanNow = -1; setGame(i); } }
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

/* ================= Калькулятор ================= */
const state = { type: 'birthday', guests: 12, hours: TARIFFS.minHours, program: PROGRAMS[0][0] };
const guestsIn = $('#calcGuests');
guestsIn.min = LIMITS.guests.min; guestsIn.max = LIMITS.guests.max; guestsIn.value = state.guests;
$('#calcProgram').innerHTML = PROGRAMS.map(([id, name], i) => `<button type="button" data-v="${id}" aria-pressed="${i === 0}">${esc(name)}</button>`).join('');
$('#tariffs').innerHTML = ['birthday', 'corporate'].flatMap((type) => TARIFFS[type].map((t) => `
  <div class="trow" data-key="${type}-${t.id}"><b>${esc(t.name)}</b><span>${type === 'birthday' ? 'День рождения' : 'Корпоратив'}. ${esc(t.tagline)}</span><i>от ${esc(rub(t.from))}</i></div>`)).join('');
function calc() {
  const r = estimate(state);
  $('#resName').textContent = r.tariff.name;
  $('#resPrice').textContent = r.fromText;
  $('#resSum').textContent = r.summary;
  $('#resIncl').innerHTML = r.includes.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#resNotes').innerHTML = r.notes.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#resSend').href = r.messageUrl;
  $('#calcGuestsOut').textContent = state.guests;
  $('#calcHoursOut').textContent = state.hours + ' ' + plural(state.hours, 'час', 'часа', 'часов');
  $('#hoursMinus').disabled = state.hours <= LIMITS.hours.min;
  $('#hoursPlus').disabled = state.hours >= LIMITS.hours.max;
  guestsIn.style.setProperty('--fill', ((state.guests - LIMITS.guests.min) / (LIMITS.guests.max - LIMITS.guests.min)) * 100 + '%');
  guestsIn.setAttribute('aria-valuetext', state.guests + ' ' + plural(state.guests, 'гость', 'гостя', 'гостей'));
  for (const row of $$('.trow')) row.classList.toggle('is-on', row.dataset.key === state.type + '-' + r.tariff.id);
}
function seg(box, key) {
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state[key] = b.dataset.v;
    for (const x of $$('button', box)) x.setAttribute('aria-pressed', String(x === b));
    calc();
  });
}
seg($('#calcType'), 'type');
seg($('#calcProgram'), 'program');
guestsIn.addEventListener('input', () => { state.guests = Number(guestsIn.value); calc(); });
$('#hoursMinus').addEventListener('click', () => { state.hours = Math.max(LIMITS.hours.min, state.hours - 1); calc(); });
$('#hoursPlus').addEventListener('click', () => { state.hours = Math.min(LIMITS.hours.max, state.hours + 1); calc(); });
calc();

/* ================= Палитры ================= */
const palBox = document.createElement('div');
palBox.className = 'palbox';
palBox.id = 'palBox';
document.body.append(palBox);
initPalette({ fallback: 'lime', mount: palBox, collapsible: true });
onPalette(() => requestAnimationFrame(readRim));
const placePal = () => (small() ? menu : document.body).append(palBox); // на телефоне переключатель живёт в меню
placePal();
addEventListener('resize', placePal);

/* ================= Запуск ================= */
showWorld(0);
setGame(0);
setChapter(0);
measure();
new ResizeObserver(queueMeasure).observe(document.body);
addEventListener('resize', () => { setCamera(); queueMeasure(); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueMeasure);
onScroll((y, vh) => { liftFrame(y, vh); beamFrame(y, vh); fanFrame(y, vh); });
initHeroes();
