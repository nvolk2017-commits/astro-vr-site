// ASTRO VR — стиль «Необрутализм». Контент из shared/data.js, цвета из shared/palettes.css.
import { BRAND, NAV, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, rub, dateRu } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, clamp, lerp, easeInOut, reduced, absTop, refresh } from '../shared/scroll.js';
import { initPalette, onPalette } from '../shared/palette.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
if (reduced) root.classList.add('rm');

/* ---------------- Фигуры-наклейки ---------------- */
function pts(n, inner, rot = -90) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? 46 * inner : 46, a = ((rot + (i * 180) / n) * Math.PI) / 180;
    out.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
  }
  return out.join(' ');
}
const SHAPES = [pts(8, 0.74), pts(5, 0.52), pts(2, 1, 0), pts(4, 0.46), pts(12, 0.82), pts(3, 1), pts(6, 0.64), pts(16, 0.88)];
const shape = (i, label = '', tone = 1) =>
  `<svg class="shape shape--t${tone}" viewBox="-2 -2 112 112" aria-hidden="true"><polygon class="shape__sh" points="${SHAPES[i % 8]}" transform="translate(6 6)"/><polygon class="shape__f" points="${SHAPES[i % 8]}"/>${label ? `<text x="50" y="52" text-anchor="middle" dominant-baseline="central">${label}</text>` : ''}</svg>`;

/* ---------------- Контент ---------------- */
$('#nav-links').innerHTML = NAV.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('');
$('#nav-phone').textContent = BRAND.phone; $('#nav-phone').href = BRAND.phoneHref;
$('#about').textContent = BRAND.about.replace(/\.$/, '');
$('#sticker-age').innerHTML = shape(4, '6+', 2);
$('#marquee').innerHTML = Array.from({ length: 4 }, () => FACTS.map(([a, b], i) => `<span>${a}<small>${b}</small></span>${shape(i + 1, '', i % 2 ? 3 : 4)}`).join('')).join('');
$('#stairs').innerHTML = INCLUDED.map((t, i) => `<li class="step" style="--i:${i}"><b>${i + 1}</b><span>${t}</span></li>`).join('');
$('#facts').innerHTML = FACTS.map(([a, b]) => `<div class="slap"><dt>${a}</dt><dd>${b}</dd></div>`).join('');
$('#clients').innerHTML = CLIENTS.map((c) => `<li class="pill">${c}</li>`).join('');

$('#ag-lead').textContent = ASTRO_GAMES.lead.replace(/\.$/, '');
$('#ag-facts').innerHTML = ASTRO_GAMES.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
$('#ag-formats').innerHTML = ASTRO_GAMES.formats.map(([n, t], i) => `<article class="card format slap ${i ? 'card--s2' : 'card--s1'}" style="--r:${i ? 0.6 : -0.6}deg"><img src="${img(i ? 'ag-astro-format.webp' : 'ag-arena.webp')}" alt="" width="336" height="240" loading="lazy"><div><h3>${n}</h3><p>${t}</p></div></article>`).join('');
$('#worlds').innerHTML = ASTRO_GAMES.worlds.map((w, i) => `
  <article class="card world slap ${['', 'card--s1', 'card--s2'][i % 3]}" style="--r:${[-0.7, 0.5, -0.3, 0.6, -0.5, 0.4][i]}deg">
    ${shape(i, i + 1, (i % 2) + 1)}
    <div class="world__img"><img src="${img(w.img)}" alt="${w.name}" width="800" height="600" loading="lazy"></div>
    <div class="world__body">
      <span class="pill ${i % 2 ? 'pill--2' : 'pill--1'}">${w.genre}</span>
      <h3>${w.name}</h3>
      <p>${w.logline}</p>
      <dl class="mini">${w.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      ${w.id === 'kanikuly' ? '<a class="world__go" href="#kanikuly">Смотреть все восемь игр</a>' : `<details><summary>Что в программе</summary><ul>${w.program.map((p) => `<li>${p}</li>`).join('')}</ul></details>`}
    </div>
  </article>`).join('');

