// Пак «catalog»: карточки игр, товары, тарифы, калькулятор, блог, люди.
// Договор блока — dev/BLOCKS_GUIDE.md. Тексты, цены и картинки — из ../../shared/data.js,
// расчёт калькулятора — из ../../shared/calc.js (в поведении подгружается через api.load).

import {
  ARTICLES, ASTRO_GAMES, BRAND, CLIENTS, MINECRAFT, PRODUCTS, PROGRAMS, TARIFFS, VR_GAMES, dateRu, rub,
} from '../../shared/data.js';
import { estimate, LIMITS, plural } from '../../shared/calc.js';

// ---------- общие помощники (только для render, в поведения не попадают) ----------

const txt = (v) => (v == null ? '' : String(v));
// список из props: индексы сохраняются (нужны для ctx.edit), мусорные элементы — пустые объекты
const arr = (v) => (Array.isArray(v) ? v : []).map((it) => (it && typeof it === 'object' ? it : {}));
const lines = (v) => txt(v).split('\n').map((s) => s.trim()).filter(Boolean);
// метки в одну строку через «·»
const parts = (v) => txt(v).split('·').map((s) => s.trim()).filter(Boolean);
const shared = (file) => '../shared/img/' + file;
const isoRe = /^\d{4}-\d{2}-\d{2}$/;
const fmtDate = (v) => (isoRe.test(txt(v)) ? dateRu(txt(v)) : txt(v));
const priceText = (v) => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? PRODUCTS.priceNote : rub(Number(v)));

const titleField = () => ({ key: 'title', label: 'Заголовок', type: 'text' });
// число колонок сетки карточек на компьютере (планшет и телефон перестраиваются сами)
const colsField = () => ({ key: 'columns', label: 'Колонок на компьютере', type: 'select', options: [['2', '2'], ['3', '3'], ['4', '4']] });
const cols = (p) => (['2', '3', '4'].includes(String(p.columns)) ? String(p.columns) : '3');
// узкое место (колонка шаблона, боковая панель): сетка сама уменьшает число колонок по ширине блока
// :where() обнуляет вес контейнерных правил: число колонок из skinCss шаблона (с обычным селектором) побеждает их
const narrowCss = (block, list) => `
.${block} > .blk__inner { container-type: inline-size; }
@container (max-width: 760px) { :where(.${block}) .${list} { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (max-width: 480px) { :where(.${block}) .${list} { grid-template-columns: minmax(0, 1fr); } }
`;
const leadField = () => ({ key: 'lead', label: 'Вступление', type: 'textarea' });
const imageField = (label = 'Картинка') => ({ key: 'img', label, type: 'image' });

// заголовок и вступление раздела; пустые части не выводим
function head(p, ctx, cls) {
  const title = p.title ? `<h2 class="t-h2 ${cls}__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>` : '';
  const lead = p.lead ? `<p class="t-lead ${cls}__lead"${ctx.edit('lead')}>${ctx.esc(p.lead)}</p>` : '';
  return title || lead ? `<header class="${cls}__head">${title}${lead}</header>` : '';
}

// картинка или заглушка с значком (для карточек без файла)
function media(ctx, src, base, icon) {
  const url = ctx.url(src);
  return url
    ? `<img class="${base}" src="${ctx.esc(url)}" alt="" loading="lazy">`
    : `<div class="${base} ${base}--empty">${ctx.icon(icon, base + '-ico')}</div>`;
}

// метки: <ul class="prefix__tags"><li class="prefix__tag">…</li></ul>
function tagsHtml(ctx, v, prefix) {
  const list = parts(v);
  if (!list.length) return '';
  return `<ul class="${prefix}__tags">${list.map((t) => `<li class="${prefix}__tag t-small">${ctx.esc(t)}</li>`).join('')}</ul>`;
}

// ---------- 1. cards.grid: карточки игр ----------

