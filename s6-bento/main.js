// ASTRO VR · стиль «Бенто». Контент из shared/data.js, цвета из палитры, две 3D-сцены на скролле.
import { BRAND, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, TARIFFS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, rub, dateRu } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { onScroll, clamp, lerp, map, easeOut, easeInOut, reduced, absTop, refresh } from '../shared/scroll.js';
import { initPalette, onPalette } from '../shared/palette.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const icon = (id, size = 20) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
const root = document.documentElement;
const narrow = matchMedia('(max-width: 760px)');

/* ---------------- Контент ---------------- */
$$('[data-fact]').forEach((el) => { el.textContent = FACTS[+el.dataset.fact][0]; });
$$('[data-fact-text]').forEach((el) => { el.textContent = FACTS[+el.dataset.factText][1]; });
$('#included').innerHTML = INCLUDED.map((t) => `<li>${icon('i-check')}<span>${esc(t)}</span></li>`).join('');
$('#clients').innerHTML = CLIENTS.map((t) => `<li>${esc(t)}</li>`).join('');

// ASTRO Games
$('#ag-lead').textContent = ASTRO_GAMES.lead;
$('#ag-facts').innerHTML = ASTRO_GAMES.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
$('#ag-formats').innerHTML = ASTRO_GAMES.formats.map(([k, v]) => `<div><h3 class="h-m">${esc(k)}</h3><p>${esc(v)}</p></div>`).join('');
const WORLD_ROLE = ['surface', 'strong', 'accent2', 'surface2', 'surface', 'accent'];
$('#worlds').innerHTML = ASTRO_GAMES.worlds.map((w, i) => {
  const kan = w.id === 'kanikuly';
  return `<article class="cell cell--${WORLD_ROLE[i]} world world--${'abcdef'[i]}">
    <div class="world__art"><img src="${img(w.img)}" alt="" width="1600" height="900" loading="lazy"></div>
    <div class="world__body">
      <p class="eyebrow">${w.no} · ${esc(w.genre)}</p>
      <h3 class="h-m">${esc(w.name)}</h3>
      <p>${esc(w.logline)}</p>
      <p class="world__meta">${w.facts.map(([k, v]) => `<span><b>${esc(k)}:</b> ${esc(v)}</span>`).join('')}</p>
    </div>
    ${kan ? `<a class="world__more" href="#kanikuly">Смотреть восемь игр</a>` : `<button class="world__more" type="button" aria-expanded="false" aria-controls="wp-${w.id}">Программа</button>
    <div class="world__program" id="wp-${w.id}" hidden>
      <h4 class="h-m">${esc(w.name)}: программа</h4>
      <ol>${w.program.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
      <button class="world__more" type="button" data-close>Закрыть</button>
    </div>`}
  </article>`;
}).join('');
$('#worlds').addEventListener('click', (e) => {
  const b = e.target.closest('button.world__more');
  if (!b) return;
  const cell = b.closest('.world'), panel = $('.world__program', cell), opener = $('button[aria-controls]', cell);
  const open = !b.hasAttribute('data-close');
  panel.hidden = !open;
  opener.setAttribute('aria-expanded', String(open));
  (open ? $('[data-close]', panel) : opener).focus();
});

// Майнкрафт
$('#mc-lead').textContent = MINECRAFT.lead;
const QUEST_ROLE = ['surface', 'surface2', 'strong', 'accent2', 'surface', 'surface', 'surface2'];
$('#quests').innerHTML = MINECRAFT.quests.map((q, i) => `<article class="cell cell--${QUEST_ROLE[i]} quest${i === 0 ? ' quest--big' : i > 4 ? ' quest--wide' : ''}">
    <div class="quest__art"><img src="${img(q.img)}" alt="" width="1600" height="900" loading="lazy"></div>
    <div class="quest__body">
      <p class="eyebrow">${esc(q.genre)}</p>
      <h3 class="h-m">${esc(q.name)}</h3>
      <p class="quest__text">${esc(q.logline)}</p>
      <p class="quest__meta"><span class="tag">${esc(q.players)} игроков</span><span class="tag">${esc(q.age)}</span><span class="tag">${esc(q.duration)}</span></p>
    </div>
  </article>`).join('') + `<div class="cell cell--accent modes__head arrowcell"><h3 class="h-l">И три режима на победу</h3><svg aria-hidden="true"><use href="#i-down"/></svg></div>`;
const MODE_ROLE = ['strong', 'surface', 'surface2'];
$('#modes').innerHTML = MINECRAFT.modes.map((m, i) => `<article class="cell cell--${MODE_ROLE[i]} mode">
    <div class="mode__art"><img src="${img(m.img)}" alt="" width="1200" height="675" loading="lazy"></div>
    <div class="mode__body">
      <p class="eyebrow">${esc(m.subtitle)} · ${esc(m.genre)}</p>
      <h3 class="h-m">${esc(m.name)}</h3>
      <p>${esc(m.logline)}</p>
      <dl><div><dt>Состав: </dt><dd>${esc(m.teams)}</dd></div><div><dt>Раунд: </dt><dd>${esc(m.round)}</dd></div></dl>
    </div>
  </article>`).join('');

// VR-игры (черновик)
$('#vr-lead').textContent = VR_GAMES.lead;
$('#vr-draft').textContent = VR_GAMES.draftNote;
$('#vr-list').innerHTML = VR_GAMES.list.map((g) => `<li><b>${esc(g.name)}</b><span>${esc(g.genre)}</span></li>`).join('');

// Товары
$('#pr-lead').textContent = PRODUCTS.lead;
const P_LAYOUT = [['5', 'surface'], ['3', 'surface2'], ['4', 'accent'], ['4', 'surface'], ['4', 'accent2'], ['6', 'surface2'], ['6', 'surface']];
let pi = 0;
$('#products-grid').insertAdjacentHTML('beforeend', PRODUCTS.groups.flatMap((g) => g.items.map((it) => {
  const [span, role] = P_LAYOUT[pi++ % P_LAYOUT.length];
  const ask = BRAND.telegram + '?text=' + encodeURIComponent('Здравствуйте. Подскажите цену: ' + it.name);
  return `<article class="cell cell--${role} product product--${span}${!it.img && g.id === 'event' ? ' product--half' : ''}">
    ${it.img ? `<div class="product__art"><img src="${img(it.img)}" alt="" width="1600" height="900" loading="lazy"></div>` : ''}
    <div class="product__text">
      <p class="product__group">${esc(g.name)}</p>
      <h3 class="h-m">${esc(it.name)}</h3>
      <p>${esc(it.text)}</p>
      <div class="product__foot"><span class="tag">${it.price ? rub(it.price) : esc(PRODUCTS.priceNote)}</span><a class="link" href="${ask}" target="_blank" rel="noopener">Узнать цену${icon('i-arrow', 16)}</a></div>
    </div>
  </article>`;
})).join(''));

// Статьи, агентствам, вопросы
const ART_ROLE = ['surface', 'strong', 'surface2', 'surface'];
$('#articles-grid').insertAdjacentHTML('beforeend', ARTICLES.map((a, i) => `<a class="cell cell--${ART_ROLE[i % 4]} article" href="${a.url}" target="_blank" rel="noopener">
    <time datetime="${a.date}">${dateRu(a.date)}</time>
    <h3 class="h-m">${esc(a.title)}</h3>
    <p>${esc(a.text)}</p>
    ${icon('i-arrow', 24)}
  </a>`).join('') + `<div class="cell cell--accent2 partners"><h3 class="h-m">${esc(PARTNERS.title)}</h3><p>${esc(PARTNERS.text)}</p><a class="link" href="${PARTNERS.url}" target="_blank" rel="noopener">Условия для агентств${icon('i-arrow', 16)}</a></div>`);
const FAQ_ROLE = ['surface', 'surface2', 'surface'];
$('#faq').innerHTML = FAQ.map(([q, a], i) => `<div class="cell cell--${FAQ_ROLE[i % 3]}"><h3 class="h-m">${esc(q)}</h3><p>${esc(a)}</p></div>`).join('');

// Подвал
$('#legal').innerHTML = BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
$('#copy').textContent = BRAND.copyright;
$('#max-link').href = BRAND.max;

/* ---------------- Навигация и трейлер ---------------- */
const nav = $('#nav'), menuBtn = $('.nav__menu');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Закрыть' : 'Меню';
});
$('#menu').addEventListener('click', (e) => { if (e.target.closest('a') && nav.classList.contains('is-open')) menuBtn.click(); });

