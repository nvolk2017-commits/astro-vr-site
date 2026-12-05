// v5-lobby · «Лобби: выбери героя». Герой выбирается на первом экране и идёт рядом с контентом до финиша.
import * as THREE from 'three';
import { HeroStage } from '../shared/hero3d.js';
import { onScroll, refresh, clamp, lerp, map, easeInOut, reduced, absTop } from '../shared/scroll.js';
import { estimate, LIMITS, plural } from '../shared/calc.js';
import * as D from '../shared/data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (key, html) => { const el = $(`[data-fill="${key}"]`); if (el) el.innerHTML = html; return el; };
const root = document.documentElement;
const HERO = Object.fromEntries(D.HEROES.map((h) => [h.id, h]));
const IDS = D.HEROES.map((h) => h.id);
const ARROW = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 14 14 6M7 6h7v7"/></svg>';
const TAN = Math.tan((13 * Math.PI) / 180); // половина угла камеры HeroStage (fov 26)

/* ——————————————————— контент из shared/data.js ——————————————————— */

fill('about', esc(D.BRAND.about));
fill('facts', D.FACTS.map(([v, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join(''));
fill('included', D.INCLUDED.map((t) => `<li>${esc(t)}</li>`).join(''));
fill('clients', D.CLIENTS.map((t) => `<li>${esc(t)}</li>`).join(''));

fill('ag-lead', esc(D.ASTRO_GAMES.lead));
fill('ag-facts', D.ASTRO_GAMES.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join(''));
fill('formats', D.ASTRO_GAMES.formats.map(([n, t]) => `<div><h4>${esc(n)}</h4><p>${esc(t)}</p></div>`).join(''));

// миры ASTRO Games: вкладки
{
  const worlds = D.ASTRO_GAMES.worlds;
  const list = fill('world-tabs', worlds.map((w, i) => `<button class="tabs__tab" type="button" role="tab" id="wt-${w.id}" aria-controls="world-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><b>${esc(w.name)}</b><span>${esc(w.genre)}</span></button>`).join(''));
  const panel = $('#world-panel');
  const tabs = $$('.tabs__tab', list);
  const show = (i, focus) => {
    const w = worlds[i];
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', 'wt-' + w.id);
    panel.innerHTML = `<img src="${D.img(w.img)}" alt="Мир «${esc(w.name)}», иллюстрация из игры" width="1600" height="900" loading="lazy">
      <div class="tabs__body">
        <h4>${esc(w.name)}</h4>
        <p class="tabs__genre">${esc(w.genre)}</p>
        <p class="tabs__log">${esc(w.logline)}</p>
        <dl class="tabs__facts">${w.facts.map(([k, v]) => `<div><dt>${esc(k)}: </dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <p class="tabs__prog"><b>В программе:</b> ${w.program.map(esc).join(' · ')}</p>
      </div>`;
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    show((next + tabs.length) % tabs.length, true);
  });
  show(0);
}

fill('kan-lead', esc(D.KANIKULY.lead));
fill('mc-lead', esc(D.MINECRAFT.lead));
fill('mc-facts', D.MINECRAFT.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join(''));
fill('quests', D.MINECRAFT.quests.map((q) => `<li>
  <img src="${D.img(q.img)}" alt="Квест «${esc(q.name)}»" width="1600" height="900" loading="lazy">
  <h4>${esc(q.name)}</h4>
  <p class="meta">${esc(q.genre)} · ${esc(q.age)} · ${esc(q.duration)}</p>
  <p class="txt">${esc(q.logline)}</p></li>`).join(''));
fill('modes', D.MINECRAFT.modes.map((m) => `<li>
  <img src="${D.img(m.img)}" alt="Режим ${esc(m.name)}" width="1600" height="900" loading="lazy">
  <div><h4>${esc(m.name)} <span>· ${esc(m.subtitle)}</span></h4>
  <p class="meta">${esc(m.genre)} · раунд ${esc(m.round.toLowerCase())}</p>
  <p class="txt">${esc(m.logline)}</p>
  <p class="meta">${esc(m.teams)}</p></div></li>`).join(''));
{
  const railEl = $('#quests');
  $$('[data-rail]').forEach((b) => b.addEventListener('click', () => {
    const card = railEl.firstElementChild;
    railEl.scrollBy({ left: Number(b.dataset.rail) * (card.offsetWidth + 16) * 2, behavior: reduced ? 'auto' : 'smooth' });
  }));
}

fill('vr-lead', esc(D.VR_GAMES.lead));
fill('vr-draft', `<b>Черновик</b><span>${esc(D.VR_GAMES.draftNote)}</span>`);
fill('vr-list', D.VR_GAMES.list.map((g) => `<li><b>${esc(g.name)}</b><span>${esc(g.genre)}</span></li>`).join(''));

fill('shop-lead', esc(D.PRODUCTS.lead));
fill('shop', D.PRODUCTS.groups.map((g) => `<div class="shop__g"><h3>${esc(g.name)}</h3><ul>${g.items.map((it) => {
  const ask = D.BRAND.telegram + '?text=' + encodeURIComponent(`Здравствуйте. Интересует «${it.name}». Подскажите цену`);
  const price = it.price ? D.rub(it.price) : D.PRODUCTS.priceNote;
  return `<li class="shop__i${it.img ? '' : ' shop__i--plain'}">
    ${it.img ? `<img src="${D.img(it.img)}" alt="" width="288" height="192" loading="lazy">` : ''}
    <div><h4>${esc(it.name)}</h4><p>${esc(it.text)}</p></div>
    <div class="shop__price"><span>${esc(price)}</span><a href="${ask}" target="_blank" rel="noopener" aria-label="Узнать цену: ${esc(it.name)}">Узнать цену</a></div></li>`;
}).join('')}</ul></div>`).join(''));

fill('articles', D.ARTICLES.map((a) => `<li>
  <time datetime="${a.date}">${esc(D.dateRu(a.date))}</time>
  <div><h3><a href="${a.url}" target="_blank" rel="noopener">${esc(a.title)}</a></h3><p>${esc(a.text)}</p></div>
  <a class="round" href="${a.url}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${ARROW}</a></li>`).join(''));
fill('partner', `<h3>${esc(D.PARTNERS.title)}</h3><p>${esc(D.PARTNERS.text)}</p><a href="${D.PARTNERS.url}" target="_blank" rel="noopener">Условия для агентств</a>`);
fill('faq', `<h3>Коротко о выезде</h3>` + D.FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(''));
fill('legal', D.BRAND.legal.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join(''));
fill('copy', esc(D.BRAND.copyright));

/* ——————————————————— навигация ——————————————————— */

const nav = $('#nav');
{
  const btn = $('.nav__menu');
  const close = () => { nav.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => btn.setAttribute('aria-expanded', String(nav.classList.toggle('is-open'))));
  $('#nav-links').addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

/* ——————————————————— «Галактические каникулы»: закреплённая сцена ——————————————————— */

const kan = (() => {
  const el = $('#kanikuly'), pin = $('.kan__pin', el), screen = $('#kan-screen'), info = $('#kan-info'), dots = $('#kan-dots'), fillEl = $('#score-fill');
  const games = D.KANIKULY.games;
  const split = [0.5, 0.58, 0.46, 0.61, 0.42, 0.55, 0.48, 0.6]; // условный счёт «Звёзд», только для живости табло
  screen.innerHTML = games.map((g) => `<div class="kan__shot"><img data-src="${D.img(g.img)}" alt="Кадр игры «${esc(g.name)}»" width="1600" height="901"><video muted playsinline loop preload="none" data-src="${D.video(g.video)}" tabindex="-1" aria-hidden="true"></video></div>`).join('');
  info.innerHTML = games.map((g) => `<article class="kan__card">
    <img class="kan__thumb" src="${D.img(g.img)}" alt="Кадр игры «${esc(g.name)}»" width="1600" height="901" loading="lazy">
    <div class="kan__name"><span class="kan__no">${g.no}</span><h3>${esc(g.name)}</h3></div>
    <p class="kan__place">${esc(g.place)}</p>
    <p class="kan__rule">${esc(g.rule)}</p>
    <dl class="kan__meta"><div><dt>Навык</dt><dd>${esc(g.skill)}</dd></div><div><dt>Сюрприз</dt><dd>${esc(g.twist)}</dd></div></dl></article>`).join('');
  dots.innerHTML = games.map((g, i) => `<li><button type="button" data-i="${i}" aria-label="${g.no}. ${esc(g.name)}"><img src="${D.img(g.thumb)}" alt="" width="320" height="180" loading="lazy"><span>${g.no}</span></button></li>`).join('');
  const shots = $$('.kan__shot', screen), cards = $$('.kan__card', info), btns = $$('button', dots);
  // картинка не дошла с первого раза (слабая сеть) — одна повторная попытка
  el.addEventListener('error', (e) => {
    const im = e.target;
    if (im.tagName !== 'IMG' || im.dataset.retry) return;
    im.dataset.retry = '1';
    const src = im.src;
    setTimeout(() => { im.src = ''; im.src = src; }, 1500);
  }, true);
  let cur = -1, visible = false, top = 0, travel = 1;

  if (reduced) { el.classList.add('kan--flat'); return { measure() {}, frame() {} }; }

  const ensure = (i) => { const im = shots[i] && $('img', shots[i]); if (im && !im.src) im.src = im.dataset.src; };
  const play = () => shots.forEach((s, k) => {
    const v = $('video', s);
    if (k === cur && visible) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else if (!v.paused) v.pause();
  });
  shots.forEach((s) => { const v = $('video', s); v.addEventListener('playing', () => v.classList.add('is-live')); });
  const set = (i) => {
    if (i === cur) return;
    cur = i; ensure(i); ensure(i + 1);
    shots.forEach((s, k) => s.classList.toggle('is-on', k === i));
    cards.forEach((c, k) => c.classList.toggle('is-on', k === i));
    btns.forEach((b, k) => b.setAttribute('aria-current', k === i));
    fillEl.style.transform = `scaleX(${split[i]})`;
    play();
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); }, { rootMargin: '-10% 0px' }).observe(pin);
  dots.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) scrollTo({ top: top - nav.offsetHeight + ((Number(b.dataset.i) + 0.5) / games.length) * travel, behavior: 'smooth' });
  });
  set(0);
  return {
    measure() { top = absTop(el); travel = Math.max(1, el.offsetHeight - pin.offsetHeight); },
    frame(y) { set(Math.min(games.length - 1, Math.floor(clamp((y + nav.offsetHeight - top) / travel) * games.length))); },
  };
})();

{
  const tr = $('#trailer');
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !tr.paused) tr.pause(); }).observe(tr);
}

