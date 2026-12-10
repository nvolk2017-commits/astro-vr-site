// Пак «nav»: шапки, меню, полоса якорей и подвалы. Договор блока — dev/BLOCKS_GUIDE.md.
import { BRAND, NAV } from '../../shared/data.js';

const KINDS = [
  ['primary', 'Основная'],
  ['outline', 'Контурная'],
  ['ghost', 'Текстовая'],
];
const TARGETS = [
  ['', 'В этом окне'],
  ['_blank', 'В новом окне'],
];

const navLinks = () => NAV.map(([id, label]) => ({ label, href: `#${id}` }));
const legalLinks = () => BRAND.legal.map(([label, href]) => ({ label, href, target: '' }));

// Текстовый слот: в режиме правки пустой элемент остаётся (подсказка через data-ph), в предпросмотре пропускается.
function slot(tag, cls, value, ctx, path, ph) {
  const v = String(value ?? '');
  if (!v && ctx.mode !== 'edit') return '';
  return `<${tag} class="${cls}" data-ph="${ctx.esc(ph)}"${ctx.edit(path)}>${ctx.esc(v)}</${tag}>`;
}

const linkListField = (key, label, max = 8) => ({
  key, label, type: 'list', itemLabel: 'Пункт', max,
  item: () => ({ label: 'Пункт', href: '', target: '' }),
  fields: [
    { key: 'label', label: 'Текст', type: 'text' },
    { key: 'href', label: 'Ссылка', type: 'link', hint: '#якорь, tel:, https://… или страница' },
    { key: 'target', label: 'Открывать', type: 'select', options: TARGETS },
  ],
});

const linkItems = (list, ctx, path, cls) => (Array.isArray(list) ? list : [])
  .map((l, i) => (l && (l.label || ctx.mode === 'edit')
    ? `<a class="${cls}"${ctx.link(l.href ? { href: l.href, target: l.target || '' } : '')}${ctx.edit(`${path}.${i}.label`)} data-ph="Пункт">${ctx.esc(l.label || '')}</a>`
    : ''))
  .join('');

