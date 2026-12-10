// Пак «media»: фото и видео. Договор блока — dev/BLOCKS_GUIDE.md.
// Поведения (behaviors) переносятся на сайт исходным текстом: каждое самодостаточно, без импортов и замыканий.
// Настройки секции (фон, отступы, ширина, выравнивание) движок задаёт сам — здесь их нет.
import { KANIKULY } from '../../shared/data.js';

const GAMES = Array.isArray(KANIKULY.games) ? KANIKULY.games : [];

const RATIO_CSS = { '16/9': '16 / 9', '4/3': '4 / 3', '3/2': '3 / 2', '1/1': '1 / 1' };
const RATIO_OPTIONS = [['16/9', '16:9'], ['4/3', '4:3'], ['3/2', '3:2'], ['1/1', '1:1']];
const RATIO_OPTIONS_AUTO = [...RATIO_OPTIONS, ['auto', 'Как в файле']];
const COLS = ['2', '3', '4'];
const COL_OPTIONS = [['2', '2'], ['3', '3'], ['4', '4']];

// aspect-ratio по значению поля; 'auto' — без пропорции, неизвестное значение — запасной вариант
function ratioCss(v, fallback = '16/9') {
  if (v === 'auto') return '';
  const key = RATIO_CSS[v] ? v : fallback;
  return `aspect-ratio: ${RATIO_CSS[key]};`;
}

function colsOf(v, fallback) {
  return COLS.includes(String(v)) ? String(v) : fallback;
}

// Список элементов с исходным индексом (нужен для ctx.edit) и не больше max штук
function itemsOf(p, max) {
  const list = Array.isArray(p.items) ? p.items : [];
  return list.slice(0, max).map((it, i) => ({ it: it && typeof it === 'object' ? it : {}, i }));
}

function clampPos(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 50;
  return Math.min(100, Math.max(0, Math.round(n)));
}

// Значки для кнопок и шторки
const ICON_BACK = 'chevron-left';
const ICON_FORWARD = 'chevron-right';

// Ссылка на видео → адрес для встраивания (или null). Берём только проверенные части адреса.
function embedFor(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  let m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/);
  if (m) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0`, title: 'YouTube' };
  m = s.match(/rutube\.ru\/(?:video|play\/embed)\/([0-9a-f]{32})/i);
  if (m) return { src: `https://rutube.ru/play/embed/${m[1].toLowerCase()}`, title: 'RuTube' };
  if (/(?:^|\/\/|\.)(?:vk\.com|vkvideo\.ru)\//i.test(s)) {
    const v = s.match(/video(-?\d+)_(\d+)/);
    const oid = v ? v[1] : (s.match(/[?&]oid=(-?\d+)/) || [])[1];
    const id = v ? v[2] : (s.match(/[?&]id=(\d+)/) || [])[1];
    if (oid && id && /^-?\d+$/.test(oid) && /^\d+$/.test(id)) {
      return { src: `https://vk.com/video_ext.php?oid=${oid}&id=${id}&hd=2`, title: 'VK Видео' };
    }
  }
  return null;
}

// ---------- 1. Одна картинка ----------
const image = {
  type: 'media.image',
  name: 'Картинка с подписью и ссылкой',
  category: 'media',
  keywords: ['картинка', 'фото', 'изображение', 'ссылка', 'одна картинка'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    src: '../shared/img/lobby.webp',
    alt: 'Игровая зона ASTRO VR',
    caption: 'Игровая зона на выезде',
    ratio: 'auto',
    fit: 'cover',
    position: 'center',
    size: 'normal',
    rounded: true,
    link: '',
  }),
  fields: [
    { key: 'src', label: 'Картинка', type: 'image' },
    { key: 'alt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
    { key: 'caption', label: 'Подпись', type: 'text' },
    { key: 'ratio', label: 'Пропорция', type: 'select', options: RATIO_OPTIONS_AUTO },
    {
      key: 'fit', label: 'Как вписать в рамку', type: 'select',
      options: [['cover', 'Заполнить рамку'], ['contain', 'Показать целиком']],
    },
    {
      key: 'position', label: 'Какая часть важна', type: 'select',
      options: [['center', 'Центр'], ['top', 'Верх'], ['bottom', 'Низ'], ['left', 'Слева'], ['right', 'Справа']],
    },
    {
      key: 'size', label: 'Ширина картинки', type: 'select',
      options: [['narrow', 'Узкая'], ['normal', 'Средняя'], ['full', 'Во всю ширину блока']],
    },
    { key: 'rounded', label: 'Скругленные углы', type: 'toggle' },
    { key: 'link', label: 'Ссылка по нажатию (необязательно)', type: 'link' },
  ],
  render(p, ctx) {
    const isEdit = ctx.mode === 'edit';
    const src = ctx.url(p.src);
    if (!src && !isEdit) return '';
    const fit = p.fit === 'contain' ? 'contain' : 'cover';
    const pos = ['center', 'top', 'bottom', 'left', 'right'].includes(p.position) ? p.position : 'center';
    const size = ['narrow', 'full'].includes(p.size) ? p.size : 'normal';
    const fixed = p.ratio !== 'auto';
    const pic = src
      ? `<img class="b-media-image__img" src="${ctx.esc(src)}" alt="${ctx.esc(p.alt || '')}" loading="lazy" decoding="async" style="object-fit: ${fit}; object-position: ${pos};">`
      : '<div class="b-media-image__empty t-small">Картинка не выбрана</div>';
    const inner = p.link
      ? `<a class="b-media-image__link"${ctx.link(p.link)}>${pic}</a>`
      : pic;
    const frameCls = ['b-media-image__frame', fixed ? 'b-media-image__frame--fixed' : '', p.rounded === false ? 'b-media-image__frame--square' : '']
      .filter(Boolean).join(' ');
    const cap = p.caption || (isEdit ? 'Подпись' : '');
    const capHtml = cap ? `<figcaption class="b-media-image__cap t-small"${ctx.edit('caption')}>${ctx.esc(cap)}</figcaption>` : '';
    return `<figure class="b-media-image__fig b-media-image__fig--${size}"><div class="${frameCls}" style="${ratioCss(p.ratio, '16/9')}">${inner}</div>${capHtml}</figure>`;
  },
  css: `
.b-media-image__fig { margin: 0; display: grid; gap: 12px; max-width: 880px; }
.b-media-image__fig--narrow { max-width: 640px; }
.b-media-image__fig--full { max-width: none; }
.blk--a-center .b-media-image__fig { margin-left: auto; margin-right: auto; }
.blk--a-right .b-media-image__fig { margin-left: auto; }
.b-media-image__frame { position: relative; overflow: hidden; border-radius: var(--radius); background: var(--c-surface); }
.b-media-image__frame--square { border-radius: 0; }
.b-media-image__link { display: block; }
.b-media-image__img { display: block; width: 100%; height: 100%; }
.b-media-image__frame--fixed .b-media-image__img { position: absolute; inset: 0; height: 100%; }
.b-media-image__empty { display: grid; place-items: center; min-height: 160px; border: 1px dashed var(--c-line); border-radius: var(--radius); color: var(--c-soft); }
.b-media-image__cap { margin: 0; }
.blk--a-center .b-media-image__cap { text-align: center; }
.blk--a-right .b-media-image__cap { text-align: right; }
@media (max-width: 767px) { .b-media-image__fig { gap: 8px; } }
`,
};

