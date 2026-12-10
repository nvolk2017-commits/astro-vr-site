// Рендер: блок → HTML секции, страница → полный HTML-документ.
// Один и тот же код рисует холст редактора, предпросмотр и выгрузку (opts.mode: edit | preview | export).
//
// Пути: ссылки вида '../shared/…' превращаются через opts.url (по умолчанию — абсолютный адрес
// папки shared рядом с builder/); при выгрузке сборщик передаёт свой opts.url, который даёт 'shared/…'.
// Ссылки 'media:<id>' берутся у opts.media(id) (в редакторе — blob-адрес, в выгрузке — 'assets/…').

import { findBlock, behaviorsFor } from './registry.js';
import { themeCss } from './theme.js';
import { runtimeSource } from './runtime.js';
import { normalizeBox, getPage } from './model.js';
import { iconHtml, animInstallSource } from './icons.js';

export const SHARED_BASE = new URL('../../shared/', import.meta.url).href;
export const ENGINE_CSS = new URL('./site.css', import.meta.url).href;

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Адрес по умолчанию: внешние ссылки как есть, ../shared/ — абсолютный путь к shared.
function defaultUrl(ref) {
  const s = String(ref);
  if (/^(https?:|data:|blob:|\/\/|#|mailto:|tel:|tg:)/i.test(s)) return s;
  if (s.startsWith('../shared/')) return SHARED_BASE + s.slice('../shared/'.length);
  return s;
}

// Чистый CSS-цвет или градиент: без скобок с кодом и кавычек.
function safeColor(v) {
  const s = String(v ?? '').trim();
  return /^[#(),.\s\w%-]+$/.test(s) ? s : '';
}

function safeToken(v) {
  return String(v ?? '').replace(/[^\w-]/g, '');
}

// Яркость цвета #rgb / #rrggbb от 0 до 1 (null, если не hex).
function hexLuma(v) {
  let h = String(v || '').trim().replace('#', '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const n = parseInt(h, 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

// Адрес для url(): экранирует кавычки и скобки.
function cssUrl(u) {
  return "url('" + String(u).replace(/'/g, '%27').replace(/\)/g, '%29').replace(/\(/g, '%28') + "')";
}

// Убираем опасное из пользовательского HTML: скрипты, фреймы, обработчики on*, javascript:.
export function sanitizeHtml(html) {
  return String(html ?? '')
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)[^>]*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, '$1="#"');
}

// Ссылка → атрибуты. l: строка или { href, target }.
function linkAttrs(l) {
  const href = typeof l === 'string' ? l : (l && l.href) || '';
  const target = typeof l === 'object' && l ? l.target : '';
  let out = ` href="${esc(href || '#')}"`;
  if (target === '_blank') out += ' target="_blank" rel="noopener"';
  return out;
}

// Контекст для блоков: функции, которые блоки используют в render.
export function buildCtx(project, page, opts = {}) {
  const mode = opts.mode || 'preview';
  const mapUrl = opts.url || defaultUrl;
  const resolve = (ref) => {
    if (!ref) return '';
    const s = String(ref);
    if (s.startsWith('media:')) {
      const id = s.slice(6);
      return (typeof opts.media === 'function' ? opts.media(id) : '') || '';
    }
    return mapUrl(s);
  };
  const ctx = {
    mode,
    project,
    page,
    id: '',
    esc,
    // адрес файла: media:<id>, ../shared/…, http(s)
    url: resolve,
    // атрибут для правки текста прямо на холсте (только в режиме edit)
    edit(path) {
      return mode === 'edit' ? ` data-edit="${esc(path)}"` : '';
    },
    // HTML из редактора: очищается, а не экранируется
    rich(html) {
      return sanitizeHtml(html);
    },
    // ссылка для <a>: строка href или { href, target } → строка атрибутов
    link(l) {
      return linkAttrs(l);
    },
    // кнопка: { text, href, kind: primary | outline | ghost, target }; path — путь к объекту кнопки в props
    // (например 'items.0'), тогда текст кнопки правится прямо на холсте
    button(b = {}, path = '') {
      b = b || {};
      const kind = ['primary', 'outline', 'ghost'].includes(b.kind) ? b.kind : 'primary';
      const text = b.text || (mode === 'edit' ? 'Кнопка' : '');
      const ed = path ? ctx.edit(path + '.text') : '';
      return `<a class="btn btn--${kind}"${linkAttrs(b.href ? b : { href: '#' })}${ed}>${esc(text)}</a>`;
    },
    // значок из engine/icons.js: <svg class="ico …">, цвет currentColor, размер 1em; неизвестное имя — пустая строка.
    // Значение 'anim:<имя>|<запуск>' — анимированный значок (до загрузки данных — пустой квадрат, см. icons.js)
    icon(name, cls = '') {
      return iconHtml(name, cls);
    },
    // адрес папки shared для этого режима (на холсте — абсолютный, в выгрузке — 'shared/')
    shared: resolve('../shared/'),
    // модульный скрипт блока: выполняется на холсте, в предпросмотре и на сайте.
    // В коде доступна переменная root — элемент блока по селектору rootSel (или сама секция).
    // Ошибка загрузки или выполнения показывается плашкой в блоке, страница не падает.
    module(js, rootSel = '', label = 'Ошибка в коде') {
      const code = String(js || '').replace(/<\/(script)/gi, '<\\/$1');
      if (!code.trim()) return '';
      return `<script type="astro/module" data-root="${esc(rootSel)}" data-label="${esc(label)}">${code}</script>`;
    },
  };
  return ctx;
}

// Пути многострочных полей блока: 'text', 'items.*.text'. Считаются один раз на определение блока.
const multiCache = new WeakMap();
function multilinePaths(def) {
  let set = multiCache.get(def);
  if (set) return set;
  set = new Set();
  const walk = (fields, prefix) => {
    for (const f of Array.isArray(fields) ? fields : []) {
      if (!f || !f.key) continue;
      if (f.type === 'textarea') set.add(prefix + f.key);
      if (f.type === 'list' && f.fields) walk(f.fields, prefix + f.key + '.*.');
    }
  };
  walk(def.fields, '');
  multiCache.set(def, set);
  return set;
}

// Блок → секция. Неизвестный тип и ошибка render дают заглушку, страница не падает.
export function renderBlock(block, ctx) {
  const box = normalizeBox(block.box);
  const type = String(block.type || '');
  const def = findBlock(type);
  // многострочные поля блока (textarea): их текст на странице сохраняет переносы строк
  const multi = def ? multilinePaths(def) : null;
  const bctx = {
    ...ctx,
    id: block.id,
    edit(path) {
      const ml = multi && multi.has(String(path).replace(/\.\d+(?=\.|$)/g, '.*')) ? ' data-ml' : '';
      return ctx.edit(path) + ml;
    },
  };
  let inner;
  if (!def) {
    inner = `<div class="blk__inner"><p class="blk--missing">Блок не найден: ${esc(type)}</p></div>`;
  } else {
    try {
      const html = def.render(block.props || {}, bctx);
      inner = `<div class="blk__inner">${html == null ? '' : String(html)}</div>`;
    } catch (e) {
      console.error(`[render] блок ${type}: ${e && e.message}`);
      inner = `<div class="blk__inner"><p class="blk--error">Ошибка в блоке ${esc(type)}: ${esc(e && e.message)}</p></div>`;
    }
  }

  // фон и вид секции
  const styles = [`--pt:${Number(box.padTop) || 0}px`, `--pb:${Number(box.padBottom) || 0}px`];
  let bgLayers = '';
  const bg = box.bg || {};
  if (bg.kind === 'color' && safeColor(bg.color)) {
    styles.push(`--blk-bg:${safeColor(bg.color)}`);
  } else if (bg.kind === 'gradient') {
    const angle = Number(bg.angle) || 180;
    const c1 = safeColor(bg.color) || 'transparent';
    const c2 = safeColor(bg.color2) || 'transparent';
    styles.push(`--blk-bg:linear-gradient(${angle}deg, ${c1}, ${c2})`);
  } else if (bg.kind === 'image' && bg.src) {
    bgLayers += `<div class="blk__bg" style="background-image:${cssUrl(ctx.url(bg.src))}"></div>`;
  } else if (bg.kind === 'video' && bg.src) {
    bgLayers += `<video class="blk__bg" src="${esc(ctx.url(bg.src))}" autoplay muted loop playsinline></video>`;
  }
  if ((bg.kind === 'image' || bg.kind === 'video') && bg.src && Number(bg.overlay) > 0) {
    const a = Math.min(1, Math.max(0, Number(bg.overlay)));
    bgLayers += `<div class="blk__overlay" style="background:rgba(0,0,0,${a})"></div>`;
  }

  const classes = ['blk', `b-${safeToken(type.replace(/\./g, '-'))}`, `blk--w-${safeToken(box.width) || 'container'}`];
  if (box.align && box.align !== 'left') classes.push(`blk--a-${safeToken(box.align)}`);
  // ink auto: на своём цвете фона текст подбирается по яркости фона, на затемнённой картинке — светлый
  let ink = box.ink;
  if (ink !== 'light' && ink !== 'dark') {
    if (bg.kind === 'color' || bg.kind === 'gradient') {
      const l = hexLuma(bg.color);
      if (l != null) ink = l > 0.6 ? 'dark' : 'light';
    } else if ((bg.kind === 'image' || bg.kind === 'video') && bg.src && Number(bg.overlay) >= 0.35) ink = 'light';
  }
  if (ink === 'light') classes.push('blk--ink-light');
  if (ink === 'dark') classes.push('blk--ink-dark');
  if (box.hide && box.hide.desktop) classes.push('hide-desktop');
  if (box.hide && box.hide.tablet) classes.push('hide-tablet');
  if (box.hide && box.hide.mobile) classes.push('hide-mobile');
  if (box.cssClass) classes.push(...String(box.cssClass).split(/\s+/).map(safeToken).filter(Boolean));

  const attrs = [`class="${classes.join(' ')}"`, `data-block="${esc(block.id)}"`, `data-type="${esc(type)}"`];
  if (box.anchor) attrs.push(`id="${esc(safeToken(box.anchor))}"`);
  if (box.anim && box.anim !== 'none') attrs.push(`data-anim="${esc(safeToken(box.anim))}"`);
  attrs.push(`style="${esc(styles.join(';'))}"`);

  return `<section ${attrs.join(' ')}>${bgLayers}${inner}</section>`;
}

// Превращает правила CSS в правила внутри области scope (.blk[data-block="…"]).
// @media/@supports разворачиваются рекурсивно; @keyframes и @font-face не трогаются.
export function scopeCss(css, scope) {
  const src = String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    const open = src.indexOf('{', i);
    if (open < 0) break;
    const head = src.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < n && depth > 0) {
      if (src[j] === '{') depth++;
      else if (src[j] === '}') depth--;
      j++;
    }
    const body = src.slice(open + 1, depth === 0 ? j - 1 : j);
    if (/^@(media|supports|container|layer)\b/i.test(head)) {
      out += `${head}{${scopeCss(body, scope)}}`;
    } else if (head.startsWith('@')) {
      out += `${head}{${body}}`;
    } else if (head) {
      const sels = head.split(',').map((s) => s.trim()).filter(Boolean).map((s) =>
        /^(:root|html|body)$/.test(s) ? scope : `${scope} ${s}`
      );
      out += `${sels.join(', ')}{${body}}`;
    }
    i = j;
  }
  return out;
}

// CSS блоков страницы: css описаний (по одному разу на тип) и box.css каждого блока в его области.
export function collectCss(blocks = []) {
  const seen = new Set();
  const parts = [];
  for (const b of blocks) {
    const def = findBlock(b.type);
    if (def && def.css && !seen.has(def.type)) {
      seen.add(def.type);
      parts.push(String(def.css));
    }
  }
  for (const b of blocks) {
    const box = normalizeBox(b.box);
    if (box.css && String(box.css).trim()) {
      parts.push(scopeCss(box.css, `.blk[data-block="${String(b.id).replace(/[^\w-]/g, '')}"]`));
    }
  }
  return parts.join('\n');
}

// Полный HTML страницы. opts: { mode, url, media, engineHref, fontUrl, noScript }.
// noScript: true — без скрипта поведения (статичные миниатюры библиотеки).
export function renderPage(project, pageId, opts = {}) {
  const mode = opts.mode || 'preview';
  const page = getPage(project, pageId);
  if (!page) {
    return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Страница не найдена</title></head><body><p>Страница не найдена</p></body></html>';
  }
  const theme = project.theme || {};
  const site = project.site || {};
  const ctx = buildCtx(project, page, opts);
  const blocks = page.blocks || [];

  const bodyHtml = blocks.map((b) => renderBlock(b, ctx)).join('\n');
  const names = [];
  const re = /data-rt="([^"]+)"/g;
  let m;
  const scan = bodyHtml + (theme.skinCss || '');
  while ((m = re.exec(scan))) names.push(...m[1].trim().split(/\s+/));
  // анимированные значки: запуск анимаций попадает в скрипт страницы один раз (только если на странице есть значки
  // и их данные загружены). Выгрузка (noScript) получает запуск через общий site.js, см. runtime.js
  const anim = /data-ai-icon=|data-anim-pending=/.test(bodyHtml)
    ? animInstallSource({ observe: mode === 'edit' })
    : '';
  const runtime = opts.noScript ? '' : runtimeSource(behaviorsFor([...new Set(names)]), { mode, anim });
  // three.js для 3D-героев (../shared/hero3d.js импортирует 'three' и 'three/addons/')
  // адреса в importmap обязаны быть абсолютными или начинаться с ./ ../ /
  const mapAddr = (u) => (/^([a-z][\w+.-]*:|\.{0,2}\/)/i.test(u) ? u : './' + u);
  // Выгрузка (noScript) ставит свой importmap, только если three действительно нужен: адреса здесь не запрашиваются,
  // иначе сборщик посчитал бы three.module.min.js используемым на любой странице.
  const importMap = opts.noScript ? '' : JSON.stringify({ imports: {
    three: mapAddr(ctx.url('../shared/vendor/three.module.min.js')),
    'three/addons/': mapAddr(ctx.url('../shared/vendor/jsm/')),
  } }).replace(/</g, '\\u003c');

  const fontUrl = opts.fontUrl || ((f) => ctx.url('../shared/fonts/' + f));
  const engineHref = opts.engineHref || ENGINE_CSS;
  const pageTitle = (page.seo && page.seo.title) || (page.slug ? `${page.title} — ${site.title || project.name || ''}` : (site.title || project.name || page.title));
  const description = (page.seo && page.seo.description) || site.description || '';
  const favicon = site.favicon ? `<link rel="icon" href="${esc(ctx.url(site.favicon))}">` : '';
  const pageCss = collectCss(blocks);
  const safeStyle = (s) => String(s || '').replace(/<\/(style)/gi, '<\\/$1');
  const safeScript = (s) => String(s || '').replace(/<\/(script)/gi, '<\\/$1');
  const bodyClass = `is-${safeToken(mode)}`;

  return [
    '<!DOCTYPE html>',
    `<html lang="${esc(site.lang || 'ru')}">`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(pageTitle)}</title>`,
    description ? `<meta name="description" content="${esc(description)}">` : '',
    `<meta name="astro-form-action" content="${esc(site.formAction || '')}">`,
    `<meta name="astro-shared" content="${esc(ctx.shared)}">`,
    opts.noScript ? '' : `<script type="importmap">${importMap}</script>`,
    favicon,
    `<style>${safeStyle(themeCss(theme, fontUrl))}</style>`,
    `<link rel="stylesheet" href="${esc(engineHref)}">`,
    pageCss ? `<style>${safeStyle(pageCss)}</style>` : '',
    theme.skinCss ? `<style>${safeStyle(theme.skinCss)}</style>` : '',
    site.headHtml || '',
    '</head>',
    `<body class="${bodyClass}">`,
    bodyHtml,
    runtime ? `<script>${safeScript(runtime)}</script>` : '',
    '</body>',
    '</html>',
  ].filter((x) => x !== '').join('\n');
}
