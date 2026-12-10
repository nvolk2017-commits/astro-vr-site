// Пак «features»: преимущества, ряды с картинками, цифры, шаги, ход праздника, сравнение, чек-лист.
// Договор блока — dev/BLOCKS_GUIDE.md. Контент — только из ../../shared/data.js.

import { ASTRO_GAMES, FACTS, INCLUDED, PROGRAMS, TARIFFS, rub } from '../../shared/data.js';

// Пустое поле на холсте показывает подсказку через CSS (:empty::before), в предпросмотре атрибута нет.
const hint = (ctx, value, text) => (!value && ctx.mode === 'edit' ? ` data-hint="${ctx.esc(text)}"` : '');

// Цвет из поля «color»: только безопасные значения (#hex, rgb/hsl, имя цвета), иначе пусто
const cssColor = (v) => {
  const s = String(v || '').trim();
  return s && s.length <= 40 && /^(#[0-9a-f]{3,8}|[a-z]+|(rgb|rgba|hsl|hsla)\([\d\s.,%]+\))$/i.test(s) ? s : '';
};

const COLUMNS_3 = [['2', 'Две'], ['3', 'Три'], ['4', 'Четыре']];
const COLUMNS_2 = [['1', 'Одна'], ['2', 'Две']];

// 1. Сетка преимуществ: значок, заголовок, текст
const grid = {
  type: 'features.grid',
  name: 'Сетка преимуществ',
  category: 'features',
  keywords: ['преимущества', 'сетка', 'значки', 'карточки', 'плюсы'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Почему выбирают ASTRO VR',
    columns: '3',
    items: [
      { icon: 'truck', title: 'Доставка и монтаж', text: 'Доставка, монтаж и демонтаж входят в стоимость. Игровую зону собираем за 15 минут.' },
      { icon: 'shield-check', title: 'Безопасность', text: 'Оператор следит за безопасностью и помогает гостям в шлеме.' },
      { icon: 'camera', title: 'Фото каждого гостя', text: 'Фото каждого гостя в шлеме и видеомонтаж лучших моментов на следующий день.' },
      { icon: 'gamepad-2', title: 'Игры для всех', text: 'Квесты, зомби, космос и приключения. Подходят для детей от 6 лет.' },
      { icon: 'users', title: 'До 30 игроков', text: 'На арене в ASTRO Games играет вся компания одновременно, в одном зале.' },
      { icon: 'timer', title: 'Ротация игроков', text: 'Ротация каждые 10 минут, все успевают поиграть.' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок раздела', type: 'text', hint: 'Необязательно' },
    { key: 'columns', label: 'Колонок на компьютере', type: 'select', options: COLUMNS_3 },
    { key: 'iconStyle', label: 'Вид значка', type: 'select', options: [['tile', 'С плашкой'], ['line', 'Линейный, без плашки']] },
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 12,
      item: () => ({ icon: 'star', title: 'Заголовок', text: 'Текст карточки' }),
      fields: [
        { key: 'icon', label: 'Значок', type: 'icon' },
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const cols = ['2', '3', '4'].includes(String(p.columns)) ? String(p.columns) : '3';
    const icoCls = p.iconStyle === 'line' ? ' b-features-grid__ico--line' : '';
    const items = Array.isArray(p.items) ? p.items : [];
    const title = p.title
      ? `<h2 class="t-h2 b-features-grid__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : '';
    const cards = items.map((it, i) => {
      const ico = it && it.icon ? `<span class="b-features-grid__ico${icoCls}">${ctx.icon(it.icon, 'b-features-grid__svg')}</span>` : '';
      return `<li class="card b-features-grid__item">
        ${ico}
        <h3 class="b-features-grid__head"${ctx.edit(`items.${i}.title`)}${hint(ctx, it && it.title, 'Заголовок')}>${ctx.esc((it && it.title) || '')}</h3>
        <p class="b-features-grid__text"${ctx.edit(`items.${i}.text`)}${hint(ctx, it && it.text, 'Текст карточки')}>${ctx.esc((it && it.text) || '')}</p>
      </li>`;
    }).join('');
    return `${title}<ul class="b-features-grid__list" style="--cols:${cols}">${cards}</ul>`;
  },
  css: `
.b-features-grid__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; margin-bottom: 32px; }
.b-features-grid__list { display: grid; gap: 24px; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); }
.b-features-grid__item { min-width: 0; display: grid; gap: 12px; align-content: start; }
.b-features-grid__ico { width: 48px; height: 48px; display: grid; place-items: center; border-radius: var(--radius-btn); background: var(--c-accent); color: var(--c-on-accent); margin-bottom: 4px; }
.b-features-grid__ico--line { width: auto; height: auto; margin-bottom: 0; border-radius: 0; background: none; color: var(--c-accent); }
.b-features-grid__ico--line .b-features-grid__svg { font-size: 40px; }
.b-features-grid__svg { font-size: 24px; }
.b-features-grid__head { font-family: var(--font-head); font-size: 20px; line-height: 1.25; font-weight: 700; color: var(--c-ink); }
.b-features-grid__text { font-size: 16px; line-height: 1.6; color: var(--c-soft); text-wrap: pretty; }
.b-features-grid__head[data-hint]:empty::before, .b-features-grid__text[data-hint]:empty::before { content: attr(data-hint); opacity: 0.6; }
@media (max-width: 1199px) {
  .b-features-grid__list { grid-template-columns: repeat(min(var(--cols, 3), 2), minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  .b-features-grid__list { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .b-features-grid__title { margin-bottom: 24px; }
}
`,
};

// 2. Ряды «картинка и текст» чередуются
const rows = {
  type: 'features.rows',
  name: 'Ряды с картинками',
  category: 'features',
  keywords: ['картинки', 'чередование', 'фото', 'ряды', 'преимущества'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    layout: 'alt',
    items: [
      { image: '../shared/img/lobby.webp', alt: 'Игровая зона ASTRO VR', title: 'Игровая зона за 15 минут', text: 'Привозим автономные шлемы, за 15 минут собираем зону и ведём игры с оператором. Для зоны хватает от 4 м².' },
      { image: '../shared/img/ag-arena.webp', alt: 'ASTRO Games на арене', title: 'ASTRO Games на арене', text: 'Вся компания играет одновременно в одном зале. Оператор ведёт раунды с планшета, на арене до 30 игроков.' },
      { image: '../shared/img/finale.webp', alt: 'Финал праздника', title: 'Финал с шуточными номинациями', text: 'Шуточные номинации в финале. Фото каждого гостя в шлеме и видеомонтаж лучших моментов на следующий день.' },
    ],
  }),
  fields: [
    {
      key: 'layout', label: 'Раскладка', type: 'select',
      options: [['alt', 'Чередование: картинка слева и справа'], ['left', 'Картинка слева'], ['right', 'Картинка справа'], ['small', 'Маленькая картинка в строке']],
    },
    {
      key: 'items', label: 'Ряды', type: 'list', itemLabel: 'Ряд', max: 12,
      item: () => ({ image: '', alt: '', title: 'Заголовок', text: 'Текст ряда' }),
      fields: [
        { key: 'image', label: 'Картинка', type: 'image' },
        { key: 'alt', label: 'Описание для поисковых систем и незрячих', type: 'text' },
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items : [];
    const layout = ['left', 'right', 'small'].includes(p.layout) ? p.layout : 'alt';
    // чередование: нечётные ряды с картинкой справа; «справа» — все ряды; «слева» и «маленькая» — все с картинкой слева
    const revOf = (i) => (layout === 'right' || (layout === 'alt' && i % 2 === 1));
    const list = items.map((it, i) => {
      const src = it ? ctx.url(it.image) : '';
      const media = src
        ? `<img class="b-features-rows__img" src="${ctx.esc(src)}" alt="${ctx.esc((it && it.alt) || '')}" loading="lazy">`
        : (ctx.mode === 'edit' ? `<div class="b-features-rows__empty"><span class="t-small">Картинка не выбрана</span></div>` : '');
      return `<li class="b-features-rows__row${revOf(i) ? ' is-rev' : ''}">
        <div class="b-features-rows__media">${media}</div>
        <div class="b-features-rows__body">
          <h3 class="t-h3 b-features-rows__head"${ctx.edit(`items.${i}.title`)}${hint(ctx, it && it.title, 'Заголовок')}>${ctx.esc((it && it.title) || '')}</h3>
          <p class="b-features-rows__text"${ctx.edit(`items.${i}.text`)}${hint(ctx, it && it.text, 'Текст ряда')}>${ctx.esc((it && it.text) || '')}</p>
        </div>
      </li>`;
    }).join('');
    return `<ol class="b-features-rows__list b-features-rows__list--${layout}">${list}</ol>`;
  },
  css: `
.b-features-rows__list { display: grid; gap: 48px; }
.b-features-rows__row { display: grid; gap: 48px; align-items: center; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.b-features-rows__row.is-rev .b-features-rows__media { order: 2; }
.b-features-rows__row.is-rev .b-features-rows__body { order: 1; }
.b-features-rows__media { min-width: 0; }
.b-features-rows__img, .b-features-rows__empty { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: var(--radius); background: var(--c-surface); }
.b-features-rows__empty { display: grid; place-items: center; border: 1px dashed var(--c-line); color: var(--c-soft); }
.b-features-rows__body { min-width: 0; display: grid; gap: 16px; }
.b-features-rows__head { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-features-rows__text { font-size: 18px; line-height: 1.6; color: var(--c-soft); text-wrap: pretty; }
.b-features-rows__head[data-hint]:empty::before, .b-features-rows__text[data-hint]:empty::before { content: attr(data-hint); opacity: 0.6; }
@media (min-width: 768px) {
  .b-features-rows__list--small .b-features-rows__row { grid-template-columns: minmax(0, 240px) minmax(0, 1fr); gap: 32px; }
  .b-features-rows__list--small .b-features-rows__img, .b-features-rows__list--small .b-features-rows__empty { aspect-ratio: 4 / 3; }
}
@media (max-width: 767px) {
  .b-features-rows__list--small .b-features-rows__media { max-width: 200px; }
  .b-features-rows__list { gap: 32px; }
  .b-features-rows__row, .b-features-rows__row.is-rev { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .b-features-rows__row.is-rev .b-features-rows__media, .b-features-rows__row.is-rev .b-features-rows__body { order: 0; }
  .b-features-rows__text { font-size: 16px; }
}
`,
};

// 3. Ключевые цифры
const numbers = {
  type: 'features.numbers',
  name: 'Ключевые цифры',
  category: 'features',
  keywords: ['цифры', 'факты', 'числа', 'статистика', 'показатели'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Коротко о выезде',
    items: FACTS.map(([value, text]) => ({ value, text })),
  }),
  fields: [
    { key: 'title', label: 'Заголовок раздела', type: 'text', hint: 'Необязательно' },
    { key: 'valueColor', label: 'Цвет цифр', type: 'color', hint: 'Необязательно. Без цвета — цвет темы; на цветной плитке можно задать свой' },
    { key: 'textColor', label: 'Цвет подписей', type: 'color', hint: 'Необязательно. Без цвета — цвет темы' },
    {
      key: 'items', label: 'Цифры', type: 'list', itemLabel: 'Цифра', max: 8,
      item: () => ({ value: '0', text: 'Подпись' }),
      fields: [
        { key: 'value', label: 'Значение', type: 'text' },
        { key: 'text', label: 'Подпись', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items : [];
    const title = p.title
      ? `<h2 class="t-h2 b-features-numbers__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : '';
    // цвета — через переменные блока; без значения переменной остаётся цвет темы (var с запасным значением)
    const vars = [
      cssColor(p.valueColor) ? `--num-ink:${cssColor(p.valueColor)}` : '',
      cssColor(p.textColor) ? `--num-soft:${cssColor(p.textColor)}` : '',
    ].filter(Boolean).join(';');
    const varsAttr = vars ? ` style="${vars}"` : '';
    // размер цифры по длине: длинные значения («автономные Meta Quest 3») набираются мельче, а не рвутся по буквам
    const fit = (v) => {
      const s = String(v || '');
      const word = Math.max(0, ...s.split(/\s+/).map((w) => w.length));
      if (word >= 10 || s.length > 16) return ' b-features-numbers__value--s';
      if (word >= 7 || s.length > 9) return ' b-features-numbers__value--m';
      return '';
    };
    const cells = items.map((it, i) => `
      <li class="b-features-numbers__item">
        <b class="b-features-numbers__value${fit(it && it.value)}"${ctx.edit(`items.${i}.value`)}${hint(ctx, it && it.value, 'Цифра')}>${ctx.esc((it && it.value) || '')}</b>
        <span class="b-features-numbers__text"${ctx.edit(`items.${i}.text`)}${hint(ctx, it && it.text, 'Подпись')}>${ctx.esc((it && it.text) || '')}</span>
      </li>`).join('');
    return `${title}<ul class="b-features-numbers__list"${varsAttr}>${cells}</ul>`;
  },
  css: `
.b-features-numbers__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; margin-bottom: 32px; }
.b-features-numbers__list { display: grid; gap: 32px 24px; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); }
.b-features-numbers__item { min-width: 0; display: grid; gap: 8px; align-content: start; padding-top: 24px; border-top: 2px solid var(--c-accent); }
.b-features-numbers__value { font-family: var(--font-head); font-size: clamp(32px, 3.4vw, 48px); line-height: 1.1; font-weight: 700; color: var(--num-ink, var(--c-ink)); overflow-wrap: anywhere; hyphens: manual; text-wrap: balance; }
.b-features-numbers__value--m { font-size: clamp(24px, 2.4vw, 36px); }
.b-features-numbers__value--s { font-size: clamp(20px, 1.8vw, 28px); line-height: 1.2; }
.b-features-numbers__text { font-size: 16px; line-height: 1.5; color: var(--num-soft, var(--c-soft)); overflow-wrap: anywhere; }
.b-features-numbers__value[data-hint]:empty::before, .b-features-numbers__text[data-hint]:empty::before { content: attr(data-hint); opacity: 0.6; }
@media (max-width: 767px) {
  .b-features-numbers__list { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .b-features-numbers__title { margin-bottom: 24px; }
}
`,
};

// 4. Шаги: нумерованные карточки
const steps = {
  type: 'features.steps',
  name: 'Шаги',
  category: 'features',
  keywords: ['шаги', 'этапы', 'как это работает', 'порядок', 'последовательность'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Как проходит праздник',
    items: [
      { title: 'Выбираете формат', text: `${PROGRAMS[0][1]}, ${PROGRAMS[1][1]} или микс VR-игр.` },
      { title: 'Выбираете тариф', text: 'Тариф зависит от числа гостей и игровых зон.' },
      { title: 'Привозим и монтируем', text: 'Доставка, монтаж зоны за 15 минут и демонтаж входят в стоимость.' },
      { title: 'Играете с оператором', text: 'Оператор ведёт игры, следит за безопасностью и помогает гостям.' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок раздела', type: 'text', hint: 'Необязательно' },
    {
      key: 'items', label: 'Шаги', type: 'list', itemLabel: 'Шаг', max: 8,
      item: () => ({ title: 'Название шага', text: 'Описание шага' }),
      fields: [
        { key: 'title', label: 'Название шага', type: 'text' },
        { key: 'text', label: 'Описание', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items : [];
    const title = p.title
      ? `<h2 class="t-h2 b-features-steps__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : '';
    const cells = items.map((it, i) => `
      <li class="card b-features-steps__item">
        <span class="b-features-steps__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="b-features-steps__head"${ctx.edit(`items.${i}.title`)}${hint(ctx, it && it.title, 'Название шага')}>${ctx.esc((it && it.title) || '')}</h3>
        <p class="b-features-steps__text"${ctx.edit(`items.${i}.text`)}${hint(ctx, it && it.text, 'Описание шага')}>${ctx.esc((it && it.text) || '')}</p>
      </li>`).join('');
    return `${title}<ol class="b-features-steps__list">${cells}</ol>`;
  },
  css: `
.b-features-steps__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; margin-bottom: 32px; }
.b-features-steps__list { display: grid; gap: 24px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.b-features-steps__item { min-width: 0; display: grid; gap: 12px; align-content: start; }
.b-features-steps__num { font-family: var(--font-head); font-size: 32px; line-height: 1; font-weight: 700; color: var(--c-accent); }
.b-features-steps__head { font-family: var(--font-head); font-size: 20px; line-height: 1.25; font-weight: 700; color: var(--c-ink); }
.b-features-steps__text { font-size: 16px; line-height: 1.6; color: var(--c-soft); text-wrap: pretty; }
.b-features-steps__head[data-hint]:empty::before, .b-features-steps__text[data-hint]:empty::before { content: attr(data-hint); opacity: 0.6; }
@media (max-width: 767px) {
  .b-features-steps__list { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .b-features-steps__title { margin-bottom: 24px; }
}
`,
};

// 5. Ход праздника по времени
const timeline = {
  type: 'features.timeline',
  name: 'Ход праздника по времени',
  category: 'features',
  keywords: ['таймлайн', 'ход праздника', 'время', 'программа', 'расписание'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Как идёт праздник',
    items: [
      { time: '15 минут', title: 'Монтаж зоны', text: 'Оператор приезжает с автономными шлемами и за 15 минут собирает игровую зону.' },
      { time: 'Старт', title: 'Знакомство с игрой', text: 'Оператор объясняет правила и помогает надеть шлем. Оператор подбирает игры под возраст гостей.' },
      { time: 'Раунды', title: 'Игры по очереди', text: `Раунды длятся ${ASTRO_GAMES.facts[2][1]}. Оператор переключает игры с планшета.` },
      { time: 'Финал', title: 'Награды и фото', text: 'Шуточные номинации для гостей и фото каждого гостя в шлеме.' },
      { time: 'Следующий день', title: 'Видео', text: 'Видеомонтаж лучших моментов праздника.' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок раздела', type: 'text', hint: 'Необязательно' },
    {
      key: 'items', label: 'Этапы', type: 'list', itemLabel: 'Этап', max: 12,
      item: () => ({ time: 'Время', title: 'Название этапа', text: 'Описание этапа' }),
      fields: [
        { key: 'time', label: 'Время или отметка', type: 'text' },
        { key: 'title', label: 'Название этапа', type: 'text' },
        { key: 'text', label: 'Описание', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const items = Array.isArray(p.items) ? p.items : [];
    const title = p.title
      ? `<h2 class="t-h2 b-features-timeline__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : '';
    const cells = items.map((it, i) => `
      <li class="b-features-timeline__item">
        <span class="b-features-timeline__time t-eyebrow"${ctx.edit(`items.${i}.time`)}${hint(ctx, it && it.time, 'Время')}>${ctx.esc((it && it.time) || '')}</span>
        <div class="b-features-timeline__body">
          <h3 class="b-features-timeline__head"${ctx.edit(`items.${i}.title`)}${hint(ctx, it && it.title, 'Название этапа')}>${ctx.esc((it && it.title) || '')}</h3>
          <p class="b-features-timeline__text"${ctx.edit(`items.${i}.text`)}${hint(ctx, it && it.text, 'Описание этапа')}>${ctx.esc((it && it.text) || '')}</p>
        </div>
      </li>`).join('');
    return `${title}<ol class="b-features-timeline__list">${cells}</ol>`;
  },
  css: `
.b-features-timeline__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; margin-bottom: 32px; }
.b-features-timeline__list { position: relative; display: grid; gap: 32px; max-width: 880px; padding-left: 32px; }
.b-features-timeline__list::before { content: ""; position: absolute; left: 5px; top: 8px; bottom: 8px; width: 2px; background: var(--c-line); }
.b-features-timeline__item { position: relative; min-width: 0; display: grid; gap: 8px; }
.b-features-timeline__item::before { content: ""; position: absolute; left: -32px; top: 6px; width: 12px; height: 12px; border-radius: 50%; background: var(--c-accent); box-shadow: 0 0 0 4px var(--c-bg); }
.b-features-timeline__time { color: var(--c-accent); }
.b-features-timeline__time[data-hint]:empty::before { content: attr(data-hint); color: var(--c-soft); opacity: 0.6; }
.b-features-timeline__head { font-family: var(--font-head); font-size: 20px; line-height: 1.25; font-weight: 700; color: var(--c-ink); }
.b-features-timeline__text { font-size: 16px; line-height: 1.6; color: var(--c-soft); text-wrap: pretty; }
.b-features-timeline__head[data-hint]:empty::before, .b-features-timeline__text[data-hint]:empty::before { content: attr(data-hint); opacity: 0.6; }
@media (max-width: 767px) {
  .b-features-timeline__list { gap: 24px; padding-left: 24px; }
  .b-features-timeline__list::before { left: 5px; }
  .b-features-timeline__item::before { left: -24px; }
  .b-features-timeline__title { margin-bottom: 24px; }
}
`,
};

// 6. Сравнение двух вариантов
const compare = {
  type: 'features.compare',
  name: 'Сравнение тарифов',
  category: 'features',
  keywords: ['сравнение', 'таблица', 'тарифы', 'отличия', 'цены'],
  boxDefaults: { anim: 'up' },
  defaults: () => {
    const [start, plus] = TARIFFS.birthday;
    return {
      title: 'Сравнение тарифов для детского праздника',
      colA: start.name,
      colB: plus.name,
      rows: [
        { label: 'Игровые зоны', a: String(start.zones), b: String(plus.zones) },
        { label: 'VR-шлемов одновременно', a: String(start.headsets), b: String(plus.headsets) },
        { label: 'Гостей до', a: String(start.guestsMax), b: String(plus.guestsMax) },
        { label: 'Стоимость от', a: rub(start.from), b: rub(plus.from) },
      ],
    };
  },
  fields: [
    { key: 'title', label: 'Заголовок раздела', type: 'text', hint: 'Необязательно' },
    { key: 'colA', label: 'Первый вариант', type: 'text' },
    { key: 'colB', label: 'Второй вариант', type: 'text' },
    {
      key: 'rows', label: 'Строки сравнения', type: 'list', itemLabel: 'Строка', max: 8,
      item: () => ({ label: 'Показатель', a: '', b: '' }),
      fields: [
        { key: 'label', label: 'Показатель', type: 'text' },
        { key: 'a', label: 'Значение для первого варианта', type: 'text' },
        { key: 'b', label: 'Значение для второго варианта', type: 'text' },
      ],
    },
  ],
  render(p, ctx) {
    const rows = Array.isArray(p.rows) ? p.rows : [];
    const title = p.title
      ? `<h2 class="t-h2 b-features-compare__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : '';
    const head = `<div class="b-features-compare__row b-features-compare__row--head" role="row">
      <span class="b-features-compare__label" role="columnheader"></span>
      <span class="b-features-compare__cell b-features-compare__cell--head" role="columnheader"${ctx.edit('colA')}${hint(ctx, p.colA, 'Первый вариант')}>${ctx.esc(p.colA || '')}</span>
      <span class="b-features-compare__cell b-features-compare__cell--head" role="columnheader"${ctx.edit('colB')}${hint(ctx, p.colB, 'Второй вариант')}>${ctx.esc(p.colB || '')}</span>
    </div>`;
    const body = rows.map((r, i) => `
      <div class="b-features-compare__row" role="row">
        <span class="b-features-compare__label" role="rowheader"${ctx.edit(`rows.${i}.label`)}${hint(ctx, r && r.label, 'Показатель')}>${ctx.esc((r && r.label) || '')}</span>
        <span class="b-features-compare__cell" role="cell"${ctx.edit(`rows.${i}.a`)}${hint(ctx, r && r.a, 'Значение')}>${ctx.esc((r && r.a) || '')}</span>
        <span class="b-features-compare__cell" role="cell"${ctx.edit(`rows.${i}.b`)}${hint(ctx, r && r.b, 'Значение')}>${ctx.esc((r && r.b) || '')}</span>
      </div>`).join('');
    return `${title}<div class="card b-features-compare__table" role="table">${head}${body}</div>`;
  },
  css: `
.b-features-compare__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; margin-bottom: 32px; }
.b-features-compare__table { padding: 0; overflow: hidden; }
.b-features-compare__row { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr); align-items: center; }
.b-features-compare__row + .b-features-compare__row { border-top: 1px solid var(--c-line); }
.b-features-compare__row--head { background: var(--c-surface); }
.b-features-compare__label, .b-features-compare__cell { min-width: 0; padding: 16px 24px; font-size: 16px; line-height: 1.4; color: var(--c-ink); overflow-wrap: break-word; }
.b-features-compare__label { color: var(--c-soft); }
.b-features-compare__cell { text-align: center; font-weight: 600; }
.b-features-compare__cell--head { font-family: var(--font-head); font-weight: 700; color: var(--c-ink); }
.b-features-compare__row--head .b-features-compare__label { padding: 16px 24px; }
.b-features-compare__label[data-hint]:empty::before, .b-features-compare__cell[data-hint]:empty::before { content: attr(data-hint); color: var(--c-soft); opacity: 0.6; font-weight: 400; }
@media (max-width: 767px) {
  .b-features-compare__title { margin-bottom: 24px; }
  .b-features-compare__label, .b-features-compare__cell { padding: 12px 8px; font-size: 14px; }
  .b-features-compare__row { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr); }
  .b-features-compare__cell--head { font-size: 13px; }
}
`,
};

// 7. Чек-лист «что входит»
const checklist = {
  type: 'features.checklist',
  name: 'Что входит',
  category: 'features',
  keywords: ['чек-лист', 'что входит', 'список', 'включено', 'галочки'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Что входит в стоимость',
    columns: '2',
    items: INCLUDED.map((text) => ({ text })),
  }),
  fields: [
    { key: 'title', label: 'Заголовок раздела', type: 'text', hint: 'Необязательно' },
    { key: 'columns', label: 'Колонок на компьютере', type: 'select', options: COLUMNS_2 },
    {
      key: 'items', label: 'Пункты', type: 'list', itemLabel: 'Пункт', max: 12,
      item: () => ({ text: 'Пункт списка' }),
      fields: [
        { key: 'text', label: 'Текст пункта', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const cols = String(p.columns) === '1' ? 1 : 2;
    const items = Array.isArray(p.items) ? p.items : [];
    const title = p.title
      ? `<h2 class="t-h2 b-features-checklist__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>`
      : '';
    const list = items.map((it, i) => `
      <li class="b-features-checklist__item">
        ${ctx.icon('circle-check', 'b-features-checklist__ico')}
        <span class="b-features-checklist__text"${ctx.edit(`items.${i}.text`)}${hint(ctx, it && it.text, 'Пункт списка')}>${ctx.esc((it && it.text) || '')}</span>
      </li>`).join('');
    return `${title}<ul class="b-features-checklist__list" style="--cols:${cols}">${list}</ul>`;
  },
  css: `
.b-features-checklist__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; margin-bottom: 32px; }
.b-features-checklist__list { display: grid; gap: 16px 32px; grid-template-columns: repeat(var(--cols, 2), minmax(0, 1fr)); }
.b-features-checklist__item { min-width: 0; display: flex; gap: 12px; align-items: flex-start; padding: 16px 0; border-bottom: 1px solid var(--c-line); }
.b-features-checklist__ico { flex: none; font-size: 20px; color: var(--c-accent); margin-top: 1px; }
.b-features-checklist__text { font-size: 16px; line-height: 1.5; color: var(--c-ink); text-wrap: pretty; }
.b-features-checklist__text[data-hint]:empty::before { content: attr(data-hint); color: var(--c-soft); opacity: 0.6; }
@media (max-width: 767px) {
  .b-features-checklist__list { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .b-features-checklist__title { margin-bottom: 24px; }
}
`,
};

export const behaviors = {};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [grid, rows, numbers, steps, timeline, compare, checklist];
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