// ---------- 2. Галерея с увеличением ----------
const gallery = {
  type: 'media.gallery',
  name: 'Галерея с увеличением',
  category: 'media',
  keywords: ['галерея', 'фото', 'картинки', 'увеличение', 'альбом', 'сетка'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Игры на выезде',
    columns: '3',
    items: GAMES.slice(0, 6).map((g) => ({
      src: `../shared/img/${g.img}`,
      thumb: `../shared/img/${g.thumb}`,
      alt: g.name,
      caption: g.name,
    })),
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text', hint: 'Необязательно' },
    { key: 'columns', label: 'Колонки на компьютере', type: 'select', options: COL_OPTIONS },
    {
      key: 'items', label: 'Фото', type: 'list', itemLabel: 'Фото', max: 12,
      item: () => ({ src: '', thumb: '', alt: '', caption: '' }),
      fields: [
        { key: 'src', label: 'Картинка', type: 'image' },
        { key: 'thumb', label: 'Миниатюра', type: 'image', hint: 'Необязательно: меньший файл для сетки. Без него берётся основная картинка' },
        { key: 'alt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
        { key: 'caption', label: 'Подпись', type: 'text' },
      ],
    },
  ],
  render(p, ctx) {
    const cols = colsOf(p.columns, '3');
    const titleText = p.title || (ctx.mode === 'edit' ? 'Заголовок' : '');
    const title = titleText
      ? `<h2 class="b-media-gallery__title t-h3"${ctx.edit('title')}>${ctx.esc(titleText)}</h2>`
      : '';
    const cells = itemsOf(p, 12).map(({ it, i }) => {
      const full = ctx.url(it.src);
      if (!full && ctx.mode !== 'edit') return '';
      const shown = ctx.url(it.thumb || it.src);
      const alt = it.alt || it.caption || '';
      const pic = full
        ? `<img class="b-media-gallery__img" src="${ctx.esc(shown)}" alt="${ctx.esc(alt)}" loading="lazy" decoding="async">`
        : '<span class="b-media-gallery__empty t-small">Картинка не выбрана</span>';
      const btn = full
        ? `<button type="button" class="b-media-gallery__btn" data-full="${ctx.esc(full)}" data-alt="${ctx.esc(alt)}" data-cap="${ctx.esc(it.caption || '')}" aria-label="Открыть фото: ${ctx.esc(alt || 'без описания')}">${pic}</button>`
        : `<div class="b-media-gallery__btn b-media-gallery__btn--empty">${pic}</div>`;
      const cap = it.caption || (ctx.mode === 'edit' ? 'Подпись' : '');
      const capHtml = cap ? `<p class="b-media-gallery__cap t-small"${ctx.edit(`items.${i}.caption`)}>${ctx.esc(cap)}</p>` : '';
      return `<li class="b-media-gallery__item">${btn}${capHtml}</li>`;
    }).join('');
    if (!cells) {
      return `${title}${ctx.mode === 'edit' ? '<p class="t-small">Добавьте фото в список «Фото» в панели «Контент»</p>' : ''}`;
    }
    return `${title}<ul class="b-media-gallery__grid b-media-gallery__grid--${cols}" data-rt="mediaGallery">${cells}</ul>`;
  },
  css: `
.b-media-gallery__title { margin: 0 0 24px; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-media-gallery__grid { display: grid; gap: 16px; }
.b-media-gallery__grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.b-media-gallery__grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.b-media-gallery__grid--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.b-media-gallery__item { min-width: 0; display: grid; gap: 8px; align-content: start; }
.b-media-gallery__btn { position: relative; display: block; width: 100%; aspect-ratio: 4 / 3; margin: 0; padding: 0; border: 0; border-radius: var(--radius); overflow: hidden; background: var(--c-surface); cursor: zoom-in; }
.b-media-gallery__btn--empty { display: grid; place-items: center; border: 1px dashed var(--c-line); cursor: default; }
.b-media-gallery__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
.b-media-gallery__btn:hover .b-media-gallery__img { transform: scale(1.03); }
.b-media-gallery__btn:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }
.b-media-gallery__empty { color: var(--c-soft); }
.b-media-gallery__cap { margin: 0; color: var(--c-soft); }
.b-media-gallery__lb { position: fixed; inset: 0; z-index: 200; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 16px; padding: 16px; background: color-mix(in srgb, var(--c-bg) 96%, transparent); color: var(--c-ink); font-family: var(--font-body); }
.b-media-gallery__lb-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.b-media-gallery__lb-count { font-size: 14px; color: var(--c-soft); }
.b-media-gallery__lb-stage { min-height: 0; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 16px; }
.b-media-gallery__lb-fig { margin: 0; min-width: 0; min-height: 0; display: grid; gap: 12px; justify-items: center; }
.b-media-gallery__lb-img { display: block; max-width: 100%; max-height: calc(100vh - 180px); width: auto; height: auto; object-fit: contain; border-radius: var(--radius); }
.b-media-gallery__lb-cap { margin: 0; text-align: center; font-size: 14px; color: var(--c-soft); }
.b-media-gallery__lb-btn { flex: none; width: 48px; height: 48px; display: grid; place-items: center; padding: 0; border: var(--btn-border); border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink); cursor: pointer; }
.b-media-gallery__lb-btn svg { width: 24px; height: 24px; }
.b-media-gallery__lb-btn:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }
@media (max-width: 1199px) {
  .b-media-gallery__grid--3, .b-media-gallery__grid--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  .b-media-gallery__grid--2, .b-media-gallery__grid--3, .b-media-gallery__grid--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .b-media-gallery__lb-stage { grid-template-columns: minmax(0, 1fr); }
  .b-media-gallery__lb-stage .b-media-gallery__lb-btn { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .b-media-gallery__img { transition: none; }
  .b-media-gallery__btn:hover .b-media-gallery__img { transform: none; }
}
`,
};

// ---------- 3. Карусель ----------
const slider = {
  type: 'media.slider',
  name: 'Карусель со стрелками и точками',
  category: 'media',
  keywords: ['слайдер', 'карусель', 'слайды', 'свайп', 'листание'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    ratio: '16/9',
    auto: false,
    interval: 5,
    items: [
      { src: '../shared/img/ka-main.webp', alt: 'Главная сцена игры', caption: 'Главная сцена' },
      { src: '../shared/img/ka-versus.webp', alt: 'Две команды в игре', caption: 'Две команды' },
      { src: '../shared/img/lobby.webp', alt: 'Игровая зона ASTRO VR', caption: 'Игровая зона' },
      { src: '../shared/img/finale.webp', alt: 'Финал игры', caption: 'Финал' },
    ],
  }),
  fields: [
    { key: 'ratio', label: 'Пропорция', type: 'select', options: RATIO_OPTIONS },
    { key: 'auto', label: 'Листать самой', type: 'toggle' },
    {
      key: 'interval', label: 'Секунд между слайдами', type: 'number', min: 3, max: 30, step: 1,
      show: (v) => !!v.auto,
    },
    {
      key: 'items', label: 'Слайды', type: 'list', itemLabel: 'Слайд', max: 12,
      item: () => ({ src: '', alt: '', caption: '' }),
      fields: [
        { key: 'src', label: 'Картинка', type: 'image' },
        { key: 'alt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
        { key: 'caption', label: 'Подпись', type: 'text' },
      ],
    },
  ],
  render(p, ctx) {
    const ratio = ratioCss(p.ratio, '16/9');
    const slides = itemsOf(p, 12).map(({ it, i }) => {
      const full = ctx.url(it.src);
      if (!full && ctx.mode !== 'edit') return '';
      const pic = full
        ? `<img class="b-media-slider__img" src="${ctx.esc(full)}" alt="${ctx.esc(it.alt || it.caption || '')}" loading="lazy" decoding="async" style="${ratio}">`
        : `<div class="b-media-slider__img b-media-slider__img--empty t-small" style="${ratio}">Картинка не выбрана</div>`;
      const cap = it.caption || (ctx.mode === 'edit' ? 'Подпись' : '');
      const capHtml = cap ? `<figcaption class="b-media-slider__cap t-small"${ctx.edit(`items.${i}.caption`)}>${ctx.esc(cap)}</figcaption>` : '';
      return `<figure class="b-media-slider__slide">${pic}${capHtml}</figure>`;
    }).filter(Boolean);
    const count = slides.length;
    if (!count) {
      return ctx.mode === 'edit' ? '<p class="t-small">Добавьте картинки в список «Слайды» в панели «Контент»</p>' : '';
    }
    const many = count > 1;
    const dots = Array.from({ length: count }, (_, k) =>
      `<button type="button" class="b-media-slider__dot${k === 0 ? ' is-active' : ''}" data-dot="${k}" aria-label="Слайд ${k + 1}"${k === 0 ? ' aria-current="true"' : ''}></button>`
    ).join('');
    const sec = Math.min(30, Math.max(3, Number(p.interval) || 5));
    const nav = many
      ? `<div class="b-media-slider__nav">
          <button type="button" class="b-media-slider__btn" data-act="prev" aria-label="Предыдущий слайд">${ctx.icon(ICON_BACK, 'b-media-slider__ico')}</button>
          <div class="b-media-slider__dots">${dots}</div>
          <button type="button" class="b-media-slider__btn" data-act="next" aria-label="Следующий слайд">${ctx.icon(ICON_FORWARD, 'b-media-slider__ico')}</button>
        </div>`
      : '';
    return `<div class="b-media-slider__box" data-rt="mediaSlider" data-auto="${p.auto && many ? 1 : 0}" data-interval="${sec}">
      <div class="b-media-slider__track" tabindex="0" role="region" aria-label="Слайды">${slides.join('')}</div>
      ${nav}
    </div>`;
  },
  css: `
.b-media-slider__track { display: grid; grid-auto-flow: column; grid-auto-columns: 100%; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; border-radius: var(--radius); }
.b-media-slider__track::-webkit-scrollbar { display: none; }
.b-media-slider__track:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }
.b-media-slider__slide { margin: 0; min-width: 0; display: grid; gap: 12px; scroll-snap-align: start; }
.b-media-slider__img { display: block; width: 100%; height: auto; object-fit: cover; border-radius: var(--radius); background: var(--c-surface); }
.b-media-slider__img--empty { display: grid; place-items: center; border: 1px dashed var(--c-line); color: var(--c-soft); min-height: 200px; }
.b-media-slider__cap { margin: 0; color: var(--c-soft); }
.b-media-slider__nav { margin-top: 16px; display: flex; align-items: center; justify-content: center; gap: 16px; }
.b-media-slider__btn { flex: none; width: 48px; height: 48px; display: grid; place-items: center; padding: 0; border: var(--border); border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink); cursor: pointer; transition: transform 0.2s ease; }
.b-media-slider__btn:hover { transform: translateY(-2px); }
.b-media-slider__btn:focus-visible, .b-media-slider__dot:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }
.b-media-slider__ico { width: 20px; height: 20px; }
.b-media-slider__dots { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; }
.b-media-slider__dot { width: 12px; height: 12px; padding: 0; border: 0; border-radius: 999px; background: var(--c-line); cursor: pointer; }
.b-media-slider__dot.is-active { background: var(--c-accent); }
@media (prefers-reduced-motion: reduce) {
  .b-media-slider__btn { transition: none; }
  .b-media-slider__btn:hover { transform: none; }
}
@media (max-width: 767px) {
  .b-media-slider__nav { gap: 8px; }
  .b-media-slider__btn { width: 44px; height: 44px; }
}
`,
};

// ---------- 4. Мозаика по колонкам ----------
const masonry = {
  type: 'media.masonry',
  name: 'Мозаика фото',
  category: 'media',
  keywords: ['мозаика', 'фото', 'колонки', 'кирпичики', 'сетка'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    columns: '3',
    items: [
      { src: '../shared/img/fam-01.webp', alt: 'Семейная игра', caption: '' },
      { src: '../shared/img/lobby.webp', alt: 'Игровая зона ASTRO VR', caption: '' },
      { src: '../shared/img/ka-cover.webp', alt: 'Обложка игры', caption: '' },
      { src: '../shared/img/finale.webp', alt: 'Финал игры', caption: '' },
      { src: '../shared/img/fam-02.webp', alt: 'Игроки на выезде', caption: '' },
      { src: '../shared/img/ka-versus.webp', alt: 'Две команды в игре', caption: '' },
    ],
  }),
  fields: [
    { key: 'columns', label: 'Колонки на компьютере', type: 'select', options: COL_OPTIONS },
    {
      key: 'items', label: 'Фото', type: 'list', itemLabel: 'Фото', max: 12,
      item: () => ({ src: '', alt: '', caption: '' }),
      fields: [
        { key: 'src', label: 'Картинка', type: 'image' },
        { key: 'alt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
        { key: 'caption', label: 'Подпись', type: 'text', hint: 'Необязательно' },
      ],
    },
  ],
  render(p, ctx) {
    const cols = colsOf(p.columns, '3');
    const cells = itemsOf(p, 12).map(({ it, i }) => {
      const full = ctx.url(it.src);
      if (!full && ctx.mode !== 'edit') return '';
      const pic = full
        ? `<img class="b-media-masonry__img" src="${ctx.esc(full)}" alt="${ctx.esc(it.alt || it.caption || '')}" loading="lazy" decoding="async">`
        : '<div class="b-media-masonry__empty t-small">Картинка не выбрана</div>';
      const capHtml = it.caption ? `<figcaption class="b-media-masonry__cap t-small"${ctx.edit(`items.${i}.caption`)}>${ctx.esc(it.caption)}</figcaption>` : '';
      return `<figure class="b-media-masonry__item">${pic}${capHtml}</figure>`;
    }).join('');
    if (!cells) {
      return ctx.mode === 'edit' ? '<p class="t-small">Добавьте фото в список «Фото» в панели «Контент»</p>' : '';
    }
    return `<div class="b-media-masonry__grid b-media-masonry__grid--${cols}">${cells}</div>`;
  },
  css: `
.b-media-masonry__grid { column-gap: 16px; }
.b-media-masonry__grid--2 { column-count: 2; }
.b-media-masonry__grid--3 { column-count: 3; }
.b-media-masonry__grid--4 { column-count: 4; }
.b-media-masonry__item { break-inside: avoid; margin: 0 0 16px; display: grid; gap: 8px; }
.b-media-masonry__img { display: block; width: 100%; height: auto; border-radius: var(--radius); background: var(--c-surface); }
.b-media-masonry__empty { display: grid; place-items: center; aspect-ratio: 4 / 3; border: 1px dashed var(--c-line); border-radius: var(--radius); color: var(--c-soft); }
.b-media-masonry__cap { margin: 0; color: var(--c-soft); }
@media (max-width: 1199px) {
  .b-media-masonry__grid--3, .b-media-masonry__grid--4 { column-count: 2; }
}
@media (max-width: 767px) {
  .b-media-masonry__grid { column-gap: 12px; }
  .b-media-masonry__item { margin-bottom: 12px; }
}
`,
};

// ---------- 5. Шторка «до / после» ----------
const beforeAfter = {
  type: 'media.beforeafter',
  name: 'Шторка: сравнение двух картинок',
  category: 'media',
  keywords: ['до после', 'шторка', 'сравнение', 'ползунок', 'две картинки'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    beforeSrc: '../shared/img/ka-main.webp',
    beforeAlt: 'Первая картинка',
    beforeLabel: 'Вариант 1',
    afterSrc: '../shared/img/ka-versus.webp',
    afterAlt: 'Вторая картинка',
    afterLabel: 'Вариант 2',
    start: 50,
    ratio: '16/9',
    caption: 'Потяните шторку, чтобы сравнить',
  }),
  fields: [
    {
      type: 'group', label: 'Картинка слева', fields: [
        { key: 'beforeSrc', label: 'Картинка', type: 'image' },
        { key: 'beforeAlt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
        { key: 'beforeLabel', label: 'Подпись на картинке', type: 'text' },
      ],
    },
    {
      type: 'group', label: 'Картинка справа', fields: [
        { key: 'afterSrc', label: 'Картинка', type: 'image' },
        { key: 'afterAlt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
        { key: 'afterLabel', label: 'Подпись на картинке', type: 'text' },
      ],
    },
    { key: 'start', label: 'Положение шторки, %', type: 'range', min: 0, max: 100, step: 1 },
    { key: 'ratio', label: 'Пропорция', type: 'select', options: RATIO_OPTIONS },
    { key: 'caption', label: 'Подпись под блоком', type: 'text' },
  ],
  render(p, ctx) {
    const before = ctx.url(p.beforeSrc);
    const after = ctx.url(p.afterSrc);
    if (!before && !after && ctx.mode !== 'edit') return '';
    const start = clampPos(p.start);
    const ratio = ratioCss(p.ratio, '16/9');
    const layer = (src, alt, cls) => (src
      ? `<img class="b-media-beforeafter__img ${cls}" src="${ctx.esc(src)}" alt="${ctx.esc(alt || '')}" loading="lazy" decoding="async">`
      : `<span class="b-media-beforeafter__img ${cls} b-media-beforeafter__img--empty t-small">Картинка не выбрана</span>`);
    const isEdit = ctx.mode === 'edit';
    const labelBefore = p.beforeLabel || (isEdit ? 'Слева' : '');
    const labelAfter = p.afterLabel || (isEdit ? 'Справа' : '');
    const labels = `${labelBefore ? `<span class="b-media-beforeafter__label b-media-beforeafter__label--before"${ctx.edit('beforeLabel')}>${ctx.esc(labelBefore)}</span>` : ''}${labelAfter ? `<span class="b-media-beforeafter__label b-media-beforeafter__label--after"${ctx.edit('afterLabel')}>${ctx.esc(labelAfter)}</span>` : ''}`;
    const cap = p.caption || (isEdit ? 'Подпись' : '');
    const capHtml = cap ? `<figcaption class="b-media-beforeafter__cap t-small"${ctx.edit('caption')}>${ctx.esc(cap)}</figcaption>` : '';
    return `<figure class="b-media-beforeafter__fig">
      <div class="b-media-beforeafter__stage" data-rt="mediaBeforeAfter" style="--pos: ${start}%; ${ratio}">
        ${layer(after, p.afterAlt, 'b-media-beforeafter__img--after')}
        ${layer(before, p.beforeAlt, 'b-media-beforeafter__img--before')}
        ${labels}
        <input type="range" class="b-media-beforeafter__range" min="0" max="100" step="1" value="${start}" aria-label="Положение шторки">
        <span class="b-media-beforeafter__line" aria-hidden="true"><span class="b-media-beforeafter__knob">${ctx.icon(ICON_BACK, 'b-media-beforeafter__ico')}${ctx.icon(ICON_FORWARD, 'b-media-beforeafter__ico')}</span></span>
      </div>
      ${capHtml}
    </figure>`;
  },
  css: `
.b-media-beforeafter__fig { margin: 0; display: grid; gap: 12px; max-width: 960px; }
.blk--a-center .b-media-beforeafter__fig { margin-left: auto; margin-right: auto; }
.blk--a-right .b-media-beforeafter__fig { margin-left: auto; }
.b-media-beforeafter__stage { position: relative; overflow: hidden; border-radius: var(--radius); background: var(--c-surface); isolation: isolate; }
.b-media-beforeafter__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.b-media-beforeafter__img--after { z-index: 0; }
.b-media-beforeafter__img--before { z-index: 1; clip-path: inset(0 calc(100% - var(--pos)) 0 0); }
.b-media-beforeafter__img--empty { display: grid; place-items: center; border: 1px dashed var(--c-line); color: var(--c-soft); }
.b-media-beforeafter__range { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; -webkit-appearance: none; appearance: none; background: transparent; }
.b-media-beforeafter__line { position: absolute; top: 0; bottom: 0; left: var(--pos); z-index: 2; width: 2px; margin-left: -1px; background: var(--c-surface); pointer-events: none; }
.b-media-beforeafter__knob { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; gap: 0; border-radius: 999px; background: var(--c-accent); color: var(--c-on-accent); box-shadow: var(--shadow); }
.b-media-beforeafter__ico { width: 16px; height: 16px; }
.b-media-beforeafter__range:focus-visible ~ .b-media-beforeafter__line .b-media-beforeafter__knob { outline: 2px solid var(--c-accent); outline-offset: 3px; }
.b-media-beforeafter__label { position: absolute; top: 12px; z-index: 3; padding: 4px 12px; border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink); font-size: 14px; line-height: 1.4; }
.b-media-beforeafter__label--before { left: 12px; }
.b-media-beforeafter__label--after { right: 12px; }
.b-media-beforeafter__cap { margin: 0; color: var(--c-soft); }
@media (max-width: 767px) {
  .b-media-beforeafter__knob { width: 44px; height: 44px; }
  .b-media-beforeafter__label { top: 8px; font-size: 13px; }
  .b-media-beforeafter__label--before { left: 8px; }
  .b-media-beforeafter__label--after { right: 8px; }
}
`,
};

// ---------- 6. Видео с постером ----------
const video = {
  type: 'media.video',
  name: 'Видео с постером',
  category: 'media',
  keywords: ['видео', 'ролик', 'файл', 'постер', 'плеер', 'трейлер'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    src: '../shared/video/trailer.mp4',
    poster: '../shared/img/trailer-poster.webp',
    caption: `Трейлер «${KANIKULY.title}»`,
    controls: true,
    autoplay: false,
  }),
  fields: [
    { key: 'src', label: 'Ролик', type: 'video' },
    { key: 'poster', label: 'Постер (первый кадр)', type: 'image', hint: 'Показывается до запуска ролика' },
    { key: 'caption', label: 'Подпись', type: 'text' },
    { key: 'controls', label: 'Показывать кнопки управления', type: 'toggle' },
    { key: 'autoplay', label: 'Запускать сразу без звука, по кругу', type: 'toggle' },
  ],
  render(p, ctx) {
    const src = ctx.url(p.src);
    const poster = ctx.url(p.poster);
    const isEdit = ctx.mode === 'edit';
    if (!src && !isEdit) return '';
    const attrs = [
      'class="b-media-video__video"',
      poster ? `poster="${ctx.esc(poster)}"` : '',
      'preload="metadata"',
      'playsinline',
      p.autoplay ? 'autoplay muted loop' : '',
      p.controls === false && !p.autoplay ? '' : 'controls',
    ].filter(Boolean).join(' ');
    const frame = src
      ? `<video ${attrs} src="${ctx.esc(src)}"></video>`
      : '<div class="b-media-video__video b-media-video__video--empty t-small">Ролик не выбран</div>';
    const cap = p.caption || (isEdit ? 'Подпись' : '');
    const capHtml = cap ? `<figcaption class="b-media-video__cap t-small"${ctx.edit('caption')}>${ctx.esc(cap)}</figcaption>` : '';
    return `<figure class="b-media-video__fig">${frame}${capHtml}</figure>`;
  },
  css: `
.b-media-video__fig { margin: 0; display: grid; gap: 12px; max-width: 960px; }
.blk--a-center .b-media-video__fig { margin-left: auto; margin-right: auto; }
.blk--a-right .b-media-video__fig { margin-left: auto; }
.b-media-video__video { display: block; width: 100%; height: auto; border-radius: var(--radius); background: var(--c-surface); }
.b-media-video__video--empty { display: grid; place-items: center; aspect-ratio: 16 / 9; border: 1px dashed var(--c-line); color: var(--c-soft); }
.b-media-video__cap { margin: 0; color: var(--c-soft); }
.blk--a-center .b-media-video__cap { text-align: center; }
`,
};

// ---------- 7. Видео с сайта: YouTube, RuTube, VK по ссылке ----------
const embed = {
  type: 'media.embed',
  name: 'Видео по ссылке: YouTube, RuTube, VK',
  category: 'media',
  keywords: ['youtube', 'rutube', 'вк', 'vk', 'ролик', 'встроить', 'видео по ссылке'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    url: '',
    poster: '../shared/img/trailer-poster.webp',
    caption: 'Ролик с YouTube, RuTube или VK',
    ratio: '16/9',
  }),
  fields: [
    {
      key: 'url', label: 'Ссылка на ролик', type: 'text', placeholder: 'https://',
      hint: 'YouTube, RuTube или VK. Проигрыватель загружается только после нажатия на постер',
    },
    { key: 'poster', label: 'Постер', type: 'image', hint: 'Необязательно. Без постера показывается пустая плашка с кнопкой' },
    { key: 'caption', label: 'Подпись', type: 'text' },
    { key: 'ratio', label: 'Пропорция', type: 'select', options: RATIO_OPTIONS },
  ],
  render(p, ctx) {
    const isEdit = ctx.mode === 'edit';
    const emb = embedFor(p.url);
    if (!emb) {
      // на готовом сайте без ссылки блок не выводится; на холсте и в предпросмотре — заглушка
      if (ctx.mode === 'export') return '';
      const hint = String(p.url || '').trim()
        ? 'Ссылка не распознана. Нужна ссылка на YouTube, RuTube или VK'
        : 'Вставьте ссылку на видео';
      return `<div class="b-media-embed__empty t-small">${ctx.esc(hint)}</div>`;
    }
    const poster = ctx.url(p.poster);
    const posterImg = poster ? `<img class="b-media-embed__poster" src="${ctx.esc(poster)}" alt="" loading="lazy" decoding="async">` : '';
    const cap = p.caption || (isEdit ? 'Подпись' : '');
    const capHtml = cap ? `<figcaption class="b-media-embed__cap t-small"${ctx.edit('caption')}>${ctx.esc(cap)}</figcaption>` : '';
    const label = `Запустить ролик: ${emb.title}`;
    return `<figure class="b-media-embed__fig">
      <div class="b-media-embed__frame" style="${ratioCss(p.ratio, '16/9')}">
        <button type="button" class="b-media-embed__play" data-rt="mediaEmbed" data-src="${ctx.esc(emb.src)}" data-title="${ctx.esc(cap || emb.title)}" aria-label="${ctx.esc(label)}">
          ${posterImg}
          <span class="b-media-embed__icon">${ctx.icon('play', 'b-media-embed__ico')}</span>
        </button>
      </div>
      ${capHtml}
    </figure>`;
  },
  css: `
.b-media-embed__fig { margin: 0; display: grid; gap: 12px; max-width: 960px; }
.blk--a-center .b-media-embed__fig { margin-left: auto; margin-right: auto; }
.blk--a-right .b-media-embed__fig { margin-left: auto; }
.b-media-embed__frame { position: relative; overflow: hidden; border-radius: var(--radius); background: var(--c-surface); }
.b-media-embed__play { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; background: var(--c-surface); cursor: pointer; }
.b-media-embed__poster { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
.b-media-embed__play:hover .b-media-embed__poster { transform: scale(1.02); }
.b-media-embed__icon { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 72px; height: 72px; display: flex; align-items: center; justify-content: center; border-radius: 999px; background: var(--c-accent); color: var(--c-on-accent); box-shadow: var(--shadow); }
.b-media-embed__ico { width: 28px; height: 28px; margin-left: 4px; }
.b-media-embed__play:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }
.b-media-embed__iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.b-media-embed__cap { margin: 0; color: var(--c-soft); }
.b-media-embed__empty { padding: 24px; border: 1px dashed var(--c-line); border-radius: var(--radius); color: var(--c-soft); }
@media (prefers-reduced-motion: reduce) {
  .b-media-embed__poster { transition: none; }
  .b-media-embed__play:hover .b-media-embed__poster { transform: none; }
}
@media (max-width: 767px) {
  .b-media-embed__icon { width: 56px; height: 56px; }
  .b-media-embed__ico { width: 22px; height: 22px; }
}
`,
};