const dlg = $('#trailer'), dlgVideo = $('video', dlg);
for (const b of $$('[data-trailer]')) b.addEventListener('click', () => {
  if (!dlgVideo.src) dlgVideo.src = video(KANIKULY.trailer.video);
  dlg.showModal();
  dlgVideo.play().catch(() => {});
});
$('.trailer__close').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => dlgVideo.pause());

/* ---------------- Калькулятор ---------------- */
const form = $('#calc-form'), guests = $('#guests');
const q = { type: 'birthday', guests: 12, hours: TARIFFS.minHours, program: PROGRAMS[0][0] };
$('#programs').innerHTML = PROGRAMS.map(([id, name], i) => `<label><input type="radio" name="program" value="${id}"${i ? '' : ' checked'}><span>${esc(name)}</span></label>`).join('');
$('#tariffs').innerHTML = ['birthday', 'corporate'].flatMap((t) => TARIFFS[t].map((x) => `<li data-id="${t}-${x.id}"><b>${esc(x.name)}</b><span>${t === 'birthday' ? 'День рождения' : 'Корпоратив'}. ${esc(x.tagline)}</span><em>от ${rub(x.from)}</em></li>`)).join('');
guests.min = LIMITS.guests.min; guests.max = LIMITS.guests.max;
function calc() {
  const r = estimate(q);
  $('#guests-out').textContent = q.guests;
  guests.style.setProperty('--fill', ((q.guests - LIMITS.guests.min) / (LIMITS.guests.max - LIMITS.guests.min)) * 100 + '%');
  $('#hours-out').textContent = `${q.hours} ${plural(q.hours, 'час', 'часа', 'часов')}`;
  $('[data-step="-1"]', form).disabled = q.hours <= LIMITS.hours.min;
  $('[data-step="1"]', form).disabled = q.hours >= LIMITS.hours.max;
  $('#res-name').textContent = r.tariff.name;
  $('#res-price').textContent = r.fromText;
  $('#res-sum').textContent = r.summary;
  $('#res-list').innerHTML = r.includes.map((t) => `<li>${icon('i-check')}<span>${esc(t)}</span></li>`).join('');
  $('#res-notes').innerHTML = r.notes.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#res-send').href = r.messageUrl;
  for (const li of $$('#tariffs li')) li.classList.toggle('is-on', li.dataset.id === `${q.type}-${r.tariff.id}`);
  fitNums();
}
form.addEventListener('input', (e) => {
  const t = e.target;
  if (t.name === 'type') q.type = t.value;
  if (t.name === 'program') q.program = t.value;
  if (t.name === 'guests') q.guests = +t.value;
  calc();
});
form.addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (!b) return;
  q.hours = clamp(q.hours + +b.dataset.step, LIMITS.hours.min, LIMITS.hours.max);
  calc();
});
calc();

