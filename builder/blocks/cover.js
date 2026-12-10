// Пак «cover»: обложки первого экрана. Договор блока — dev/BLOCKS_GUIDE.md.
import { BRAND, TARIFFS, INCLUDED, rub } from '../../shared/data.js';

const SIZES = [
  ['m', 'Средний'],
  ['l', 'Крупный'],
  ['xl', 'Очень крупный'],
];
const KINDS = [
  ['primary', 'Основная'],
  ['outline', 'Контурная'],
  ['ghost', 'Текстовая'],
];
const TARGETS = [
  ['', 'В этом окне'],
  ['_blank', 'В новом окне'],
];
const RATIOS = [
  ['4/5', '4:5'],
  ['4/3', '4:3'],
  ['1/1', '1:1'],
  ['16/9', '16:9'],
];
const INPUT_TYPES = [
  ['text', 'Текст'],
  ['tel', 'Телефон'],
  ['email', 'Почта'],
  ['textarea', 'Длинный текст'],
];

// Список кнопок: общий для обложек.
function buttonsField(max = 3) {
  return {
    key: 'buttons', label: 'Кнопки', type: 'list', itemLabel: 'Кнопка', max,
    item: () => ({ text: 'Кнопка', href: '', kind: 'outline', target: '' }),
    fields: [
      { key: 'text', label: 'Текст', type: 'text' },
      { key: 'href', label: 'Ссылка', type: 'link', hint: '#якорь, tel:, https://… или страница' },
      { key: 'kind', label: 'Вид', type: 'select', options: KINDS },
      { key: 'target', label: 'Открывать', type: 'select', options: TARGETS },
    ],
  };
}

function defaultButtons() {
  return [
    { text: 'Рассчитать стоимость', href: '#calc', kind: 'primary', target: '' },
    { text: 'Позвонить', href: BRAND.phoneHref, kind: 'outline', target: '' },
  ];
}

// Текстовый слот: в режиме правки пустой элемент остаётся (с подсказкой через data-ph), в предпросмотре пропускается.
function slot(tag, cls, value, ctx, path, ph) {
  const v = String(value ?? '');
  if (!v && ctx.mode !== 'edit') return '';
  return `<${tag} class="${cls}" data-ph="${ctx.esc(ph)}"${ctx.edit(path)}>${ctx.esc(v)}</${tag}>`;
}

function actions(list, ctx, path, prefix) {
  const items = Array.isArray(list) ? list : [];
  const html = items
    .map((b, i) => (b && (b.text || ctx.mode === 'edit') ? ctx.button(b, `${path}.${i}`) : ''))
    .join('');
  return html ? `<div class="btn-row ${prefix}__actions">${html}</div>` : '';
}

function ratioStyle(r) {
  return /^\d{1,2}\/\d{1,2}$/.test(String(r || '')) ? `aspect-ratio: ${r};` : '';
}

function pickSize(v, d = 'l') {
  return ['m', 'l', 'xl'].includes(v) ? v : d;
}