/* ——————————————————— калькулятор ——————————————————— */

{
  const form = $('#calc-form'), range = $('#guests-range'), num = $('#guests'), hours = $('#hours'), hoursOut = $('#hours-out');
  const stepBtns = $$('[data-hours]', form);
  const val = (name) => form.elements[name].value;
  const render = () => {
    const type = val('type');
    const max = type === 'corporate' ? LIMITS.guests.max : 60;
    range.max = max;
    const guests = clamp(Math.round(Number(num.value) || LIMITS.guests.min), LIMITS.guests.min, LIMITS.guests.max);
    range.value = Math.min(guests, max);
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
    const list = D.TARIFFS[type];
    $('#guests-hint').textContent = list.map((t) => `${t.name}: ${t.guestsMax ? 'до ' + t.guestsMax + ' гостей' : 'больше гостей'}`).join(' · ');
    $('#tariffs-title').textContent = type === 'corporate' ? 'Тарифы для корпоратива' : 'Тарифы для дня рождения';
    $('#tariffs').innerHTML = list.map((t) => `<li class="${t === r.tariff ? 'is-on' : ''}"><div><b>${esc(t.name)}</b><small>${esc(t.tagline)}</small></div><p>${t.features.slice(0, 2).map(esc).join(' · ')}</p><strong>от ${D.rub(t.from)}</strong></li>`).join('');
  };
  range.addEventListener('input', () => { num.value = range.value; render(); });
  num.addEventListener('input', render);
  num.addEventListener('change', () => { num.value = clamp(Math.round(Number(num.value) || LIMITS.guests.min), LIMITS.guests.min, LIMITS.guests.max); render(); });
  form.addEventListener('change', (e) => { if (e.target.type === 'radio') { if (e.target.name === 'type' && e.target.value === 'birthday' && Number(num.value) > 60) num.value = 60; render(); } });
  stepBtns.forEach((b) => b.addEventListener('click', () => { hours.value = Number(hours.value) + Number(b.dataset.hours); render(); }));
  form.addEventListener('submit', (e) => e.preventDefault());
  render();
}