const cardsGrid = {
  type: 'cards.grid',
  name: 'Карточки игр',
  category: 'catalog',
  keywords: ['карточки', 'игры', 'сетка', 'миры', 'каталог'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    columns: '3',
    title: 'Миры ASTRO Games',
    lead: ASTRO_GAMES.lead,
    items: ASTRO_GAMES.worlds.map((w) => ({
      img: shared(w.img),
      name: w.name,
      tags: `${w.genre} · ${w.facts[2][1]}`,
      text: w.logline,
    })),
  }),
  fields: [
    titleField(),
    leadField(),
    colsField(),
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 12,
      item: () => ({ img: '', name: 'Название игры', tags: '', text: '' }),
      fields: [
        imageField(),
        { key: 'name', label: 'Название', type: 'text' },
        { key: 'tags', label: 'Метки', type: 'text', hint: 'Через точку по центру: жанр · возраст' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const cards = arr(p.items).map((it, i) => `
      <li class="card b-cards-grid__card">
        ${media(ctx, it.img, 'b-cards-grid__media', 'gamepad-2')}
        <div class="b-cards-grid__body">
          ${tagsHtml(ctx, it.tags, 'b-cards-grid')}
          ${it.name || ctx.mode === 'edit' ? `<h3 class="t-h4 b-cards-grid__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</h3>` : ''}
          ${it.text ? `<p class="t-small b-cards-grid__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>` : ''}
        </div>
      </li>`).join('');
    return `${head(p, ctx, 'b-cards-grid')}
      <ul class="grid grid--${cols(p)} b-cards-grid__list">${cards}</ul>`;
  },
  css: narrowCss('b-cards-grid', 'b-cards-grid__list') + `
.b-cards-grid__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-cards-grid__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-cards-grid__head { margin-left: auto; }
.b-cards-grid__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-cards-grid__lead { max-width: 640px; }
.b-cards-grid__card { display: flex; flex-direction: column; padding: 0; overflow: hidden; }
.b-cards-grid__media { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: var(--c-surface); }
.b-cards-grid__media--empty { display: grid; place-items: center; color: var(--c-soft); font-size: 40px; border-bottom: 1px solid var(--c-line); }
.b-cards-grid__body { display: grid; gap: 12px; align-content: start; flex: 1 1 auto; padding: 24px; }
.b-cards-grid__tags { display: flex; flex-wrap: wrap; gap: 8px; }
.b-cards-grid__tag { padding: 4px 12px; border: 1px solid var(--c-line); border-radius: var(--radius-btn); color: var(--c-soft); line-height: 20px; }
.b-cards-grid__name { font-family: var(--font-head); color: var(--c-ink); }
.b-cards-grid__text { color: var(--c-soft); }
@media (max-width: 767px) {
  .b-cards-grid__head { margin-bottom: 24px; }
  .b-cards-grid__body { padding: 16px; }
}
`,
};

// ---------- 2. cards.tabs: карточки по вкладкам ----------

const cardsTabs = {
  type: 'cards.tabs',
  name: 'Карточки по вкладкам',
  category: 'catalog',
  keywords: ['вкладки', 'табы', 'квесты', 'режимы', 'карточки'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    columns: '3',
    title: 'Майнкрафт VR: квесты и режимы',
    lead: MINECRAFT.lead,
    items: [
      ...MINECRAFT.quests.map((q) => ({
        tab: 'Квесты',
        img: shared(q.img),
        name: q.name,
        tags: `${q.players} игроков · ${q.age} · ${q.duration}`,
        text: q.logline,
      })),
      ...MINECRAFT.modes.map((m) => ({
        tab: 'Режимы',
        img: shared(m.img),
        name: m.name,
        tags: `${m.genre} · ${m.round}`,
        text: m.logline,
      })),
    ],
  }),
  fields: [
    titleField(),
    leadField(),
    colsField(),
    {
      key: 'tabTitles', label: 'Названия вкладок (по порядку)', type: 'list', itemLabel: 'Вкладка', max: 8,
      item: () => ({ title: '' }),
      fields: [
        { key: 'title', label: 'Название на кнопке', type: 'text', hint: 'Пусто — берётся из поля «Вкладка» у карточек. Можно править и на холсте' },
      ],
    },
    {
      key: 'items', label: 'Карточки', type: 'list', itemLabel: 'Карточка', max: 16,
      item: () => ({ tab: 'Вкладка', img: '', name: 'Название', tags: '', text: '' }),
      fields: [
        { key: 'tab', label: 'Вкладка', type: 'text', hint: 'Карточки с одинаковым названием вкладки попадают в одну вкладку' },
        imageField(),
        { key: 'name', label: 'Название', type: 'text' },
        { key: 'tags', label: 'Метки', type: 'text', hint: 'Через точку по центру' },
        { key: 'text', label: 'Текст', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const items = arr(p.items);
    // вкладки в порядке первого появления
    const tabs = [];
    const groups = new Map();
    items.forEach((it, i) => {
      const label = txt(it.tab).trim() || 'Все';
      if (!groups.has(label)) { groups.set(label, []); tabs.push(label); }
      groups.get(label).push({ it, i });
    });
    if (!tabs.length) return head(p, ctx, 'b-cards-tabs');
    // название на кнопке: своё из «Названия вкладок» (по порядку), иначе поле «Вкладка» у карточек
    const names = arr(p.tabTitles);
    const labelOf = (label, k) => txt(names[k] && names[k].title).trim() || label;
    // кнопка — span с role=tab: в нём можно править название на холсте (contenteditable не работает внутри button)
    const buttons = tabs.map((label, k) => `
      <span class="btn btn--outline b-cards-tabs__tab${k === 0 ? ' is-active' : ''}" role="tab" tabindex="0" aria-selected="${k === 0 ? 'true' : 'false'}" data-tab="${k}"><span class="b-cards-tabs__tab-text"${ctx.edit(`tabTitles.${k}.title`)}>${ctx.esc(labelOf(label, k))}</span></span>`).join('');
    const panels = tabs.map((label, k) => {
      const one = groups.get(label).length === 1 ? ' b-cards-tabs__panel--one' : '';
      const cards = groups.get(label).map(({ it, i }) => `
        <li class="card b-cards-tabs__card">
          ${media(ctx, it.img, 'b-cards-tabs__media', 'gamepad-2')}
          <div class="b-cards-tabs__body">
            ${tagsHtml(ctx, it.tags, 'b-cards-tabs')}
            ${it.name || ctx.mode === 'edit' ? `<h3 class="t-h4 b-cards-tabs__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</h3>` : ''}
            ${it.text ? `<p class="t-small b-cards-tabs__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>` : ''}
          </div>
        </li>`).join('');
      return `<ul class="grid grid--${cols(p)} b-cards-tabs__panel${one}" role="tabpanel" data-panel="${k}"${k === 0 ? '' : ' hidden'}>${cards}</ul>`;
    }).join('');
    return `${head(p, ctx, 'b-cards-tabs')}
      <div class="b-cards-tabs__box" data-rt="catalogTabs">
        <div class="b-cards-tabs__tabs" role="tablist">${buttons}</div>
        ${panels}
      </div>`;
  },
  css: narrowCss('b-cards-tabs', 'b-cards-tabs__panel') + `
.b-cards-tabs__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-cards-tabs__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-cards-tabs__head { margin-left: auto; }
.b-cards-tabs__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-cards-tabs__lead { max-width: 640px; }
.b-cards-tabs__box { display: grid; gap: 32px; }
.b-cards-tabs__tabs { display: flex; flex-wrap: wrap; gap: 12px; }
.b-cards-tabs__tab { min-height: 44px; padding: 8px 20px; }
.b-cards-tabs__tab.is-active { background: var(--c-accent); color: var(--c-on-accent); border-color: var(--c-accent); }
.b-cards-tabs__tab { cursor: pointer; }
.b-cards-tabs__tab:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }
.b-cards-tabs__panel[hidden] { display: none !important; }
/* одна карточка во вкладке: не на всю ширину и не в треть сетки, а в колонке фиксированной ширины */
.b-cards-tabs__panel--one { grid-template-columns: minmax(0, 420px); }
.blk--a-center .b-cards-tabs__panel--one { justify-content: center; }
.blk--a-right .b-cards-tabs__panel--one { justify-content: end; }
.b-cards-tabs__card { display: flex; flex-direction: column; padding: 0; overflow: hidden; }
.b-cards-tabs__media { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: var(--c-surface); }
.b-cards-tabs__media--empty { display: grid; place-items: center; color: var(--c-soft); font-size: 40px; border-bottom: 1px solid var(--c-line); }
.b-cards-tabs__body { display: grid; gap: 12px; align-content: start; flex: 1 1 auto; padding: 24px; }
.b-cards-tabs__tags { display: flex; flex-wrap: wrap; gap: 8px; }
.b-cards-tabs__tag { padding: 4px 12px; border: 1px solid var(--c-line); border-radius: var(--radius-btn); color: var(--c-soft); line-height: 20px; }
.b-cards-tabs__name { font-family: var(--font-head); color: var(--c-ink); }
.b-cards-tabs__text { color: var(--c-soft); }
@media (max-width: 767px) {
  .b-cards-tabs__head { margin-bottom: 24px; }
  .b-cards-tabs__box { gap: 24px; }
  .b-cards-tabs__body { padding: 16px; }
  .b-cards-tabs__panel--one { grid-template-columns: minmax(0, 1fr); }
}
`,
};

// ---------- 3. cards.list: список строк (VR-игры) ----------

const cardsList = {
  type: 'cards.list',
  name: 'Список игр строками',
  category: 'catalog',
  keywords: ['список', 'строки', 'игры', 'vr'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: VR_GAMES.title,
    lead: VR_GAMES.lead,
    note: VR_GAMES.draftNote,
    items: VR_GAMES.list.map((g) => ({ name: g.name, genre: g.genre })),
  }),
  fields: [
    titleField(),
    leadField(),
    { key: 'note', label: 'Пометка под вступлением', type: 'text', hint: 'Пустое поле — пометки не будет' },
    {
      key: 'items', label: 'Строки', type: 'list', itemLabel: 'Строка', max: 24,
      item: () => ({ name: 'Название игры', genre: '' }),
      fields: [
        { key: 'name', label: 'Название', type: 'text' },
        { key: 'genre', label: 'Жанр', type: 'text' },
      ],
    },
  ],
  render(p, ctx) {
    const rows = arr(p.items).map((it, i) => `
      <li class="b-cards-list__row">
        <span class="b-cards-list__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</span>
        ${it.genre || ctx.mode === 'edit' ? `<span class="b-cards-list__genre t-small"${ctx.edit(`items.${i}.genre`)}>${ctx.esc(it.genre)}</span>` : ''}
      </li>`).join('');
    const note = p.note ? `<p class="t-small b-cards-list__note"${ctx.edit('note')}>${ctx.esc(p.note)}</p>` : '';
    return `${head(p, ctx, 'b-cards-list')}${note}
      <ul class="grid grid--2 b-cards-list__rows">${rows}</ul>`;
  },
  css: `
.b-cards-list__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 16px; }
.blk--a-center .b-cards-list__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-cards-list__head { margin-left: auto; }
.b-cards-list__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-cards-list__lead { max-width: 640px; }
.b-cards-list__note { margin-bottom: 32px; }
.b-cards-list .b-cards-list__rows { row-gap: 0; }
.b-cards-list__row { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--c-line); }
.b-cards-list__name { min-width: 0; font-family: var(--font-head); font-size: 18px; color: var(--c-ink); overflow-wrap: break-word; }
.b-cards-list__genre { flex: 0 1 auto; max-width: 45%; color: var(--c-soft); text-align: right; }
@media (max-width: 767px) {
  .b-cards-list__head { margin-bottom: 8px; }
  .b-cards-list__note { margin-bottom: 24px; }
  .b-cards-list .b-cards-list__rows { grid-template-columns: minmax(0, 1fr); }
}
`,
};

// ---------- 4. shop.products: товары ----------

const shopProducts = {
  type: 'shop.products',
  name: 'Товары с ценами',
  category: 'catalog',
  keywords: ['товары', 'каталог', 'цена', 'магазин', 'продукты'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    columns: '3',
    grouped: true,
    title: PRODUCTS.title,
    lead: PRODUCTS.lead,
    items: PRODUCTS.groups.flatMap((g) => g.items.map((it) => ({
      group: g.name,
      img: it.img ? shared(it.img) : '',
      name: it.name,
      text: it.text,
      price: it.price,
      buttonText: 'Узнать условия',
      href: BRAND.telegram,
    }))),
  }),
  fields: [
    titleField(),
    leadField(),
    colsField(),
    { key: 'grouped', label: 'Делить на разделы', type: 'toggle', hint: 'Выключите, чтобы показать раздел над названием у каждого товара' },
    {
      key: 'items', label: 'Товары', type: 'list', itemLabel: 'Товар', max: 12,
      item: () => ({ group: '', img: '', name: 'Название товара', text: '', price: null, buttonText: 'Узнать условия', href: '' }),
      fields: [
        { key: 'group', label: 'Раздел', type: 'text', hint: 'Товары с одинаковым разделом идут под общим заголовком' },
        imageField(),
        { key: 'name', label: 'Название', type: 'text' },
        { key: 'text', label: 'Описание', type: 'textarea' },
        { key: 'price', label: 'Цена, ₽', type: 'number', min: 0, step: 100, hint: 'Пустое поле — «Цена по запросу»' },
        { key: 'buttonText', label: 'Текст кнопки', type: 'text' },
        { key: 'href', label: 'Ссылка кнопки', type: 'link' },
      ],
    },
  ],
  render(p, ctx) {
    const grouped = p.grouped !== false;
    const card = (it, i) => {
      const url = ctx.url(it.img);
      // без картинки: в редакторе — плашка со значком (видно, куда добавить), на сайте — карточка только с текстом, без пустого окна
      const pic = url
        ? `<img class="b-shop-products__media" src="${ctx.esc(url)}" alt="${ctx.esc(it.name || '')}" loading="lazy">`
        : ctx.mode !== 'edit' ? '' : `<div class="b-shop-products__media b-shop-products__media--empty" aria-hidden="true">${ctx.icon('image', 'b-shop-products__ico')}</div>`;
      const showGroup = !grouped && (it.group || ctx.mode === 'edit');
      return `
      <li class="card b-shop-products__item">
        ${pic}
        <div class="b-shop-products__body">
          ${showGroup ? `<p class="t-eyebrow b-shop-products__group"${ctx.edit(`items.${i}.group`)}>${ctx.esc(it.group)}</p>` : ''}
          ${it.name || ctx.mode === 'edit' ? `<h3 class="t-h4 b-shop-products__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</h3>` : ''}
          ${it.text ? `<p class="t-small b-shop-products__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>` : ''}
          <p class="b-shop-products__price">${ctx.esc(priceText(it.price))}</p>
          ${it.buttonText ? `<a class="btn btn--outline b-shop-products__btn"${ctx.link(it.href || '#')}${ctx.edit(`items.${i}.buttonText`)}>${ctx.esc(it.buttonText)}</a>` : ''}
        </div>
      </li>`;
    };
    const items = arr(p.items);
    const list = (html) => `<ul class="grid grid--${cols(p)} b-shop-products__list">${html}</ul>`;
    if (!grouped) return `${head(p, ctx, 'b-shop-products')}${list(items.map(card).join(''))}`;
    // разделы в порядке первого появления; заголовок раздела правится полем «Раздел» у товаров
    const order = [];
    const groups = new Map();
    items.forEach((it, i) => {
      const g = txt(it.group).trim();
      if (!groups.has(g)) { groups.set(g, []); order.push(g); }
      groups.get(g).push(card(it, i));
    });
    const blocks = order.map((g) => `
      <div class="b-shop-products__section">
        ${g ? `<h3 class="t-h3 b-shop-products__section-title">${ctx.esc(g)}</h3>` : ''}
        ${list(groups.get(g).join(''))}
      </div>`).join('');
    return `${head(p, ctx, 'b-shop-products')}<div class="b-shop-products__sections">${blocks}</div>`;
  },
  css: narrowCss('b-shop-products', 'b-shop-products__list') + `
.b-shop-products__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-shop-products__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-shop-products__head { margin-left: auto; }
.b-shop-products__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-shop-products__lead { max-width: 640px; }
.b-shop-products__item { display: flex; flex-direction: column; padding: 0; overflow: hidden; }
.b-shop-products__media { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; background: var(--c-surface); }
.b-shop-products__media--empty { display: grid; place-items: center; background: var(--c-surface); border-bottom: 1px solid var(--c-line); }
.b-shop-products__ico { font-size: 40px; color: var(--c-soft); opacity: 0.6; }
.b-shop-products__sections { display: grid; gap: 48px; }
.b-shop-products__section { display: grid; gap: 24px; }
.b-shop-products__section-title { font-family: var(--font-head); color: var(--c-ink); }
.b-shop-products__body { display: grid; gap: 12px; align-content: start; flex: 1 1 auto; padding: 24px; }
.b-shop-products__group { color: var(--c-soft); }
.b-shop-products__name { font-family: var(--font-head); color: var(--c-ink); }
.b-shop-products__text { color: var(--c-soft); }
.b-shop-products__price { margin-top: auto; font-family: var(--font-head); font-size: 20px; color: var(--c-ink); }
.b-shop-products__btn { justify-self: start; min-height: 44px; padding: 8px 20px; }
@media (max-width: 767px) {
  .b-shop-products__head { margin-bottom: 24px; }
  .b-shop-products__body { padding: 16px; }
  .b-shop-products__sections { gap: 32px; }
  .b-shop-products__section { gap: 16px; }
}
`,
};

// ---------- 5. price.plans: тарифы «от … ₽» ----------

const planFrom = (kind, t) => ({
  kind,
  name: t.name,
  from: t.from,
  tagline: t.tagline,
  features: t.features.join('\n'),
  hit: !!t.hit,
  buttonText: 'Узнать точную сумму',
  href: BRAND.telegram,
});

const pricePlans = {
  type: 'price.plans',
  name: 'Тарифы «от»',
  category: 'catalog',
  keywords: ['тарифы', 'цены', 'прайс', 'от', 'стоимость'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    columns: '3',
    title: 'Тарифы ASTRO VR',
    lead: 'Цена указана «от». Точную сумму для вашей даты и программы считает менеджер.',
    note: `Минимум ${TARIFFS.minHours} часа`,
    items: [
      ...TARIFFS.corporate.map((t) => planFrom('Корпоратив', t)),
      ...TARIFFS.birthday.map((t) => planFrom('День рождения', t)),
    ],
  }),
  fields: [
    titleField(),
    leadField(),
    colsField(),
    { key: 'note', label: 'Примечание под тарифами', type: 'text' },
    {
      key: 'items', label: 'Тарифы', type: 'list', itemLabel: 'Тариф', max: 6,
      item: () => ({ kind: '', name: 'Тариф', from: null, tagline: '', features: '', hit: false, buttonText: 'Узнать точную сумму', href: '' }),
      fields: [
        { key: 'kind', label: 'Раздел над названием', type: 'text' },
        { key: 'name', label: 'Название', type: 'text' },
        { key: 'from', label: 'Цена от, ₽', type: 'number', min: 0, step: 100, hint: 'Пустое поле — «по запросу»' },
        { key: 'tagline', label: 'Для кого', type: 'textarea' },
        { key: 'features', label: 'Что входит', type: 'textarea', hint: 'Каждая строка — отдельный пункт' },
        { key: 'hit', label: 'Отметить как популярный', type: 'toggle' },
        { key: 'buttonText', label: 'Текст кнопки', type: 'text' },
        { key: 'href', label: 'Ссылка кнопки', type: 'link' },
      ],
    },
  ],
  render(p, ctx) {
    const cards = arr(p.items).map((it, i) => {
      const feats = lines(it.features).map((f) => `<li>${ctx.icon('check', 'b-price-plans__ico')}<span>${ctx.esc(f)}</span></li>`).join('');
      const from = it.from === null || it.from === undefined || it.from === '' ? '' : rub(Number(it.from));
      return `
      <li class="card b-price-plans__item${it.hit ? ' b-price-plans__item--hit' : ''}">
        ${it.hit ? '<span class="b-price-plans__badge">Популярный</span>' : ''}
        ${it.kind || ctx.mode === 'edit' ? `<p class="t-eyebrow b-price-plans__kind"${ctx.edit(`items.${i}.kind`)}>${ctx.esc(it.kind)}</p>` : ''}
        ${it.name || ctx.mode === 'edit' ? `<h3 class="t-h3 b-price-plans__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</h3>` : ''}
        ${it.tagline ? `<p class="t-small b-price-plans__for"${ctx.edit(`items.${i}.tagline`)}>${ctx.esc(it.tagline)}</p>` : ''}
        ${from ? `<p class="b-price-plans__from"><span class="t-small">от</span> <b class="b-price-plans__sum">${ctx.esc(from)}</b></p>` : '<p class="b-price-plans__from"><b class="b-price-plans__sum">По запросу</b></p>'}
        ${feats ? `<ul class="b-price-plans__list">${feats}</ul>` : ''}
        ${it.buttonText ? `<a class="btn btn--outline b-price-plans__btn"${ctx.link(it.href || '#')}${ctx.edit(`items.${i}.buttonText`)}>${ctx.esc(it.buttonText)}</a>` : ''}
      </li>`;
    }).join('');
    const note = p.note ? `<p class="t-small b-price-plans__note"${ctx.edit('note')}>${ctx.esc(p.note)}</p>` : '';
    return `${head(p, ctx, 'b-price-plans')}
      <ul class="grid grid--${cols(p)} b-price-plans__list-cards">${cards}</ul>${note}`;
  },
  css: narrowCss('b-price-plans', 'b-price-plans__list-cards') + `
.b-price-plans__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-price-plans__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-price-plans__head { margin-left: auto; }
.b-price-plans__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-price-plans__lead { max-width: 640px; }
.b-price-plans__item { position: relative; display: flex; flex-direction: column; gap: 12px; }
.b-price-plans__item--hit { outline: 2px solid var(--c-accent); outline-offset: -2px; }
.b-price-plans__badge { align-self: flex-start; padding: 4px 12px; font-size: 14px; line-height: 1.5; border-radius: var(--radius-btn); background: var(--c-accent); color: var(--c-on-accent); font-weight: 600; }
.b-price-plans__kind { color: var(--c-soft); }
.b-price-plans__name { font-family: var(--font-head); color: var(--c-ink); }
.b-price-plans__for { color: var(--c-soft); }
.b-price-plans__from { display: flex; align-items: baseline; gap: 8px; padding-top: 8px; }
.b-price-plans__sum { font-family: var(--font-head); font-size: clamp(28px, 3vw, 36px); line-height: 1.1; color: var(--c-ink); }
.b-price-plans__list { display: grid; gap: 8px; flex: 1 1 auto; align-content: start; }
.b-price-plans__list li { display: flex; gap: 8px; align-items: flex-start; }
.b-price-plans__ico { flex: none; margin-top: 4px; color: var(--c-accent); }
.b-price-plans__btn { justify-self: start; margin-top: 8px; min-height: 44px; padding: 8px 20px; }
.b-price-plans__note { margin-top: 24px; }
.blk--a-center .b-price-plans__note { text-align: center; }
@media (max-width: 767px) {
  .b-price-plans__head { margin-bottom: 24px; }
}
`,
};

// ---------- 6. price.table: таблица тарифов ----------

const priceTable = {
  type: 'price.table',
  name: 'Таблица тарифов',
  category: 'catalog',
  keywords: ['таблица', 'тарифы', 'сравнение', 'цены'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Сравнить тарифы',
    lead: 'Цена «от» за минимальное время. Больше гостей или времени — менеджер пересчитает.',
    hName: 'Тариф',
    hZones: 'Игровые зоны',
    hGuests: 'Гостей до',
    hPerHour: 'Участников в час',
    hFrom: 'Цена от',
    items: [...TARIFFS.birthday, ...TARIFFS.corporate].map((t) => ({
      name: t.name,
      zones: String(t.zones),
      guests: t.guestsMax ? String(t.guestsMax) : '—',
      perHour: t.perHour ? String(t.perHour) : '—',
      from: t.from,
    })),
  }),
  fields: [
    titleField(),
    leadField(),
    { key: 'hName', label: 'Заголовок колонки: тариф', type: 'text' },
    { key: 'hZones', label: 'Заголовок колонки: зоны', type: 'text' },
    { key: 'hGuests', label: 'Заголовок колонки: гости', type: 'text' },
    { key: 'hPerHour', label: 'Заголовок колонки: в час', type: 'text' },
    { key: 'hFrom', label: 'Заголовок колонки: цена', type: 'text' },
    {
      key: 'items', label: 'Строки', type: 'list', itemLabel: 'Строка', max: 12,
      item: () => ({ name: 'Тариф', zones: '1', guests: '—', perHour: '—', from: null }),
      fields: [
        { key: 'name', label: 'Тариф', type: 'text' },
        { key: 'zones', label: 'Игровые зоны', type: 'text' },
        { key: 'guests', label: 'Гостей до', type: 'text', hint: 'Пишите цифру или «—»' },
        { key: 'perHour', label: 'Участников в час', type: 'text', hint: 'Пишите цифру или «—»' },
        { key: 'from', label: 'Цена от, ₽', type: 'number', min: 0, step: 100, hint: 'Пустое поле — «по запросу»' },
      ],
    },
  ],
  render(p, ctx) {
    const rows = arr(p.items).map((it, i) => {
      const cell = (val, label, path) => `<td data-label="${ctx.esc(label)}"${ctx.edit(path)}>${ctx.esc(val)}</td>`;
      const from = it.from === null || it.from === undefined || it.from === '' ? 'По запросу' : rub(Number(it.from));
      return `<tr>
        <th scope="row" data-label="${ctx.esc(p.hName || 'Тариф')}"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</th>
        ${cell(it.zones, p.hZones || 'Игровые зоны', `items.${i}.zones`)}
        ${cell(it.guests, p.hGuests || 'Гостей до', `items.${i}.guests`)}
        ${cell(it.perHour, p.hPerHour || 'Участников в час', `items.${i}.perHour`)}
        <td class="b-price-table__sum" data-label="${ctx.esc(p.hFrom || 'Цена от')}">${ctx.esc(from)}</td>
      </tr>`;
    }).join('');
    const th = (val, key) => `<th scope="col"${ctx.edit(key)}>${ctx.esc(val)}</th>`;
    return `${head(p, ctx, 'b-price-table')}
      <div class="b-price-table__wrap">
        <table class="b-price-table__table">
          <thead><tr>
            ${th(p.hName || 'Тариф', 'hName')}
            ${th(p.hZones || 'Игровые зоны', 'hZones')}
            ${th(p.hGuests || 'Гостей до', 'hGuests')}
            ${th(p.hPerHour || 'Участников в час', 'hPerHour')}
            ${th(p.hFrom || 'Цена от', 'hFrom')}
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  },
  css: `
.b-price-table__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-price-table__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-price-table__head { margin-left: auto; }
.b-price-table__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-price-table__lead { max-width: 640px; }
.b-price-table__wrap { overflow-x: auto; background: var(--card-bg, var(--c-surface)); border: var(--border); border-radius: var(--radius); box-shadow: var(--shadow); }
.b-price-table__table { width: 100%; border-collapse: collapse; color: var(--c-ink); }
.b-price-table__table th, .b-price-table__table td { padding: 16px 24px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--c-line); }
.b-price-table__table thead th { color: var(--c-soft); font-size: 14px; font-weight: 600; }
.b-price-table__table tbody th { font-family: var(--font-head); font-weight: 600; }
.b-price-table__table tbody tr:last-child th, .b-price-table__table tbody tr:last-child td { border-bottom: 0; }
.b-price-table__sum { font-family: var(--font-head); font-size: 20px; white-space: nowrap; }
@media (max-width: 767px) {
  .b-price-table__head { margin-bottom: 24px; }
  .b-price-table__table thead { display: none; }
  .b-price-table__table, .b-price-table__table tbody, .b-price-table__table tr, .b-price-table__table th, .b-price-table__table td { display: block; width: 100%; }
  .b-price-table__table tr { padding: 16px; border-bottom: 1px solid var(--c-line); }
  .b-price-table__table tr:last-child { border-bottom: 0; }
  .b-price-table__table th, .b-price-table__table td { padding: 4px 0; border: 0; }
  .b-price-table__table th { padding-bottom: 8px; }
  .b-price-table__table td::before { content: attr(data-label); display: block; color: var(--c-soft); font-size: 14px; }
}
`,
};

