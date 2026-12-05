// v1-box · «Коробка героя»: содержимое из shared/data.js, две 3D-сцены, скролл-сцены, чек-калькулятор.
import { BRAND, FACTS, INCLUDED, CLIENTS, HEROES, ASTRO_GAMES, KANIKULY, MINECRAFT, VR_GAMES, PRODUCTS, PROGRAMS, ARTICLES, PARTNERS, FAQ, img, video, dateRu } from '../shared/data.js';
import { estimate, LIMITS } from '../shared/calc.js';
import { onScroll, refresh, pinProgress, absTop, clamp, lerp, map, easeOut, easeInOut, reduced } from '../shared/scroll.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DEG = Math.PI / 180;
const narrow = matchMedia('(max-width: 900px)');
const FOV = 26, DIST = 4.6;
const unitPx = (stageH) => stageH / (2 * DIST * Math.tan((FOV / 2) * DEG));

/* ── Содержимое ───────────────────────────────── */
function fill() {
  $('#boxIncluded').innerHTML = INCLUDED.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#boxFacts').innerHTML = FACTS.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('');

  $('#crewRow').innerHTML = HEROES.map((h) => `<article class="blister" style="--c:${h.color}"><svg viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="160" rx="112" ry="46" transform="rotate(-20 100 160)" fill="none" stroke="${h.color}" stroke-width="5"/></svg><i class="eurohole" aria-hidden="true"></i><div class="blister-label"><b>${esc(h.name)}</b><span>Герой «Галактических каникул»</span></div></article>`).join('');
  $('#crewPlastics').innerHTML = HEROES.map(() => '<div class="bubble"><i></i></div>').join('');

  $('#agLead').textContent = ASTRO_GAMES.lead;
  $('#agFacts').innerHTML = ASTRO_GAMES.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#worlds').innerHTML = ASTRO_GAMES.worlds.map((w) => `<article class="case"><div class="case-lid"><img src="${img(w.img)}" alt="Обложка мира «${esc(w.name)}»" width="1600" height="900" loading="lazy"><span class="case-genre">${esc(w.genre)}</span><span class="case-no">${esc(w.no)}</span></div><h3>${esc(w.name)}</h3><p>${esc(w.logline)}</p><p class="who">${w.facts.map(([k, v]) => esc(k) + ': ' + esc(v)).join(' · ')}</p></article>`).join('');
  $('#formats').innerHTML = ASTRO_GAMES.formats.map(([n, t]) => `<div><dt>${esc(n)}</dt><dd>${esc(t)}</dd></div>`).join('');

  $('#kanLead').textContent = KANIKULY.lead;
  $('#kanFacts').innerHTML = KANIKULY.facts.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('');
  const tv = $('#trailerVideo');
  tv.poster = img(KANIKULY.trailer.poster);
  tv.src = video(KANIKULY.trailer.video);
  tv.setAttribute('aria-label', 'Трейлер «Галактических каникул»');

  $('#mcLead').textContent = MINECRAFT.lead;
  $('#mcFacts').innerHTML = MINECRAFT.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#mcModes').innerHTML = MINECRAFT.modes.map((m) => `<article class="mode"><img src="${img(m.img)}" alt="" width="1200" height="675" loading="lazy"><div><b>${esc(m.name)}</b><span>${esc(m.genre)} · ${esc(m.round)}</span></div><p>${esc(m.logline)}</p></article>`).join('');

  $('#vrLead').textContent = VR_GAMES.lead;
  const draft = $('#vrDraft');
  if (VR_GAMES.draft) draft.textContent = VR_GAMES.draftNote; else draft.remove();
  $('#vrList').innerHTML = VR_GAMES.list.map((g) => `<li><b>${esc(g.name)}</b><span>${esc(g.genre)}</span></li>`).join('');

  $('#prLead').textContent = PRODUCTS.lead;
  $('#pegs').innerHTML = PRODUCTS.groups.map((g) => `<div class="peg"><h3>${esc(g.name)}</h3><div class="peg-row">${g.items.map((it) => `<article class="pcard${it.img ? ' has-img' : ''}"><i class="eurohole" aria-hidden="true"></i>${it.img ? `<div class="pcard-win"><img src="${img(it.img)}" alt="" width="1600" height="900" loading="lazy"></div>` : ''}<h4>${esc(it.name)}</h4><p>${esc(it.text)}</p><span class="price">${it.price == null ? esc(PRODUCTS.priceNote) : esc(it.price)}</span></article>`).join('')}</div></div>`).join('');

  $('#arts').innerHTML = ARTICLES.map((a) => `<li><time datetime="${a.date}">${dateRu(a.date)}</time><a href="${a.url}" target="_blank" rel="noopener">${esc(a.title)}</a><p>${esc(a.text)}</p></li>`).join('');
  $('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  $('#partner').innerHTML = `<b>${esc(PARTNERS.title)}</b><p>${esc(PARTNERS.text)}</p><a class="textlink" href="${PARTNERS.url}" target="_blank" rel="noopener">Условия для агентств</a>`;
  $('#clients').innerHTML = 'Нам доверяют: ' + CLIENTS.map((c) => `<b>${esc(c)}</b>`).join(', ');
  $('#footMax').href = BRAND.max;
  $('#legal').innerHTML = BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
  $('#copy').textContent = BRAND.copyright;
}

/* ── Навигация ───────────────────────────────── */
function nav() {
  const bar = $('#nav'), menu = $('#menu'), btn = $('.menu-btn');
  const links = $$('a', menu);
  const targets = links.map((a) => $(a.getAttribute('href')));
  const close = () => { menu.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => { const on = menu.classList.toggle('is-open'); btn.setAttribute('aria-expanded', String(on)); });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  onScroll((y, vh) => {
    bar.classList.toggle('is-stuck', y > 24);
    let cur = -1;
    targets.forEach((t, i) => { if (t && absTop(t) <= y + vh * 0.45) cur = i; });
    links.forEach((a, i) => { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  });
}

/* ── Сцена распаковки ───────────────────────────────── */
async function unbox() {
  const sec = $('#top'), stage = $('.unbox-stage'), box = $('#box'), shelf = $('.shelf');
  const steps = $$('.step', stage), ticks = $$('.unbox-ticks li', stage), picker = $('#picker'), nameEl = $('#boxHeroName');
  const TILT = 8 * DEG, REST = 0.25;
  let g = null, hs = null, hero = null, heroId = HEROES[0].id, sway = 0, swayTo = 0, lastP = 0;

  picker.innerHTML = HEROES.map((h, i) => `<button type="button" style="--c:${h.color}" aria-pressed="${i === 0}" aria-label="${esc(h.name)}" data-id="${h.id}"></button>`).join('');

  function measure() {
    const W = stage.clientWidth, Hs = stage.clientHeight, U = unitPx(Hs);
    g = { W, Hs, U, H: box.offsetHeight, cx: box.offsetLeft, cy: box.offsetTop, shelfY: shelf.offsetTop, small: narrow.matches };
    stage.style.setProperty('--persp', (DIST * U).toFixed(1) + 'px');
  }
  // точка, где стоят ноги героя внутри коробки (на подставке), в координатах 3D-сцены
  function inBox(bs, tx) {
    const yoff = -(0.32 * g.H * bs) / g.U;
    return { x: (g.cx + tx - g.W / 2) / g.U, y: -(g.cy - g.Hs / 2) / g.U + yoff * Math.cos(TILT), z: yoff * Math.sin(TILT), s: (0.6 * g.H * bs) / g.U };
  }
  function onShelf() {
    const fx = g.small ? 0.5 : 0.62, fh = g.small ? 0.4 : 0.56;
    return { x: (fx * g.W - g.W / 2) / g.U, y: -(g.shelfY + 0.036 * g.Hs - g.Hs / 2) / g.U, z: 0, s: (fh * g.Hs) / g.U };
  }

  function render(p) {
    lastP = p;
    let yaw;
    if (p < 0.1) yaw = -22;
    else if (p < 0.28) yaw = lerp(-22, -78, easeInOut(map(p, 0.1, 0.28)));
    else if (p < 0.34) yaw = -78;
    else if (p < 0.5) yaw = lerp(-78, -166, easeInOut(map(p, 0.34, 0.5)));
    else if (p < 0.56) yaw = -166;
    else yaw = lerp(-166, -372, easeInOut(map(p, 0.56, 0.7)));
    const door = 122 * easeInOut(map(p, 0.7, 0.79));
    const lid = 112 * easeInOut(map(p, 0.71, 0.8));
    const walk = map(p, 0.8, 0.96), wt = easeInOut(walk);
    const away = easeInOut(map(p, 0.86, 0.98));
    yaw += sway * (1 - map(p, 0.6, 0.7));
    const bs = 1 - 0.18 * away, tx = away * g.W * (g.small ? 0.2 : 0.12);

    stage.style.setProperty('--yaw', yaw.toFixed(2));
    stage.style.setProperty('--door', door.toFixed(2));
    stage.style.setProperty('--lid', lid.toFixed(2));
    stage.style.setProperty('--bs', bs.toFixed(4));
    stage.style.setProperty('--tx', tx.toFixed(1) + 'px');
    stage.classList.toggle('is-open', p > 0.66);
    stage.classList.toggle('is-out', p > 0.795);

    const step = p < 0.12 ? 0 : p < 0.32 ? 1 : p < 0.55 ? 2 : 3;
    steps.forEach((el, i) => el.classList.toggle('is-on', reduced || i === step));
    ticks.forEach((el, i) => el.classList.toggle('is-on', i === step));

    if (hero) {
      const a = inBox(1, 0), b = onShelf();
      hero.x = lerp(a.x, b.x, wt); hero.y = lerp(a.y, b.y, wt) + Math.sin(Math.PI * wt) * 0.02; hero.z = lerp(a.z, b.z, wt);
      hero.scale = lerp(a.s, b.s, wt);
      hero.tilt = TILT * (1 - wt);
      hero.yaw = (yaw % 360) * DEG * (1 - wt) + Math.sin(Math.PI * wt) * -52 * DEG;
      hero.walk = REST + walk * 3;
      hs.touch();
    }
  }

  measure();
  render(0);
  const frame = (y, vh) => {
    if (Math.abs(swayTo - sway) > 0.02) { sway = lerp(sway, swayTo, 0.12); refresh(); }
    render(reduced ? 0 : pinProgress(sec, y, vh));
  };
  onScroll(frame);
  addEventListener('resize', () => { measure(); render(lastP); });
  if (!reduced && matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', (e) => { swayTo = (e.clientX / innerWidth - 0.5) * -10; refresh(); });
  }

  // живой герой
  try {
    const { HeroStage } = await import('../shared/hero3d.js');
    hs = new HeroStage($('#boxCanvas'), { fov: FOV, distance: DIST, camY: 0, lookY: 0, shadowOpacity: 0.5 });
    const put = async (id) => {
      const h = await hs.add(id, { visible: false });
      if (hero) hs.remove(hero);
      hero = h; hero.visible = true; heroId = id;
      const d = HEROES.find((x) => x.id === id);
      hs.setRim(d.color, 1.6);
      nameEl.textContent = d.name;
      $$('button', picker).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      measure(); render(lastP);
    };
    await put(heroId);
    picker.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.id !== heroId) put(b.dataset.id); });
  } catch (err) {
    stage.style.setProperty('--fallback', `url("${img(HEROES[0].art.front)}")`);
    stage.classList.add('no-3d');
    console.warn('3D-герой не загрузился', err);
  }
}

