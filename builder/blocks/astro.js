// Пак «astro»: блоки ASTRO VR — живой 3D-герой, герои, трейлер и трейлер по кадрам при прокрутке.
// Правила — dev/BLOCKS_GUIDE.md. Контент — из ../../shared/data.js; пути в defaults — только ../shared/…

import { BRAND, HEROES, KANIKULY } from '../../shared/data.js';

const FRAME_COUNT = 144; // кадры трейлера: ../shared/frames/f001.webp … f144.webp
const HERO_OPTIONS = HEROES.map((h) => [h.id, h.name]);
const POSE_OPTIONS = [['pose', 'Поза'], ['front', 'Анфас'], ['jump', 'Прыжок']];
const KIND_OPTIONS = [['primary', 'Основная'], ['outline', 'Контурная'], ['ghost', 'Текстовая']];
const TARGET_OPTIONS = [['', 'В этом окне'], ['_blank', 'В новом окне']];

const heroOf = (id) => HEROES.find((h) => h.id === id) || HEROES[0];
const numOr = (v, min, max, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

// Строка текста. В режиме правки пустое поле показывает подпись, в предпросмотре и на сайте ничего не выводит.
function line(ctx, tag, cls, path, value, placeholder) {
  if (!value && ctx.mode !== 'edit') return '';
  return `<${tag} class="${cls}"${ctx.edit(path)}>${ctx.esc(value || placeholder)}</${tag}>`;
}

// Ряд кнопок из списка props (пустые кнопки без текста пропускаются вне режима правки).
function buttonRow(ctx, items, path, cls) {
  const list = Array.isArray(items) ? items : [];
  const html = list
    .map((b, i) => (b && (b.text || ctx.mode === 'edit') ? ctx.button(b, `${path}.${i}`) : ''))
    .join('');
  return html ? `<div class="btn-row ${cls}">${html}</div>` : '';
}

const buttonFields = [
  { key: 'text', label: 'Текст', type: 'text' },
  { key: 'href', label: 'Ссылка', type: 'link' },
  { key: 'kind', label: 'Вид', type: 'select', options: KIND_OPTIONS },
  { key: 'target', label: 'Открывать', type: 'select', options: TARGET_OPTIONS },
];

/* ---------- 1. Живой 3D-герой рядом с текстом ---------- */
const hero3d = {
  type: 'astro.hero3d',
  name: 'Живой 3D-герой с текстом',
  category: 'astro',
  keywords: ['герой', '3d', 'обложка', 'кошка', 'инопланетянин', 'осьминог', 'зайка', 'модель'],
  boxDefaults: { anim: 'up', padTop: 96, padBottom: 96 },
  defaults: () => ({
    eyebrow: `Выездной VR · ${BRAND.city}`,
    title: BRAND.slogan,
    lead: BRAND.about,
    hero: 'cat',
    rotate: true,
    buttons: [
      { text: 'Позвонить', href: BRAND.phoneHref, kind: 'primary', target: '' },
      { text: 'Написать в Telegram', href: BRAND.telegram, kind: 'outline', target: '_blank' },
    ],
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'lead', label: 'Текст', type: 'textarea' },
    {
      key: 'hero', label: 'Герой', type: 'select', options: HERO_OPTIONS,
      hint: 'Пока модель грузится, на месте героя видна его картинка',
    },
    { key: 'rotate', label: 'Поворачивать героя при прокрутке', type: 'toggle' },
    {
      key: 'buttons', label: 'Кнопки', type: 'list', itemLabel: 'Кнопка', max: 2,
      item: () => ({ text: 'Кнопка', href: '', kind: 'outline', target: '' }),
      fields: buttonFields,
    },
  ],
  render(p, ctx) {
    const hero = heroOf(p.hero);
    const poster = ctx.url(`../shared/img/hero-${hero.id}.webp`);
    const eyebrow = line(ctx, 'p', 't-eyebrow b-astro-hero3d__eyebrow', 'eyebrow', p.eyebrow, 'Надпись над заголовком');
    const title = line(ctx, 'h1', 't-h1 b-astro-hero3d__title', 'title', p.title, 'Заголовок');
    const lead = line(ctx, 'p', 't-lead b-astro-hero3d__lead', 'lead', p.lead, 'Текст под заголовком');
    const buttons = buttonRow(ctx, p.buttons, 'buttons', 'b-astro-hero3d__buttons');
    return `
      <div class="b-astro-hero3d__grid">
        <div class="b-astro-hero3d__text">${eyebrow}${title}${lead}${buttons}</div>
        <div class="b-astro-hero3d__stage" data-rt="astroHero" data-model="${ctx.esc(hero.id)}" data-rotate="${p.rotate === false ? '0' : '1'}">
          <img class="b-astro-hero3d__poster" src="${ctx.esc(poster)}" alt="${ctx.esc(hero.name)}" width="1200" height="1200">
          <canvas class="b-astro-hero3d__canvas" aria-hidden="true"></canvas>
        </div>
      </div>`;
  },
  css: `
.b-astro-hero3d__grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 48px; align-items: center; }
.b-astro-hero3d__text { display: grid; gap: 24px; justify-items: start; min-width: 0; }
.blk--a-center .b-astro-hero3d__text { justify-items: center; }
.b-astro-hero3d__title { font-family: var(--font-head); font-size: clamp(36px, 4vw, 56px); line-height: 1.08; color: var(--c-ink); text-wrap: balance; }
.b-astro-hero3d__lead { max-width: 520px; }
.b-astro-hero3d__buttons { margin-top: 8px; }
.b-astro-hero3d__stage { position: relative; width: 100%; max-width: 560px; aspect-ratio: 1 / 1; justify-self: center; min-width: 0; }
.blk--a-center .b-astro-hero3d__stage { margin-left: auto; margin-right: auto; }
.b-astro-hero3d__poster, .b-astro-hero3d__canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.b-astro-hero3d__poster { transition: opacity 0.6s ease; }
.b-astro-hero3d__canvas { opacity: 0; transition: opacity 0.6s ease; }
.b-astro-hero3d__stage.is-live .b-astro-hero3d__canvas { opacity: 1; }
.b-astro-hero3d__stage.is-live .b-astro-hero3d__poster { opacity: 0; }
@media (max-width: 1199px) {
  .b-astro-hero3d__grid { gap: 32px; }
}
@media (max-width: 767px) {
  .b-astro-hero3d__grid { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .b-astro-hero3d__text { gap: 16px; }
  .b-astro-hero3d__stage { max-width: 360px; }
}
@media (prefers-reduced-motion: reduce) {
  .b-astro-hero3d__poster, .b-astro-hero3d__canvas { transition: none; }
}
`,
};

/* ---------- 2. Четыре героя в ряд ---------- */
const cast = {
  type: 'astro.cast',
  name: 'Четыре героя в ряд',
  category: 'astro',
  keywords: ['герои', 'маскоты', 'персонажи', 'кошка', 'зайка', 'ряд'],
  boxDefaults: { anim: 'up', padTop: 80, padBottom: 80 },
  defaults: () => ({
    title: 'Герои «Галактических каникул»',
    lead: 'Четыре маскота игры.',
    pose: 'pose',
    showNames: true,
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'lead', label: 'Текст', type: 'textarea' },
    { key: 'pose', label: 'Поза героев', type: 'select', options: POSE_OPTIONS },
    { key: 'showNames', label: 'Подписывать имена', type: 'toggle' },
  ],
  render(p, ctx) {
    const pose = POSE_OPTIONS.some(([v]) => v === p.pose) ? p.pose : 'pose';
    const title = line(ctx, 'h2', 't-h2 b-astro-cast__title', 'title', p.title, 'Заголовок');
    const lead = line(ctx, 'p', 't-lead b-astro-cast__lead', 'lead', p.lead, 'Текст под заголовком');
    const items = HEROES.map((h) => `
        <li class="card b-astro-cast__item">
          <div class="b-astro-cast__pic">
            <img class="b-astro-cast__img" src="${ctx.esc(ctx.url(`../shared/img/m-${h.id}-${pose}.webp`))}" alt="${ctx.esc(h.name)}" loading="lazy" width="454" height="1300">
          </div>
          ${p.showNames === false ? '' : `<p class="b-astro-cast__name">${ctx.esc(h.name)}</p>`}
        </li>`).join('');
    return `${title}${lead}<ul class="b-astro-cast__list">${items}</ul>`;
  },
  css: `
.b-astro-cast__lead { max-width: 640px; margin-top: 16px; }
.blk--a-center .b-astro-cast__lead { margin-left: auto; margin-right: auto; }
.b-astro-cast__list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; margin-top: 40px; }
.b-astro-cast .b-astro-cast__item { display: grid; gap: 12px; justify-items: center; padding: 16px; }
.b-astro-cast__pic { position: relative; width: 100%; height: clamp(280px, 28vw, 400px); }
.b-astro-cast__img { position: absolute; top: 0; left: 50%; transform: translateX(-50%); height: 100%; width: auto; max-width: none; }
.b-astro-cast__name { font-family: var(--font-head); font-size: 18px; line-height: 1.25; color: var(--c-ink); text-align: center; overflow-wrap: break-word; hyphens: auto; }
@media (max-width: 1199px) {
  .b-astro-cast__list { gap: 16px; }
}
@media (max-width: 767px) {
  .b-astro-cast__list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .b-astro-cast__pic { height: 240px; }
  .b-astro-cast__name { font-size: 15px; }
}
`,
};

/* ---------- 3. Карточки героев ---------- */
const heroCards = {
  type: 'astro.heroCards',
  name: 'Карточки героев',
  category: 'astro',
  keywords: ['герои', 'карточки', 'маскоты', 'персонажи'],
  boxDefaults: { anim: 'up', padTop: 80, padBottom: 80 },
  defaults: () => ({
    title: 'Герои игр',
    lead: 'Персонажи «Галактических каникул».',
    items: HEROES.map((h) => ({ hero: h.id, name: h.name, text: 'Персонаж «Галактических каникул»', link: '' })),
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'lead', label: 'Текст', type: 'textarea' },
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 12,
      item: () => ({ hero: 'cat', name: '', text: 'Текст карточки', link: '' }),
      fields: [
        { key: 'hero', label: 'Герой', type: 'select', options: HERO_OPTIONS },
        { key: 'name', label: 'Имя', type: 'text', placeholder: 'Пусто — имя героя' },
        { key: 'text', label: 'Текст', type: 'textarea' },
        { key: 'link', label: 'Ссылка «Подробнее»', type: 'link', hint: 'Необязательно' },
      ],
    },
  ],
  render(p, ctx) {
    const title = line(ctx, 'h2', 't-h2 b-astro-heroCards__title', 'title', p.title, 'Заголовок');
    const lead = line(ctx, 'p', 't-lead b-astro-heroCards__lead', 'lead', p.lead, 'Текст под заголовком');
    const list = Array.isArray(p.items) ? p.items : [];
    const cards = list.map((it, i) => {
      if (!it) return '';
      const hero = heroOf(it.hero);
      const name = it.name || hero.name;
      const text = it.text || (ctx.mode === 'edit' ? 'Текст карточки' : '');
      const more = it.link ? ctx.button({ text: 'Подробнее', href: it.link, kind: 'ghost', target: '' }) : '';
      return `
        <li class="card b-astro-heroCards__card">
          <div class="b-astro-heroCards__pic">
            <img src="${ctx.esc(ctx.url(`../shared/img/hero-${hero.id}.webp`))}" alt="${ctx.esc(hero.name)}" loading="lazy" width="1200" height="1200">
          </div>
          <div class="b-astro-heroCards__body">
            <h3 class="t-h4 b-astro-heroCards__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(name)}</h3>
            ${text ? `<p class="t-small b-astro-heroCards__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(text)}</p>` : ''}
            ${more ? `<div class="b-astro-heroCards__more">${more}</div>` : ''}
          </div>
        </li>`;
    }).join('');
    return `${title}${lead}${cards ? `<ul class="b-astro-heroCards__list">${cards}</ul>` : ''}`;
  },
  css: `
.b-astro-heroCards__lead { max-width: 640px; margin-top: 16px; }
.blk--a-center .b-astro-heroCards__lead { margin-left: auto; margin-right: auto; }
.b-astro-heroCards__list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; margin-top: 40px; }
.b-astro-heroCards .b-astro-heroCards__card { padding: 0; overflow: hidden; display: grid; align-content: start; min-width: 0; }
.b-astro-heroCards__pic { aspect-ratio: 1 / 1; overflow: hidden; }
.b-astro-heroCards__pic img { width: 100%; height: 100%; object-fit: cover; }
.b-astro-heroCards__body { display: grid; gap: 8px; padding: 24px; justify-items: start; }
.blk--a-center .b-astro-heroCards__body { justify-items: center; text-align: center; }
.b-astro-heroCards__name { font-family: var(--font-head); font-size: 18px; line-height: 1.25; color: var(--c-ink); overflow-wrap: break-word; hyphens: auto; }
.b-astro-heroCards__more { margin-top: 8px; }
@media (max-width: 1199px) {
  .b-astro-heroCards__list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
}
@media (max-width: 767px) {
  .b-astro-heroCards__body { padding: 16px; }
  .b-astro-heroCards__name { font-size: 15px; }
}
`,
};

/* ---------- 4. Трейлер с постером: звук только по нажатию ---------- */
const trailer = {
  type: 'astro.trailer',
  name: 'Трейлер с постером',
  category: 'astro',
  keywords: ['трейлер', 'видео', 'ролик', 'постер'],
  boxDefaults: { anim: 'up', padTop: 80, padBottom: 80 },
  defaults: () => ({
    title: 'Трейлер «Галактических каникул»',
    lead: 'Восемь мини-игр в космосе для всей семьи.',
    video: '../shared/video/trailer.mp4',
    poster: '../shared/img/trailer-poster.webp',
    caption: `Трейлер, ${KANIKULY.trailer.seconds} секунд`,
    button: 'Смотреть со звуком',
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'lead', label: 'Текст', type: 'textarea' },
    { key: 'video', label: 'Видео', type: 'video', hint: 'Файл MP4' },
    { key: 'poster', label: 'Постер до запуска', type: 'image' },
    { key: 'button', label: 'Текст кнопки', type: 'text' },
    { key: 'caption', label: 'Подпись под трейлером', type: 'text' },
  ],
  render(p, ctx) {
    const title = line(ctx, 'h2', 't-h2 b-astro-trailer__title', 'title', p.title, 'Заголовок');
    const lead = line(ctx, 'p', 't-lead b-astro-trailer__lead', 'lead', p.lead, 'Текст под заголовком');
    const src = ctx.url(p.video);
    const poster = ctx.url(p.poster);
    const label = p.button || 'Смотреть со звуком';
    const frame = src
      ? `<div class="b-astro-trailer__frame" data-rt="astroTrailer">
            <video class="b-astro-trailer__video" playsinline preload="none"${poster ? ` poster="${ctx.esc(poster)}"` : ''} src="${ctx.esc(src)}" aria-label="${ctx.esc(p.title || 'Трейлер')}"></video>
            <button type="button" class="b-astro-trailer__play">
              <span class="b-astro-trailer__icon">${ctx.icon('play', '')}</span>
              <span${ctx.edit('button')}>${ctx.esc(label)}</span>
            </button>
          </div>`
      : '<div class="b-astro-trailer__empty t-small">Видео не выбрано</div>';
    const caption = line(ctx, 'p', 't-small b-astro-trailer__caption', 'caption', p.caption, 'Подпись под трейлером');
    return `${title}${lead}${frame}${caption}`;
  },
  css: `
.b-astro-trailer__lead { max-width: 640px; margin-top: 16px; }
.blk--a-center .b-astro-trailer__lead { margin-left: auto; margin-right: auto; }
.b-astro-trailer__frame, .b-astro-trailer__empty { position: relative; margin-top: 40px; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--radius); border: var(--border); box-shadow: var(--shadow); background: var(--c-surface); }
.b-astro-trailer__empty { display: grid; place-items: center; border: 1px dashed var(--c-line); box-shadow: none; color: var(--c-soft); }
.b-astro-trailer__video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.b-astro-trailer__play { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: inline-flex; align-items: center; gap: 16px; min-height: 56px; padding: 8px 24px 8px 8px; border: var(--btn-border); border-radius: var(--radius-btn); background: var(--c-accent); color: var(--c-on-accent); box-shadow: var(--btn-shadow); font-family: var(--font-body); font-size: 16px; font-weight: 600; line-height: 1.2; cursor: pointer; transition: transform 0.2s ease; white-space: nowrap; }
.b-astro-trailer__play:hover { transform: translate(-50%, calc(-50% - 2px)); }
.b-astro-trailer__play:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }
.b-astro-trailer__play[hidden] { display: none; }
.b-astro-trailer__icon { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 50%; background: var(--c-on-accent); color: var(--c-accent); font-size: 18px; }
.b-astro-trailer__caption { margin-top: 16px; }
@media (max-width: 767px) {
  .b-astro-trailer__play { gap: 12px; min-height: 48px; padding: 4px 16px 4px 4px; font-size: 15px; }
  .b-astro-trailer__icon { width: 40px; height: 40px; }
}
@media (prefers-reduced-motion: reduce) {
  .b-astro-trailer__play { transition: none; }
  .b-astro-trailer__play:hover { transform: translate(-50%, -50%); }
}
`,
};

/* ---------- 5. Трейлер по кадрам при прокрутке ---------- */
const scrub = {
  type: 'astro.scrub',
  name: 'Трейлер по кадрам при прокрутке',
  category: 'astro',
  keywords: ['трейлер', 'кадры', 'прокрутка', 'видео', 'скролл'],
  boxDefaults: { padTop: 80, padBottom: 0 },
  defaults: () => ({
    title: 'Галактические каникулы в кадрах',
    lead: KANIKULY.lead,
    pin: 300,
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'lead', label: 'Текст', type: 'textarea' },
    {
      key: 'pin', label: 'Длина прокрутки, экранов', type: 'range', min: 200, max: 400, step: 20,
      hint: 'Чем больше, тем медленнее листаются кадры',
    },
  ],
  render(p, ctx) {
    const pin = numOr(p.pin, 150, 500, 300);
    const title = line(ctx, 'h2', 't-h2 b-astro-scrub__title', 'title', p.title, 'Заголовок');
    const lead = line(ctx, 'p', 't-lead b-astro-scrub__lead', 'lead', p.lead, 'Текст под заголовком');
    const still = ctx.url('../shared/frames/f001.webp');
    return `${title}${lead}
      <div class="b-astro-scrub__track" data-rt="astroScrub" data-count="${FRAME_COUNT}" style="height:${pin}vh">
        <div class="b-astro-scrub__pin">
          <div class="b-astro-scrub__stage">
            <img class="b-astro-scrub__still" src="${ctx.esc(still)}" alt="Кадр из трейлера" width="1280" height="720">
            <canvas class="b-astro-scrub__canvas" aria-hidden="true"></canvas>
            <span class="b-astro-scrub__bar"><i></i></span>
          </div>
        </div>
      </div>`;
  },
  css: `
.b-astro-scrub { overflow: visible; }
.b-astro-scrub__lead { max-width: 640px; margin-top: 16px; }
.blk--a-center .b-astro-scrub__lead { margin-left: auto; margin-right: auto; }
.b-astro-scrub__track { position: relative; margin-top: 40px; }
.b-astro-scrub__pin { position: sticky; top: 0; height: 100vh; display: grid; place-items: center; }
.b-astro-scrub__stage { position: relative; width: min(100%, calc((100vh - 200px) * 16 / 9)); aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--radius); border: var(--border); box-shadow: var(--shadow); background: var(--c-surface); }
.b-astro-scrub__still, .b-astro-scrub__canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.b-astro-scrub__canvas { opacity: 0; }
.b-astro-scrub__track.is-live .b-astro-scrub__canvas { opacity: 1; }
.b-astro-scrub__track.is-live .b-astro-scrub__still { opacity: 0; }
.b-astro-scrub__bar { position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: var(--c-line); }
.b-astro-scrub__bar i { display: block; width: 100%; height: 100%; background: var(--c-accent); transform: scaleX(0); transform-origin: 0 50%; }
.is-edit .b-astro-scrub__track { height: auto !important; }
.is-edit .b-astro-scrub__pin { position: relative; height: auto; }
@media (max-width: 767px) {
  .b-astro-scrub__stage { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .b-astro-scrub__track { height: auto !important; }
  .b-astro-scrub__pin { position: relative; height: auto; }
  .b-astro-scrub__track.is-live .b-astro-scrub__still, .b-astro-scrub__canvas { transition: none; }
}
`,
};

/* ---------- Поведение на сайте ---------- */
// Функции переносятся в сайт исходным текстом: без импортов и без ссылок на переменные модуля.
export const behaviors = {
  // Герой: картинка до загрузки модели, затем 3D-сцена; поворот следует за прокруткой страницы.
  astroHero(root, api) {
    var canvas = root.querySelector('canvas');
    var id = root.getAttribute('data-model') || '';
    var rotate = root.getAttribute('data-rotate') !== '0';
    if (!canvas || !id || api.reduced) return;
    var stage = null, hero = null, raf = 0, timer = 0, dead = false;
    function place() {
      raf = 0;
      if (!hero || dead) return;
      var r = root.getBoundingClientRect(), vh = window.innerHeight || 1;
      var k = (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2);
      k = Math.max(-1, Math.min(1, k));
      hero.yaw = rotate ? k * 0.5 : 0;
      stage.touch();
    }
    function onMove() { if (!raf) raf = requestAnimationFrame(place); }
    function dispose() {
      if (dead) return;
      dead = true;
      clearInterval(timer);
      window.removeEventListener('scroll', onMove);
      window.removeEventListener('resize', onMove);
      if (stage) { stage.dispose(); stage = null; }
    }
    timer = setInterval(function () { if (!root.isConnected) dispose(); }, 1000);
    return api.load('../shared/hero3d.js').then(function (m) {
      if (dead) return;
      stage = new m.HeroStage(canvas, { fov: 26, distance: 3.1, shadow: '#000000', shadowOpacity: 0.6, dprMax: 2 });
      try { stage.setRim(getComputedStyle(root).getPropertyValue('--c-accent').trim() || '#ffffff', 2.4); } catch (e) { /* цвет контрового света не обязателен */ }
      canvas.addEventListener('hero:drawn', function () { root.classList.add('is-live'); });
      return stage.add(id, { visible: true }).then(function (h) {
        if (dead) return;
        hero = h;
        place();
        window.addEventListener('scroll', onMove, { passive: true });
        window.addEventListener('resize', onMove);
      });
    }).catch(function () {
      // без WebGL или при ошибке загрузки остаётся картинка героя
      dispose();
    });
  },

  // Трейлер: постер и кнопка; звук включается только после нажатия.
  astroTrailer(root) {
    var video = root.querySelector('video');
    var btn = root.querySelector('button');
    if (!video || !btn) return;
    btn.addEventListener('click', function () {
      video.controls = true;
      video.muted = false;
      btn.hidden = true;
      var p = video.play();
      if (p && typeof p.catch === 'function') p.catch(function () { btn.hidden = false; });
    });
    video.addEventListener('ended', function () {
      btn.hidden = false;
      video.controls = false;
    });
  },

  // Кадры трейлера по прокрутке: сетка кадров грузится сначала, потом заполняются промежутки.
  astroScrub(root, api) {
    var canvas = root.querySelector('canvas');
    var bar = root.querySelector('.b-astro-scrub__bar i');
    var N = parseInt(root.getAttribute('data-count'), 10) || 0;
    if (!canvas || !N || api.mode === 'edit' || api.reduced) return;
    var g = canvas.getContext('2d');
    var frames = new Array(N), ready = new Array(N);
    var want = 0, drawn = -1, W = 0, H = 0, raf = 0, timer = 0, dead = false, next = 0;
    function url(i) { return api.shared('frames/f' + String(i + 1).padStart(3, '0') + '.webp'); }
    function nearest(i) {
      for (var d = 0; d < N; d++) {
        if (i - d >= 0 && ready[i - d]) return i - d;
        if (i + d < N && ready[i + d]) return i + d;
      }
      return -1;
    }
    function paint(force) {
      if (!W || dead) return;
      var i = nearest(want);
      if (i < 0 || (i === drawn && !force)) return;
      drawn = i;
      var im = frames[i], iw = im.naturalWidth, ih = im.naturalHeight;
      var s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
      g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      root.classList.add('is-live');
    }
    function size() {
      var cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!cw || !ch) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.width = Math.round(cw * dpr);
      H = canvas.height = Math.round(ch * dpr);
      paint(true);
    }
    function frame() {
      raf = 0;
      if (dead) return;
      var r = root.getBoundingClientRect(), vh = window.innerHeight || 1, range = r.height - vh;
      var p = range <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / range));
      want = Math.round(p * (N - 1));
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      paint(false);
    }
    function onMove() { if (!raf) raf = requestAnimationFrame(frame); }
    function onResize() { size(); onMove(); }
    function dispose() {
      if (dead) return;
      dead = true;
      clearInterval(timer);
      window.removeEventListener('scroll', onMove);
      window.removeEventListener('resize', onResize);
    }
    function load(i, tries) {
      return new Promise(function (done) {
        var im = new Image();
        im.decoding = 'async';
        im.onload = function () {
          frames[i] = im;
          ready[i] = true;
          if (drawn < 0 || Math.abs(i - want) <= Math.abs(drawn - want)) paint(false);
          done();
        };
        im.onerror = function () {
          if (tries > 0) setTimeout(function () { load(i, tries - 1).then(done); }, 700);
          else done();
        };
        im.src = url(i);
      });
    }
    var order = [], seen = {};
    [24, 12, 6, 3, 2, 1].forEach(function (k) {
      for (var i = 0; i < N; i += k) if (!seen[i]) { seen[i] = true; order.push(i); }
    });
    function worker() {
      if (dead || next >= order.length) return Promise.resolve();
      return load(order[next++], 2).then(worker);
    }
    timer = setInterval(function () { if (!root.isConnected) dispose(); }, 1000);
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onResize);
    size();
    frame();
    return Promise.all([worker(), worker(), worker(), worker()]);
  },
};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [hero3d, cast, heroCards, trailer, scrub];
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