// ---------- 7. price.calc: калькулятор тарифов ----------

const CALC_TYPES = [['birthday', 'День рождения'], ['corporate', 'Корпоратив']];
const CALC_DEFAULT = { type: 'birthday', guests: 20, hours: 2, program: 'astro' };

const priceCalc = {
  type: 'price.calc',
  name: 'Калькулятор тарифов',
  category: 'catalog',
  keywords: ['калькулятор', 'расчёт', 'тариф', 'цена', 'подбор'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Подберём тариф',
    lead: 'Выберите тип события, число гостей и время. Покажем подходящий тариф и цену «от».',
    labelType: 'Тип события',
    labelGuests: 'Гостей',
    labelHours: 'Часов',
    labelProgram: 'Программа',
    note: 'Точную сумму считает менеджер',
    ctaText: 'Отправить расчёт в Telegram',
    startType: CALC_DEFAULT.type,
    startGuests: CALC_DEFAULT.guests,
    startHours: CALC_DEFAULT.hours,
  }),
  fields: [
    titleField(),
    leadField(),
    { key: 'labelType', label: 'Подпись: тип события', type: 'text' },
    { key: 'labelGuests', label: 'Подпись: гостей', type: 'text' },
    { key: 'labelHours', label: 'Подпись: часов', type: 'text' },
    { key: 'labelProgram', label: 'Подпись: программа', type: 'text' },
    { key: 'note', label: 'Примечание под ценой', type: 'text' },
    { key: 'ctaText', label: 'Текст кнопки', type: 'text', hint: 'Кнопка открывает Telegram с готовым расчётом' },
    { key: 'startType', label: 'Тип события при открытии', type: 'select', options: CALC_TYPES },
    { key: 'startGuests', label: 'Гостей при открытии', type: 'number', min: LIMITS.guests.min, max: LIMITS.guests.max, step: 1 },
    { key: 'startHours', label: 'Часов при открытии', type: 'number', min: TARIFFS.minHours, max: LIMITS.hours.max, step: 1 },
  ],
  render(p, ctx) {
    // начальные значения из полей, в пределах calc.js
    const clamp = (v, min, max, d) => { const n = Math.round(Number(v)); return v === null || v === '' || !Number.isFinite(n) ? d : Math.max(min, Math.min(max, n)); };
    const start = {
      ...CALC_DEFAULT,
      type: CALC_TYPES.some(([v]) => v === p.startType) ? p.startType : CALC_DEFAULT.type,
      guests: clamp(p.startGuests, LIMITS.guests.min, LIMITS.guests.max, CALC_DEFAULT.guests),
      hours: clamp(p.startHours, TARIFFS.minHours, LIMITS.hours.max, CALC_DEFAULT.hours),
    };
    const r = estimate(start);
    const typeOpts = CALC_TYPES.map(([v, t]) => `<option value="${v}"${v === start.type ? ' selected' : ''}>${t}</option>`).join('');
    const progOpts = PROGRAMS.map(([v, t]) => `<option value="${v}"${v === CALC_DEFAULT.program ? ' selected' : ''}>${t}</option>`).join('');
    const data = JSON.stringify({ limits: LIMITS, minHours: TARIFFS.minHours });
    const includes = r.includes.map((f) => `<li>${ctx.esc(f)}</li>`).join('');
    const notes = r.notes.map((n) => `<li>${ctx.esc(n)}</li>`).join('');
    const label = (text, key) => `<span class="t-small"${ctx.edit(key)}>${ctx.esc(text)}</span>`;
    return `${head(p, ctx, 'b-price-calc')}
      <div class="b-price-calc__box" data-rt="catalogCalc" data-calc="${ctx.esc(data)}">
        <div class="b-price-calc__form">
          <label class="field b-price-calc__field">${label(p.labelType || 'Тип события', 'labelType')}
            <select class="field__input" name="type">${typeOpts}</select></label>
          <label class="field b-price-calc__field">${label(p.labelGuests || 'Гостей', 'labelGuests')}
            <input class="field__input" type="number" name="guests" min="${LIMITS.guests.min}" max="${LIMITS.guests.max}" step="1" value="${start.guests}"></label>
          <label class="field b-price-calc__field">${label(p.labelHours || 'Часов', 'labelHours')}
            <input class="field__input" type="number" name="hours" min="${TARIFFS.minHours}" max="${LIMITS.hours.max}" step="1" value="${start.hours}"></label>
          <label class="field b-price-calc__field b-price-calc__wide">${label(p.labelProgram || 'Программа', 'labelProgram')}
            <select class="field__input" name="program">${progOpts}</select></label>
        </div>
        <div class="card b-price-calc__result" aria-live="polite">
          <p class="t-small">Подходящий тариф</p>
          <p class="t-h3 b-price-calc__name" data-out="name">${ctx.esc(r.tariff.name)}</p>
          <p class="b-price-calc__sum" data-out="from">${ctx.esc(r.fromText)}</p>
          <p class="t-small" data-out="zones">${r.zones} ${plural(r.zones, 'игровая зона', 'игровые зоны', 'игровых зон')}</p>
          <p class="t-small" data-out="summary">${ctx.esc(r.summary)}</p>
          <ul class="b-price-calc__list" data-out="includes">${includes}</ul>
          <ul class="b-price-calc__notes t-small" data-out="notes"${r.notes.length ? '' : ' hidden'}>${notes}</ul>
          <p class="t-small"${ctx.edit('note')}>${ctx.esc(p.note || '')}</p>
          <a class="btn btn--primary b-price-calc__cta" data-out="cta" href="${ctx.esc(r.messageUrl)}" target="_blank" rel="noopener"${ctx.edit('ctaText')}>${ctx.esc(p.ctaText || 'Отправить расчёт в Telegram')}</a>
        </div>
      </div>`;
  },
  css: `
.b-price-calc__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-price-calc__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-price-calc__head { margin-left: auto; }
.b-price-calc__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-price-calc__lead { max-width: 640px; }
.b-price-calc__box { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: start; text-align: left; }
.b-price-calc__form { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; }
.b-price-calc__wide { grid-column: 1 / -1; }
.b-price-calc__field { gap: 8px; }
.b-price-calc__form [hidden] { display: none !important; }
.b-price-calc__result { display: grid; gap: 12px; align-content: start; }
.b-price-calc__name { font-family: var(--font-head); color: var(--c-ink); }
.b-price-calc__sum { font-family: var(--font-head); font-size: clamp(28px, 3vw, 40px); line-height: 1.1; color: var(--c-ink); }
.b-price-calc__list, .b-price-calc__notes { display: grid; gap: 8px; }
.b-price-calc__list li, .b-price-calc__notes li { position: relative; padding-left: 20px; color: var(--c-ink); }
.b-price-calc__list li::before { content: ''; position: absolute; left: 0; top: 9px; width: 6px; height: 6px; border-radius: 50%; background: var(--c-accent); }
.b-price-calc__notes li { color: var(--c-soft); }
.b-price-calc__notes[hidden] { display: none !important; }
.b-price-calc__cta { justify-self: start; margin-top: 8px; }
@media (max-width: 1199px) {
  .b-price-calc__box { gap: 24px; }
}
@media (max-width: 767px) {
  .b-price-calc__head { margin-bottom: 24px; }
  .b-price-calc__box, .b-price-calc__form { grid-template-columns: minmax(0, 1fr); }
  .b-price-calc__result { padding: 16px; }
}
/* узкая колонка шаблона: форма и итог друг под другом */
.b-price-calc > .blk__inner { container-type: inline-size; }
@container (max-width: 720px) {
  .b-price-calc__box { grid-template-columns: minmax(0, 1fr); }
}
@container (max-width: 420px) {
  .b-price-calc__form { grid-template-columns: minmax(0, 1fr); }
}
`,
};