$('#kan-lead').textContent = KANIKULY.lead.replace(/\.$/, '');
$('#kan-facts').innerHTML = KANIKULY.facts.map(([a, b], i) => `<div><dt class="sr-only">${a}</dt>${shape([4, 0, 3, 7][i], a.replace('до ', ''), [1, 3, 4, 3][i])}<dd>${b}${a.startsWith('до') ? ', максимум' : ''}</dd></div>`).join('');
$('#kan-teams').innerHTML = `<span>${KANIKULY.teams[0]}</span><i>против</i><span>${KANIKULY.teams[1]}</span>`;
const trailer = $('#trailer-video');
trailer.poster = img(KANIKULY.trailer.poster); trailer.src = video(KANIKULY.trailer.video);

const GAMES = KANIKULY.games, N = GAMES.length;
$('#deck-nav').innerHTML = GAMES.map((g, i) => `<button type="button" data-i="${i}" aria-label="Игра ${i + 1}: ${g.name}">${shape(i, i + 1, 3)}</button>`).join('');
$('#pile').innerHTML = GAMES.map((g, i) => `
  <li class="gcard" data-i="${i}">
    ${shape(i, i + 1, (i % 2) + 1)}
    <div class="gcard__media"><img src="${img(g.img)}" alt="${g.name}" width="960" height="540" loading="lazy"></div>
    <div class="gcard__body">
      <span class="gcard__place">${g.place}</span>
      <h4>${g.name}</h4>
      <p>${g.rule}</p>
      <dl><div><dt>Навык</dt><dd>${g.skill}</dd></div><div><dt>Сюрприз</dt><dd>${g.twist}</dd></div></dl>
    </div>
  </li>`).join('');

$('#mc-lead').textContent = MINECRAFT.lead.replace(/\.$/, '');
$('#mc-hero').src = img(MINECRAFT.hero);
$('#mc-facts').innerHTML = MINECRAFT.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
$('#quests').innerHTML = MINECRAFT.quests.map((q) => `
  <li class="card quest slap">
    <img src="${img(q.img)}" alt="" width="296" height="208" loading="lazy">
    <div class="quest__body"><div class="quest__head"><h4>${q.name}</h4><p class="quest__genre">${q.genre}</p></div><p>${q.logline}</p></div>
    <div class="quest__meta"><span class="pill">${q.players} игроков</span><span class="pill">${q.age}</span><span class="pill">${q.duration}</span></div>
  </li>`).join('');
$('#modes').innerHTML = MINECRAFT.modes.map((m, i) => `
  <article class="card mode slap">
    <img src="${img(m.img)}" alt="${m.name}" width="800" height="500" loading="lazy">
    <div class="mode__body"><span class="pill ${i === 1 ? 'pill--1' : 'pill--2'}">${m.genre}</span><h4>${m.name}</h4><p class="mode__sub">${m.subtitle}</p><p>${m.logline}</p><p class="mode__meta">${m.teams}<br>Раунд: ${m.round.charAt(0).toLowerCase() + m.round.slice(1)}</p></div>
  </article>`).join('');

$('#vr-lead').textContent = VR_GAMES.lead.replace(/\.$/, '');
$('#vr-draft span').textContent = VR_GAMES.draftNote;
$('#vr-draft').hidden = !VR_GAMES.draft;
$('#vr-list').innerHTML = VR_GAMES.list.map((g, i) => `<li class="game slap">${shape(i + 2, '', (i % 4) + 1)}<span><b>${g.name}</b><small>${g.genre}</small></span></li>`).join('');

