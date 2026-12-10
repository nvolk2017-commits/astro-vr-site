// Пак «fun»: бегущая строка, таймер, окно, вопросы, вкладки, cookie, кнопка наверх, липкая полоса.
// Договор блока — dev/BLOCKS_GUIDE.md. Поведения (behaviors) переносятся на сайт исходным текстом,
// поэтому каждое — самодостаточная функция без замыканий на модуль.

import { BRAND, FAQ, TARIFFS } from '../../shared/data.js';

const PRIVACY_URL = BRAND.legal[1][1];
const MARQUEE_SIZES = [['m', 'Обычный'], ['l', 'Крупный']];
const ICON_OPTIONS = [['chevron-up', 'Стрелка вверх'], ['arrow-right', 'Стрелка вправо'], ['sparkles', 'Искры'], ['star', 'Звезда']];

// Идентификатор для атрибутов id внутри блока.
function bid(ctx) {
  return 'fu' + String(ctx.id || 'x').replace(/[^\w-]/g, '');
}

// Показывать элемент с текстом: есть текст или режим правки.
function show(ctx, v) {
  return !!v || ctx.mode === 'edit';
}

// Текст элемента: в режиме правки пустой текст заменяется подсказкой.
function ph(ctx, v, placeholder) {
  if (v) return ctx.esc(v);
  return ctx.mode === 'edit' ? ctx.esc(placeholder) : '';
}

