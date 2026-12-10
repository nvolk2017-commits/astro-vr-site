// Пак «ui»: элементы интерфейса в спокойном стиле — плашки, метки, аватары, прогресс, шаги, таблица,
// показатели, оценка, карточка человека, копируемая строка, хлебные крошки, страницы,
// переключатель содержимого, картинка с бейджами и список с пояснениями.
// Договор блока — dev/BLOCKS_GUIDE.md. Цвета и размеры только через переменные темы.
// Поведения написаны самодостаточными функциями (без импортов и замыканий на модуль).

import { BRAND, FAQ, FACTS, HEROES, KANIKULY, TARIFFS, ARTICLES } from '../../shared/data.js';

const CAT = 'ui';
const money = (n) => new Intl.NumberFormat('ru-RU').format(n);
const B = TARIFFS.birthday;   // тарифы дней рождения (ASTRO Старт, ASTRO Плюс)
const C = TARIFFS.corporate;  // тарифы корпоративов (ASTRO Start, ASTRO Max, ASTRO Grand)

// ---------- общие помощники для render (в поведения не переносятся) ----------
const pairs = (v) => (Array.isArray(v) ? v : []).map((it, i) => ({ it, i })).filter((x) => x.it);
const emptyNote = (ctx, text) => (ctx.mode === 'edit' ? `<p class="t-small b-ui-empty">${ctx.esc(text)}</p>` : '');
const pct = (v) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
};
const pick = (v, list, fallback) => (list.includes(v) ? v : fallback);
const STAR = 'M12 2.8l2.86 5.8 6.4.93-4.63 4.51 1.09 6.37L12 17.3l-5.72 3.01 1.09-6.37-4.63-4.51 6.4-.93z';

// Номера страниц: все, если их мало, иначе первая, последняя, текущая и соседние; разрывы — 'gap'.
function pageList(cur, total) {
  if (total <= 7) return Array.from({ length: total }, (_, k) => k + 1);
  const nums = [...new Set([1, total, cur - 1, cur, cur + 1].filter((n) => n >= 1 && n <= total))].sort((a, b) => a - b);
  const out = [];
  nums.forEach((n, k) => {
    if (k && n - nums[k - 1] > 1) out.push('gap');
    out.push(n);
  });
  return out;
}

// ---------- 1. Плашка-сообщение ----------
const alert = {
  type: 'ui.alert',
  name: 'Плашка-сообщение',
  category: CAT,
  keywords: ['плашка', 'сообщение', 'уведомление', 'предупреждение', 'ошибка', 'alert'],
  defaults: () => ({
    kind: 'info',
    title: FAQ[2][0],
    text: FAQ[2][1],
    closable: true,
  }),
  boxDefaults: { padTop: 32, padBottom: 32 },
  fields: [
    {
      key: 'kind', label: 'Вид', type: 'select', hint: 'Вид задаёт значок и цвет полосы слева.',
      options: [['info', 'Сведения'], ['success', 'Успех'], ['warning', 'Внимание'], ['error', 'Ошибка']],
    },
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    { key: 'closable', label: 'Кнопка «Закрыть»', type: 'toggle' },
  ],
  render(p, ctx) {
    const kind = pick(p.kind, ['info', 'success', 'warning', 'error'], 'info');
    const icon = { info: 'info', success: 'circle-check', warning: 'zap', error: 'x' }[kind];
    const title = p.title ? `<p class="b-ui-alert__title"${ctx.edit('title')}>${ctx.esc(p.title)}</p>` : '';
    const text = p.text ? `<p class="b-ui-alert__text t-small"${ctx.edit('text')}>${ctx.esc(p.text)}</p>` : '';
    if (!title && !text && ctx.mode !== 'edit') return '';
    const role = kind === 'error' || kind === 'warning' ? 'alert' : 'status';
    const close = p.closable !== false
      ? `<button class="b-ui-alert__close" type="button" aria-label="Закрыть сообщение">${ctx.icon('x', '')}</button>`
      : '';
    return `<div class="b-ui-alert__box b-ui-alert__box--${kind}" role="${role}" data-rt="uiAlert">`
      + `${ctx.icon(icon, 'b-ui-alert__ico')}<div class="b-ui-alert__body">${title}${text}</div>${close}</div>`;
  },
  css: `
.b-ui-alert__box {
  position: relative; display: flex; gap: 12px; align-items: flex-start;
  padding: 16px 48px 16px 16px; min-width: 0;
  background: var(--card-bg, var(--c-surface)); color: var(--c-ink);
  border: var(--border); border-left: 4px solid var(--tone, var(--c-accent)); border-radius: var(--radius);
  box-shadow: var(--shadow);
}
.b-ui-alert__box--info { --tone: var(--c-accent); }
.b-ui-alert__box--success { --tone: var(--c-accent-2); }
.b-ui-alert__box--warning, .b-ui-alert__box--error { --tone: var(--c-ink); }
.b-ui-alert__ico { flex: none; margin-top: 2px; font-size: 20px; color: var(--tone, var(--c-accent)); }
.b-ui-alert__body { display: grid; gap: 4px; min-width: 0; }
.b-ui-alert__title { font-family: var(--font-head); font-size: 18px; line-height: 1.3; color: var(--c-ink); overflow-wrap: anywhere; }
.b-ui-alert__text { overflow-wrap: anywhere; }
.b-ui-alert__close {
  position: absolute; top: 8px; right: 8px; width: 40px; height: 40px;
  display: grid; place-items: center; padding: 0; border: 0; border-radius: var(--radius-btn);
  background: transparent; color: var(--c-soft); cursor: pointer;
}
.b-ui-alert__close:hover { color: var(--c-ink); background: color-mix(in srgb, var(--c-ink) 8%, transparent); }
.b-ui-alert__box[hidden] { display: none; }
`,
};

// ---------- 2. Метки ----------
const chips = {
  type: 'ui.chips',
  name: 'Метки',
  category: CAT,
  keywords: ['метки', 'чипы', 'теги', 'фильтр', 'chips', 'выбор'],
  defaults: () => ({
    groupLabel: 'Тип мероприятия',
    selectable: true,
    items: [
      { text: 'Дни рождения', active: true },
      { text: 'Корпоративы', active: false },
      { text: 'Мероприятия', active: false },
    ],
  }),
  boxDefaults: { padTop: 32, padBottom: 32 },
  fields: [
    { key: 'groupLabel', label: 'Название группы для читателей с экраном', type: 'text', hint: 'Не выводится на экран.' },
    { key: 'selectable', label: 'Метки можно выбирать', type: 'toggle' },
    {
      key: 'items', label: 'Метки', type: 'list', itemLabel: 'Метка', max: 12,
      item: () => ({ text: 'Метка', active: false }),
      fields: [
        { key: 'text', label: 'Текст', type: 'text' },
        { key: 'active', label: 'Выбрана по умолчанию', type: 'toggle' },
      ],
    },
  ],
  render(p, ctx) {
    const list = pairs(p.items);
    if (!list.length) return emptyNote(ctx, 'Добавьте метки в список');
    const sel = p.selectable === true;
    const label = p.groupLabel ? ` aria-label="${ctx.esc(p.groupLabel)}"` : '';
    const cells = list.map(({ it, i }) => {
      const text = `<span${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text || '')}</span>`;
      return sel
        ? `<li class="b-ui-chips__item"><button class="b-ui-chips__chip" type="button" aria-pressed="${it.active ? 'true' : 'false'}">${text}</button></li>`
        : `<li class="b-ui-chips__item"><span class="b-ui-chips__chip b-ui-chips__chip--static">${text}</span></li>`;
    }).join('');
    return `<ul class="b-ui-chips__list" role="group"${label}${sel ? ' data-rt="uiChips"' : ''}>${cells}</ul>`;
  },
  css: `
.b-ui-chips__list { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.blk--a-center .b-ui-chips__list { justify-content: center; }
.b-ui-chips__chip {
  display: inline-flex; align-items: center; min-height: 40px; max-width: 100%;
  padding: 8px 16px; margin: 0; border: 1px solid var(--c-line); border-radius: var(--radius-btn);
  background: var(--c-surface); color: var(--c-ink); font: inherit; font-size: 15px; font-weight: 500; line-height: 1.2;
  overflow-wrap: anywhere;
}
button.b-ui-chips__chip { cursor: pointer; transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease; }
button.b-ui-chips__chip:hover { border-color: var(--c-ink); }
button.b-ui-chips__chip[aria-pressed="true"] { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-on-accent); }
.b-ui-chips__chip--static { color: var(--c-soft); }
@media (prefers-reduced-motion: reduce) { button.b-ui-chips__chip { transition: none; } }
`,
};

