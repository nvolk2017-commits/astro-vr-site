// Пять палитр из видео и переключатель между ними. Выбор хранится в localStorage и переносится между стилями;
// ссылка вида ?p=amber открывает страницу сразу в нужной палитре.
export const PALETTES = [
  { id: 'lime', name: 'Лайм на угле', scheme: 'dark', bg: '#0a0c0a', surface: '#1c2420', accent: '#c8ff4d', accent2: '#2de2c4' },
  { id: 'lavender', name: 'Лавандовый туман', scheme: 'light', bg: '#f2f0fa', surface: '#1b1830', accent: '#7b5cff', accent2: '#ff7eb3' },
  { id: 'violet', name: 'Ночной фиолет', scheme: 'dark', bg: '#0b0614', surface: '#1e1430', accent: '#9d4eff', accent2: '#e07fc0' },
  { id: 'oat', name: 'Овсяный крем', scheme: 'light', bg: '#f3ece4', surface: '#2b211c', accent: '#c0502a', accent2: '#a47864' },
  { id: 'amber', name: 'Янтарь и уголь', scheme: 'dark', bg: '#0c0906', surface: '#231a12', accent: '#ffb23f', accent2: '#ff5a36' },
];
const KEY = 'astro-palette';
const root = document.documentElement;
const byId = (id) => PALETTES.find((p) => p.id === id);
const listeners = new Set();
// свёртываемые переключатели: { toggle, pill, wrap, close(focus) }
const floats = new Set();
let uid = 0;
let docBound = false;

function stored() {
  try { return new URLSearchParams(location.search).get('p') || localStorage.getItem(KEY); } catch { return null; }
}

// Общие обработчики для всех свёртываемых переключателей: нажатие вне и Escape сворачивают.
function bindDocument() {
  if (docBound) return;
  docBound = true;
  document.addEventListener('pointerdown', (e) => {
    for (const f of floats) if (!f.pill.hidden && !f.wrap.contains(e.target)) f.close(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const f of floats) if (!f.pill.hidden) f.close(true);
  });
}

/** Текущая палитра (объект из PALETTES). */
export function currentPalette() { return byId(root.dataset.palette) || PALETTES[0]; }

/** Поставить палитру по id. Сообщает подписчикам и меняет цвет панели браузера. */
export function setPalette(id, save = true) {
  const p = byId(id) || PALETTES[0];
  root.dataset.palette = p.id;
  root.style.colorScheme = p.scheme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = p.bg;
  if (save) { try { localStorage.setItem(KEY, p.id); } catch {} }
  for (const b of document.querySelectorAll('.pal-switch button')) b.setAttribute('aria-pressed', String(b.dataset.id === p.id));
  for (const f of floats) {
    f.toggle.style.setProperty('--a', p.accent);
    f.toggle.style.setProperty('--b', p.accent2);
    f.toggle.style.setProperty('--c', p.bg);
    f.toggle.setAttribute('aria-label', 'Палитра: ' + p.name + '. Сменить');
  }
  for (const cb of listeners) cb(p);
  return p;
}

/** Подписка на смену палитры: cb(palette). Вызывается сразу с текущей. */
export function onPalette(cb) { listeners.add(cb); cb(currentPalette()); return () => listeners.delete(cb); }

/**
 * Включить палитры на странице.
 * @param {{fallback?: string, mount?: Element|null, label?: string|false, collapsible?: boolean, dock?: Array<{el: Element, before?: Element|null, media?: string, inline?: boolean}>}} o
 * fallback — палитра стиля по умолчанию, если гость ещё не выбирал; mount — куда поставить переключатель
 * (по умолчанию плавающий в левом нижнем углу); label — подпись, false — без подписи;
 * collapsible — свёрнутая круглая кнопка, которая разворачивает ряд кружков (по умолчанию: для плавающего);
 * dock — места, куда переключатель переезжает с плавающего, чтобы не лежать поверх текста:
 *   [{ el, before?, media?, inline? }] — первое место, чей media-запрос совпал (или без media), забирает переключатель;
 *   кнопка встаёт в el перед before, ряд раскрывается под ней; inline: true — в меню ряд кружков виден сразу, без кнопки.
 */
export function initPalette(o = {}) {
  const start = byId(stored()) || byId(o.fallback) || PALETTES[0];
  const collapsible = o.collapsible ?? !o.mount;
  const pill = document.createElement('div');
  pill.className = 'pal-switch' + (o.mount ? '' : ' pal-switch--fixed');
  pill.setAttribute('role', 'group');
  pill.setAttribute('aria-label', 'Цветовая палитра');
  if (o.label !== false) {
    const s = document.createElement('span');
    s.className = 'pal-switch__label';
    s.textContent = o.label || 'Цвета';
    pill.append(s);
  }
  for (const p of PALETTES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.id = p.id;
    b.title = p.name;
    b.setAttribute('aria-label', 'Палитра «' + p.name + '»');
    b.style.setProperty('--a', p.accent);
    b.style.setProperty('--b', p.accent2);
    b.style.setProperty('--c', p.bg);
    b.addEventListener('click', () => {
      setPalette(p.id);
      // ряд был раскрыт кнопкой — сворачиваем и возвращаем фокус на неё (ряд, открытый всегда, не трогаем)
      if (entry && !entry.pill.hidden) entry.close(true);
    });
    pill.append(b);
  }

  let wrap = pill;
  let entry = null;
  if (collapsible) {
    bindDocument();
    wrap = document.createElement('div');
    wrap.className = 'pal-float' + (o.mount ? '' : ' pal-float--fixed');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'pal-float__toggle';
    toggle.setAttribute('aria-expanded', 'false');
    pill.id = 'pal-list-' + (++uid);
    toggle.setAttribute('aria-controls', pill.id);
    pill.hidden = true;
    let inline = false;
    const close = (focus) => {
      if (inline) return;
      pill.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      if (focus) toggle.focus();
    };
    entry = { toggle, pill, wrap, close };
    floats.add(entry);
    toggle.addEventListener('click', () => {
      if (pill.hidden) { pill.hidden = false; toggle.setAttribute('aria-expanded', 'true'); }
      else close(false);
    });
    // фокус ушёл клавишей Tab за пределы переключателя — сворачиваем
    wrap.addEventListener('focusout', (e) => { if (!pill.hidden && e.relatedTarget && !wrap.contains(e.relatedTarget)) close(false); });
    wrap.append(toggle, pill);
    const docks = (o.dock || []).filter((d) => d && d.el).map((d) => ({ ...d, mq: d.media ? matchMedia(d.media) : null }));
    const place = () => {
      const d = docks.find((x) => !x.mq || x.mq.matches) || null;
      const parent = d ? d.el : (o.mount || document.body);
      close(false);
      inline = !!(d && d.inline);
      toggle.setAttribute('aria-expanded', 'false');
      toggle.hidden = inline;
      pill.hidden = !inline;
      wrap.classList.toggle('pal-float--fixed', !d && !o.mount);
      wrap.classList.toggle('pal-float--dock', !!d && !inline);
      wrap.classList.toggle('pal-float--inline', inline);
      pill.classList.toggle('pal-switch--fixed', !d && !o.mount);
      const before = d && d.before && d.before.parentNode === parent ? d.before : null;
      if (wrap.parentNode !== parent || (before && wrap.nextSibling !== before)) parent.insertBefore(wrap, before);
    };
    for (const d of docks) if (d.mq) d.mq.addEventListener('change', place);
    place();
  } else (o.mount || document.body).append(wrap);
  setPalette(start.id, false);
  return wrap;
}
