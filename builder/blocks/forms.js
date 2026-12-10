// Пак «forms»: заявки, призывы к действию и контакты. Договор блока — dev/BLOCKS_GUIDE.md.
// Фон, отступы и ширину задаёт движок. Отправку формы делает движок (form[data-form]),
// адрес для заявок задаётся в настройках сайта (site.formAction).

import { BRAND } from '../../shared/data.js';

const PRIVACY_URL = BRAND.legal[1][1];
const INPUT_KINDS = [['text', 'Текст'], ['tel', 'Телефон'], ['email', 'Почта'], ['textarea', 'Длинный текст']];
const BUTTON_KINDS = [['primary', 'Основная'], ['outline', 'Контурная'], ['ghost', 'Текстовая']];
const ICON_OPTIONS = [
  ['send', 'Telegram'], ['message-circle', 'Сообщения'], ['globe', 'Сайт'], ['mail', 'Почта'],
  ['phone', 'Телефон'], ['instagram', 'Instagram'], ['youtube', 'YouTube'],
];

// Идентификатор для атрибутов for и id внутри блока.
function bid(ctx) {
  return 'fm' + String(ctx.id || 'x').replace(/[^\w-]/g, '');
}

// Имя поля для письма: только латиница, цифры, дефис и подчёркивание.
function safeKey(v, i) {
  return String(v || '').replace(/[^\w-]/g, '') || 'field' + (i + 1);
}

// Показывать ли элемент с текстом: есть текст или режим правки (чтобы его можно было тронуть на холсте).
function show(ctx, v) {
  return !!v || ctx.mode === 'edit';
}

// Текст элемента. Пустой текст в режиме правки заменяется подсказкой.
function ph(ctx, v, placeholder) {
  if (v) return ctx.esc(v);
  return ctx.mode === 'edit' ? ctx.esc(placeholder) : '';
}

// Текст кнопки: если пусто, всегда выводим запасной вариант.
function btnText(ctx, v, fallback) {
  return ctx.esc(v || fallback);
}

// Адрес только https (для iframe и внешних ссылок в блоках контактов).
function httpsUrl(v) {
  const s = String(v || '').trim();
  return /^https:\/\//i.test(s) ? s : '';
}