// 1. Обложка по центру: фон задаётся настройками секции (картинка или видео).
const center = {
  type: 'cover.center',
  name: 'Обложка по центру',
  category: 'cover',
  keywords: ['обложка', 'hero', 'первый экран', 'заголовок', 'фон'],
  boxDefaults: {
    padTop: 128, padBottom: 128, anim: 'up', align: 'center', width: 'container',
    bg: { kind: 'image', color: '', color2: '', angle: 180, src: '../shared/img/lobby.webp', overlay: 0.55 },
  },
  defaults: () => ({
    eyebrow: 'ASTRO VR · Москва',
    title: BRAND.slogan,
    size: 'xl',
    text: BRAND.about,
    buttons: defaultButtons(),
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'size', label: 'Размер заголовка', type: 'select', options: SIZES },
    { key: 'text', label: 'Текст', type: 'textarea' },
    buttonsField(3),
  ],
  render(p, ctx) {
    const size = pickSize(p.size, 'xl');
    return `<div class="b-cover-center__box">
      ${slot('p', 't-eyebrow b-cover-center__eyebrow', p.eyebrow, ctx, 'eyebrow', 'Надпись над заголовком')}
      ${slot('h1', `b-cover-center__title b-cover-center__title--${size}`, p.title, ctx, 'title', 'Заголовок')}
      ${slot('p', 't-lead b-cover-center__text', p.text, ctx, 'text', 'Текст под заголовком')}
      ${actions(p.buttons, ctx, 'buttons', 'b-cover-center')}
    </div>`;
  },
  css: `
.b-cover-center__box { display: grid; gap: 24px; max-width: 880px; }
.b-cover-center__title { font-family: var(--font-head); font-weight: 700; color: var(--c-ink); line-height: 1.05; text-wrap: balance; }
.b-cover-center__title--m { font-size: clamp(36px, 4.6vw, 56px); }
.b-cover-center__title--l { font-size: clamp(40px, 6vw, 72px); }
.b-cover-center__title--xl { font-size: clamp(40px, 7.4vw, 96px); }
.b-cover-center__text { max-width: 640px; color: var(--c-soft); }
.b-cover-center__actions { margin-top: 8px; }
.blk--a-center .b-cover-center__box, .blk--a-center .b-cover-center__text { margin-left: auto; margin-right: auto; }
.blk--a-right .b-cover-center__box { margin-left: auto; }
.blk--a-right .b-cover-center__text { margin-left: auto; }
.b-cover-center [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-cover-center__box { gap: 16px; }
}
`,
};

// 2. Обложка: текст и картинка рядом.
const split = {
  type: 'cover.split',
  name: 'Обложка: текст и картинка',
  category: 'cover',
  keywords: ['обложка', 'картинка', 'фото', 'текст и картинка'],
  boxDefaults: { padTop: 96, padBottom: 96, anim: 'up', width: 'container' },
  defaults: () => ({
    eyebrow: 'Выезд на площадку',
    title: 'Зона собирается за 15 минут',
    size: 'l',
    text: 'Доставка, монтаж и демонтаж входят в стоимость. Оператор следит за безопасностью и помогает гостям. Для игровой зоны нужно от 4 м².',
    buttons: defaultButtons(),
    image: '../shared/img/lobby.webp',
    imageAlt: 'Игровая зона ASTRO VR',
    imageRatio: '4/5',
    imageSide: 'right',
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'size', label: 'Размер заголовка', type: 'select', options: SIZES },
    { key: 'text', label: 'Текст', type: 'textarea' },
    buttonsField(3),
    { key: 'image', label: 'Картинка', type: 'image' },
    { key: 'imageAlt', label: 'Описание картинки', type: 'text', hint: 'Для поисковых систем и незрячих' },
    { key: 'imageRatio', label: 'Пропорция картинки', type: 'select', options: RATIOS },
    { key: 'imageSide', label: 'Картинка слева или справа', type: 'select', options: [['right', 'Справа'], ['left', 'Слева']] },
  ],
  render(p, ctx) {
    const size = pickSize(p.size);
    const src = ctx.url(p.image);
    const media = src
      ? `<figure class="b-cover-split__media media-frame" style="${ratioStyle(p.imageRatio || '4/5')}"><img src="${ctx.esc(src)}" alt="${ctx.esc(p.imageAlt || '')}" loading="lazy"></figure>`
      : `<figure class="b-cover-split__media b-cover-split__empty" style="${ratioStyle(p.imageRatio || '4/5')}"><figcaption class="t-small">Картинка не выбрана</figcaption></figure>`;
    const text = `<div class="b-cover-split__text">
      ${slot('p', 't-eyebrow', p.eyebrow, ctx, 'eyebrow', 'Надпись над заголовком')}
      ${slot('h1', `b-cover-split__title b-cover-split__title--${size}`, p.title, ctx, 'title', 'Заголовок')}
      ${slot('p', 't-lead b-cover-split__lead', p.text, ctx, 'text', 'Текст')}
      ${actions(p.buttons, ctx, 'buttons', 'b-cover-split')}
    </div>`;
    const left = p.imageSide === 'left';
    return `<div class="grid grid--split b-cover-split__grid">${left ? media + text : text + media}</div>`;
  },
  css: `
.b-cover-split__grid { align-items: center; }
.b-cover-split__text { display: grid; gap: 24px; align-content: center; min-width: 0; }
.b-cover-split__title { font-family: var(--font-head); font-weight: 700; color: var(--c-ink); line-height: 1.08; text-wrap: balance; }
.b-cover-split__title--m { font-size: clamp(32px, 3.6vw, 44px); }
.b-cover-split__title--l { font-size: clamp(36px, 4.8vw, 60px); }
.b-cover-split__title--xl { font-size: clamp(40px, 6.4vw, 84px); }
.b-cover-split__lead { color: var(--c-soft); }
.b-cover-split__actions { margin-top: 8px; }
.b-cover-split__media { margin: 0; min-width: 0; border-radius: var(--radius); }
.b-cover-split__media img { object-fit: cover; }
.b-cover-split__empty { display: grid; place-items: center; border: 1px dashed var(--c-line); background: var(--c-surface); color: var(--c-soft); min-height: 240px; }
.b-cover-split [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-cover-split__text { gap: 16px; }
}
`,
};