/* ---------------- «Галактические каникулы»: контент сцены ---------------- */
const G = KANIKULY.games;
const kan = { sec: $('#kanikuly'), stage: $('.kan__stage'), lane: $('#kan-lane'), canvas: $('#stage-b'), video: $('#kan-video'), shown: -1, manual: 0, top: 0, span: 1, cx: [], W: 0, H: 0, hp: 0, by: 0, cw: 0 };
$('#kan-lead').textContent = KANIKULY.lead;
$('#kan-imgs').innerHTML = G.map((g) => `<img data-src="${img(g.img)}" alt="" width="1600" height="901">`).join('');
$('#kan-track').innerHTML = G.map((g, i) => `<li><button type="button" data-i="${i}" aria-label="Игра ${g.no}: ${esc(g.name)}"><b>${g.no}</b><span>${esc(g.name)}</span><img src="${img(g.thumb)}" alt="" width="800" height="451" loading="lazy"></button></li>`).join('');
kan.imgs = $$('#kan-imgs img');
kan.btns = $$('#kan-track button');
let videoTimer = 0;
function showGame(i) {
  if (i === kan.shown) return;
  kan.shown = i;
  const g = G[i];
  $('#kan-no').textContent = g.no;
  $('#kan-name').textContent = g.name;
  $('#kan-rule').textContent = g.rule;
  $('#kan-skill').textContent = g.skill;
  $('#kan-twist').textContent = g.twist;
  $('#kan-place').textContent = g.place;
  kan.imgs.forEach((im, k) => {
    if (Math.abs(k - i) <= 1 && !im.src) im.src = im.dataset.src;
    im.classList.toggle('is-on', k === i);
  });
  kan.btns.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  // короткий ролик игры поверх арта, когда игрок задержался на игре
  const v = kan.video;
  v.classList.remove('is-on');
  clearTimeout(videoTimer);
  if (!reduced) videoTimer = setTimeout(() => {
    v.src = video(g.video);
    v.play().then(() => { if (kan.shown === i) v.classList.add('is-on'); }).catch(() => {});
  }, 500);
}
$('#kan-track').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = +b.dataset.i;
  if (pinOK) scrollTo({ top: kan.top + kan.span * ((i + 0.3) / G.length) });
  else { kan.manual = i; kanFrame(scrollY); }
});