// Адрес без протокола для показа.
// Длинные служебные адреса (личная ссылка MAX) сокращаем до домена: показывать их целиком некрасиво.
function shortUrl(u) {
  const s = String(u || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
  return s.length > 32 ? s.split('/')[0] : s;
}

// Строка согласия с ссылкой на политику. cls — префикс классов блока.
function consentHtml(p, ctx, cls) {
  if (!p.consent) return '';
  const link = p.consentLinkText
    ? ` <a class="${cls}__consent-link"${ctx.link({ href: p.consentUrl || PRIVACY_URL, target: '_blank' })}>${ctx.esc(p.consentLinkText)}</a>`
    : '';
  return `<label class="${cls}__consent"><input class="${cls}__consent-check" type="checkbox" name="consent" value="yes" required><span${ctx.edit('consentText')}>${ph(ctx, p.consentText, 'Согласие на обработку данных')}</span>${link}</label>`;
}

// ---------- 1. Заявка: поля настраиваются списком ----------

const lead = {
  type: 'form.lead',
  name: 'Заявка на выезд: поля списком',
  category: 'forms',
  keywords: ['заявка', 'форма', 'контакт', 'записаться', 'поля', 'согласие'],
  defaults: () => ({
    title: 'Оставьте заявку на выезд',
    text: 'Напишите, когда нужен праздник или мероприятие и сколько будет гостей. Оператор уточнит детали и подберёт игры под возраст гостей.',
    inputs: [
      { label: 'Ваше имя', kind: 'text', key: 'name', required: true },
      { label: 'Телефон', kind: 'tel', key: 'phone', required: true },
      { label: 'Комментарий: дата, гости, площадка', kind: 'textarea', key: 'comment', required: false },
    ],
    submitText: 'Отправить заявку',
    consent: true,
    consentText: 'Согласен на обработку персональных данных',
    consentLinkText: 'Политика конфиденциальности',
    consentUrl: PRIVACY_URL,
  }),
  boxDefaults: { anim: 'up', padTop: 80, padBottom: 80 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст под заголовком', type: 'textarea' },
    {
      key: 'inputs', label: 'Поля формы', type: 'list', itemLabel: 'Поле', max: 8,
      item: () => ({ label: 'Подпись поля', kind: 'text', key: 'field', required: false }),
      fields: [
        { key: 'label', label: 'Подпись', type: 'text' },
        { key: 'kind', label: 'Тип поля', type: 'select', options: INPUT_KINDS },
        { key: 'key', label: 'Название в письме', type: 'text', hint: 'Латиница без пробелов: name, phone, comment' },
        { key: 'required', label: 'Обязательное поле', type: 'toggle' },
      ],
    },
    { key: 'submitText', label: 'Текст кнопки', type: 'text' },
    { key: 'consent', label: 'Согласие на обработку данных', type: 'toggle', hint: 'Галочка, без которой заявка не уйдёт' },
    { key: 'consentText', label: 'Текст согласия', type: 'text', show: (v) => !!v.consent },
    { key: 'consentLinkText', label: 'Текст ссылки', type: 'text', show: (v) => !!v.consent },
    { key: 'consentUrl', label: 'Ссылка на документ', type: 'link', show: (v) => !!v.consent },
  ],
  render(p, ctx) {
    const fid = bid(ctx);
    const inputs = Array.isArray(p.inputs) ? p.inputs : [];
    const fields = inputs.map((f, i) => {
      if (!f) return '';
      if (!f.label && ctx.mode !== 'edit') return '';
      const kind = INPUT_KINDS.some(([v]) => v === f.kind) ? f.kind : 'text';
      const name = safeKey(f.key, i);
      const id = `${fid}-${i}`;
      const req = f.required ? ' required' : '';
      const star = f.required ? '<span class="b-forms-lead__req" aria-hidden="true">*</span>' : '';
      const label = `<label class="b-forms-lead__label" for="${id}"><span${ctx.edit(`inputs.${i}.label`)}>${ph(ctx, f.label, 'Подпись поля')}</span>${star}</label>`;
      const control = kind === 'textarea'
        ? `<textarea class="field__input b-forms-lead__input b-forms-lead__input--area" id="${id}" name="${ctx.esc(name)}" rows="4"${req}></textarea>`
        : `<input class="field__input b-forms-lead__input" id="${id}" type="${kind}" name="${ctx.esc(name)}"${req}>`;
      return `<div class="field b-forms-lead__field">${label}${control}</div>`;
    }).join('');
    const title = show(ctx, p.title)
      ? `<h2 class="t-h2 b-forms-lead__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Заголовок формы')}</h2>`
      : '';
    const text = show(ctx, p.text)
      ? `<p class="b-forms-lead__text t-lead"${ctx.edit('text')}>${ph(ctx, p.text, 'Текст под заголовком')}</p>`
      : '';
    const submit = `<button class="btn btn--primary b-forms-lead__submit" type="submit"${ctx.edit('submitText')}>${btnText(ctx, p.submitText, 'Отправить')}</button>`;
    return `<div class="b-forms-lead__grid">
      <div class="b-forms-lead__intro">${title}${text}</div>
      <form class="card b-forms-lead__form" data-form>${fields}${consentHtml(p, ctx, 'b-forms-lead')}${submit}</form>
    </div>`;
  },
  css: `
.b-forms-lead__grid { display: grid; gap: 32px; align-items: start; }
@media (min-width: 900px) { .b-forms-lead__grid { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 56px; } }
.b-forms-lead__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-forms-lead__text { margin-top: 16px; max-width: 440px; }
.b-forms-lead__form { display: grid; gap: 16px; }
.b-forms-lead__field { gap: 8px; }
.b-forms-lead__label { display: inline-flex; align-items: baseline; gap: 4px; font-size: 14px; font-weight: 500; color: var(--c-ink); }
.b-forms-lead__req { color: var(--c-soft); }
.b-forms-lead__input { background: var(--c-bg); color: var(--c-ink); }
.b-forms-lead__input--area { min-height: 112px; padding-top: 12px; resize: vertical; }
.b-forms-lead__submit { justify-self: start; }
.b-forms-lead__consent { display: flex; gap: 12px; align-items: flex-start; font-size: 14px; line-height: 1.5; color: var(--c-soft); }
.b-forms-lead__consent-check { flex: none; width: 20px; height: 20px; margin: 1px 0 0; accent-color: var(--c-accent); }
.b-forms-lead__consent-link { color: var(--c-ink); text-underline-offset: 3px; }
@media (max-width: 767px) {
  .b-forms-lead__submit { justify-self: stretch; width: 100%; }
  .b-forms-lead__form { padding: 16px; }
}
`,
};

// ---------- 2. Телефон и кнопка в строку ----------

const inline = {
  type: 'form.inline',
  name: 'Телефон и кнопка в строку',
  category: 'forms',
  keywords: ['телефон', 'перезвонить', 'строка', 'короткая форма', 'заявка'],
  defaults: () => ({
    title: 'Перезвоним и ответим на вопросы',
    text: 'Оставьте телефон. Расскажем, как проходит выезд и сколько места нужно для игры.',
    placeholder: 'Ваш телефон',
    submitText: 'Перезвоните мне',
    submitKind: 'primary',
    consent: false,
    consentText: 'Согласен на обработку персональных данных',
    consentLinkText: 'Политика конфиденциальности',
    consentUrl: PRIVACY_URL,
  }),
  boxDefaults: { anim: 'up', padTop: 64, padBottom: 64 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    { key: 'placeholder', label: 'Подсказка в поле', type: 'text' },
    { key: 'submitText', label: 'Текст кнопки', type: 'text' },
    { key: 'submitKind', label: 'Вид кнопки', type: 'select', options: BUTTON_KINDS.slice(0, 2) },
    { key: 'consent', label: 'Согласие на обработку данных', type: 'toggle' },
    { key: 'consentText', label: 'Текст согласия', type: 'text', show: (v) => !!v.consent },
    { key: 'consentLinkText', label: 'Текст ссылки', type: 'text', show: (v) => !!v.consent },
    { key: 'consentUrl', label: 'Ссылка на документ', type: 'link', show: (v) => !!v.consent },
  ],
  render(p, ctx) {
    const fid = bid(ctx);
    const kind = p.submitKind === 'outline' ? 'outline' : 'primary';
    const title = show(ctx, p.title)
      ? `<h3 class="t-h3 b-forms-inline__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Заголовок')}</h3>`
      : '';
    const text = show(ctx, p.text)
      ? `<p class="b-forms-inline__text t-small"${ctx.edit('text')}>${ph(ctx, p.text, 'Текст')}</p>`
      : '';
    return `<div class="b-forms-inline">${title}${text}
      <form class="b-forms-inline__form" data-form>
        <input class="field__input b-forms-inline__input" id="${fid}-phone" type="tel" name="phone" placeholder="${ctx.esc(p.placeholder || '')}" aria-label="Телефон" required>
        <button class="btn btn--${kind} b-forms-inline__submit" type="submit"${ctx.edit('submitText')}>${btnText(ctx, p.submitText, 'Перезвоните мне')}</button>
        ${consentHtml(p, ctx, 'b-forms-inline')}
      </form>
    </div>`;
  },
  css: `
.b-forms-inline { display: grid; gap: 12px; max-width: 640px; text-align: left; }
.blk--a-center .b-forms-inline { margin-left: auto; margin-right: auto; }
.blk--a-right .b-forms-inline { margin-left: auto; }
.b-forms-inline__title { font-family: var(--font-head); color: var(--c-ink); }
.b-forms-inline__text { color: var(--c-soft); }
.b-forms-inline__form { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-top: 8px; }
.blk--a-center .b-forms-inline__form { justify-content: center; }
.blk--a-right .b-forms-inline__form { justify-content: flex-end; }
.b-forms-inline__input { flex: 1 1 240px; min-width: 0; width: auto; background: var(--c-surface); color: var(--c-ink); }
.b-forms-inline__submit { flex: none; }
.b-forms-inline__consent { flex: 1 1 100%; display: flex; gap: 12px; align-items: flex-start; font-size: 14px; line-height: 1.5; color: var(--c-soft); text-align: left; }
.b-forms-inline__consent-check { flex: none; width: 20px; height: 20px; margin: 1px 0 0; accent-color: var(--c-accent); }
.b-forms-inline__consent-link { color: var(--c-ink); text-underline-offset: 3px; }
@media (max-width: 767px) {
  .b-forms-inline__input, .b-forms-inline__submit { flex: 1 1 100%; width: 100%; }
}
`,
};

// ---------- 3. Полоса с призывом ----------

const band = {
  type: 'cta.band',
  name: 'Полоса с призывом',
  category: 'forms',
  keywords: ['призыв', 'полоса', 'баннер', 'кнопка', 'заявка'],
  defaults: () => ({
    title: 'Соберём игровую зону у вас за 15 минут',
    text: 'Привозим автономные шлемы, оператор ведёт игры. Доставка, монтаж и демонтаж входят в стоимость.',
    buttons: [
      { text: 'Позвонить', href: BRAND.phoneHref, kind: 'primary', target: '' },
      { text: 'Написать в Telegram', href: BRAND.telegram, kind: 'outline', target: '_blank' },
    ],
    tone: 'accent',
    look: 'accent',
  }),
  boxDefaults: { anim: 'up', padTop: 64, padBottom: 64 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    { key: 'look', label: 'Вид плашки', type: 'select', options: [['accent', 'Акцент (заливка)'], ['surface', 'Поверхность карточки'], ['outline', 'Обводка']] },
    { key: 'tone', label: 'Цвет акцента', type: 'select', options: [['accent', 'Акцент'], ['accent2', 'Второй акцент']], show: (v) => (v.look || 'accent') === 'accent' },
    {
      key: 'buttons', label: 'Кнопки', type: 'list', itemLabel: 'Кнопка', max: 3,
      item: () => ({ text: 'Кнопка', href: '', kind: 'outline', target: '' }),
      fields: [
        { key: 'text', label: 'Текст', type: 'text' },
        { key: 'href', label: 'Ссылка', type: 'link' },
        { key: 'kind', label: 'Вид', type: 'select', options: BUTTON_KINDS },
        { key: 'target', label: 'Открывать', type: 'select', options: [['', 'В этом окне'], ['_blank', 'В новом окне']] },
      ],
    },
  ],
  render(p, ctx) {
    const list = Array.isArray(p.buttons) ? p.buttons : [];
    const btns = list
      .map((b, i) => (b && (b.text || ctx.mode === 'edit') ? ctx.button(b, `buttons.${i}`) : ''))
      .join('');
    const title = show(ctx, p.title)
      ? `<h2 class="b-cta-band__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Заголовок призыва')}</h2>`
      : '';
    const text = show(ctx, p.text)
      ? `<p class="b-cta-band__lead"${ctx.edit('text')}>${ph(ctx, p.text, 'Текст призыва')}</p>`
      : '';
    // вид: акцент (с выбором второго акцента), поверхность или обводка; старые блоки с tone «surface» остаются поверхностью
    const legacySurface = p.look == null && p.tone === 'surface';
    const look = legacySurface ? 'surface' : (['surface', 'outline'].includes(p.look) ? p.look : 'accent');
    const kind = look === 'accent' ? (p.tone === 'accent2' ? 'accent2' : 'accent') : look;
    return `<div class="b-cta-band__panel b-cta-band__panel--${kind}">
      <div class="b-cta-band__text">${title}${text}</div>
      ${btns ? `<div class="btn-row b-cta-band__buttons">${btns}</div>` : ''}
    </div>`;
  },
  css: `
.b-cta-band__panel { --band-bg: var(--c-accent); --band-ink: var(--c-on-accent); display: grid; gap: 24px; padding: 40px 24px; border-radius: var(--radius); background: var(--band-bg); color: var(--band-ink); box-shadow: var(--shadow); }
.b-cta-band__panel--accent2 { --band-bg: var(--c-accent-2); --band-ink: var(--c-on-accent-2); }
.b-cta-band__panel--surface { --band-bg: var(--card-bg, var(--c-surface)); --band-ink: var(--c-ink); border: var(--border); }
.b-cta-band__panel--outline { --band-bg: transparent; --band-ink: var(--c-ink); box-shadow: none; border: 2px solid var(--c-accent); }
.b-cta-band__title { font-family: var(--font-head); font-size: clamp(28px, 3.4vw, 40px); line-height: 1.15; color: var(--band-ink); text-wrap: balance; }
.b-cta-band__lead { margin-top: 12px; max-width: 560px; color: var(--band-ink); opacity: 0.86; }
.b-cta-band .b-cta-band__buttons .btn--primary { background: var(--band-ink); color: var(--band-bg); box-shadow: none; }
.b-cta-band .b-cta-band__buttons .btn--outline { border-color: var(--band-ink); color: var(--band-ink); }
.b-cta-band .b-cta-band__buttons .btn--ghost { color: var(--band-ink); }
.b-cta-band .b-cta-band__panel--surface .btn--primary { background: var(--c-accent); color: var(--c-on-accent); }
@media (min-width: 900px) {
  .b-cta-band__panel { grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 48px; padding: 56px 64px; }
  .blk--a-center .b-cta-band__panel { grid-template-columns: minmax(0, 1fr); justify-items: center; text-align: center; }
  .blk--a-center .b-cta-band__lead { margin-left: auto; margin-right: auto; }
}
`,
};

// ---------- 4. Ряд кнопок с заголовком ----------

const buttonsCta = {
  type: 'cta.buttons',
  name: 'Призыв и кнопки',
  category: 'forms',
  keywords: ['кнопки', 'призыв', 'связаться', 'контакт'],
  defaults: () => ({
    title: 'Свяжитесь удобным способом',
    text: 'Позвоните или напишите в мессенджер. Подскажем даты и площадку.',
    size: 'l',
    buttons: [
      { text: 'Позвонить', href: BRAND.phoneHref, kind: 'primary', target: '' },
      { text: 'Telegram', href: BRAND.telegram, kind: 'outline', target: '_blank' },
      { text: 'MAX', href: BRAND.max, kind: 'outline', target: '_blank' },
    ],
  }),
  boxDefaults: { anim: 'up', padTop: 64, padBottom: 64 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    { key: 'size', label: 'Размер кнопок', type: 'select', options: [['m', 'Обычные'], ['l', 'Крупные']] },
    {
      key: 'buttons', label: 'Кнопки', type: 'list', itemLabel: 'Кнопка', max: 4,
      item: () => ({ text: 'Кнопка', href: '', kind: 'outline', target: '' }),
      fields: [
        { key: 'text', label: 'Текст', type: 'text' },
        { key: 'href', label: 'Ссылка', type: 'link' },
        { key: 'kind', label: 'Вид', type: 'select', options: BUTTON_KINDS },
        { key: 'target', label: 'Открывать', type: 'select', options: [['', 'В этом окне'], ['_blank', 'В новом окне']] },
      ],
    },
  ],
  render(p, ctx) {
    const size = p.size === 'm' ? 'm' : 'l';
    const list = Array.isArray(p.buttons) ? p.buttons : [];
    const btns = list
      .map((b, i) => (b && (b.text || ctx.mode === 'edit') ? ctx.button(b, `buttons.${i}`) : ''))
      .join('');
    const title = show(ctx, p.title)
      ? `<h2 class="t-h3 b-cta-buttons__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Заголовок')}</h2>`
      : '';
    const text = show(ctx, p.text)
      ? `<p class="t-lead b-cta-buttons__text"${ctx.edit('text')}>${ph(ctx, p.text, 'Текст')}</p>`
      : '';
    return `<div class="b-cta-buttons__box">${title}${text}
      <div class="btn-row b-cta-buttons__row b-cta-buttons__row--${size}">${btns}</div>
    </div>`;
  },
  css: `
.b-cta-buttons__box { display: grid; gap: 16px; max-width: 760px; text-align: left; }
.blk--a-center .b-cta-buttons__box { margin-left: auto; margin-right: auto; }
.blk--a-right .b-cta-buttons__box { margin-left: auto; }
.b-cta-buttons__title { font-family: var(--font-head); color: var(--c-ink); text-wrap: balance; }
.b-cta-buttons__text { color: var(--c-soft); }
.b-cta-buttons__row { margin-top: 8px; }
.b-cta-buttons__row--l .btn { min-height: 56px; padding: 16px 32px; font-size: 18px; }
`,
};

// ---------- 5. Контакты: телефон, мессенджеры, адрес, карта ----------

function contactRow(ctx, icon, label, value) {
  return `<li class="b-contacts-block__item">
    <span class="b-contacts-block__ico">${ctx.icon(icon, 'b-contacts-block__svg')}</span>
    <span class="b-contacts-block__body"><span class="t-small">${label}</span>${value}</span>
  </li>`;
}

const contacts = {
  type: 'contacts.block',
  name: 'Контакты и карта',
  category: 'forms',
  keywords: ['контакты', 'телефон', 'адрес', 'карта', 'telegram', 'max'],
  defaults: () => ({
    title: 'Контакты',
    phone: BRAND.phone,
    phoneHref: BRAND.phoneHref,
    telegram: BRAND.telegram,
    max: BRAND.max,
    address: 'Москва, выезд на площадку заказчика',
    mapEmbed: '',
    mapLink: '',
    mapTitle: 'Карта выезда ASTRO VR',
  }),
  boxDefaults: { anim: 'up', padTop: 80, padBottom: 80 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'phone', label: 'Телефон', type: 'text', hint: 'Как написать на сайте' },
    { key: 'phoneHref', label: 'Ссылка на телефон', type: 'link', hint: 'Например tel:+79260270026' },
    { key: 'telegram', label: 'Telegram', type: 'link' },
    { key: 'max', label: 'MAX', type: 'link' },
    { key: 'address', label: 'Адрес или зона работы', type: 'text' },
    { key: 'mapEmbed', label: 'Адрес для встраивания карты', type: 'link', hint: 'Адрес iframe карты, только https. Пусто — карты не будет' },
    { key: 'mapLink', label: 'Ссылка «Открыть на карте»', type: 'link' },
    { key: 'mapTitle', label: 'Подпись карты для незрячих', type: 'text' },
  ],
  render(p, ctx) {
    const rows = [];
    if (show(ctx, p.phone)) {
      const value = p.phoneHref
        ? `<a class="b-contacts-block__value"${ctx.link(p.phoneHref)}${ctx.edit('phone')}>${ph(ctx, p.phone, 'Телефон')}</a>`
        : `<span class="b-contacts-block__value"${ctx.edit('phone')}>${ph(ctx, p.phone, 'Телефон')}</span>`;
      rows.push(contactRow(ctx, 'phone', 'Телефон', value));
    }
    if (p.telegram || ctx.mode === 'edit') {
      const value = p.telegram
        ? `<a class="b-contacts-block__value"${ctx.link({ href: p.telegram, target: '_blank' })}>${ctx.esc(shortUrl(p.telegram))}</a>`
        : '<span class="b-contacts-block__value">Ссылка не указана</span>';
      rows.push(contactRow(ctx, 'send', 'Telegram', value));
    }
    if (p.max || ctx.mode === 'edit') {
      const value = p.max
        ? `<a class="b-contacts-block__value"${ctx.link({ href: p.max, target: '_blank' })}>${ctx.esc(shortUrl(p.max))}</a>`
        : '<span class="b-contacts-block__value">Ссылка не указана</span>';
      rows.push(contactRow(ctx, 'message-circle', 'MAX', value));
    }
    if (show(ctx, p.address)) {
      rows.push(contactRow(ctx, 'map-pin', 'Адрес',
        `<span class="b-contacts-block__value"${ctx.edit('address')}>${ph(ctx, p.address, 'Адрес')}</span>`));
    }

    const embed = httpsUrl(p.mapEmbed);
    const mapHtml = embed
      ? `<iframe class="b-contacts-block__map" src="${ctx.esc(embed)}" title="${ctx.esc(p.mapTitle || 'Карта')}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`
      : (ctx.mode === 'edit'
        ? '<div class="b-contacts-block__map b-contacts-block__map--empty"><p class="t-small">Карта появится, когда укажете адрес для встраивания (https)</p></div>'
        : '');
    const mapLink = httpsUrl(p.mapLink)
      ? `<a class="btn btn--outline b-contacts-block__maplink"${ctx.link({ href: p.mapLink, target: '_blank' })}>Открыть на карте</a>`
      : '';
    const title = show(ctx, p.title)
      ? `<h2 class="t-h2 b-contacts-block__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Контакты')}</h2>`
      : '';
    const solo = mapHtml ? '' : ' b-contacts-block__grid--solo';
    return `<div class="b-contacts-block__grid${solo}">
      <div class="b-contacts-block__info">${title}<ul class="b-contacts-block__list">${rows.join('')}</ul></div>
      ${mapHtml || mapLink ? `<div class="b-contacts-block__side">${mapHtml}${mapLink}</div>` : ''}
    </div>`;
  },
  css: `
.b-contacts-block__grid { display: grid; gap: 32px; align-items: start; }
@media (min-width: 900px) { .b-contacts-block__grid { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 56px; } .b-contacts-block__grid--solo { grid-template-columns: minmax(0, 1fr); } }
.b-contacts-block__title { font-family: var(--font-head); color: var(--c-ink); margin-bottom: 24px; text-wrap: balance; }
.b-contacts-block__list { display: grid; gap: 20px; }
.b-contacts-block__item { display: flex; gap: 16px; align-items: flex-start; }
.b-contacts-block__ico { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: var(--radius-btn); background: var(--c-surface); color: var(--c-accent); box-shadow: var(--shadow); }
.b-contacts-block__svg { width: 20px; height: 20px; }
.b-contacts-block__body { display: grid; gap: 4px; min-width: 0; }
.b-contacts-block__value { font-weight: 600; font-size: 18px; color: var(--c-ink); text-decoration: none; overflow-wrap: anywhere; }
a.b-contacts-block__value:hover { text-decoration: underline; text-underline-offset: 4px; }
.b-contacts-block__side { display: grid; gap: 16px; min-width: 0; }
.b-contacts-block__map { width: 100%; height: 360px; border: 0; border-radius: var(--radius); background: var(--c-surface); display: grid; place-items: center; }
.b-contacts-block__map--empty { border: 1px dashed var(--c-line); color: var(--c-soft); padding: 16px; text-align: center; }
.b-contacts-block__maplink { justify-self: start; }
@media (max-width: 767px) {
  .b-contacts-block__map { height: 260px; }
}
`,
};

