// v4-kiosk «Киоск»: витрина с поворотным столиком, барабан восьми игр, касса с чеком.
import * as THREE from 'three';
import { HeroStage } from '../shared/hero3d.js';
import {
  BRAND, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS,
  PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, dateRu,
} from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, clamp, lerp, easeInOut, easeOut, reduced, absTop } from '../shared/scroll.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const desktop = matchMedia('(min-width: 960px)');
const INK = 0x3a17a5, LIME = 0xb7f03c, PINK = 0xff8fcf, PAPER_HI = 0xfff8ec;

/* ---------- содержимое из shared/data.js ---------- */
const leads = { ag: ASTRO_GAMES.lead, gk: KANIKULY.lead, mc: MINECRAFT.lead, vg: VR_GAMES.lead, pr: PRODUCTS.lead };
$$('[data-lead]').forEach((p) => { p.textContent = leads[p.dataset.lead]; });

$('#heroes').innerHTML = HEROES.map((h, i) => `
  <button class="hero" type="button" data-id="${h.id}" aria-pressed="${i === 0}">
    <img src="${img(h.art.front)}" alt="" width="472" height="1300" loading="lazy">
    <span>${h.name}</span>
  </button>`).join('');

$('#top-more').innerHTML =
  FACTS.map(([v, k]) => `<div class="cell fact"><b>${v}</b><span>${k}</span></div>`).join('') +
  `<div class="cell incl"><h3>Входит в каждый выезд</h3><ul>${INCLUDED.map((t) => `<li>${ico('i-check')}<span>${t}</span></li>`).join('')}</ul></div>` +
  `<div class="cell client client--label">Среди клиентов</div>` +
  CLIENTS.map((c) => `<div class="cell client">${c}</div>`).join('');

const spec = (rows) => `<dl class="spec">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

$('#ag-facts').innerHTML = ASTRO_GAMES.facts.map(([k, v]) => `<div class="cell kv"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('');
$('#ag-worlds').innerHTML = ASTRO_GAMES.worlds.map((w) => `
  <article class="cell goods world">
    <div class="goods__pic"><img src="${img(w.img)}" alt="${w.name}, кадр из игры" width="1600" height="900" loading="lazy"><span class="goods__no">${w.no}</span></div>
    <div class="goods__body">
      <h3>${w.name}</h3>
      <p>${w.logline}</p>
      ${spec([['Жанр', w.genre], ...w.facts])}
    </div>
  </article>`).join('');
$('#ag-formats').innerHTML = ASTRO_GAMES.formats.map(([n, t]) => `<div class="cell format"><h3>${n}</h3><p>${t}</p></div>`).join('');

$('#gk-top').innerHTML = `
  <div class="cell trailer">
    <video controls playsinline preload="none" poster="${img(KANIKULY.trailer.poster)}" width="1280" height="720" aria-label="Трейлер «Галактических каникул», ${KANIKULY.trailer.seconds} секунд">
      <source src="${video(KANIKULY.trailer.video)}" type="video/mp4">
    </video>
  </div>` +
  KANIKULY.facts.map(([v, k]) => `<div class="cell gkfact"><b>${v}</b><span>${k}</span></div>`).join('') +
  `<div class="cell teams"><span>Команды</span>${KANIKULY.teams.map((t) => `<b>${t}</b>`).join('')}</div>`;

