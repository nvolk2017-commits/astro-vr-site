// Пак «Эффекты» (раздел «Эффекты»): эффекты от прокрутки. Своя реализация на чистом CSS и JS:
// IntersectionObserver, прокрутка через requestAnimationFrame, CSS-переменные, transform и opacity.
// Закреплённые части держит position: sticky: секция такого блока обрезает содержимое через overflow: clip
// (clip не создаёт область прокрутки, и sticky работает от окна). Если выше по дереву всё же есть overflow: hidden
// (например, рамка галереи), поведение переходит на запасной путь: сдвиг transform по прокрутке.
// Без JS, при «меньше движения» и на сенсорном экране блок показан спокойно и целиком: класс is-fx
// ставит поведение только тогда, когда эффект включён.

import { BRAND, FACTS, INCLUDED, FAQ, KANIKULY, ASTRO_GAMES, MINECRAFT, VR_GAMES, PRODUCTS } from '../../shared/data.js';

// Первое предложение строки из data.js (с точкой на конце).
const first = (s) => {
  const t = String(s || '').split('. ')[0];
  return /[.!?]$/.test(t) ? t : t + '.';
};

const aboutParts = BRAND.about.split('. ');

// ---------- общие куски render ----------

// Картинка по ссылке. Пустая ссылка: на холсте — заготовка с подписью, на сайте — ничего.
function pic(ctx, ref, alt, cls, base, eager) {
  const src = ctx.url(ref);
  if (!src) return ctx.mode === 'edit' ? `<span class="t-small" style="display:grid;place-items:center;min-height:96px;height:100%;border:1px dashed var(--c-line);border-radius:var(--radius);color:var(--c-soft)">Картинка не выбрана</span>` : '';
  return `<img class="${cls}" src="${ctx.esc(src)}" alt="${ctx.esc(alt || '')}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}

// Видео вместо картинки (если задано в p.video), иначе картинка p.image.
function media(ctx, p, cls, base, alt) {
  const v = ctx.url(p.video);
  if (v) return `<video class="${cls}" src="${ctx.esc(v)}" autoplay muted loop playsinline preload="metadata" aria-label="${ctx.esc(alt || '')}"></video>`;
  return pic(ctx, p.image, alt, cls, base);
}

// Надпись, заголовок и текст над блоком. В режиме холста пустые поля остаются правимыми.
function headHtml(ctx, p, base) {
  const edit = ctx.mode === 'edit';
  const eyebrow = p.eyebrow || edit ? `<p class="t-eyebrow ${base}__eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow || '')}</p>` : '';
  const title = p.title || edit ? `<h2 class="t-h2 ${base}__title"${ctx.edit('title')}>${ctx.esc(p.title || '')}</h2>` : '';
  const text = p.text || edit ? `<p class="t-lead ${base}__lead"${ctx.edit('text')}>${ctx.esc(p.text || '')}</p>` : '';
  if (!eyebrow && !title && !text) return '';
  return `<div class="${base}__head">${eyebrow}${title}${text}</div>`;
}

const headCss = (b) => `
.${b}__head { display: grid; gap: 16px; max-width: 880px; }
.blk--a-center .${b}__head { margin-left: auto; margin-right: auto; }
.blk--a-right .${b}__head { margin-left: auto; }
.${b}__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.${b}__lead { color: var(--c-soft); max-width: 640px; }
.blk--a-center .${b}__lead { margin-left: auto; margin-right: auto; }
`;