$('#pr-lead').textContent = PRODUCTS.lead.replace(/\.$/, '');
let pi = 0;
$('#pr-groups').innerHTML = PRODUCTS.groups.map((g) => `
  <div class="group"><h3>${g.name}</h3><div class="group__items">${g.items.map((it) => { pi++; return `
    <article class="card product slap">
      <div class="product__pic">${it.img ? `<img src="${img(it.img)}" alt="" width="272" height="272" loading="lazy">` : shape(pi + 2, '', 3)}</div>
      <div class="product__body"><h4>${it.name}</h4><p>${it.text}</p>
        <div class="product__foot"><span class="price">${it.price == null ? PRODUCTS.priceNote : rub(it.price)}</span><a href="${BRAND.telegram}" target="_blank" rel="noopener">Узнать цену</a></div>
      </div>
    </article>`; }).join('')}</div></div>`).join('');

const arrow = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" aria-hidden="true"><path d="M5 15 15 5M7 5h8v8"/></svg>';
$('#ar-list').innerHTML = ARTICLES.map((a) => `<li class="card article slap"><a href="${a.url}" target="_blank" rel="noopener"><time class="pill" datetime="${a.date}">${dateRu(a.date)}</time><h3>${a.title}</h3><p>${a.text}</p><span class="article__go">${arrow}</span></a></li>`).join('');
$('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
$('#pa-h').textContent = PARTNERS.title; $('#pa-text').textContent = PARTNERS.text; $('#pa-link').href = PARTNERS.url;

$('#foot-cuts').innerHTML = HEROES.map((h) => `<img src="${img(h.art.front)}" alt="" width="450" height="650" loading="lazy">`).join('');
$('#f-slogan').textContent = BRAND.slogan;
$('#f-phone').textContent = BRAND.phone; $('#f-phone').href = BRAND.phoneHref;
$('#f-tg').href = BRAND.telegram; $('#f-max').href = BRAND.max;
$('#f-legal').innerHTML = BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('');
$('#f-copy').textContent = BRAND.copyright;

/* ---------------- Навигация ---------------- */
const nav = $('#nav'), menuBtn = $('#nav-menu');
menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('is-open'); menuBtn.setAttribute('aria-expanded', String(o)); menuBtn.textContent = o ? 'Закрыть' : 'Меню'; });
$('#nav-links').addEventListener('click', (e) => { if (e.target.closest('a') && nav.classList.contains('is-open')) menuBtn.click(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { menuBtn.click(); menuBtn.focus(); } });

/* ---------------- «Шлепок» плашек ---------------- */
const slapIO = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('is-in'); slapIO.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
for (const el of $$('.slap')) { if (reduced) el.classList.add('is-in'); else slapIO.observe(el); }

/* ---------------- Калькулятор ---------------- */
const q = { type: 'birthday', guests: 12, hours: 2, program: 'astro' };
const radios = (name, list, cur) => list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === cur ? ' checked' : ''}><span class="key">${t}</span></label>`).join('');
$('#k-type').innerHTML = radios('type', [['birthday', 'День рождения'], ['corporate', 'Корпоратив']], q.type);
$('#k-program').innerHTML = radios('program', PROGRAMS, q.program);
const gN = $('#guests-n'), gR = $('#guests-r'), hOut = $('#hours-out'), price = $('#t-price');
for (const el of [gN, gR]) { el.min = LIMITS.guests.min; el.max = LIMITS.guests.max; }
$('#tariffs').innerHTML = [['День рождения', TARIFFS.birthday, 'birthday'], ['Корпоратив', TARIFFS.corporate, 'corporate']].map(([t, list, k]) => list.map((x) => `<li data-k="${k}-${x.id}"><b>${x.name}</b><span>${t}. ${x.tagline}</span><strong>от ${rub(x.from)}</strong></li>`).join('')).join('');
let lastPrice = '';
function calc() {
  q.guests = clamp(Math.round(q.guests) || LIMITS.guests.min, LIMITS.guests.min, LIMITS.guests.max);
  q.hours = clamp(q.hours, LIMITS.hours.min, LIMITS.hours.max);
  const r = estimate(q);
  if (document.activeElement !== gN) gN.value = q.guests;
  gR.value = q.guests;
  hOut.textContent = `${q.hours} ${plural(q.hours, 'час', 'часа', 'часов')}`;
  $('#g-minus').disabled = q.guests <= LIMITS.guests.min; $('#g-plus').disabled = q.guests >= LIMITS.guests.max;
  $('#h-minus').disabled = q.hours <= LIMITS.hours.min; $('#h-plus').disabled = q.hours >= LIMITS.hours.max;
  $('#t-name').textContent = r.tariff.name;
  $('#t-tag').textContent = r.tariff.tagline;
  price.textContent = r.fromText;
  if (lastPrice && lastPrice !== r.fromText && !reduced) { price.classList.remove('bump'); void price.offsetWidth; price.classList.add('bump'); }
  lastPrice = r.fromText;
  $('#t-list').innerHTML = r.includes.map((t) => `<li>${t}</li>`).join('');
  $('#t-notes').innerHTML = r.notes.map((t) => `<li>${t}</li>`).join('');
  $('#t-send').href = r.messageUrl;
  for (const li of $$('#tariffs li')) { if (li.dataset.k === `${q.type}-${r.tariff.id}`) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current'); }
}
$('#t-phone').textContent = 'или ' + BRAND.phone; $('#t-phone').href = BRAND.phoneHref;
$('#pult').addEventListener('change', (e) => { if (e.target.name === 'type') q.type = e.target.value; if (e.target.name === 'program') q.program = e.target.value; calc(); });
gN.addEventListener('input', () => { const v = parseInt(gN.value, 10); if (v >= LIMITS.guests.min && v <= LIMITS.guests.max) { q.guests = v; calc(); } });
gN.addEventListener('blur', () => { q.guests = parseInt(gN.value, 10) || q.guests; calc(); gN.value = q.guests; });
gR.addEventListener('input', () => { q.guests = +gR.value; calc(); });
$('#g-minus').addEventListener('click', () => { q.guests -= q.guests > 30 ? 5 : 1; calc(); });
$('#g-plus').addEventListener('click', () => { q.guests += q.guests >= 30 ? 5 : 1; calc(); });
$('#h-minus').addEventListener('click', () => { q.hours--; calc(); });
$('#h-plus').addEventListener('click', () => { q.hours++; calc(); });
calc();

/* ---------------- Скролл-сцены ---------------- */
const stepsEl = $('#included'), stepEls = $$('.step'), countEl = $('#steps-count');
const deckEl = $('#deck'), cards = $$('.gcard'), navBtns = $$('#deck-nav button');
const marquee = $('#marquee'), links = $$('#nav-links a');
const sections = NAV.map(([id]) => document.getElementById(id));
let vh = innerHeight, navh = 64, stepsTop = 0, stepsRange = 1, deckTop = 0, deckRange = 1, lane = false, wide = true, tops = [], marqW = 1;
let stepF = -1, deckF = -1, deckIdx = -1, deckOn = false, curLink = -2;

function layout() {
  vh = innerHeight; navh = nav.offsetHeight;
  lane = innerWidth < 900; wide = innerWidth >= 1024;
  stepsTop = absTop(stepsEl) - navh; stepsRange = Math.max(1, stepsEl.offsetHeight - (vh - navh));
  deckTop = absTop(deckEl) - navh; deckRange = Math.max(1, deckEl.offsetHeight - (vh - navh));
  tops = sections.map((s) => absTop(s) - navh - vh * 0.35);
  marqW = marquee.scrollWidth / 4;
  setCamera();
  stepF = deckF = -1;
  refresh();
}

function stepsFrame(y) {
  if (reduced) return;
  const f = clamp((y - stepsTop) / (stepsRange * 0.92)) * (INCLUDED.length - 1);
  if (f === stepF) return;
  stepF = f;
  const now = Math.round(f);
  stepEls.forEach((el, i) => { el.classList.toggle('is-on', f >= i - 0.4); el.classList.toggle('is-now', i === now); });
  if (countEl.textContent !== String(now + 1)) countEl.textContent = now + 1;
}

// Колода: верхняя карта уезжает влево и возвращается под низ стопки
function deckFrame(y) {
  if (reduced) return;
  const p = clamp((y - deckTop) / deckRange);
  const f = p * (N - 1) * 0.999;
  const inView = y > deckTop - vh && y < deckTop + deckRange + vh;
  if (f === deckF && inView === deckOn) return;
  deckF = f; deckOn = inView;
  const idx = Math.floor(f), u = f - idx, k = easeInOut(clamp((u - 0.5) / 0.5));
  const off = lane ? 6 : 10;
  cards.forEach((c, i) => {
    const s = (i - idx + N) % N;
    let slot = s - k, ty = 0, rot = 0, z = 100 - s;
    if (s === 0 && k > 0) {
      // верхняя карта ныряет вниз за край сцены и не закрывает заголовок слева
      const a = k < 0.5 ? k / 0.5 : (1 - k) / 0.5;
      ty = a * 124; rot = -a * 10;
      slot = k < 0.5 ? 0 : (N - 1) * ((k - 0.5) / 0.5);
      z = k < 0.5 ? 100 : 0;
    }
    const d = Math.min(Math.max(slot, 0), 4);
    c.style.transform = `translate(${(d * off).toFixed(1)}px, ${(d * off).toFixed(1)}px) translateY(${ty.toFixed(1)}%) rotate(${(rot + (i % 2 ? 1 : -1) * Math.min(slot, 3) * 0.7).toFixed(2)}deg)`;
    c.style.zIndex = z;
  });
  const top = k > 0.5 ? Math.min(idx + 1, N - 1) : idx;
  if (top !== deckIdx || !inView) {
    deckIdx = top;
    navBtns.forEach((b, i) => { if (i === top) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    cards.forEach((c, i) => {
      const m = $('.gcard__media', c), v = $('video', m);
      if (i === top && inView) {
        if (!v) { const nv = document.createElement('video'); Object.assign(nv, { muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto', src: video(GAMES[i].video) }); nv.setAttribute('aria-hidden', 'true'); nv.poster = img(GAMES[i].img); nv.addEventListener('playing', () => nv.classList.add('is-on'), { once: true }); m.append(nv); nv.play().catch(() => {}); }
      } else if (v) v.remove();
    });
    if (!inView) deckIdx = -1;
  }
}
$('#deck-nav').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  scrollTo({ top: deckTop + (deckRange * +b.dataset.i) / (N - 1) + 2, behavior: reduced ? 'auto' : 'smooth' });
});

function frame(y) {
  let cur = -1;
  for (let i = 0; i < tops.length; i++) if (y >= tops[i]) cur = i;
  if (cur !== curLink) { curLink = cur; links.forEach((a, i) => { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  if (!reduced) marquee.style.transform = `translateX(${(-((y * 0.45) % marqW)).toFixed(1)}px)`;
  stepsFrame(y); deckFrame(y); heroFrame(y);
}

/* ---------------- Живые герои: одна сцена на весь экран, позиции берём с плашек ---------------- */
const canvas = $('#stage'), shadowBox = $('#hero-shadows');
const winEl = $('#window'), viewEl = $('#window-view'), floorEl = $('#window-floor'), plinthEl = $('#plinth'), navBox = $('#deck-nav'), totalEl = $('#total');
const CAM_D = 6, WORLD_H = 2 * CAM_D * Math.tan((13 * Math.PI) / 180);
let stage = null, ppu = 1, topId = 'cat';
const H = { a: null, b: null, c: null }, want = { b: false, c: false };

function setCamera() {
  if (!stage) return;
  Object.assign(stage.cam, { distance: CAM_D, y: WORLD_H / 2, lookY: WORLD_H / 2, x: 0 });
  stage.resize();
  ppu = canvas.clientHeight / WORLD_H;
}
function mkShadow() { const i = document.createElement('i'); shadowBox.append(i); return i; }
function place(h, o) {
  // o: {x, y, h, yaw, walk, lift} в пикселях экрана (x, y — точка под ногами)
  if (!h) return false;
  const vis = !!o && o.y - o.h < canvas.clientHeight + 10 && o.y > navh - 10 && o.h > 60;
  if (!vis) { if (h.visible) { h.visible = false; h.sh.style.display = 'none'; return true; } return false; }
  const lift = o.lift || 0;
  Object.assign(h, { visible: true, x: (o.x - canvas.clientWidth / 2) / ppu, y: (canvas.clientHeight - (o.y - lift)) / ppu, scale: o.h / ppu, yaw: o.yaw || 0, walk: o.walk || 0 });
  const w = o.h * 0.46 * (1 - Math.min(lift, 80) / 200), hh = o.h * 0.07;
  h.sh.style.cssText = `display:block;width:${w.toFixed(1)}px;height:${hh.toFixed(1)}px;transform:translate(${(o.x - w / 2).toFixed(1)}px,${(o.y - hh * 0.55).toFixed(1)}px)`;
  return true;
}
const stepAnchor = (i, h) => { const r = stepEls[i].getBoundingClientRect(); return lane ? { x: innerWidth - 60, y: r.bottom - 2 } : { x: r.right - h * 0.3, y: r.top + 3 }; };

function heroFrame(y) {
  if (!stage) return;
  let dirty = false;
  // герой А: окно на первом экране → ступени
  if (H.a) {
    const sh = lane ? clamp(vh * 0.2, 120, 150) : clamp(vh * 0.25, 170, 240);
    const T1 = stepsTop, T0 = T1 - vh * 0.72;
    const wr = viewEl.getBoundingClientRect(), fr = floorEl.getBoundingClientRect();
    const wa = { x: wr.left + wr.width * (lane ? 0.4 : 0.5), y: fr.top + fr.height * 0.42 };
    wa.h = Math.min(wr.height * 0.86, wa.y - wr.top - 10, wr.width * 1.5);
    let o;
    if (y <= T0) {
      o = { ...wa, yaw: -0.4 + (y / vh) * 1.6, walk: 0 };
    } else if (y < T1) {
      const t = (y - T0) / (T1 - T0), e = easeInOut(t), b = stepAnchor(0, sh);
      o = { x: lerp(wa.x, b.x, e), y: lerp(wa.y, b.y, e), h: lerp(wa.h, sh, e), lift: Math.sin(Math.PI * t) * 36, yaw: lerp(-0.4 + (T0 / vh) * 1.6, 0, e) - 1.15 * Math.sin(Math.PI * t), walk: t * 4 };
    } else {
      const n = INCLUDED.length, f = clamp((y - stepsTop) / (stepsRange * 0.92)) * (n - 1);
      const i = Math.min(Math.floor(f), n - 1), u = f - i, a = stepAnchor(i, sh);
      if (i >= n - 1 || u < 0.4) {
        o = { ...a, h: sh, yaw: 0.25 * Math.sin(f * 2.2), walk: i * 1.5 };
      } else {
        const kk = (u - 0.4) / 0.6, e = easeInOut(kk), b = stepAnchor(i + 1, sh);
        o = { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), h: sh, lift: Math.sin(Math.PI * kk) * (lane ? 14 : 30), yaw: (lane ? 0.5 : 1.1) * Math.sin(Math.PI * kk), walk: i * 1.5 + kk * 1.5 };
      }
    }
    dirty = place(H.a, o) || dirty;
  }
  // герой Б: тумба у колоды (только широкий экран)
  if (!H.b && !want.b && wide && y > deckTop - vh * 2) { want.b = true; addHero('alien').then((h) => { H.b = h; refresh(); }); }
  if (H.b) {
    let o = null;
    if (wide) {
      const r = plinthEl.getBoundingClientRect();
      if (r.top < vh && r.bottom > navh && r.width) {
        const room = r.top - navBox.getBoundingClientRect().bottom - 12, p = clamp((y - deckTop) / deckRange);
        o = { x: r.left + r.width / 2, y: r.top + 3, h: Math.min(room, vh * 0.34, 300), yaw: -0.35 + p * Math.PI * 4, walk: p * 6 };
      }
    }
    dirty = place(H.b, o) || dirty;
  }
  // герой В: стоит на плашке с ценой
  if (!H.c && !want.c && wide && y > absTop(totalEl) - vh * 2.5) { want.c = true; addHero('bunny').then((h) => { H.c = h; refresh(); }); }
  if (H.c) {
    let o = null;
    if (wide) {
      const r = totalEl.getBoundingClientRect();
      if (r.top < vh + 300 && r.bottom > navh) {
        const p = clamp((vh - r.top) / (vh + r.height));
        o = { x: r.right - 96, y: r.top + 6, h: clamp(vh * 0.26, 160, 230), yaw: lerp(-0.9, 0.7, p), walk: p * 2 };
      }
    }
    dirty = place(H.c, o) || dirty;
  }
  if (dirty) stage.touch();
}

async function addHero(id) {
  const h = await stage.add(id, { visible: false });
  h.sh = mkShadow();
  return h;
}
const pick = $('#window-pick'), nameEl = $('#window-name'), fallback = $('#window-fallback');
pick.innerHTML = HEROES.map((h) => `<button type="button" data-id="${h.id}" aria-pressed="${h.id === topId}" aria-label="${h.name}" title="${h.name}"><img src="${img(h.art.front)}" alt="" width="80" height="116"></button>`).join('');
pick.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || b.dataset.id === topId) return;
  topId = b.dataset.id;
  const hero = HEROES.find((h) => h.id === topId);
  for (const x of $$('button', pick)) x.setAttribute('aria-pressed', String(x === b));
  nameEl.textContent = hero.name;
  fallback.src = img(hero.art.pose); fallback.alt = hero.name + ', герой игры «Галактические каникулы»';
  if (!stage) return;
  const id = topId, next = await addHero(id);
  if (id !== topId) { stage.remove(next); next.sh.remove(); return; }
  if (H.a) { stage.remove(H.a); H.a.sh.remove(); }
  H.a = next; refresh();
});

async function initHeroes() {
  if (reduced) return;
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    stage = new HeroStage(canvas, { fov: 26, distance: CAM_D, shadow: false, dprMax: innerWidth > 1200 ? 1.5 : 2 });
    setCamera();
    onPalette((p) => stage.setRim(p.accent, 1.7));
    H.a = await addHero(topId);
    winEl.classList.add('is-3d');
    new ResizeObserver(() => { ppu = canvas.clientHeight / WORLD_H; refresh(); }).observe(canvas);
    refresh();
  } catch (err) {
    console.warn('3D-герои недоступны, остаётся картинка', err);
    root.classList.add('no3d'); stage = null;
  }
}

/* ---------------- Запуск ---------------- */
// на телефоне кнопка палитры стоит в шапке рядом с «Меню», чтобы не лежать поверх текста
initPalette({ fallback: 'oat', dock: [{ el: $('#nav'), before: $('#nav-menu'), media: '(max-width: 899px)' }] });
layout();
let lt = 0;
const relayout = () => { clearTimeout(lt); lt = setTimeout(layout, 120); };
addEventListener('resize', relayout);
addEventListener('load', layout);
new ResizeObserver(relayout).observe(document.body);
onScroll(frame);
initHeroes();