// ---------- 8. Ролики игр: играют при наведении и по касанию ----------
const videoGrid = {
  type: 'media.videogrid',
  name: 'Ролики игр: играют при наведении',
  category: 'media',
  keywords: ['ролики', 'игры', 'видео', 'наведение', 'касание', 'карточки видео'],
  boxDefaults: { anim: 'up' },
  defaults: () => GAMES.length
    ? {
      columns: '4',
      items: GAMES.map((g) => ({
        video: `../shared/video/${g.video}`,
        poster: `../shared/img/${g.thumb}`,
        title: g.name,
        meta: g.skill,
      })),
    }
    : { columns: '4', items: [] },
  fields: [
    { key: 'columns', label: 'Колонки на компьютере', type: 'select', options: COL_OPTIONS },
    {
      key: 'items', label: 'Ролики', type: 'list', itemLabel: 'Ролик', max: 12,
      item: () => ({ video: '', poster: '', title: '', meta: '' }),
      fields: [
        { key: 'video', label: 'Ролик', type: 'video' },
        { key: 'poster', label: 'Постер (первый кадр)', type: 'image' },
        { key: 'title', label: 'Название', type: 'text' },
        { key: 'meta', label: 'Подпись под названием', type: 'text', hint: 'Необязательно' },
      ],
    },
  ],
  render(p, ctx) {
    const cols = colsOf(p.columns, '4');
    const cards = itemsOf(p, 12).map(({ it, i }) => {
      const src = ctx.url(it.video);
      const poster = ctx.url(it.poster);
      if (!src && !poster && ctx.mode !== 'edit') return '';
      let media;
      if (src) {
        media = `<video class="b-media-videogrid__video" src="${ctx.esc(src)}"${poster ? ` poster="${ctx.esc(poster)}"` : ''} preload="none" muted loop playsinline></video>`;
      } else if (poster) {
        media = `<img class="b-media-videogrid__video" src="${ctx.esc(poster)}" alt="" loading="lazy" decoding="async">`;
      } else {
        media = '<div class="b-media-videogrid__video b-media-videogrid__video--empty t-small">Ролик не выбран</div>';
      }
      const title = it.title || (ctx.mode === 'edit' ? 'Название' : '');
      const meta = it.meta || (ctx.mode === 'edit' ? 'Подпись' : '');
      const titleHtml = title ? `<h3 class="b-media-videogrid__title"${ctx.edit(`items.${i}.title`)}>${ctx.esc(title)}</h3>` : '';
      const metaHtml = meta ? `<p class="b-media-videogrid__meta t-small"${ctx.edit(`items.${i}.meta`)}>${ctx.esc(meta)}</p>` : '';
      return `<article class="b-media-videogrid__card" tabindex="0" aria-label="${ctx.esc(title || 'Ролик')}">
        <div class="b-media-videogrid__frame">${media}<span class="b-media-videogrid__badge" aria-hidden="true">${ctx.icon('play', 'b-media-videogrid__ico')}</span></div>
        ${titleHtml}${metaHtml}
      </article>`;
    }).filter(Boolean).join('');
    if (!cards) {
      return ctx.mode === 'edit' ? '<p class="t-small">Добавьте ролики в список «Ролики» в панели «Контент»</p>' : '';
    }
    return `<div class="b-media-videogrid__grid b-media-videogrid__grid--${cols}" data-rt="mediaVideogrid">${cards}</div>`;
  },
  css: `
.b-media-videogrid__grid { display: grid; gap: 24px; }
.b-media-videogrid__grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.b-media-videogrid__grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.b-media-videogrid__grid--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.b-media-videogrid__card { min-width: 0; display: grid; gap: 8px; align-content: start; cursor: pointer; }
.b-media-videogrid__card:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; border-radius: var(--radius); }
.b-media-videogrid__frame { position: relative; overflow: hidden; aspect-ratio: 16 / 9; border-radius: var(--radius); background: var(--c-surface); }
.b-media-videogrid__video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.b-media-videogrid__video--empty { display: grid; place-items: center; border: 1px dashed var(--c-line); color: var(--c-soft); }
.b-media-videogrid__badge { position: absolute; right: 8px; bottom: 8px; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 999px; background: var(--c-surface); color: var(--c-ink); pointer-events: none; }
.b-media-videogrid__ico { width: 16px; height: 16px; margin-left: 2px; }
.b-media-videogrid__title { margin: 4px 0 0; font-family: var(--font-head); font-size: 18px; line-height: 1.25; color: var(--c-ink); }
.b-media-videogrid__meta { margin: 0; color: var(--c-soft); }
@media (max-width: 1199px) {
  .b-media-videogrid__grid--3, .b-media-videogrid__grid--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  .b-media-videogrid__grid--2, .b-media-videogrid__grid--3, .b-media-videogrid__grid--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  .b-media-videogrid__title { font-size: 16px; }
}
`,
};