// 3. Обложка с видеофоном.
const video = {
  type: 'cover.video',
  name: 'Обложка с видео',
  category: 'cover',
  keywords: ['видео', 'видеофон', 'ролик', 'обложка', 'фон'],
  boxDefaults: { padTop: 128, padBottom: 128, anim: 'none', align: 'center', width: 'container', ink: 'light' },
  defaults: () => ({
    video: '../shared/video/trailer.mp4',
    poster: '../shared/img/trailer-poster.webp',
    overlay: 0.6,
    eyebrow: 'ASTRO VR',
    title: 'Играем там, где удобно вам',
    size: 'xl',
    text: BRAND.about,
    buttons: defaultButtons(),
  }),
  fields: [
    { key: 'video', label: 'Видео фона', type: 'video', hint: 'Без звука, зацикливается. Лучше короткий ролик' },
    { key: 'poster', label: 'Картинка до загрузки видео', type: 'image' },
    { key: 'overlay', label: 'Затемнение видео', type: 'range', min: 0, max: 1, step: 0.05 },
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'size', label: 'Размер заголовка', type: 'select', options: SIZES },
    { key: 'text', label: 'Текст', type: 'textarea' },
    buttonsField(3),
  ],
  render(p, ctx) {
    const size = pickSize(p.size, 'xl');
    const src = ctx.url(p.video);
    const poster = ctx.url(p.poster);
    const shade = Math.min(1, Math.max(0, Number(p.overlay) || 0));
    const vid = src
      ? `<video class="b-cover-video__video" src="${ctx.esc(src)}"${poster ? ` poster="${ctx.esc(poster)}"` : ''} autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>`
      : (poster ? `<img class="b-cover-video__video" src="${ctx.esc(poster)}" alt="">` : '');
    return `<div class="b-cover-video__media" data-rt="coverVideo">${vid}<div class="b-cover-video__shade" style="background: rgba(0, 0, 0, ${shade});"></div></div>
      <div class="b-cover-video__box">
        ${slot('p', 't-eyebrow', p.eyebrow, ctx, 'eyebrow', 'Надпись над заголовком')}
        ${slot('h1', `b-cover-video__title b-cover-video__title--${size}`, p.title, ctx, 'title', 'Заголовок')}
        ${slot('p', 't-lead b-cover-video__text', p.text, ctx, 'text', 'Текст')}
        ${actions(p.buttons, ctx, 'buttons', 'b-cover-video')}
      </div>`;
  },
  css: `
.b-cover-video { min-height: clamp(480px, 88vh, 760px); display: flex; align-items: center; }
.b-cover-video > .blk__inner { position: static; display: grid; }
.b-cover-video__media { position: absolute; inset: 0; z-index: -2; overflow: hidden; background: var(--c-surface); }
.b-cover-video__video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.b-cover-video__shade { position: absolute; inset: 0; }
.b-cover-video__box { display: grid; gap: 24px; max-width: 880px; }
.b-cover-video__title { font-family: var(--font-head); font-weight: 700; color: var(--c-ink); line-height: 1.05; text-wrap: balance; }
.b-cover-video__title--m { font-size: clamp(36px, 4.6vw, 56px); }
.b-cover-video__title--l { font-size: clamp(40px, 6vw, 72px); }
.b-cover-video__title--xl { font-size: clamp(40px, 7.4vw, 96px); }
.b-cover-video__text { max-width: 640px; color: var(--c-soft); }
.b-cover-video__actions { margin-top: 8px; }
.blk--a-center .b-cover-video__box, .blk--a-center .b-cover-video__text { margin-left: auto; margin-right: auto; }
.blk--a-right .b-cover-video__box { margin-left: auto; }
.blk--a-right .b-cover-video__text { margin-left: auto; }
.b-cover-video [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-cover-video__box { gap: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .b-cover-video__video { display: none; }
}
`,
};