// ---------- 3. Группа аватаров ----------
const avatars = {
  type: 'ui.avatars',
  name: 'Группа аватаров',
  category: CAT,
  keywords: ['аватары', 'фото', 'люди', 'герои', 'группа', 'avatars'],
  defaults: () => ({
    caption: `Герои игры «${KANIKULY.title}»`,
    size: 'm',
    items: HEROES.map((h) => ({ src: `../shared/img/${h.card}`, alt: h.name })),
  }),
  boxDefaults: { padTop: 32, padBottom: 32 },
  fields: [
    { key: 'caption', label: 'Подпись', type: 'text', hint: 'Выводится под группой.' },
    {
      key: 'size', label: 'Размер', type: 'select',
      options: [['s', 'Небольшой'], ['m', 'Средний'], ['l', 'Крупный']],
    },
    {
      key: 'items', label: 'Аватары', type: 'list', itemLabel: 'Аватар', max: 8,
      item: () => ({ src: '', alt: '' }),
      fields: [
        { key: 'src', label: 'Фото', type: 'image' },
        { key: 'alt', label: 'Подпись для читателей с экраном', type: 'text' },
      ],
    },
  ],
  render(p, ctx) {
    const list = pairs(p.items);
    if (!list.length) return emptyNote(ctx, 'Добавьте аватары в список');
    const px = { s: 40, m: 56, l: 72 }[p.size] || 56;
    const cells = list.map(({ it }) => {
      const src = ctx.url(it.src);
      const pic = src
        ? `<img src="${ctx.esc(src)}" alt="${ctx.esc(it.alt || '')}" loading="lazy">`
        : `<span class="b-ui-avatars__empty" aria-hidden="true">${ctx.icon('user', '')}</span>`;
      return `<li class="b-ui-avatars__item"><span class="b-ui-avatars__pic">${pic}</span></li>`;
    }).join('');
    const cap = p.caption ? `<p class="b-ui-avatars__cap t-small"${ctx.edit('caption')}>${ctx.esc(p.caption)}</p>` : '';
    return `<div class="b-ui-avatars__box"><ul class="b-ui-avatars__list" style="--av:${px}px">${cells}</ul>${cap}</div>`;
  },
  css: `
.b-ui-avatars__box { display: grid; gap: 12px; justify-items: start; min-width: 0; }
.blk--a-center .b-ui-avatars__box { justify-items: center; }
.b-ui-avatars__list { display: flex; flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.b-ui-avatars__item { margin-left: -12px; }
.b-ui-avatars__item:first-child { margin-left: 0; }
.b-ui-avatars__pic {
  display: grid; place-items: center; width: var(--av, 56px); height: var(--av, 56px);
  overflow: hidden; border-radius: 50%; border: 3px solid var(--c-bg); background: var(--c-surface); color: var(--c-soft);
}
.b-ui-avatars__pic img { width: 100%; height: 100%; object-fit: cover; }
.b-ui-avatars__empty { font-size: 22px; }
.b-ui-avatars__cap { color: var(--c-soft); }
@media (max-width: 767px) { .b-ui-avatars__list { padding-right: 12px; } }
`,
};

// ---------- 4. Прогресс: полосы и кольца ----------
const progress = {
  type: 'ui.progress',
  name: 'Прогресс: полосы и кольца',
  category: CAT,
  keywords: ['прогресс', 'полоса', 'кольцо', 'шкала', 'проценты', 'progress'],
  defaults: () => ({
    variant: 'bar',
    items: [
      { label: 'Пример: шлемы на зарядке', value: 60 },
      { label: 'Пример: игры загружены', value: 100 },
      { label: 'Пример: игровая зона собрана', value: 40 },
    ],
  }),
  boxDefaults: { padTop: 32, padBottom: 32 },
  fields: [
    {
      key: 'variant', label: 'Вид', type: 'select',
      options: [['bar', 'Полосы'], ['ring', 'Кольца']],
    },
    {
      key: 'items', label: 'Шкалы', type: 'list', itemLabel: 'Шкала', max: 6,
      item: () => ({ label: 'Подпись', value: 50 }),
      fields: [
        { key: 'label', label: 'Подпись', type: 'text' },
        { key: 'value', label: 'Заполнено, %', type: 'range', min: 0, max: 100, step: 1 },
      ],
    },
  ],
  render(p, ctx) {
    const list = pairs(p.items);
    if (!list.length) return emptyNote(ctx, 'Добавьте шкалы в список');
    const ring = p.variant === 'ring';
    const cells = list.map(({ it, i }) => {
      const v = pct(it.value);
      const label = `<span class="b-ui-progress__label"${ctx.edit(`items.${i}.label`)}>${ctx.esc(it.label || '')}</span>`;
      if (ring) {
        return `<li class="b-ui-progress__item b-ui-progress__item--ring">`
          + `<div class="b-ui-progress__ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" aria-label="${ctx.esc(it.label || '')}">`
          + `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">`
          + `<circle class="b-ui-progress__rail" cx="50" cy="50" r="42" pathLength="100"></circle>`
          + `<circle class="b-ui-progress__arc" cx="50" cy="50" r="42" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:${100 - v}"></circle>`
          + `</svg><span class="b-ui-progress__num">${v}%</span></div>${label}</li>`;
      }
      return `<li class="b-ui-progress__item">`
        + `<div class="b-ui-progress__head">${label}<span class="b-ui-progress__num">${v}%</span></div>`
        + `<div class="b-ui-progress__track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" aria-label="${ctx.esc(it.label || '')}">`
        + `<span class="b-ui-progress__fill" style="width:${v}%"></span></div></li>`;
    }).join('');
    return `<ul class="b-ui-progress__list b-ui-progress__list--${ring ? 'ring' : 'bar'}">${cells}</ul>`;
  },
  css: `
.b-ui-progress__list { display: grid; gap: 20px; margin: 0; padding: 0; list-style: none; min-width: 0; }
.b-ui-progress__list--ring { grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); gap: 24px; }
.b-ui-progress__item { display: grid; gap: 8px; min-width: 0; }
.b-ui-progress__item--ring { justify-items: center; text-align: center; }
.b-ui-progress__head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.b-ui-progress__label { font-size: 15px; font-weight: 500; color: var(--c-ink); overflow-wrap: anywhere; min-width: 0; }
.b-ui-progress__num { font-family: var(--font-head); font-size: 15px; color: var(--c-ink); white-space: nowrap; }
.b-ui-progress__track {
  height: 12px; overflow: hidden; border-radius: 999px;
  background: color-mix(in srgb, var(--c-ink) 12%, transparent);
}
.b-ui-progress__fill { display: block; height: 100%; border-radius: inherit; background: var(--c-accent); transition: width 0.6s ease; }
.b-ui-progress__ring { position: relative; width: 112px; height: 112px; }
.b-ui-progress__ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.b-ui-progress__rail, .b-ui-progress__arc { fill: none; stroke-width: 10; }
.b-ui-progress__rail { stroke: color-mix(in srgb, var(--c-ink) 12%, transparent); }
.b-ui-progress__arc { stroke: var(--c-accent); stroke-linecap: round; transition: stroke-dashoffset 0.6s ease; }
.b-ui-progress__ring .b-ui-progress__num {
  position: absolute; inset: 0; display: grid; place-items: center; font-size: 20px;
}
@media (prefers-reduced-motion: reduce) { .b-ui-progress__fill, .b-ui-progress__arc { transition: none; } }
`,
};

