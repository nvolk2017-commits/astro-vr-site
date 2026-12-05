// v2-trailer «Трейлер»: страница-ролик. Скролл листает кадры, герои выходят в ряд, игры едут киноплёнкой.
import { BRAND, NAV, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, dateRu } from '../shared/data.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import { clamp, lerp, map, easeOut, easeInOut, reduced, onScroll, refresh, viewProgress, absTop } from '../shared/scroll.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad2 = (n) => String(n).padStart(2, '0');
const root = document.documentElement;
if (reduced) root.classList.add('rm');
const small = () => innerWidth < 800;
const pinP = (el, y, vh) => { const h = el.offsetHeight - vh; return h <= 0 ? 0 : clamp((y - absTop(el)) / h); };
const enterP = (el, y, vh) => clamp((y + vh - absTop(el)) / vh);
const ARROW = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>';

/* ---------- Контент из data.js ---------- */
$('#reelFacts').innerHTML = FACTS.map(([k, v]) => `<li><b>${esc(k)}</b> ${esc(v)}</li>`).join('');
$('#castNames').innerHTML = HEROES.map((h) => `<li><i style="background:${h.color}"></i>${esc(h.name)}</li>`).join('');
$('#agLead').textContent = ASTRO_GAMES.lead;
const spec = (rows) => rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
$('#agFacts').innerHTML = spec(ASTRO_GAMES.facts);
$('#kanLead').textContent = KANIKULY.lead;
$('#formats').innerHTML = [...ASTRO_GAMES.formats, ...ASTRO_GAMES.facts.slice(2)].map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('');

$('#filmSegs').innerHTML = KANIKULY.games.map(() => '<i></i>').join('');
$('#filmTrack').innerHTML = KANIKULY.games.map((g) => `
  <li class="shot">
    <div class="shot__frame">
      <span class="shot__no">${esc(g.no)}</span>
      <video muted playsinline loop preload="none" width="960" height="540" poster="${img(g.thumb)}" src="${video(g.video)}" aria-label="Фрагмент игры «${esc(g.name)}»"></video>
    </div>
    <div class="shot__body">
      <h3>${esc(g.name)}</h3>
      <p class="shot__meta">${esc(g.place)} · ${esc(g.skill)}</p>
      <p class="shot__rule">${esc(g.rule)}</p>
      <p class="shot__twist"><b>Поворот:</b> ${esc(g.twist)}</p>
    </div>
  </li>`).join('');

$('#worldsList').innerHTML = ASTRO_GAMES.worlds.map((w, i) => `
  <li data-i="${i}" tabindex="0"${i === 0 ? ' class="is-on"' : ''}>
    <h3>${esc(w.name)} <small>${esc(w.genre)}</small></h3>
    <p>${esc(w.logline)}</p>
    <div class="worlds__meta">${w.facts.map(([k, v]) => `<span>${esc(k)}: ${esc(v)}</span>`).join('')}</div>
    <img src="${img(w.img)}" alt="Мир «${esc(w.name)}»" width="1600" height="900" loading="lazy">
  </li>`).join('');

$('#mcLead').textContent = MINECRAFT.lead;
$('#mcFacts').innerHTML = spec(MINECRAFT.facts);
$('#mcWall').innerHTML = MINECRAFT.quests.map((q, i) => `
  <article class="quest${i === 0 ? ' quest--big' : ''}">
    <img src="${img(q.img)}" alt="Квест «${esc(q.name)}»" width="1600" height="900" loading="lazy">
    <div class="quest__body">
      <h3>${esc(q.name)}</h3>
      <div class="quest__meta">${esc(q.genre)} · ${esc(q.age)} · ${esc(q.duration)}</div>
      <p>${esc(q.logline)}</p>
    </div>
  </article>`).join('') + `
  <div class="modes">
    <h3>Три соревновательных режима</h3>
    <ul>${MINECRAFT.modes.map((m) => `<li><b>${esc(m.name)}. ${esc(m.subtitle)}</b><span>${esc(m.round)}</span><small>${esc(m.genre)}. ${esc(m.teams)}</small></li>`).join('')}</ul>
  </div>`;

$('#vrLead').textContent = VR_GAMES.lead;
if (VR_GAMES.draft) $('#vrDraft').textContent = VR_GAMES.draftNote; else $('#vrDraft').remove();
$('#vrRoll').innerHTML = VR_GAMES.list.map((g) => `<div><dt>${esc(g.genre)}</dt><dd>${esc(g.name)}</dd></div>`).join('');

