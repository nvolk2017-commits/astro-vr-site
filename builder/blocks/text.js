// Пак «text»: вводный абзац, статья, колонки, текст с картинкой, цитата, примечание, заголовок раздела.
// Договор блока — dev/BLOCKS_GUIDE.md. Контент — только из ../../shared/data.js.

import { BRAND, TARIFFS, rub } from '../../shared/data.js';

// Пустое поле на холсте показывает подсказку через CSS (:empty::before), в предпросмотре атрибута нет.
const hint = (ctx, value, text) => (!value && ctx.mode === 'edit' ? ` data-hint="${ctx.esc(text)}"` : '');

// Картинка блока; в предпросмотре без файла ничего не выводится, на холсте — заготовка.
const picture = (ctx, src, alt, cls) => {
  const url = ctx.url(src);
  if (!url) {
    return ctx.mode === 'edit'
      ? `<div class="${cls}__empty"><span class="t-small">Картинка не выбрана</span></div>`
      : '';
  }
  return `<img class="${cls}__img" src="${ctx.esc(url)}" alt="${ctx.esc(alt || '')}" loading="lazy">`;
};

const COLUMNS = [['2', 'Две'], ['3', 'Три']];
const KINDS = [['info', 'Примечание'], ['tip', 'Совет'], ['warn', 'Важно']];

// 1. Вводный абзац крупным шрифтом
const lead = {
  type: 'text.lead',
  name: 'Вводный абзац крупным шрифтом',
  category: 'text',
  keywords: ['лид', 'вступление', 'абзац', 'текст', 'lead'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    text: BRAND.about,
  }),
  fields: [
    { key: 'text', label: 'Текст', type: 'textarea', hint: 'Крупный абзац в начале раздела' },
  ],
  render(p, ctx) {
    const text = p.text ? ctx.esc(p.text) : '';
    return `<p class="b-text-lead__p t-lead"${ctx.edit('text')}${hint(ctx, p.text, 'Вводный абзац')}>${text}</p>`;
  },
  css: `
.b-text-lead__p { max-width: 880px; color: var(--c-ink); text-wrap: pretty; }
.blk--a-center .b-text-lead__p { margin-left: auto; margin-right: auto; }
.blk--a-right .b-text-lead__p { margin-left: auto; }
.b-text-lead__p[data-hint]:empty::before { content: attr(data-hint); color: var(--c-soft); opacity: 0.6; }
`,
};