// ---------- 9. Бенто-сетка картинок ----------
const bento = {
  type: 'media.bento',
  name: 'Бенто-сетка картинок с подписями',
  category: 'media',
  keywords: ['бенто', 'сетка', 'картинки', 'подписи', 'плитки', 'мозаика'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    items: [
      { src: '../shared/img/ka-main.webp', alt: 'Галактические каникулы', caption: 'Галактические каникулы', size: 'big' },
      { src: '../shared/img/lobby.webp', alt: 'Игровая зона ASTRO VR', caption: 'Игровая зона', size: 'normal' },
      { src: '../shared/img/fam-01.webp', alt: 'Семейная игра', caption: 'Семейная игра', size: 'tall' },
      { src: '../shared/img/finale.webp', alt: 'Финал игры', caption: 'Финал', size: 'normal' },
      { src: '../shared/img/ka-versus.webp', alt: 'Две команды в игре', caption: 'Две команды', size: 'wide' },
      { src: '../shared/img/ag-arena.webp', alt: 'Арена ASTRO Games', caption: 'Арена ASTRO Games', size: 'wide' },
    ],
  }),
  fields: [
    {
      key: 'items', label: 'Плитки', type: 'list', itemLabel: 'Плитка', max: 12,
      item: () => ({ src: '', alt: '', caption: '', size: 'normal' }),
      fields: [
        { key: 'src', label: 'Картинка', type: 'image' },
        { key: 'alt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
        { key: 'caption', label: 'Подпись', type: 'text', hint: 'Необязательно' },
        {
          key: 'size', label: 'Размер плитки', type: 'select',
          options: [['normal', 'Обычная'], ['wide', 'Широкая'], ['tall', 'Высокая'], ['big', 'Большая']],
        },
      ],
    },
  ],
  render(p, ctx) {
    const SIZES = ['normal', 'wide', 'tall', 'big'];
    const tiles = itemsOf(p, 12).map(({ it, i }) => {
      const full = ctx.url(it.src);
      if (!full && ctx.mode !== 'edit') return '';
      const size = SIZES.includes(it.size) ? it.size : 'normal';
      const pic = full
        ? `<img class="b-media-bento__img" src="${ctx.esc(full)}" alt="${ctx.esc(it.alt || it.caption || '')}" loading="lazy" decoding="async">`
        : '<span class="b-media-bento__empty t-small">Картинка не выбрана</span>';
      const cap = it.caption || (ctx.mode === 'edit' ? 'Подпись' : '');
      const capHtml = cap ? `<figcaption class="b-media-bento__cap"${ctx.edit(`items.${i}.caption`)}>${ctx.esc(cap)}</figcaption>` : '';
      return `<figure class="b-media-bento__tile b-media-bento__tile--${size}">${pic}${capHtml}</figure>`;
    }).join('');
    if (!tiles) {
      return ctx.mode === 'edit' ? '<p class="t-small">Добавьте плитки в список «Плитки» в панели «Контент»</p>' : '';
    }
    return `<div class="b-media-bento__grid">${tiles}</div>`;
  },
  css: `
.b-media-bento__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: 200px; grid-auto-flow: dense; gap: 16px; }
.b-media-bento__tile { position: relative; margin: 0; min-width: 0; min-height: 0; overflow: hidden; border-radius: var(--radius); background: var(--c-surface); }
.b-media-bento__tile--wide { grid-column: span 2; }
.b-media-bento__tile--tall { grid-row: span 2; }
.b-media-bento__tile--big { grid-column: span 2; grid-row: span 2; }
.b-media-bento__img, .b-media-bento__empty { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.b-media-bento__empty { display: grid; place-items: center; border: 1px dashed var(--c-line); color: var(--c-soft); }
.b-media-bento__cap { position: absolute; left: 12px; bottom: 12px; z-index: 1; max-width: calc(100% - 24px); padding: 8px 12px; border: var(--border); border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink); font-size: 14px; line-height: 1.4; }
@media (max-width: 1199px) {
  .b-media-bento__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 180px; }
}
@media (max-width: 767px) {
  .b-media-bento__grid { gap: 12px; grid-auto-rows: 150px; }
  .b-media-bento__cap { left: 8px; bottom: 8px; font-size: 13px; padding: 4px 8px; }
}
`,
};