$('#mc-body').innerHTML = `
  <div class="cell mc-hero"><img src="${img(MINECRAFT.hero)}" alt="Майнкрафт VR, кадр из квеста" width="1800" height="1013" loading="lazy"></div>` +
  MINECRAFT.facts.map(([k, v]) => `<div class="cell mc-fact"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('') +
  `<div class="cell strip"><span>Квесты</span><small>${MINECRAFT.quests.length} сюжетных историй с ведущим</small></div>` +
  MINECRAFT.quests.map((q, i) => `
  <article class="cell goods quest">
    <div class="goods__pic"><img src="${img(q.img)}" alt="${q.name}, арт квеста" width="1600" height="900" loading="lazy"><span class="goods__no">${String(i + 1).padStart(2, '0')}</span></div>
    <div class="goods__body">
      <h3>${q.name}</h3>
      <p>${q.logline}</p>
      ${spec([['Жанр', q.genre], ['Игроки', q.players], ['Возраст', q.age], ['Время', q.duration]])}
    </div>
  </article>`).join('') +
  `<div class="cell strip"><span>Режимы</span><small>${MINECRAFT.modes.length} соревновательных режима, раунды до 9 минут</small></div>` +
  MINECRAFT.modes.map((m) => `
  <article class="cell goods mode">
    <div class="goods__pic"><img src="${img(m.img)}" alt="${m.name}, арт режима" width="1200" height="675" loading="lazy"></div>
    <div class="goods__body">
      <h3>${m.name}. ${m.subtitle}</h3>
      <p>${m.logline}</p>
      ${spec([['Жанр', m.genre], ['Состав', m.teams], ['Раунд', m.round]])}
    </div>
  </article>`).join('');

$('#vg-body').innerHTML =
  (VR_GAMES.draft ? `<p class="cell draft"><i aria-hidden="true"></i><span>${VR_GAMES.draftNote}</span></p>` : '') +
  VR_GAMES.list.map((g, i) => `<div class="cell vg"><span class="vg__no">${String(i + 1).padStart(2, '0')}</span><h3>${g.name}</h3><span>${g.genre}</span></div>`).join('');

const MARKS = { 'Колесо фортуны': 'm-wheel', 'Игры по QR': 'm-qr', 'Комплект арены': 'm-kit' };
const SIZES = { 'poster-igroteka-promo.webp': [1280, 720], 'poster-natal-hero.webp': [1600, 900], 'ag-arena.webp': [1800, 686], 'mcq-hero.webp': [1800, 1013] };
const prod = (it, cls) => {
  const [w, h] = SIZES[it.img] || [1600, 900];
  const ask = BRAND.telegram + '?text=' + encodeURIComponent(`Здравствуйте. Интересует: ${it.name}. Подскажите цену.`);
  return `
  <article class="cell goods prod ${cls}">
    ${it.img
      ? `<div class="goods__pic"><img src="${img(it.img)}" alt="${it.name}" width="${w}" height="${h}" loading="lazy"></div>`
      : `<div class="goods__pic goods__pic--mark">${ico(MARKS[it.name] || 'm-goods', 'mark')}</div>`}
    <div class="goods__body">
      <h3>${it.name}</h3>
      <p>${it.text}</p>
      <div class="price"><span class="price__box">${PRODUCTS.priceNote}</span><a class="price__ask" href="${ask}" target="_blank" rel="noopener">Спросить${ico('i-arrow')}</a></div>
    </div>
  </article>`;
};
const group = (id) => PRODUCTS.groups.find((g) => g.id === id);
$('#pr-body').innerHTML =
  `<div class="cell gstrip gstrip--12">${group('event').name}</div>` + group('event').items.map((it) => prod(it, '')).join('') +
  `<div class="cell gstrip gstrip--4">${group('gear').name}</div><div class="cell gstrip gstrip--8">${group('arena').name}</div>` +
  group('gear').items.map((it) => prod(it, 'prod--4')).join('') + group('arena').items.map((it) => prod(it, 'prod--4 prod--arena')).join('');

$('#faq').innerHTML = FAQ.map(([q, a]) => `<div class="cell faq"><h3>${q}</h3><p>${a}</p></div>`).join('');

$('#ar-body').innerHTML = ARTICLES.map((a) => `
  <article class="cell art">
    <time datetime="${a.date}">${dateRu(a.date)}</time>
    <h3>${a.title}</h3>
    <p>${a.text}</p>
    <a class="art__more" href="${a.url}" target="_blank" rel="noopener">Читать в блоге${ico('i-arrow')}</a>
  </article>`).join('') + `
  <div class="cell pmark">${ico('m-hand', 'mark')}</div>
  <div class="cell ptext"><h3>${PARTNERS.title}</h3><p>${PARTNERS.text}</p></div>
  <a class="cell pgo" href="${PARTNERS.url}" target="_blank" rel="noopener"><span>Условия для агентств</span>${ico('i-arrow')}</a>`;

$('#f-tg').href = BRAND.telegram;
$('#f-max').href = BRAND.max;
$('#f-legal').innerHTML = BRAND.legal.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('');
$('#f-copy').textContent = BRAND.copyright;

/* ---------- табло: ячейки откидываются при появлении ---------- */
const pending = $$('.board .cell').filter((c) => !c.closest('.top__pin, .drum__pin') && !c.matches('.cashier, .till'));
if (!reduced) {
  document.documentElement.classList.add('anim');
  pending.forEach((c) => { c.dataset.flip = ''; });
} else pending.length = 0;
// Ячейки идут в порядке вёрстки сверху вниз, поэтому на кадр хватает проверить начало очереди.
function sweep(vh) {
  for (let i = 0; i < Math.min(10, pending.length); i++) {
    const el = pending[i], r = el.getBoundingClientRect();
    if (r.top > vh * 0.95) continue;
    const col = Math.round((r.left / Math.max(1, innerWidth)) * 12);
    el.style.setProperty('--d', (r.bottom < 0 ? 0 : col * 28) + 'ms');
    el.classList.add('in');
    pending.splice(i--, 1);
  }
}

/* ---------- навигация ---------- */
const nav = $('#nav'), menuBtn = $('.nav__menu');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', open);
});
$('#menu').addEventListener('click', (e) => {
  if (e.target.closest('a')) { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
});
const navLinks = $$('#menu a');
const navTargets = navLinks.map((a) => $(a.getAttribute('href')));

/* ---------- витрина: герой на поворотном столике ---------- */
function turntable() {
  const g = new THREE.Group();
  const flat = (c) => new THREE.MeshBasicMaterial({ color: c });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 72), [flat(INK), flat(LIME), flat(INK)]);
  top.position.y = -0.026;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.555, 0.555, 0.05, 72), [flat(0x2a0f7d), flat(PAPER_HI), flat(0x2a0f7d)]);
  base.position.y = -0.077;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.54, 0.555, 72), flat(INK));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -0.0515;
  const ticks = new THREE.Group();
  for (let i = 0; i < 24; i++) {
    const big = i % 6 === 0;
    const t = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.016 : 0.008, 0.002, big ? 0.09 : 0.05), flat(i === 0 ? PINK : INK));
    const a = (i / 24) * Math.PI * 2;
    t.position.set(Math.sin(a) * 0.435, 0.0005, Math.cos(a) * 0.435);
    t.rotation.y = a;
    ticks.add(t);
  }
  g.add(base, ring, top, ticks);
  g.userData.spin = [top, ticks];
  return g;
}

const heroById = (id) => HEROES.find((h) => h.id === id);
const vit = { stage: null, hero: null, table: null, token: 0, id: HEROES[0].id, drag: 0, vel: 0, intro: 1, scroll: 0 };
const cash = { stage: null, hero: null, token: 0, nod: 0, p: 0 };

function vitUpdate() {
  if (!vit.hero) return;
  const spin = (1 - easeOut(vit.intro)) * Math.PI * 1.25;
  const yaw = -0.35 + vit.scroll * 0.0034 + vit.drag - spin;
  vit.hero.yaw = yaw;
  vit.hero.walk = reduced ? 0 : vit.scroll * 0.0011;
  vit.hero.scale = lerp(0.9, 1, easeOut(vit.intro));
  for (const m of vit.table.userData.spin) m.rotation.y = yaw;
  vit.stage.touch();
}
async function vitShow(id) {
  const token = ++vit.token;
  const info = heroById(id);
  const name = $('#vitrine-name');
  name.textContent = info.name + ', ставим на столик';
  $$('#heroes .hero').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
  let h;
  try { h = await vit.stage.add(id, {}); } catch (err) { name.textContent = heroById(vit.id).name; console.error(err); return; }
  if (token !== vit.token) { vit.stage.remove(h); return; }
  if (vit.hero) vit.stage.remove(vit.hero);
  vit.hero = h; vit.id = id;
  name.textContent = info.name;
  vit.stage.setRim(info.color, 1.5);
  vit.intro = reduced ? 1 : 0;
  vitUpdate();
  if (!reduced) tween(620, (t) => { if (token === vit.token) { vit.intro = t; vitUpdate(); } });
  cashShow(id);
}
function tween(ms, fn) {
  const t0 = performance.now();
  const step = (now) => { const t = clamp((now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

try {
  const canvas = $('#stage');
  vit.stage = new HeroStage(canvas, { fov: 26, distance: 3.85, camY: 0.66, lookY: 0.47, rim: PINK, shadow: '#3a17a5', shadowOpacity: 0.36 });
  // в широком окне (телефон) сцену поднимаем и приближаем, чтобы подпись не лезла на столик
  const frame = () => {
    const wide = canvas.clientWidth / Math.max(1, canvas.clientHeight) > 0.8;
    Object.assign(vit.stage.cam, wide ? { distance: 3.5, lookY: 0.4, y: 0.62 } : { distance: 3.85, lookY: 0.47, y: 0.66 });
    vit.stage.touch();
  };
  frame();
  addEventListener('resize', frame);
  vit.table = turntable();
  vit.stage.scene.add(vit.table);
  vitShow(vit.id);

  // повернуть столик рукой
  let last = null, raf = 0;
  const coast = () => {
    vit.vel *= 0.93; vit.drag += vit.vel; vitUpdate();
    raf = Math.abs(vit.vel) > 0.0006 ? requestAnimationFrame(coast) : 0;
  };
  canvas.addEventListener('pointerdown', (e) => { last = e.clientX; vit.vel = 0; cancelAnimationFrame(raf); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (last == null) return;
    const d = (e.clientX - last) * 0.012; last = e.clientX;
    vit.vel = d; vit.drag += d; vitUpdate();
  });
  const drop = () => { if (last == null) return; last = null; if (!reduced) raf = requestAnimationFrame(coast); };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  // с клавиатуры столик крутят кнопки героев: стрелки влево и вправо
  $('#heroes').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    vit.drag += e.key === 'ArrowLeft' ? -0.3 : 0.3; vitUpdate(); e.preventDefault();
  });
} catch (err) {
  console.error(err);
  $('.vitrine').classList.add('no3d');
}
$('#heroes').addEventListener('click', (e) => {
  const b = e.target.closest('.hero');
  if (b && vit.stage && b.dataset.id !== vit.id) vitShow(b.dataset.id);
});

/* ---------- касса: тот же герой подходит к прилавку ---------- */
function counter() {
  const g = new THREE.Group();
  // плоская печать: у каждой грани свой тон одной краски
  const tones = [0.84, 0.84, 1, 0.7, 0.93, 0.7];
  const box = (w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tones.map((k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })));
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  box(0.5, 0.44, 0.34, INK, 0, 0.22, 0);               // прилавок
  box(0.56, 0.035, 0.4, PAPER_HI, 0, 0.4575, 0);       // столешница
  box(0.26, 0.15, 0.22, LIME, 0.06, 0.55, 0);          // кассовый аппарат
  box(0.16, 0.1, 0.012, PAPER_HI, 0.06, 0.675, -0.05); // чек из прорези
  box(0.06, 0.04, 0.06, PINK, -0.17, 0.495, 0.08);     // кнопка
  g.userData.receipt = g.children[3];
  return g;
}
function cashUpdate() {
  if (!cash.hero) return;
  const p = cash.p, k = easeOut(clamp(p / 0.42));
  cash.hero.x = lerp(-1.1, -0.36, k);
  cash.hero.yaw = lerp(1.35, 0.75, k);
  cash.hero.walk = reduced ? 0 : k * 2.5;
  cash.hero.tilt = Math.sin(cash.nod * Math.PI) * 0.12;
  cash.stage.touch();
}
async function cashShow(id) {
  if (!cash.stage) return;
  const token = ++cash.token;
  let h;
  try { h = await cash.stage.add(id, {}); } catch (err) { console.error(err); return; }
  if (token !== cash.token) { cash.stage.remove(h); return; }
  if (cash.hero) cash.stage.remove(cash.hero);
  cash.hero = h;
  cash.stage.setRim(heroById(id).color, 1.4);
  cashUpdate();
}
function cashNod() {
  if (!cash.hero || reduced) return;
  tween(460, (t) => {
    cash.nod = t; cashUpdate();
    cash.desk.userData.receipt.position.y = 0.675 + Math.sin(t * Math.PI) * 0.05;
  });
}
const cashCanvas = $('#cashier');
new IntersectionObserver((es, io) => {
  if (!es.some((e) => e.isIntersecting)) return;
  io.disconnect();
  try {
    cash.stage = new HeroStage(cashCanvas, { fov: 26, distance: 4.35, camY: 0.8, lookY: 0.6, rim: LIME, shadow: '#3a17a5', shadowOpacity: 0.32, dprMax: 1.75 });
    cash.desk = counter();
    cash.desk.position.set(0.3, 0, 0);
    cash.desk.rotation.y = -0.55;
    cash.stage.scene.add(cash.desk);
    cashShow(vit.id);
  } catch (err) { console.error(err); }
}, { rootMargin: '900px 0px' }).observe(cashCanvas);

/* ---------- барабан восьми игр ---------- */
const games = KANIKULY.games;
const drum = $('#games'), axis = $('#drum-axis'), detail = $('#drum-detail'), index = $('#drum-index'), windowEl = $('.drum__window');
axis.innerHTML = games.map((g, i) => `
  <figure class="card" style="--i:${i}">
    <div class="card__media">
      <img src="${img(g.img)}" alt="${g.name}, кадр из игры" width="1600" height="901" loading="lazy">
      <video muted playsinline loop preload="none" src="${video(g.video)}" width="960" height="540" aria-hidden="true" tabindex="-1"></video>
    </div>
    <span class="card__no">${g.no}</span>
    <span class="card__veil"></span>
    <figcaption class="card__cap"><h3>${g.name}</h3><p>${g.rule}</p><span class="tag tag--lime">${g.twist}</span></figcaption>
  </figure>`).join('');
index.innerHTML = games.map((g, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}" aria-label="Игра ${g.no}: ${g.name}">${g.no}</button>`).join('');
const cards = $$('.card', axis), vids = cards.map((c) => $('video', c)), idxBtns = $$('button', index);
let active = -1, drumSeen = false;