// 2. Текст статьи с заголовком и форматированием
const body = {
  type: 'text.body',
  name: 'Текст статьи',
  category: 'text',
  keywords: ['статья', 'текст', 'абзацы', 'описание', 'rich'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Что такое выездной VR',
    body: '<p>Выездной VR на праздники и мероприятия в Москве. Привозим автономные шлемы и ведём игры с оператором.</p>'
      + '<p><b>Что уже входит:</b> доставка, монтаж и демонтаж, оператор, который следит за безопасностью, фото каждого гостя в шлеме.</p>'
      + '<p>Монтаж игровой зоны занимает 15 минут. Для зоны хватает от 4 м², играем дома, в офисе, школе, ресторане или на улице.</p>',
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text', hint: 'Необязательно' },
    { key: 'body', label: 'Текст', type: 'rich', hint: 'Жирный, курсив и ссылки' },
  ],
  render(p, ctx) {
    const title = p.title
      ? `<h2 class="t-h2 b-text-body__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : '';
    const text = p.body ? ctx.rich(p.body) : '';
    return `${title}<div class="b-text-body__text"${ctx.edit('body')}${hint(ctx, p.body, 'Текст статьи')}>${text}</div>`;
  },
  css: `
.b-text-body__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-text-body__title + .b-text-body__text { margin-top: 24px; }
.b-text-body__text { max-width: 720px; font-size: 18px; line-height: 1.6; color: var(--c-ink); text-wrap: pretty; }
.blk--a-center .b-text-body__text { margin-left: auto; margin-right: auto; }
.blk--a-right .b-text-body__text { margin-left: auto; }
.b-text-body__text > * + * { margin-top: 16px; }
.b-text-body__text a { color: var(--c-ink); text-decoration: underline; text-underline-offset: 4px; }
.b-text-body__text[data-hint]:empty::before { content: attr(data-hint); color: var(--c-soft); opacity: 0.6; }
@media (max-width: 767px) {
  .b-text-body__text { font-size: 16px; }
  .b-text-body__title + .b-text-body__text { margin-top: 16px; }
}
`,
};

// 3. Две или три колонки текста
const columns = {
  type: 'text.columns',
  name: 'Колонки текста',
  category: 'text',
  keywords: ['колонки', 'три', 'две', 'текст', 'преимущества'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Что входит в выезд',
    columns: '3',
    items: [
      { title: 'Доставка и монтаж', text: 'Доставка, монтаж и демонтаж входят в стоимость. Игровую зону собираем за 15 минут.' },
      { title: 'Оператор на площадке', text: 'Оператор следит за безопасностью, объясняет правила и помогает гостям в шлеме.' },
      { title: 'Фото и видео', text: 'Фото каждого гостя в шлеме и видеомонтаж лучших моментов на следующий день.' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок раздела', type: 'text', hint: 'Необязательно' },
    { key: 'columns', label: 'Колонок на компьютере', type: 'select', options: COLUMNS },
    {
      key: 'items', label: 'Колонки', type: 'list', itemLabel: 'Колонка', max: 12,
      item: () => ({ title: 'Заголовок', text: 'Текст колонки' }),
      fields: [
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const cols = String(p.columns) === '2' ? 2 : 3;
    const items = Array.isArray(p.items) ? p.items : [];
    const title = p.title
      ? `<h2 class="t-h2 b-text-columns__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : '';
    const cells = items.map((it, i) => `
      <div class="b-text-columns__col">
        <h3 class="b-text-columns__head"${ctx.edit(`items.${i}.title`)}${hint(ctx, it && it.title, 'Заголовок')}>${ctx.esc((it && it.title) || '')}</h3>
        <p class="b-text-columns__text"${ctx.edit(`items.${i}.text`)}${hint(ctx, it && it.text, 'Текст колонки')}>${ctx.esc((it && it.text) || '')}</p>
      </div>`).join('');
    return `${title}<div class="b-text-columns__grid" style="--cols:${cols}">${cells}</div>`;
  },
  css: `
.b-text-columns__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; margin-bottom: 32px; }
.b-text-columns__grid { display: grid; gap: 32px; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); }
.b-text-columns__col { min-width: 0; padding-top: 24px; border-top: 2px solid var(--c-accent); display: grid; gap: 12px; align-content: start; }
.b-text-columns__head { font-family: var(--font-head); font-size: 20px; line-height: 1.25; font-weight: 700; color: var(--c-ink); }
.b-text-columns__text { font-size: 16px; line-height: 1.6; color: var(--c-soft); text-wrap: pretty; }
.b-text-columns__head[data-hint]:empty::before, .b-text-columns__text[data-hint]:empty::before { content: attr(data-hint); opacity: 0.6; }
@media (max-width: 1199px) {
  .b-text-columns__grid { grid-template-columns: repeat(min(var(--cols, 3), 2), minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  .b-text-columns__grid { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .b-text-columns__title { margin-bottom: 24px; }
}
`,
};