// 1. Шапка: логотип, пункты, телефон, кнопка; липкая; на телефоне сворачивается в кнопку меню.
const bar = {
  type: 'nav.bar',
  name: 'Шапка сайта',
  category: 'nav',
  keywords: ['шапка', 'меню', 'навигация', 'header', 'логотип'],
  boxDefaults: { padTop: 0, padBottom: 0, width: 'wide', anim: 'none' },
  defaults: () => ({
    logo: 'ASTRO VR',
    logoImage: '',
    logoHref: 'index.html',
    links: navLinks(),
    phone: BRAND.phone,
    phoneHref: BRAND.phoneHref,
    cta: { text: 'Рассчитать', href: '#calc' },
    sticky: true,
    activeSection: true,
  }),
  fields: [
    { key: 'logo', label: 'Название', type: 'text' },
    { key: 'logoImage', label: 'Логотип-картинка', type: 'image', hint: 'Если выбрана, вместо названия' },
    { key: 'logoHref', label: 'Ссылка логотипа', type: 'link' },
    linkListField('links', 'Пункты меню', 8),
    { key: 'phone', label: 'Телефон', type: 'text' },
    { key: 'phoneHref', label: 'Ссылка телефона', type: 'link', hint: 'tel:+79260270026' },
    { key: 'cta.text', label: 'Текст кнопки', type: 'text' },
    { key: 'cta.href', label: 'Ссылка кнопки', type: 'link' },
    { key: 'sticky', label: 'Закреплять шапку при прокрутке', type: 'toggle' },
    { key: 'activeSection', label: 'Подсвечивать текущий раздел', type: 'toggle', hint: 'Пункт меню с якорем подсвечивается, пока его раздел на экране' },
  ],
  render(p, ctx) {
    const id = ctx.id || 'nav';
    const logo = p.logoImage
      ? `<img class="b-nav-bar__logo-img" src="${ctx.esc(ctx.url(p.logoImage))}" alt="${ctx.esc(p.logo || '')}">`
      : slot('span', 'b-nav-bar__logo', p.logo, ctx, 'logo', 'Название');
    const brand = logo ? `<a class="b-nav-bar__brand"${ctx.link(p.logoHref || '')}>${logo}</a>` : '';
    const links = linkItems(p.links, ctx, 'links', 'b-nav-bar__link');
    const phone = p.phone || ctx.mode === 'edit'
      ? `<a class="b-nav-bar__phone"${ctx.link(p.phoneHref || '')}${ctx.edit('phone')} data-ph="Телефон">${ctx.esc(p.phone || '')}</a>`
      : '';
    const cta = p.cta || {};
    const ctaHtml = cta.text || ctx.mode === 'edit' ? ctx.button({ text: cta.text, href: cta.href, kind: 'primary', target: '' }, 'cta') : '';
    const sticky = p.sticky !== false;
    const hl = p.activeSection === true ? ' data-hl="1"' : '';
    return `<div class="b-nav-bar__bar${sticky ? ' b-nav-bar__bar--sticky' : ''}" data-rt="navMenu"${hl}>
      ${brand}
      <button class="b-nav-bar__toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="${ctx.esc(id)}-menu" aria-label="Открыть меню">${ctx.icon('menu')}</button>
      <nav class="b-nav-bar__menu" id="${ctx.esc(id)}-menu" data-nav-panel aria-label="Главное меню">
        <div class="b-nav-bar__links">${links}</div>
        ${phone}
        ${ctaHtml}
      </nav>
    </div>`;
  },
  css: `
:where(.blk):has(> .blk__inner > .b-nav-bar__bar--sticky) { position: sticky; top: 0; z-index: 60; }
.b-nav-bar__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 24px; min-height: 72px; max-width: 100%; padding: 16px 0; }
.b-nav-bar__bar--sticky { border-bottom: 1px solid var(--c-line); background: var(--blk-bg, var(--c-bg)); }
.b-nav-bar__link.is-active { color: var(--c-accent); text-decoration: underline; text-underline-offset: 4px; }
.b-nav-bar__brand { display: inline-flex; align-items: center; min-width: 0; color: var(--c-ink); text-decoration: none; font-family: var(--font-head); font-size: 20px; font-weight: 700; line-height: 1.2; }
.b-nav-bar__logo-img { display: block; height: 32px; width: auto; max-width: 100%; }
.b-nav-bar__toggle { display: none; flex: none; align-items: center; justify-content: center; width: 48px; height: 48px; margin-left: auto; border: 1px solid var(--c-line); border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink); font-size: 22px; cursor: pointer; }
.b-nav-bar__menu { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 16px 24px; margin-left: auto; }
.b-nav-bar__links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 24px; }
.b-nav-bar__link { color: var(--c-ink); text-decoration: none; font-size: 15px; font-weight: 500; line-height: 1.4; }
.b-nav-bar__link:hover { text-decoration: underline; text-underline-offset: 4px; }
.b-nav-bar__phone { color: var(--c-ink); text-decoration: none; font-size: 15px; font-weight: 600; white-space: nowrap; }
.b-nav-bar__menu .btn { min-height: 40px; padding: 8px 16px; font-size: 15px; }
.b-nav-bar [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
/* уже 1280 полное меню не помещается в строку (на 768–1024 шапка вырастала в два-три ряда) — показываем кнопку меню */
@media (max-width: 1279px) {
  .b-nav-bar__toggle { display: inline-flex; }
  .b-nav-bar__menu { display: none; order: 3; flex-basis: 100%; width: 100%; flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 16px; margin-left: 0; padding-bottom: 16px; }
  .b-nav-bar__menu.is-open { display: flex; }
  .b-nav-bar__links { flex-direction: column; gap: 12px; }
  .b-nav-bar__link { font-size: 17px; }
  .b-nav-bar__menu .btn { width: 100%; }
}
`,
};