$('#goodsLead').textContent = PRODUCTS.lead;
$('#goodsGroups').innerHTML = PRODUCTS.groups.map((g) => `
  <div class="goods__group">
    <h3>${esc(g.name)}</h3>
    <ul class="goods__items">${g.items.map((it) => `
      <li>
        <div>
          <h4>${esc(it.name)}</h4>
          <p>${esc(it.text)}</p>
          <span class="goods__price">${esc(it.price == null ? PRODUCTS.priceNote : it.price)}</span>
        </div>
        ${it.img ? `<img src="${img(it.img)}" alt="" width="400" height="248" loading="lazy">` : ''}
      </li>`).join('')}
    </ul>
  </div>`).join('');

$('#newsList').innerHTML = ARTICLES.map((a) => `
  <li><a href="${a.url}" target="_blank" rel="noopener">
    <time datetime="${a.date}">${dateRu(a.date)}</time>
    <div><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></div>
    ${ARROW}
  </a></li>`).join('');
$('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}${PLUS}</summary><p>${esc(a)}</p></details>`).join('');
$('#partner').innerHTML = `<h3>${esc(PARTNERS.title)}</h3><p>${esc(PARTNERS.text)}</p><a class="btn btn--lime" href="${PARTNERS.url}" target="_blank" rel="noopener">Условия сотрудничества</a>`;
$('#clients').innerHTML = `<b>Клиенты:</b> ${CLIENTS.map(esc).join(', ')}`;
$('#footContacts').innerHTML = `<li><a href="${BRAND.phoneHref}">${BRAND.phone}</a></li><li><a href="${BRAND.telegram}" target="_blank" rel="noopener">Telegram</a></li><li><a href="${BRAND.max}" target="_blank" rel="noopener">MAX</a></li>`;
$('#footLegal').innerHTML = BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
$('#footCopy').textContent = BRAND.copyright;

/* ---------- Кольца: плоский объём, три тона одного цвета и блик ---------- */
const TONES = { lime: ['#86c41a', '#b7f03c', '#e1ff9c'], sun: ['#e09a00', '#ffc21a', '#ffe58f'], pink: ['#e866ae', '#ff8fcf', '#ffd3ec'] };
const ringSvg = ([lo, base, hi]) => `<svg viewBox="0 0 1000 400" fill="none" aria-hidden="true">
  <ellipse cx="500" cy="204" rx="474" ry="166" stroke="${lo}" stroke-width="30"/>
  <ellipse cx="500" cy="198" rx="474" ry="166" stroke="${base}" stroke-width="24"/>
  <ellipse cx="500" cy="192" rx="474" ry="166" stroke="${hi}" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="14 36 5 45" stroke-dashoffset="-56"/>
</svg>`;
for (const box of $$('[data-rings]')) box.innerHTML = Object.entries(TONES).map(([k, t]) => `<div class="ring ring--${k}">${ringSvg(t)}</div>`).join('');

/* ---------- Навигация ---------- */
const menu = $('#menu'), menuBtn = $('.nav__menu');
const setMenu = (open) => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); };
menuBtn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
const navLinks = $$('.nav__links a');
const navTargets = NAV.map(([id]) => document.getElementById(id));

/* ---------- 1. Покадровый трейлер ---------- */
const reelEl = $('#top'), reelPin = $('.reel__pin'), cv = $('#reel'), ctx = cv.getContext('2d');
const third = $('#third'), reelEnd = $('#reelEnd'), tcNow = $('#tcNow'), tcPos = $('#tcPos'), tcBuf = $('#tcBuf');
const N = 144;
const frames = new Array(N), ready = new Uint8Array(N);
let want = 0, drawn = -1, band = false, nReady = 0, nQueued = 0;
const frameUrl = (i) => new URL(`../shared/frames/f${String(i + 1).padStart(3, '0')}.webp`, import.meta.url).href;