// 4. Текст с картинкой слева или справа
const image = {
  type: 'text.image',
  name: 'Текст с картинкой',
  category: 'text',
  keywords: ['картинка', 'фото', 'текст', 'с фото', 'изображение'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    src: '../shared/img/lobby.webp',
    alt: 'Игровая зона ASTRO VR на выезде',
    title: 'Игровая зона за 15 минут',
    text: 'Привозим автономные шлемы, собираем зону на площадке и ведём игры с оператором. Для игры хватает от 4 м².',
    side: 'right',
  }),
  fields: [
    { key: 'src', label: 'Картинка', type: 'image' },
    { key: 'alt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
    { key: 'side', label: 'Положение картинки', type: 'select', options: [['left', 'Слева'], ['right', 'Справа']] },
    { key: 'title', label: 'Заголовок', type: 'text', hint: 'Необязательно' },
    { key: 'text', label: 'Текст', type: 'textarea' },
  ],
  render(p, ctx) {
    const side = p.side === 'left' ? 'left' : 'right';
    const media = picture(ctx, p.src, p.alt, 'b-text-image__media');
    const grid = media ? `b-text-image__grid--${side}` : 'b-text-image__grid--solo';
    const title = p.title
      ? `<h2 class="t-h2 b-text-image__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : (ctx.mode === 'edit' ? `<h2 class="t-h2 b-text-image__title"${ctx.edit('title')}${hint(ctx, p.title, 'Заголовок')}></h2>` : '');
    const text = p.text
      ? `<p class="b-text-image__text"${ctx.edit('text')}>${ctx.esc(p.text)}</p>`
      : (ctx.mode === 'edit' ? `<p class="b-text-image__text"${ctx.edit('text')}${hint(ctx, p.text, 'Текст')}></p>` : '');
    return `<div class="b-text-image__grid ${grid}">
      ${media ? `<div class="b-text-image__media">${media}</div>` : ''}
      <div class="b-text-image__body">${title}${text}</div>
    </div>`;
  },
  css: `
.b-text-image__grid { display: grid; gap: 48px; align-items: center; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.b-text-image__grid--solo { grid-template-columns: minmax(0, 720px); }
.b-text-image__grid--left .b-text-image__media { order: 1; }
.b-text-image__grid--left .b-text-image__body { order: 2; }
.b-text-image__grid--right .b-text-image__media { order: 2; }
.b-text-image__grid--right .b-text-image__body { order: 1; }
.b-text-image__media { min-width: 0; }
.b-text-image__media__img, .b-text-image__media__empty { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: var(--radius); background: var(--c-surface); }
.b-text-image__media__empty { display: grid; place-items: center; border: 1px dashed var(--c-line); color: var(--c-soft); }
.b-text-image__body { min-width: 0; display: grid; gap: 16px; }
.b-text-image__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-text-image__text { font-size: 18px; line-height: 1.6; color: var(--c-soft); text-wrap: pretty; }
.b-text-image__title[data-hint]:empty::before, .b-text-image__text[data-hint]:empty::before { content: attr(data-hint); color: var(--c-soft); opacity: 0.6; }
@media (max-width: 767px) {
  .b-text-image__grid, .b-text-image__grid--solo { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .b-text-image__grid--left .b-text-image__media, .b-text-image__grid--left .b-text-image__body,
  .b-text-image__grid--right .b-text-image__media, .b-text-image__grid--right .b-text-image__body { order: 0; }
  .b-text-image__text { font-size: 16px; }
}
`,
};

// 5. Цитата отзыва
const quote = {
  type: 'text.quote',
  name: 'Цитата',
  category: 'text',
  keywords: ['цитата', 'отзыв', 'слова', 'quote', 'отзыв гостя'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    text: 'Текст отзыва',
    author: 'Имя автора',
    role: 'Компания или событие',
  }),
  fields: [
    { key: 'text', label: 'Текст цитаты', type: 'textarea' },
    { key: 'author', label: 'Автор', type: 'text' },
    { key: 'role', label: 'Должность или событие', type: 'text', hint: 'Необязательно' },
  ],
  render(p, ctx) {
    const text = `<blockquote class="b-text-quote__text"${ctx.edit('text')}${hint(ctx, p.text, 'Текст цитаты')}>${ctx.esc(p.text || '')}</blockquote>`;
    const author = p.author
      ? `<span class="b-text-quote__author"${ctx.edit('author')}>${ctx.esc(p.author)}</span>`
      : (ctx.mode === 'edit' ? `<span class="b-text-quote__author"${ctx.edit('author')}${hint(ctx, p.author, 'Автор')}></span>` : '');
    const role = p.role
      ? `<span class="b-text-quote__role"${ctx.edit('role')}>${ctx.esc(p.role)}</span>`
      : (ctx.mode === 'edit' ? `<span class="b-text-quote__role"${ctx.edit('role')}${hint(ctx, p.role, 'Должность или событие')}></span>` : '');
    const by = author || role ? `<figcaption class="b-text-quote__by">${author}${author && role ? '<span class="b-text-quote__sep" aria-hidden="true"></span>' : ''}${role}</figcaption>` : '';
    return `<figure class="b-text-quote__fig">
      ${ctx.icon('quote', 'b-text-quote__ico')}
      ${text}
      ${by}
    </figure>`;
  },
  css: `
.b-text-quote__fig { margin: 0; max-width: 880px; display: grid; gap: 16px; justify-items: start; }
.blk--a-center .b-text-quote__fig { margin-left: auto; margin-right: auto; justify-items: center; }
.blk--a-right .b-text-quote__fig { margin-left: auto; justify-items: end; }
.b-text-quote__ico { font-size: 40px; color: var(--c-accent); }
.b-text-quote__text { margin: 0; font-family: var(--font-head); font-size: clamp(22px, 2.6vw, 32px); line-height: 1.3; color: var(--c-ink); text-wrap: balance; }
.b-text-quote__text[data-hint]:empty::before { content: attr(data-hint); color: var(--c-soft); opacity: 0.6; }
.b-text-quote__by { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; line-height: 1.5; color: var(--c-soft); }
.b-text-quote__author { font-weight: 600; color: var(--c-ink); }
.b-text-quote__sep { width: 4px; height: 4px; border-radius: 50%; background: var(--c-soft); }
.b-text-quote__author[data-hint]:empty::before, .b-text-quote__role[data-hint]:empty::before { content: attr(data-hint); opacity: 0.6; }
@media (max-width: 767px) {
  .b-text-quote__ico { font-size: 32px; }
}
`,
};

// 6. Плашка-примечание
const note = {
  type: 'text.note',
  name: 'Плашка-примечание',
  category: 'text',
  keywords: ['примечание', 'важно', 'совет', 'плашка', 'предупреждение'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    kind: 'info',
    icon: 'info',
    title: 'Тарифы и минимальное время',
    text: `Тарифы указаны от стоимости. Минимальное время аренды — ${TARIFFS.minHours} часа. Точный расчёт поможет сделать калькулятор на сайте.`,
  }),
  fields: [
    { key: 'kind', label: 'Вид плашки', type: 'select', options: KINDS },
    { key: 'icon', label: 'Значок', type: 'icon' },
    { key: 'title', label: 'Заголовок', type: 'text', hint: 'Необязательно' },
    { key: 'text', label: 'Текст', type: 'textarea' },
  ],
  render(p, ctx) {
    const kind = ['info', 'tip', 'warn'].includes(p.kind) ? p.kind : 'info';
    const icon = p.icon ? ctx.icon(p.icon, 'b-text-note__ico') : '';
    const title = p.title
      ? `<p class="b-text-note__title"${ctx.edit('title')}>${ctx.esc(p.title)}</p>`
      : (ctx.mode === 'edit' ? `<p class="b-text-note__title"${ctx.edit('title')}${hint(ctx, p.title, 'Заголовок')}></p>` : '');
    const text = p.text
      ? `<p class="b-text-note__text"${ctx.edit('text')}>${ctx.esc(p.text)}</p>`
      : (ctx.mode === 'edit' ? `<p class="b-text-note__text"${ctx.edit('text')}${hint(ctx, p.text, 'Текст примечания')}></p>` : '');
    return `<aside class="card b-text-note b-text-note--${kind}">
      ${icon}
      <div class="b-text-note__body">${title}${text}</div>
    </aside>`;
  },
  css: `
.b-text-note { display: flex; gap: 16px; align-items: flex-start; max-width: 880px; border-left: 4px solid var(--c-accent); }
.blk--a-center .b-text-note { margin-left: auto; margin-right: auto; }
.b-text-note--warn { border-left-color: var(--c-accent-2); }
.b-text-note--tip { border-left-color: var(--c-accent); }
.b-text-note__ico { font-size: 24px; flex: none; color: var(--c-accent); margin-top: 2px; }
.b-text-note--warn .b-text-note__ico { color: var(--c-accent-2); }
.b-text-note__body { min-width: 0; display: grid; gap: 8px; }
.b-text-note__title { font-family: var(--font-head); font-size: 18px; line-height: 1.3; font-weight: 700; color: var(--c-ink); }
.b-text-note__text { font-size: 16px; line-height: 1.6; color: var(--c-soft); text-wrap: pretty; }
.b-text-note__title[data-hint]:empty::before, .b-text-note__text[data-hint]:empty::before { content: attr(data-hint); opacity: 0.6; }
@media (max-width: 767px) {
  .b-text-note { gap: 12px; }
}
`,
};

// 7. Заголовок раздела с подписью и ссылкой
const titleline = {
  type: 'text.titleline',
  name: 'Заголовок раздела со ссылкой',
  category: 'text',
  keywords: ['заголовок', 'раздел', 'ссылка', 'подпись', 'title'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    caption: `От ${rub(TARIFFS.birthday[0].from)}`,
    title: 'Тарифы на детский праздник',
    linkText: 'Подробнее на сайте',
    link: BRAND.site,
  }),
  fields: [
    { key: 'caption', label: 'Подпись над заголовком', type: 'text', hint: 'Необязательно' },
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'linkText', label: 'Текст ссылки', type: 'text', hint: 'Необязательно' },
    { key: 'link', label: 'Ссылка', type: 'link' },
  ],
  render(p, ctx) {
    const caption = p.caption
      ? `<p class="t-eyebrow b-text-titleline__caption"${ctx.edit('caption')}>${ctx.esc(p.caption)}</p>`
      : (ctx.mode === 'edit' ? `<p class="t-eyebrow b-text-titleline__caption"${ctx.edit('caption')}${hint(ctx, p.caption, 'Подпись')}></p>` : '');
    const title = `<h2 class="t-h2 b-text-titleline__title"${ctx.edit('title')}${hint(ctx, p.title, 'Заголовок раздела')}>${ctx.esc(p.title || '')}</h2>`;
    const link = p.linkText || ctx.mode === 'edit'
      ? `<a class="b-text-titleline__link"${ctx.link(p.link)}><span${ctx.edit('linkText')}${hint(ctx, p.linkText, 'Текст ссылки')}>${ctx.esc(p.linkText || '')}</span>${ctx.icon('arrow-right', 'b-text-titleline__ico')}</a>`
      : '';
    return `<div class="b-text-titleline__row">
      <div class="b-text-titleline__main">${caption}${title}</div>
      ${link}
    </div>`;
  },
  css: `
.b-text-titleline__row { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px 32px; padding-bottom: 16px; border-bottom: 1px solid var(--c-line); }
.b-text-titleline__main { min-width: 0; display: grid; gap: 8px; }
.b-text-titleline__caption { color: var(--c-accent); }
.b-text-titleline__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-text-titleline__caption[data-hint]:empty::before, .b-text-titleline__title[data-hint]:empty::before { content: attr(data-hint); color: var(--c-soft); opacity: 0.6; }
.b-text-titleline__link { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; font-size: 16px; font-weight: 600; color: var(--c-ink); text-decoration: underline; text-underline-offset: 4px; }
.b-text-titleline__ico { font-size: 16px; }
.blk--a-center .b-text-titleline__row { justify-content: center; text-align: center; }
.blk--a-center .b-text-titleline__main { justify-items: center; }
@media (max-width: 767px) {
  .b-text-titleline__row { flex-direction: column; align-items: flex-start; }
  .blk--a-center .b-text-titleline__row { align-items: center; }
}
`,
};

export const behaviors = {};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [lead, body, columns, image, quote, note, titleline];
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