// 4. Обложка с формой заявки.
const form = {
  type: 'cover.form',
  name: 'Обложка с формой заявки',
  category: 'cover',
  keywords: ['форма', 'заявка', 'обложка', 'контакты', 'лид'],
  boxDefaults: { padTop: 96, padBottom: 96, anim: 'up', width: 'container' },
  defaults: () => ({
    eyebrow: 'Заявка',
    title: 'Рассчитаем выезд под вашу площадку',
    size: 'l',
    text: 'Оставьте контакты, и мы подготовим расчёт. Минимум 2 часа аренды.',
    formTitle: 'Оставить заявку',
    inputs: [
      { label: 'Имя', type: 'text' },
      { label: 'Телефон', type: 'tel' },
      { label: 'Дата мероприятия', type: 'text' },
    ],
    submit: 'Отправить заявку',
    note: '',
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'size', label: 'Размер заголовка', type: 'select', options: SIZES },
    { key: 'text', label: 'Текст', type: 'textarea' },
    { key: 'formTitle', label: 'Заголовок формы', type: 'text' },
    {
      key: 'inputs', label: 'Поля формы', type: 'list', itemLabel: 'Поле', max: 8,
      item: () => ({ label: 'Поле', type: 'text' }),
      fields: [
        { key: 'label', label: 'Подпись', type: 'text' },
        { key: 'type', label: 'Тип', type: 'select', options: INPUT_TYPES },
      ],
    },
    { key: 'submit', label: 'Текст кнопки', type: 'text' },
    { key: 'note', label: 'Пояснение под кнопкой', type: 'text' },
  ],
  render(p, ctx) {
    const size = pickSize(p.size);
    const inputs = Array.isArray(p.inputs) ? p.inputs : [];
    const rows = inputs.map((f, i) => {
      if (!f || (!f.label && ctx.mode !== 'edit')) return '';
      const name = ctx.esc(f.label || `Поле ${i + 1}`);
      const label = `<span class="t-small b-cover-form__label"${ctx.edit(`inputs.${i}.label`)}>${ctx.esc(f.label || '')}</span>`;
      const control = f.type === 'textarea'
        ? `<textarea class="field__input b-cover-form__area" name="${name}" rows="3"></textarea>`
        : `<input class="field__input" name="${name}" type="${['tel', 'email'].includes(f.type) ? f.type : 'text'}">`;
      return `<label class="b-cover-form__field">${label}${control}</label>`;
    }).join('');
    const sub = p.submit || ctx.mode === 'edit' ? `<button class="btn btn--primary b-cover-form__submit" type="submit"${ctx.edit('submit')}>${ctx.esc(p.submit || '')}</button>` : '';
    return `<div class="grid grid--split b-cover-form__grid">
      <div class="b-cover-form__text">
        ${slot('p', 't-eyebrow', p.eyebrow, ctx, 'eyebrow', 'Надпись над заголовком')}
        ${slot('h1', `b-cover-form__title b-cover-form__title--${size}`, p.title, ctx, 'title', 'Заголовок')}
        ${slot('p', 't-lead b-cover-form__lead', p.text, ctx, 'text', 'Текст')}
      </div>
      <form class="card b-cover-form__form" data-form>
        ${slot('p', 'b-cover-form__form-title', p.formTitle, ctx, 'formTitle', 'Заголовок формы')}
        ${rows}
        ${sub}
        ${slot('p', 't-small b-cover-form__note', p.note, ctx, 'note', 'Пояснение под кнопкой')}
      </form>
    </div>`;
  },
  css: `
.b-cover-form__grid { align-items: center; }
.b-cover-form__text { display: grid; gap: 24px; min-width: 0; }
.b-cover-form__title { font-family: var(--font-head); font-weight: 700; color: var(--c-ink); line-height: 1.08; text-wrap: balance; }
.b-cover-form__title--m { font-size: clamp(32px, 3.6vw, 44px); }
.b-cover-form__title--l { font-size: clamp(36px, 4.8vw, 60px); }
.b-cover-form__title--xl { font-size: clamp(40px, 6.4vw, 84px); }
.b-cover-form__lead { color: var(--c-soft); }
.b-cover-form__form { display: grid; gap: 16px; min-width: 0; }
.b-cover-form__form-title { font-family: var(--font-head); font-size: 24px; line-height: 1.2; color: var(--c-ink); }
.b-cover-form__field { display: grid; gap: 8px; }
.b-cover-form__label { color: var(--c-soft); }
.b-cover-form__area { min-height: 96px; resize: vertical; }
.b-cover-form__submit { width: 100%; }
.b-cover-form__note { margin-top: -4px; }
.b-cover-form [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-cover-form__form { padding: 16px; }
}
`,
};