/* ---------------- Раскладка и кадры ---------------- */
const pinOK = !reduced;
const intro = { sec: $('#top'), stage: $('.intro__stage'), grid: $('#intro-grid'), slot: $('#hero-slot'), layer: $('#expander'), canvas: $('#stage-a'), tag: $('.expander__tag'), copy: $('.expander__copy'), names: $('#lineup-names'), tail: $('#intro-tail'), e: -1, top: 0, span: 1, W: 0, H: 0, rect: null, cells: [], line: [], slotPose: null, py: 0 };
const movers = $$('[data-m="move"]', intro.grid);
intro.names.innerHTML = HEROES.map((h) => `<li>${esc(h.name)}</li>`).join('');
const nameEls = $$('li', intro.names);
let navH = 64, vh = innerHeight, R = 24, ready3d = false, no3d = false;
let stag = [], sections = [];
const navLinks = $$('.nav__links a');

function relocate() {
  if (narrow.matches) intro.tail.prepend(...movers); else intro.grid.append(...movers);
}

// крупные цифры не должны вылезать из своих ячеек: уменьшаем кегль до ширины ячейки
function fitNums() {
  for (const el of $$('.num, .calc__price')) {
    el.style.fontSize = '';
    if (el.scrollWidth > el.clientWidth + 1) el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * (el.clientWidth / el.scrollWidth) * 0.98) + 'px';
  }
}