// ---------- 5. Шаги ----------
const stepper = {
  type: 'ui.stepper',
  name: 'Шаги с отметкой текущего',
  category: CAT,
  keywords: ['шаги', 'этапы', 'степпер', 'процесс', 'stepper'],
  defaults: () => ({
    current: 2,
    items: [
      { title: 'Заявка', text: 'Расскажите о дате, числе гостей и формате' },
      { title: 'Расчёт', text: 'Подбираем состав и тариф в калькуляторе' },
      { title: 'Монтаж', text: 'Привозим шлемы и собираем зону за 15 минут' },
      { title: 'Игры', text: 'Оператор ведёт игры и помогает гостям' },
    ],
  }),
  boxDefaults: { padTop: 48, padBottom: 48 },
  fields: [
    { key: 'current', label: 'Текущий шаг (номер)', type: 'number', min: 1, max: 12, step: 1, hint: 'Шаги до него отмечены галочкой.' },
    {
      key: 'items', label: 'Шаги', type: 'list', itemLabel: 'Шаг', max: 6,
      item: () => ({ title: 'Шаг', text: '' }),
      fields: [
        { key: 'title', label: 'Название', type: 'text' },
        { key: 'text', label: 'Пояснение', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const list = pairs(p.items);
    if (!list.length) return emptyNote(ctx, 'Добавьте шаги в список');
    const total = list.length;
    const cur = Math.min(total, Math.max(1, Math.round(Number(p.current)) || 1));
    const steps = list.map(({ it, i }, k) => {
      const n = k + 1;
      const state = n < cur ? 'done' : n === cur ? 'current' : 'next';
      const stateText = { done: 'пройден', current: 'текущий', next: 'впереди' }[state];
      const mark = state === 'done' ? ctx.icon('check', '') : String(n);
      const text = it.text ? `<span class="b-ui-stepper__text t-small"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</span>` : '';
      return `<li class="b-ui-stepper__step is-${state}"${state === 'current' ? ' aria-current="step"' : ''}>`
        + `<span class="b-ui-stepper__sr">Шаг ${n} из ${total}, ${stateText}</span>`
        + `<span class="b-ui-stepper__mark" aria-hidden="true">${mark}</span>`
        + `<span class="b-ui-stepper__body"><span class="b-ui-stepper__title"${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title || '')}</span>${text}</span>`
        + `</li>`;
    }).join('');
    return `<ol class="b-ui-stepper__list" style="--n:${total}">${steps}</ol>`;
  },
  css: `
.b-ui-stepper__list {
  display: grid; grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr));
  margin: 0; padding: 0; list-style: none;
}
.b-ui-stepper__step { position: relative; display: grid; gap: 12px; align-content: start; justify-items: start; min-width: 0; padding-right: 16px; }
.b-ui-stepper__step:not(:last-child)::after {
  content: ''; position: absolute; top: 19px; left: 48px; right: 8px; height: 2px;
  background: var(--c-line);
}
.b-ui-stepper__step.is-done:not(:last-child)::after { background: var(--c-accent); }
.b-ui-stepper__mark {
  position: relative; z-index: 1; display: grid; place-items: center; width: 40px; height: 40px;
  border: 2px solid var(--c-line); border-radius: 50%; background: var(--c-surface); color: var(--c-ink);
  font-family: var(--font-head); font-size: 15px; line-height: 1;
}
.b-ui-stepper__step.is-done .b-ui-stepper__mark { border-color: var(--c-accent); color: var(--c-accent); }
.b-ui-stepper__step.is-current .b-ui-stepper__mark { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-on-accent); }
.b-ui-stepper__body { display: grid; gap: 4px; min-width: 0; }
.b-ui-stepper__title { font-family: var(--font-head); font-size: 18px; line-height: 1.25; color: var(--c-ink); overflow-wrap: anywhere; }
.b-ui-stepper__step.is-next .b-ui-stepper__title { color: var(--c-soft); }
.b-ui-stepper__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (max-width: 767px) {
  .b-ui-stepper__list { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .b-ui-stepper__step { grid-template-columns: 40px minmax(0, 1fr); column-gap: 16px; justify-items: stretch; padding-right: 0; }
  .b-ui-stepper__step:not(:last-child)::after { display: none; }
  .b-ui-stepper__mark { grid-column: 1; grid-row: 1; }
  .b-ui-stepper__body { grid-column: 2; grid-row: 1; padding-top: 2px; }
}
`,
};

// ---------- 6. Таблица с сортировкой ----------
const table = {
  type: 'ui.table',
  name: 'Таблица с сортировкой',
  category: CAT,
  keywords: ['таблица', 'сортировка', 'строки', 'цены', 'тарифы', 'table'],
  defaults: () => ({
    caption: 'Тарифы для корпоративов',
    h1: 'Тариф',
    h2: 'Зон',
    h3: 'Гостей до',
    h4: 'Цена от, ₽',
    rows: C.map((t) => ({
      c1: t.name,
      c2: String(t.zones),
      c3: t.guestsMax ? String(t.guestsMax) : '',
      c4: t.from ? money(t.from) : 'По запросу',
    })),
  }),
  boxDefaults: { padTop: 48, padBottom: 48 },
  fields: [
    { key: 'caption', label: 'Подпись таблицы', type: 'text' },
    {
      type: 'group', label: 'Заголовки столбцов (до четырёх)',
      fields: [
        { key: 'h1', label: 'Столбец 1', type: 'text' },
        { key: 'h2', label: 'Столбец 2', type: 'text' },
        { key: 'h3', label: 'Столбец 3', type: 'text' },
        { key: 'h4', label: 'Столбец 4', type: 'text' },
      ],
    },
    {
      key: 'rows', label: 'Строки', type: 'list', itemLabel: 'Строка', max: 12,
      item: () => ({ c1: '', c2: '', c3: '', c4: '' }),
      fields: [
        { key: 'c1', label: 'Столбец 1', type: 'text' },
        { key: 'c2', label: 'Столбец 2', type: 'text' },
        { key: 'c3', label: 'Столбец 3', type: 'text' },
        { key: 'c4', label: 'Столбец 4', type: 'text' },
      ],
    },
  ],
  render(p, ctx) {
    const heads = [p.h1, p.h2, p.h3, p.h4].map((h) => h || '');
    let cols = 0;
    heads.forEach((h, k) => { if (h) cols = k + 1; });
    if (!cols) {
      return emptyNote(ctx, 'Добавьте заголовки столбцов');
    }
    const rows = pairs(p.rows);
    const ths = Array.from({ length: cols }, (_, k) => `<th scope="col" aria-sort="none">`
      + `<button class="b-ui-table__sort" type="button" data-col="${k}">`
      + `<span${ctx.edit(`h${k + 1}`)}>${ctx.esc(heads[k])}</span><span class="b-ui-table__arrow" aria-hidden="true"></span>`
      + `</button></th>`).join('');
    const trs = rows.map(({ it, i }) => `<tr>${Array.from({ length: cols }, (_, k) => {
      const v = it[`c${k + 1}`] || '';
      return `<td data-label="${ctx.esc(heads[k])}"${ctx.edit(`rows.${i}.c${k + 1}`)}>${ctx.esc(v)}</td>`;
    }).join('')}</tr>`).join('');
    const cap = p.caption ? `<caption class="b-ui-table__caption"${ctx.edit('caption')}>${ctx.esc(p.caption)}</caption>` : '';
    return `<div class="b-ui-table__wrap" data-rt="uiTable">`
      + `<table class="b-ui-table__table">${cap}<thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
  },
  css: `
.b-ui-table__wrap {
  min-width: 0; overflow-x: auto; border: var(--border); border-radius: var(--radius);
  background: var(--card-bg, var(--c-surface)); box-shadow: var(--shadow);
}
.b-ui-table__table { width: 100%; border-collapse: collapse; font-size: 15px; color: var(--c-ink); }
.b-ui-table__caption { caption-side: top; padding: 16px 20px 8px; text-align: left; font-size: 14px; color: var(--c-soft); }
.b-ui-table__table th, .b-ui-table__table td { padding: 12px 16px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--c-line); overflow-wrap: anywhere; }
.b-ui-table__table th { padding: 0; font-size: 14px; font-weight: 500; color: var(--c-soft); }
.b-ui-table__table tbody tr:nth-child(even) { background: color-mix(in srgb, var(--c-ink) 4%, transparent); }
.b-ui-table__table tbody tr:last-child td { border-bottom: 0; }
.b-ui-table__sort {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 44px;
  padding: 10px 16px; border: 0; background: transparent; color: inherit; font: inherit; font-weight: 600; text-align: left; cursor: pointer;
}
.b-ui-table__sort:hover { color: var(--c-ink); }
.b-ui-table__arrow::after { content: '\\2195'; opacity: 0.5; }
th[aria-sort="ascending"] .b-ui-table__arrow::after { content: '\\2191'; opacity: 1; }
th[aria-sort="descending"] .b-ui-table__arrow::after { content: '\\2193'; opacity: 1; }
@media (max-width: 767px) {
  .b-ui-table__wrap { overflow: visible; background: transparent; border: 0; box-shadow: none; }
  .b-ui-table__table, .b-ui-table__table thead, .b-ui-table__table tbody { display: block; }
  .b-ui-table__table thead tr { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 0 12px; }
  .b-ui-table__table th { flex: 1 1 auto; border: 0; }
  .b-ui-table__sort { min-height: 40px; padding: 8px 12px; border: var(--border); border-radius: var(--radius-btn); }
  .b-ui-table__table tbody { display: grid; gap: 12px; }
  .b-ui-table__table tbody tr {
    display: grid; gap: 4px; padding: 12px 16px; border: var(--border); border-radius: var(--radius);
    background: var(--card-bg, var(--c-surface)); box-shadow: var(--shadow);
  }
  .b-ui-table__table tbody tr:nth-child(even) { background: var(--card-bg, var(--c-surface)); }
  .b-ui-table__table td { display: flex; justify-content: space-between; gap: 12px; padding: 4px 0; border: 0; }
  .b-ui-table__table td::before { content: attr(data-label); flex: none; max-width: 50%; font-size: 14px; color: var(--c-soft); }
}
`,
};

// ---------- 7. Карточки показателей ----------
const stats = {
  type: 'ui.stats',
  name: 'Карточки показателей',
  category: CAT,
  keywords: ['показатели', 'цифры', 'факты', 'статистика', 'карточки', 'stats'],
  defaults: () => ({
    items: FACTS.map(([value, label]) => ({ value, label, note: '' })),
  }),
  boxDefaults: { padTop: 48, padBottom: 48, anim: 'up' },
  fields: [
    {
      key: 'items', label: 'Показатели', type: 'list', itemLabel: 'Показатель', max: 12,
      item: () => ({ value: '0', label: 'Подпись', note: '' }),
      fields: [
        { key: 'value', label: 'Число или короткое значение', type: 'text' },
        { key: 'label', label: 'Подпись', type: 'text' },
        { key: 'note', label: 'Пояснение', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const list = pairs(p.items);
    if (!list.length) return emptyNote(ctx, 'Добавьте показатели в список');
    const cards = list.map(({ it, i }) => `<li class="b-ui-stats__item">`
      + `<div class="card b-ui-stats__card">`
      + `<p class="b-ui-stats__value"${ctx.edit(`items.${i}.value`)}>${ctx.esc(it.value || '')}</p>`
      + `<p class="b-ui-stats__label"${ctx.edit(`items.${i}.label`)}>${ctx.esc(it.label || '')}</p>`
      + (it.note ? `<p class="b-ui-stats__note"${ctx.edit(`items.${i}.note`)}>${ctx.esc(it.note)}</p>` : '')
      + `</div></li>`).join('');
    return `<ul class="b-ui-stats__grid">${cards}</ul>`;
  },
  css: `
.b-ui-stats__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 0; padding: 0; list-style: none; }
.b-ui-stats__item { min-width: 0; }
.b-ui-stats__card { display: grid; align-content: start; gap: 8px; height: 100%; min-width: 0; }
.b-ui-stats__value {
  font-family: var(--font-head); font-size: clamp(28px, 3.2vw, 44px); line-height: 1.1; color: var(--c-ink);
  overflow-wrap: anywhere;
}
.b-ui-stats__label { font-size: 16px; font-weight: 600; color: var(--c-ink); overflow-wrap: anywhere; }
.b-ui-stats__note { font-size: 14px; line-height: 1.5; color: var(--c-soft); overflow-wrap: anywhere; }
@media (max-width: 767px) {
  .b-ui-stats__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .b-ui-stats__card { padding: 16px; }
}
`,
};

// ---------- 8. Оценка звёздами ----------
const rating = {
  type: 'ui.rating',
  name: 'Оценка звёздами',
  category: CAT,
  keywords: ['оценка', 'звёзды', 'рейтинг', 'отзывы', 'rating'],
  defaults: () => ({
    label: 'Оценка гостей',
    value: null,
    note: '',
  }),
  boxDefaults: { padTop: 32, padBottom: 32 },
  fields: [
    { key: 'label', label: 'Подпись', type: 'text' },
    {
      key: 'value', label: 'Оценка (звёзды от 0 до 5)', type: 'number', min: 0, max: 5, step: 1,
      hint: 'Пока поле пустое, блок виден только в редакторе и на сайт не попадает. Число берите только из своих данных.',
    },
    { key: 'note', label: 'Пояснение под оценкой', type: 'text', hint: 'Например, число отзывов, если оно у вас есть.' },
  ],
  render(p, ctx) {
    const hasValue = p.value !== null && p.value !== undefined && p.value !== '';
    const v = hasValue ? Math.min(5, Math.max(0, Math.round(Number(p.value)) || 0)) : null;
    // пустые звёзды видны только в редакторе: на сайте оценка без числа читается как выдуманная
    if (v === null && ctx.mode !== 'edit') return '';
    const on = v || 0;
    const label = p.label ? `<p class="b-ui-rating__label"${ctx.edit('label')}>${ctx.esc(p.label)}</p>` : '';
    const stars = [1, 2, 3, 4, 5].map((n) => `<svg class="b-ui-rating__star${n <= on ? ' b-ui-rating__star--on' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${STAR}"></path></svg>`).join('');
    const aria = v === null ? 'Оценка пока не указана' : `Оценка ${v} из 5`;
    const score = v === null ? '' : `<p class="b-ui-rating__score">${v} из 5</p>`;
    const note = p.note ? `<p class="b-ui-rating__note"${ctx.edit('note')}>${ctx.esc(p.note)}</p>` : '';
    return `<div class="b-ui-rating__box">${label}<div class="b-ui-rating__stars" role="img" aria-label="${ctx.esc(aria)}">${stars}</div>${score}${note}</div>`;
  },
  css: `
.b-ui-rating__box { display: grid; gap: 8px; justify-items: start; min-width: 0; }
.blk--a-center .b-ui-rating__box { justify-items: center; }
.b-ui-rating__label { font-family: var(--font-head); font-size: 20px; line-height: 1.25; color: var(--c-ink); overflow-wrap: anywhere; }
.b-ui-rating__stars { display: inline-flex; gap: 4px; }
.b-ui-rating__star { width: 28px; height: 28px; fill: none; stroke: var(--c-soft); stroke-width: 1.5; stroke-linejoin: round; }
.b-ui-rating__star--on { fill: var(--c-accent); stroke: var(--c-accent); }
.b-ui-rating__score { font-size: 14px; color: var(--c-soft); }
.b-ui-rating__note { font-size: 14px; color: var(--c-soft); overflow-wrap: anywhere; }
`,
};

// ---------- 9. Карточка человека ----------
const userCard = {
  type: 'ui.userCard',
  name: 'Карточка человека',
  category: CAT,
  keywords: ['карточка', 'человек', 'сотрудник', 'ведущий', 'контакт', 'userCard'],
  defaults: () => ({
    image: '',
    name: 'Имя и фамилия',
    role: 'Должность',
    bio: '',
    button: { text: 'Написать в Telegram', href: BRAND.telegram, kind: 'outline', target: '_blank' },
  }),
  boxDefaults: { padTop: 32, padBottom: 32 },
  fields: [
    { key: 'image', label: 'Фото', type: 'image', hint: 'Пусто — значок вместо фото.' },
    { key: 'name', label: 'Имя', type: 'text' },
    { key: 'role', label: 'Роль', type: 'text' },
    { key: 'bio', label: 'Пара строк о человеке', type: 'textarea' },
    { key: 'button.text', label: 'Кнопка: текст', type: 'text' },
    { key: 'button.href', label: 'Кнопка: ссылка', type: 'link' },
    {
      key: 'button.kind', label: 'Кнопка: вид', type: 'select',
      options: [['primary', 'Основная'], ['outline', 'Контурная'], ['ghost', 'Текстовая']],
    },
    { key: 'button.target', label: 'Кнопка: открывать', type: 'select', options: [['', 'В этом окне'], ['_blank', 'В новом окне']] },
  ],
  render(p, ctx) {
    const src = ctx.url(p.image);
    const photo = src
      ? `<img src="${ctx.esc(src)}" alt="${ctx.esc(p.name || '')}" loading="lazy">`
      : `<span class="b-ui-userCard__empty" aria-hidden="true">${ctx.icon('user', '')}</span>`;
    const name = p.name || ctx.mode === 'edit' ? `<p class="b-ui-userCard__name"${ctx.edit('name')}>${ctx.esc(p.name || '')}</p>` : '';
    const role = p.role || ctx.mode === 'edit' ? `<p class="b-ui-userCard__role t-small"${ctx.edit('role')}>${ctx.esc(p.role || '')}</p>` : '';
    const bio = p.bio ? `<p class="b-ui-userCard__bio"${ctx.edit('bio')}>${ctx.esc(p.bio)}</p>` : '';
    const btn = p.button && (p.button.text || ctx.mode === 'edit') ? ctx.button(p.button, 'button') : '';
    return `<article class="card b-ui-userCard__card"><div class="b-ui-userCard__photo">${photo}</div>`
      + `<div class="b-ui-userCard__body">${name}${role}${bio}${btn}</div></article>`;
  },
  css: `
.b-ui-userCard__card { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 20px; align-items: center; max-width: 560px; min-width: 0; }
.blk--a-center .b-ui-userCard__card { margin: 0 auto; }
.b-ui-userCard__photo {
  display: grid; place-items: center; width: 120px; height: 120px; overflow: hidden;
  border-radius: var(--radius); border: var(--border); background: var(--c-bg); color: var(--c-soft);
}
.b-ui-userCard__photo img { width: 100%; height: 100%; object-fit: cover; }
.b-ui-userCard__empty { font-size: 40px; }
.b-ui-userCard__body { display: grid; gap: 4px; justify-items: start; min-width: 0; }
.b-ui-userCard__name { font-family: var(--font-head); font-size: 22px; line-height: 1.2; color: var(--c-ink); overflow-wrap: anywhere; }
.b-ui-userCard__role { color: var(--c-soft); }
.b-ui-userCard__bio { margin-top: 8px; font-size: 15px; line-height: 1.5; color: var(--c-ink); overflow-wrap: anywhere; }
.b-ui-userCard__body .btn { margin-top: 12px; }
@media (max-width: 767px) {
  .b-ui-userCard__card { grid-template-columns: minmax(0, 1fr); justify-items: start; gap: 16px; }
  .b-ui-userCard__photo { width: 96px; height: 96px; }
}
`,
};

// ---------- 10. Копируемая строка ----------
const snippet = {
  type: 'ui.snippet',
  name: 'Копируемая строка',
  category: CAT,
  keywords: ['копировать', 'промокод', 'адрес', 'телефон', 'строка', 'snippet'],
  defaults: () => ({
    label: 'Телефон для заявок',
    value: BRAND.phone,
    buttonText: 'Скопировать',
    doneText: 'Скопировано',
  }),
  boxDefaults: { padTop: 32, padBottom: 32 },
  fields: [
    { key: 'label', label: 'Подпись', type: 'text' },
    { key: 'value', label: 'Что копируется', type: 'text' },
    { key: 'buttonText', label: 'Кнопка', type: 'text' },
    { key: 'doneText', label: 'Сообщение после копирования', type: 'text' },
  ],
  render(p, ctx) {
    const value = String(p.value || '');
    const label = p.label ? `<p class="b-ui-snippet__label"${ctx.edit('label')}>${ctx.esc(p.label)}</p>` : '';
    return `<div class="card b-ui-snippet__box" data-rt="uiSnippet" data-value="${ctx.esc(value)}" data-done="${ctx.esc(p.doneText || 'Скопировано')}">`
      + `${label}<div class="b-ui-snippet__row">`
      + `<span class="b-ui-snippet__value"${ctx.edit('value')}>${ctx.esc(value)}</span>`
      + `<button class="b-ui-snippet__btn" type="button" data-copy><span${ctx.edit('buttonText')}>${ctx.esc(p.buttonText || 'Скопировать')}</span></button>`
      + `</div><p class="b-ui-snippet__status" data-status role="status" aria-live="polite"></p></div>`;
  },
  css: `
.b-ui-snippet__box { display: grid; gap: 12px; max-width: 560px; min-width: 0; }
.b-ui-snippet__label { font-size: 14px; color: var(--c-soft); }
.b-ui-snippet__row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.b-ui-snippet__value {
  flex: 1 1 200px; min-width: 0; font-family: var(--font-head); font-size: clamp(18px, 2.2vw, 24px);
  line-height: 1.3; color: var(--c-ink); overflow-wrap: anywhere;
}
.b-ui-snippet__btn {
  min-height: 44px; padding: 8px 16px; border: 1px solid var(--c-line); border-radius: var(--radius-btn);
  background: var(--c-surface); color: var(--c-ink); font: inherit; font-weight: 600; cursor: pointer;
}
.b-ui-snippet__btn:hover { border-color: var(--c-ink); }
.b-ui-snippet__status { min-height: 20px; font-size: 14px; color: var(--c-soft); }
`,
};

// ---------- 11. Хлебные крошки ----------
const breadcrumbs = {
  type: 'ui.breadcrumbs',
  name: 'Хлебные крошки',
  category: CAT,
  keywords: ['крошки', 'путь', 'навигация', 'breadcrumbs'],
  defaults: () => ({
    items: [
      { text: 'Главная', href: 'index.html' },
      { text: 'Статьи', href: '' },
      { text: ARTICLES[3].title, href: '' },
    ],
  }),
  boxDefaults: { padTop: 24, padBottom: 24 },
  fields: [
    {
      key: 'items', label: 'Пункты пути', type: 'list', itemLabel: 'Пункт', max: 6,
      item: () => ({ text: 'Раздел', href: '' }),
      fields: [
        { key: 'text', label: 'Текст', type: 'text' },
        { key: 'href', label: 'Ссылка (у последнего пункта не нужна)', type: 'link' },
      ],
    },
  ],
  render(p, ctx) {
    const list = pairs(p.items);
    if (!list.length) return emptyNote(ctx, 'Добавьте пункты пути');
    const last = list.length - 1;
    const cells = list.map(({ it, i }, k) => {
      const sep = k ? `<span class="b-ui-breadcrumbs__sep" aria-hidden="true">${ctx.icon('chevron-right', '')}</span>` : '';
      const text = `<span${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text || '')}</span>`;
      const inner = it.href && k !== last
        ? `<a class="b-ui-breadcrumbs__link"${ctx.link(it.href)}>${text}</a>`
        : `<span class="b-ui-breadcrumbs__current"${k === last ? ' aria-current="page"' : ''}>${text}</span>`;
      return `<li class="b-ui-breadcrumbs__item">${sep}${inner}</li>`;
    }).join('');
    return `<nav class="b-ui-breadcrumbs__nav" aria-label="Хлебные крошки"><ol class="b-ui-breadcrumbs__list">${cells}</ol></nav>`;
  },
  css: `
.b-ui-breadcrumbs__list { display: flex; flex-wrap: wrap; align-items: center; gap: 0; margin: 0; padding: 0; list-style: none; font-size: 14px; color: var(--c-soft); }
.b-ui-breadcrumbs__item { display: inline-flex; align-items: center; min-width: 0; max-width: 100%; }
.b-ui-breadcrumbs__sep { display: inline-flex; margin: 0 4px; opacity: 0.6; }
.b-ui-breadcrumbs__sep .ico { width: 14px; height: 14px; }
.b-ui-breadcrumbs__link {
  display: inline-flex; align-items: center; min-height: 40px; padding: 0 4px; border-radius: 4px;
  color: var(--c-soft); text-underline-offset: 4px;
}
.b-ui-breadcrumbs__link:hover { color: var(--c-ink); text-decoration: underline; }
.b-ui-breadcrumbs__current { overflow-wrap: anywhere; font-weight: 600; color: var(--c-ink); }
`,
};

// ---------- 12. Страницы ----------
const pagination = {
  type: 'ui.pagination',
  name: 'Страницы (пагинация)',
  category: CAT,
  keywords: ['пагинация', 'страницы', 'номера', 'листать', 'pagination'],
  defaults: () => ({
    current: 2,
    total: 5,
    baseHref: '',
  }),
  boxDefaults: { padTop: 32, padBottom: 32 },
  fields: [
    { key: 'current', label: 'Текущая страница', type: 'number', min: 1, max: 99, step: 1 },
    { key: 'total', label: 'Всего страниц', type: 'number', min: 1, max: 99, step: 1 },
    {
      key: 'baseHref', label: 'Адрес страниц', type: 'link',
      hint: 'К нему добавляется номер, например articles.html?page= . Пусто — номера без ссылок.',
    },
  ],
  render(p, ctx) {
    const total = Math.min(99, Math.max(1, Math.round(Number(p.total)) || 1));
    const cur = Math.min(total, Math.max(1, Math.round(Number(p.current)) || 1));
    const base = String(p.baseHref || '');
    const item = (n, cls, extra = '') => (base
      ? `<a class="b-ui-pagination__link${cls}"${ctx.link(base + n)}${extra}>${n}</a>`
      : `<span class="b-ui-pagination__link${cls}"${extra}>${n}</span>`);
    const navItem = (n, dir, label) => {
      const icon = ctx.icon(dir === 'prev' ? 'chevron-left' : 'chevron-right', '');
      if (n < 1 || n > total) {
        return `<span class="b-ui-pagination__nav is-off" aria-disabled="true" aria-label="${label}">${icon}</span>`;
      }
      return base
        ? `<a class="b-ui-pagination__nav"${ctx.link(base + n)} aria-label="${label}">${icon}</a>`
        : `<span class="b-ui-pagination__nav" aria-label="${label}">${icon}</span>`;
    };
    const nums = pageList(cur, total).map((x) => {
      if (x === 'gap') return '<li><span class="b-ui-pagination__gap" aria-hidden="true">…</span></li>';
      if (x === cur) return `<li><span class="b-ui-pagination__link is-current" aria-current="page">${x}</span></li>`;
      return `<li>${item(x, '')}</li>`;
    }).join('');
    return `<nav class="b-ui-pagination__wrap" aria-label="Страницы"><ul class="b-ui-pagination__list">`
      + `<li>${navItem(cur - 1, 'prev', 'Предыдущая страница')}</li>${nums}`
      + `<li>${navItem(cur + 1, 'next', 'Следующая страница')}</li></ul></nav>`;
  },
  css: `
.b-ui-pagination__list { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0; padding: 0; list-style: none; }
.b-ui-pagination__link, .b-ui-pagination__nav, .b-ui-pagination__gap {
  display: inline-grid; place-items: center; box-sizing: border-box; min-width: 40px; height: 40px; padding: 0 10px;
  border: 1px solid var(--c-line); border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink);
  font: inherit; font-size: 15px; text-decoration: none;
}
a.b-ui-pagination__link:hover, a.b-ui-pagination__nav:hover { border-color: var(--c-ink); }
.b-ui-pagination__link.is-current { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-on-accent); font-weight: 600; }
.b-ui-pagination__gap { border-color: transparent; background: transparent; color: var(--c-soft); }
.b-ui-pagination__nav .ico { width: 16px; height: 16px; }
.b-ui-pagination__nav.is-off { opacity: 0.4; }
`,
};

// ---------- 13. Переключатель содержимого ----------
const switchContent = {
  type: 'ui.switchContent',
  name: 'Переключатель содержимого',
  category: CAT,
  keywords: ['переключатель', 'вкладки', 'табы', 'варианты', 'switch', 'tabs'],
  defaults: () => ({
    groupLabel: 'Формат',
    items: [
      {
        label: 'Дни рождения',
        text: `${B[0].name}: до ${B[0].guestsMax} детей, ${B[0].headsets} шлема и одна игровая зона. ${B[1].name}: до ${B[1].guestsMax} детей, ${B[1].headsets} шлемов и две игровые зоны. Минимум ${TARIFFS.minHours} часа.`,
      },
      {
        label: 'Корпоративы',
        text: `${C[0].name}: до ${C[0].guestsMax} гостей и одна игровая зона, до ${C[0].perHour} участников в час. ${C[1].name}: до ${C[1].guestsMax} гостей, две зоны и до ${C[1].perHour} участников в час.`,
      },
      {
        label: 'Мероприятия',
        text: `${C[2].name}: три игровые зоны и индивидуальная конфигурация площадки. ${C[2].tagline}.`,
      },
    ],
  }),
  boxDefaults: { padTop: 48, padBottom: 48 },
  fields: [
    { key: 'groupLabel', label: 'Название переключателя для читателей с экраном', type: 'text' },
    {
      key: 'items', label: 'Варианты (от двух до трёх)', type: 'list', itemLabel: 'Вариант', max: 3,
      item: () => ({ label: 'Вариант', text: 'Текст варианта' }),
      fields: [
        { key: 'label', label: 'Название на переключателе', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const list = pairs(p.items);
    if (!list.length) return emptyNote(ctx, 'Добавьте варианты в список');
    const id = ctx.id;
    const tabs = list.map(({ it, i }, k) => `<button class="b-ui-switchContent__tab" type="button" role="tab"`
      + ` id="${id}-tab${k}" aria-controls="${id}-panel${k}" aria-selected="${k === 0 ? 'true' : 'false'}" tabindex="${k === 0 ? 0 : -1}">`
      + `<span${ctx.edit(`items.${i}.label`)}>${ctx.esc(it.label || '')}</span></button>`).join('');
    const panels = list.map(({ it, i }, k) => `<div class="card b-ui-switchContent__panel" role="tabpanel"`
      + ` id="${id}-panel${k}" aria-labelledby="${id}-tab${k}"${k === 0 ? '' : ' hidden'}>`
      + `<p${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text || '')}</p></div>`).join('');
    return `<div class="b-ui-switchContent__box" data-rt="uiSwitch">`
      + `<div class="b-ui-switchContent__tabs" role="tablist" aria-label="${ctx.esc(p.groupLabel || 'Переключатель')}">${tabs}</div>${panels}</div>`;
  },
  css: `