// 5. Обложка с карточками тарифов внизу.
function tariffCards() {
  return TARIFFS.corporate.map((t) => ({
    name: t.name,
    price: `от ${rub(t.from)}`,
    note: t.guestsMax ? `до ${t.guestsMax} гостей` : 'Индивидуально',
    features: t.features.join('\n'),
    hit: !!t.hit,
    button: { text: 'Рассчитать', href: '#calc', kind: 'outline', target: '' },
  }));
}

const cards = {
  type: 'cover.cards',
  name: 'Обложка с карточками тарифов',
  category: 'cover',
  keywords: ['тарифы', 'цены', 'карточки', 'обложка', 'пакеты'],
  boxDefaults: { padTop: 112, padBottom: 96, anim: 'up', width: 'container' },
  defaults: () => ({
    eyebrow: 'Тарифы',
    title: 'Выберите формат выезда',
    size: 'l',
    text: 'Тарифы для корпоративов. Цена указана «от».',
    cards: tariffCards(),
    note: `Минимум ${TARIFFS.minHours} часа аренды.`,
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'size', label: 'Размер заголовка', type: 'select', options: SIZES },
    { key: 'text', label: 'Текст', type: 'textarea' },
    {
      key: 'cards', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 12,
      item: () => ({ name: 'Тариф', price: '', note: '', features: '', hit: false, button: { text: 'Рассчитать', href: '#calc', kind: 'outline', target: '' } }),
      fields: [
        { key: 'name', label: 'Название', type: 'text' },
        { key: 'price', label: 'Цена', type: 'text', hint: 'Например: от 59 900 ₽' },
        { key: 'note', label: 'Пояснение к цене', type: 'text', hint: 'Например: до 50 гостей' },
        { key: 'features', label: 'Что входит', type: 'textarea', hint: 'Каждая строка — отдельный пункт' },
        { key: 'hit', label: 'Выделить карточку', type: 'toggle' },
        { key: 'button.text', label: 'Текст кнопки', type: 'text' },
        { key: 'button.href', label: 'Ссылка кнопки', type: 'link' },
      ],
    },
    { key: 'note', label: 'Примечание под карточками', type: 'text' },
  ],
  render(p, ctx) {
    const size = pickSize(p.size);
    const list = Array.isArray(p.cards) ? p.cards : [];
    const items = list.map((c, i) => {
      if (!c) return '';
      const feats = String(c.features || '').split('\n').map((s) => s.trim()).filter(Boolean)
        .map((s) => `<li class="b-cover-cards__item">${ctx.icon('check', 'b-cover-cards__ico')}<span>${ctx.esc(s)}</span></li>`).join('');
      const badge = c.hit ? `<span class="b-cover-cards__badge">Хит</span>` : '';
      const btn = c.button && (c.button.text || ctx.mode === 'edit') ? ctx.button(c.button, `cards.${i}.button`) : '';
      const head = c.name || c.price || c.note || ctx.mode === 'edit'
        ? `<div class="b-cover-cards__head-row">
            ${slot('h3', 't-h4 b-cover-cards__name', c.name, ctx, `cards.${i}.name`, 'Название')}
            ${slot('p', 't-small b-cover-cards__note', c.note, ctx, `cards.${i}.note`, 'Пояснение к цене')}
          </div>
          ${slot('p', 'b-cover-cards__price', c.price, ctx, `cards.${i}.price`, 'Цена')}`
        : '';
      return `<article class="card b-cover-cards__card${c.hit ? ' b-cover-cards__card--hit' : ''}">
        ${badge}${head}
        ${feats ? `<ul class="b-cover-cards__list">${feats}</ul>` : ''}
        ${btn ? `<div class="b-cover-cards__foot">${btn}</div>` : ''}
      </article>`;
    }).join('');
    return `<div class="b-cover-cards__top">
        ${slot('p', 't-eyebrow', p.eyebrow, ctx, 'eyebrow', 'Надпись над заголовком')}
        ${slot('h1', `b-cover-cards__title b-cover-cards__title--${size}`, p.title, ctx, 'title', 'Заголовок')}
        ${slot('p', 't-lead b-cover-cards__lead', p.text, ctx, 'text', 'Текст')}
      </div>
      ${items ? `<div class="b-cover-cards__grid">${items}</div>` : ''}
      ${slot('p', 't-small b-cover-cards__extra', p.note, ctx, 'note', 'Примечание')}`;
  },
  css: `
.b-cover-cards__top { display: grid; gap: 16px; max-width: 760px; }
.b-cover-cards__title { font-family: var(--font-head); font-weight: 700; color: var(--c-ink); line-height: 1.08; text-wrap: balance; }
.b-cover-cards__title--m { font-size: clamp(32px, 3.6vw, 44px); }
.b-cover-cards__title--l { font-size: clamp(36px, 4.8vw, 60px); }
.b-cover-cards__title--xl { font-size: clamp(40px, 6.4vw, 84px); }
.b-cover-cards__lead { color: var(--c-soft); }
.b-cover-cards__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; margin-top: 48px; }
.b-cover-cards__card { position: relative; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.b-cover-cards__card--hit { border: 2px solid var(--c-accent); }
.b-cover-cards__badge { position: absolute; top: -12px; left: 24px; padding: 4px 12px; border-radius: var(--radius-btn); background: var(--c-accent); color: var(--c-on-accent); font-size: 13px; font-weight: 600; line-height: 1.4; }
.b-cover-cards__head-row { display: grid; gap: 4px; }
.b-cover-cards__name { font-family: var(--font-head); color: var(--c-ink); }
.b-cover-cards__note { color: var(--c-soft); }
.b-cover-cards__price { font-family: var(--font-head); font-size: clamp(24px, 2.4vw, 32px); font-weight: 700; line-height: 1.2; color: var(--c-ink); }
.b-cover-cards__list { display: grid; gap: 12px; }
.b-cover-cards__item { display: flex; gap: 12px; align-items: flex-start; font-size: 15px; line-height: 1.5; color: var(--c-ink); }
.b-cover-cards__ico { flex: none; margin-top: 3px; font-size: 18px; color: var(--c-accent); }
.b-cover-cards__foot { margin-top: auto; padding-top: 8px; }
.b-cover-cards__foot .btn { width: 100%; }
.b-cover-cards__extra { margin-top: 24px; color: var(--c-soft); }
.b-cover-cards [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-cover-cards__grid { grid-template-columns: minmax(0, 1fr); margin-top: 32px; gap: 16px; }
}
`,
};