function layout() {
  relocate();
  fitNums();
  navH = nav.offsetHeight; vh = innerHeight;
  R = parseFloat(getComputedStyle(root).getPropertyValue('--r')) || 24;
  const mobile = narrow.matches;

  // сцена 1
  intro.sec.classList.toggle('is-pinned', pinOK && !no3d);
  const cells = $$(':scope > .cell', intro.grid).filter((c) => c !== intro.slot);
  for (const el of cells) { el.style.transform = ''; el.style.opacity = ''; }
  const sr = intro.stage.getBoundingClientRect(), r = intro.slot.getBoundingClientRect();
  const W = intro.W = sr.width, H = intro.H = sr.height;
  const rect = intro.rect = { l: r.left - sr.left, t: r.top - sr.top, w: r.width, h: r.height };
  intro.top = absTop(intro.sec) - navH;
  intro.span = Math.max(1, intro.sec.offsetHeight - intro.stage.offsetHeight);
  intro.cells = cells.map((el) => {
    const b = el.getBoundingClientRect();
    const cx = b.left + b.width / 2 - (r.left + r.width / 2), cy = b.top + b.height / 2 - (r.top + r.height / 2), d = Math.hypot(cx, cy) || 1;
    return { el, dx: cx / d, dy: cy / d };
  });
  intro.slotPose = { cx: rect.l + rect.w / 2, by: rect.t + rect.h * 0.96, hp: Math.min(rect.h * 0.84, rect.w * 1.75) };
  intro.line = HEROES.map((h, i) => mobile
    ? { cx: W * (i % 2 ? 0.73 : 0.27), by: H * (i < 2 ? 0.6 : 0.98), hp: Math.min(H * 0.3, 280) }
    : { cx: W * (0.5 + (i - 1.5) * Math.min(0.2, 300 / W)), by: H * 0.9, hp: Math.min(H * 0.54, 500) });
  intro.line.forEach((p, i) => {
    nameEls[i].style.left = p.cx + 'px';
    nameEls[i].style.top = (mobile ? p.by - p.hp - 36 : p.by + 12) + 'px';
  });
  intro.tag.style.left = rect.l + 12 + 'px';
  intro.tag.style.maxWidth = Math.max(120, rect.w - 24) + 'px';
  intro.tag.style.bottom = H - rect.t - rect.h + 12 + 'px';
  intro.e = -1;
  setCamA();

  // сцена 2
  kan.sec.classList.toggle('is-pinned', pinOK);
  kan.top = absTop(kan.sec) - navH;
  kan.span = Math.max(1, kan.sec.offsetHeight - kan.stage.offsetHeight);
  const lr = kan.lane.getBoundingClientRect();
  kan.W = lr.width; kan.H = lr.height;
  kan.cx = kan.btns.map((b) => { const br = b.getBoundingClientRect(); return br.left - lr.left + br.width / 2; });
  kan.hp = mobile ? kan.H - 34 : Math.min(kan.H - 88, 260);
  kan.by = kan.H - (mobile ? 6 : 12);
  kan.cw = Math.round(kan.hp * 1.5);
  Object.assign(kan.canvas.style, { width: kan.cw + 'px', right: 'auto' });
  setCamB();

  // появление ячеек со сдвигом по очереди
  for (const s of stag) { s.el.style.transform = ''; s.el.style.opacity = ''; }
  stag = reduced ? [] : $$('[data-stagger]').flatMap((g) => $$(':scope > .cell', g).map((el, i) => ({ el, top: absTop(el), k: i % 4, t: -1 })));

  sections = navLinks.map((a) => ({ a, top: absTop($(a.getAttribute('href'))) - navH - 80 }));
  root.classList.add('is-laid');
  refresh();
  frame(scrollY);
}

function frame(y) {
  introFrame(y);
  kanFrame(y);
  for (const s of stag) {
    const t = clamp((y + vh * 0.98 - s.top - s.k * 36) / (vh * 0.28));
    if (t === s.t) continue;
    s.t = t;
    if (t >= 1) { s.el.style.transform = ''; s.el.style.opacity = ''; }
    else { const u = easeOut(t); s.el.style.transform = `translateY(${((1 - u) * 56).toFixed(1)}px) scale(${(0.94 + 0.06 * u).toFixed(3)})`; s.el.style.opacity = u.toFixed(3); }
  }
  let cur = null;
  for (const s of sections) if (y >= s.top) cur = s;
  for (const s of sections) { if (s === cur) s.a.setAttribute('aria-current', 'true'); else s.a.removeAttribute('aria-current'); }
}

/* ---------------- Сцена 1: ячейка героя разрастается на весь экран ---------------- */
const TURN = Math.PI / 2 * 0.9;
let stageA = null, stageB = null, heroA = [], heroB = null;
const DIST = 1 / Math.tan((13 * Math.PI) / 180); // при таком расстоянии камера видит ровно 2 единицы по высоте