/* ——————————————————— герой: выбор, акцент, память ——————————————————— */

let hero = HERO[root.dataset.hero] ? root.dataset.hero : 'cat';
let pickApi = null, buddyApi = null;
const finArt = $('#fin-art');

function setHero(id, silent) {
  if (!HERO[id]) return;
  hero = id;
  root.dataset.hero = id;
  if (!silent) { try { localStorage.setItem('astro-hero', id); } catch (e) { /* приватный режим */ } }
  $$('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pick === id));
  $$('#pick-flat img').forEach((im) => im.classList.toggle('is-on', im.dataset.hero === id));
  finArt.src = D.img(HERO[id].art.jump);
  if (!silent) { pickApi && pickApi.select(id); buddyApi && buddyApi.swap(id); }
}
setHero(hero, true);
document.addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) setHero(b.dataset.pick); });

/* ——————————————————— первый экран: четыре героя на подиумах ——————————————————— */

function podium(color) {
  const g = new THREE.Group();
  const c = new THREE.Color(color), side = c.clone().multiplyScalar(0.7);
  const mat = (col) => new THREE.MeshBasicMaterial({ color: col });
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 64), [mat(side), mat(c), mat(side)]);
  ring.position.y = -0.08;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 64), [mat(0xddd6f0), mat(0xffffff), mat(0xddd6f0)]);
  top.position.y = -0.025;
  g.add(ring, top);
  return g;
}