.b-ui-switchContent__box { display: grid; gap: 20px; min-width: 0; }
.b-ui-switchContent__tabs {
  display: flex; flex-wrap: wrap; gap: 4px; width: max-content; max-width: 100%; padding: 4px;
  border: 1px solid var(--c-line); border-radius: var(--radius-btn); background: var(--c-surface);
}
.blk--a-center .b-ui-switchContent__tabs { margin: 0 auto; }
.b-ui-switchContent__tab {
  min-height: 40px; padding: 8px 16px; border: 0; border-radius: var(--radius-btn);
  background: transparent; color: var(--c-soft); font: inherit; font-weight: 600; cursor: pointer;
}
.b-ui-switchContent__tab:hover { color: var(--c-ink); }
.b-ui-switchContent__tab[aria-selected="true"] { background: var(--c-accent); color: var(--c-on-accent); }
.b-ui-switchContent__panel { min-width: 0; padding: 24px; }
.b-ui-switchContent__panel[hidden] { display: none; }
.b-ui-switchContent__panel p { margin: 0; font-size: 18px; line-height: 1.6; color: var(--c-ink); overflow-wrap: anywhere; }
@media (max-width: 767px) {
  .b-ui-switchContent__tabs { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); width: 100%; }
  .b-ui-switchContent__tab { width: 100%; }
  .b-ui-switchContent__panel { padding: 16px; }
  .b-ui-switchContent__panel p { font-size: 16px; }
}
`,
};

// ---------- 14. Картинка с бейджами ----------
const badgeMedia = {
  type: 'ui.badgeMedia',
  name: 'Картинка с бейджами',
  category: CAT,
  keywords: ['картинка', 'бейдж', 'метки', 'фото', 'значки', 'badge'],
  defaults: () => ({
    src: '../shared/img/lobby.webp',
    alt: 'Игровая зона ASTRO VR',
    caption: 'Игровая зона на выезде',
    ratio: '16/9',
    badges: [
      { text: FACTS[3][0] + ' игроков на арене', icon: 'users', pos: 'tl' },
      { text: FACTS[2][0] + ' на монтаж зоны', icon: 'timer', pos: 'br' },
    ],
  }),
  boxDefaults: { padTop: 48, padBottom: 48 },
  fields: [
    { key: 'src', label: 'Картинка', type: 'image' },
    { key: 'alt', label: 'Описание для читателей с экраном', type: 'text' },
    { key: 'caption', label: 'Подпись', type: 'text' },
    {
      key: 'ratio', label: 'Пропорция', type: 'select',
      options: [['16/9', '16:9'], ['4/3', '4:3'], ['1/1', '1:1'], ['auto', 'Как в файле']],
    },
    {
      key: 'badges', label: 'Бейджи (до четырёх)', type: 'list', itemLabel: 'Бейдж', max: 4,
      item: () => ({ text: 'Бейдж', icon: '', pos: 'tl' }),
      fields: [
        { key: 'text', label: 'Текст', type: 'text' },
        { key: 'icon', label: 'Значок', type: 'icon' },
        {
          key: 'pos', label: 'Угол', type: 'select',
          options: [['tl', 'Сверху слева'], ['tr', 'Сверху справа'], ['bl', 'Снизу слева'], ['br', 'Снизу справа']],
        },
      ],
    },
  ],
  render(p, ctx) {
    const src = ctx.url(p.src);
    const ratio = p.ratio && p.ratio !== 'auto' ? `aspect-ratio:${String(p.ratio).replace(/[^\d/]/g, '')}` : '';
    const pic = src
      ? `<img class="b-ui-badgeMedia__img" src="${ctx.esc(src)}" alt="${ctx.esc(p.alt || '')}" loading="lazy">`
      : (ctx.mode === 'edit' ? '<div class="b-ui-badgeMedia__empty t-small">Картинка не выбрана</div>' : '');
    const tags = pairs(p.badges)
      .filter(({ it }) => it.text || ctx.mode === 'edit')
      .slice(0, 4)
      .map(({ it, i }) => {
        const pos = pick(it.pos, ['tl', 'tr', 'bl', 'br'], 'tl');
        const icon = it.icon ? ctx.icon(it.icon, 'b-ui-badgeMedia__ico') : '';
        return `<span class="b-ui-badgeMedia__tag b-ui-badgeMedia__tag--${pos}">${icon}`
          + `<span${ctx.edit(`badges.${i}.text`)}>${ctx.esc(it.text || '')}</span></span>`;
      }).join('');
    const cap = p.caption ? `<figcaption class="b-ui-badgeMedia__cap t-small"${ctx.edit('caption')}>${ctx.esc(p.caption)}</figcaption>` : '';
    return `<figure class="b-ui-badgeMedia__fig"><div class="b-ui-badgeMedia__frame"${ratio ? ` style="${ratio}"` : ''}>${pic}${tags}</div>${cap}</figure>`;
  },
  css: `