function setCamA() { if (stageA) { Object.assign(stageA.cam, { distance: DIST, y: 1, lookY: 1, x: 0 }); stageA.resize(); } }
function setCamB() { if (stageB) { Object.assign(stageB.cam, { distance: DIST, y: 1, lookY: 1, x: 0 }); stageB.resize(); } }
function place(h, W, H, cx, by, hp) { const ppu = H / 2; h.scale = hp / ppu; h.x = (cx - W / 2) / ppu; h.y = (H - by) / ppu; }

function introFrame(y) {
  const { W, H, rect } = intro;
  if (!rect) return;
  const p = pinOK && ready3d ? clamp((y - intro.top) / intro.span) : 0;
  const a = easeInOut(map(p, 0.08, 0.36)), b = easeInOut(map(p, 0.8, 0.98));
  const e = a * (1 - b);
  if (e !== intro.e) {
    intro.e = e;
    const k = 1 - e, push = Math.max(W, H) * 0.34;
    intro.layer.style.clipPath = `inset(${(rect.t * k).toFixed(1)}px ${((W - rect.l - rect.w) * k).toFixed(1)}px ${((H - rect.t - rect.h) * k).toFixed(1)}px ${(rect.l * k).toFixed(1)}px round ${(R * k).toFixed(1)}px)`;
    for (const c of intro.cells) {
      c.el.style.transform = e ? `translate(${(c.dx * e * push).toFixed(1)}px, ${(c.dy * e * push).toFixed(1)}px) scale(${(1 - 0.1 * e).toFixed(3)})` : '';
      c.el.style.opacity = e ? clamp(1 - e * 1.5).toFixed(3) : '';
    }
    intro.tag.style.opacity = clamp(1 - e * 4).toFixed(3);
    const show = clamp((e - 0.96) * 25).toFixed(3);
    intro.copy.style.opacity = show;
    intro.names.style.opacity = show;
  }
  if (!heroA.length) return;
  const spin = (i) => Math.PI * 2 * easeInOut(clamp(map(p, 0.42, 0.76) * 4 - i));
  // главный герой: из ячейки на своё место в строю и обратно
  const s = intro.slotPose, l0 = intro.line[0], c = heroA[0];
  place(c, W, H, lerp(s.cx, l0.cx, e), lerp(s.by, l0.by, e), lerp(s.hp, l0.hp, e));
  const rest = lerp(-0.3 + map(p, 0, 0.08) * 0.6 + intro.py * (1 - a), 0, a) + spin(0);
  c.yaw = b > 0 ? rest + TURN * Math.sin(Math.PI * b) * Math.sign(s.cx - l0.cx || 1) : rest + TURN * Math.sin(Math.PI * a) * Math.sign(l0.cx - s.cx || -1);
  c.walk = map(p, 0, 0.08) * 0.5 + a * 3 + b * 3;
  c.visible = true;
  // остальные трое входят справа и уходят туда же
  for (let i = 1; i < heroA.length; i++) {
    const h = heroA[i], li = intro.line[i];
    const ai = easeInOut(map(p, 0.12 + 0.04 * i, 0.36 + 0.03 * i)), bi = easeInOut(map(p, 0.8, 0.95));
    const ei = ai * (1 - bi);
    place(h, W, H, lerp(W + li.hp * 0.6, li.cx, ei), li.by, li.hp);
    h.yaw = spin(i) + (bi > 0 ? TURN * Math.sin(Math.PI * bi) : -TURN * Math.sin(Math.PI * ai));
    h.walk = (ai + bi) * (3 + i);
    h.visible = ei > 0.002 && e > 0.02;
  }
  stageA.touch();
}

/* ---------------- Сцена 2: герой шагает из ячейки в ячейку ---------------- */
function kanFrame(y) {
  const n = G.length;
  let i = kan.manual, u = 0, move = 0;
  if (pinOK) {
    const f = clamp((y - kan.top) / kan.span) * n;
    i = Math.min(n - 1, Math.floor(f)); u = f - i;
    move = i < n - 1 ? easeInOut(map(u, 0.66, 1)) : 0;
  }
  showGame(move > 0.5 ? i + 1 : i);
  if (!heroB || !kan.cx.length) return;
  const cx = lerp(kan.cx[i], kan.cx[Math.min(n - 1, i + 1)], move);
  kan.canvas.style.transform = `translateX(${(cx - kan.cw / 2).toFixed(1)}px)`;
  place(heroB, kan.cw, kan.H, kan.cw / 2, kan.by, kan.hp);
  heroB.y += Math.sin(clamp(u / 0.14) * Math.PI) * 0.07 * heroB.scale;
  heroB.yaw = lerp(-0.4, 0.3, clamp(u / 0.66)) * (1 - Math.sin(Math.PI * move)) + TURN * Math.sin(Math.PI * move);
  heroB.walk = i * 2 + move * 2;
  stageB.touch();
}