function showGame(i) {
  if (i === active) return;
  active = i;
  const g = games[i];
  detail.innerHTML = `
    <div class="dd dd--no"><b>${g.no}</b><span>${g.place}<br>игра ${i + 1} из ${games.length}</span></div>
    <div class="dd dd--name"><div class="swap"><h3>${g.name}</h3><p>${g.rule}</p></div></div>
    <div class="dd dd--twist"><span class="k">Поворот</span><span class="v">${g.twist}</span></div>
    <div class="dd dd--skill"><span class="tag">Навык: ${g.skill.toLowerCase()}</span><p>Команды «${KANIKULY.teams[0]}» и «${KANIKULY.teams[1]}» играют одновременно</p></div>`;
  idxBtns.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  cards.forEach((c, k) => c.classList.toggle('is-on', k === i));
  playActive();
}
// Ролик, который ещё качается, останавливаем после загрузки: пауза посреди загрузки обрывает запрос.
function vPlay(v) { v.dataset.on = '1'; const p = v.play(); if (p) p.catch(() => {}); }
function vStop(v) {
  v.dataset.on = '';
  if (v.paused) return;
  if (v.networkState === 2 && v.readyState < 4) v.addEventListener('canplaythrough', () => { if (!v.dataset.on) v.pause(); }, { once: true });
  else v.pause();
}
function playActive() {
  vids.forEach((v, k) => { if (desktop.matches && drumSeen && k === active) vPlay(v); else vStop(v); });
}
function drumRange() {
  const navh = nav.offsetHeight, top = drum.offsetTop - navh;
  return [top, drum.offsetHeight - (innerHeight - navh)];
}
function drumFrame(y) {
  if (!desktop.matches) return;
  const [top, len] = drumRange();
  const f = clamp((y - top) / Math.max(1, len)) * (games.length - 1);
  const k = Math.floor(f), t = f - k;
  const pos = Math.min(games.length - 1, k + easeInOut(clamp((t - 0.2) / 0.6)));
  axis.style.setProperty('--a', (pos * 45).toFixed(2) + 'deg');
  cards.forEach((c, i) => c.style.setProperty('--veil', clamp(Math.abs(pos - i) * 0.62, 0, 0.72).toFixed(3)));
  showGame(Math.round(pos));
}
function drumSize() {
  if (desktop.matches) windowEl.style.setProperty('--R', (axis.offsetHeight * 1.2071 + 14).toFixed(1) + 'px');
}
index.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const [top, len] = drumRange();
  scrollTo({ top: top + (len * (+b.dataset.i)) / (games.length - 1) + 2, behavior: reduced ? 'auto' : 'smooth' });
});
new IntersectionObserver(([e]) => { drumSeen = e.isIntersecting; playActive(); }, { threshold: 0.2 }).observe($('.drum__pin'));
// на телефоне барабан становится лентой: играет ролик той карточки, что в окне
const stripIO = new IntersectionObserver((es) => {
  if (desktop.matches) return;
  for (const e of es) {
    const v = $('video', e.target);
    e.target.classList.toggle('is-on', e.isIntersecting);
    if (e.isIntersecting) vPlay(v); else vStop(v);
  }
}, { threshold: 0.7 });
cards.forEach((c) => stripIO.observe(c));
const hint = $('.drum__hint');
const hintText = () => { hint.textContent = desktop.matches ? 'Барабан крутится от прокрутки' : 'Листайте игры пальцем'; };
hintText();
desktop.addEventListener('change', hintText);
showGame(0);
drumSize();
addEventListener('resize', drumSize);
desktop.addEventListener('change', () => { drumSize(); vids.forEach(vStop); if (!desktop.matches) cards.forEach((c) => c.classList.remove('is-on')); });