function nearest(i) {
  for (let d = 0; d < N; d++) {
    if (i - d >= 0 && ready[i - d]) return i - d;
    if (i + d < N && ready[i + d]) return i + d;
  }
  return -1;
}
let bandK = 0.75;
function paint(force) {
  const i = nearest(want);
  if (i < 0 || (i === drawn && !force)) return;
  drawn = i;
  const im = frames[i], W = cv.width, H = cv.height, iw = im.naturalWidth, ih = im.naturalHeight;
  const s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
  if (band) {
    // узкий экран: сверху резкий кадр (середина кадра, высота bandK от ширины), под ним тот же кадр приглушённым фоном
    ctx.fillStyle = '#150639'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.38; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); ctx.globalAlpha = 1;
    const bh = W * bandK, sw = ih / bandK;
    ctx.drawImage(im, (iw - sw) / 2, 0, sw, ih, 0, 0, W, bh);
  } else {
    ctx.drawImage(im, (W - w) / 2, (H - h) * 0.4, w, h);
  }
}
function sizeReel() {
  const cw = cv.clientWidth, ch = cv.clientHeight;
  if (!cw || !ch) return;
  const dpr = Math.min(devicePixelRatio || 1, cw < 800 ? 2 : 1.5);
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  band = cw / ch < 1.15;
  // на высоком телефоне кадр чуть выше 4:3; больше нельзя: срежется титр ролика и не поместятся таймкод с текстом
  bandK = clamp((ch - 440) / cw, 0.75, 0.82);
  reelEl.classList.toggle('is-band', band);
  if (band) reelPin.style.setProperty('--band-bottom', Math.round(cv.offsetTop + cw * bandK) + 'px');
  paint(true);
}
function loadFrame(i, tries = 2) {
  return new Promise((done) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { frames[i] = im; ready[i] = 1; nReady++; tcBuf.style.transform = `scaleX(${nReady / nQueued})`; if (Math.abs(i - want) <= Math.abs(drawn - want) || drawn < 0) paint(); done(); };
    im.onerror = () => { if (tries > 0) setTimeout(() => loadFrame(i, tries - 1).then(done), 700); else done(); };
    im.src = frameUrl(i);
  });
}
async function loadReel() {
  await loadFrame(0);
  if (reduced) return;
  // сначала редкая сетка кадров, чтобы листать можно было сразу, потом заполняем промежутки
  const step = small() ? 2 : 1, order = [], seen = new Set([0]);
  for (const k of [24, 12, 6, 3, 2, 1]) for (let i = 0; i < N; i += k) if (i % step === 0 && !seen.has(i)) { seen.add(i); order.push(i); }
  nQueued = order.length + 1; nReady = 1;
  let next = 0;
  const worker = async () => { while (next < order.length) await loadFrame(order[next++]); };
  await Promise.all(Array.from({ length: 4 }, worker));
}
nQueued = 1;
new ResizeObserver(sizeReel).observe(cv);
sizeReel();
const reelLoaded = loadReel();

/* ---------- 2. Герои: выходят справа в ряд и поворачиваются к зрителю ---------- */
const castEl = $('#heroes'), castPin = $('.cast__pin'), castCv = $('#cast'), nameEls = $$('#castNames li');
const TAN = Math.tan((26 / 2) * Math.PI / 180);
const STRIDE = 1.15, END_PHASE = 0;
let stage = null, cast = [], lay = null, castP = 0;