/* ── Коллекция героев ───────────────────────────────── */
function crew() {
  const sec = $('#heroes'), stage = $('.crew-stage'), plastics = $('#crewPlastics');
  const cards = $$('.blister', stage), bubbles = $$('.bubble', plastics);
  const BASE = [0.3, 0.12, -0.12, -0.3];
  let hs = null, hands = [], rects = [], g = null, started = false;

  function measure() {
    const W = stage.clientWidth, Hs = stage.clientHeight;
    g = { W, Hs, U: unitPx(Hs) };
    rects = bubbles.map((b) => {
      const i = b.firstElementChild;
      return { x: plastics.offsetLeft + b.offsetLeft + i.offsetLeft, y: plastics.offsetTop + b.offsetTop + i.offsetTop, w: i.offsetWidth, h: i.offsetHeight };
    });
  }
  function render(y, vh) {
    if (!g) return;
    const top = absTop(sec);
    const q = reduced ? 0 : pinProgress(sec, y, vh);
    const enter = reduced ? 1 : map(y, top - vh, top - vh * 0.2);
    cards.forEach((card, i) => {
      const t = map(q, 0.06 + i * 0.2, 0.4 + i * 0.2);
      const inT = easeOut(map(enter, i * 0.14, 0.58 + i * 0.14));
      const dy = (1 - inT) * 120 - Math.sin(Math.PI * t) * 20;
      card.style.setProperty('--y', dy.toFixed(1) + 'px');
      bubbles[i].style.setProperty('--y', dy.toFixed(1) + 'px');
      const h = hands[i], r = rects[i];
      if (!h || !r) return;
      const hh = Math.min(r.h * 0.84, r.w * 1.3);
      h.x = (r.x + r.w / 2 - g.W / 2) / g.U;
      h.y = -(r.y + r.h * 0.95 + dy - g.Hs / 2) / g.U;
      h.scale = hh / g.U;
      h.yaw = BASE[i] + easeInOut(t) * Math.PI * 2 + (1 - inT) * -1.2;
      h.walk = t * 2;
      h.visible = true;
    });
    if (hs) hs.touch();
  }
  measure();
  onScroll(render);
  addEventListener('resize', () => { measure(); refresh(); });

  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting || started) return;
    started = true; io.disconnect();
    try {
      const { HeroStage } = await import('../shared/hero3d.js');
      hs = new HeroStage($('#crewCanvas'), { fov: FOV, distance: DIST, camY: 0, lookY: 0, shadowOpacity: 0.55, rim: 0xffffff });
      hands = await Promise.all(HEROES.map((h) => hs.add(h.id, { visible: false })));
      measure(); refresh();
    } catch (err) { console.warn('Герои коллекции не загрузились', err); }
  }, { rootMargin: '120% 0px' });
  io.observe(sec);
}

