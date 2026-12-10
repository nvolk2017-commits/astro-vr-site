// Пак «misc»: разделитель, отступ, свой HTML, виджет по адресу и сцена с кодом.
// Договор блока — dev/BLOCKS_GUIDE.md. Код пользователя (html, css, js) выполняется как есть:
// это сайт владельца, и блоки HTML и «Сцена с кодом» созданы для собственного кода.

// Число в пределах, с запасным значением.
function num(v, min, max, fallback) {
  const n = Number(v);
  if (v === '' || v == null || isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

// Адрес виджета: только https или файл из ../shared/.
function widgetSrc(v) {
  const s = String(v || '').trim();
  if (/^https:\/\//i.test(s) || /^\.\.\/shared\//.test(s)) return s;
  return '';
}

// ---------- 1. Разделитель ----------

const divider = {
  type: 'misc.divider',
  name: 'Разделитель',
  category: 'misc',
  keywords: ['линия', 'разделитель', 'черта', 'пунктир', 'точки'],
  defaults: () => ({
    variant: 'line',
    width: 'full',
  }),
  boxDefaults: { padTop: 24, padBottom: 24 },
  fields: [
    {
      key: 'variant', label: 'Вид', type: 'select',
      options: [['line', 'Сплошная линия'], ['dashed', 'Пунктир'], ['dots', 'Точки']],
    },
    { key: 'width', label: 'Ширина', type: 'select', options: [['full', 'Во всю ширину'], ['short', 'Короткая']] },
  ],
  render(p) {
    const variant = ['line', 'dashed', 'dots'].includes(p.variant) ? p.variant : 'line';
    const width = p.width === 'short' ? 'short' : 'full';
    return `<div class="b-misc-divider__line b-misc-divider__line--${variant} b-misc-divider__line--${width}" role="separator"></div>`;
  },
  css: `
.b-misc-divider__line { width: 100%; height: 0; border-top: 1px solid var(--c-line); }
.b-misc-divider__line--dashed { border-top-style: dashed; border-top-width: 2px; }
.b-misc-divider__line--dots { height: 8px; border: 0; background: radial-gradient(circle, var(--c-soft) 2px, transparent 2.5px) 0 0 / 16px 8px repeat-x; }
.b-misc-divider__line--short { width: 96px; max-width: 100%; }
.blk--a-center .b-misc-divider__line--short { margin-left: auto; margin-right: auto; }
.blk--a-right .b-misc-divider__line--short { margin-left: auto; }
`,
};

// ---------- 2. Отступ ----------

const spacer = {
  type: 'misc.spacer',
  name: 'Отступ по высоте',
  category: 'misc',
  keywords: ['отступ', 'пустое место', 'высота', 'пробел'],
  defaults: () => ({
    height: 48,
    mobileHeight: null,
  }),
  boxDefaults: { padTop: 0, padBottom: 0 },
  fields: [
    { key: 'height', label: 'Высота на компьютере, px', type: 'range', min: 0, max: 240, step: 4 },
    { key: 'mobileHeight', label: 'Высота на телефоне, px', type: 'number', min: 0, max: 240, step: 4, hint: 'Пусто — та же высота, что и на компьютере' },
  ],
  render(p, ctx) {
    const h = num(p.height, 0, 240, 48);
    const mh = num(p.mobileHeight, 0, 240, null);
    const mobile = mh == null ? '' : `--sp-m:${mh}px;`;
    const edit = ctx.mode === 'edit' ? ' b-misc-spacer--edit' : '';
    return `<div class="b-misc-spacer${edit}" style="--sp:${h}px;${mobile}" aria-hidden="true"></div>`;
  },
  css: `
.b-misc-spacer { height: var(--sp, 48px); }
@media (max-width: 767px) { .b-misc-spacer { height: var(--sp-m, var(--sp, 48px)); } }
.b-misc-spacer--edit { min-height: 24px; border: 1px dashed var(--c-line); border-radius: var(--radius); }
`,
};

// ---------- 3. Свой HTML, CSS и JS ----------

const html = {
  type: 'misc.html',
  name: 'HTML-код',
  category: 'misc',
  keywords: ['html', 'код', 'разметка', 'css', 'javascript', 'свой код'],
  reload: true,
  defaults: () => ({
    html: '<div class="b-misc-html__card">\n  <p class="b-misc-html__title">Свой блок на HTML</p>\n  <p>Пишите разметку как есть. Классы из CSS ниже лучше начинать с префикса b-misc-html, чтобы они не задели другие блоки.</p>\n</div>',
    css: '.b-misc-html__card { display: grid; gap: 12px; padding: 24px; border-radius: var(--radius); background: var(--c-surface); color: var(--c-ink); }\n.b-misc-html__title { font-family: var(--font-head); font-size: 24px; }',
    js: '// JavaScript блока выполняется только на сайте и в предпросмотре.\n// Искать элементы можно только через root — это сам блок.\n',
    note: '',
  }),
  boxDefaults: { padTop: 48, padBottom: 48 },
  fields: [
    { key: 'html', label: 'HTML', type: 'code', minHeight: 240, hint: 'Разметка блока' },
    { key: 'css', label: 'CSS', type: 'code', minHeight: 240, hint: 'Стили выводятся на сайт как есть' },
    { key: 'js', label: 'JavaScript', type: 'code', minHeight: 240, hint: 'Модуль. Элементы ищите через root. На холсте не выполняется' },
    { key: 'note', label: 'Заметка для себя', type: 'text', hint: 'Видна только в редакторе' },
  ],
  render(p, ctx) {
    const css = String(p.css || '').replace(/<\/style/gi, '');
    // На холсте скрипты в разметке не выполняем: убираем их из html
    const raw = String(p.html || '');
    const body = ctx.mode === 'edit' ? raw.replace(/<script[\s\S]*?<\/script\s*>/gi, '').replace(/<script[^>]*>/gi, '') : raw;
    const note = ctx.mode === 'edit' && p.note ? `<p class="b-misc-html__note t-small">${ctx.esc(p.note)}</p>` : '';
    const style = css.trim() ? `<style>${css}</style>` : '';
    const mod = ctx.mode === 'edit' ? '' : ctx.module(p.js, '.b-misc-html__root', 'Ошибка в коде HTML-блока');
    return `${note}${style}<div class="b-misc-html__root">${body}</div>${mod}`;
  },
  css: `
.b-misc-html__note { margin-bottom: 12px; color: var(--c-soft); }
`,
};

// ---------- 4. Виджет по адресу ----------

const iframe = {
  type: 'misc.iframe',
  name: 'Виджет по адресу',
  category: 'misc',
  keywords: ['iframe', 'виджет', 'встраивание', 'форма', 'карта', 'видео'],
  reload: true,
  defaults: () => ({
    src: '',
    title: 'Виджет',
    height: 480,
  }),
  boxDefaults: { padTop: 48, padBottom: 48 },
  fields: [
    { key: 'src', label: 'Адрес виджета', type: 'text', hint: 'Адрес https или файл из папки shared' },
    { key: 'title', label: 'Название для незрячих', type: 'text' },
    { key: 'height', label: 'Высота, px', type: 'range', min: 240, max: 1200, step: 8 },
  ],
  render(p, ctx) {
    const src = widgetSrc(p.src);
    const h = num(p.height, 240, 1200, 480);
    if (!src) {
      return ctx.mode === 'edit'
        ? '<div class="b-misc-iframe__empty"><p class="t-small">Укажите адрес виджета, например https://… Файлы из папки shared — путь ../shared/…</p></div>'
        : '';
    }
    return `<div class="b-misc-iframe__box"><iframe class="b-misc-iframe__frame" src="${ctx.esc(ctx.url(src))}" title="${ctx.esc(p.title || 'Виджет')}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen style="height:${h}px"></iframe></div>`;
  },
  css: `
.b-misc-iframe__box { width: 100%; }
.b-misc-iframe__frame { display: block; width: 100%; border: 0; border-radius: var(--radius); background: var(--c-surface); }
.b-misc-iframe__empty { display: grid; place-items: center; min-height: 160px; padding: 24px; border: 1px dashed var(--c-line); border-radius: var(--radius); color: var(--c-soft); text-align: center; }
.b-misc-iframe__empty p { margin: 0; }
`,
};

// ---------- 5. Сцена с кодом ----------

const SCENE_CSS = `.b-scene-demo { position: relative; display: grid; place-items: center; min-height: 520px; overflow: hidden; }
.b-scene-demo__hero { width: auto; height: min(420px, 60vw); max-width: 90%; object-fit: contain; transform-origin: 50% 80%; will-change: transform; }
.b-scene-demo__text { position: absolute; left: 0; right: 0; bottom: 24px; margin: 0; text-align: center; color: var(--c-soft); }`;

const SCENE_HTML = `<div class="b-scene-demo">
  <img class="b-scene-demo__hero" alt="Кошка-герой ASTRO VR">
  <p class="b-scene-demo__text">Прокрутите страницу: герой поворачивается и сдвигается</p>
</div>`;

const SCENE_JS = `// Сцена с кодом. Этот модуль выполняется на холсте, в предпросмотре и на сайте.
// root — элемент этого блока. Элементы ищите только через root, не через document.
// Пути к общим файлам пишите как '../shared/…' в кавычках: на сайте они станут правильными сами.

const hero = root.querySelector('.b-scene-demo__hero');
// Картинку героя можно заменить: поменяйте путь ниже. Файлы лежат в папке shared/img.
if (hero) hero.src = '../shared/img/m-cat-front.webp';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Прогресс от 0 до 1: 0 — блок у нижнего края экрана, 1 — блок ушёл вверх.
function progress() {
  const r = root.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  return Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
}

// Поворот и сдвиг героя по прокрутке. Чтобы сильнее или слабее: меняйте 40 (градусы) и 160 (пиксели).
function draw() {
  frame = 0;
  if (!hero || reduced) return;
  const p = progress();
  hero.style.transform = 'translate3d(' + ((p - 0.5) * 160).toFixed(1) + 'px, 0, 0) rotate(' + ((p - 0.5) * 40).toFixed(2) + 'deg)';
}

let frame = 0;
function onScroll() {
  if (!frame) frame = requestAnimationFrame(draw);
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
draw();

// Когда блок удалили или холст перерисовали, снимаем обработчики.
const timer = setInterval(() => {
  if (!root.isConnected) {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    clearInterval(timer);
  }
}, 1000);
`;

const scene = {
  type: 'misc.scene',
  name: 'Сцена с кодом',
  category: 'misc',
  keywords: ['сцена', 'код', 'js', 'анимация', 'модуль', 'три', 'скрипт'],
  reload: true,
  defaults: () => ({
    html: SCENE_HTML,
    css: SCENE_CSS,
    js: SCENE_JS,
    minHeight: 520,
    note: 'Пример: герой поворачивается и сдвигается при прокрутке. Код сцены правится в панели «Контент».',
  }),
  boxDefaults: { padTop: 0, padBottom: 0 },
  fields: [
    { key: 'html', label: 'HTML сцены', type: 'code', minHeight: 240, hint: 'Разметка внутри блока' },
    { key: 'css', label: 'CSS сцены', type: 'code', minHeight: 240, hint: 'Стили выводятся на сайт как есть' },
    {
      key: 'js', label: 'JavaScript-модуль', type: 'code', minHeight: 240,
      hint: 'Элементы ищите через root. Пути к общим файлам: ../shared/…',
    },
    { key: 'minHeight', label: 'Минимальная высота, px', type: 'range', min: 0, max: 1200, step: 20 },
    { key: 'note', label: 'Заметка для себя', type: 'text', hint: 'Видна только в редакторе' },
  ],
  render(p, ctx) {
    const minH = num(p.minHeight, 0, 1200, 0);
    // ../shared/ в разметке и стилях: на холсте и в предпросмотре — адрес папки shared для этой страницы
    // (страница может лежать где угодно), при выгрузке пути переписывает сборщик (io/export.js)
    // Меняются только адреса в src/href/poster/srcset и url(): строки в data-атрибутах код сцены разбирает сам.
    const sharedFix = (v) => (ctx.mode === 'export' || !ctx.shared ? v : v
      .replace(/(\s(?:src|href|poster|srcset)\s*=\s*["']?)\.\.\/shared\//gi, (m, a) => a + ctx.shared)
      .replace(/(url\(\s*["']?)\.\.\/shared\//gi, (m, a) => a + ctx.shared));
    const css = sharedFix(String(p.css || '').replace(/<\/style/gi, ''));
    const html = sharedFix(String(p.html || ''));
    const empty = !html.trim() && !String(p.js || '').trim();
    // на холсте сцена не правится щелчком: подсказка, где менять её тексты и картинки (на сайт не выводится)
    const note = ctx.mode === 'edit' && !empty ? `<p class="b-scene__note t-small"><b>Сцена с кодом.</b> Тексты и картинки меняются в панели «Контент», поле «HTML сцены».${p.note ? ' ' + ctx.esc(p.note) : ''}</p>` : '';
    const hint = ctx.mode === 'edit' && empty ? '<p class="b-scene__empty t-small">Сцена пуста: напишите HTML, CSS или JavaScript в панели «Контент»</p>' : '';
    const style = css.trim() ? `<style>${css}</style>` : '';
    return `${note}${hint}${style}<div class="b-scene__root" style="min-height:${minH}px">${html}</div>${ctx.module(p.js, '.b-scene__root', 'Ошибка в коде сцены')}`;
  },
  css: `
.b-scene__note, .b-scene__empty { margin: 0 0 12px; color: var(--c-soft); }
.b-scene__root { position: relative; width: 100%; }
/* секция блока обрезает содержимое через clip, а не hidden: иначе position: sticky внутри сцены не работает */
.b-misc-scene.blk { overflow: clip; }
`,
};

export const behaviors = {};

export default [divider, spacer, html, iframe, scene];
