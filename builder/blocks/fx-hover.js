// Пак «Эффекты»: блоки наведения, текста и фонов. Собственная реализация на чистом CSS и JS.
// Поведения самодостаточны (переносятся в выгрузку через toString): без импортов и замыканий на модуль.
// Общие правила: dev/BLOCKS_GUIDE.md. Все эффекты трогают только transform и opacity (и фон/маску там, где это нужно),
// прокрутка читается внутри requestAnimationFrame, при prefers-reduced-motion и на сенсорных экранах движение выключено.

import { BRAND, FACTS, ASTRO_GAMES, KANIKULY } from '../../shared/data.js';

// Список из props: не массив — пусто, пустые строки списка (null, не объект) — пустые объекты.
const arr = (v) => (Array.isArray(v) ? v.map((x) => (x && typeof x === 'object' ? x : {})) : []);

// Сила цветных фонов. По умолчанию «Спокойно»: один тон акцента, слабо. «Ярко» — два акцента, как в исходной задумке.
const STRENGTH = [
  ['calm', 'Спокойно: один тон'],
  ['bright', 'Ярко: два акцента'],
];
const strengthOf = (v) => (v === 'bright' ? 'bright' : 'calm');

// ---------- 1. Карточки с пятном света за курсором ----------
const spotlightCards = {
  type: 'fx.spotlightCards',
  name: 'Карточки с пятном света',
  category: 'fx',
  keywords: ['карточки', 'свет', 'наведение', 'пятно', 'spotlight', 'эффект'],
  defaults: () => ({
    title: 'Что входит в выезд',
    items: [
      { title: 'Доставка и монтаж', text: 'Привозим автономные шлемы и за 15 минут собираем игровую зону.' },
      { title: 'Оператор', text: 'Оператор следит за безопасностью и помогает гостям.' },
      { title: 'Фото и видео', text: 'Фото каждого гостя в шлеме и видеомонтаж лучших моментов на следующий день.' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 6,
      item: () => ({ title: 'Заголовок карточки', text: 'Текст карточки' }),
      fields: [
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const head = p.title ? `<h2 class="t-h2 b-fx-spotlightCards__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>` : '';
    const cards = arr(p.items).map((it, i) => `
      <li class="card b-fx-spotlightCards__card">
        <h3 class="t-h4 b-fx-spotlightCards__name"${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title)}</h3>
        <p class="t-small b-fx-spotlightCards__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>
      </li>`).join('');
    return `${head}<ul class="grid grid--3 b-fx-spotlightCards__list" data-rt="fxSpotlightCards">${cards}</ul>`;
  },
  css: `
.b-fx-spotlightCards__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-spotlightCards__list { list-style: none; padding: 0; margin: 32px 0 0; gap: 24px; }
.b-fx-spotlightCards__card { position: relative; isolation: isolate; overflow: hidden; display: grid; align-content: start; gap: 12px; }
.b-fx-spotlightCards__card::before {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: 0;
  transition: opacity 0.4s ease;
  background: radial-gradient(320px circle at var(--fx-x, 50%) var(--fx-y, 50%), color-mix(in srgb, var(--c-accent) 28%, transparent), transparent 70%);
}
.b-fx-spotlightCards__card:hover::before { opacity: 1; }
.b-fx-spotlightCards__name { margin: 0; color: var(--c-ink); }
.b-fx-spotlightCards__text { margin: 0; }

@media (max-width: 767px) { h2.b-fx-spotlightCards__title { font-size: clamp(22px, 6.4vw, 40px); overflow-wrap: anywhere; } }
`,
};

// ---------- 2. Карточки с 3D-наклоном за курсором ----------
const tiltCards = {
  type: 'fx.tiltCards',
  name: 'Карточки с наклоном',
  category: 'fx',
  keywords: ['карточки', 'наклон', '3d', 'наведение', 'tilt', 'эффект'],
  defaults: () => ({
    title: 'Форматы игр',
    items: [
      { title: 'ASTRO Games', text: 'Наши собственные игры для арены. Оператор ведёт раунды с планшета.' },
      { title: 'Галактические каникулы', text: 'Восемь мини-игр в космосе для всей семьи, две команды.' },
      { title: 'Майнкрафт VR', text: 'Игры по мотивам популярного мира в шлемах.' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 6,
      item: () => ({ title: 'Заголовок карточки', text: 'Текст карточки' }),
      fields: [
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const head = p.title ? `<h2 class="t-h2 b-fx-tiltCards__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>` : '';
    const cards = arr(p.items).map((it, i) => `
      <li class="card b-fx-tiltCards__card">
        <h3 class="t-h4 b-fx-tiltCards__name"${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title)}</h3>
        <p class="t-small"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>
      </li>`).join('');
    return `${head}<ul class="grid grid--3 b-fx-tiltCards__list" data-rt="fxTiltCards">${cards}</ul>`;
  },
  css: `
.b-fx-tiltCards__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-tiltCards__list { list-style: none; padding: 0; margin: 32px 0 0; gap: 24px; }
.b-fx-tiltCards__card {
  --fx-rx: 0deg; --fx-ry: 0deg;
  display: grid; align-content: start; gap: 12px; height: 100%;
  transform: perspective(900px) rotateX(var(--fx-rx)) rotateY(var(--fx-ry));
  transition: transform 0.5s ease;
}
.b-fx-tiltCards__card.is-live { transition: none; }
.b-fx-tiltCards__name { margin: 0; color: var(--c-ink); }

@media (max-width: 767px) { h2.b-fx-tiltCards__title { font-size: clamp(22px, 6.4vw, 40px); overflow-wrap: anywhere; } }
`,
};

// ---------- 3. Кнопки «жидкое стекло» ----------
const glassButtons = {
  type: 'fx.glassButtons',
  name: 'Кнопки «жидкое стекло»',
  category: 'fx',
  keywords: ['кнопки', 'стекло', 'glass', 'наведение', 'эффект'],
  defaults: () => ({
    items: [
      { text: 'Позвонить', href: BRAND.phoneHref },
      { text: 'Написать в Telegram', href: BRAND.telegram },
    ],
    backdrop: 'lines',
  }),
  fields: [
    {
      key: 'backdrop', label: 'Что видно сквозь стекло', type: 'select',
      options: [['lines', 'Штриховка'], ['shapes', 'Цветные фигуры']],
      hint: 'Стекло читается, когда под ним что-то есть. Штриховка спокойнее, фигуры берут цвета акцента.',
    },
    {
      key: 'items', label: 'Кнопки', type: 'list', itemLabel: 'Кнопка', max: 4,
      item: () => ({ text: 'Кнопка', href: '' }),
      fields: [
        { key: 'text', label: 'Текст', type: 'text' },
        { key: 'href', label: 'Ссылка', type: 'link' },
      ],
    },
  ],
  render(p, ctx) {
    const btns = arr(p.items).map((it, i) => `
      <a class="b-fx-glassButtons__btn" ${ctx.link(it.href || '#')}><span${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</span></a>`).join('');
    const shapes = p.backdrop === 'shapes' ? ' b-fx-glassButtons__row--shapes' : '';
    return `<div class="btn-row b-fx-glassButtons__row${shapes}" data-rt="fxGlassButtons">${btns}</div>`;
  },
  css: `
.b-fx-glassButtons__row { position: relative; isolation: isolate; gap: 16px; margin-top: 24px; padding: 40px 0; }
/* за кнопками — чёткие фигуры цветов темы: снаружи они резкие, под стеклом размыты и сдвинуты, так стекло и читается.
   Ровное размытие пятен без формы давало мутный бурый фон */
.b-fx-glassButtons__row::before {
  content: ""; position: absolute; z-index: -1; left: -8px; top: 50%; width: min(560px, 100%); height: 112px; transform: translateY(-50%);
  pointer-events: none; opacity: 0.9;
  background: repeating-linear-gradient(115deg, transparent 0 28px, color-mix(in oklch, var(--c-ink) 18%, transparent) 28px 30px);
  -webkit-mask: linear-gradient(90deg, #000 70%, transparent); mask: linear-gradient(90deg, #000 70%, transparent);
}
.b-fx-glassButtons__row--shapes::before {
  background:
    radial-gradient(circle at 18% 50%, var(--c-accent) 0 46px, transparent 47px),
    radial-gradient(circle at 54% 34%, var(--c-accent-2) 0 30px, transparent 31px),
    repeating-linear-gradient(115deg, transparent 0 28px, color-mix(in oklch, var(--c-ink) 14%, transparent) 28px 30px);
}
.blk--a-center .b-fx-glassButtons__row::before { left: 50%; transform: translate(-50%, -50%); }
.b-fx-glassButtons__btn {
  position: relative; isolation: isolate; overflow: hidden;
  display: inline-flex; align-items: center; min-height: 52px; padding: 0 28px;
  border-radius: var(--radius-btn); color: var(--c-ink); text-decoration: none; font-weight: 600;
  /* стекло: подложка цвета поверхности держит контраст текста, размытие и насыщенность — преломление фона */
  background: color-mix(in srgb, var(--c-surface) 66%, transparent);
  border: 1px solid color-mix(in srgb, var(--c-ink) 22%, transparent);
  -webkit-backdrop-filter: blur(14px) saturate(1.9) brightness(1.06); backdrop-filter: blur(14px) saturate(1.9) brightness(1.06);
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 55%, transparent),
              inset 0 -1px 0 color-mix(in srgb, #fff 14%, transparent),
              inset 0 -14px 22px -16px color-mix(in srgb, var(--c-ink) 30%, transparent),
              0 12px 24px -18px rgba(0, 0, 0, 0.4);
  transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, background-color 0.2s ease;
}
/* блик по краю: светлая кромка сверху слева, как у толстого стекла */
.b-fx-glassButtons__btn::after {
  content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
  background: linear-gradient(135deg, color-mix(in srgb, #fff 34%, transparent) 0%, transparent 38%, transparent 70%, color-mix(in srgb, #fff 12%, transparent) 100%);
}
/* свет за курсором */
.b-fx-glassButtons__btn::before {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: 0;
  background: radial-gradient(90px circle at var(--fx-x, 50%) var(--fx-y, 50%), color-mix(in srgb, #fff 38%, transparent), transparent 70%);
  transition: opacity 0.3s ease;
}
.b-fx-glassButtons__btn:hover::before, .b-fx-glassButtons__btn:focus-visible::before { opacity: 1; }
.b-fx-glassButtons__btn:hover, .b-fx-glassButtons__btn:focus-visible {
  /* отклик — свет за курсором и более светлое стекло; кнопка не растёт и не всплывает */
  background: color-mix(in srgb, var(--c-surface) 76%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 70%, transparent),
              inset 0 -1px 0 color-mix(in srgb, #fff 20%, transparent),
              inset 0 -14px 22px -16px color-mix(in srgb, var(--c-ink) 30%, transparent),
              0 12px 24px -18px rgba(0, 0, 0, 0.4);
}
.b-fx-glassButtons__btn:active { transform: scale(0.98); }
@media (prefers-reduced-motion: reduce) {
  .b-fx-glassButtons__btn { transition: none; }
}
`,
};

// ---------- 4. Панель вкладок с перетекающим индикатором ----------
const glassTabs = {
  type: 'fx.glassTabs',
  name: 'Вкладки с перетекающим индикатором',
  category: 'fx',
  keywords: ['вкладки', 'табы', 'панель', 'индикатор', 'tabs', 'эффект'],
  defaults: () => ({
    items: [
      { label: 'Доставка', title: 'Доставка и монтаж', text: 'Привозим автономные шлемы и за 15 минут собираем игровую зону.' },
      { label: 'Оператор', title: 'Оператор рядом', text: 'Оператор следит за безопасностью и помогает гостям.' },
      { label: 'Фото', title: 'Фото каждого гостя', text: 'Фото каждого гостя в шлеме и видеомонтаж лучших моментов на следующий день.' },
    ],
  }),
  fields: [
    {
      key: 'items', label: 'Вкладки', type: 'list', itemLabel: 'Вкладка', max: 6,
      item: () => ({ label: 'Вкладка', title: 'Заголовок', text: 'Текст вкладки' }),
      fields: [
        { key: 'label', label: 'Название на панели', type: 'text' },
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const items = arr(p.items);
    if (!items.length) return ctx.mode === 'edit' ? '<p class="t-small">Добавьте вкладки в панели «Контент»</p>' : '';
    const uid = ctx.id || 'fxtabs';
    const tabs = items.map((it, i) => `
      <button type="button" role="tab" class="b-fx-glassTabs__tab" id="${uid}-t${i}" aria-controls="${uid}-p${i}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? 0 : -1}"><span${ctx.edit(`items.${i}.label`)}>${ctx.esc(it.label)}</span></button>`).join('');
    const panels = items.map((it, i) => `
      <div class="card b-fx-glassTabs__panel" role="tabpanel" id="${uid}-p${i}" aria-labelledby="${uid}-t${i}"${i ? ' hidden' : ''}>
        <h3 class="t-h4 b-fx-glassTabs__title"${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title)}</h3>
        <p class="t-small"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>
      </div>`).join('');
    return `<div class="b-fx-glassTabs__root" data-rt="fxGlassTabs">
      <div class="b-fx-glassTabs__bar" role="tablist" aria-label="Вкладки"><span class="b-fx-glassTabs__ind" aria-hidden="true"></span>${tabs}</div>
      <div class="b-fx-glassTabs__panels">${panels}</div>
    </div>`;
  },
  css: `
.b-fx-glassTabs__root { display: grid; gap: 24px; margin-top: 32px; }
.b-fx-glassTabs__bar {
  position: relative; display: inline-flex; flex-wrap: wrap; gap: 4px; max-width: 100%; padding: 6px;
  border-radius: var(--radius-btn); border: var(--border);
  background: color-mix(in srgb, var(--c-surface) 60%, transparent);
  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
  box-shadow: var(--shadow);
}
.b-fx-glassTabs__ind {
  position: absolute; top: 6px; bottom: 6px; left: 0; width: 0;
  border-radius: var(--radius-btn); background: color-mix(in oklch, var(--c-accent) 34%, var(--c-surface));
  transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1), width 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.b-fx-glassTabs__tab {
  position: relative; z-index: 1; appearance: none; border: 0; background: transparent;
  min-height: 44px; padding: 0 18px; border-radius: var(--radius-btn);
  font: inherit; font-weight: 600; color: var(--c-ink); cursor: pointer;
  transition: background-color 0.2s ease;
}
.b-fx-glassTabs__tab[aria-selected="true"] { color: var(--c-ink); }
@media (hover: hover) and (pointer: fine) {
  .b-fx-glassTabs__tab[aria-selected="false"]:hover { background: color-mix(in srgb, var(--c-ink) 8%, transparent); }
}
.b-fx-glassTabs__tab:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
.b-fx-glassTabs__panel { max-width: 720px; }
.b-fx-glassTabs__panel[hidden] { display: none; }
.b-fx-glassTabs__title { margin: 0 0 8px; color: var(--c-ink); }
@media (prefers-reduced-motion: reduce) { .b-fx-glassTabs__ind, .b-fx-glassTabs__tab { transition: none; } }
`,
};

// ---------- 5. Кнопки, притягивающиеся к курсору ----------
const magnetic = {
  type: 'fx.magnetic',
  name: 'Магнитные кнопки',
  category: 'fx',
  keywords: ['кнопки', 'магнит', 'притягивание', 'курсор', 'magnetic', 'эффект'],
  defaults: () => ({
    items: [
      { text: 'Позвонить', href: BRAND.phoneHref, kind: 'primary' },
      { text: 'Написать в Telegram', href: BRAND.telegram, kind: 'outline' },
    ],
  }),
  fields: [
    {
      key: 'items', label: 'Кнопки', type: 'list', itemLabel: 'Кнопка', max: 4,
      item: () => ({ text: 'Кнопка', href: '', kind: 'primary' }),
      fields: [
        { key: 'text', label: 'Текст', type: 'text' },
        { key: 'href', label: 'Ссылка', type: 'link' },
        {
          key: 'kind', label: 'Вид', type: 'select',
          options: [['primary', 'Основная'], ['outline', 'Контурная'], ['ghost', 'Текстовая']],
        },
      ],
    },
  ],
  render(p, ctx) {
    const btns = arr(p.items).map((it, i) => {
      const kind = ['primary', 'outline', 'ghost'].includes(it.kind) ? it.kind : 'primary';
      return `<span class="b-fx-magnetic__area"><a class="btn btn--${kind} b-fx-magnetic__btn" ${ctx.link(it.href || '#')}><span${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</span></a></span>`;
    }).join('');
    return `<div class="btn-row b-fx-magnetic__row" data-rt="fxMagnetic">${btns}</div>`;
  },
  css: `
.b-fx-magnetic__row { gap: 8px; margin-top: 16px; }
.b-fx-magnetic__area { display: inline-block; padding: 12px; }
.b-fx-magnetic__btn {
  --fx-mx: 0px; --fx-my: 0px;
  transform: translate3d(var(--fx-mx), var(--fx-my), 0);
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.b-fx-magnetic__btn.is-live { transition: transform 0.12s linear; }
`,
};

// ---------- 6. Карточка с лучом, бегущим по обводке ----------
const borderBeam = {
  type: 'fx.borderBeam',
  name: 'Карточка с бегущим лучом',
  category: 'fx',
  keywords: ['карточка', 'обводка', 'луч', 'свечение', 'border', 'эффект'],
  defaults: () => ({
    eyebrow: 'Выезд на площадку',
    title: 'Игровая зона за 15 минут',
    text: BRAND.about,
    ctaText: 'Позвонить',
    ctaHref: BRAND.phoneHref,
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    { key: 'ctaText', label: 'Текст кнопки', type: 'text' },
    { key: 'ctaHref', label: 'Ссылка кнопки', type: 'link' },
  ],
  render(p, ctx) {
    const eyebrow = p.eyebrow ? `<p class="t-eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow)}</p>` : '';
    const title = p.title ? `<h3 class="t-h3 b-fx-borderBeam__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h3>` : '';
    const text = p.text ? `<p class="t-lead"${ctx.edit('text')}>${ctx.esc(p.text)}</p>` : '';
    const cta = p.ctaText
      ? `<a class="btn btn--primary" ${ctx.link(p.ctaHref || '#')}><span${ctx.edit('ctaText')}>${ctx.esc(p.ctaText)}</span></a>`
      : '';
    return `<div class="b-fx-borderBeam__box"><div class="b-fx-borderBeam__body">${eyebrow}${title}${text}${cta ? `<div class="btn-row">${cta}</div>` : ''}</div></div>`;
  },
  css: `
@property --fx-beam { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes fxBeamSpin { to { --fx-beam: 360deg; } }
.b-fx-borderBeam__box {
  position: relative; isolation: isolate; max-width: 760px; margin-top: 32px;
  padding: 32px; border-radius: var(--radius);
  background: var(--card-bg, var(--c-surface)); box-shadow: inset 0 0 0 1px var(--c-line), var(--shadow);
}
/* луч идёт по рамке, пока карточка под курсором или в фокусе; в покое остаётся тонкая линия */
.b-fx-borderBeam__box::before {
  content: ""; position: absolute; inset: 0; z-index: -1; padding: 2px; border-radius: inherit; pointer-events: none;
  background: conic-gradient(from var(--fx-beam), transparent 0deg, transparent 270deg, var(--c-accent) 345deg, transparent 360deg);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
  opacity: 0; transition: opacity 0.3s ease;
  animation: fxBeamSpin 5s linear infinite; animation-play-state: paused;
}
.b-fx-borderBeam__box:hover::before, .b-fx-borderBeam__box:focus-within::before { opacity: 1; animation-play-state: running; }
/* на сенсорном экране наведения нет: луч делает два круга и останавливается */
@media (hover: none) { .b-fx-borderBeam__box::before { opacity: 1; animation: fxBeamSpin 5s linear 2; } }
.b-fx-borderBeam__body { display: grid; gap: 16px; justify-items: start; }
.b-fx-borderBeam__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); }
@media (prefers-reduced-motion: reduce) { .b-fx-borderBeam__box::before { animation: none; opacity: 0; } }
@media (max-width: 767px) { .b-fx-borderBeam__box { padding: 24px; } }
`,
};

// ---------- 7. Заголовок с переливом ----------
const shimmerText = {
  type: 'fx.shimmerText',
  name: 'Заголовок с переливом',
  category: 'fx',
  keywords: ['заголовок', 'перелив', 'блеск', 'текст', 'shimmer', 'эффект'],
  defaults: () => ({
    title: BRAND.slogan,
    text: 'Выездной VR на праздники и мероприятия в Москве.',
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'text', label: 'Подпись под заголовком', type: 'textarea' },
  ],
  render(p, ctx) {
    const title = p.title ? `<h2 class="b-fx-shimmerText__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>` : '';
    const text = p.text ? `<p class="t-lead b-fx-shimmerText__text"${ctx.edit('text')}>${ctx.esc(p.text)}</p>` : '';
    return `<div class="b-fx-shimmerText__box">${title}${text}</div>`;
  },
  css: `
.b-fx-shimmerText__box { display: grid; gap: 16px; }
.b-fx-shimmerText__title {
  margin: 0; font-family: var(--font-head); font-size: clamp(36px, 5.4vw, 72px); line-height: 1.08;
  color: var(--c-ink); text-wrap: balance;
}
.b-fx-shimmerText__text { margin: 0; }
@supports ((-webkit-background-clip: text) or (background-clip: text)) {
  .b-fx-shimmerText__title {
    color: transparent;
    -webkit-text-fill-color: transparent;
    /* в начале и в конце прохода в окне только цвет текста: блик проходит один раз и не висит на буквах */
    background: linear-gradient(100deg, var(--c-ink) 0%, var(--c-ink) 42%, var(--c-accent) 50%, var(--c-ink) 58%, var(--c-ink) 100%);
    background-size: 250% 100%; background-position: 0 0;
    -webkit-background-clip: text; background-clip: text;
    animation: fxShimmerRun 2.2s cubic-bezier(0.22, 1, 0.36, 1) 0.6s 1 both;
  }
  .b-fx-shimmerText__title:hover { animation-name: fxShimmerAgain; animation-delay: 0s; }
}
@keyframes fxShimmerRun { from { background-position: 100% 0; } to { background-position: 0 0; } }
@keyframes fxShimmerAgain { from { background-position: 100% 0; } to { background-position: 0 0; } }
@media (prefers-reduced-motion: reduce) { .b-fx-shimmerText__title, .b-fx-shimmerText__title:hover { animation: none; } }
`,
};

// ---------- 8. Расшифровка текста при появлении ----------
const scramble = {
  type: 'fx.scramble',
  name: 'Расшифровка текста',
  category: 'fx',
  keywords: ['текст', 'шифр', 'расшифровка', 'появление', 'scramble', 'эффект'],
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    text: 'Выездной VR в Москве',
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'text', label: 'Текст', type: 'text' },
  ],
  render(p, ctx) {
    const eyebrow = p.eyebrow ? `<p class="t-eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow)}</p>` : '';
    return `<div class="b-fx-scramble__root" data-rt="fxScramble">${eyebrow}<p class="b-fx-scramble__text"><span class="b-fx-scramble__out"${ctx.edit('text')}>${ctx.esc(p.text || '')}</span></p></div>`;
  },
  css: `
.b-fx-scramble__root { display: grid; gap: 12px; }
.b-fx-scramble__text { margin: 0; }
.b-fx-scramble__out {
  font-family: var(--font-head); font-size: clamp(32px, 4.6vw, 60px); line-height: 1.12;
  color: var(--c-ink); white-space: pre-wrap; font-variant-numeric: tabular-nums;
}
`,
};

// ---------- 9. Печатающийся текст со сменой фраз ----------
const typewriter = {
  type: 'fx.typewriter',
  name: 'Печатающийся текст',
  category: 'fx',
  keywords: ['текст', 'печать', 'печатная машинка', 'фразы', 'typewriter', 'эффект'],
  defaults: () => ({
    prefix: 'Выезд на',
    phrases: [{ text: 'праздник' }, { text: 'корпоратив' }, { text: 'мероприятие' }],
  }),
  fields: [
    { key: 'prefix', label: 'Начало фразы (не меняется)', type: 'text' },
    {
      key: 'phrases', label: 'Фразы, которые печатаются по очереди', type: 'list', itemLabel: 'Фраза', max: 8,
      item: () => ({ text: 'новая фраза' }),
      fields: [{ key: 'text', label: 'Текст', type: 'text' }],
    },
  ],
  render(p, ctx) {
    const phrases = arr(p.phrases).map((x) => String((x && x.text) || '').trim()).filter(Boolean);
    const first = phrases[0] || '';
    const pre = p.prefix ? `<span class="b-fx-typewriter__pre"${ctx.edit('prefix')}>${ctx.esc(p.prefix)}</span> ` : '';
    return `<div class="b-fx-typewriter__root" data-rt="fxTypewriter" data-phrases="${ctx.esc(JSON.stringify(phrases))}">`
      + `<p class="t-h2 b-fx-typewriter__line">${pre}<span class="b-fx-typewriter__out"${ctx.edit('phrases.0.text')}>${ctx.esc(first)}</span><span class="b-fx-typewriter__caret" aria-hidden="true"></span></p>`
      + `</div>`;
  },
  css: `
.b-fx-typewriter__root { min-height: 1.3em; }
.b-fx-typewriter__line { margin: 0; font-family: var(--font-head); color: var(--c-ink); }
.b-fx-typewriter__caret {
  display: inline-block; width: 3px; height: 0.9em; margin-left: 6px; vertical-align: -0.08em;
  background: var(--c-accent); animation: fxCaretBlink 1s steps(1) infinite;
}
@keyframes fxCaretBlink { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .b-fx-typewriter__caret { animation: none; } }
`,
};

// ---------- 10. Фон «северное сияние» ----------
const aurora = {
  type: 'fx.aurora',
  name: 'Северное сияние',
  category: 'fx',
  keywords: ['фон', 'сияние', 'градиент', 'обложка', 'aurora', 'эффект'],
  boxDefaults: { width: 'full', anim: 'fade', padTop: 0, padBottom: 0 },
  defaults: () => ({
    eyebrow: 'ASTRO VR',
    title: BRAND.slogan,
    subtitle: BRAND.about,
    ctaText: 'Позвонить',
    ctaHref: BRAND.phoneHref,
    strength: 'calm',
  }),
  fields: [
    { key: 'strength', label: 'Сила фона', type: 'select', options: STRENGTH },
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'subtitle', label: 'Подзаголовок', type: 'textarea' },
    { key: 'ctaText', label: 'Текст кнопки', type: 'text' },
    { key: 'ctaHref', label: 'Ссылка кнопки', type: 'link' },
  ],
  render(p, ctx) {
    const eyebrow = p.eyebrow ? `<p class="t-eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow)}</p>` : '';
    const title = `<h2 class="t-h1 b-fx-aurora__title"${ctx.edit('title')}>${ctx.esc(p.title || '')}</h2>`;
    const sub = p.subtitle ? `<p class="t-lead b-fx-aurora__sub"${ctx.edit('subtitle')}>${ctx.esc(p.subtitle)}</p>` : '';
    const cta = p.ctaText
      ? `<a class="btn btn--primary" ${ctx.link(p.ctaHref || '#')}><span${ctx.edit('ctaText')}>${ctx.esc(p.ctaText)}</span></a>`
      : '';
    return `<div class="b-fx-aurora__stage b-fx-aurora__stage--${strengthOf(p.strength)}">
      <div class="b-fx-aurora__bg" aria-hidden="true"><i class="b-fx-aurora__blob b-fx-aurora__blob--1"></i><i class="b-fx-aurora__blob b-fx-aurora__blob--2"></i><i class="b-fx-aurora__blob b-fx-aurora__blob--3"></i></div>
      <div class="card b-fx-aurora__panel">${eyebrow}${title}${sub}${cta ? `<div class="btn-row">${cta}</div>` : ''}</div>
    </div>`;
  },
  css: `
.b-fx-aurora__stage {
  position: relative; isolation: isolate; overflow: hidden; display: grid; place-items: center;
  min-height: 520px; padding: 96px 24px; margin: 0 calc(var(--gutter) * -1); background: var(--c-bg);
}
.b-fx-aurora__bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
.b-fx-aurora__blob {
  position: absolute; display: block; width: 58%; aspect-ratio: 1; border-radius: 50%;
  opacity: 0.6; filter: blur(72px); will-change: transform;
  animation: fxAuroraDrift 18s ease-in-out infinite alternate;
}
/* смесь в oklch с фоном: оттенок сохраняется, на тёмном фоне не уходит в бурый, как при простой прозрачности.
   «Спокойно»: один тон акцента в трёх долях, фон остаётся фоном. «Ярко»: два акцента и их смесь */
.b-fx-aurora__blob--1 { left: -12%; top: -24%; background: color-mix(in oklch, var(--c-accent) 26%, var(--c-bg)); }
.b-fx-aurora__blob--2 { right: -14%; top: 4%; background: color-mix(in oklch, var(--c-accent) 14%, var(--c-bg)); animation-duration: 22s; }
.b-fx-aurora__blob--3 { left: 22%; bottom: -34%; background: color-mix(in oklch, var(--c-ink) 8%, var(--c-bg)); animation-duration: 26s; }
.b-fx-aurora__stage--bright .b-fx-aurora__blob { opacity: 0.7; filter: blur(64px); }
.b-fx-aurora__stage--bright .b-fx-aurora__blob--1 { background: color-mix(in oklch, var(--c-accent) 55%, var(--c-bg)); }
.b-fx-aurora__stage--bright .b-fx-aurora__blob--2 { background: color-mix(in oklch, var(--c-accent-2) 50%, var(--c-bg)); }
.b-fx-aurora__stage--bright .b-fx-aurora__blob--3 { background: color-mix(in oklch, var(--c-accent) 40%, var(--c-accent-2)); opacity: 0.45; }
@keyframes fxAuroraDrift { from { transform: translate3d(0, 0, 0) scale(1); } to { transform: translate3d(8%, 6%, 0) scale(1.12); } }
.b-fx-aurora__panel {
  position: relative; display: grid; justify-items: center; gap: 16px; max-width: 820px;
  padding: 48px; text-align: center;
}
.b-fx-aurora__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-aurora__sub { margin: 0; max-width: 640px; }
@media (prefers-reduced-motion: reduce) { .b-fx-aurora__blob { animation: none; } }
@media (max-width: 767px) {
  .b-fx-aurora__stage { min-height: 420px; padding: 64px 16px; }
  .b-fx-aurora__panel { padding: 28px 20px; }
}

.b-fx-aurora__stage { grid-template-columns: minmax(0, 1fr); }
.b-fx-aurora__panel { width: 100%; max-width: 820px; box-sizing: border-box; overflow-wrap: anywhere; }
`,
};

// ---------- 11. Плавающий градиент-фон ----------
const meshGradient = {
  type: 'fx.meshGradient',
  name: 'Плавающий градиент',
  category: 'fx',
  keywords: ['фон', 'градиент', 'mesh', 'плавающий', 'эффект'],
  boxDefaults: { width: 'full', anim: 'fade', padTop: 0, padBottom: 0 },
  defaults: () => ({
    title: KANIKULY.title,
    text: KANIKULY.lead,
    strength: 'calm',
  }),
  fields: [
    { key: 'strength', label: 'Сила фона', type: 'select', options: STRENGTH },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'text', label: 'Текст', type: 'textarea' },
  ],
  render(p, ctx) {
    const title = `<h2 class="t-h2 b-fx-meshGradient__title"${ctx.edit('title')}>${ctx.esc(p.title || '')}</h2>`;
    const text = p.text ? `<p class="t-lead b-fx-meshGradient__text"${ctx.edit('text')}>${ctx.esc(p.text)}</p>` : '';
    return `<div class="b-fx-meshGradient__stage b-fx-meshGradient__stage--${strengthOf(p.strength)}">
      <div class="b-fx-meshGradient__bg" aria-hidden="true"><i class="b-fx-meshGradient__blob b-fx-meshGradient__blob--1"></i><i class="b-fx-meshGradient__blob b-fx-meshGradient__blob--2"></i><i class="b-fx-meshGradient__blob b-fx-meshGradient__blob--3"></i><i class="b-fx-meshGradient__blob b-fx-meshGradient__blob--4"></i></div>
      <div class="card b-fx-meshGradient__panel">${title}${text}</div>
    </div>`;
  },
  css: `
.b-fx-meshGradient__stage {
  position: relative; isolation: isolate; overflow: hidden; display: grid; place-items: center;
  min-height: 480px; padding: 96px 24px; margin: 0 calc(var(--gutter) * -1); background: var(--c-bg);
}
.b-fx-meshGradient__bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
.b-fx-meshGradient__blob {
  position: absolute; display: block; width: 62%; aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in oklch, var(--c-accent) 28%, var(--c-bg)), transparent);
  will-change: transform; animation: fxMeshDrift 16s ease-in-out infinite alternate;
}
/* «Спокойно»: один тон акцента в разных долях. «Ярко»: два акцента и их смесь */
.b-fx-meshGradient__blob--1 { left: -8%; top: -18%; }
.b-fx-meshGradient__blob--2 { right: -16%; top: 26%; background: radial-gradient(closest-side, color-mix(in oklch, var(--c-accent) 16%, var(--c-bg)), transparent); animation-duration: 20s; }
.b-fx-meshGradient__blob--3 { left: 30%; bottom: -30%; background: radial-gradient(closest-side, color-mix(in oklch, var(--c-ink) 8%, var(--c-bg)), transparent); animation-duration: 24s; }
.b-fx-meshGradient__blob--4 { left: -18%; bottom: 8%; width: 46%; animation-duration: 14s; background: radial-gradient(closest-side, color-mix(in oklch, var(--c-accent) 20%, var(--c-bg)), transparent); }
.b-fx-meshGradient__stage--bright .b-fx-meshGradient__blob { background: radial-gradient(closest-side, color-mix(in oklch, var(--c-accent) 70%, var(--c-bg)), transparent); }
.b-fx-meshGradient__stage--bright .b-fx-meshGradient__blob--2 { background: radial-gradient(closest-side, color-mix(in oklch, var(--c-accent-2) 62%, var(--c-bg)), transparent); }
.b-fx-meshGradient__stage--bright .b-fx-meshGradient__blob--3 { background: radial-gradient(closest-side, color-mix(in oklch, var(--c-accent-2) 50%, var(--c-accent)), transparent); }
@keyframes fxMeshDrift { from { transform: translate3d(0, 0, 0) scale(1); } to { transform: translate3d(10%, -6%, 0) scale(1.1); } }
.b-fx-meshGradient__panel { position: relative; display: grid; gap: 16px; max-width: 760px; padding: 48px; }
.b-fx-meshGradient__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-meshGradient__text { margin: 0; }
@media (prefers-reduced-motion: reduce) { .b-fx-meshGradient__blob { animation: none; } }
@media (max-width: 767px) {
  .b-fx-meshGradient__stage { min-height: 400px; padding: 64px 16px; }
  .b-fx-meshGradient__panel { padding: 28px 20px; }
}

@media (max-width: 767px) { h2.b-fx-meshGradient__title { font-size: clamp(22px, 6.4vw, 40px); overflow-wrap: anywhere; } }

.b-fx-meshGradient__stage { grid-template-columns: minmax(0, 1fr); }
.b-fx-meshGradient__panel { width: 100%; max-width: 820px; box-sizing: border-box; overflow-wrap: anywhere; }
`,
};

// ---------- 12. Звёздное небо на canvas с параллаксом ----------
const stars = {
  type: 'fx.stars',
  name: 'Звёздное небо',
  category: 'fx',
  keywords: ['фон', 'звёзды', 'космос', 'canvas', 'параллакс', 'stars', 'эффект'],
  boxDefaults: { width: 'full', anim: 'fade', padTop: 0, padBottom: 0 },
  defaults: () => ({
    eyebrow: 'ASTRO Games',
    title: ASTRO_GAMES.title,
    text: ASTRO_GAMES.lead,
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'text', label: 'Текст', type: 'textarea' },
  ],
  render(p, ctx) {
    const eyebrow = p.eyebrow ? `<p class="t-eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow)}</p>` : '';
    const title = `<h2 class="t-h2 b-fx-stars__title"${ctx.edit('title')}>${ctx.esc(p.title || '')}</h2>`;
    const text = p.text ? `<p class="t-lead b-fx-stars__text"${ctx.edit('text')}>${ctx.esc(p.text)}</p>` : '';
    return `<div class="b-fx-stars__stage" data-rt="fxStars">
      <canvas class="b-fx-stars__canvas" aria-hidden="true"></canvas>
      <div class="b-fx-stars__content">${eyebrow}${title}${text}</div>
    </div>`;
  },
  css: `
.b-fx-stars__stage {
  position: relative; isolation: isolate; overflow: hidden; display: grid; place-items: center;
  min-height: 520px; padding: 96px 24px; margin: 0 calc(var(--gutter) * -1); background: var(--c-bg); color: var(--c-ink);
}
.b-fx-stars__canvas { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; pointer-events: none; }
.b-fx-stars__content { position: relative; display: grid; justify-items: center; gap: 16px; max-width: 760px; text-align: center; }
.b-fx-stars__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-stars__text { margin: 0; }
@media (max-width: 767px) { .b-fx-stars__stage { min-height: 420px; padding: 64px 16px; } }

@media (max-width: 767px) { h2.b-fx-stars__title { font-size: clamp(22px, 6.4vw, 40px); overflow-wrap: anywhere; } }

.b-fx-stars__stage { grid-template-columns: minmax(0, 1fr); }
.b-fx-stars__content { width: 100%; max-width: 820px; box-sizing: border-box; overflow-wrap: anywhere; }
`,
};

// ---------- 13. Сетка-фон с подсветкой у курсора ----------
const gridGlow = {
  type: 'fx.gridGlow',
  name: 'Сетка с подсветкой',
  category: 'fx',
  keywords: ['фон', 'сетка', 'подсветка', 'курсор', 'grid', 'эффект'],
  boxDefaults: { width: 'full', anim: 'fade', padTop: 0, padBottom: 0 },
  defaults: () => ({
    eyebrow: 'Площадка',
    title: 'Игровая зона',
    text: 'Зона от 4 м² хватит для игры. Монтаж занимает около 15 минут.',
  }),
  fields: [
    { key: 'eyebrow', label: 'Надпись над заголовком', type: 'text' },
    { key: 'title', label: 'Заголовок', type: 'textarea' },
    { key: 'text', label: 'Текст', type: 'textarea' },
  ],
  render(p, ctx) {
    const eyebrow = p.eyebrow ? `<p class="t-eyebrow"${ctx.edit('eyebrow')}>${ctx.esc(p.eyebrow)}</p>` : '';
    const title = `<h2 class="t-h2 b-fx-gridGlow__title"${ctx.edit('title')}>${ctx.esc(p.title || '')}</h2>`;
    const text = p.text ? `<p class="t-lead b-fx-gridGlow__text"${ctx.edit('text')}>${ctx.esc(p.text)}</p>` : '';
    return `<div class="b-fx-gridGlow__stage" data-rt="fxGridGlow">
      <div class="b-fx-gridGlow__lit" aria-hidden="true"></div>
      <div class="b-fx-gridGlow__content">${eyebrow}${title}${text}</div>
    </div>`;
  },
  css: `
.b-fx-gridGlow__stage {
  --fx-x: 50%; --fx-y: 50%;
  position: relative; isolation: isolate; overflow: hidden; display: grid; place-items: center;
  min-height: 460px; padding: 96px 24px; margin: 0 calc(var(--gutter) * -1); background: var(--c-bg);
}
.b-fx-gridGlow__stage::before {
  content: ""; position: absolute; inset: 0; z-index: -2; pointer-events: none;
  background-image: linear-gradient(var(--c-line) 1px, transparent 1px), linear-gradient(90deg, var(--c-line) 1px, transparent 1px);
  background-size: 48px 48px;
}
.b-fx-gridGlow__lit {
  position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: 0; transition: opacity 0.4s ease;
  background-image: linear-gradient(color-mix(in srgb, var(--c-accent) 55%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--c-accent) 55%, transparent) 1px, transparent 1px);
  background-size: 48px 48px;
  -webkit-mask-image: radial-gradient(280px circle at var(--fx-x) var(--fx-y), #000, transparent 100%);
          mask-image: radial-gradient(280px circle at var(--fx-x) var(--fx-y), #000, transparent 100%);
}
.b-fx-gridGlow__stage.is-hot .b-fx-gridGlow__lit { opacity: 1; }
.b-fx-gridGlow__content { position: relative; display: grid; justify-items: center; gap: 16px; max-width: 720px; text-align: center; }
.b-fx-gridGlow__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-gridGlow__text { margin: 0; }
@media (max-width: 767px) { .b-fx-gridGlow__stage { min-height: 400px; padding: 64px 16px; } }

@media (max-width: 767px) { h2.b-fx-gridGlow__title { font-size: clamp(22px, 6.4vw, 40px); overflow-wrap: anywhere; } }

.b-fx-gridGlow__stage { grid-template-columns: minmax(0, 1fr); }
.b-fx-gridGlow__content { width: 100%; max-width: 820px; box-sizing: border-box; overflow-wrap: anywhere; }
`,
};

// ---------- 14. Стеклянные папки, раскрываются при наведении ----------
const folders = {
  type: 'fx.folders',
  name: 'Стеклянные папки',
  category: 'fx',
  keywords: ['папки', 'карточки', 'раскрытие', 'наведение', 'стекло', 'folders', 'эффект'],
  defaults: () => ({
    title: 'Что входит в программу',
    items: [
      { title: 'Доставка', text: 'Привозим автономные шлемы и монтируем игровую зону за 15 минут.' },
      { title: 'Игры', text: 'Игры для всех возрастов от 6 лет. Гости играют вместе в одном зале.' },
      { title: 'Оператор', text: 'Оператор ведёт игру, следит за безопасностью и помогает гостям.' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    {
      key: 'items', label: 'Папки', type: 'list', itemLabel: 'Папка', max: 6,
      item: () => ({ title: 'Название', text: 'Текст папки' }),
      fields: [
        { key: 'title', label: 'Название на вкладке', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const head = p.title ? `<h2 class="t-h2 b-fx-folders__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>` : '';
    const items = arr(p.items).map((it, i) => `
      <div class="b-fx-folders__item" tabindex="0" role="button" aria-expanded="false">
        <div class="b-fx-folders__tab"><span${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title)}</span></div>
        <div class="b-fx-folders__sheet"><p class="t-small"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p></div>
      </div>`).join('');
    return `${head}<div class="grid grid--3 b-fx-folders__grid" data-rt="fxFolders">${items}</div>`;
  },
  css: `
.b-fx-folders__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-folders__grid { gap: 24px; margin-top: 32px; }
.b-fx-folders__item {
  position: relative; height: 240px; overflow: hidden; outline-offset: 4px; cursor: pointer;
}
/* задник папки: вкладка и лист выглядят одной папкой, лист выезжает из неё */
.b-fx-folders__item::before {
  content: ""; position: absolute; left: 0; right: 0; top: 40px; bottom: 0; z-index: 0; pointer-events: none;
  border-radius: var(--radius); border: var(--border);
  background: color-mix(in srgb, var(--c-surface) 55%, var(--c-bg));
  box-shadow: inset 0 0 0 1px var(--c-line);
}
.b-fx-folders__tab {
  position: absolute; left: 16px; top: 0; z-index: 2; max-width: calc(100% - 32px);
  padding: 10px 18px; border-radius: 14px 14px 0 0;
  background: color-mix(in srgb, var(--c-surface) 55%, var(--c-bg)); color: var(--c-ink); font-weight: 600; box-shadow: inset 0 3px 0 var(--c-accent);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
}
.b-fx-folders__sheet {
  position: absolute; z-index: 1; left: 12px; right: 12px; top: 56px; bottom: 0;
  padding: 24px; border-radius: var(--radius); border: var(--border);
  background: color-mix(in srgb, var(--c-surface) 78%, transparent);
  -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px);
  box-shadow: var(--shadow); color: var(--c-ink);
  transform: translate3d(0, calc(100% - 88px), 0);
  transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.b-fx-folders__sheet p { margin: 0; }
.b-fx-folders__item:hover .b-fx-folders__sheet,
.b-fx-folders__item:focus-visible .b-fx-folders__sheet,
.b-fx-folders__item.is-open .b-fx-folders__sheet { transform: translate3d(0, 0, 0); }
@media (prefers-reduced-motion: reduce) { .b-fx-folders__sheet { transition: none; } }
/* телефон: наведения нет, папка сразу открыта целиком — высота по тексту, ничего не обрезано */
@media (max-width: 767px) {
  .b-fx-folders__item { height: auto; overflow: visible; padding: 56px 12px 12px; }
  .b-fx-folders__sheet { position: relative; left: auto; right: auto; top: auto; bottom: auto; transform: none; transition: none; }
}

@media (max-width: 767px) { h2.b-fx-folders__title { font-size: clamp(22px, 6.4vw, 40px); overflow-wrap: anywhere; } }
`,
};

// ---------- 15. Список строк: картинка у курсора ----------
const hoverReveal = {
  type: 'fx.hoverReveal',
  name: 'Список с картинкой у курсора',
  category: 'fx',
  keywords: ['список', 'картинка', 'наведение', 'всплывающая картинка', 'hover', 'эффект'],
  defaults: () => ({
    title: 'Герои «Галактических каникул»',
    items: [
      { title: 'Кошка', text: 'Герой «Галактических каникул»', image: '../shared/img/hero-cat.webp' },
      { title: 'Инопланетянин', text: 'Герой «Галактических каникул»', image: '../shared/img/hero-alien.webp' },
      { title: 'Осьминог', text: 'Герой «Галактических каникул»', image: '../shared/img/hero-octopus.webp' },
      { title: 'Зайка', text: 'Герой «Галактических каникул»', image: '../shared/img/hero-bunny.webp' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    {
      key: 'items', label: 'Строки', type: 'list', itemLabel: 'Строка', max: 8,
      item: () => ({ title: 'Название', text: 'Подпись', image: '' }),
      fields: [
        { key: 'title', label: 'Название', type: 'text' },
        { key: 'text', label: 'Подпись', type: 'text' },
        { key: 'image', label: 'Картинка при наведении', type: 'image' },
      ],
    },
  ],
  render(p, ctx) {
    const head = p.title ? `<h2 class="t-h2 b-fx-hoverReveal__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>` : '';
    const rows = arr(p.items).map((it, i) => {
      const src = ctx.url(it.image);
      return `<li class="b-fx-hoverReveal__row"${src ? ` data-src="${ctx.esc(src)}"` : ''}>
        <h3 class="t-h4 b-fx-hoverReveal__name"${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title)}</h3>
        <p class="t-small b-fx-hoverReveal__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>
      </li>`;
    }).join('');
    return `${head}<div class="b-fx-hoverReveal__root" data-rt="fxHoverReveal">
      <ul class="b-fx-hoverReveal__list">${rows}</ul>
      <img class="b-fx-hoverReveal__preview" alt="" aria-hidden="true" src="" decoding="async">
    </div>`;
  },
  css: `
.b-fx-hoverReveal__title { margin: 0 0 24px; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-hoverReveal__root { position: relative; }
.b-fx-hoverReveal__list { list-style: none; margin: 0; padding: 0; }
.b-fx-hoverReveal__row {
  display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 8px 24px;
  padding: 20px 0; border-bottom: 1px solid var(--c-line);
}
.b-fx-hoverReveal__row:first-child { border-top: 1px solid var(--c-line); }
.b-fx-hoverReveal__name { margin: 0; color: var(--c-ink); }
.b-fx-hoverReveal__text { margin: 0; }
.b-fx-hoverReveal__preview {
  position: absolute; left: 0; top: 0; z-index: 3; width: 220px; height: 220px; object-fit: cover;
  border-radius: var(--radius); box-shadow: var(--shadow); pointer-events: none;
  opacity: 0; transition: opacity 0.25s ease;
}
.b-fx-hoverReveal__preview.is-on { opacity: 1; }
@media (hover: none), (max-width: 767px) { .b-fx-hoverReveal__preview { display: none; } }

@media (max-width: 767px) { h2.b-fx-hoverReveal__title { font-size: clamp(22px, 6.4vw, 40px); overflow-wrap: anywhere; } }
`,
};

// ---------- 16. Карточки-перевёртыши ----------
const flipCards = {
  type: 'fx.flipCards',
  name: 'Карточки-перевёртыши',
  category: 'fx',
  keywords: ['карточки', 'переворот', 'флип', 'наведение', 'касание', 'flip', 'эффект'],
  defaults: () => ({
    title: 'Что входит в выезд',
    items: [
      { title: 'Доставка и монтаж', text: 'Что привозим', back: 'Привозим автономные шлемы и за 15 минут собираем игровую зону.' },
      { title: 'Оператор', text: 'Кто ведёт игру', back: 'Оператор следит за безопасностью и помогает гостям.' },
      { title: 'Фото и видео', text: 'Что остаётся на память', back: 'Фото каждого гостя в шлеме и видеомонтаж лучших моментов на следующий день.' },
    ],
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 6,
      item: () => ({ title: 'Лицевая сторона', text: 'Подпись', back: 'Текст на обороте' }),
      fields: [
        { key: 'title', label: 'Лицевая сторона: заголовок', type: 'text' },
        { key: 'text', label: 'Лицевая сторона: подпись', type: 'text' },
        { key: 'back', label: 'Оборот: текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const head = p.title ? `<h2 class="t-h2 b-fx-flipCards__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>` : '';
    const items = arr(p.items).map((it, i) => `
      <li class="b-fx-flipCards__item" tabindex="0" role="button">
        <div class="b-fx-flipCards__inner">
          <div class="card b-fx-flipCards__face b-fx-flipCards__front">
            <h3 class="t-h4 b-fx-flipCards__name"${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title)}</h3>
            <p class="t-small"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>
          </div>
          <div class="card b-fx-flipCards__face b-fx-flipCards__back">
            <p class="t-small"${ctx.edit(`items.${i}.back`)}>${ctx.esc(it.back)}</p>
          </div>
        </div>
      </li>`).join('');
    return `${head}<ul class="grid grid--3 b-fx-flipCards__list" data-rt="fxFlipCards">${items}</ul>`;
  },
  css: `
.b-fx-flipCards__title { margin: 0; font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fx-flipCards__list { list-style: none; padding: 0; margin: 32px 0 0; gap: 24px; }
.b-fx-flipCards__item { position: relative; min-height: 240px; perspective: 1000px; outline-offset: 4px; border-radius: var(--radius); }
/* обе стороны лежат в одной клетке сетки: высота карточки — по более длинной стороне */
.b-fx-flipCards__inner {
  position: relative; display: grid; height: 100%; min-height: 240px;
  transform-style: preserve-3d; transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.b-fx-flipCards__item.is-flipped .b-fx-flipCards__inner { transform: rotateY(180deg); }
@media (hover: hover) and (pointer: fine) {
  .b-fx-flipCards__item:hover .b-fx-flipCards__inner { transform: rotateY(180deg); }
}
.b-fx-flipCards__face {
  position: relative; grid-area: 1 / 1; display: grid; align-content: start; gap: 12px; min-width: 0;
  -webkit-backface-visibility: hidden; backface-visibility: hidden; overflow: hidden;
}
.b-fx-flipCards__front { align-content: space-between; }
.b-fx-flipCards__back { transform: rotateY(180deg); }
@media (max-width: 767px) {
  .b-fx-flipCards__item, .b-fx-flipCards__inner { min-height: 0; }
  .b-fx-flipCards__face { min-height: 120px; }
}
.b-fx-flipCards__name { margin: 0; color: var(--c-ink); }
.b-fx-flipCards__face p { margin: 0; }
@media (prefers-reduced-motion: reduce) { .b-fx-flipCards__inner { transition: none; } }

@media (max-width: 767px) { h2.b-fx-flipCards__title { font-size: clamp(22px, 6.4vw, 40px); overflow-wrap: anywhere; } }
`,
};

// ---------- 17. Бегущая строка, ускоряется от прокрутки ----------
const velocityMarquee = {
  type: 'fx.velocityMarquee',
  name: 'Бегущая строка от прокрутки',
  category: 'fx',
  keywords: ['бегущая строка', 'лента', 'скорость', 'прокрутка', 'marquee', 'эффект'],
  boxDefaults: { width: 'full', anim: 'none' },
  defaults: () => ({
    speed: 60,
    items: [
      { text: 'Выездной VR' },
      { text: 'Автономные шлемы' },
      { text: 'Игры с оператором' },
      { text: 'Монтаж за 15 минут' },
      { text: 'Зона от 4 м²' },
    ],
  }),
  fields: [
    { key: 'speed', label: 'Базовая скорость', type: 'range', min: 10, max: 300, step: 5 },
    {
      key: 'items', label: 'Слова в ленте', type: 'list', itemLabel: 'Слово', max: 10,
      item: () => ({ text: 'Слово' }),
      fields: [{ key: 'text', label: 'Текст', type: 'text' }],
    },
  ],
  render(p, ctx) {
    const texts = arr(p.items).map((it, i) => ({ text: String((it && it.text) || ''), i })).filter((x) => x.text);
    const speed = Math.max(10, Math.min(300, Number(p.speed) || 60));
    const group = (hidden) => texts.map((x) =>
      `<span class="b-fx-velocityMarquee__item"${hidden ? '' : ctx.edit(`items.${x.i}.text`)}>${ctx.esc(x.text)}</span>`).join('');
    const body = texts.length
      ? `<div class="b-fx-velocityMarquee__track"><div class="b-fx-velocityMarquee__group">${group(false)}</div><div class="b-fx-velocityMarquee__group" aria-hidden="true">${group(true)}</div></div>`
      : '';
    return `<div class="b-fx-velocityMarquee__root" data-rt="fxVelocityMarquee" data-speed="${speed}">${body}</div>`;
  },
  css: `
.b-fx-velocityMarquee__root { overflow: hidden; padding: 24px 0; }
.b-fx-velocityMarquee__track { display: flex; width: max-content; will-change: transform; }
.b-fx-velocityMarquee__group { display: flex; flex: none; align-items: center; }
.b-fx-velocityMarquee__item {
  display: inline-flex; align-items: center; flex: none; white-space: nowrap;
  font-family: var(--font-head); font-size: clamp(40px, 7vw, 96px); line-height: 1.1; color: var(--c-ink);
  padding-right: 48px;
}
.b-fx-velocityMarquee__item::after {
  content: ""; display: inline-block; width: 0.2em; height: 0.2em; margin-left: 48px; border-radius: 50%;
  background: var(--c-accent);
}
@media (prefers-reduced-motion: reduce), (hover: none), (pointer: coarse) {
  .b-fx-velocityMarquee__track { width: auto; flex-wrap: wrap; justify-content: center; }
  .b-fx-velocityMarquee__group[aria-hidden="true"] { display: none; }
  .b-fx-velocityMarquee__group { flex: 1 1 100%; min-width: 0; flex-wrap: wrap; justify-content: center; }
  .b-fx-velocityMarquee__item { flex: 0 1 auto; max-width: 100%; padding-right: 24px; font-size: clamp(32px, 6vw, 64px); white-space: normal; overflow-wrap: anywhere; text-align: center; }
}
`,
};

// ---------- Поведения (самодостаточные функции) ----------
export const behaviors = {
  fxSpotlightCards(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    if (api.mode === 'edit' || matchMedia('(hover: none)').matches) return;
    var raf = 0, card = null, ev = null;
    function frame() {
      raf = 0;
      if (!card || !ev) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--fx-x', (ev.clientX - r.left).toFixed(1) + 'px');
      card.style.setProperty('--fx-y', (ev.clientY - r.top).toFixed(1) + 'px');
    }
    root.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var c = e.target.closest ? e.target.closest('.b-fx-spotlightCards__card') : null;
      if (!c) return;
      card = c; ev = e;
      if (!raf) raf = requestAnimationFrame(frame);
    });
  },

  fxTiltCards(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    if (api.mode === 'edit' || api.reduced || matchMedia('(hover: none)').matches) return;
    var raf = 0, card = null, ev = null;
    function frame() {
      raf = 0;
      if (!card || !ev) return;
      var r = card.getBoundingClientRect();
      var px = (ev.clientX - r.left) / r.width - 0.5;
      var py = (ev.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--fx-ry', (px * 12).toFixed(2) + 'deg');
      card.style.setProperty('--fx-rx', (-py * 10).toFixed(2) + 'deg');
    }
    root.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var c = e.target.closest ? e.target.closest('.b-fx-tiltCards__card') : null;
      if (!c) return;
      if (c !== card) {
        if (card) card.classList.remove('is-live');
        card = c;
        card.classList.add('is-live');
      }
      ev = e;
      if (!raf) raf = requestAnimationFrame(frame);
    });
    root.addEventListener('pointerout', function (e) {
      var c = e.target.closest ? e.target.closest('.b-fx-tiltCards__card') : null;
      if (!c) return;
      if (e.relatedTarget && c.contains(e.relatedTarget)) return;
      c.classList.remove('is-live');
      c.style.setProperty('--fx-rx', '0deg');
      c.style.setProperty('--fx-ry', '0deg');
      if (c === card) card = null;
    });
  },

  fxGlassButtons(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    if (api.mode === 'edit' || matchMedia('(hover: none)').matches) return;
    var raf = 0, btn = null, ev = null;
    function frame() {
      raf = 0;
      if (!btn || !ev) return;
      var r = btn.getBoundingClientRect();
      btn.style.setProperty('--fx-x', (ev.clientX - r.left).toFixed(1) + 'px');
      btn.style.setProperty('--fx-y', (ev.clientY - r.top).toFixed(1) + 'px');
    }
    root.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = e.target.closest ? e.target.closest('.b-fx-glassButtons__btn') : null;
      if (!b) return;
      btn = b; ev = e;
      if (!raf) raf = requestAnimationFrame(frame);
    });
  },

  fxGlassTabs(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    var bar = root.querySelector('.b-fx-glassTabs__bar');
    var ind = root.querySelector('.b-fx-glassTabs__ind');
    var tabs = [].slice.call(root.querySelectorAll('.b-fx-glassTabs__tab'));
    var panels = [].slice.call(root.querySelectorAll('.b-fx-glassTabs__panel'));
    if (!bar || !tabs.length) return;
    var cur = 0;
    function place(i) {
      var t = tabs[i];
      if (!ind || !t) return;
      ind.style.width = t.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + t.offsetLeft + 'px)';
    }
    function select(i, focus) {
      if (i < 0 || i >= tabs.length) return;
      cur = i;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
      place(i);
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i, false); });
      t.addEventListener('keydown', function (e) {
        var n = -1;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n < 0) return;
        e.preventDefault();
        select(n, true);
      });
    });
    if (window.ResizeObserver) new ResizeObserver(function () { place(cur); }).observe(bar);
    select(0, false);
  },

  fxMagnetic(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    if (api.mode === 'edit' || api.reduced || matchMedia('(hover: none)').matches) return;
    var raf = 0, area = null, ev = null;
    function frame() {
      raf = 0;
      if (!area || !ev) return;
      var btn = area.querySelector('.b-fx-magnetic__btn');
      if (!btn) return;
      var r = area.getBoundingClientRect();
      var dx = (ev.clientX - (r.left + r.width / 2)) * 0.3;
      var dy = (ev.clientY - (r.top + r.height / 2)) * 0.35;
      dx = Math.max(-14, Math.min(14, dx));
      dy = Math.max(-12, Math.min(12, dy));
      btn.style.setProperty('--fx-mx', dx.toFixed(1) + 'px');
      btn.style.setProperty('--fx-my', dy.toFixed(1) + 'px');
    }
    root.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var a = e.target.closest ? e.target.closest('.b-fx-magnetic__area') : null;
      if (!a) return;
      var btn = a.querySelector('.b-fx-magnetic__btn');
      if (btn) btn.classList.add('is-live');
      area = a; ev = e;
      if (!raf) raf = requestAnimationFrame(frame);
    });
    root.addEventListener('pointerout', function (e) {
      var a = e.target.closest ? e.target.closest('.b-fx-magnetic__area') : null;
      if (!a) return;
      if (e.relatedTarget && a.contains(e.relatedTarget)) return;
      var btn = a.querySelector('.b-fx-magnetic__btn');
      if (btn) {
        btn.classList.remove('is-live');
        btn.style.setProperty('--fx-mx', '0px');
        btn.style.setProperty('--fx-my', '0px');
      }
      if (a === area) area = null;
    });
  },

  fxScramble(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    var el = root.querySelector('.b-fx-scramble__out');
    if (!el || api.mode === 'edit' || api.reduced) return;
    var finalText = el.textContent;
    var pool = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ#%&*+/=<>0123456789';
    var running = false;
    function run() {
      if (running) return;
      running = true;
      var frames = 0, total = 30, n = finalText.length;
      function step() {
        frames++;
        var fixed = Math.floor((frames / total) * n);
        var out = '';
        for (var i = 0; i < n; i++) {
          var ch = finalText.charAt(i);
          if (i < fixed || ch === ' ' || ch === '\n') out += ch;
          else out += pool.charAt(Math.floor(Math.random() * pool.length));
        }
        if (frames < total) {
          el.textContent = out;
          requestAnimationFrame(step);
        } else {
          el.textContent = finalText;
          running = false;
        }
      }
      el.textContent = finalText.replace(/[^\s]/g, function () { return pool.charAt(Math.floor(Math.random() * pool.length)); });
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) {
      run();
    } else {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) {
          io.disconnect();
          run();
        }
      }, { threshold: 0.5 });
      io.observe(root);
    }
    if (!matchMedia('(hover: none)').matches) {
      root.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse') run();
      });
    }
  },

  fxTypewriter(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    var out = root.querySelector('.b-fx-typewriter__out');
    if (!out) return;
    var list;
    try { list = JSON.parse(root.getAttribute('data-phrases') || '[]'); } catch (err) { list = []; }
    if (!Array.isArray(list) || list.length < 2 || api.mode === 'edit' || api.reduced) return;
    var idx = 0, pos = 0, deleting = false, timer = 0, on = false;
    function tick() {
      timer = 0;
      if (!on) return;
      var word = String(list[idx] || '');
      var wait = 60;
      if (!deleting) {
        pos++;
        out.textContent = word.slice(0, pos);
        if (pos >= word.length) { deleting = true; wait = 1800; }
        else wait = 70 + Math.random() * 60;
      } else {
        pos--;
        out.textContent = word.slice(0, pos);
        if (pos <= 0) { deleting = false; idx = (idx + 1) % list.length; wait = 400; }
        else wait = 35;
      }
      timer = setTimeout(tick, wait);
    }
    function start() {
      if (on) return;
      on = true;
      timer = setTimeout(tick, 600);
    }
    function stop() {
      on = false;
      if (timer) clearTimeout(timer);
      timer = 0;
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
      });
      io.observe(root);
    } else {
      start();
    }
  },

  fxStars(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    var canvas = root.querySelector('canvas');
    if (!canvas || !canvas.getContext) return;
    var c2 = canvas.getContext('2d');
    if (!c2) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cs = getComputedStyle(root);
    var w = 1, h = 1, stars = [], ink = cs.color || '#ffffff';
    // на светлом фоне звёзды цвета текста теряются: берём акцент и рисуем их крупнее и плотнее
    var light = false, boost = 1;
    var m = /rgba?\(([^)]+)\)/.exec(cs.backgroundColor || '');
    if (m) {
      var ch = m[1].split(/[\s,\/]+/).map(Number);
      light = (0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]) / 255 > 0.6;
    }
    if (light) {
      ink = (cs.getPropertyValue('--c-accent') || '').trim() || ink;
      boost = 1.6;
    }
    var mx = 0, my = 0, tx = 0, ty = 0, visible = true, raf = 0;
    var still = api.reduced || api.mode === 'edit';
    var calm = matchMedia('(hover: none)').matches;
    function size() {
      var r = root.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(40, Math.min(220, Math.round((w * h) / 5000)));
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({ x: Math.random() * w, y: Math.random() * h, z: 0.25 + Math.random() * 0.75, s: 0.4 + Math.random() * 1.2, ph: Math.random() * 6.28 });
      }
    }
    function draw(t) {
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      c2.clearRect(0, 0, w, h);
      c2.fillStyle = ink;
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var x = (st.x + mx * st.z * 40) % w;
        var y = (st.y + my * st.z * 40) % h;
        if (x < 0) x += w;
        if (y < 0) y += h;
        c2.globalAlpha = Math.min(1, (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t / 900 + st.ph))) * (0.4 + 0.6 * st.z) * (light ? 1.3 : 1));
        c2.beginPath();
        c2.arc(x, y, st.s * st.z * boost, 0, 6.2832);
        c2.fill();
      }
      c2.globalAlpha = 1;
    }
    function loop(t) {
      raf = 0;
      if (!visible || still) return;
      draw(t);
      raf = requestAnimationFrame(loop);
    }
    size();
    draw(0);
    if (still || calm) {
      // статичное небо: одна отрисовка, параллакса и мерцания нет
    } else {
      root.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = root.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          visible = entries.some(function (e) { return e.isIntersecting; });
          if (visible && !raf) raf = requestAnimationFrame(loop);
        }).observe(root);
      } else {
        raf = requestAnimationFrame(loop);
      }
    }
    // смена размера очищает canvas: в статичном режиме цикла нет, поэтому перерисовываем сразу
    if (window.ResizeObserver) new ResizeObserver(function () { size(); draw(performance.now()); }).observe(root);
  },

  fxGridGlow(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    if (api.mode === 'edit' || matchMedia('(hover: none)').matches) return;
    var raf = 0, ev = null;
    function frame() {
      raf = 0;
      if (!ev) return;
      var r = root.getBoundingClientRect();
      root.style.setProperty('--fx-x', (ev.clientX - r.left).toFixed(1) + 'px');
      root.style.setProperty('--fx-y', (ev.clientY - r.top).toFixed(1) + 'px');
    }
    root.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      root.classList.add('is-hot');
      ev = e;
      if (!raf) raf = requestAnimationFrame(frame);
    });
    root.addEventListener('pointerleave', function () {
      root.classList.remove('is-hot');
    });
  },

  fxFolders(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    function toggle(item) {
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      item.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    root.addEventListener('click', function (e) {
      var item = e.target.closest ? e.target.closest('.b-fx-folders__item') : null;
      if (item) toggle(item);
    });
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var item = e.target.closest ? e.target.closest('.b-fx-folders__item') : null;
      if (!item) return;
      e.preventDefault();
      toggle(item);
    });
  },

  fxHoverReveal(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    var pic = root.querySelector('.b-fx-hoverReveal__preview');
    if (!pic || matchMedia('(hover: none)').matches) return;
    var raf = 0, on = false, x = 0, y = 0, tx = 0, ty = 0;
    function frame() {
      raf = 0;
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      pic.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) raf = requestAnimationFrame(frame);
    }
    function hide() {
      on = false;
      pic.classList.remove('is-on');
    }
    root.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = root.getBoundingClientRect();
      tx = e.clientX - r.left + 28;
      ty = e.clientY - r.top - 60;
      var row = e.target.closest ? e.target.closest('.b-fx-hoverReveal__row') : null;
      if (!row || !row.getAttribute('data-src')) { hide(); return; }
      var src = row.getAttribute('data-src');
      if (pic.getAttribute('src') !== src) pic.setAttribute('src', src);
      if (!on) {
        on = true;
        x = tx; y = ty;
        pic.classList.add('is-on');
      }
      if (!raf) raf = requestAnimationFrame(frame);
    });
    root.addEventListener('pointerleave', hide);
  },

  fxFlipCards(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    var touch = matchMedia('(hover: none)').matches;
    root.addEventListener('click', function (e) {
      if (!touch) return;
      var item = e.target.closest ? e.target.closest('.b-fx-flipCards__item') : null;
      if (item) item.classList.toggle('is-flipped');
    });
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var item = e.target.closest ? e.target.closest('.b-fx-flipCards__item') : null;
      if (!item) return;
      e.preventDefault();
      item.classList.toggle('is-flipped');
    });
  },

  fxVelocityMarquee(root, api) {
    if (root.dataset.fxBound) return;
    root.dataset.fxBound = '1';
    var track = root.querySelector('.b-fx-velocityMarquee__track');
    var group = root.querySelector('.b-fx-velocityMarquee__group');
    if (!track || !group) return;
    if (api.mode === 'edit' || api.reduced || matchMedia('(hover: none), (pointer: coarse)').matches) return;
    // на длинной строке группа клонируется, чтобы лента заполняла экран без пустот
    var need = root.clientWidth * 2;
    var guard = 0;
    while (track.scrollWidth < need + group.getBoundingClientRect().width && guard < 12) {
      var clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
      guard++;
    }
    var base = Math.max(10, Number(root.getAttribute('data-speed')) || 60);
    var pos = 0, speed = base, lastY = window.scrollY, lastT = 0, w = 0, visible = true, raf = 0;
    function frame(t) {
      raf = 0;
      if (!visible) return;
      if (!w) w = group.getBoundingClientRect().width || 1;
      var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
      lastT = t;
      var y = window.scrollY;
      var dy = y - lastY;
      lastY = y;
      var vel = dt > 0 ? Math.abs(dy) / dt : 0;
      var target = base + Math.min(vel, 5000) * 0.35;
      speed += (target - speed) * 0.08;
      var dir = dy < 0 ? -1 : 1;
      pos = (pos + dir * speed * dt) % w;
      if (pos < 0) pos += w;
      track.style.transform = 'translate3d(' + (-pos).toFixed(2) + 'px,0,0)';
      raf = requestAnimationFrame(frame);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries.some(function (e) { return e.isIntersecting; });
        if (visible && !raf) { lastT = 0; raf = requestAnimationFrame(frame); }
      }).observe(root);
    } else {
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener('resize', function () { w = 0; });
  },
};

export default [
  spotlightCards,
  tiltCards,
  glassButtons,
  glassTabs,
  magnetic,
  borderBeam,
  shimmerText,
  scramble,
  typewriter,
  aurora,
  meshGradient,
  stars,
  gridGlow,
  folders,
  hoverReveal,
  flipCards,
  velocityMarquee,
];