async function initPick() {
  const stageEl = $('#stage'), canvas = $('#pick-canvas'), namesEl = $('#pick-names');
  const btns = IDS.map((id) => $(`[data-pick="${id}"]`, namesEl));
  let stage, hs;
  try {
    stage = new HeroStage(canvas, { rim: 0xffffff, shadow: '#1d0a4d', shadowOpacity: 0.18, distance: 3.2, camY: 0.62, lookY: 0.38 });
    hs = await Promise.all(IDS.map((id) => stage.add(id, { visible: false })));
  } catch (e) { return; } // без WebGL остаются плоские герои
  const pods = hs.map((h, i) => { const p = podium(HERO[IDS[i]].color); h.pivot.add(p); return p; });

  const S = { sel: IDS.indexOf(hero), sp: 1, zf: 0.35, tight: false, cx: 0, out: 0, walk: 0, look: 0, spin: 0, spinWalk: 0, running: false, w: 1, h: 1 };
  const cur = hs.map(() => ({ x: 0, z: -0.2, s: 0.86, yaw: 0 }));
  const sx = [0, 0, 0, 0];
  const target = (i) => {
    const x = (i - 1.5) * S.sp;
    if (i === S.sel) return { x, z: S.zf, s: 1, yaw: S.look * (1 - S.out) + S.out * 1.15 };
    return { x, z: -0.2, s: 0.86, yaw: Math.sign(S.sel - i) * 0.4 };
  };
  const apply = () => {
    hs.forEach((h, i) => {
      const c = cur[i];
      h.x = c.x; h.z = c.z; h.scale = c.s;
      h.yaw = c.yaw + (i === S.sel ? S.spin : 0);
      h.walk = i === S.sel ? S.walk + S.spinWalk : 0;
    });
    stage.touch();
  };
  const step = () => {
    let moving = 0;
    hs.forEach((h, i) => {
      const t = target(i), c = cur[i];
      for (const k of ['x', 'z', 's', 'yaw']) { const d = t[k] - c[k]; moving = Math.max(moving, Math.abs(d)); c[k] = reduced ? t[k] : c[k] + d * 0.14; }
    });
    // на узком экране камера чуть сдвигается к выбранному, чтобы крайний герой не резался краем
    const tcx = S.tight ? (S.sel - 1.5) * S.sp * 0.5 : 0, dcx = tcx - S.cx;
    S.cx = reduced ? tcx : S.cx + dcx * 0.14; stage.cam.x = S.cx;
    moving = Math.max(moving, Math.abs(dcx));
    if (S.spin > 0.004) { S.spinWalk += S.spin * 0.028; S.spin *= 0.9; moving = 1; } else S.spin = 0;
    apply();
    if (moving > 0.002 && !reduced) requestAnimationFrame(step); else S.running = false;
  };
  const kick = () => { if (!S.running) { S.running = true; requestAnimationFrame(step); } };
  const place = () => {
    const abs = S.w >= 760;
    namesEl.classList.toggle('is-abs', abs);
    hs.forEach((h, i) => {
      const t = target(i);
      const cx = S.tight ? (S.sel - 1.5) * S.sp * 0.5 : 0;
      sx[i] = (0.5 + (0.5 * (t.x - cx)) / ((stage.cam.distance - t.z) * TAN * (S.w / S.h))) * S.w;
      if (abs) btns[i].style.setProperty('--x', sx[i].toFixed(1) + 'px');
    });
  };
  const layout = () => {
    S.w = stageEl.clientWidth; S.h = stageEl.clientHeight;
    if (!S.w || !S.h) return;
    const aspect = S.w / S.h;
    S.tight = aspect < 1.7; // телефон: герои плотнее, выбранный выходит дальше вперёд
    S.zf = S.tight ? 0.8 : 0.35;
    pods.forEach((p) => p.scale.setScalar(S.tight ? 0.72 : 1));
    const d = S.tight ? 3.9 : Math.max(3.2, 2.3 / (2 * TAN * aspect));
    const wide = 2 * TAN * (d - S.zf) * aspect; // ширина кадра на глубине выбранного героя
    S.sp = S.tight ? 0.42 : clamp((wide - 1.1) / 3, 0.44, 1.2);
    stage.cam.distance = d;
    place(); kick();
  };
  new ResizeObserver(layout).observe(stageEl);
  layout();
  cur.forEach((c, i) => Object.assign(c, target(i), { s: target(i).s }));
  hs.forEach((h) => { h.visible = true; });
  apply();
  stage.setRim(0xffffff, 1.2);
  stageEl.classList.add('is-3d');

  canvas.addEventListener('click', (e) => {
    const x = e.clientX - stageEl.getBoundingClientRect().left;
    let best = 0;
    sx.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(sx[best] - x)) best = i; });
    setHero(IDS[best]);
  });
  if (!reduced) {
    stageEl.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const x = e.clientX - stageEl.getBoundingClientRect().left;
      S.look = clamp(((x - sx[S.sel]) / S.w) * 2.6, -0.7, 0.7);
      kick();
    });
    stageEl.addEventListener('pointerleave', () => { S.look = 0; kick(); });
  }
  pickApi = {
    select(id) { S.sel = IDS.indexOf(id); S.spin = reduced ? 0 : Math.PI * 2; S.look = 0; place(); kick(); },
    frame(y, vh) {
      if (reduced || y > vh * 1.3) return;
      S.out = clamp(y / (vh * 0.6)); S.walk = y / 300; kick();
    },
  };
  refresh();
}