/* ── Картриджи «Каникул» ───────────────────────────────── */
function carts() {
  const sec = $('#carts'), rack = $('#rack'), games = KANIKULY.games;
  const first = $('#cartPoster'), vid = $('#cartVideo');
  // кадры ложатся стопкой по мере показа: уже загруженный не перезагружается
  const posters = [first];
  const posterOf = (i) => {
    if (!posters[i]) {
      const im = new Image(1600, 900);
      im.alt = `Кадр из игры «${games[i].name}»`; im.loading = 'lazy'; im.src = img(games[i].img);
      vid.before(im); posters[i] = im;
    }
    return posters[i];
  };
  let cur = -1, inView = false, timer = 0;
  rack.innerHTML = games.map((gm, i) => `<button class="cart" type="button" role="tab" id="cart-${i}" aria-controls="cartPanel" aria-selected="false" tabindex="-1"><img src="${img(gm.thumb)}" alt="" width="640" height="360" loading="lazy"><b>${esc(gm.no)}</b><span>${esc(gm.name)}</span></button>`).join('');
  const tabs = $$('.cart', rack);
  const pinned = () => !narrow.matches && !reduced;

  function playNow() {
    const gm = games[cur];
    if (!inView || !gm) return;
    const src = video(gm.video);
    if (vid.dataset.src !== src) { vid.dataset.src = src; vid.src = src; }
    vid.play().catch(() => {});
  }
  function show(i) {
    if (i === cur) return;
    cur = i;
    const gm = games[i];
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    posterOf(i);
    posters.forEach((im, k) => im.classList.toggle('is-on', k === i));
    $('#cartNo').textContent = gm.no; $('#cartPlace').textContent = gm.place;
    $('#cartName').textContent = gm.name; $('#cartRule').textContent = gm.rule;
    $('#cartSkill').textContent = gm.skill; $('#cartTwist').textContent = gm.twist;
    vid.classList.remove('is-playing'); vid.pause();
    clearTimeout(timer); timer = setTimeout(playNow, 280);
    if (narrow.matches) tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'auto' : 'smooth' });
  }
  vid.addEventListener('playing', () => vid.classList.add('is-playing'));
  const go = (i) => {
    i = clamp(i, 0, games.length - 1);
    if (pinned()) scrollTo({ top: absTop(sec) + ((i + 0.5) / games.length) * (sec.offsetHeight - innerHeight), behavior: 'smooth' });
    else show(i);
  };
  rack.addEventListener('click', (e) => { const b = e.target.closest('.cart'); if (b) go(tabs.indexOf(b)); });
  rack.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = clamp(cur + d, 0, games.length - 1);
    go(n); tabs[n].focus({ preventScroll: true });
  });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; clearTimeout(timer); if (inView) timer = setTimeout(playNow, 320); else vid.pause(); }, { threshold: 0.25 }).observe($('.cart-screen'));
  show(0);
  onScroll((y, vh) => { if (pinned()) show(Math.min(games.length - 1, Math.floor(pinProgress(sec, y, vh) * games.length))); });

  const tv = $('#trailerVideo');
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) tv.pause(); }, { threshold: 0.1 }).observe(tv);
}