// ---------- 6. Соцсети и мессенджеры ----------

const social = {
  type: 'contacts.social',
  name: 'Мессенджеры и соцсети',
  category: 'forms',
  keywords: ['соцсети', 'мессенджеры', 'telegram', 'max', 'сайт', 'ссылки'],
  defaults: () => ({
    title: 'Мы в мессенджерах',
    text: 'Выберите удобный способ связи или откройте сайт.',
    items: [
      { name: 'Telegram', href: BRAND.telegram, icon: 'send' },
      { name: 'MAX', href: BRAND.max, icon: 'message-circle' },
      { name: 'Сайт', href: BRAND.site, icon: 'globe' },
    ],
  }),
  boxDefaults: { anim: 'up', padTop: 64, padBottom: 64 },
  fields: [
    { key: 'title', label: 'Заголовок', type: 'text' },
    { key: 'text', label: 'Текст', type: 'textarea' },
    {
      key: 'items', label: 'Ссылки', type: 'list', itemLabel: 'Ссылка', max: 6,
      item: () => ({ name: 'Ссылка', href: '', icon: 'globe' }),
      fields: [
        { key: 'name', label: 'Название', type: 'text' },
        { key: 'href', label: 'Адрес', type: 'link' },
        { key: 'icon', label: 'Значок', type: 'select', options: ICON_OPTIONS },
      ],
    },
  ],
  render(p, ctx) {
    const list = Array.isArray(p.items) ? p.items : [];
    const items = list.map((it, i) => {
      if (!it) return '';
      if (!it.href && ctx.mode !== 'edit') return '';
      const href = it.href
        ? ctx.link({ href: it.href, target: '_blank' })
        : ctx.link({ href: '' });
      return `<li class="b-contacts-social__li">
        <a class="card b-contacts-social__item"${href}>
          <span class="b-contacts-social__ico">${ctx.icon(it.icon || 'globe', 'b-contacts-social__svg')}</span>
          <span class="b-contacts-social__body">
            <span class="b-contacts-social__name"${ctx.edit(`items.${i}.name`)}>${ph(ctx, it.name, 'Название')}</span>
            <span class="t-small">${ctx.esc(shortUrl(it.href))}</span>
          </span>
        </a>
      </li>`;
    }).join('');
    const title = show(ctx, p.title)
      ? `<h2 class="t-h3 b-contacts-social__title"${ctx.edit('title')}>${ph(ctx, p.title, 'Заголовок')}</h2>`
      : '';
    const text = show(ctx, p.text)
      ? `<p class="t-small b-contacts-social__text"${ctx.edit('text')}>${ph(ctx, p.text, 'Текст')}</p>`
      : '';
    return `<div class="b-contacts-social__box">${title}${text}<ul class="b-contacts-social__list">${items}</ul></div>`;
  },
  css: `
.b-contacts-social__box { display: grid; gap: 12px; text-align: left; }
.blk--a-center .b-contacts-social__box { margin-left: auto; margin-right: auto; }
.blk--a-right .b-contacts-social__box { margin-left: auto; }
.b-contacts-social__title { font-family: var(--font-head); color: var(--c-ink); }
.b-contacts-social__text { color: var(--c-soft); }
.b-contacts-social__list { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin-top: 12px; }
.b-contacts-social__li { min-width: 0; }
.b-contacts-social__item { display: flex; gap: 16px; align-items: center; height: 100%; text-decoration: none; color: var(--c-ink); padding: 20px; }
.b-contacts-social__item:hover { border-color: var(--c-accent); }
.b-contacts-social__ico { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: var(--radius-btn); background: var(--c-accent); color: var(--c-on-accent); }
.b-contacts-social__svg { width: 20px; height: 20px; }
.b-contacts-social__body { display: grid; gap: 2px; min-width: 0; overflow-wrap: anywhere; }
.b-contacts-social__name { font-weight: 600; font-size: 18px; color: var(--c-ink); }
@media (max-width: 767px) {
  .b-contacts-social__item { padding: 16px; }
}
`,
};

export const behaviors = {};

// Телефон: длинные слова в заголовках («Галактических», «Инопланетянин») переносятся по слогам, а не уходят за край.
// :where() держит вес правила низким, чтобы skinCss шаблона мог задать свои размеры.
const PACK = [lead, inline, band, buttonsCta, contacts, social];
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