/* ——————————————————— маршрут: дорожка, платформы и герой-спутник ——————————————————— */

const route = $('#route'), content = $('#content'), rail = $('#rail'), railPath = $('#rail-d'), buddy = $('#buddy');
const stripTrack = $('#strip-track');
const narrowMq = matchMedia('(max-width: 1099px)');
const A = 46, L = 250; // размах и шаг дорожки-орбиты, px
const CAM = { wide: { distance: 3.4, y: 0.6, lookY: 0.5 }, narrow: { distance: 2.9, y: 0.55, lookY: 0.5 } };
const feetFrac = (c) => (1 + Math.tan(Math.atan(c.y / c.distance) - Math.atan((c.y - c.lookY) / c.distance)) / TAN) / 2;

const stations = $$('.st[data-station]').map((el) => {
  const node = document.createElement('div');
  node.className = 'platform';
  node.innerHTML = `<span>${esc(el.dataset.station)}</span>`;
  rail.append(node);
  const tick = document.createElement('i');
  tick.className = 'strip__tick';
  stripTrack.append(tick);
  return { el, node, tick, viewer: el.dataset.face === 'viewer', plat: 0 };
});
stations.forEach((s, i) => { s.tick.style.left = `calc(24px + (100% - 48px) * ${i / (stations.length - 1)})`; });

const M = { vh: innerHeight, narrow: narrowMq.matches, routeTop: 0, feetY: 0, railLeft: 0, trackL: 0, trackW: 0 };
const pathX = (yAbs) => A * Math.sin((yAbs - M.routeTop) / L);