// Адрес без протокола для показа.
function shortUrl(u) {
  return String(u || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

// Имя всплывающего окна: только латиница, цифры, дефис и подчёркивание.
function popupName(v) {
  return String(v || '').replace(/[^\w-]/g, '');
}

// Разбор даты обратного отсчёта: пустое и некорректное значение не даёт таймера.
function targetOf(v) {
  const t = Date.parse(String(v || ''));
  return isNaN(t) ? null : t;
}

// ---------- 1. Бегущая строка ----------

const marquee = {
  type: 'fun.marquee',
  name: 'Бегущая строка',
  category: 'fun',
  keywords: ['бегущая строка', 'лента', 'текст', 'марквее', 'анимация'],
  defaults: () => ({
    items: [
      { text: 'VR на выезде' },
      { text: 'Шлемы Meta Quest 3' },
      { text: 'Монтаж за 15 минут' },
      { text: 'Оператор на площадке' },
      { text: 'Игры от 6 лет' },
      { text: 'От 4 м² на игровую зону' },
    ],
    speed: 30,
    direction: 'left',
    size: 'm',
  }),
  boxDefaults: { padTop: 24, padBottom: 24 },
  fields: [
    {
      key: 'items', label: 'Фразы', type: 'list', itemLabel: 'Фраза', max: 12,
      item: () => ({ text: 'Новая фраза' }),
      fields: [{ key: 'text', label: 'Текст', type: 'text' }],
    },
    { key: 'speed', label: 'Длительность одного круга, секунд', type: 'range', min: 10, max: 120, step: 5 },
    { key: 'direction', label: 'Направление', type: 'select', options: [['left', 'Справа налево'], ['right', 'Слева направо']] },
    { key: 'size', label: 'Размер текста', type: 'select', options: MARQUEE_SIZES },
  ],
  render(p, ctx) {
    const list = Array.isArray(p.items) ? p.items : [];
    const chips = [];
    list.forEach((it, i) => {
      const text = it && it.text ? String(it.text) : '';
      if (text || ctx.mode === 'edit') chips.push({ text, i });
    });
    if (!chips.length) {
      return ctx.mode === 'edit' ? '<p class="t-small">Добавьте фразы в список</p>' : '';
    }
    const speed = Math.min(300, Math.max(5, Number(p.speed) || 30));
    const reverse = p.direction === 'right' ? ' b-fun-marquee__track--reverse' : '';
    const size = p.size === 'l' ? 'l' : 'm';
    // Одна группа: блоки на сайте (behaviors.funMarquee) дублируют её до ширины экрана
    const group = chips.map((c) => `<li class="b-fun-marquee__item"><span${ctx.edit(`items.${c.i}.text`)}>${ctx.esc(c.text)}</span></li>`).join('');
    return `<div class="b-fun-marquee__viewport b-fun-marquee__viewport--${size}" data-rt="funMarquee">
      <div class="b-fun-marquee__track${reverse}" style="animation-duration:${speed}s">
        <ul class="b-fun-marquee__group">${group}</ul>
      </div>
    </div>`;
  },
  css: `
.b-fun-marquee__viewport { overflow: hidden; padding: 16px 0; border-top: 1px solid var(--c-line); border-bottom: 1px solid var(--c-line); }
.b-fun-marquee__track { display: flex; width: max-content; animation: b-fun-marquee-move 30s linear infinite; will-change: transform; }
.b-fun-marquee__track--reverse { animation-name: b-fun-marquee-move-rev; }
.b-fun-marquee__group { display: flex; flex: none; margin: 0; padding: 0; list-style: none; }
.b-fun-marquee__item { display: flex; align-items: center; white-space: nowrap; font-family: var(--font-head); line-height: 1.2; color: var(--c-ink); padding: 8px 0; }
.b-fun-marquee__item::after { content: ''; flex: none; width: 8px; height: 8px; margin: 0 24px; border-radius: 50%; background: var(--c-accent); }
.b-fun-marquee__viewport--m .b-fun-marquee__item { font-size: clamp(20px, 2.6vw, 32px); }
.b-fun-marquee__viewport--l .b-fun-marquee__item { font-size: clamp(28px, 4vw, 48px); }
@keyframes b-fun-marquee-move { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }
@keyframes b-fun-marquee-move-rev { from { transform: translate3d(-50%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
.is-edit .b-fun-marquee__track { animation: none; }
@media (prefers-reduced-motion: reduce) { .b-fun-marquee__track { animation: none; } }
`,
};

// ---------- 2. Таймер до даты ----------

const countdown = {
  type: 'fun.countdown',
  name: 'Таймер до даты',
  category: 'fun',
  keywords: ['таймер', 'обратный отсчёт', 'дата', 'до события', 'countdown'],
  defaults: () => ({
    title: 'До Нового года осталось',
    targetDate: '2027-01-01T00:00:00+03:00',
    doneText: 'Время пришло',
  }),
  boxDefaults: { anim: 'up', padTop: 64, padBottom: 64 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'targetDate', label: 'Дата и время', type: 'text', hint: 'Формат 2027-01-01T00:00:00+03:00 (с часовым поясом)' },
    { key: 'doneText', label: 'Текст после окончания', type: 'text' },
  ],
  render(p, ctx) {
    const target = targetOf(p.targetDate);
    const left = target == null ? 0 : Math.max(0, target - Date.now());
    const s = Math.floor(left / 1000);
    const parts = {
      d: String(Math.floor(s / 86400)),
      h: String(Math.floor((s % 86400) / 3600)).padStart(2, '0'),
      m: String(Math.floor((s % 3600) / 60)).padStart(2, '0'),
      s: String(s % 60).padStart(2, '0'),
    };
    // подпись согласуется с числом: 1 день, 2 дня, 5 дней
    const units = [['d', 'день|дня|дней'], ['h', 'час|часа|часов'], ['m', 'минута|минуты|минут'], ['s', 'секунда|секунды|секунд']];
    const word = (n, forms) => {
      const f = forms.split('|'); const a = n % 100; const b = n % 10;
      return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b > 1 && b < 5 ? f[1] : f[2];
    };
    const cells = units.map(([k, forms]) => `<li class="card b-fun-countdown__item"><b class="b-fun-countdown__num" data-unit="${k}">${parts[k]}</b><span class="t-small" data-forms="${forms}">${word(Number(parts[k]), forms)}</span></li>`).join('');
    const done = target != null && left === 0;
    const title = show(ctx, p.title)
      ? `<h2 class="t-h2 b-fun-countdown__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Заголовок таймера')}</h2>`
      : '';
    const hint = target == null && ctx.mode === 'edit'
      ? '<p class="t-small b-fun-countdown__hint">Укажите дату в формате 2027-01-01T00:00:00+03:00</p>'
      : '';
    const doneHtml = `<p class="t-lead b-fun-countdown__done"${done ? '' : ' hidden'}>${ctx.esc(p.doneText || '')}</p>`;
    const dataTarget = target == null ? '' : ` data-target="${ctx.esc(p.targetDate)}"`;
    return `<div class="b-fun-countdown__box" data-rt="funCountdown"${dataTarget}>
      ${title}
      <ul class="b-fun-countdown__list">${cells}</ul>
      ${doneHtml}${hint}
    </div>`;
  },
  css: `
.b-fun-countdown__box { display: grid; gap: 24px; text-align: left; }
.blk--a-center .b-fun-countdown__box { margin-left: auto; margin-right: auto; justify-items: center; text-align: center; }
.blk--a-right .b-fun-countdown__box { margin-left: auto; justify-items: end; }
.b-fun-countdown__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fun-countdown__list { display: grid; gap: 16px; grid-template-columns: repeat(4, minmax(0, 1fr)); width: 100%; max-width: 880px; }
.b-fun-countdown__item { display: grid; gap: 4px; justify-items: center; padding: 24px 16px; }
.b-fun-countdown__num { font-family: var(--font-head); font-size: clamp(32px, 5vw, 56px); line-height: 1; color: var(--c-ink); font-variant-numeric: tabular-nums; }
.b-fun-countdown__done { color: var(--c-ink); font-family: var(--font-head); }
.b-fun-countdown__hint { color: var(--c-soft); }
@media (max-width: 767px) {
  .b-fun-countdown__list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .b-fun-countdown__item { padding: 16px 8px; }
}
`,
};

// ---------- 3. Всплывающее окно ----------

const popup = {
  type: 'fun.popup',
  name: 'Всплывающее окно',
  category: 'fun',
  keywords: ['попап', 'окно', 'модальное', 'всплывающее', 'заявка'],
  defaults: () => ({
    name: 'zayavka',
    title: 'Оставить заявку',
    text: 'Позвоните нам или напишите в Telegram. Подскажем даты и площадку для выезда.',
    buttonText: 'Позвонить',
    buttonHref: BRAND.phoneHref,
  }),
  boxDefaults: { padTop: 0, padBottom: 0 },
  fields: [
    { key: 'name', label: 'Имя окна', type: 'text', hint: 'Латиница. Ссылка на окно: #popup:имя' },
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    { key: 'buttonText', label: 'Текст кнопки', type: 'text' },
    { key: 'buttonHref', label: 'Ссылка кнопки', type: 'link' },
  ],
  render(p, ctx) {
    const name = popupName(p.name);
    const pid = bid(ctx) + '-title';
    const panel = `<div class="card b-fun-popup__panel" role="dialog" aria-modal="true" aria-labelledby="${pid}">
        <button class="b-fun-popup__close" type="button" data-popup-close aria-label="Закрыть окно">${ctx.icon('x', 'b-fun-popup__close-ico')}</button>
        <h3 class="t-h3 b-fun-popup__title" id="${pid}"${ctx.edit('title')}>${ph(ctx, p.title, 'Заголовок окна')}</h3>
        ${show(ctx, p.text) ? `<p class="b-fun-popup__text"${ctx.edit('text')}>${ph(ctx, p.text, 'Текст окна')}</p>` : ''}
        <div class="btn-row"><a class="btn btn--primary"${ctx.link(p.buttonHref || '')}${ctx.edit('buttonText')}>${ctx.esc(p.buttonText || 'Перейти')}</a></div>
      </div>`;
    if (ctx.mode === 'edit') {
      return `<p class="t-small b-fun-popup__tag">Всплывающее окно. Открывается ссылкой #popup:${ctx.esc(name || 'имя')}. В предпросмотре и на сайте оно скрыто</p>
        <div class="b-fun-popup__static">${panel}</div>`;
    }
    if (!name) return '';
    return `<div data-popup="${ctx.esc(name)}" hidden>${panel}</div>`;
  },
  css: `
.b-fun-popup__tag { margin-bottom: 12px; color: var(--c-soft); }
.b-fun-popup__static { max-width: 560px; }
.b-fun-popup__panel { position: relative; display: grid; gap: 16px; padding: 32px; text-align: left; }
.b-fun-popup__title { font-family: var(--font-head); color: var(--c-ink); padding-right: 40px; text-wrap: balance; }
.b-fun-popup__text { color: var(--c-soft); }
.b-fun-popup__close { position: absolute; top: 12px; right: 12px; display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: var(--radius-btn); background: transparent; color: var(--c-ink); cursor: pointer; }
.b-fun-popup__close:hover { background: var(--c-line); }
.b-fun-popup__close-ico { width: 20px; height: 20px; }
@media (max-width: 767px) {
  .b-fun-popup__panel { padding: 24px 20px; }
}
`,
};

// ---------- 4. Вопросы и ответы (аккордеон) ----------

const faqBlock = {
  type: 'fun.faq',
  name: 'Вопросы и ответы',
  category: 'fun',
  keywords: ['вопросы', 'faq', 'аккордеон', 'ответы', 'частые вопросы'],
  defaults: () => ({
    title: 'Частые вопросы',
    items: FAQ.map(([question, answer]) => ({ question, answer })),
    openFirst: true,
    single: true,
  }),
  boxDefaults: { anim: 'up', padTop: 80, padBottom: 80 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    {
      key: 'items', label: 'Вопросы', type: 'list', itemLabel: 'Вопрос', max: 12,
      item: () => ({ question: 'Вопрос', answer: 'Ответ' }),
      fields: [
        { key: 'question', label: 'Вопрос', type: 'text' },
        { key: 'answer', label: 'Ответ', type: 'textarea' },
      ],
    },
    { key: 'openFirst', label: 'Первый ответ открыт', type: 'toggle' },
    { key: 'single', label: 'Открыт только один ответ', type: 'toggle', hint: 'Открытие одного закрывает остальные' },
  ],
  render(p, ctx) {
    const fid = bid(ctx);
    const list = Array.isArray(p.items) ? p.items : [];
    const items = list.map((it, i) => {
      if (!it) return '';
      if (!it.question && ctx.mode !== 'edit') return '';
      const open = i === 0 && p.openFirst !== false ? ' open' : '';
      const group = p.single !== false ? ` name="${fid}"` : '';
      return `<details class="b-fun-faq__item"${group}${open}>
        <summary class="b-fun-faq__q"><span${ctx.edit(`items.${i}.question`)}>${ph(ctx, it.question, 'Вопрос')}</span><span class="b-fun-faq__ico">${ctx.icon('chevron-down', 'b-fun-faq__chev')}</span></summary>
        <div class="b-fun-faq__a"><p${ctx.edit(`items.${i}.answer`)}>${ph(ctx, it.answer, 'Ответ')}</p></div>
      </details>`;
    }).join('');
    const title = show(ctx, p.title)
      ? `<h2 class="t-h2 b-fun-faq__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Вопросы и ответы')}</h2>`
      : '';
    return `<div class="b-fun-faq__box">${title}<div class="b-fun-faq__list">${items}</div></div>`;
  },
  css: `
.b-fun-faq__box { display: grid; gap: 32px; max-width: 800px; text-align: left; }
.blk--a-center .b-fun-faq__box { margin-left: auto; margin-right: auto; }
.b-fun-faq__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fun-faq__list { display: grid; gap: 12px; }
.b-fun-faq__item { border: 1px solid var(--c-line); border-radius: var(--radius); background: var(--card-bg, var(--c-surface)); box-shadow: var(--shadow); overflow: hidden; }
.b-fun-faq__q { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 24px; cursor: pointer; list-style: none; font-weight: 600; font-size: 18px; line-height: 1.35; color: var(--c-ink); }
.b-fun-faq__q::-webkit-details-marker { display: none; }
.b-fun-faq__q:focus-visible { outline-offset: -2px; }
.b-fun-faq__ico { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: var(--radius-btn); background: var(--c-line); color: var(--c-ink); }
.b-fun-faq__chev { width: 18px; height: 18px; transition: transform 0.2s ease; }
.b-fun-faq__item[open] .b-fun-faq__chev { transform: rotate(180deg); }
.b-fun-faq__a { padding: 0 24px 20px; color: var(--c-soft); }
.b-fun-faq__a p { margin: 0; }
@media (max-width: 767px) {
  .b-fun-faq__q { padding: 16px; font-size: 16px; }
  .b-fun-faq__a { padding: 0 16px 16px; }
}
@media (prefers-reduced-motion: reduce) { .b-fun-faq__chev { transition: none; } }
`,
};

// ---------- 5. Вкладки ----------

const B = TARIFFS.birthday;
const C = TARIFFS.corporate;

const tabs = {
  type: 'fun.tabs',
  name: 'Вкладки',
  category: 'fun',
  keywords: ['вкладки', 'табы', 'переключатель', 'варианты', 'тарифы'],
  defaults: () => ({
    title: '',
    items: [
      {
        title: 'Дни рождения',
        text: `${B[0].name}: до ${B[0].guestsMax} детей, ${B[0].headsets} шлема. ${B[1].name}: до ${B[1].guestsMax} детей, ${B[1].headsets} шлемов и две игровые зоны. Минимум ${TARIFFS.minHours} часа.`,
      },
      {
        title: 'Корпоративы',
        text: `${C[0].name}: до ${C[0].guestsMax} гостей и одна игровая зона. ${C[1].name}: до ${C[1].guestsMax} гостей и две зоны. Монтаж зоны занимает 15 минут.`,
      },
      {
        title: 'Мероприятия',
        text: `${C[2].name}: три игровые зоны и индивидуальная конфигурация площадки. ${C[2].tagline}.`,
      },
    ],
  }),
  boxDefaults: { anim: 'up', padTop: 64, padBottom: 64 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    {
      key: 'items', label: 'Вкладки', type: 'list', itemLabel: 'Вкладка', max: 8,
      item: () => ({ title: 'Вкладка', text: 'Текст вкладки' }),
      fields: [
        { key: 'title', label: 'Название вкладки', type: 'text' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const fid = bid(ctx);
    const list = Array.isArray(p.items) ? p.items.filter((x) => x) : [];
    if (!list.length) {
      return ctx.mode === 'edit' ? '<p class="t-small">Добавьте вкладки в список</p>' : '';
    }
    const title = show(ctx, p.title)
      ? `<h2 class="t-h2 b-fun-tabs__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Заголовок')}</h2>`
      : '';
    // индексы берём из исходного списка, чтобы правка на холсте попадала в нужную строку
    const pairs = [];
    (Array.isArray(p.items) ? p.items : []).forEach((it, i) => { if (it) pairs.push({ it, i }); });
    const tabBtns = pairs.map(({ it, i }, k) => `<button class="b-fun-tabs__tab" type="button" role="tab" id="${fid}-t${k}" aria-controls="${fid}-p${k}" aria-selected="${k === 0 ? 'true' : 'false'}" tabindex="${k === 0 ? 0 : -1}"><span${ctx.edit(`items.${i}.title`)}>${ph(ctx, it.title, 'Вкладка')}</span></button>`).join('');
    const panels = pairs.map(({ it, i }, k) => `<div class="card b-fun-tabs__panel" role="tabpanel" id="${fid}-p${k}" aria-labelledby="${fid}-t${k}"${k === 0 ? '' : ' hidden'}>
        <p${ctx.edit(`items.${i}.text`)}>${ph(ctx, it.text, 'Текст вкладки')}</p>
      </div>`).join('');
    return `<div class="b-fun-tabs__box" data-rt="funTabs">
      ${title}
      <div class="b-fun-tabs__list" role="tablist">${tabBtns}</div>
      <div class="b-fun-tabs__panels">${panels}</div>
    </div>`;
  },
  css: `
.b-fun-tabs__box { display: grid; gap: 24px; min-width: 0; text-align: left; }
.blk--a-center .b-fun-tabs__box { margin-left: auto; margin-right: auto; }
.b-fun-tabs__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-fun-tabs__list { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: thin; padding-bottom: 4px; }
.blk--a-center .b-fun-tabs__list { justify-content: center; }
.b-fun-tabs__tab { flex: none; min-height: 44px; padding: 8px 20px; border: 1px solid var(--c-line); border-radius: var(--radius-btn); background: transparent; color: var(--c-soft); font: inherit; font-weight: 600; cursor: pointer; white-space: nowrap; transition: background-color 0.2s ease, color 0.2s ease; }
.b-fun-tabs__tab:hover { color: var(--c-ink); }
.b-fun-tabs__tab[aria-selected="true"] { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-on-accent); }
.b-fun-tabs__panel { padding: 24px; min-width: 0; }
.b-fun-tabs__panel p { margin: 0; font-size: 18px; line-height: 1.6; color: var(--c-ink); }
.b-fun-tabs__panel[hidden] { display: none !important; }
@media (max-width: 767px) {
  .b-fun-tabs__list { justify-content: flex-start !important; }
  .b-fun-tabs__panel { padding: 16px; }
  .b-fun-tabs__panel p { font-size: 16px; }
}
`,
};

// ---------- 6. Cookie-плашка ----------

const cookie = {
  type: 'fun.cookie',
  name: 'Плашка cookie',
  category: 'fun',
  keywords: ['cookie', 'куки', 'согласие', 'плашка', 'файлы'],
  defaults: () => ({
    text: 'Сайт использует файлы cookie, чтобы работать корректно и помнить ваши настройки. Выберите, какие файлы разрешить.',
    acceptText: 'Принять все',
    declineText: 'Только необходимые',
    policyText: 'Политика конфиденциальности',
    policyUrl: PRIVACY_URL,
  }),
  boxDefaults: { padTop: 0, padBottom: 0 },
  fields: [
    { key: 'text', label: 'Текст', type: 'textarea' },
    { key: 'acceptText', label: 'Кнопка «принять»', type: 'text' },
    { key: 'declineText', label: 'Кнопка «только необходимые»', type: 'text' },
    { key: 'policyText', label: 'Ссылка на документ: текст', type: 'text' },
    { key: 'policyUrl', label: 'Ссылка на документ: адрес', type: 'link' },
  ],
  render(p, ctx) {
    const policy = p.policyText
      ? `<a class="b-fun-cookie__link"${ctx.link({ href: p.policyUrl || PRIVACY_URL, target: '_blank' })}>${ctx.esc(p.policyText)}</a>`
      : '';
    return `<div class="card b-fun-cookie__bar" data-rt="funCookie" role="region" aria-label="Файлы cookie">
      <div class="b-fun-cookie__text">
        <p${ctx.edit('text')}>${ph(ctx, p.text, 'Текст о файлах cookie')}</p>
        ${policy}
      </div>
      <div class="b-fun-cookie__actions">
        <button class="btn btn--outline b-fun-cookie__btn" type="button" data-cookie-choice="declined"${ctx.edit('declineText')}>${ctx.esc(p.declineText || 'Только необходимые')}</button>
        <button class="btn btn--primary b-fun-cookie__btn" type="button" data-cookie-choice="accepted"${ctx.edit('acceptText')}>${ctx.esc(p.acceptText || 'Принять все')}</button>
      </div>
    </div>`;
  },
  css: `
.b-fun-cookie__bar[hidden] { display: none !important; }
.b-fun-cookie__bar { position: fixed; left: 16px; right: 16px; bottom: 16px; z-index: 70; max-width: 960px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 16px 24px; align-items: center; justify-content: space-between; padding: 20px 24px; text-align: left; box-shadow: var(--shadow); }
.b-fun-cookie__text { display: grid; gap: 4px; flex: 1 1 360px; min-width: 0; font-size: 14px; line-height: 1.5; color: var(--c-soft); }
.b-fun-cookie__text p { margin: 0; }
.b-fun-cookie__link { color: var(--c-ink); text-underline-offset: 3px; }
.b-fun-cookie__actions { display: flex; flex-wrap: wrap; gap: 8px; }
.b-fun-cookie__btn { min-height: 40px; padding: 8px 16px; font-size: 14px; }
.is-edit .b-fun-cookie__bar { position: relative; left: auto; right: auto; bottom: auto; }
@media (max-width: 767px) {
  .b-fun-cookie__bar { left: 8px; right: 8px; bottom: 8px; padding: 16px; }
  .b-fun-cookie__actions { width: 100%; }
  .b-fun-cookie__btn { flex: 1 1 auto; }
}
`,
};

// ---------- 7. Кнопка наверх ----------

const totop = {
  type: 'fun.totop',
  name: 'Кнопка наверх',
  category: 'fun',
  keywords: ['наверх', 'вверх', 'кнопка', 'прокрутка'],
  defaults: () => ({
    text: 'Наверх',
    icon: 'chevron-up',
    side: 'right',
    showAfter: 600,
  }),
  boxDefaults: { padTop: 0, padBottom: 0 },
  fields: [
    { key: 'text', label: 'Надпись рядом со значком', type: 'text', hint: 'Пусто — только значок' },
    { key: 'icon', label: 'Значок', type: 'select', options: ICON_OPTIONS },
    { key: 'side', label: 'Сторона', type: 'select', options: [['right', 'Справа'], ['left', 'Слева']] },
    { key: 'showAfter', label: 'Появляется после прокрутки, px', type: 'number', min: 0, max: 5000, step: 100 },
  ],
  render(p, ctx) {
    const side = p.side === 'left' ? 'left' : 'right';
    const after = Math.max(0, Number(p.showAfter) || 0);
    const label = p.text ? `<span${ctx.edit('text')}>${ctx.esc(p.text)}</span>` : (ctx.mode === 'edit' ? `<span${ctx.edit('text')}>Наверх</span>` : '');
    const shown = ctx.mode === 'edit' ? ' is-show' : '';
    return `<button class="b-fun-totop__btn b-fun-totop__btn--${side}${shown}" type="button" data-rt="funTotop" data-after="${after}" aria-label="${ctx.esc(p.text || 'Наверх')}">${ctx.icon(p.icon || 'chevron-up', 'b-fun-totop__ico')}${label}</button>`;
  },
  css: `
.b-fun-totop__btn { position: fixed; bottom: 24px; z-index: 60; display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 12px 16px; border: 0; border-radius: var(--radius-btn); background: var(--c-accent); color: var(--c-on-accent); box-shadow: var(--btn-shadow); font: inherit; font-weight: 600; cursor: pointer; opacity: 0; pointer-events: none; transition: opacity 0.2s ease, transform 0.2s ease; transform: translateY(8px); }
.b-fun-totop__btn--right { right: 24px; }
.b-fun-totop__btn--left { left: 24px; }
.b-fun-totop__btn.is-show { opacity: 1; pointer-events: auto; transform: none; }
.b-fun-totop__ico { width: 20px; height: 20px; }
.is-edit .b-fun-totop__btn { position: relative; right: auto; left: auto; bottom: auto; opacity: 1; pointer-events: auto; transform: none; }
@media (max-width: 767px) {
  .b-fun-totop__btn--right { right: 16px; }
  .b-fun-totop__btn--left { left: 16px; }
  .b-fun-totop__btn { bottom: 16px; }
}
@media (prefers-reduced-motion: reduce) { .b-fun-totop__btn { transition: none; } }
`,
};

// ---------- 8. Липкая полоса ----------

const stickybar = {
  type: 'fun.stickybar',
  name: 'Липкая полоса с кнопкой',
  category: 'fun',
  keywords: ['полоса', 'липкая', 'закреплённая', 'кнопка', 'призыв'],
  defaults: () => ({
    text: 'Привезём шлемы и соберём игровую зону за 15 минут',
    buttonText: 'Позвонить',
    buttonHref: BRAND.phoneHref,
    position: 'bottom',
    closable: true,
  }),
  boxDefaults: { padTop: 0, padBottom: 0 },
  fields: [
    { key: 'text', label: 'Текст', type: 'text' },
    { key: 'buttonText', label: 'Текст кнопки', type: 'text' },
    { key: 'buttonHref', label: 'Ссылка кнопки', type: 'link' },
    { key: 'position', label: 'Где закреплять', type: 'select', options: [['bottom', 'Внизу экрана'], ['top', 'Вверху экрана']] },
    { key: 'closable', label: 'Кнопка «закрыть»', type: 'toggle' },
  ],
  render(p, ctx) {
    const pos = p.position === 'top' ? 'top' : 'bottom';
    const btn = (p.buttonText || ctx.mode === 'edit')
      ? `<a class="btn b-fun-stickybar__btn"${ctx.link(p.buttonHref || '')}${ctx.edit('buttonText')}>${ctx.esc(p.buttonText || 'Кнопка')}</a>`
      : '';
    const text = show(ctx, p.text)
      ? `<p class="b-fun-stickybar__text"${ctx.edit('text')}>${ph(ctx, p.text, 'Текст полосы')}</p>`
      : '';
    const close = p.closable !== false
      ? `<button class="b-fun-stickybar__close" type="button" data-sticky-close aria-label="Закрыть полосу">${ctx.icon('x', 'b-fun-stickybar__close-ico')}</button>`
      : '';
    const closeCls = p.closable !== false ? ' b-fun-stickybar__bar--closable' : '';
    return `<div class="b-fun-stickybar__bar b-fun-stickybar__bar--${pos}${closeCls}" data-rt="funStickybar" role="region" aria-label="Важная информация">${text}${btn}${close}</div>`;
  },
  css: `
.b-fun-stickybar__bar[hidden] { display: none !important; }
.b-fun-stickybar__bar { position: fixed; left: 0; right: 0; z-index: 65; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px 16px; padding: 12px 16px; background: var(--c-accent); color: var(--c-on-accent); box-shadow: var(--shadow); }
.b-fun-stickybar__bar--bottom { bottom: 0; }
.b-fun-stickybar__bar--top { top: 0; }
.b-fun-stickybar__bar--closable { padding-right: 56px; }
.b-fun-stickybar__text { margin: 0; font-weight: 600; text-align: center; }
.b-fun-stickybar__btn { min-height: 40px; padding: 8px 20px; background: var(--c-on-accent); color: var(--c-accent); box-shadow: none; }
.b-fun-stickybar__close { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: var(--radius-btn); background: transparent; color: inherit; cursor: pointer; }
.b-fun-stickybar__close-ico { width: 20px; height: 20px; }
.is-edit .b-fun-stickybar__bar { position: relative; }
.is-edit .b-fun-stickybar__close { position: absolute; }
@media (max-width: 767px) {
  .b-fun-stickybar__bar { padding: 12px 48px 12px 16px; }
  .b-fun-stickybar__bar--closable { padding-right: 48px; }
  .b-fun-stickybar__btn { width: 100%; }
}
`,
};

// Поведения. Каждое самодостаточно: без импортов и без обращений к модулю.
export const behaviors = {
  // Бегущая строка: группа дублируется, пока не станет шире экрана; вторая копия скрыта от чтения.
  funMarquee(root) {
    var track = root.querySelector('.b-fun-marquee__track');
    var first = track && track.querySelector('.b-fun-marquee__group');
    if (!track || !first || !first.children.length) return;
    var want = Math.max(root.clientWidth || 0, window.innerWidth || 0, 320) * 1.2;
    var src = Array.prototype.slice.call(first.children);
    var guard = 0;
    while (first.getBoundingClientRect().width < want && guard < 200) {
      var copy = src[guard % src.length].cloneNode(true);
      var sp = copy.querySelector('[data-edit]');
      if (sp) sp.removeAttribute('data-edit');
      first.appendChild(copy);
      guard++;
    }
    var second = first.cloneNode(true);
    second.setAttribute('aria-hidden', 'true');
    var eds = second.querySelectorAll('[data-edit]');
    for (var k = 0; k < eds.length; k++) eds[k].removeAttribute('data-edit');
    track.appendChild(second);
  },

  // Таймер: считает каждую секунду, по окончании показывает текст.
  funCountdown(root) {
    var target = Date.parse(root.getAttribute('data-target') || '');
    if (isNaN(target)) return;
    var nums = root.querySelectorAll('[data-unit]');
    var done = root.querySelector('.b-fun-countdown__done');
    var timer = 0;
    function two(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      if (!root.isConnected) { clearInterval(timer); return; }
      var left = Math.max(0, target - Date.now());
      var s = Math.floor(left / 1000);
      var vals = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      for (var i = 0; i < nums.length; i++) {
        var key = nums[i].getAttribute('data-unit');
        nums[i].textContent = key === 'd' ? String(vals.d) : two(vals[key]);
        var lab = nums[i].nextElementSibling;
        var forms = lab && lab.getAttribute('data-forms');
        if (forms) {
          var f = forms.split('|'), n = vals[key], a = n % 100, b = n % 10;
          lab.textContent = a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b > 1 && b < 5 ? f[1] : f[2];
        }
      }
      if (left === 0) {
        if (done) done.hidden = false;
        root.classList.add('is-done');
        clearInterval(timer);
      }
    }
    tick();
    timer = setInterval(tick, 1000);
  },

  // Вкладки: клик и стрелки влево и вправо переключают панели.
  funTabs(root) {
    var tabs = root.querySelectorAll('[role="tab"]');
    var panels = root.querySelectorAll('[role="tabpanel"]');
    function show(n) {
      for (var k = 0; k < tabs.length; k++) {
        var on = k === n;
        tabs[k].setAttribute('aria-selected', on ? 'true' : 'false');
        tabs[k].setAttribute('tabindex', on ? '0' : '-1');
        if (panels[k]) panels[k].hidden = !on;
      }
    }
    root.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[role="tab"]') : null;
      if (!t || !root.contains(t)) return;
      show(Array.prototype.indexOf.call(tabs, t));
    });
    root.addEventListener('keydown', function (ev) {
      var idx = Array.prototype.indexOf.call(tabs, ev.target);
      if (idx < 0) return;
      var n = idx;
      if (ev.key === 'ArrowRight') n = (idx + 1) % tabs.length;
      else if (ev.key === 'ArrowLeft') n = (idx - 1 + tabs.length) % tabs.length;
      else if (ev.key === 'Home') n = 0;
      else if (ev.key === 'End') n = tabs.length - 1;
      else return;
      ev.preventDefault();
      show(n);
      tabs[n].focus();
    });
  },

  // Cookie: выбор запоминается в localStorage; на холсте плашка остаётся видимой.
  funCookie(root, api) {
    if (api.mode === 'edit') return;
    var KEY = 'astro-cookie-choice';
    var saved = '';
    try { saved = window.localStorage.getItem(KEY) || ''; } catch (e) { saved = ''; }
    if (saved) { root.hidden = true; return; }
    root.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-cookie-choice]') : null;
      if (!b || !root.contains(b)) return;
      try { window.localStorage.setItem(KEY, b.getAttribute('data-cookie-choice') || 'declined'); } catch (e) { /* хранилище недоступно: плашка закроется до перезагрузки */ }
      root.hidden = true;
    });
  },

  // Кнопка наверх: появляется после прокрутки и плавно ведёт к началу страницы.
  funTotop(root, api) {
    if (api.mode === 'edit') return;
    var after = Number(root.getAttribute('data-after')) || 0;
    function sync() {
      if (window.scrollY > after) root.classList.add('is-show');
      else root.classList.remove('is-show');
    }
    window.addEventListener('scroll', sync, { passive: true });
    sync();
    root.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: api.reduced ? 'auto' : 'smooth' });
    });
  },

  // Липкая полоса: кнопка «закрыть» скрывает её до перезагрузки.
  funStickybar(root, api) {
    if (api.mode === 'edit') return;
    root.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-sticky-close]') : null;
      if (b && root.contains(b)) root.hidden = true;
    });
  },
};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [marquee, countdown, popup, faqBlock, tabs, cookie, totop, stickybar];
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