// ---------- поведения ----------
// Каждое поведение получает корневой элемент (data-rt) и api. На холсте (api.mode === 'edit') автопрокрутка,
// видео, встраивание и открытие окон не работают: правка не должна мешать.

export const behaviors = {
  mediaGallery(root, api) {
    if (api.mode === 'edit') return;
    var triggers = root.querySelectorAll('[data-full]');
    if (!triggers.length) return;
    var list = [];
    for (var t = 0; t < triggers.length; t++) list.push(triggers[t]);
    var box = null;
    var imgEl = null;
    var capEl = null;
    var countEl = null;
    var current = 0;
    var opener = null;
    var savedOverflow = '';
    var ICON_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var ICON_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="m6 6 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    function show(i) {
      var n = list.length;
      current = (i + n) % n;
      var el = list[current];
      imgEl.src = el.getAttribute('data-full');
      imgEl.alt = el.getAttribute('data-alt') || '';
      capEl.textContent = el.getAttribute('data-cap') || '';
      countEl.textContent = (current + 1) + ' из ' + n;
    }

    function onKey(e) {
      if (!box) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
      else if (e.key === 'Tab') {
        var focusable = box.querySelectorAll('button');
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    function close() {
      if (!box) return;
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = savedOverflow;
      box.parentNode.removeChild(box);
      box = null;
      if (opener && opener.focus) opener.focus();
    }

    function build() {
      box = document.createElement('div');
      box.className = 'b-media-gallery__lb';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', 'Просмотр фото');
      box.innerHTML =
        '<div class="b-media-gallery__lb-top">' +
          '<span class="b-media-gallery__lb-count"></span>' +
          '<button type="button" class="b-media-gallery__lb-btn" data-lb="close" aria-label="Закрыть">' + ICON_X + '</button>' +
        '</div>' +
        '<div class="b-media-gallery__lb-stage">' +
          '<button type="button" class="b-media-gallery__lb-btn" data-lb="prev" aria-label="Предыдущее фото">' + ICON_L + '</button>' +
          '<figure class="b-media-gallery__lb-fig"><img class="b-media-gallery__lb-img" alt=""><figcaption class="b-media-gallery__lb-cap"></figcaption></figure>' +
          '<button type="button" class="b-media-gallery__lb-btn" data-lb="next" aria-label="Следующее фото">' + ICON_R + '</button>' +
        '</div>';
      imgEl = box.querySelector('.b-media-gallery__lb-img');
      capEl = box.querySelector('.b-media-gallery__lb-cap');
      countEl = box.querySelector('.b-media-gallery__lb-count');
      if (list.length < 2) {
        var arrows = box.querySelectorAll('[data-lb="prev"], [data-lb="next"]');
        for (var a = 0; a < arrows.length; a++) arrows[a].style.display = 'none';
      }
      box.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-lb]') : null;
        if (b) {
          var act = b.getAttribute('data-lb');
          if (act === 'close') close();
          else if (act === 'prev') show(current - 1);
          else if (act === 'next') show(current + 1);
          return;
        }
        if (e.target === box || e.target.classList.contains('b-media-gallery__lb-stage')) close();
      });
    }

    function open(i, el) {
      if (!box) {
        build();
        opener = el;
        savedOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.body.appendChild(box);
        document.addEventListener('keydown', onKey);
      }
      show(i);
      box.querySelector('[data-lb="close"]').focus();
    }

    for (var k = 0; k < list.length; k++) {
      (function (idx) {
        list[idx].addEventListener('click', function () { open(idx, list[idx]); });
      })(k);
    }
  },

  mediaSlider(root, api) {
    var track = root.querySelector('.b-media-slider__track');
    if (!track) return;
    var n = track.children.length;
    var dots = root.querySelectorAll('[data-dot]');
    var prev = root.querySelector('[data-act="prev"]');
    var next = root.querySelector('[data-act="next"]');
    var timer = 0;
    var stopped = false;
    var paused = false;
    if (n < 2) return;

    function index() {
      var w = track.clientWidth || 1;
      return Math.min(n - 1, Math.max(0, Math.round(track.scrollLeft / w)));
    }
    function mark() {
      var c = index();
      for (var k = 0; k < dots.length; k++) {
        var on = k === c;
        if (on) { dots[k].classList.add('is-active'); dots[k].setAttribute('aria-current', 'true'); }
        else { dots[k].classList.remove('is-active'); dots[k].removeAttribute('aria-current'); }
      }
    }
    function go(i) {
      var to = ((i % n) + n) % n;
      track.scrollTo({ left: to * track.clientWidth, behavior: api.reduced ? 'auto' : 'smooth' });
    }
    function halt() {
      stopped = true;
      clearInterval(timer);
    }

    if (prev) prev.addEventListener('click', function () { halt(); go(index() - 1); });
    if (next) next.addEventListener('click', function () { halt(); go(index() + 1); });
    for (var d = 0; d < dots.length; d++) {
      (function (k) {
        dots[k].addEventListener('click', function () { halt(); go(k); });
      })(d);
    }
    track.addEventListener('scroll', mark, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { halt(); go(index() - 1); }
      else if (e.key === 'ArrowRight') { halt(); go(index() + 1); }
    });
    mark();

    if (api.mode === 'edit' || api.reduced || root.getAttribute('data-auto') !== '1') return;
    var secs = Math.max(3, Number(root.getAttribute('data-interval')) || 5);
    root.addEventListener('pointerenter', function () { paused = true; });
    root.addEventListener('pointerleave', function () { paused = false; });
    root.addEventListener('focusin', function () { paused = true; });
    root.addEventListener('focusout', function () { paused = false; });
    timer = setInterval(function () {
      if (!paused && !stopped) go(index() + 1);
    }, secs * 1000);
  },

  mediaBeforeAfter(root) {
    var input = root.querySelector('input[type="range"]');
    if (!input) return;
    function place() {
      root.style.setProperty('--pos', input.value + '%');
    }
    input.addEventListener('input', place);
    place();
  },

  mediaEmbed(btn, api) {
    if (api.mode === 'edit') return;
    btn.addEventListener('click', function () {
      var src = btn.getAttribute('data-src') || '';
      if (!/^https:\/\/(www\.youtube-nocookie\.com\/embed\/|rutube\.ru\/play\/embed\/|vk\.com\/video_ext\.php\?)/.test(src)) return;
      var frame = btn.parentNode;
      var f = document.createElement('iframe');
      f.className = 'b-media-embed__iframe';
      f.src = src;
      f.title = btn.getAttribute('data-title') || 'Видео';
      f.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write');
      f.setAttribute('allowfullscreen', '');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.replaceChild(f, btn);
      f.focus();
    });
  },

  mediaVideogrid(root, api) {
    if (api.mode === 'edit') return;
    var cards = root.querySelectorAll('.b-media-videogrid__card');
    function videoOf(card) {
      return card.querySelector('video');
    }
    function stop(card) {
      var v = videoOf(card);
      if (v && !v.paused) v.pause();
    }
    function play(card) {
      for (var c = 0; c < cards.length; c++) if (cards[c] !== card) stop(cards[c]);
      var v = videoOf(card);
      if (!v) return;
      v.muted = true;
      var p = v.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    }
    for (var k = 0; k < cards.length; k++) {
      (function (card) {
        var touch = false;
        if (!videoOf(card)) return;
        card.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; });
        card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') play(card); });
        card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') stop(card); });
        card.addEventListener('click', function () {
          if (!touch) return;
          var v = videoOf(card);
          if (v.paused) play(card); else stop(card);
        });
        card.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          var v = videoOf(card);
          if (v.paused) play(card); else stop(card);
        });
      })(cards[k]);
    }
  },
};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [image, gallery, slider, masonry, beforeAfter, video, embed, videoGrid, bento];
for (const d of PACK) {
  const c = 'b-' + d.type.replace(/\./g, '-');
  d.css = (d.css || '') + `
@media (max-width: 767px) {
  :where(.${c}) :where(h1, h2, h3, .t-h1, .t-h2, .t-h3, .t-h4) { hyphens: auto; overflow-wrap: break-word; }
  :where(.${c}) .t-h2 { font-size: clamp(26px, 7.4vw, 32px); }
}
`;
}
export default PACK;