function measure() {
  M.vh = innerHeight;
  M.narrow = narrowMq.matches;
  M.routeTop = absTop(route);
  const docMax = Math.max(0, root.scrollHeight - M.vh);
  if (M.narrow) {
    M.feetY = M.vh * 0.5;
    const r = stripTrack.getBoundingClientRect();
    M.trackL = r.left; M.trackW = r.width;
  } else {
    M.feetY = M.vh * 0.32 + feetFrac(CAM.wide) * M.vh * 0.6;
    M.railLeft = rail.getBoundingClientRect().left + (rail.offsetWidth - buddy.offsetWidth) / 2;
  }
  stations.forEach((s) => {
    const top = absTop(s.el);
    s.plat = Math.min(top + M.vh * 0.7, top + s.el.offsetHeight - 48, docMax + M.feetY - 4);
    s.node.style.top = (s.plat - M.routeTop) + 'px';
    s.node.style.setProperty('--x', pathX(s.plat).toFixed(1) + 'px');
  });
  if (!M.narrow) {
    const h = content.offsetHeight, cx = rail.offsetWidth / 2;
    let d = '';
    for (let y = 0; y <= h; y += 20) d += `${y ? 'L' : 'M'}${(cx + A * Math.sin(y / L)).toFixed(1)} ${y}`;
    railPath.setAttribute('d', d);
  }
  if (buddyApi) buddyApi.mode();
  kan.measure();
  refresh();
}

async function initBuddy() {
  let comp;
  try { comp = new HeroStage(buddy, { rim: 0xffffff, shadow: '#1d0a4d', shadowOpacity: 0.2 }); } catch (e) { return; }
  let ch = null, token = 0;
  const load = async (id) => {
    const my = ++token;
    let h;
    try { h = await comp.add(id, { visible: false }); } catch (e) { return; }
    if (my !== token) { comp.remove(h); return; }
    if (ch) comp.remove(ch);
    ch = h; ch.visible = true;
    buddy.classList.remove('is-swap');
    refresh();
  };
  buddyApi = {
    swap(id) { buddy.classList.add('is-swap'); load(id); },
    mode() { Object.assign(comp.cam, M.narrow ? CAM.narrow : CAM.wide); comp.touch(); },
    frame(y, vh) {
      const show = map(y, vh * 0.4, vh * 0.85);
      buddy.style.opacity = show.toFixed(3);
      const fy = y + M.feetY;
      let f = 0, near = null, passed = 0;
      stations.forEach((s, i) => {
        const k = 1 - clamp(Math.abs(s.plat - fy) / (vh * 0.34));
        if (k > f) { f = k; near = s; }
        s.node.classList.toggle('is-on', k > 0.5);
        if (fy >= s.plat - 8) passed = i;
        s.tick.classList.toggle('is-on', fy >= s.plat - 8);
      });
      if (!ch) return;
      const e = easeInOut(f);
      let x;
      if (M.narrow) {
        const i = Math.min(passed, stations.length - 2), a = stations[i].plat, b = stations[i + 1].plat;
        const p = clamp((i + clamp((fy - a) / Math.max(1, b - a))) / (stations.length - 1));
        x = M.trackL + 24 + p * (M.trackW - 48) - buddy.offsetWidth / 2;
        ch.yaw = reduced ? 0.6 : lerp(1.25, 0, e);
        ch.scale = 1;
        ch.walk = reduced ? 0 : y / 240;
      } else {
        x = M.railLeft + pathX(fy);
        const sway = 0.7 * Math.cos((fy - M.routeTop) / L);
        if (reduced) ch.yaw = near && near.viewer ? lerp(-0.5, 0, e) : -0.5;
        else ch.yaw = near && near.viewer ? lerp(sway - Math.PI * 2, 0, e) : lerp(sway, -1.15, e);
        ch.scale = 1 + 0.05 * e;
        ch.walk = reduced ? 0 : y / 340;
      }
      buddy.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      if (show > 0) comp.touch();
    },
  };
  buddyApi.mode();
  await load(hero);
}

/* ——————————————————— кадр ——————————————————— */

onScroll((y, vh) => {
  nav.classList.toggle('is-solid', y > 24);
  if (pickApi) pickApi.frame(y, vh);
  kan.frame(y);
  if (buddyApi) buddyApi.frame(y, vh);
});

measure();
new ResizeObserver(measure).observe(content);
addEventListener('resize', measure);
narrowMq.addEventListener('change', measure);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

initPick();
initBuddy();