function layoutCast() {
  const W = castPin.clientWidth, H = castPin.clientHeight, aspect = W / H, narrow = W < 720;
  // на телефоне герои стоят плотнее и в шахматном порядке по глубине, иначе четверо в ряд выходят мелкими
  const gap = narrow ? 0.37 : 0.72, span = 3 * gap + (narrow ? 0.46 : 0.6);
  const d = Math.max(narrow ? 5 : 4.4, span / (2 * TAN * aspect * (narrow ? 0.97 : 0.8)));
  const visH = 2 * TAN * d, feet = narrow ? 0.72 : 0.84;
  const lookY = (feet - 0.5) * visH, camY = lookY + 0.1;
  lay = { W, H, aspect, narrow, gap, d, visH, visW: visH * aspect, lookY, camY, xs: HEROES.map((_, i) => (i - 1.5) * gap) };
  // подписи под ногами: проецируем точку пола через конечное положение камеры
  const fy = lookY - camY, fz = -d, fl = Math.hypot(fy, fz);
  lay.xs.forEach((x, i) => {
    const ry = -camY, rz = -d;
    const depth = (ry * fy + rz * fz) / fl, up = (ry * -fz + rz * fy) / fl;
    const sx = x / (depth * TAN * aspect), sy = up / (depth * TAN);
    const el = nameEls[i];
    el.style.left = ((0.5 + sx / 2) * W).toFixed(1) + 'px';
    el.style.top = ((0.5 - sy / 2) * H + (narrow ? 16 + (i % 2) * 40 : 20)).toFixed(1) + 'px';
  });
  poseCast();
}
function poseCast() {
  if (!lay) return;
  const p = reduced ? 1 : castP;
  castPin.style.setProperty('--p', p.toFixed(4));
  nameEls.forEach((el, i) => {
    const o = map(p, 0.76 + i * 0.025, 0.84 + i * 0.025);
    el.style.opacity = o.toFixed(3);
    el.style.transform = `translate(-50%, ${((1 - o) * 12).toFixed(1)}px)`;
  });
  if (!stage) return;
  const dolly = lerp(1.12, 1, easeOut(map(p, 0, 0.7)));
  Object.assign(stage.cam, { distance: lay.d * dolly, y: lay.camY, lookY: lay.lookY, x: 0 });
  const travel = lay.visW * 1.12 + 0.9;
  cast.forEach((h, i) => {
    const t0 = 0.03 + i * 0.07, k = clamp((p - t0) / 0.4);
    const left = (1 - k) * travel;
    h.x = lay.xs[i] + left;
    h.z = lay.narrow ? (i % 2 ? -0.32 : 0.12) : 0;
    h.walk = END_PHASE - left * STRIDE;
    h.yaw = lerp(-Math.PI / 2, 0, easeInOut(clamp((p - t0 - 0.4) / 0.09)));
    h.y = Math.sin(clamp((p - t0 - 0.4) / 0.09) * Math.PI) * 0.035;
  });
  stage.touch();
}
let castStarted = false;
async function startCast() {
  if (castStarted) return;
  castStarted = true;
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    const st = new HeroStage(castCv, { rim: 0xb7f03c, shadow: '#160740', shadowOpacity: 0.55, dprMax: small() ? 1.5 : 2 });
    const hs = [];
    for (const h of HEROES) hs.push(await st.add(h.id, { x: 99 }));
    stage = st; cast = hs;
    layoutCast();
  } catch (e) { castCv.hidden = true; }
}
new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); startCast(); } }, { rootMargin: '250% 0px' }).observe(castEl);
reelLoaded.then(() => setTimeout(startCast, 400));
new ResizeObserver(layoutCast).observe(castPin);

/* ---------- 3. Трейлер целиком ---------- */
const player = $('#trailer'), tv = $('#trailerVideo');
tv.poster = img(KANIKULY.trailer.poster);
function playTrailer() {
  if (!tv.src) tv.src = video(KANIKULY.trailer.video);
  tv.controls = true; tv.muted = false;
  player.classList.add('is-playing');
  tv.play().catch(() => {});
  tv.focus({ preventScroll: true });
}
$('#trailerPlay').addEventListener('click', playTrailer);
for (const a of $$('[data-play-trailer]')) a.addEventListener('click', (e) => {
  e.preventDefault();
  player.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  playTrailer();
});

/* ---------- 4 и 6. Склейки ---------- */
const cut8 = $('#cut8'), cut30 = $('#cut30');
function cuts(y, vh) {
  if (reduced) return;
  let e = enterP(cut8, y, vh), p = pinP(cut8, y, vh), s = cut8.style;
  s.setProperty('--a', (map(e, 0.35, 1) * 0.3 + easeInOut(map(p, 0, 0.32)) * 0.7).toFixed(4));
  s.setProperty('--b', easeOut(map(p, 0.02, 0.5)).toFixed(4));
  s.setProperty('--c', easeOut(map(p, 0.36, 0.56)).toFixed(4));
  e = enterP(cut30, y, vh); p = pinP(cut30, y, vh); s = cut30.style;
  s.setProperty('--a', easeOut(map(e, 0.15, 0.95)).toFixed(4));
  s.setProperty('--b', easeOut(map(p, 0, 0.3)).toFixed(4));
  s.setProperty('--c', easeInOut(map(p, 0.06, 0.42)).toFixed(4));
  s.setProperty('--d', easeOut(map(p, 0.34, 0.54)).toFixed(4));
}

