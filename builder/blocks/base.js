// Базовый пак: три образцовых блока. Образец для авторов паков: аккуратные fields, defaults, render, css.
// Правила (полностью — dev/BLOCKS_GUIDE.md): render выживает при пустых props; текст через ctx.esc и ctx.edit(путь);
// секция уже имеет класс b-<пак>-<имя>, внутренние элементы — b-<пак>-<имя>__часть;
// цвета и размеры — только через переменные темы (--c-*, --radius, --radius-btn, --font-head).

const SIZES = [
  ['m', 'Средний'],
  ['l', 'Крупный'],
  ['xl', 'Очень крупный'],
];

const heading = {
  type: 'base.heading',
  name: 'Заголовок с подзаголовком',
  category: 'base',
  keywords: ['заголовок', 'title', 'подзаголовок', 'текст'],
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    title: 'Играем там, где удобно вам',
    subtitle: 'Выездной VR на праздники и мероприятия в Москве. Привозим шлемы и ведём игры с оператором.',
    size: 'l',
  }),
  boxDefaults: { anim: 'up' },
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'eyebrowIcon', label: 'Значок перед надписью', type: 'icon', hint: 'Необязательно' },
    { key: 'title', label: 'Заголовок', type: 'rich', hint: 'Выделите часть заголовка и нажмите «жирный»: она выделится цветом акцента' },
    { key: 'subtitle', label: 'Подзаголовок', type: 'textarea' },
    { key: 'size', label: 'Размер заголовка', type: 'select', options: SIZES },
  ],
  render(p, ctx) {
    const size = ['m', 'l', 'xl'].includes(p.size) ? p.size : 'l';
    const eyebrowIco = p.eyebrowIcon ? ctx.icon(p.eyebrowIcon, 'b-base-heading__eyebrow-ico') : '';
    const eyebrow = p.eyebrow
      ? `<p class="t-eyebrow b-base-heading__eyebrow">${eyebrowIco}<span${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow)}</span></p>`
      : '';
    // заголовок — rich: выделенное жирным рисуется акцентом (см. css), вес не меняется
    const title = `<h2 class="b-base-heading__title t-h2 b-base-heading__title--${size}"${ctx.edit('title')}>${ctx.rich(p.title || '')}</h2>`;
    const sub = p.subtitle
      ? `<p class="b-base-heading__sub t-lead"${ctx.edit('subtitle')}>${ctx.esc(p.subtitle)}</p>`
      : '';
    return `<div class="b-base-heading__box">${eyebrow}${title}${sub}</div>`;
  },
  css: `
.b-base-heading__box { display: grid; gap: 16px; max-width: 880px; }
.blk--a-center .b-base-heading__box { margin-left: auto; margin-right: auto; }
.blk--a-right .b-base-heading__box { margin-left: auto; }
.b-base-heading__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-base-heading__title b { font-weight: inherit; color: var(--c-accent); }
.b-base-heading__eyebrow { display: inline-flex; align-items: center; gap: 8px; margin: 0; }
.b-base-heading__eyebrow-ico { font-size: 20px; color: var(--c-accent); }
.b-base-heading__title--m { font-size: clamp(28px, 3.2vw, 40px); }
/* «Крупный» = заголовок раздела, как у остальных блоков (.t-h2), чтобы разделы выглядели одной системой */
.b-base-heading__title--l { font-size: clamp(32px, 4vw, 48px); }
.b-base-heading__title--xl { font-size: clamp(40px, 6vw, 80px); }
.b-base-heading__sub { max-width: 640px; }
.blk--a-center .b-base-heading__sub { margin-left: auto; margin-right: auto; }
.blk--a-right .b-base-heading__sub { margin-left: auto; }
@media (max-width: 767px) {
  .b-base-heading__box { gap: 12px; }
}
`,
};

const image = {
  type: 'base.image',
  name: 'Картинка с подписью',
  category: 'base',
  keywords: ['картинка', 'фото', 'изображение', 'image'],
  defaults: () => ({
    src: '../shared/img/lobby.webp',
    alt: 'Игровая зона ASTRO VR',
    caption: 'Игровая зона на выезде',
    ratio: '16/9',
    rounded: true,
  }),
  fields: [
    { key: 'src', label: 'Картинка', type: 'image' },
    { key: 'alt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
    { key: 'caption', label: 'Подпись', type: 'text' },
    {
      key: 'ratio', label: 'Пропорция', type: 'select',
      options: [['16/9', '16:9'], ['4/3', '4:3'], ['1/1', '1:1'], ['auto', 'Как в файле']],
    },
    { key: 'rounded', label: 'Скругленные углы', type: 'toggle' },
  ],
  render(p, ctx) {
    const src = ctx.url(p.src);
    const ratio = p.ratio && p.ratio !== 'auto' ? `aspect-ratio: ${String(p.ratio).replace(/[^\d/]/g, '')};` : '';
    const radius = p.rounded === false ? 'border-radius: 0;' : '';
    const pic = src
      ? `<img class="b-base-image__img" src="${ctx.esc(src)}" alt="${ctx.esc(p.alt || '')}" loading="lazy" style="${ratio}${radius}">`
      : `<div class="b-base-image__empty" style="${ratio}${radius}"><span class="t-small">Картинка не выбрана</span></div>`;
    const cap = p.caption
      ? `<figcaption class="b-base-image__cap t-small"${ctx.edit('caption')}>${ctx.esc(p.caption)}</figcaption>`
      : '';
    return `<figure class="b-base-image__fig">${pic}${cap}</figure>`;
  },
  css: `
.b-base-image__fig { margin: 0; display: grid; gap: 12px; }
.b-base-image__img, .b-base-image__empty { width: 100%; height: auto; object-fit: cover; border-radius: var(--radius); background: var(--c-surface); }
.b-base-image__img { aspect-ratio: 16 / 9; }
.b-base-image__empty { aspect-ratio: 16 / 9; display: grid; place-items: center; border: 1px dashed var(--c-line); color: var(--c-soft); }
.b-base-image__cap { text-align: left; }
.blk--a-center .b-base-image__cap { text-align: center; }
`,
};

const buttons = {
  type: 'base.buttons',
  name: 'Ряд кнопок',
  category: 'base',
  keywords: ['кнопки', 'ссылки', 'кнопка', 'призыв'],
  defaults: () => ({
    items: [
      { text: 'Позвонить', href: 'tel:+79260270026', kind: 'primary', target: '' },
      { text: 'Написать в Telegram', href: 'https://t.me/ASTRO_vr_arena', kind: 'outline', target: '_blank' },
    ],
  }),
  fields: [
    {
      key: 'items', label: 'Кнопки', type: 'list', itemLabel: 'Кнопка', max: 4,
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
  ],
  render(p, ctx) {
    // выравнивание — общее, из настроек блока (box.align): .btn-row само встаёт по центру или вправо
    const items = Array.isArray(p.items) ? p.items : [];
    const buttons = items
      .map((b, i) => (b && (b.text || ctx.mode === 'edit') ? ctx.button(b, `items.${i}`) : ''))
      .join('');
    return `<div class="btn-row b-base-buttons__row">${buttons}</div>`;
  },
  css: `
.b-base-buttons__row { row-gap: 12px; }
`,
};

export const behaviors = {};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [heading, image, buttons];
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