// 2. Кнопка-меню с выезжающей панелью (панель справа, поверх страницы).
const burger = {
  type: 'nav.burger',
  name: 'Меню с выезжающей панелью',
  category: 'nav',
  keywords: ['меню', 'бургер', 'панель', 'навигация', 'кнопка меню'],
  boxDefaults: { padTop: 0, padBottom: 0, width: 'wide', anim: 'none' },
  defaults: () => ({
    logo: 'ASTRO VR',
    logoHref: 'index.html',
    buttonText: 'Меню',
    links: navLinks(),
    phone: BRAND.phone,
    phoneHref: BRAND.phoneHref,
    cta: { text: 'Рассчитать', href: '#calc' },
    sticky: true,
  }),
  fields: [
    { key: 'logo', label: 'Название', type: 'text' },
    { key: 'logoHref', label: 'Ссылка логотипа', type: 'link' },
    { key: 'buttonText', label: 'Текст кнопки меню', type: 'text', hint: 'Можно оставить пустым: останется только значок' },
    linkListField('links', 'Пункты меню', 10),
    { key: 'phone', label: 'Телефон', type: 'text' },
    { key: 'phoneHref', label: 'Ссылка телефона', type: 'link', hint: 'tel:+79260270026' },
    { key: 'cta.text', label: 'Текст кнопки', type: 'text' },
    { key: 'cta.href', label: 'Ссылка кнопки', type: 'link' },
    { key: 'sticky', label: 'Закреплять кнопку при прокрутке', type: 'toggle' },
  ],
  render(p, ctx) {
    const id = ctx.id || 'burger';
    const brand = p.logo ? `<a class="b-nav-burger__brand"${ctx.link(p.logoHref || '')}>${slot('span', 'b-nav-burger__logo', p.logo, ctx, 'logo', 'Название')}</a>` : '';
    const links = linkItems(p.links, ctx, 'links', 'b-nav-burger__link');
    const phone = p.phone || ctx.mode === 'edit'
      ? `<a class="b-nav-burger__phone"${ctx.link(p.phoneHref || '')}${ctx.edit('phone')} data-ph="Телефон">${ctx.esc(p.phone || '')}</a>`
      : '';
    const cta = p.cta || {};
    const ctaHtml = cta.text || ctx.mode === 'edit' ? ctx.button({ text: cta.text, href: cta.href, kind: 'primary', target: '' }, 'cta') : '';
    const label = p.buttonText ? `<span class="b-nav-burger__label"${ctx.edit('buttonText')} data-ph="Меню">${ctx.esc(p.buttonText)}</span>` : '';
    const sticky = p.sticky !== false;
    return `<div class="b-nav-burger__wrap" data-rt="navMenu">
      <div class="b-nav-burger__bar${sticky ? ' b-nav-burger__bar--sticky' : ''}">
        ${brand}
        <button class="b-nav-burger__toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="${ctx.esc(id)}-drawer" aria-label="${ctx.esc(p.buttonText || 'Меню')}">${ctx.icon('menu', 'b-nav-burger__ico')}${label}</button>
      </div>
      <div class="b-nav-burger__back" data-nav-back></div>
      <aside class="b-nav-burger__drawer" id="${ctx.esc(id)}-drawer" data-nav-panel aria-label="Меню">
        <button class="b-nav-burger__close" type="button" data-nav-close aria-label="Закрыть меню">${ctx.icon('x')}</button>
        <nav class="b-nav-burger__links" aria-label="Разделы">${links}</nav>
        ${phone}
        ${ctaHtml}
      </aside>
    </div>`;
  },
  css: `
.blk:has(.b-nav-burger__wrap) { z-index: 60; }
.blk:has(> .blk__inner > .b-nav-burger__wrap > .b-nav-burger__bar--sticky) { position: sticky; top: 0; background: var(--blk-bg, var(--c-bg)); }
.b-nav-burger__bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 72px; padding: 16px 0; }
.b-nav-burger__bar--sticky { border-bottom: 1px solid var(--c-line); }
.b-nav-burger__brand { display: inline-flex; align-items: center; min-width: 0; color: var(--c-ink); text-decoration: none; font-family: var(--font-head); font-size: 20px; font-weight: 700; line-height: 1.2; }
.b-nav-burger__toggle { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; margin-left: auto; padding: 8px 16px; border: 1px solid var(--c-line); border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.b-nav-burger__ico { font-size: 20px; }
.b-nav-burger__back { position: fixed; inset: 0; z-index: 60; background: color-mix(in srgb, var(--c-bg) 60%, transparent); opacity: 0; visibility: hidden; transition: opacity 0.3s ease, visibility 0.3s ease; }
.b-nav-burger__back.is-open { opacity: 1; visibility: visible; }
.b-nav-burger__drawer { position: fixed; top: 0; right: 0; bottom: 0; z-index: 61; width: min(360px, 100vw); display: flex; flex-direction: column; gap: 24px; padding: 24px; overflow-y: auto; background: var(--c-surface); color: var(--c-ink); border-left: 1px solid var(--c-line); transform: translateX(100%); visibility: hidden; transition: transform 0.3s ease, visibility 0.3s ease; }
.b-nav-burger__drawer.is-open { transform: none; visibility: visible; }
.b-nav-burger__close { align-self: flex-end; display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border: 1px solid var(--c-line); border-radius: var(--radius-btn); background: transparent; color: var(--c-ink); font-size: 22px; cursor: pointer; }
.b-nav-burger__links { display: grid; gap: 0; }
.b-nav-burger__link { display: block; padding: 12px 0; border-bottom: 1px solid var(--c-line); color: var(--c-ink); text-decoration: none; font-family: var(--font-head); font-size: 22px; line-height: 1.3; }
.b-nav-burger__phone { color: var(--c-ink); text-decoration: none; font-size: 16px; font-weight: 600; }
.b-nav-burger__drawer .btn { width: 100%; }
.b-nav-burger [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (prefers-reduced-motion: reduce) {
  .b-nav-burger__drawer, .b-nav-burger__back { transition: none; }
}
`,
};