/* ---------- 5. Киноплёнка ---------- */
const film = $('#film'), filmVp = $('#filmViewport'), track = $('#filmTrack'), filmNow = $('#filmNow');
const segs = $$('#filmSegs i'), shots = $$('.shot', track);
let filmDist = 0, swipe = false, filmIdx = -1;
function sizeFilm() {
  swipe = reduced || small();
  film.classList.toggle('is-swipe', swipe);
  if (swipe) { film.style.height = ''; track.style.transform = ''; filmDist = 0; }
  else {
    filmDist = Math.max(0, track.scrollWidth - filmVp.clientWidth);
    film.style.height = `calc(100svh + ${Math.round(filmDist)}px)`;
  }
  refresh();
}
function setFilmIdx(i) {
  if (i === filmIdx) return;
  filmIdx = i;
  filmNow.textContent = pad2(i + 1);
  segs.forEach((s, k) => s.classList.toggle('is-on', k <= i));
}
function filmCenterIdx(offset) {
  const mid = offset + filmVp.clientWidth / 2;
  let best = 0, bd = 1e9;
  shots.forEach((s, i) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
  return best;
}
filmVp.addEventListener('scroll', () => { if (swipe) setFilmIdx(filmCenterIdx(filmVp.scrollLeft)); }, { passive: true });
new ResizeObserver(sizeFilm).observe(track);
addEventListener('resize', sizeFilm);
sizeFilm(); setFilmIdx(0);
if (!reduced) {
  const vio = new IntersectionObserver((es) => {
    for (const e of es) {
      const v = e.target;
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }
  }, { threshold: 0.5 });
  for (const v of $$('video', track)) vio.observe(v);
}

/* ---------- 7. Миры ---------- */
const worldRows = $$('#worldsList li'), worldsView = $('#worldsView');
worldsView.insertAdjacentHTML('beforeend', '<img alt="" width="1600" height="900" src="' + img(ASTRO_GAMES.worlds[0].img) + '">');
const viewImgs = $$('img', worldsView);
let viewTop = 0;
function setWorld(i) {
  if (worldRows[i].classList.contains('is-on')) return;
  worldRows.forEach((r, k) => r.classList.toggle('is-on', k === i));
  const nextImg = viewImgs[1 - viewTop];
  nextImg.src = img(ASTRO_GAMES.worlds[i].img);
  nextImg.classList.add('is-on'); viewImgs[viewTop].classList.remove('is-on');
  viewTop = 1 - viewTop;
}
worldRows.forEach((r, i) => { for (const ev of ['mouseenter', 'focus', 'click']) r.addEventListener(ev, () => setWorld(i)); });

/* ---------- 11. Калькулятор ---------- */
const form = $('#calcForm'), guests = $('#guests'), out = $('#calcResult');
$('#programs').outerHTML = PROGRAMS.map(([id, name], i) => `<label><input type="radio" name="program" value="${id}"${i === 0 ? ' checked' : ''}><span>${esc(name)}</span></label>`).join('');
const state = { type: 'birthday', guests: 12, hours: LIMITS.hours.min, program: PROGRAMS[0][0] };
const RANGE = { birthday: [LIMITS.guests.min, 60], corporate: [10, LIMITS.guests.max] };
let calcStage = null, calcHero = null, lastTariff = '', spin = 0;
function renderCalc() {
  const [mn, mx] = RANGE[state.type];
  guests.min = mn; guests.max = mx;
  state.guests = clamp(state.guests, mn, mx); guests.value = state.guests;
  $('#guestsMin').textContent = mn; $('#guestsMax').textContent = mx;
  $('#guestsOut').textContent = state.guests;
  guests.style.setProperty('--fill', ((state.guests - mn) / (mx - mn) * 100).toFixed(1) + '%');
  $('#hoursOut').textContent = state.hours;
  $('[data-step="-1"]', form).disabled = state.hours <= LIMITS.hours.min;
  $('[data-step="1"]', form).disabled = state.hours >= LIMITS.hours.max;
  const r = estimate(state), t = r.tariff;
  out.innerHTML = `
    <p class="calc__label">Подходящий тариф</p>
    <p class="calc__tariff">${esc(t.name)}</p>
    <p class="calc__price">${esc(r.fromText)}</p>
    <p class="calc__tag">${esc(t.tagline)}</p>
    <p class="calc__zones">${[1, 2, 3].map((n) => `<i${n <= r.zones ? ' class="is-on"' : ''}></i>`).join('')}${r.zones} ${plural(r.zones, 'игровая зона', 'игровые зоны', 'игровых зон')}</p>
    <div class="calc__lists">
      <div><h3>В тарифе</h3><ul>${r.includes.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
      <div><h3>Входит всегда</h3><ul>${INCLUDED.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
    </div>
    ${r.notes.length ? `<ul class="calc__notes">${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
    <div class="calc__cta">
      <a class="btn btn--night" href="${r.messageUrl}" target="_blank" rel="noopener">Отправить расчёт в Telegram</a>
      <a href="${BRAND.phoneHref}">${BRAND.phone}</a>
    </div>
    <p class="calc__sum">${esc(r.summary)}</p>`;
  if (lastTariff && lastTariff !== t.name && !reduced) spin = 1;
  lastTariff = t.name;
  if (calcHero) { calcHero.walk = state.guests * 0.045; calcStage.touch(); }
}
form.addEventListener('input', (e) => {
  if (e.target.name === 'type') state.type = e.target.value;
  if (e.target.name === 'program') state.program = e.target.value;
  if (e.target === guests) state.guests = +guests.value;
  renderCalc();
});
form.addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (!b) return;
  state.hours = clamp(state.hours + +b.dataset.step, LIMITS.hours.min, LIMITS.hours.max);
  renderCalc();
});
form.addEventListener('submit', (e) => e.preventDefault());
renderCalc();
(function spinLoop() {
  if (spin > 0 && calcHero) {
    spin = Math.max(0, spin - 0.022);
    calcHero.yaw = -0.35 + easeInOut(spin) * Math.PI * 2;
    calcHero.y = Math.sin(spin * Math.PI) * 0.06;
    calcStage.touch();
  }
  requestAnimationFrame(spinLoop);
})();
new IntersectionObserver(async (es, io) => {
  if (!es.some((e) => e.isIntersecting)) return;
  io.disconnect();
  const cvs = $('#calcHero');
  if (getComputedStyle(cvs).display === 'none') return;
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    calcStage = new HeroStage(cvs, { distance: 3.5, camY: 0.6, lookY: 0.5, rim: 0xffffff, shadow: '#3f6a08', shadowOpacity: 0.5, dprMax: 2 });
    calcHero = await calcStage.add('cat', { yaw: -0.35, walk: state.guests * 0.045 });
  } catch (e) { cvs.hidden = true; }
}, { rootMargin: '120% 0px' }).observe($('#calc'));

/* ---------- Общий цикл скролла ---------- */
const mcWall = $('#mcWall');
onScroll((y, vh) => {
  // трейлер
  const p = pinP(reelEl, y, vh), fp = map(p, 0.04, 0.96);
  want = Math.round(fp * (N - 1));
  paint();
  const o = reduced ? 1 : 1 - map(p, 0.025, 0.1), e = map(p, 0.86, 0.94);
  third.style.opacity = o.toFixed(3);
  third.style.transform = `translateY(${((1 - o) * 40).toFixed(1)}px)`;
  third.style.visibility = o < 0.02 ? 'hidden' : '';
  reelEnd.style.opacity = e.toFixed(3);
  reelEnd.style.transform = band ? `translateY(${((1 - e) * 24).toFixed(1)}px)` : `translateY(-50%) translateX(${((e - 1) * 32).toFixed(1)}px)`;
  tcNow.textContent = '00:' + pad2(Math.min(12, Math.floor(fp * 12)));
  tcPos.style.transform = `scaleX(${fp.toFixed(4)})`;
  // герои
  castP = pinP(castEl, y, vh);
  poseCast();
  cuts(y, vh);
  // плёнка
  if (!swipe && filmDist > 0) {
    const off = pinP(film, y, vh) * filmDist;
    track.style.transform = `translate3d(${(-off).toFixed(1)}px,0,0)`;
    setFilmIdx(filmCenterIdx(off));
  }
  // стена квестов
  if (!reduced) mcWall.style.setProperty('--t', easeOut(map(viewProgress(mcWall, y, vh), 0.04, 0.38)).toFixed(4));
  // текущий раздел в навигации
  let cur = -1;
  navTargets.forEach((t, i) => { if (t && absTop(t) - vh * 0.4 <= y) cur = i; });
  navLinks.forEach((a, i) => { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
});