// Поля, которые повторяются у многих блоков.
const F_EYEBROW = { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' };
const F_TITLE = { key: 'title', label: 'Заголовок', type: 'textarea' };
const F_TEXT = { key: 'text', label: 'Текст', type: 'textarea' };
const F_IMAGE = { key: 'image', label: 'Картинка', type: 'image' };
const F_VIDEO = { key: 'video', label: 'Видео вместо картинки', type: 'video', hint: 'Если задано, на сайте показывается видео, а не картинка' };
const F_ALT = { key: 'alt', label: 'Описание картинки для поисковых систем', type: 'text' };

// ---------- 1. fx.expandMedia ----------

const expandMedia = {
  type: 'fx.expandMedia',
  name: 'Обложка: картинка раскрывается на весь экран',
  category: 'fx',
  keywords: ['раскрытие', 'обложка', 'видео', 'прокрутка', 'картинка', 'эффект'],
  boxDefaults: { width: 'full', padTop: 64, padBottom: 64 },
  defaults: () => ({
    eyebrow: 'Программа на праздник',
    title: KANIKULY.title,
    text: KANIKULY.lead,
    image: '../shared/img/ka-cover.webp',
    video: '',
    alt: 'Герои «Галактических каникул» в космической арене',
  }),
  fields: [
    F_EYEBROW,
    { key: 'title', label: 'Заголовок (расходится в стороны)', type: 'text' },
    F_TEXT,
    F_IMAGE,
    F_VIDEO,
    F_ALT,
  ],
  render(p, ctx) {
    const title = p.title || '';
    return `
      <div class="b-fx-expandMedia__track" data-rt="fxExpand">
        <div class="b-fx-expandMedia__pin">
          <figure class="b-fx-expandMedia__media">${media(ctx, p, 'b-fx-expandMedia__img', 'b-fx-expandMedia__media', p.alt)}</figure>
          <div class="b-fx-expandMedia__copy">
            ${p.eyebrow || ctx.mode === 'edit' ? `<p class="t-eyebrow b-fx-expandMedia__eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow || '')}</p>` : ''}
            <h2 class="b-fx-expandMedia__title t-h2" data-t="${ctx.esc(title)}"${ctx.edit('title')}>${ctx.esc(title)}</h2>
            ${p.text || ctx.mode === 'edit' ? `<p class="b-fx-expandMedia__text t-lead"${ctx.edit('text')}>${ctx.esc(p.text || '')}</p>` : ''}
          </div>
        </div>
      </div>`;
  },
  css: `
.b-fx-expandMedia.blk { overflow: clip; }
.b-fx-expandMedia__track { position: relative; }
.b-fx-expandMedia__media { position: relative; margin: 0; aspect-ratio: 16 / 9; border-radius: var(--radius); overflow: hidden; background: var(--c-surface); }
.b-fx-expandMedia__img { width: 100%; height: 100%; object-fit: cover; }
.b-fx-expandMedia__copy { display: grid; gap: 12px; justify-items: center; text-align: center; margin-top: 24px; }
.b-fx-expandMedia__eyebrow { color: var(--c-soft); }
/* размер и межстрочный — общие от .t-h2, как у остальных заголовков секций */
.b-fx-expandMedia__title { position: relative; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-expandMedia__text { max-width: 640px; color: var(--c-soft); }
.b-fx-expandMedia__track.is-fx { height: 240vh; margin: 0 calc(var(--gutter) * -1); }
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__pin { position: absolute; top: 0; left: 0; right: 0; height: 100vh; overflow: hidden; will-change: transform; }
.b-fx-expandMedia__track.is-stick .b-fx-expandMedia__pin { position: sticky; top: 0; }
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__media { position: absolute; inset: 0; aspect-ratio: auto; border-radius: var(--radius); transform: translate3d(0, calc((1 - var(--fx-p, 0)) * 16vh), 0) scale(var(--fx-sx, 0.42), var(--fx-sy, 0.378)); will-change: transform; }
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__media::after { content: ''; position: absolute; inset: 0; background: var(--c-bg); opacity: calc(var(--fx-p, 0) * 0.5); pointer-events: none; }
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__copy { position: absolute; inset: 0; margin: 0; z-index: 2; align-content: start; padding-top: 14vh; }
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__title { color: transparent; }
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__title::before,
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__title::after { content: attr(data-t); position: absolute; inset: 0; color: var(--c-ink); pointer-events: none; }
/* линия разреза — между словами ближе к середине (--fx-cut ставит поведение), чтобы слово не рвалось пополам */
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__title::before { clip-path: inset(-8px calc(100% - var(--fx-cut, 50%)) -8px -8px); transform: translate3d(calc(var(--fx-p, 0) * -34vw), 0, 0); }
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__title::after { clip-path: inset(-8px -8px -8px var(--fx-cut, 50%)); transform: translate3d(calc(var(--fx-p, 0) * 34vw), 0, 0); }
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__text,
.b-fx-expandMedia__track.is-fx .b-fx-expandMedia__eyebrow { opacity: clamp(0, calc(1 - var(--fx-p, 0) * 5), 1); }
@media (max-width: 767px) {
  .b-fx-expandMedia__copy { margin-top: 16px; }
}
`,
  reload: false,
};

// Поведение: картинка (или видео) растёт от размера карточки до всего экрана, заголовок расходится.
function fxExpand(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  // sticky работает, только если выше нет области прокрутки (overflow: hidden/auto/scroll)
  var stick = true;
  for (var an = root.parentElement; an && an !== document.body; an = an.parentElement) {
    var ov = getComputedStyle(an);
    if (/hidden|auto|scroll/.test(ov.overflowX + ' ' + ov.overflowY)) { stick = false; break; }
  }
  if (stick) root.classList.add('is-stick');
  var pin = root.querySelector('.b-fx-expandMedia__pin');
  // разрез заголовка: пробел, ближайший к середине строки (в пикселях от левого края заголовка)
  var title = root.querySelector('.b-fx-expandMedia__title');
  function cut() {
    if (!title || !title.firstChild || title.firstChild.nodeType !== 3 || !document.createRange) return;
    var node = title.firstChild, txt = node.textContent, tr = title.getBoundingClientRect();
    var rg = document.createRange();
    rg.selectNodeContents(node);
    var all = rg.getBoundingClientRect();
    var mid = all.left + all.width / 2, best = -1, bestD = 1e9;
    for (var i = 0; i < txt.length; i++) {
      if (txt.charAt(i) !== ' ') continue;
      rg.setStart(node, i); rg.setEnd(node, i + 1);
      var b = rg.getBoundingClientRect();
      var d = Math.abs(b.left + b.width / 2 - mid);
      if (b.width && d < bestD) { bestD = d; best = b.left + b.width / 2 - tr.left; }
    }
    title.style.setProperty('--fx-cut', best >= 0 ? best.toFixed(1) + 'px' : '50%');
  }
  cut();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(cut);
  window.addEventListener('resize', cut);
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var r = root.getBoundingClientRect();
    var span = Math.max(1, r.height - vh);
    var p = Math.min(1, Math.max(0, -r.top / span));
    if (!stick) pin.style.transform = 'translate3d(0,' + Math.min(span, Math.max(0, -r.top)).toFixed(1) + 'px,0)';
    var e = Math.min(1, p / 0.7);
    e = e * e * (3 - 2 * e);
    // старт — карточка 16:9 (по ширине 42%, по высоте столько же по пропорции), финиш — весь экран
    var sy0 = Math.min(1, 0.42 * 0.5625 * window.innerWidth / vh);
    root.style.setProperty('--fx-p', e.toFixed(4));
    root.style.setProperty('--fx-sx', (0.42 + 0.58 * e).toFixed(4));
    root.style.setProperty('--fx-sy', (sy0 + (1 - sy0) * e).toFixed(4));
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- 2. fx.deviceScroll ----------

const deviceScroll = {
  type: 'fx.deviceScroll',
  name: 'Экран в перспективе выпрямляется',
  category: 'fx',
  keywords: ['экран', 'устройство', 'перспектива', 'видео', 'прокрутка', 'эффект'],
  boxDefaults: { padTop: 80, padBottom: 80 },
  defaults: () => ({
    eyebrow: 'Для всей семьи',
    title: 'Игры для всех возрастов',
    text: FAQ[1][1],
    image: '../shared/img/g01.webp',
    video: '',
    alt: 'Игроки в игровой зоне ASTRO VR',
  }),
  fields: [F_EYEBROW, F_TITLE, F_TEXT, F_IMAGE, F_VIDEO, F_ALT],
  render(p, ctx) {
    return `${headHtml(ctx, p, 'b-fx-deviceScroll')}
      <div class="b-fx-deviceScroll__persp" data-rt="fxDevice">
        <div class="b-fx-deviceScroll__device">
          <div class="b-fx-deviceScroll__screen">${media(ctx, p, 'b-fx-deviceScroll__img', 'b-fx-deviceScroll__screen', p.alt)}</div>
        </div>
      </div>`;
  },
  css: headCss('b-fx-deviceScroll') + `
.b-fx-deviceScroll__persp { perspective: 1200px; margin-top: 48px; }
.b-fx-deviceScroll__device { position: relative; margin: 0 auto; max-width: 960px; padding: 12px; border: 1px solid var(--c-line); border-radius: calc(var(--radius) * 1.5); background: var(--c-surface); box-shadow: var(--shadow); transform-origin: 50% 0; will-change: transform; }
.b-fx-deviceScroll__screen { position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: var(--radius); background: var(--c-bg); }
.b-fx-deviceScroll__img { width: 100%; height: 100%; object-fit: cover; }
.b-fx-deviceScroll__persp.is-fx .b-fx-deviceScroll__device { transform: rotateX(calc((1 - var(--fx-t, 0)) * 28deg)) scale(calc(0.9 + 0.1 * var(--fx-t, 0))); }
@media (max-width: 767px) {
  .b-fx-deviceScroll__persp { margin-top: 32px; }
  .b-fx-deviceScroll__device { padding: 8px; }
}
`,
};

// Поведение: наклон уменьшается, пока блок поднимается по экрану; в конце экран плоский.
function fxDevice(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var r = root.getBoundingClientRect();
    var t = Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (vh * 0.6)));
    t = t * t * (3 - 2 * t);
    root.style.setProperty('--fx-t', t.toFixed(4));
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- 3. fx.stackCards ----------

const stackCards = {
  type: 'fx.stackCards',
  name: 'Карточки складываются стопкой',
  category: 'fx',
  keywords: ['карточки', 'стопка', 'липкие', 'прокрутка', 'эффект'],
  boxDefaults: { padTop: 80, padBottom: 80 },
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    title: 'Что входит в выезд',
    items: [
      { title: 'Доставка и монтаж', text: 'Привозим автономные шлемы и за 15 минут собираем игровую зону.' },
      { title: 'Оператор на площадке', text: INCLUDED[1] + '.' },
      { title: 'Фото каждого гостя', text: 'Фото каждого гостя в шлеме и видеомонтаж лучших моментов на следующий день.' },
      { title: 'Финал с номинациями', text: INCLUDED[3] + '.' },
    ],
  }),
  fields: [
    F_EYEBROW,
    F_TITLE,
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 5,
      item: () => ({ title: 'Новая карточка', text: 'Текст карточки' }),
      fields: [
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items : [];
    const cards = items.map((it, i) => {
      const t = it || {};
      return `<article class="b-fx-stackCards__card card" style="--i:${i}">
        <p class="t-eyebrow b-fx-stackCards__num">${String(i + 1).padStart(2, '0')}</p>
        <h3 class="t-h3 b-fx-stackCards__title"${ctx.edit(`items.${i}.title`)}>${ctx.esc(t.title || '')}</h3>
        ${t.text || ctx.mode === 'edit' ? `<p class="t-lead b-fx-stackCards__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(t.text || '')}</p>` : ''}
      </article>`;
    }).join('');
    return `${headHtml(ctx, p, 'b-fx-stackCards')}<div class="b-fx-stackCards__stack" data-rt="fxStack">${cards}</div>`;
  },
  css: headCss('b-fx-stackCards') + `
.b-fx-stackCards.blk { overflow: clip; }
.b-fx-stackCards__stack { position: relative; display: grid; gap: 16px; margin-top: 40px; }
.b-fx-stackCards__card { position: relative; display: grid; align-content: start; gap: 12px; padding: 32px; z-index: var(--i, 0); transform: translate3d(0, var(--fx-y, 0px), 0) scale(var(--fx-k, 1)); transform-origin: 50% 0; will-change: transform; }
.b-fx-stackCards__card::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: var(--c-ink); opacity: calc(var(--fx-dim, 0) * 0.16); pointer-events: none; }
.b-fx-stackCards__num { color: var(--c-soft); }
.b-fx-stackCards__title { font-family: var(--font-head); color: var(--c-ink); }
.b-fx-stackCards__text { color: var(--c-soft); max-width: 640px; }
.b-fx-stackCards__stack.is-fx .b-fx-stackCards__card { min-height: min(40vh, 360px); }
.b-fx-stackCards__stack.is-stick .b-fx-stackCards__card { position: sticky; top: calc(12vh + var(--i, 0) * 24px); }
@media (max-width: 767px) {
  .b-fx-stackCards__card { padding: 24px; }
}
`,
};

// Поведение: каждая карточка прилипает к верхней линии и уходит под следующую; предыдущая чуть темнеет и сжимается.
function fxStack(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  // sticky работает, только если выше нет области прокрутки (overflow: hidden/auto/scroll)
  var stick = true;
  for (var an = root.parentElement; an && an !== document.body; an = an.parentElement) {
    var ov = getComputedStyle(an);
    if (/hidden|auto|scroll/.test(ov.overflowX + ' ' + ov.overflowY)) { stick = false; break; }
  }
  if (stick) root.classList.add('is-stick');
  var cards = root.querySelectorAll('.b-fx-stackCards__card');
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var sr = root.getBoundingClientRect();
    var top0 = Math.round(vh * 0.12);
    // сначала все чтения размеров, потом все записи: иначе каждая карточка заново пересчитывает стили
    var rh = root.offsetHeight, hs = [], offs = [], tops = [];
    for (var j = 0; j < cards.length; j++) {
      hs.push(cards[j].offsetHeight);
      offs.push(cards[j].offsetTop);
      tops.push(cards[j].getBoundingClientRect().top);
    }
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var h = hs[i];
      var top = top0 + i * 24;
      var natural = sr.top + offs[i];
      var maxY = Math.max(0, rh - offs[i] - h);
      var y = stick ? 0 : Math.min(maxY, Math.max(0, top - natural));
      var s = 0;
      if (i + 1 < cards.length) {
        // без закрепления следующая карточка тоже сдвинута: её место на экране = природное + её сдвиг
        var nextTop = stick ? tops[i + 1] : sr.top + offs[i + 1] + Math.min(Math.max(0, rh - offs[i + 1] - hs[i + 1]), Math.max(0, top0 + (i + 1) * 24 - (sr.top + offs[i + 1])));
        s = Math.min(1, Math.max(0, (top + h - nextTop) / h));
      }
      c.style.setProperty('--fx-y', y.toFixed(1) + 'px');
      c.style.setProperty('--fx-k', (1 - 0.05 * s).toFixed(4));
      c.style.setProperty('--fx-dim', s.toFixed(4));
    }
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- 4. fx.horizontal ----------

const horizontal = {
  type: 'fx.horizontal',
  name: 'Лента карточек уходит вбок при прокрутке',
  category: 'fx',
  keywords: ['горизонтальная', 'лента', 'карточки', 'слайдер', 'прокрутка', 'эффект'],
  boxDefaults: { padTop: 80, padBottom: 80 },
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    title: 'Программы и игры',
    items: [
      { title: 'ASTRO Games', text: first(ASTRO_GAMES.lead), image: '../shared/img/ag-arena.webp' },
      { title: 'Майнкрафт VR', text: first(MINECRAFT.lead), image: '../shared/img/mcq-hero.webp' },
      { title: 'VR-игры', text: first(VR_GAMES.lead), image: '../shared/img/g06.webp' },
      { title: 'Товары', text: first(PRODUCTS.lead), image: '../shared/img/poster-igroteka-promo.webp' },
      { title: KANIKULY.title, text: first(KANIKULY.lead), image: '../shared/img/finale.webp' },
    ],
  }),
  fields: [
    F_EYEBROW,
    F_TITLE,
    F_TEXT,
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 8,
      item: () => ({ title: 'Новая карточка', text: 'Текст карточки', image: '' }),
      fields: [
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
        { key: 'image', label: 'Картинка', type: 'image' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items : [];
    const cards = items.map((it, i) => {
      const t = it || {};
      return `<li class="b-fx-horizontal__item card">
        ${pic(ctx, t.image, t.title, 'b-fx-horizontal__img', 'b-fx-horizontal__item', false)}
        <h3 class="t-h4 b-fx-horizontal__title"${ctx.edit(`items.${i}.title`)}>${ctx.esc(t.title || '')}</h3>
        ${t.text || ctx.mode === 'edit' ? `<p class="t-small b-fx-horizontal__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(t.text || '')}</p>` : ''}
      </li>`;
    }).join('');
    return `${headHtml(ctx, p, 'b-fx-horizontal')}
      <div class="b-fx-horizontal__track" data-rt="fxHorizontal">
        <div class="b-fx-horizontal__pin">
          <ul class="b-fx-horizontal__row">${cards}</ul>
        </div>
      </div>`;
  },
  css: headCss('b-fx-horizontal') + `
.b-fx-horizontal.blk { overflow: clip; }
.b-fx-horizontal__track { position: relative; margin-top: 40px; }
.b-fx-horizontal__pin { overflow-x: auto; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; padding-bottom: 8px; }
.b-fx-horizontal__row { display: flex; gap: 24px; width: max-content; }
.b-fx-horizontal__item { position: relative; display: grid; align-content: start; gap: 12px; width: min(360px, 78vw); padding: 20px; scroll-snap-align: start; }
.b-fx-horizontal__img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: var(--radius); background: var(--c-bg); }
.b-fx-horizontal__title { font-family: var(--font-head); color: var(--c-ink); }
.b-fx-horizontal__text { color: var(--c-soft); }
.b-fx-horizontal__track.is-fx .b-fx-horizontal__pin { position: absolute; top: 0; left: 0; right: 0; height: 100vh; overflow: hidden; scroll-snap-type: none; will-change: transform; }
.b-fx-horizontal__track.is-stick .b-fx-horizontal__pin { position: sticky; }
.b-fx-horizontal__track.is-fx .b-fx-horizontal__pin { display: flex; align-items: center; }
.b-fx-horizontal__track.is-fx .b-fx-horizontal__row { transform: translate3d(calc(var(--fx-x, 0) * 1px), 0, 0); will-change: transform; }
.b-fx-horizontal__track.is-fx .b-fx-horizontal__item { width: min(420px, 34vw); }
`,
};

// Поведение: высота ленты равна пути по горизонтали; закреплённая лента едет вбок вместе с прокруткой.
function fxHorizontal(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  // sticky работает, только если выше нет области прокрутки (overflow: hidden/auto/scroll)
  var stick = true;
  for (var an = root.parentElement; an && an !== document.body; an = an.parentElement) {
    var ov = getComputedStyle(an);
    if (/hidden|auto|scroll/.test(ov.overflowX + ' ' + ov.overflowY)) { stick = false; break; }
  }
  if (stick) root.classList.add('is-stick');
  var pin = root.querySelector('.b-fx-horizontal__pin');
  var row = root.querySelector('.b-fx-horizontal__row');
  var queued = false, lastH = '';
  function tick() {
    var vh = window.innerHeight;
    var maxX = Math.max(0, row.scrollWidth - pin.clientWidth);
    var r = root.getBoundingClientRect();
    // высоту меняем только при смене размеров: запись высоты каждый кадр заставляла пересчитывать раскладку страницы
    var hh = (maxX + vh) + 'px';
    if (hh !== lastH) { lastH = hh; root.style.height = hh; r = root.getBoundingClientRect(); }
    var span = Math.max(1, maxX);
    var p = Math.min(1, Math.max(0, -r.top / span));
    if (!stick) pin.style.transform = 'translate3d(0,' + Math.min(maxX, Math.max(0, -r.top)).toFixed(1) + 'px,0)';
    row.style.setProperty('--fx-x', (-p * maxX).toFixed(1));
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- 5. fx.parallax ----------

const parallax = {
  type: 'fx.parallax',
  name: 'Слои с разной скоростью',
  category: 'fx',
  keywords: ['параллакс', 'слои', 'фон', 'герой', 'прокрутка', 'эффект'],
  boxDefaults: { padTop: 64, padBottom: 64 },
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    title: aboutParts[0],
    text: aboutParts.slice(1).join('. '),
    image: '../shared/img/lobby.webp',
    hero: '../shared/img/m-alien-jump.webp',
    buttons: [
      { text: 'Позвонить', href: BRAND.phoneHref, kind: 'primary', target: '' },
      { text: 'Написать в Telegram', href: BRAND.telegram, kind: 'outline', target: '_blank' },
    ],
    strength: 60,
  }),
  fields: [
    { key: 'image', label: 'Фон (самый дальний слой)', type: 'image' },
    { key: 'hero', label: 'Фигура переднего плана (лучше с прозрачным фоном)', type: 'image' },
    F_EYEBROW,
    F_TITLE,
    F_TEXT,
    {
      key: 'buttons', label: 'Кнопки', type: 'list', itemLabel: 'Кнопка', max: 2,
      item: () => ({ text: 'Кнопка', href: '', kind: 'outline', target: '' }),
      fields: [
        { key: 'text', label: 'Текст', type: 'text' },
        { key: 'href', label: 'Ссылка', type: 'link' },
        {
          key: 'kind', label: 'Вид', type: 'select',
          options: [['primary', 'Основная'], ['outline', 'Контурная'], ['ghost', 'Текстовая']],
        },
        { key: 'target', label: 'Открывать', type: 'select', options: [['', 'В этом окне'], ['_blank', 'В новом окне']] },
      ],
    },
    { key: 'strength', label: 'Сила сдвига слоёв, %', type: 'range', min: 0, max: 100, step: 10, hint: '0 выключает движение' },
  ],
  render(p, ctx) {
    const buttons = (Array.isArray(p.buttons) ? p.buttons : [])
      .map((b, i) => (b && (b.text || ctx.mode === 'edit') ? ctx.button(b, `buttons.${i}`) : ''))
      .join('');
    const k = Math.min(100, Math.max(0, Number(p.strength) || 0)) / 100;
    return `
      <div class="b-fx-parallax__box" data-rt="fxParallax" data-k="${k}">
        <div class="b-fx-parallax__bg">${pic(ctx, p.image, '', 'b-fx-parallax__img', 'b-fx-parallax__bg', false)}</div>
        <div class="b-fx-parallax__veil"></div>
        <div class="b-fx-parallax__hero">${pic(ctx, p.hero, '', 'b-fx-parallax__heroImg', 'b-fx-parallax__hero', false)}</div>
        <div class="b-fx-parallax__text">
          ${p.eyebrow || ctx.mode === 'edit' ? `<p class="t-eyebrow b-fx-parallax__eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow || '')}</p>` : ''}
          ${p.title || ctx.mode === 'edit' ? `<h2 class="t-h2 b-fx-parallax__title"${ctx.edit('title')}>${ctx.esc(p.title || '')}</h2>` : ''}
          ${p.text || ctx.mode === 'edit' ? `<p class="t-lead b-fx-parallax__lead"${ctx.edit('text')}>${ctx.esc(p.text || '')}</p>` : ''}
          ${buttons ? `<div class="btn-row b-fx-parallax__buttons">${buttons}</div>` : ''}
        </div>
      </div>`;
  },
  css: `
.b-fx-parallax__box { position: relative; overflow: hidden; isolation: isolate; display: grid; align-items: center; min-height: min(80vh, 640px); border-radius: var(--radius); background: var(--c-surface); }
.b-fx-parallax__bg, .b-fx-parallax__hero { position: absolute; z-index: -3; left: 0; right: 0; top: -20%; bottom: -20%; will-change: transform; }
.b-fx-parallax__img { width: 100%; height: 100%; object-fit: cover; }
.b-fx-parallax__bg:empty, .b-fx-parallax__hero:empty { display: none; }
.b-fx-parallax__veil { position: absolute; inset: 0; z-index: -2; background: linear-gradient(90deg, color-mix(in srgb, var(--c-bg) 90%, transparent) 0%, color-mix(in srgb, var(--c-bg) 40%, transparent) 60%, transparent 100%); }
.b-fx-parallax__hero { top: auto; bottom: 0; left: auto; right: 4%; width: min(40%, 380px); height: 92%; z-index: -1; }
.b-fx-parallax__heroImg { width: 100%; height: 100%; object-fit: contain; object-position: bottom right; }
.b-fx-parallax__text { position: relative; z-index: 1; display: grid; gap: 16px; max-width: 560px; padding: 56px 48px; }
.b-fx-parallax__eyebrow { color: var(--c-soft); }
.b-fx-parallax__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-parallax__lead { color: var(--c-soft); }
.b-fx-parallax__buttons { margin-top: 8px; }
@media (max-width: 767px) {
  .b-fx-parallax__box { align-content: start; }
  .b-fx-parallax__text { padding: 32px 24px 0; }
  /* фигура — под текстом в общем потоке, а не поверх кнопок: высота блока на телефоне зависит от текста */
  .b-fx-parallax__hero { position: relative; order: 2; top: auto; right: auto; bottom: auto; left: auto; justify-self: end; width: 72%; height: 240px; margin-right: -4%; }
  /* на телефоне текст идёт во всю ширину: вуаль сверху вниз, чтобы текст и кнопки читались поверх фона и фигуры */
  .b-fx-parallax__veil { background: linear-gradient(180deg, color-mix(in srgb, var(--c-bg) 92%, transparent) 0%, color-mix(in srgb, var(--c-bg) 84%, transparent) 62%, color-mix(in srgb, var(--c-bg) 20%, transparent) 100%); }
}
`,
};

// Поведение: фон, фигура и текст смещаются с разной скоростью относительно центра экрана.
function fxParallax(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  var k = Number(root.getAttribute('data-k'));
  if (!(k > 0)) return;
  root.classList.add('is-fx');
  var bg = root.querySelector('.b-fx-parallax__bg');
  var hero = root.querySelector('.b-fx-parallax__hero');
  var text = root.querySelector('.b-fx-parallax__text');
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var r = root.getBoundingClientRect();
    var c = vh / 2 - (r.top + r.height / 2);
    var lim = r.height * 0.18;
    var bgY = Math.max(-lim, Math.min(lim, c * 0.3 * k));
    var heroY = Math.max(-r.height * 0.1, Math.min(r.height * 0.1, c * 0.12 * k));
    var textY = Math.max(-24, Math.min(24, -c * 0.08 * k));
    bg.style.transform = 'translate3d(0,' + bgY.toFixed(1) + 'px,0)';
    hero.style.transform = 'translate3d(0,' + heroY.toFixed(1) + 'px,0)';
    text.style.transform = 'translate3d(0,' + textY.toFixed(1) + 'px,0)';
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- 6. fx.textReveal ----------

const textReveal = {
  type: 'fx.textReveal',
  name: 'Абзац проявляется по словам',
  category: 'fx',
  keywords: ['текст', 'слова', 'проявление', 'абзац', 'прокрутка', 'эффект'],
  boxDefaults: { padTop: 96, padBottom: 96 },
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    text: BRAND.about,
  }),
  fields: [F_EYEBROW, { key: 'text', label: 'Текст абзаца', type: 'textarea' }],
  render(p, ctx) {
    const parts = String(p.text || '').split(/(\s+)/).filter((s) => s !== '');
    let i = 0;
    const count = parts.filter((s) => /\S/.test(s)).length;
    const body = parts.map((s) => (/\S/.test(s)
      ? `<span class="b-fx-textReveal__w" style="--fx-i:${i++}">${ctx.esc(s)}</span>`
      : ctx.esc(s))).join('');
    return `
      ${p.eyebrow || ctx.mode === 'edit' ? `<p class="t-eyebrow b-fx-textReveal__eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow || '')}</p>` : ''}
      <div class="b-fx-textReveal__box" data-rt="fxReveal" style="--fx-n:${count}">
        <p class="b-fx-textReveal__text">${body}</p>
      </div>`;
  },
  css: `
.b-fx-textReveal__eyebrow { color: var(--c-soft); margin-bottom: 16px; }
.b-fx-textReveal__box { max-width: 1040px; }
.b-fx-textReveal__text { font-family: var(--font-head); font-size: clamp(24px, 3vw, 40px); line-height: 1.3; letter-spacing: -0.01em; color: var(--c-ink); text-wrap: pretty; }
.b-fx-textReveal__box.is-fx .b-fx-textReveal__w { opacity: calc(0.22 + 0.78 * clamp(0, var(--fx-p, 0) * var(--fx-n, 0) - var(--fx-i, 0), 1)); }
`,
};

// Поведение: прогресс 0..1, когда верх блока проходит от 85% до 35% высоты экрана; слова открываются через CSS.
function fxReveal(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var r = root.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5)));
    root.style.setProperty('--fx-p', p.toFixed(4));
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- 7. fx.pinSteps ----------

const pinSteps = {
  type: 'fx.pinSteps',
  name: 'Картинка закреплена, шаги меняют кадр',
  category: 'fx',
  keywords: ['шаги', 'закреплённая картинка', 'этапы', 'прокрутка', 'эффект'],
  boxDefaults: { padTop: 80, padBottom: 80 },
  defaults: () => ({
    eyebrow: 'Как проходит выезд',
    title: 'От приезда до финала',
    steps: [
      { title: 'Привозим шлемы', text: INCLUDED[0] + '.', image: '../shared/img/lobby.webp' },
      { title: 'Собираем зону за 15 минут', text: 'Монтаж игровой зоны занимает 15 минут. Для одной зоны нужно от 4 м².', image: '../shared/img/g01.webp' },
      { title: 'Играем с оператором', text: 'Оператор следит за безопасностью, помогает гостям и ведёт игры. Фото каждого гостя в шлеме.', image: '../shared/img/g04.webp' },
    ],
  }),
  fields: [
    F_EYEBROW,
    F_TITLE,
    {
      key: 'steps', label: 'Шаги', type: 'list', itemLabel: 'Шаг', max: 4,
      item: () => ({ title: 'Новый шаг', text: 'Текст шага', image: '' }),
      fields: [
        { key: 'title', label: 'Заголовок шага', type: 'text' },
        { key: 'text', label: 'Текст шага', type: 'textarea' },
        { key: 'image', label: 'Картинка шага', type: 'image' },
      ],
    },
  ],
  render(p, ctx) {
    const steps = Array.isArray(p.steps) ? p.steps : [];
    const list = steps.map((s, i) => {
      const t = s || {};
      return `<li class="b-fx-pinSteps__step" data-i="${i}">
        <div class="b-fx-pinSteps__copy">
          <p class="t-eyebrow b-fx-pinSteps__num">${String(i + 1).padStart(2, '0')}</p>
          <h3 class="t-h3 b-fx-pinSteps__title"${ctx.edit(`steps.${i}.title`)}>${ctx.esc(t.title || '')}</h3>
          ${t.text || ctx.mode === 'edit' ? `<p class="t-lead b-fx-pinSteps__text"${ctx.edit(`steps.${i}.text`)}>${ctx.esc(t.text || '')}</p>` : ''}
        </div>
        <figure class="b-fx-pinSteps__inline">${pic(ctx, t.image, t.title, 'b-fx-pinSteps__img', 'b-fx-pinSteps__inline', false)}</figure>
      </li>`;
    }).join('');
    const figs = steps.map((s, i) => {
      const t = s || {};
      return `<figure class="b-fx-pinSteps__fig" data-i="${i}">${pic(ctx, t.image, t.title, 'b-fx-pinSteps__img', 'b-fx-pinSteps__fig', false)}</figure>`;
    }).join('');
    return `${headHtml(ctx, p, 'b-fx-pinSteps')}
      <div class="b-fx-pinSteps__wrap" data-rt="fxPinSteps">
        <ol class="b-fx-pinSteps__steps">${list}</ol>
        <div class="b-fx-pinSteps__stage">
          <div class="b-fx-pinSteps__pin">${figs}</div>
        </div>
      </div>`;
  },
  css: headCss('b-fx-pinSteps') + `
.b-fx-pinSteps.blk { overflow: clip; }
.b-fx-pinSteps__wrap { display: grid; margin-top: 40px; }
.b-fx-pinSteps__steps { display: grid; gap: 32px; }
.b-fx-pinSteps__step { display: grid; gap: 16px; transition: opacity 400ms ease; }
.b-fx-pinSteps__num { color: var(--c-soft); }
.b-fx-pinSteps__title { font-family: var(--font-head); color: var(--c-ink); }
.b-fx-pinSteps__text { color: var(--c-soft); max-width: 560px; }
.b-fx-pinSteps__inline { margin: 0; aspect-ratio: 16 / 10; border-radius: var(--radius); overflow: hidden; background: var(--c-surface); }
.b-fx-pinSteps__img { width: 100%; height: 100%; object-fit: cover; }
.b-fx-pinSteps__stage { display: none; }
.b-fx-pinSteps__wrap.is-fx { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 48px; }
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__steps { gap: 0; }
/* текущий шаг отмечен линией и номером цвета акцента; остальные не бледнеют — текст держит контраст 4.5 */
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__step { min-height: 72vh; align-content: center; padding-left: 24px; border-left: 3px solid var(--c-line); transition: border-color 400ms ease; }
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__step.is-current { border-left-color: var(--c-accent); }
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__step.is-current .b-fx-pinSteps__num { color: var(--c-ink); }
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__inline { display: none; }
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__stage { display: block; position: relative; }
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__pin { position: absolute; top: 0; left: 0; right: 0; aspect-ratio: 4 / 3; max-height: 84vh; will-change: transform; }
.b-fx-pinSteps__wrap.is-stick .b-fx-pinSteps__pin { position: sticky; top: 12vh; }
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__fig { position: absolute; inset: 0; margin: 0; opacity: 0; border-radius: var(--radius); overflow: hidden; background: var(--c-surface); transition: opacity 500ms ease; }
.b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__fig.is-on { opacity: 1; }
@media (max-width: 767px) {
  .b-fx-pinSteps__wrap.is-fx { grid-template-columns: minmax(0, 1fr); }
  .b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__stage { display: none; }
  .b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__inline { display: block; }
  .b-fx-pinSteps__wrap.is-fx .b-fx-pinSteps__step { min-height: 0; padding: 24px 0; border-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .b-fx-pinSteps__step, .b-fx-pinSteps__fig { transition: none; }
}
`,
};

// Поведение: закреплённая картинка сдвигается так, чтобы оставаться у верха; текущий шаг — тот, что выше центра экрана.
function fxPinSteps(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  if (window.innerWidth < 768) return;
  root.classList.add('is-fx');
  // sticky работает, только если выше нет области прокрутки (overflow: hidden/auto/scroll)
  var stick = true;
  for (var an = root.parentElement; an && an !== document.body; an = an.parentElement) {
    var ov = getComputedStyle(an);
    if (/hidden|auto|scroll/.test(ov.overflowX + ' ' + ov.overflowY)) { stick = false; break; }
  }
  if (stick) root.classList.add('is-stick');
  var pin = root.querySelector('.b-fx-pinSteps__pin');
  var steps = root.querySelectorAll('.b-fx-pinSteps__step');
  var figs = root.querySelectorAll('.b-fx-pinSteps__fig');
  var cur = -1;
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var r = root.getBoundingClientRect();
    // сначала чтения (шаги, высота закреплённой части), потом запись сдвига
    var idx = 0;
    for (var i = 0; i < steps.length; i++) {
      if (steps[i].getBoundingClientRect().top < vh * 0.55) idx = i;
    }
    if (!stick) {
      var y = Math.min(Math.max(0, vh * 0.12 - r.top), Math.max(0, r.height - pin.offsetHeight));
      pin.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    }
    if (idx !== cur) {
      cur = idx;
      for (var j = 0; j < steps.length; j++) {
        steps[j].classList.toggle('is-current', j === idx);
        if (figs[j]) figs[j].classList.toggle('is-on', j === idx);
      }
    }
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- 8. fx.counter ----------

const counter = {
  type: 'fx.counter',
  name: 'Цифры набегают при появлении',
  category: 'fx',
  keywords: ['цифры', 'счётчик', 'факты', 'числа', 'анимация', 'эффект'],
  boxDefaults: { padTop: 80, padBottom: 80 },
  defaults: () => ({
    eyebrow: 'В цифрах',
    title: 'Коротко о выезде',
    items: FACTS.map(([value, text]) => ({ value, text })),
  }),
  fields: [
    F_EYEBROW,
    F_TITLE,
    {
      key: 'items', label: 'Цифры', type: 'list', itemLabel: 'Цифра', max: 4,
      item: () => ({ value: '0', text: 'Подпись' }),
      fields: [
        { key: 'value', label: 'Значение (число в тексте анимируется)', type: 'text', hint: 'Например: от 4 м² или 15 минут' },
        { key: 'text', label: 'Подпись', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items : [];
    const cards = items.map((it, i) => {
      const t = it || {};
      return `<li class="b-fx-counter__item card">
        <b class="b-fx-counter__num"${ctx.edit(`items.${i}.value`)}>${ctx.esc(t.value || '')}</b>
        ${t.text || ctx.mode === 'edit' ? `<span class="t-small b-fx-counter__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(t.text || '')}</span>` : ''}
      </li>`;
    }).join('');
    return `${headHtml(ctx, p, 'b-fx-counter')}<ul class="b-fx-counter__list grid grid--4" data-rt="fxCounter">${cards}</ul>`;
  },
  css: headCss('b-fx-counter') + `
.b-fx-counter__list { margin-top: 40px; }
.b-fx-counter__item { display: grid; align-content: start; gap: 8px; padding: 24px; }
.b-fx-counter__num { font-family: var(--font-head); font-weight: 700; font-size: clamp(28px, 2.8vw, 44px); line-height: 1.1; color: var(--c-accent); font-variant-numeric: tabular-nums; }
.b-fx-counter__text { color: var(--c-soft); }
`,
};

// Поведение: при появлении блока числа идут от нуля к значению (один раз); при «меньше движения» и в редакторе — сразу значения.
function fxCounter(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || api.mode === 'edit' || !('IntersectionObserver' in window)) return;
  var nums = root.querySelectorAll('.b-fx-counter__num');
  var jobs = [];
  for (var i = 0; i < nums.length; i++) {
    var s = nums[i].textContent;
    var m = /\d+(?:[.,]\d+)?/.exec(s);
    if (!m) continue;
    var t = m[0];
    var sep = /[.,]/.exec(t);
    jobs.push({
      el: nums[i],
      text: s,
      pre: s.slice(0, m.index),
      suf: s.slice(m.index + t.length),
      to: parseFloat(t.replace(',', '.')),
      dec: sep ? t.length - sep.index - 1 : 0,
      sep: sep ? sep[0] : '',
    });
  }
  if (!jobs.length) return;
  function fmt(o, v) {
    var out = o.dec ? v.toFixed(o.dec) : String(Math.round(v));
    if (o.sep === ',') out = out.replace('.', ',');
    return o.pre + out + o.suf;
  }
  function run(o) {
    var t0 = null;
    var D = 1400;
    function step(now) {
      if (t0 === null) t0 = now;
      var t = Math.min(1, (now - t0) / D);
      var e = 1 - Math.pow(1 - t, 3);
      o.el.textContent = t < 1 ? fmt(o, o.to * e) : o.text;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  for (var j = 0; j < jobs.length; j++) jobs[j].el.textContent = fmt(jobs[j], 0);
  var io = new IntersectionObserver(function (entries) {
    for (var k = 0; k < entries.length; k++) {
      if (entries[k].isIntersecting) {
        io.disconnect();
        for (var q = 0; q < jobs.length; q++) run(jobs[q]);
        return;
      }
    }
  }, { threshold: 0.35 });
  io.observe(root);
}

// ---------- 9. fx.zoomGallery ----------

const zoomGallery = {
  type: 'fx.zoomGallery',
  name: 'Сетка картинок, центральная раскрывается',
  category: 'fx',
  keywords: ['галерея', 'сетка', 'фото', 'увеличение', 'прокрутка', 'эффект'],
  boxDefaults: { padTop: 80, padBottom: 80 },
  defaults: () => ({
    eyebrow: 'ASTRO Games',
    title: 'Игровые сцены',
    text: ASTRO_GAMES.lead,
    items: ['g01', 'g02', 'g03', 'g04', 'g05', 'g06', 'g07', 'g08', 'finale'].map((name) => ({
      image: `../shared/img/${name}.webp`,
      alt: 'Сцена из игры на арене',
      caption: '',
    })),
  }),
  fields: [
    F_EYEBROW,
    F_TITLE,
    F_TEXT,
    {
      key: 'items', label: 'Картинки (центральная раскрывается)', type: 'list', itemLabel: 'Картинка', max: 9,
      item: () => ({ image: '', alt: '', caption: '' }),
      fields: [
        { key: 'image', label: 'Картинка', type: 'image' },
        { key: 'alt', label: 'Описание картинки', type: 'text' },
        { key: 'caption', label: 'Подпись (необязательно)', type: 'text' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items.slice(0, 9) : [];
    const mid = items.length ? Math.floor((items.length - 1) / 2) : -1;
    const tiles = items.map((it, i) => {
      const t = it || {};
      return `<figure class="b-fx-zoomGallery__tile${i === mid ? ' b-fx-zoomGallery__tile--center' : ''}">
        ${pic(ctx, t.image, t.alt, 'b-fx-zoomGallery__img', 'b-fx-zoomGallery__tile', false)}
        ${t.caption || ctx.mode === 'edit' ? `<figcaption class="b-fx-zoomGallery__cap t-small"${ctx.edit(`items.${i}.caption`)}>${ctx.esc(t.caption || '')}</figcaption>` : ''}
      </figure>`;
    }).join('');
    return `${headHtml(ctx, p, 'b-fx-zoomGallery')}
      <div class="b-fx-zoomGallery__track" data-rt="fxZoom">
        <div class="b-fx-zoomGallery__pin">
          <div class="b-fx-zoomGallery__grid">${tiles}</div>
        </div>
      </div>`;
  },
  css: headCss('b-fx-zoomGallery') + `
.b-fx-zoomGallery.blk { overflow: clip; }
.b-fx-zoomGallery__track { position: relative; margin-top: 40px; }
.b-fx-zoomGallery__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.b-fx-zoomGallery__tile { position: relative; margin: 0; aspect-ratio: 4 / 3; overflow: hidden; border-radius: var(--radius); background: var(--c-surface); }
.b-fx-zoomGallery__img { width: 100%; height: 100%; object-fit: cover; }
.b-fx-zoomGallery__cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 8px 12px; background: var(--c-bg); color: var(--c-ink); }
.b-fx-zoomGallery__track.is-fx { height: 220vh; }
.b-fx-zoomGallery__track.is-fx .b-fx-zoomGallery__pin { position: absolute; top: 0; left: 0; right: 0; height: 100vh; overflow: hidden; will-change: transform; }
.b-fx-zoomGallery__track.is-stick .b-fx-zoomGallery__pin { position: sticky; }
.b-fx-zoomGallery__track.is-fx .b-fx-zoomGallery__grid { position: absolute; left: 50%; top: 50%; width: max-content; grid-template-columns: repeat(3, 24vw); gap: 2vw; transform: translate3d(calc(-50% + var(--fx-dx, 0px) * var(--fx-p, 0)), calc(-50% + var(--fx-dy, 0px) * var(--fx-p, 0)), 0); will-change: transform; }
.b-fx-zoomGallery__track.is-fx .b-fx-zoomGallery__tile { transform-origin: 50% 50%; }
.b-fx-zoomGallery__track.is-fx .b-fx-zoomGallery__tile:not(.b-fx-zoomGallery__tile--center) { opacity: clamp(0, calc(1 - var(--fx-p, 0) * 2.4), 1); }
.b-fx-zoomGallery__track.is-fx .b-fx-zoomGallery__tile--center { z-index: 2; transform: scale(calc(1 + var(--fx-p, 0) * var(--zk, 3.2))); }
.b-fx-zoomGallery__track.is-fx .b-fx-zoomGallery__cap { opacity: 0; }
@media (max-width: 767px) {
  .b-fx-zoomGallery__grid { gap: 8px; }
  .b-fx-zoomGallery__track.is-fx { --zk: 2.4; }
  .b-fx-zoomGallery__track.is-fx .b-fx-zoomGallery__grid { grid-template-columns: repeat(3, 30vw); gap: 1.5vw; }
}
`,
};

// Поведение: сетка держится в центре экрана, центральная картинка растёт до полного экрана, остальные гаснут.
function fxZoom(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  // sticky работает, только если выше нет области прокрутки (overflow: hidden/auto/scroll)
  var stick = true;
  for (var an = root.parentElement; an && an !== document.body; an = an.parentElement) {
    var ov = getComputedStyle(an);
    if (/hidden|auto|scroll/.test(ov.overflowX + ' ' + ov.overflowY)) { stick = false; break; }
  }
  if (stick) root.classList.add('is-stick');
  var pin = root.querySelector('.b-fx-zoomGallery__pin');
  var grid = root.querySelector('.b-fx-zoomGallery__grid');
  var center = root.querySelector('.b-fx-zoomGallery__tile--center');
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var r = root.getBoundingClientRect();
    var span = Math.max(1, r.height - vh);
    var p = Math.min(1, Math.max(0, -r.top / span));
    // чтения размеров сетки — до записей, чтобы не пересчитывать раскладку посреди кадра
    var ox = 0, oy = 0;
    if (center && grid) {
      ox = center.offsetLeft + center.offsetWidth / 2 - grid.offsetWidth / 2;
      oy = center.offsetTop + center.offsetHeight / 2 - grid.offsetHeight / 2;
    }
    if (!stick) pin.style.transform = 'translate3d(0,' + Math.min(span, Math.max(0, -r.top)).toFixed(1) + 'px,0)';
    var e = Math.min(1, p / 0.85);
    e = e * e * (3 - 2 * e);
    root.style.setProperty('--fx-p', e.toFixed(4));
    if (center && grid) {
      grid.style.setProperty('--fx-dx', (-ox).toFixed(1) + 'px');
      grid.style.setProperty('--fx-dy', (-oy).toFixed(1) + 'px');
    }
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- 10. fx.orbit ----------

const orbit = {
  type: 'fx.orbit',
  name: 'Пункты по кругу, активный раскрывается',
  category: 'fx',
  keywords: ['круг', 'орбита', 'пункты', 'вращение', 'интерактив', 'эффект'],
  boxDefaults: { padTop: 80, padBottom: 80 },
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    title: 'Что можно выбрать',
    auto: true,
    items: [
      { title: 'ASTRO Games', text: first(ASTRO_GAMES.lead), icon: 'gamepad-2' },
      { title: 'Майнкрафт VR', text: first(MINECRAFT.lead), icon: 'swords' },
      { title: 'VR-игры', text: first(VR_GAMES.lead), icon: 'glasses' },
      { title: 'Товары', text: first(PRODUCTS.lead), icon: 'gift' },
    ],
  }),
  fields: [
    F_EYEBROW,
    F_TITLE,
    { key: 'auto', label: 'Медленно вращать само', type: 'toggle', hint: 'Пауза при наведении мыши. Выбор пункта кликом работает всегда' },
    {
      key: 'items', label: 'Пункты', type: 'list', itemLabel: 'Пункт', max: 8,
      item: () => ({ title: 'Новый пункт', text: 'Текст пункта', icon: '' }),
      fields: [
        { key: 'title', label: 'Название', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
        { key: 'icon', label: 'Значок', type: 'icon' },
      ],
    },
  ],
  render(p, ctx) {
    const items = (Array.isArray(p.items) ? p.items : []).slice(0, 8);
    const n = items.length || 1;
    const slots = items.map((it, i) => {
      const t = it || {};
      const a = (360 / n * i).toFixed(2);
      return `<div class="b-fx-orbit__slot" style="--a:${a}deg">
        <button type="button" class="b-fx-orbit__item" data-i="${i}" aria-pressed="false">
          <span class="b-fx-orbit__ico">${ctx.icon(t.icon, '')}</span>
          <span class="b-fx-orbit__name"${ctx.edit(`items.${i}.title`)}>${ctx.esc(t.title || '')}</span>
        </button>
      </div>`;
    }).join('');
    const details = items.map((it, i) => {
      const t = it || {};
      return `<div class="b-fx-orbit__detail" data-i="${i}">
        <h3 class="t-h4 b-fx-orbit__dtitle"${ctx.edit(`items.${i}.title`)}>${ctx.esc(t.title || '')}</h3>
        ${t.text || ctx.mode === 'edit' ? `<p class="t-small b-fx-orbit__dtext"${ctx.edit(`items.${i}.text`)}>${ctx.esc(t.text || '')}</p>` : ''}
      </div>`;
    }).join('');
    return `${headHtml(ctx, p, 'b-fx-orbit')}
      <div class="b-fx-orbit__box" data-rt="fxOrbit" data-auto="${p.auto === false ? '0' : '1'}">
        <div class="b-fx-orbit__stage">
          <div class="b-fx-orbit__ring">${slots}</div>
          <div class="b-fx-orbit__core">${details}</div>
        </div>
      </div>`;
  },
  css: headCss('b-fx-orbit') + `
.b-fx-orbit__box { margin-top: 40px; }
.b-fx-orbit__stage { display: block; }
.b-fx-orbit__core { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.b-fx-orbit__detail { display: grid; align-content: start; gap: 8px; padding: 20px; background: var(--c-surface); border-radius: var(--radius); }
.b-fx-orbit__dtitle { font-family: var(--font-head); color: var(--c-ink); }
.b-fx-orbit__dtext { color: var(--c-soft); }
.b-fx-orbit__ring { display: none; }
.b-fx-orbit__ico { display: inline-grid; font-size: 24px; color: var(--c-accent); }
.b-fx-orbit__box.is-fx .b-fx-orbit__ico { font-size: 20px; }
.b-fx-orbit__name { font-weight: 600; color: var(--c-ink); }
.b-fx-orbit__box.is-fx .b-fx-orbit__stage { position: relative; width: min(560px, 100%); aspect-ratio: 1; margin: 0 auto; container-type: inline-size; }
.b-fx-orbit__box.is-fx .b-fx-orbit__ring { display: block; position: absolute; inset: 0; }
.b-fx-orbit__box.is-fx .b-fx-orbit__core { position: absolute; left: 50%; top: 50%; width: 40cqw; aspect-ratio: 1; transform: translate(-50%, -50%); display: grid; place-content: center; text-align: center; gap: 0; border-radius: 50%; border: 1px solid var(--c-line); background: var(--c-surface); padding: 12px; overflow: hidden; }
.b-fx-orbit__box.is-fx .b-fx-orbit__detail { display: none; border: 0; background: transparent; padding: 0; justify-items: center; gap: 4px; }
.b-fx-orbit__box.is-fx .b-fx-orbit__detail.is-on { display: grid; }
.b-fx-orbit__box.is-fx .b-fx-orbit__dtitle { font-size: clamp(16px, 4.6cqw, 28px); line-height: 1.15; }
.b-fx-orbit__box.is-fx .b-fx-orbit__dtext { font-size: clamp(12px, 3.6cqw, 14px); line-height: 1.35; }
.b-fx-orbit__box.is-fx .b-fx-orbit__slot { --R: 35cqw; position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform: rotate(calc(var(--a) + var(--fx-rot, 0deg))) translateY(calc(var(--R) * -1)) rotate(calc(-1 * (var(--a) + var(--fx-rot, 0deg)))); }
.b-fx-orbit__box.is-fx .b-fx-orbit__item { position: absolute; left: 50%; top: 50%; width: 27cqw; transform: translate(-50%, -50%); display: grid; justify-items: center; gap: 4px; padding: 8px 6px; font-size: clamp(12px, 3.4cqw, 15px); text-align: center; cursor: pointer; background: var(--c-surface); color: var(--c-ink); border: 1px solid var(--c-line); border-radius: var(--radius); transition: background-color 240ms ease, color 240ms ease, transform 240ms ease; }
.b-fx-orbit__box.is-fx .b-fx-orbit__slot.is-on .b-fx-orbit__item { background: var(--c-accent); color: var(--c-on-accent); border-color: transparent; transform: translate(-50%, -50%) scale(1.08); }
.b-fx-orbit__box.is-fx .b-fx-orbit__slot.is-on .b-fx-orbit__ico,
.b-fx-orbit__box.is-fx .b-fx-orbit__slot.is-on .b-fx-orbit__name { color: var(--c-on-accent); }
@media (max-width: 767px) {
  .b-fx-orbit__core { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .b-fx-orbit__box.is-fx .b-fx-orbit__item { transition: none; }
}
`,
};

// Поведение: пункты стоят по кругу; вращение плавное, пункт наверху становится активным и раскрывается; клик доводит пункт наверх.
function fxOrbit(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  var slots = root.querySelectorAll('.b-fx-orbit__slot');
  var details = root.querySelectorAll('.b-fx-orbit__detail');
  var btns = root.querySelectorAll('.b-fx-orbit__item');
  var n = slots.length;
  if (!n) return;
  var auto = root.getAttribute('data-auto') === '1' && api.mode !== 'edit';
  var rot = 0;
  var target = null;
  var hover = false;
  var visible = true;
  var active = -1;
  var raf = 0;
  function norm(a) {
    a = a % 360;
    if (a > 180) a -= 360;
    if (a < -180) a += 360;
    return a;
  }
  function pick() {
    var best = 0;
    var bestD = 1e9;
    for (var i = 0; i < n; i++) {
      var d = Math.abs(norm(360 / n * i + rot));
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }
  function setActive(i) {
    if (i === active) return;
    active = i;
    for (var k = 0; k < n; k++) {
      slots[k].classList.toggle('is-on', k === i);
      if (details[k]) details[k].classList.toggle('is-on', k === i);
      if (btns[k]) btns[k].setAttribute('aria-pressed', k === i ? 'true' : 'false');
    }
  }
  function frame() {
    raf = 0;
    if (!root.isConnected || !visible) return;
    if (target !== null) {
      var d = norm(target - rot);
      if (Math.abs(d) < 0.05) {
        rot = target;
        target = null;
      } else {
        rot += d * 0.12;
      }
    } else if (auto && !hover) {
      rot += 0.06;
    }
    rot = norm(rot);
    root.style.setProperty('--fx-rot', rot.toFixed(3) + 'deg');
    setActive(pick());
    if (target !== null || (auto && !hover)) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  root.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.b-fx-orbit__item') : null;
    if (!b || !root.contains(b)) return;
    var i = Number(b.getAttribute('data-i')) || 0;
    target = norm(-(360 / n * i));
    kick();
  });
  root.addEventListener('mouseenter', function () { hover = true; });
  root.addEventListener('mouseleave', function () { hover = false; kick(); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0] && entries[0].isIntersecting;
      if (visible) kick();
    }, { threshold: 0 });
    io.observe(root);
  }
  frame();
  kick();
}

// ---------- 11. fx.progress ----------

const progress = {
  type: 'fx.progress',
  name: 'Полоса чтения и точки разделов',
  category: 'fx',
  keywords: ['прогресс', 'полоса', 'разделы', 'точки', 'навигация', 'эффект'],
  boxDefaults: { padTop: 40, padBottom: 40 },
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    title: 'Разделы страницы',
    items: [
      { label: 'Обложка', anchor: 'fx-expand' },
      { label: 'Шаги', anchor: 'fx-steps' },
      { label: 'Цифры', anchor: 'fx-counter' },
      { label: 'Подвал', anchor: 'fx-wordmark' },
    ],
  }),
  fields: [
    F_EYEBROW,
    F_TITLE,
    {
      key: 'items', label: 'Разделы', type: 'list', itemLabel: 'Раздел', max: 8,
      item: () => ({ label: 'Раздел', anchor: '' }),
      fields: [
        { key: 'label', label: 'Название', type: 'text' },
        { key: 'anchor', label: 'Якорь раздела (id блока без #)', type: 'text', hint: 'Например: fx-steps. Задаётся в настройках блока, поле «Якорь»' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items : [];
    const safe = (s) => String(s || '').replace(/[^\w-]/g, '');
    const list = items.map((it, i) => {
      const t = it || {};
      const a = safe(t.anchor);
      const label = `<span class="b-fx-progress__label"${ctx.edit(`items.${i}.label`)}>${ctx.esc(t.label || '')}</span>`;
      const link = a
        ? `<a class="b-fx-progress__link" href="#${a}">${label}</a>`
        : `<span class="b-fx-progress__link">${label}</span>`;
      return `<li class="b-fx-progress__item"><span class="b-fx-progress__mark" aria-hidden="true"></span>${link}</li>`;
    }).join('');
    const dots = items.map((it) => {
      const a = safe(it && it.anchor);
      return `<li class="b-fx-progress__dotitem"><a class="b-fx-progress__dot"${a ? ` href="#${a}" data-target="${a}"` : ''} tabindex="-1" aria-hidden="true"></a></li>`;
    }).join('');
    return `${headHtml(ctx, p, 'b-fx-progress')}
      <nav class="b-fx-progress__box" data-rt="fxProgress" aria-label="Разделы страницы">
        <ol class="b-fx-progress__list">${list}</ol>
        <div class="b-fx-progress__bar" aria-hidden="true"><span class="b-fx-progress__fill"></span></div>
        <ol class="b-fx-progress__dots" aria-hidden="true">${dots}</ol>
      </nav>`;
  },
  css: headCss('b-fx-progress') + `
.b-fx-progress__box { margin-top: 24px; }
.b-fx-progress__list { display: flex; flex-wrap: wrap; gap: 8px 24px; }
.b-fx-progress__item { display: inline-flex; align-items: center; gap: 8px; }
.b-fx-progress__mark { width: 8px; height: 8px; border-radius: 50%; background: var(--c-soft); flex: none; }
.b-fx-progress__link { color: var(--c-ink); text-decoration: none; padding: 8px 0; }
.b-fx-progress__link:hover { text-decoration: underline; text-underline-offset: 4px; }
.b-fx-progress__bar, .b-fx-progress__dots { display: none; }
.b-fx-progress__box.is-fx .b-fx-progress__bar { display: block; position: fixed; top: 0; left: 0; right: 0; height: 4px; background: var(--c-line); z-index: 60; pointer-events: none; }
.b-fx-progress__fill { position: absolute; inset: 0; background: var(--c-accent); transform-origin: 0 50%; transform: scaleX(0); will-change: transform; }
.b-fx-progress__box.is-fx .b-fx-progress__dots { display: grid; position: fixed; right: 16px; top: 50%; transform: translateY(-50%); gap: 12px; z-index: 60; margin: 0; padding: 0; }
.b-fx-progress__dot { display: block; width: 10px; height: 10px; border-radius: 50%; background: var(--c-soft); opacity: 0.45; transition: opacity 240ms ease, transform 240ms ease; }
.b-fx-progress__dot.is-on { opacity: 1; transform: scale(1.4); background: var(--c-accent); }
@media (max-width: 767px) {
  .b-fx-progress__box.is-fx .b-fx-progress__dots { display: none; }
}
`,
};

// Поведение: полоса показывает долю страницы, точка горит у последнего раздела, который прошёл верх экрана.
function fxProgress(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  var fill = root.querySelector('.b-fx-progress__fill');
  var dots = root.querySelectorAll('.b-fx-progress__dot');
  var targets = [];
  for (var i = 0; i < dots.length; i++) {
    var id = dots[i].getAttribute('data-target');
    targets.push(id ? document.getElementById(id) : null);
  }
  var cur = -2;
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    var p = max > 0 ? Math.min(1, Math.max(0, window.pageYOffset / max)) : 0;
    if (fill) fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var idx = -1;
    for (var j = 0; j < targets.length; j++) {
      var t = targets[j];
      if (t && t.getBoundingClientRect().top <= vh * 0.4) idx = j;
    }
    if (idx !== cur) {
      cur = idx;
      for (var k = 0; k < dots.length; k++) dots[k].classList.toggle('is-on', k === idx);
    }
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  tick();
}

// ---------- 12. fx.wordmark ----------

const wordmark = {
  type: 'fx.wordmark',
  name: 'Подвал с огромным названием',
  category: 'fx',
  keywords: ['подвал', 'футер', 'название', 'огромный', 'прокрутка', 'эффект'],
  boxDefaults: { padTop: 80, padBottom: 40 },
  defaults: () => ({
    name: 'ASTRO VR',
    links: [
      { label: 'Телефон', text: BRAND.phone, href: BRAND.phoneHref, target: '' },
      { label: 'Telegram', text: 't.me/ASTRO_vr_arena', href: BRAND.telegram, target: '_blank' },
      { label: 'Город', text: BRAND.city, href: '', target: '' },
    ],
    copy: BRAND.copyright,
  }),
  fields: [
    { key: 'name', label: 'Название (крупно)', type: 'text' },
    {
      key: 'links', label: 'Контакты', type: 'list', itemLabel: 'Контакт', max: 3,
      item: () => ({ label: 'Подпись', text: 'Значение', href: '', target: '' }),
      fields: [
        { key: 'label', label: 'Подпись', type: 'text' },
        { key: 'text', label: 'Значение', type: 'text' },
        { key: 'href', label: 'Ссылка', type: 'link' },
        { key: 'target', label: 'Открывать', type: 'select', options: [['', 'В этом окне'], ['_blank', 'В новом окне']] },
      ],
    },
    { key: 'copy', label: 'Строка под названием', type: 'text' },
  ],
  render(p, ctx) {
    const links = (Array.isArray(p.links) ? p.links : []).map((l, i) => {
      const t = l || {};
      if (!t.text && ctx.mode !== 'edit') return '';
      const value = `<span${ctx.edit(`links.${i}.text`)}>${ctx.esc(t.text || '')}</span>`;
      return `<div class="b-fx-wordmark__link">
        <p class="t-small b-fx-wordmark__label"${ctx.edit(`links.${i}.label`)}>${ctx.esc(t.label || '')}</p>
        <p class="b-fx-wordmark__value">${t.href ? `<a${ctx.link({ href: t.href, target: t.target || '' })}>${value}</a>` : value}</p>
      </div>`;
    }).join('');
    return `
      <div class="b-fx-wordmark__box" data-rt="fxWordmark">
        ${links ? `<div class="b-fx-wordmark__top">${links}</div>` : ''}
        <div class="b-fx-wordmark__clip"><p class="b-fx-wordmark__name"${ctx.edit('name')}>${ctx.esc(p.name || '')}</p></div>
        ${p.copy || ctx.mode === 'edit' ? `<p class="t-small b-fx-wordmark__copy"${ctx.edit('copy')}>${ctx.esc(p.copy || '')}</p>` : ''}
      </div>`;
  },
  css: `
.b-fx-wordmark__box { display: grid; gap: 40px; }
.b-fx-wordmark__top { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.b-fx-wordmark__link { display: grid; gap: 4px; }
.b-fx-wordmark__label { color: var(--c-soft); }
.b-fx-wordmark__value { font-size: 18px; color: var(--c-ink); }
.b-fx-wordmark__value a { text-decoration: none; text-underline-offset: 4px; }
.b-fx-wordmark__value a:hover { text-decoration: underline; }
.b-fx-wordmark__clip { container-type: inline-size; overflow: hidden; padding: 0.04em 0 0.08em; }
.b-fx-wordmark__name { margin: 0; font-family: var(--font-head); font-weight: 700; font-size: 16cqw; line-height: 1; letter-spacing: -0.03em; white-space: nowrap; color: var(--c-ink); will-change: transform; }
.b-fx-wordmark__box.is-fx .b-fx-wordmark__name { transform: translate3d(0, calc((1 - var(--fx-p, 0)) * 100%), 0); }
.b-fx-wordmark__copy { color: var(--c-soft); }
@media (max-width: 767px) {
  .b-fx-wordmark__top { grid-template-columns: minmax(0, 1fr); gap: 16px; }
}
`,
};

// Поведение: название выезжает снизу, когда блок входит в экран.
function fxWordmark(root, api) {
  if (root.getAttribute('data-fx-on')) return;
  root.setAttribute('data-fx-on', '1');
  if (api.reduced || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  root.classList.add('is-fx');
  var queued = false;
  function tick() {
    var vh = window.innerHeight;
    var r = root.getBoundingClientRect();
    // полностью открыт, когда верх блока поднялся до середины экрана (конец страницы часто не даёт прокрутить дальше)
    var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.5)));
    p = p * p * (3 - 2 * p);
    root.style.setProperty('--fx-p', p.toFixed(4));
  }
  function run() {
    queued = false;
    if (!root.isConnected) {
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      return;
    }
    if (!near) return;
    tick();
  }
  function ask() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  // блок далеко за экраном не считается: на длинной странице кадр не тратится на невидимые эффекты
  var near = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      near = en[en.length - 1].isIntersecting;
      if (near) ask();
    }, { rootMargin: '100% 0px' }).observe(root);
  }
  tick();
}

// ---------- экспорт ----------

export const behaviors = {
  fxExpand,
  fxDevice,
  fxStack,
  fxHorizontal,
  fxParallax,
  fxReveal,
  fxPinSteps,
  fxCounter,
  fxZoom,
  fxOrbit,
  fxProgress,
  fxWordmark,
};

export default [
  expandMedia,
  deviceScroll,
  stackCards,
  horizontal,
  parallax,
  textReveal,
  pinSteps,
  counter,
  zoomGallery,
  orbit,
  progress,
  wordmark,
];