// трейлер со звуком запускает сам посетитель; ушёл с экрана — пауза
const trailer = $('.trailer video');
new IntersectionObserver(([e]) => { if (!e.isIntersecting && !trailer.paused) trailer.pause(); }, { threshold: 0.1 }).observe(trailer);

/* ---------- калькулятор: касса печатает чек ---------- */
const state = { type: 'birthday', guests: 12, hours: 2, program: PROGRAMS[0][0] };
const seg = (el, items, key) => {
  if (items) el.innerHTML = items.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(state[key]) === String(v)}">${t}</button>`).join('');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state[key] = key === 'hours' ? +b.dataset.v : b.dataset.v;
    $$('button', el).forEach((x) => x.setAttribute('aria-pressed', x === b));
    receipt();
  });
};
const hoursList = [];
for (let h = LIMITS.hours.min; h <= LIMITS.hours.max; h += LIMITS.hours.step) hoursList.push([h, String(h)]);
seg($('#ctl-type'), null, 'type');
seg($('#ctl-hours'), hoursList, 'hours');
seg($('#ctl-program'), PROGRAMS, 'program');

const gOut = $('#g-out'), gRange = $('#g-range');
gRange.min = LIMITS.guests.min; gRange.max = LIMITS.guests.max;
const setGuests = (n) => {
  state.guests = clamp(Math.round(n), LIMITS.guests.min, LIMITS.guests.max);
  gOut.textContent = state.guests; gRange.value = state.guests;
  receipt();
};
gRange.addEventListener('input', () => setGuests(+gRange.value));
$('#g-minus').addEventListener('click', () => setGuests(state.guests - 1));
$('#g-plus').addEventListener('click', () => setGuests(state.guests + 1));