// ---------- 8. blog.feed: карточки статей ----------

const blogFeed = {
  type: 'blog.feed',
  name: 'Ленты статей',
  category: 'catalog',
  keywords: ['блог', 'статьи', 'лента', 'новости'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    columns: '2',
    title: 'Статьи',
    lead: 'Материалы из блога ASTRO VR о виртуальной реальности и выездных праздниках.',
    items: ARTICLES.map((a) => ({ date: a.date, title: a.title, text: a.text, url: a.url })),
  }),
  fields: [
    titleField(),
    leadField(),
    colsField(),
    {
      key: 'items', label: 'Статьи', type: 'list', itemLabel: 'Статья', max: 12,
      item: () => ({ date: '', title: 'Заголовок статьи', text: '', url: '' }),
      fields: [
        { key: 'date', label: 'Дата', type: 'text', hint: 'В формате ГГГГ-ММ-ДД, например 2026-11-24' },
        { key: 'title', label: 'Заголовок', type: 'text' },
        { key: 'text', label: 'Анонс', type: 'textarea' },
        { key: 'url', label: 'Ссылка на статью', type: 'link' },
      ],
    },
  ],
  render(p, ctx) {
    const cards = arr(p.items).map((it, i) => `
      <li class="card b-blog-feed__item">
        ${it.date ? `<time class="t-eyebrow b-blog-feed__date" datetime="${ctx.esc(it.date)}">${ctx.esc(fmtDate(it.date))}</time>` : ''}
        ${it.title || ctx.mode === 'edit' ? `<h3 class="t-h4 b-blog-feed__name"${ctx.edit(`items.${i}.title`)}>${ctx.esc(it.title)}</h3>` : ''}
        ${it.text ? `<p class="t-small b-blog-feed__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>` : ''}
        ${it.url ? `<a class="btn btn--ghost b-blog-feed__btn"${ctx.link(it.url)}>Читать статью</a>` : ''}
      </li>`).join('');
    return `${head(p, ctx, 'b-blog-feed')}
      <ul class="grid grid--${cols(p)} b-blog-feed__list">${cards}</ul>`;
  },
  css: narrowCss('b-blog-feed', 'b-blog-feed__list') + `
.b-blog-feed__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-blog-feed__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-blog-feed__head { margin-left: auto; }
.b-blog-feed__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-blog-feed__lead { max-width: 640px; }
.b-blog-feed__item { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
.b-blog-feed__date { color: var(--c-soft); }
.b-blog-feed__name { font-family: var(--font-head); color: var(--c-ink); }
.b-blog-feed__text { color: var(--c-soft); flex: 1 1 auto; }
.b-blog-feed__btn { padding-left: 0; padding-right: 0; margin-top: 8px; }
@media (max-width: 767px) {
  .b-blog-feed__head { margin-bottom: 24px; }
}
`,
};

// ---------- 9. blog.article: тело статьи ----------

const blogArticle = {
  type: 'blog.article',
  name: 'Статья целиком: дата, заголовок, текст',
  category: 'catalog',
  keywords: ['статья', 'блог', 'текст', 'материал'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    date: ARTICLES[2].date,
    title: ARTICLES[2].title,
    lead: ARTICLES[2].text,
    img: '',
    paragraphs: [
      { text: 'Текст первого абзаца. Замените его на текст статьи.' },
      { text: 'Текст второго абзаца. Абзацев может быть сколько угодно.' },
    ],
  }),
  fields: [
    { key: 'date', label: 'Дата', type: 'text', hint: 'В формате ГГГГ-ММ-ДД' },
    titleField(),
    { key: 'lead', label: 'Вступление', type: 'textarea' },
    imageField('Картинка к статье'),
    {
      key: 'paragraphs', label: 'Абзацы', type: 'list', itemLabel: 'Абзац', max: 20,
      item: () => ({ text: 'Новый абзац.' }),
      fields: [{ key: 'text', label: 'Текст абзаца', type: 'textarea' }],
    },
  ],
  render(p, ctx) {
    const date = p.date ? `<p class="t-eyebrow b-blog-article__date">${ctx.esc(fmtDate(p.date))}</p>` : '';
    const title = p.title || ctx.mode === 'edit' ? `<h2 class="t-h2 b-blog-article__title"${ctx.edit('title')}>${ctx.esc(p.title)}</h2>` : '';
    const lead = p.lead ? `<p class="t-lead b-blog-article__lead"${ctx.edit('lead')}>${ctx.esc(p.lead)}</p>` : '';
    const url = ctx.url(p.img);
    const fig = url ? `<figure class="b-blog-article__fig"><img class="b-blog-article__img" src="${ctx.esc(url)}" alt="" loading="lazy"></figure>` : '';
    const body = arr(p.paragraphs)
      .map((it, i) => (it.text || ctx.mode === 'edit' ? `<p class="b-blog-article__p"${ctx.edit(`paragraphs.${i}.text`)}>${ctx.esc(it.text)}</p>` : ''))
      .join('');
    return `<article class="b-blog-article__box">${date}${title}${lead}${fig}<div class="b-blog-article__body">${body}</div></article>`;
  },
  css: `
.b-blog-article__box { display: grid; gap: 16px; max-width: 720px; text-align: left; }
.blk--a-center .b-blog-article__box { margin-left: auto; margin-right: auto; }
.blk--a-right .b-blog-article__box { margin-left: auto; }
.b-blog-article__date { color: var(--c-soft); }
.b-blog-article__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-blog-article__lead { color: var(--c-soft); }
.b-blog-article__fig { margin: 8px 0 0; }
.b-blog-article__img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: var(--radius); background: var(--c-surface); }
.b-blog-article__body { display: grid; gap: 16px; margin-top: 8px; }
.b-blog-article__p { font-size: 18px; line-height: 1.6; color: var(--c-ink); }
`,
};

// ---------- 10. people.reviews: отзывы (заготовки) ----------

const peopleReviews = {
  type: 'people.reviews',
  name: 'Отзывы гостей',
  category: 'catalog',
  keywords: ['отзывы', 'гости', 'мнения', 'люди'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    columns: '3',
    title: 'Отзывы гостей',
    lead: '',
    items: [
      { text: 'Текст отзыва', name: 'Имя гостя', role: 'Событие или компания' },
      { text: 'Текст отзыва', name: 'Имя гостя', role: 'Событие или компания' },
      { text: 'Текст отзыва', name: 'Имя гостя', role: 'Событие или компания' },
    ],
  }),
  fields: [
    titleField(),
    leadField(),
    colsField(),
    {
      key: 'items', label: 'Отзывы', type: 'list', itemLabel: 'Отзыв', max: 12,
      item: () => ({ text: 'Текст отзыва', name: 'Имя гостя', role: '' }),
      fields: [
        { key: 'text', label: 'Текст отзыва', type: 'textarea' },
        { key: 'name', label: 'Имя', type: 'text' },
        { key: 'role', label: 'Подпись: событие или компания', type: 'text' },
      ],
    },
  ],
  render(p, ctx) {
    const cards = arr(p.items).map((it, i) => `
      <li class="b-people-reviews__li">
        <figure class="card b-people-reviews__item">
          ${ctx.icon('quote', 'b-people-reviews__ico')}
          <blockquote class="b-people-reviews__quote"><p${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p></blockquote>
          <figcaption class="b-people-reviews__who">
            <b class="b-people-reviews__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</b>
            ${it.role || ctx.mode === 'edit' ? `<span class="t-small b-people-reviews__role"${ctx.edit(`items.${i}.role`)}>${ctx.esc(it.role)}</span>` : ''}
          </figcaption>
        </figure>
      </li>`).join('');
    return `${head(p, ctx, 'b-people-reviews')}
      <ul class="grid grid--${cols(p)} b-people-reviews__list">${cards}</ul>`;
  },
  css: narrowCss('b-people-reviews', 'b-people-reviews__list') + `
.b-people-reviews__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-people-reviews__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-people-reviews__head { margin-left: auto; }
.b-people-reviews__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-people-reviews__lead { max-width: 640px; }
.b-people-reviews__li { display: flex; min-width: 0; }
.b-people-reviews__item { display: flex; flex-direction: column; gap: 16px; flex: 1 1 auto; margin: 0; }
.b-people-reviews__ico { font-size: 28px; color: var(--c-accent); }
.b-people-reviews__quote { margin: 0; flex: 1 1 auto; }
.b-people-reviews__quote p { color: var(--c-ink); font-size: 16px; line-height: 1.6; }
.b-people-reviews__who { display: grid; gap: 4px; }
.b-people-reviews__name { font-family: var(--font-head); color: var(--c-ink); }
.b-people-reviews__role { color: var(--c-soft); }
@media (max-width: 767px) {
  .b-people-reviews__head { margin-bottom: 24px; }
}
`,
};

// ---------- 11. people.team: команда (заготовки) ----------

const peopleTeam = {
  type: 'people.team',
  name: 'Команда',
  category: 'catalog',
  keywords: ['команда', 'люди', 'сотрудники', 'о нас'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    columns: '3',
    title: 'Команда',
    lead: '',
    items: [
      { img: '', name: 'Имя сотрудника', role: 'Должность', text: 'Короткое описание роли' },
      { img: '', name: 'Имя сотрудника', role: 'Должность', text: 'Короткое описание роли' },
      { img: '', name: 'Имя сотрудника', role: 'Должность', text: 'Короткое описание роли' },
    ],
  }),
  fields: [
    titleField(),
    leadField(),
    colsField(),
    {
      key: 'items', label: 'Люди', type: 'list', itemLabel: 'Человек', max: 12,
      item: () => ({ img: '', name: 'Имя сотрудника', role: 'Должность', text: '' }),
      fields: [
        imageField('Фото'),
        { key: 'name', label: 'Имя', type: 'text' },
        { key: 'role', label: 'Должность', type: 'text' },
        { key: 'text', label: 'Описание', type: 'textarea' },
      ],
    },
  ],
  render(p, ctx) {
    const cards = arr(p.items).map((it, i) => `
      <li class="card b-people-team__item">
        ${media(ctx, it.img, 'b-people-team__photo', 'user')}
        <div class="b-people-team__body">
          ${it.name || ctx.mode === 'edit' ? `<h3 class="t-h4 b-people-team__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</h3>` : ''}
          ${it.role || ctx.mode === 'edit' ? `<p class="t-eyebrow b-people-team__role"${ctx.edit(`items.${i}.role`)}>${ctx.esc(it.role)}</p>` : ''}
          ${it.text ? `<p class="t-small b-people-team__text"${ctx.edit(`items.${i}.text`)}>${ctx.esc(it.text)}</p>` : ''}
        </div>
      </li>`).join('');
    return `${head(p, ctx, 'b-people-team')}
      <ul class="grid grid--${cols(p)} b-people-team__list">${cards}</ul>`;
  },
  css: narrowCss('b-people-team', 'b-people-team__list') + `
.b-people-team__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 40px; }
.blk--a-center .b-people-team__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-people-team__head { margin-left: auto; }
.b-people-team__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-people-team__lead { max-width: 640px; }
.b-people-team__item { display: flex; flex-direction: column; padding: 0; overflow: hidden; }
.b-people-team__photo { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; background: var(--c-surface); }
.b-people-team__photo--empty { display: grid; place-items: center; color: var(--c-soft); font-size: 48px; border-bottom: 1px solid var(--c-line); }
.b-people-team__body { display: grid; gap: 8px; padding: 24px; }
.b-people-team__name { font-family: var(--font-head); color: var(--c-ink); }
.b-people-team__role { color: var(--c-soft); }
.b-people-team__text { color: var(--c-soft); }
@media (max-width: 767px) {
  .b-people-team__head { margin-bottom: 24px; }
  .b-people-team__body { padding: 16px; }
}
`,
};

// ---------- 12. people.logos: клиенты (названия, без логотипов) ----------

const peopleLogos = {
  type: 'people.logos',
  name: 'Клиенты',
  category: 'catalog',
  keywords: ['клиенты', 'логотипы', 'партнёры', 'компании'],
  boxDefaults: { anim: 'up' },
  defaults: () => ({
    title: 'Клиенты',
    lead: '',
    items: CLIENTS.map((name) => ({ name, href: '' })),
  }),
  fields: [
    titleField(),
    leadField(),
    {
      key: 'items', label: 'Клиенты', type: 'list', itemLabel: 'Клиент', max: 24,
      item: () => ({ name: 'Название компании', href: '' }),
      fields: [
        { key: 'name', label: 'Название', type: 'text', hint: 'Пока без логотипов: название выводится текстом' },
        { key: 'href', label: 'Ссылка на сайт', type: 'link' },
      ],
    },
  ],
  render(p, ctx) {
    const chips = arr(p.items).map((it, i) => {
      const inner = `<span class="b-people-logos__name"${ctx.edit(`items.${i}.name`)}>${ctx.esc(it.name)}</span>`;
      return `<li class="b-people-logos__item">${it.href ? `<a class="b-people-logos__link"${ctx.link(it.href)}>${inner}</a>` : inner}</li>`;
    }).join('');
    return `${head(p, ctx, 'b-people-logos')}
      <ul class="b-people-logos__list">${chips}</ul>`;
  },
  css: `
.b-people-logos__head { display: grid; gap: 16px; max-width: 880px; margin-bottom: 32px; }
.blk--a-center .b-people-logos__head { margin-left: auto; margin-right: auto; }
.blk--a-right .b-people-logos__head { margin-left: auto; }
.b-people-logos__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-people-logos__lead { max-width: 640px; }
.b-people-logos__list { display: flex; flex-wrap: wrap; gap: 16px; }
.blk--a-center .b-people-logos__list { justify-content: center; }
.blk--a-right .b-people-logos__list { justify-content: flex-end; }
.b-people-logos__item { padding: 12px 20px; border: 1px solid var(--c-line); border-radius: var(--radius-btn); background: var(--card-bg, var(--c-surface)); }
.b-people-logos__name { font-family: var(--font-head); font-size: 18px; color: var(--c-ink); }
.b-people-logos__link { text-decoration: none; }
.b-people-logos__link:hover .b-people-logos__name { text-decoration: underline; text-underline-offset: 4px; }
@media (max-width: 767px) {
  .b-people-logos__head { margin-bottom: 24px; }
  .b-people-logos__list { gap: 12px; }
}
`,
};

// ---------- поведения (самодостаточные: переносятся на сайт исходным текстом) ----------

export const behaviors = {
  // вкладки: показывается одна панель, у кнопки — is-active и aria-selected
  catalogTabs(root) {
    var tabs = root.querySelectorAll('[data-tab]');
    var panels = root.querySelectorAll('[data-panel]');
    function show(n) {
      for (var i = 0; i < tabs.length; i++) {
        var on = i === n;
        tabs[i].classList.toggle('is-active', on);
        tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      for (var j = 0; j < panels.length; j++) panels[j].hidden = j !== n;
    }
    for (var k = 0; k < tabs.length; k++) {
      tabs[k].addEventListener('click', (function (n) { return function () { show(n); }; })(k));
      // с клавиатуры: Enter и пробел, только когда фокус на самой вкладке (не в тексте правки)
      tabs[k].addEventListener('keydown', (function (n) { return function (e) {
        if (e.target !== tabs[n]) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n); }
      }; })(k));
    }
  },

  // калькулятор: данные для полей — в data-calc (JSON), расчёт — из shared/calc.js
  async catalogCalc(root, api) {
    var cfg = {};
    try { cfg = JSON.parse(root.getAttribute('data-calc') || '{}'); } catch (e) { cfg = {}; }
    var lim = cfg.limits || { guests: { min: 4, max: 300 }, hours: { min: 2, max: 8 } };
    var minHours = cfg.minHours || 2;
    var mod = await api.load('../shared/calc.js');
    var typeSel = root.querySelector('[name="type"]');
    var guestsIn = root.querySelector('[name="guests"]');
    var hoursIn = root.querySelector('[name="hours"]');
    var progSel = root.querySelector('[name="program"]');
    function pick(el, min, max, fallback) {
      var v = Math.round(Number(el.value));
      if (el.value === '' || !isFinite(v)) v = fallback;
      return Math.max(min, Math.min(max, v));
    }
    function out(name) { return root.querySelector('[data-out="' + name + '"]'); }
    function fill(name, text) { var el = out(name); if (el) el.textContent = text; }
    function run() {
      var guests = pick(guestsIn, lim.guests.min, lim.guests.max, 20);
      var hours = pick(hoursIn, minHours, lim.hours.max, minHours);
      guestsIn.value = guests;
      hoursIn.value = hours;
      var r = mod.estimate({ type: typeSel.value, guests: guests, hours: hours, program: progSel.value });
      fill('name', r.tariff.name);
      fill('from', r.fromText);
      fill('zones', r.zones + ' ' + mod.plural(r.zones, 'игровая зона', 'игровые зоны', 'игровых зон'));
      fill('summary', r.summary);
      var ul = out('includes');
      ul.innerHTML = '';
      r.includes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
      var nl = out('notes');
      nl.innerHTML = '';
      r.notes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; nl.appendChild(li); });
      nl.hidden = !r.notes.length;
      out('cta').setAttribute('href', r.messageUrl);
    }
    root.addEventListener('input', run);
    root.addEventListener('change', run);
    run();
  },
};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [
  cardsGrid,
  cardsTabs,
  cardsList,
  shopProducts,
  pricePlans,
  priceTable,
  priceCalc,
  blogFeed,
  blogArticle,
  peopleReviews,
  peopleTeam,
  peopleLogos,
];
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