.b-ui-badgeMedia__fig { display: grid; gap: 12px; margin: 0; min-width: 0; }
.b-ui-badgeMedia__frame { position: relative; overflow: hidden; border-radius: var(--radius); background: var(--c-surface); }
.b-ui-badgeMedia__img { width: 100%; height: 100%; object-fit: cover; }
.b-ui-badgeMedia__empty {
  display: grid; place-items: center; width: 100%; min-height: 200px; height: 100%;
  border: 1px dashed var(--c-line); border-radius: var(--radius); color: var(--c-soft);
}
.b-ui-badgeMedia__tag {
  position: absolute; z-index: 1; display: inline-flex; align-items: center; gap: 6px; max-width: calc(100% - 24px);
  margin: 12px; padding: 8px 12px; border: var(--border); border-radius: var(--radius-btn);
  background: var(--c-surface); color: var(--c-ink); font-size: 14px; font-weight: 600; line-height: 1.3; box-shadow: var(--shadow);
}
.b-ui-badgeMedia__tag--tl { top: 0; left: 0; }
.b-ui-badgeMedia__tag--tr { top: 0; right: 0; }
.b-ui-badgeMedia__tag--bl { bottom: 0; left: 0; }
.b-ui-badgeMedia__tag--br { bottom: 0; right: 0; }
.b-ui-badgeMedia__ico { flex: none; width: 16px; height: 16px; color: var(--c-accent); }
.b-ui-badgeMedia__cap { color: var(--c-soft); }
@media (max-width: 767px) {
  .b-ui-badgeMedia__tag { margin: 8px; padding: 6px 10px; font-size: 13px; }
}
`,
};

// ---------- 15. Список с пояснениями ----------
const tooltipList = {
  type: 'ui.tooltipList',
  name: 'Список с пояснениями',
  category: CAT,
  keywords: ['подсказки', 'пояснения', 'вопросы', 'тултип', 'tooltip', 'список'],
  defaults: () => ({
    items: FAQ.map(([title, tip]) => ({ title, tip })),
  }),
  boxDefaults: { padTop: 48, padBottom: 48 },
  fields: [
    {
      key: 'items', label: 'Пункты', type: 'list', itemLabel: 'Пункт', max: 12,
      item: () => ({ title: 'Пункт', tip: 'Пояснение' }),
      fields: [
        { key: 'title', label: 'Пункт', type: 'text' },
        { key: 'tip', label: 'Пояснение (открывается по касанию или наведению)', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const list = pairs(p.items);
    if (!list.length) return emptyNote(ctx, 'Добавьте пункты в список');
    const cells = list.map(({ it, i }, k) => {
      const tipId = `${ctx.id}-tip${k}`;
      return `<li class="b-ui-tooltipList__item" data-tip-item>`
        + `<button class="b-ui-tooltipList__btn" type="button" aria-expanded="false" aria-controls="${tipId}">`
        + `<span class="b-ui-tooltipList__ico" aria-hidden="true">${ctx.icon('circle-help', '')}</span>`
        + `<span${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title || '')}</span></button>`
        + `<div class="b-ui-tooltipList__tip" id="${tipId}"><span${ctx.edit(`items.${i}.tip`)}>${ctx.esc(it.tip || '')}</span></div>`
        + `</li>`;
    }).join('');
    return `<ul class="b-ui-tooltipList__list" data-rt="uiTooltip">${cells}</ul>`;
  },
  css: `