/* ---------------- Запуск 3D ---------------- */
function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }
let rim = null;
async function init3d() {
  if (!webgl()) { no3d = true; layout(); return; }
  try {
    const { HeroStage, preloadHero } = await import('../shared/hero3d.js');
    const opts = { fov: 26, dprMax: 2, shadow: '#000000', shadowOpacity: 0.26, rim: rim || undefined };
    stageA = new HeroStage(intro.canvas, opts);
    setCamA();
    heroA = [await stageA.add('cat', {})];
    ready3d = true;
    root.classList.add('has-3d');
    layout();
    // остальные герои нужны только для строя, вторая сцена — когда до неё доскроллят
    const rest = async () => { ['alien', 'octopus', 'bunny'].forEach((id) => preloadHero(id)); for (const id of ['alien', 'octopus', 'bunny']) { heroA.push(await stageA.add(id, { visible: false })); frame(scrollY); } };
    const io = new IntersectionObserver(async ([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      stageB = new HeroStage(kan.canvas, opts);
      if (rim) stageB.setRim(rim, 1.6);
      setCamB();
      heroB = await stageB.add('alien', {});
      root.classList.add('has-3d-b');
      frame(scrollY);
    }, { rootMargin: '150% 0px' });
    io.observe(kan.sec);
    await rest();
  } catch (err) {
    console.warn('3D не запустилось, остаются картинки героев', err);
    if (!ready3d) { no3d = true; layout(); }
  }
}

// кнопка палитры живёт в шапке: плавающая в углу закрывала плитки
initPalette({ fallback: 'oat', dock: [{ el: $('.nav__bar'), before: $('.nav__menu') }] });
onPalette((p) => {
  rim = p.accent2;
  if (stageA) stageA.setRim(rim, 1.6);
  if (stageB) stageB.setRim(rim, 1.6);
});

// герой в ячейке поворачивается за курсором, пока ячейка не раскрыта
if (!reduced && matchMedia('(hover: hover)').matches) {
  intro.stage.addEventListener('pointermove', (e) => {
    intro.py = clamp((e.clientX / innerWidth - 0.5) * 1.2, -0.6, 0.6);
    if (intro.e < 0.05) introFrame(scrollY);
  });
}

let rt = 0;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
narrow.addEventListener('change', layout);
// ширина ячеек с крупными цифрами могла измениться без смены высоты страницы (шрифт, режим без анимации)
let fitRaf = 0;
const numRO = new ResizeObserver(() => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitNums); });
for (const el of $$('.num, .calc__price')) numRO.observe(el.parentElement);
document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', fitNums);
// догрузились картинки и высота страницы изменилась: пересчитываем начало закреплённых сцен
let lastH = 0;
new ResizeObserver(() => {
  const h = document.documentElement.scrollHeight;
  if (Math.abs(h - lastH) < 2) return;
  lastH = h; clearTimeout(rt); rt = setTimeout(layout, 120);
}).observe(document.body);
addEventListener('load', () => {
  layout();
  // после первого экрана догружаем все арты, чтобы при переходе по якорю ячейки не стояли пустыми
  const warm = () => {
    for (const im of $$('img[loading="lazy"]')) im.loading = 'eager';
    for (const im of kan.imgs) if (!im.src) im.src = im.dataset.src;
  };
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 1500 }); else setTimeout(warm, 1200);
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
layout();
onScroll((y, h) => { vh = h; frame(y); });
init3d();
