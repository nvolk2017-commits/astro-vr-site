// v3-posters · «Афиши». Стопка афиш: верхняя откидывается на шарнире от верхнего края,
// герой афиши живёт в одной общей закреплённой 3D-сцене поверх стопки.
import {
  BRAND, FACTS, INCLUDED, CLIENTS, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS,
  TARIFFS, ARTICLES, PARTNERS, FAQ, img, video, rub, dateRu,
} from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, refresh, absTop, clamp, lerp, easeInOut, reduced } from '../shared/scroll.js';

const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const slot = (name) => $(`[data-slot="${name}"]`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TONE_BG = { lime: '#b7f03c', violet: '#3a17a5', yellow: '#ffc21a', teal: '#19c9b9', pink: '#ff8fcf', cream: '#f6ead9', night: '#1d0a4d' };

/* ---------------- Контент из shared/data.js ---------------- */
function render() {
  $$('[data-slot="cap"]').forEach((c, i) => {
    c.innerHTML = `<img src="${img(c.dataset.img)}" alt="${esc(c.dataset.alt)}" width="640" height="320"${i > 1 ? ' loading="lazy"' : ''}>`;
  });
  const pairs = (list) => list.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  const lis = (list) => list.map((t) => `<li>${esc(t)}</li>`).join('');

  slot('figures').innerHTML = FACTS.map(([v, k]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  slot('included').innerHTML = lis(INCLUDED);
  slot('included2').innerHTML = lis(INCLUDED);
  slot('clients').textContent = CLIENTS.join(', ');

  slot('ag-facts').innerHTML = pairs(ASTRO_GAMES.facts);
  slot('worlds').innerHTML = ASTRO_GAMES.worlds.map((w) => `
    <li class="index__row">
      <div><h4 class="index__name">${esc(w.name)}</h4><p class="index__genre">${esc(w.genre)}</p></div>
      <div class="index__text"><p>${esc(w.logline)}</p><p class="index__meta">${w.facts.map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(' · ')}</p></div>
      <div class="pill-img"><img src="${img(w.img)}" alt="" loading="lazy" width="440" height="220"></div>
    </li>`).join('');
  const formatArt = ['ag-arena.webp', 'ag-astro-format.webp'];
  slot('formats').innerHTML = ASTRO_GAMES.formats.map(([name, text], i) => `
    <div class="format">
      <div class="format__img"><img src="${img(formatArt[i])}" alt="" loading="lazy" width="960" height="540"></div>
      <h4 class="format__name">${esc(name)}</h4><p class="lead">${esc(text)}</p>
    </div>`).join('');

  slot('ka-facts').innerHTML = KANIKULY.facts.map(([v, k]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  slot('games').innerHTML = KANIKULY.games.map((g) => `
    <li class="game">
      <div class="game__media">
        <span class="game__no">${esc(g.no)}</span>
        <div class="pill-img"><video muted playsinline loop preload="none" data-poster="${img(g.img)}" src="${video(g.video)}" width="640" height="360" aria-label="Фрагмент игры «${esc(g.name)}»"></video></div>
      </div>
      <h4 class="game__name">${esc(g.name)}</h4>
      <p class="game__place">${esc(g.place)}</p>
      <p class="game__rule">${esc(g.rule)}</p>
      <p class="game__meta">${esc(g.skill)} · ${esc(g.twist)}</p>
    </li>`).join('');

  slot('mc-lead').textContent = MINECRAFT.lead.replace(/\.$/, '');
  slot('mc-facts').innerHTML = pairs(MINECRAFT.facts);
  slot('quests').innerHTML = MINECRAFT.quests.map((q) => `
    <li class="quest">
      <div class="pill-img"><img src="${img(q.img)}" alt="" loading="lazy" width="480" height="240"></div>
      <div><h4 class="quest__name">${esc(q.name)}</h4><p class="quest__genre">${esc(q.genre)}</p></div>
      <p class="quest__text">${esc(q.logline)}</p>
      <p class="quest__meta">${[q.players, q.age, q.duration].filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join('')}</p>
    </li>`).join('');
  slot('modes').innerHTML = MINECRAFT.modes.map((m) => `
    <li class="mode">
      <div class="mode__img"><img src="${img(m.img)}" alt="" loading="lazy" width="264" height="500"></div>
      <div>
        <h4 class="mode__name">${esc(m.name)}</h4>
        <p class="mode__sub">${esc(m.subtitle)} · ${esc(m.genre)}</p>
        <p>${esc(m.logline)}</p>
        <p class="mode__meta">${esc(m.round)}</p>
      </div>
    </li>`).join('');

  slot('vr-lead').textContent = VR_GAMES.lead.replace(/\.$/, '');
  const draft = slot('vr-draft');
  if (VR_GAMES.draft) draft.textContent = VR_GAMES.draftNote; else draft.remove();
  slot('vr-list').innerHTML = VR_GAMES.list.map((g) => `<li><span class="vr__name">${esc(g.name)}</span><span class="vr__genre">${esc(g.genre)}</span></li>`).join('');

  slot('pr-lead').textContent = PRODUCTS.lead.replace(/\.$/, '');
  slot('pr-note').textContent = `Цены уточняются: у каждой позиции пока стоит «${PRODUCTS.priceNote}»`;
  const group = (g) => `
    <section class="group">
      <h3 class="group__name">${esc(g.name)}</h3>
      <div class="group__items">${g.items.map((p) => `
        <article class="prod${p.img ? '' : ' prod--noimg'}">
          ${p.img ? `<div class="pill-img"><img src="${img(p.img)}" alt="" loading="lazy" width="400" height="200"></div>` : ''}
          <div class="prod__body"><h4 class="prod__name">${esc(p.name)}</h4><p>${esc(p.text)}</p></div>
          <span class="price">${p.price == null ? esc(PRODUCTS.priceNote) : esc(rub(p.price))}</span>
        </article>`).join('')}
      </div>
    </section>`;
  const groups = PRODUCTS.groups;
  slot('groups').innerHTML = groups.slice(0, 1).map(group).join('');
  slot('group-last').innerHTML = groups.slice(1).map(group).join('') + `
    <p class="lastgroup__cta">
      <a class="btn" href="${BRAND.telegram}" target="_blank" rel="noopener">Узнать цену в Telegram</a>
      <a class="link" href="${BRAND.phoneHref}">Позвонить: ${esc(BRAND.phone)}</a>
    </p>`;

  const kinds = { birthday: 'День рождения', corporate: 'Корпоратив' };
  slot('tariffs').innerHTML = Object.keys(kinds).map((type) => TARIFFS[type].map((t) => `
    <tr data-type="${type}" data-id="${t.id}">
      <th scope="row">${esc(t.name)}</th>
      <td class="tariffs__kind">${kinds[type]}. ${esc(t.tagline)}</td>
      <td>от ${esc(rub(t.from))}</td>
    </tr>`).join('')).join('');

  slot('articles').innerHTML = ARTICLES.map((a) => `
    <li class="article">
      <time class="article__date" datetime="${a.date}">${esc(dateRu(a.date).replace(/\s*г\.$/, ''))}</time>
      <div><h3 class="article__title"><a href="${a.url}" target="_blank" rel="noopener">${esc(a.title)}</a></h3><p class="article__text">${esc(a.text)}</p></div>
      <svg class="article__arrow" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 21 21 7M10 7h11v11"/></svg>
    </li>`).join('');
  slot('partners-title').textContent = PARTNERS.title;
  slot('partners-text').textContent = PARTNERS.text.replace(/\.$/, '');
  slot('partners-link').href = PARTNERS.url;
  slot('faq').innerHTML = FAQ.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');

  slot('max').href = BRAND.max;
  slot('legal').innerHTML = BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
  slot('copy').textContent = BRAND.copyright;
}
render();

/* ---------------- Гигантские надписи: каждая строка во всю ширину афиши ---------------- */
const giants = $$('.giant[data-fit]');
function fitAll() {
  for (const g of giants) {
    const panel = g.closest('.panel');
    const W = panel.clientWidth, pad = parseFloat(getComputedStyle(panel).paddingLeft);
    const fit = +g.dataset.fit || 1, maxH = (+g.dataset.maxh || 0.5) * innerHeight;
    const lines = $$('.line', g);
    const sizes = lines.map((l) => { l.style.fontSize = '100px'; l.style.marginLeft = '0'; return (100 * W * fit) / l.offsetWidth; });
    const total = sizes.reduce((a, b) => a + b, 0) * 0.86;
    const k = Math.min(1, maxH / total);
    lines.forEach((l, i) => {
      const w = W * fit * k;
      l.style.fontSize = (sizes[i] * k).toFixed(1) + 'px';
      l.style.marginLeft = (w > W - 2 * pad ? (W - w) / 2 - pad : 0).toFixed(1) + 'px';
    });
  }
}

/* ---------------- Раскладка стопки ---------------- */
const posters = $$('.poster');
const nav = $('#nav');
const themeMeta = $('meta[name="theme-color"]');
const narrow = matchMedia('(max-width: 820px)');
posters.forEach((p, i) => p.style.setProperty('--i', i));

let mode = 'flow', vh = innerHeight, F = 0, T = 0;
let holds = [], flips = [], segs = [], tones = [], no3d = false, lastY = scrollY;

function layout() {
  mode = reduced ? 'static' : narrow.matches ? 'flow' : 'flip';
  root.dataset.mode = mode;
  vh = innerHeight;
  F = mode === 'flip' ? vh : 0;
  T = mode === 'flip' ? Math.round(vh * 0.9) : mode === 'flow' ? Math.round(vh * 0.7) : 0;
  root.style.setProperty('--vh', vh + 'px');
  root.style.setProperty('--F', F + 'px');

  for (const h of holds) {
    h.el.style.height = '';
    Object.assign(h.panel.style, { position: '', top: '', transform: '', transformOrigin: '', clipPath: '', opacity: '' });
    h.panel.classList.remove('is-flipping', 'is-gone');
    h.panel.style.removeProperty('--shade');
    h.panel.style.removeProperty('--turn');
  }
  fitAll();

  holds = [];
  posters.forEach((poster, pi) => {
    for (const el of $$(':scope > .hold', poster)) {
      const panel = el.firstElementChild;
      const cover = panel.classList.contains('cover'), tail = panel.classList.contains('tail');
      const hero = !no3d && mode !== 'static' ? panel.dataset.hero : '';
      const pre = mode === 'flip' && cover && pi > 0 ? F : 0;
      const turn = hero ? T : 0;
      const post = mode === 'flip' && tail && pi < posters.length - 1 ? F : 0;
      holds.push({ el, panel, pi, cover, tail, hero, pre, turn, post, tone: poster.dataset.tone });
    }
  });
  for (const h of holds) {
    h.h = h.panel.offsetHeight;
    const extra = h.pre + h.turn + h.post;
    if (extra) {
      h.el.style.height = h.h + extra + 'px';
      h.panel.style.position = 'sticky';
      h.panel.style.top = Math.min(0, vh - h.h) + 'px';
    }
  }
  for (const h of holds) {
    h.top = absTop(h.el);
    h.pin = h.top + Math.max(0, h.h - vh);
  }

  flips = holds.filter((h) => h.post).map((h) => ({
    h, f0: h.pin + h.pre + h.turn, post: h.post, origin: Math.max(0, h.h - vh),
    next: holds.find((n) => n.pi === h.pi + 1), p: -1,
  }));

  // точки, где навигация берёт цвет следующей афиши
  tones = posters.map((poster, pi) => {
    if (pi === 0) return { at: -1, poster };
    const fl = flips.find((f) => f.h.pi === pi - 1);
    return { at: fl ? fl.f0 + fl.post * 0.5 : absTop(poster) - 40, poster };
  });

  segs = holds.filter((h) => h.hero).map((h) => {
    const first = h.pi === 0;
    const t1 = h.pin + h.pre;
    const t0 = first ? t1 : mode === 'flip' ? h.pin + h.pre * 0.4 : t1 - vh * 0.6;
    const t2 = t1 + h.turn;
    const flipsAway = h.post > 0;
    return { h, id: h.hero, t0, t1, t2, t3: t2 + (flipsAway ? h.post * 0.3 : vh * 0.6), rideIn: mode !== 'flip' && !first, rideOut: !flipsAway, entered: !first };
  });

  setCamera();
  refresh();
  frame(lastY);
}

/* ---------------- Кадр ---------------- */
function frame(y) {
  lastY = y;
  for (const f of flips) {
    const p = clamp((y - f.f0) / f.post);
    if (p === f.p) continue;
    f.p = p;
    const s = f.h.panel.style, n = f.next && f.next.panel;
    if (p <= 0 || p >= 0.999) {
      s.transform = ''; s.clipPath = ''; s.opacity = ''; s.removeProperty('--shade');
      f.h.panel.classList.remove('is-flipping');
      f.h.panel.classList.toggle('is-gone', p > 0);
      if (n) n.style.removeProperty('--shade');
    } else {
      const angle = 90 * (1 - (1 - p) * (1 - p));
      s.transformOrigin = `50% ${f.origin}px`;
      s.transform = `perspective(${Math.round(vh * 2.4)}px) rotateX(${angle.toFixed(2)}deg)`;
      s.clipPath = f.origin ? `inset(${f.origin}px 0 0 0)` : '';
      s.setProperty('--shade', (p * 0.3).toFixed(3));
      // у самого ребра лист виден тонкой полосой с нечитаемым текстом: на последней пятой части пути растворяем его
      s.opacity = p > 0.8 ? (1 - (p - 0.8) / 0.2).toFixed(3) : '';
      f.h.panel.classList.add('is-flipping');
      f.h.panel.classList.remove('is-gone');
      if (n) n.style.setProperty('--shade', ((1 - p) * 0.45).toFixed(3));
    }
  }

  let cur = tones[0];
  for (const t of tones) if (y >= t.at) cur = t;
  if (cur && nav.dataset.tone !== cur.poster.dataset.tone) {
    nav.dataset.tone = cur.poster.dataset.tone;
    if (themeMeta) themeMeta.content = TONE_BG[cur.poster.dataset.tone];
    const id = { kanikuly: 'astro-games', 'calc-poster': 'calc' }[cur.poster.id] || cur.poster.id;
    for (const a of $$('.nav__links a')) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
  }

  for (const s of segs) {
    const v = s.h.turn ? clamp((y - s.t1) / s.h.turn) : 0;
    if (v !== s.v) { s.v = v; s.h.panel.style.setProperty('--turn', v.toFixed(3)); }
  }
  heroFrame(y);
}

/* ---------------- Живые герои: одна сцена на всю страницу ---------------- */
const canvas = $('#stage');
const handles = {};
let stage = null, cam = null, rimTone = '', anyVisible = false;
const BASE_YAW = -0.3, STRIDE = 0.8;

function setCamera() {
  if (!stage) return;
  const mobile = mode === 'flow';
  const f = mobile ? 0.44 : 0.6;
  const t = Math.tan((13 * Math.PI) / 180);
  const d = 1 / (2 * t * f), H = 1 / f, halfW = (H / 2) * (innerWidth / innerHeight);
  cam = { H, x0: halfW * (mobile ? 0.4 : 0.5), xOff: halfW + 0.5 };
  Object.assign(stage.cam, { distance: d, y: H * 0.47, lookY: H * 0.46, x: 0 });
  stage.resize();
}

function heroFrame(y) {
  if (!stage || !cam) return;
  const on = {};
  let tone = '';
  for (const s of segs) {
    const h = handles[s.id];
    if (!h || y < s.t0 || y > s.t3) continue;
    const walk0 = s.entered ? (cam.x0 + cam.xOff) / STRIDE : 0;
    let x = cam.x0, yy = 0, yaw = BASE_YAW, walk = walk0;
    if (y < s.t1) {
      const u = (y - s.t0) / (s.t1 - s.t0);
      x = lerp(-cam.xOff, cam.x0, u);
      yaw = lerp(Math.PI / 2, BASE_YAW, easeInOut(clamp((u - 0.7) / 0.3)));
      walk = (x + cam.xOff) / STRIDE;
      if (s.rideIn) yy = -((s.t1 - y) / vh) * cam.H;
    } else if (y <= s.t2) {
      const v = s.h.turn ? (y - s.t1) / s.h.turn : 0;
      yaw = BASE_YAW + Math.PI * 2 * easeInOut(v);
      walk = walk0 + v * 2;
    } else {
      const w = (y - s.t2) / (s.t3 - s.t2);
      x = lerp(cam.x0, cam.xOff, w);
      yaw = lerp(BASE_YAW, Math.PI / 2, easeInOut(clamp(w / 0.25)));
      walk = walk0 + 2 + (x - cam.x0) / STRIDE;
      if (s.rideOut) yy = ((y - s.t2) / vh) * cam.H;
    }
    Object.assign(h, { x, y: yy, yaw, walk, visible: true });
    on[s.id] = true;
    tone = s.h.tone;
  }
  let changed = false;
  for (const id in handles) {
    const vis = !!on[id];
    if (handles[id].visible !== vis) { handles[id].visible = vis; changed = true; }
    if (vis) changed = true;
  }
  if (tone && tone !== rimTone) { rimTone = tone; stage.setRim(TONE_BG[tone], 1.6); }
  if (changed || anyVisible) stage.touch();
  anyVisible = Object.keys(on).length > 0;
}

async function initHeroes() {
  if (mode === 'static') return;
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    stage = new HeroStage(canvas, { dprMax: 1.5, shadow: false });
  } catch (e) {
    stage = null; no3d = true; root.classList.add('no3d');
    layout();
    return;
  }
  setCamera();
  for (const id of ['cat', 'octopus', 'alien', 'bunny']) {
    try {
      handles[id] = await stage.add(id, { visible: false });
      for (const h of holds) if (h.hero === id) h.panel.classList.add('is-3d');
      heroFrame(lastY);
    } catch (e) { /* герой не загрузился: на его афише остаётся вырезанный маскот */ }
  }
}

/* ---------------- Калькулятор ---------------- */
function initCalc() {
  const form = $('#calc-form');
  const guests = $('#guests'), guestsOut = $('#guests-out'), hoursOut = $('#hours-out');
  const steps = $$('.stepper button', form);
  const out = (k) => $(`[data-out="${k}"]`);
  const state = { type: 'birthday', guests: 12, hours: TARIFFS.minHours, program: 'astro' };

  function update() {
    state.type = form.elements.type.value;
    state.program = form.elements.program.value;
    const max = state.type === 'birthday' ? 60 : LIMITS.guests.max;
    if (+guests.max !== max) { guests.max = max; if (+guests.value > max) guests.value = max; }
    state.guests = +guests.value;
    guestsOut.textContent = state.guests;
    hoursOut.textContent = `${state.hours} ${plural(state.hours, 'час', 'часа', 'часов')}`;
    steps[0].disabled = state.hours <= LIMITS.hours.min;
    steps[1].disabled = state.hours >= LIMITS.hours.max;

    const r = estimate(state);
    out('name').textContent = r.tariff.name;
    out('price').textContent = r.fromText;
    out('summary').textContent = r.summary;
    out('features').innerHTML = r.includes.map((t) => `<li>${esc(t)}</li>`).join('');
    out('notes').innerHTML = r.notes.map((t) => `<li>${esc(t)}</li>`).join('');
    out('send').href = r.messageUrl;
    for (const tr of $$('.tariffs tr')) tr.classList.toggle('is-on', tr.dataset.type === state.type && tr.dataset.id === r.tariff.id);
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  for (const b of steps) b.addEventListener('click', () => { state.hours = clamp(state.hours + +b.dataset.step, LIMITS.hours.min, LIMITS.hours.max); update(); });
  update();
}

/* ---------------- Меню, видео, якоря ---------------- */
function initMenu() {
  const btn = $('.nav__menu'), menu = $('#menu');
  const set = (open) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Закрыть' : 'Меню'; };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
  narrow.addEventListener('change', () => set(false));
}

function initVideos() {
  // обложки роликов подгружаем только рядом с экраном
  const vids = $$('video[data-poster]');
  if (!('IntersectionObserver' in window)) { vids.forEach((v) => { v.poster = v.dataset.poster; }); return; }
  const pio = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; pio.unobserve(e.target); }
  }, { rootMargin: '100% 0px' });
  vids.forEach((v) => pio.observe(v));
  if (reduced) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
    }
  }, { threshold: 0.55 });
  $$('.game video').forEach((v) => io.observe(v));
}

// Клавиатура: если фокус попал на афишу, которая ещё лежит под верхним листом, докручиваем до неё
document.addEventListener('focusin', (e) => {
  if (mode !== 'flip') return;
  const h = holds.find((x) => x.pre && x.panel.contains(e.target));
  if (!h) return;
  requestAnimationFrame(() => {
    const want = h.pin + h.pre;
    if (scrollY < want - 2 && scrollY > h.top - vh) scrollTo(0, want);
  });
});

initCalc();
initMenu();
initVideos();
layout();
onScroll((y) => frame(y));
initHeroes();

let rw = innerWidth, rh = innerHeight, timer = 0;
addEventListener('resize', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (innerWidth === rw && mode !== 'flip' && Math.abs(innerHeight - rh) < 120) return;
    rw = innerWidth; rh = innerHeight;
    layout();
  }, 140);
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
addEventListener('load', () => {
  layout();
  if (location.hash.length > 1) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
});