.b-ui-tooltipList__list { display: grid; margin: 0; padding: 0; list-style: none; min-width: 0; }
.b-ui-tooltipList__item { position: relative; min-width: 0; border-bottom: 1px solid var(--c-line); }
.b-ui-tooltipList__btn {
  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 10px 0;
  border: 0; background: transparent; color: var(--c-ink); font: inherit; font-size: 16px; font-weight: 500;
  text-align: left; cursor: pointer; overflow-wrap: anywhere;
}
.b-ui-tooltipList__ico { flex: none; display: inline-flex; color: var(--c-accent); }
.b-ui-tooltipList__tip {
  display: none; margin: 0 0 12px; padding: 12px 16px; border: var(--border); border-radius: var(--radius);
  background: var(--card-bg, var(--c-surface)); box-shadow: var(--shadow); color: var(--c-soft);
  font-size: 15px; line-height: 1.5; overflow-wrap: anywhere;
}
.b-ui-tooltipList__item.is-open .b-ui-tooltipList__tip { display: block; }
@media (hover: hover) and (pointer: fine) {
  .b-ui-tooltipList__tip { position: absolute; z-index: 5; top: 100%; left: 0; right: 0; margin: 0; }
  .b-ui-tooltipList__item:hover .b-ui-tooltipList__tip { display: block; }
  .b-ui-tooltipList__item:has(:focus-visible) .b-ui-tooltipList__tip { display: block; }
}
@media (prefers-reduced-motion: reduce) { .b-ui-tooltipList__btn { transition: none; } }
`,
};

// ---------- поведения (самодостаточные: без импортов и замыканий на модуль) ----------
export const behaviors = {
  // Плашка: кнопка «Закрыть» убирает блок с сайта; на холсте не трогаем (иначе блок исчезнет при правке).
  uiAlert(root, api) {
    if (api.mode === 'edit') return;
    const btn = root.querySelector('.b-ui-alert__close');
    if (!btn) return;
    btn.addEventListener('click', function () {
      const sec = root.closest('.blk');
      const next = sec ? sec.nextElementSibling : null;
      if (sec) sec.hidden = true; else root.hidden = true;
      // фокус не теряем: переносим на следующий блок (или на тело страницы)
      const target = next || document.body;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  },

  // Метки: выбираемая метка переключает aria-pressed (Tab и Пробел или Enter — штатно у кнопок).
  uiChips(root) {
    root.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('button[aria-pressed]') : null;
      if (!b || !root.contains(b)) return;
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  },

  // Таблица: клик по заголовку сортирует строки; пустые ячейки всегда в конце; числа сравниваются как числа.
  uiTable(root) {
    const table = root.querySelector('table');
    if (!table || !table.tBodies[0] || !table.tHead) return;
    const body = table.tBodies[0];
    const num = function (s) { return parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); };
    root.addEventListener('click', function (e) {
      const btn = e.target.closest ? e.target.closest('.b-ui-table__sort') : null;
      if (!btn || !root.contains(btn)) return;
      const col = Number(btn.getAttribute('data-col'));
      const th = btn.parentNode;
      const dir = th.getAttribute('aria-sort') === 'ascending' ? -1 : 1;
      const rows = Array.prototype.slice.call(body.rows);
      const vals = rows.map(function (r) { return r.cells[col] ? r.cells[col].textContent.trim() : ''; });
      const filled = vals.filter(function (v) { return v !== ''; });
      const numeric = filled.length > 0 && filled.every(function (v) { return !isNaN(num(v)); });
      const order = rows.map(function (r, k) { return { r: r, v: vals[k], k: k }; });
      order.sort(function (a, b) {
        const ea = a.v === '';
        const eb = b.v === '';
        if (ea || eb) return ea === eb ? a.k - b.k : (ea ? 1 : -1);
        const c = numeric ? num(a.v) - num(b.v) : a.v.localeCompare(b.v, 'ru');
        return c * dir || a.k - b.k;
      });
      order.forEach(function (o) { body.appendChild(o.r); });
      Array.prototype.forEach.call(table.tHead.rows[0].cells, function (c) { c.setAttribute('aria-sort', 'none'); });
      th.setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
    });
  },

  // Переключатель: клик и стрелки влево-вправо, Home и End; панель с hidden скрывается.
  uiSwitch(root) {
    const tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    const panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length) return;
    const select = function (i, focus) {
      tabs.forEach(function (t, k) {
        const on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach(function (pn, k) { pn.hidden = k !== i; });
    };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { select(k, false); });
      t.addEventListener('keydown', function (e) {
        const n = tabs.length;
        let i = -1;
        if (e.key === 'ArrowRight') i = (k + 1) % n;
        else if (e.key === 'ArrowLeft') i = (k - 1 + n) % n;
        else if (e.key === 'Home') i = 0;
        else if (e.key === 'End') i = n - 1;
        if (i < 0) return;
        e.preventDefault();
        select(i, true);
      });
    });
  },

  // Копирование: Clipboard API, а если он недоступен — выделение и execCommand; статус читает экран.
  uiSnippet(root) {
    const btn = root.querySelector('[data-copy]');
    const out = root.querySelector('[data-status]');
    if (!btn || !out) return;
    btn.addEventListener('click', function () {
      const text = root.getAttribute('data-value') || '';
      const done = root.getAttribute('data-done') || 'Скопировано';
      const ok = function () { out.textContent = done; };
      const fail = function () { out.textContent = 'Не вышло скопировать, выделите текст вручную'; };
      const fallback = function () {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let good = false;
        try { good = document.execCommand('copy'); } catch (err) { good = false; }
        ta.remove();
        if (good) ok(); else fail();
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback);
      else fallback();
    });
  },

  // Список с пояснениями: касание или Enter открывает пояснение; Esc и касание мимо закрывают.
  uiTooltip(root) {
    const setOpen = function (item, open) {
      item.classList.toggle('is-open', open);
      const b = item.querySelector('[aria-expanded]');
      if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    const closeAll = function (except) {
      root.querySelectorAll('[data-tip-item].is-open').forEach(function (el) {
        if (el !== except) setOpen(el, false);
      });
    };
    root.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('[aria-expanded]') : null;
      if (!b || !root.contains(b)) return;
      const item = b.closest('[data-tip-item]');
      if (item) setOpen(item, !item.classList.contains('is-open'));
    });
    document.addEventListener('click', function (e) {
      if (!root.contains(e.target)) closeAll(null);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll(null);
    });
  },
};

export default [
  alert, chips, avatars, progress, stepper, table, stats, rating,
  userCard, snippet, breadcrumbs, pagination, switchContent, badgeMedia, tooltipList,
];