// 3. Полоса якорей: ссылки на разделы страницы, активный раздел подсвечивается при прокрутке.
const anchors = {
  type: 'nav.anchors',
  name: 'Полоса якорей',
  category: 'nav',
  keywords: ['якоря', 'разделы', 'меню', 'навигация', 'полоса'],
  boxDefaults: { padTop: 24, padBottom: 24, width: 'container', anim: 'none' },
  defaults: () => ({
    items: navLinks(),
  }),
  fields: [
    {
      key: 'items', label: 'Разделы', type: 'list', itemLabel: 'Раздел', max: 12,
      item: () => ({ label: 'Раздел', href: '#' }),
      fields: [
        { key: 'label', label: 'Текст', type: 'text' },
        { key: 'href', label: 'Якорь', type: 'link', hint: 'Например #prices. Якорь раздела задаётся в его настройках' },
      ],
    },
  ],
  render(p, ctx) {
    const items = (Array.isArray(p.items) ? p.items : [])
      .map((it, i) => (it && (it.label || ctx.mode === 'edit')
        ? `<li class="b-nav-anchors__item"><a class="b-nav-anchors__link"${ctx.link(it.href || '')}${ctx.edit(`items.${i}.label`)} data-ph="Раздел">${ctx.esc(it.label || '')}</a></li>`
        : ''))
      .join('');
    return `<nav class="b-nav-anchors__strip" aria-label="Разделы страницы" data-rt="navAnchors"><ul class="b-nav-anchors__list">${items}</ul></nav>`;
  },
  css: `
.b-nav-anchors__list { display: flex; flex-wrap: wrap; gap: 8px; }
.blk--a-center .b-nav-anchors__list { justify-content: center; }
.blk--a-right .b-nav-anchors__list { justify-content: flex-end; }
.b-nav-anchors__item { display: flex; min-width: 0; }
.b-nav-anchors__link { display: inline-flex; align-items: center; min-height: 40px; padding: 8px 16px; border: 1px solid var(--c-line); border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-ink); text-decoration: none; font-size: 15px; font-weight: 500; line-height: 1.3; white-space: nowrap; }
.b-nav-anchors__link:hover { border-color: var(--c-ink); }
.b-nav-anchors__link.is-active { background: var(--c-accent); color: var(--c-on-accent); border-color: transparent; }
.b-nav-anchors [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-nav-anchors__strip .b-nav-anchors__list { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; scrollbar-width: none; padding-bottom: 4px; }
  .b-nav-anchors__strip .b-nav-anchors__list::-webkit-scrollbar { display: none; }
}
`,
};