// 6. Обложка без картинки: крупный заголовок.
const minimal = {
  type: 'cover.minimal',
  name: 'Обложка: крупный заголовок',
  category: 'cover',
  keywords: ['заголовок', 'типографика', 'обложка', 'без картинки'],
  boxDefaults: { padTop: 160, padBottom: 160, anim: 'up', width: 'container' },
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    title: 'Выездной VR на праздники и мероприятия в Москве',
    size: 'xl',
    text: '',
    buttons: [{ text: 'Рассчитать стоимость', href: '#calc', kind: 'primary', target: '' }],
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'size', label: 'Размер заголовка', type: 'select', options: SIZES },
    { key: 'text', label: 'Текст', type: 'textarea' },
    buttonsField(2),
  ],
  render(p, ctx) {
    const size = pickSize(p.size, 'xl');
    return `<div class="b-cover-minimal__box">
      ${slot('p', 't-eyebrow', p.eyebrow, ctx, 'eyebrow', 'Надпись над заголовком')}
      ${slot('h1', `b-cover-minimal__title b-cover-minimal__title--${size}`, p.title, ctx, 'title', 'Заголовок')}
      ${slot('p', 't-lead b-cover-minimal__text', p.text, ctx, 'text', 'Текст')}
      ${actions(p.buttons, ctx, 'buttons', 'b-cover-minimal')}
    </div>`;
  },
  css: `
.b-cover-minimal__box { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; max-width: 1040px; }
.b-cover-minimal__title { font-family: var(--font-head); font-weight: 700; color: var(--c-ink); line-height: 1.02; letter-spacing: -0.02em; text-wrap: balance; overflow-wrap: break-word; hyphens: auto; }
.b-cover-minimal__title--m { font-size: clamp(32px, 5vw, 60px); }
.b-cover-minimal__title--l { font-size: clamp(36px, 6.6vw, 84px); }
.b-cover-minimal__title--xl { font-size: clamp(36px, 8.4vw, 120px); }
.b-cover-minimal__text { max-width: 640px; color: var(--c-soft); }
.b-cover-minimal__actions { margin-top: 8px; }
.blk--a-center .b-cover-minimal__box, .blk--a-center .b-cover-minimal__text { margin-left: auto; margin-right: auto; }
.blk--a-right .b-cover-minimal__box { margin-left: auto; }
.blk--a-right .b-cover-minimal__text { margin-left: auto; }
.b-cover-minimal [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-cover-minimal__box { gap: 16px; }
}
`,
};

// Поведение: видео на обложке останавливается, если в системе включено «меньше движения».
export const behaviors = {
  coverVideo(root, api) {
    const v = root.querySelector('video');
    if (!v) return;
    if (api.reduced) {
      v.removeAttribute('autoplay');
      v.pause();
    }
  },
};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [center, split, video, form, cards, minimal];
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