/* ── Майнкрафт: витрина квестов ───────────────────────────────── */
function minecraft() {
  const list = $('#mcList'), q = MINECRAFT.quests, im = $('#mcImg');
  list.innerHTML = q.map((x, i) => `<li><button type="button" aria-pressed="false" data-i="${i}"><b>${esc(x.name)}</b><span>${esc(x.genre)} · ${esc(x.duration)}</span></button></li>`).join('');
  const btns = $$('button', list);
  let cur = -1;
  const show = (i) => {
    if (i === cur) return;
    cur = i;
    const x = q[i];
    btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    im.src = img(x.img); im.alt = `Кадр из квеста «${x.name}»`;
    $('#mcName').textContent = x.name;
    $('#mcMeta').textContent = `${x.genre} · ${x.players} игроков · ${x.age} · ${x.duration}`;
    $('#mcLog').textContent = x.logline;
  };
  list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
  list.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') show(+b.dataset.i); });
  list.addEventListener('focusin', (e) => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
  show(0);
}

/* ── Калькулятор: касса и чек ───────────────────────────────── */
function calc() {
  const form = $('#till'), guests = $('#guests'), gOut = $('#guestsOut'), hOut = $('#hoursOut');
  const minus = $('#hoursMinus'), plus = $('#hoursPlus');
  let hours = LIMITS.hours.min;
  guests.min = LIMITS.guests.min; guests.max = LIMITS.guests.max; guests.step = LIMITS.guests.step;
  $('#programs').innerHTML = PROGRAMS.map(([id, name], i) => `<label><input type="radio" name="program" value="${id}"${i === 0 ? ' checked' : ''}><span>${esc(name)}</span></label>`).join('');
  function update() {
    const n = +guests.value;
    const r = estimate({ type: form.elements.type.value, guests: n, hours, program: form.elements.program.value });
    gOut.textContent = n; hOut.textContent = hours;
    guests.style.setProperty('--fill', (((n - guests.min) / (guests.max - guests.min)) * 100).toFixed(1) + '%');
    minus.disabled = hours <= LIMITS.hours.min; plus.disabled = hours >= LIMITS.hours.max;
    $('#rSummary').textContent = r.summary;
    $('#rTariff').textContent = r.tariff.name;
    $('#rTagline').textContent = r.tariff.tagline;
    $('#rList').innerHTML = r.includes.map((t) => `<li>${esc(t)}</li>`).join('');
    $('#rTotal').textContent = r.fromText;
    $('#rNotes').innerHTML = r.notes.map((t) => `<li>${esc(t)}</li>`).join('');
    $('#rSend').href = r.messageUrl;
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  minus.addEventListener('click', () => { hours = Math.max(LIMITS.hours.min, hours - 1); update(); });
  plus.addEventListener('click', () => { hours = Math.min(LIMITS.hours.max, hours + 1); update(); });
  update();
}

fill();
nav();
carts();
minecraft();
calc();
crew();
unbox();