// 4. Подвал простой: логотип и текст слева, документы, копирайт.
const footerSimple = {
  type: 'footer.simple',
  name: 'Подвал простой',
  category: 'nav',
  keywords: ['подвал', 'футер', 'footer', 'копирайт', 'документы'],
  boxDefaults: { padTop: 48, padBottom: 48, width: 'container', anim: 'none' },
  defaults: () => ({
    logo: 'ASTRO VR',
    text: BRAND.about,
    links: legalLinks(),
    copyright: BRAND.copyright,
  }),
  fields: [
    { key: 'logo', label: 'Название', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    linkListField('links', 'Ссылки внизу', 6),
    { key: 'copyright', label: 'Копирайт', type: 'text' },
  ],
  render(p, ctx) {
    const brand = slot('p', 'b-footer-simple__logo', p.logo, ctx, 'logo', 'Название');
    const text = slot('p', 't-small b-footer-simple__text', p.text, ctx, 'text', 'Текст о компании');
    const links = linkItems(p.links, ctx, 'links', 'b-footer-simple__link');
    const copy = slot('p', 't-small b-footer-simple__copy', p.copyright, ctx, 'copyright', 'Копирайт');
    return `<div class="b-footer-simple__row">
      <div class="b-footer-simple__brand">${brand}${text}</div>
      ${links ? `<nav class="b-footer-simple__links" aria-label="Документы">${links}</nav>` : ''}
      ${copy}
    </div>`;
  },
  css: `
.b-footer-simple__row { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 24px 40px; }
.b-footer-simple__brand { display: grid; gap: 8px; max-width: 420px; min-width: 0; }
.b-footer-simple__logo { font-family: var(--font-head); font-size: 20px; font-weight: 700; color: var(--c-ink); }
.b-footer-simple__text { color: var(--c-soft); }
.b-footer-simple__links { display: flex; flex-wrap: wrap; gap: 8px 24px; }
.b-footer-simple__link { color: var(--c-ink); text-decoration: none; font-size: 15px; }
.b-footer-simple__link:hover { text-decoration: underline; text-underline-offset: 4px; }
.b-footer-simple__copy { color: var(--c-soft); }
.b-footer-simple [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-footer-simple__row { flex-direction: column; }
}
`,
};

// 5. Подвал с колонками: бренд и несколько колонок ссылок.
const footerColumns = {
  type: 'footer.columns',
  name: 'Подвал с колонками',
  category: 'nav',
  keywords: ['подвал', 'футер', 'колонки', 'footer', 'ссылки', 'карта сайта'],
  boxDefaults: { padTop: 64, padBottom: 32, width: 'container', anim: 'none' },
  defaults: () => ({
    brandName: 'ASTRO VR',
    brandText: BRAND.about,
    columns: [
      { title: 'Разделы', links: navLinks() },
      { title: 'Документы', links: legalLinks() },
      {
        title: 'Контакты',
        links: [
          { label: BRAND.phone, href: BRAND.phoneHref, target: '' },
          { label: 'Telegram', href: BRAND.telegram, target: '_blank' },
          { label: 'Max', href: BRAND.max, target: '_blank' },
        ],
      },
    ],
    copyright: BRAND.copyright,
  }),
  fields: [
    { key: 'brandName', label: 'Название', type: 'text' },
    { key: 'brandText', label: 'Текст о компании', type: 'textarea' },
    {
      key: 'columns', label: 'Колонки', type: 'list', itemLabel: 'Колонка', max: 6,
      item: () => ({ title: 'Колонка', links: [] }),
      fields: [
        { key: 'title', label: 'Заголовок колонки', type: 'text' },
        linkListField('links', 'Ссылки колонки', 8),
      ],
    },
    { key: 'copyright', label: 'Копирайт', type: 'text' },
  ],
  render(p, ctx) {
    const cols = (Array.isArray(p.columns) ? p.columns : [])
      .map((c, i) => {
        if (!c || (!c.title && !(c.links || []).length && ctx.mode !== 'edit')) return '';
        const title = slot('h3', 'b-footer-columns__title', c.title, ctx, `columns.${i}.title`, 'Заголовок колонки');
        const links = linkItems(c.links, ctx, `columns.${i}.links`, 'b-footer-columns__link');
        return `<div class="b-footer-columns__col">${title}${links ? `<nav class="b-footer-columns__links" aria-label="${ctx.esc(c.title || 'Ссылки')}">${links}</nav>` : ''}</div>`;
      })
      .join('');
    const brand = `<div class="b-footer-columns__col b-footer-columns__col--brand">
      ${slot('p', 'b-footer-columns__logo', p.brandName, ctx, 'brandName', 'Название')}
      ${slot('p', 't-small b-footer-columns__text', p.brandText, ctx, 'brandText', 'Текст о компании')}
    </div>`;
    const copy = slot('p', 't-small b-footer-columns__copy', p.copyright, ctx, 'copyright', 'Копирайт');
    return `<div class="b-footer-columns__grid">${brand}${cols}</div>
      ${copy ? `<div class="b-footer-columns__bottom">${copy}</div>` : ''}`;
  },
  css: `
.b-footer-columns__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 40px 32px; }
.b-footer-columns__col { display: grid; gap: 16px; align-content: start; min-width: 0; }
.b-footer-columns__col--brand { gap: 12px; }
.b-footer-columns__logo { font-family: var(--font-head); font-size: 20px; font-weight: 700; color: var(--c-ink); }
.b-footer-columns__text { color: var(--c-soft); max-width: 360px; }
.b-footer-columns__title { font-family: var(--font-body); font-size: 14px; font-weight: 600; color: var(--c-soft); }
.b-footer-columns__links { display: grid; gap: 12px; }
.b-footer-columns__link { color: var(--c-ink); text-decoration: none; font-size: 15px; line-height: 1.4; }
.b-footer-columns__link:hover { text-decoration: underline; text-underline-offset: 4px; }
.b-footer-columns__bottom { margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--c-line); }
.b-footer-columns__copy { color: var(--c-soft); }
.b-footer-columns [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-footer-columns__grid { grid-template-columns: minmax(0, 1fr); gap: 32px; }
}
`,
};

// 6. Подвал с контактами: телефон, мессенджеры, город, сайт.
const footerContacts = {
  type: 'footer.contacts',
  name: 'Подвал с контактами',
  category: 'nav',
  keywords: ['контакты', 'подвал', 'телефон', 'telegram', 'адрес', 'footer'],
  boxDefaults: { padTop: 64, padBottom: 48, width: 'container', anim: 'none' },
  defaults: () => ({
    title: 'Контакты',
    text: 'Ответим на вопросы и подготовим расчёт выезда.',
    items: [
      { icon: 'phone', label: 'Телефон', value: BRAND.phone, href: BRAND.phoneHref },
      { icon: 'send', label: 'Telegram', value: BRAND.telegram.replace('https://t.me/', '@'), href: BRAND.telegram },
      { icon: 'message-circle', label: 'Max', value: 'Написать в Max', href: BRAND.max },
      { icon: 'map-pin', label: 'Город', value: BRAND.city, href: '' },
      { icon: 'external-link', label: 'Сайт', value: BRAND.site.replace(/^https?:\/\//, ''), href: BRAND.site },
    ],
    copyright: BRAND.copyright,
  }),
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    {
      key: 'items', label: 'Контакты', type: 'list', itemLabel: 'Контакт', max: 8,
      item: () => ({ icon: 'phone', label: 'Контакт', value: '', href: '' }),
      fields: [
        { key: 'icon', label: 'Значок', type: 'icon' },
        { key: 'label', label: 'Подпись', type: 'text' },
        { key: 'value', label: 'Значение', type: 'text' },
        { key: 'href', label: 'Ссылка', type: 'link', hint: 'Можно оставить пустой' },
      ],
    },
    { key: 'copyright', label: 'Копирайт', type: 'text' },
  ],
  render(p, ctx) {
    const items = (Array.isArray(p.items) ? p.items : [])
      .map((it, i) => {
        if (!it || (!it.value && ctx.mode !== 'edit')) return '';
        const inner = `${it.icon ? ctx.icon(it.icon, 'b-footer-contacts__ico') : ''}
          <span class="b-footer-contacts__text">
            <span class="t-small b-footer-contacts__label"${ctx.edit(`items.${i}.label`)} data-ph="Подпись">${ctx.esc(it.label || '')}</span>
            <span class="b-footer-contacts__value"${ctx.edit(`items.${i}.value`)} data-ph="Значение">${ctx.esc(it.value || '')}</span>
          </span>`;
        return it.href
          ? `<li class="b-footer-contacts__li"><a class="b-footer-contacts__item"${ctx.link(it.href)}>${inner}</a></li>`
          : `<li class="b-footer-contacts__li"><div class="b-footer-contacts__item">${inner}</div></li>`;
      })
      .join('');
    const copy = slot('p', 't-small b-footer-contacts__copy', p.copyright, ctx, 'copyright', 'Копирайт');
    return `<div class="b-footer-contacts__head">
        ${slot('h2', 't-h3 b-footer-contacts__title', p.title, ctx, 'title', 'Заголовок')}
        ${slot('p', 't-lead b-footer-contacts__lead', p.text, ctx, 'text', 'Текст')}
      </div>
      ${items ? `<ul class="b-footer-contacts__list">${items}</ul>` : ''}
      ${copy}`;
  },
  css: `
.b-footer-contacts__head { display: grid; gap: 12px; max-width: 640px; }
.b-footer-contacts__title { font-family: var(--font-head); color: var(--c-ink); }
.b-footer-contacts__lead { color: var(--c-soft); }
.b-footer-contacts__list { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-top: 32px; }
.b-footer-contacts__item { display: flex; gap: 12px; align-items: flex-start; height: 100%; padding: 16px; border: var(--border); border-radius: var(--radius); background: var(--card-bg, var(--c-surface)); box-shadow: var(--shadow); color: var(--c-ink); text-decoration: none; min-width: 0; }
a.b-footer-contacts__item:hover { text-decoration: underline; text-underline-offset: 4px; }
.b-footer-contacts__ico { flex: none; margin-top: 2px; font-size: 22px; color: var(--c-accent); }
.b-footer-contacts__text { display: grid; gap: 4px; min-width: 0; }
.b-footer-contacts__label { color: var(--c-soft); }
.b-footer-contacts__value { font-size: 16px; font-weight: 600; line-height: 1.4; overflow-wrap: break-word; }
.b-footer-contacts__copy { margin-top: 40px; color: var(--c-soft); }
.b-footer-contacts [data-edit]:empty::before { content: attr(data-ph); opacity: 0.45; }
@media (max-width: 767px) {
  .b-footer-contacts__list { grid-template-columns: minmax(0, 1fr); margin-top: 24px; }
}
`,
};

// Поведения: меню (шапка и панель), подсветка раздела в полосе якорей.
export const behaviors = {
  navMenu(root, api) {
    // подсветка текущего раздела: пункт с якорем #id подсвечивается, пока раздел с этим id на экране
    if (root.getAttribute('data-hl') === '1' && api.mode !== 'edit' && 'IntersectionObserver' in window) {
      const pairs = [];
      root.querySelectorAll('a[href^="#"]').forEach((a) => {
        const t = document.getElementById(a.getAttribute('href').slice(1));
        if (t) pairs.push({ a: a, t: t });
      });
      if (pairs.length) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            pairs.forEach((x) => {
              const on = x.t === e.target;
              x.a.classList.toggle('is-active', on);
              if (on) x.a.setAttribute('aria-current', 'true');
              else x.a.removeAttribute('aria-current');
            });
          });
        }, { rootMargin: '-40% 0px -55% 0px' });
        pairs.forEach((x) => io.observe(x.t));
      }
    }
    const btn = root.querySelector('[data-nav-toggle]');
    const panel = root.querySelector('[data-nav-panel]');
    if (!btn || !panel) return;
    const back = root.querySelector('[data-nav-back]');
    const close = root.querySelector('[data-nav-close]');
    const set = (open) => {
      panel.classList.toggle('is-open', open);
      if (back) back.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    btn.addEventListener('click', () => set(!panel.classList.contains('is-open')));
    if (close) close.addEventListener('click', () => set(false));
    if (back) back.addEventListener('click', () => set(false));
    panel.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('a[href]')) set(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') set(false);
    });
  },
  navAnchors(root, api) {
    if (api.mode === 'edit') return;
    if (!('IntersectionObserver' in window)) return;
    const pairs = [];
    root.querySelectorAll('a[href^="#"]').forEach((a) => {
      const t = document.getElementById(a.getAttribute('href').slice(1));
      if (t) pairs.push({ a: a, t: t });
    });
    if (!pairs.length) return;
    const mark = (id) => {
      pairs.forEach((x) => {
        const on = x.t.id === id;
        x.a.classList.toggle('is-active', on);
        if (on) x.a.setAttribute('aria-current', 'true');
        else x.a.removeAttribute('aria-current');
      });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) mark(e.target.id);
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    pairs.forEach((x) => io.observe(x.t));
  },
};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [bar, burger, anchors, footerSimple, footerColumns, footerContacts];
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