const roll = $('#receipt');
let printed = '';
function receipt() {
  const r = estimate(state);
  const key = state.type + ':' + r.tariff.id;
  const fresh = key !== printed;
  printed = key;
  const typeText = state.type === 'birthday' ? 'День рождения' : 'Корпоратив';
  const program = (PROGRAMS.find((p) => p[0] === state.program) || PROGRAMS[0])[1];
  roll.innerHTML = `
    <div class="receipt${fresh ? '' : ' receipt--still'}">
      <p class="receipt__head"><span>ASTRO VR</span><span>Предварительный расчёт</span></p>
      <div><h3>${r.tariff.name}</h3><p class="receipt__tag">${r.tariff.tagline}</p></div>
      <dl>
        <div><dt>Формат</dt><dd>${typeText}</dd></div>
        <div><dt>Гости</dt><dd>${state.guests} ${plural(state.guests, 'гость', 'гостя', 'гостей')}</dd></div>
        <div><dt>Время</dt><dd>${state.hours} ${plural(state.hours, 'час', 'часа', 'часов')}</dd></div>
        <div><dt>Программа</dt><dd>${program}</dd></div>
      </dl>
      <ul>${r.includes.map((t) => `<li>${ico('i-check')}<span>${t}</span></li>`).join('')}</ul>
      ${r.notes.map((n) => `<p class="receipt__note">${n}</p>`).join('')}
      <p class="receipt__sum"><span>Итого</span><b>${r.fromText}</b></p>
      <div class="receipt__acts">
        <a class="btn" href="${r.messageUrl}" target="_blank" rel="noopener"><span>Отправить расчёт в Telegram</span>${ico('i-arrow')}</a>
        <a class="btn btn--quiet" href="${BRAND.phoneHref}"><span>Позвонить: ${BRAND.phone}</span></a>
      </div>
    </div>`;
  if (fresh) cashNod();
}
receipt();

/* ---------- общий кадр прокрутки ---------- */
const cashCell = $('.cashier');
onScroll((y, vh) => {
  sweep(vh);
  vit.scroll = y;
  vitUpdate();
  drumFrame(y);
  if (cash.stage) {
    const top = absTop(cashCell);
    cash.p = reduced ? 1 : clamp((y + vh - top) / (vh * 0.9));
    cashUpdate();
  }
  // подсветка раздела в меню
  const line = y + vh * 0.4;
  let cur = -1;
  navTargets.forEach((s, i) => { if (s && s.offsetTop <= line) cur = i; });
  navLinks.forEach((a, i) => { if ((a.getAttribute('aria-current') === 'true') !== (i === cur)) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } });
});
