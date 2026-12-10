// Выгрузка: окно «Выгрузка» (кнопка в редакторе вызывает exportSite), сборка сайта ZIP,
// файл проекта и «Мои блоки». Сервера нет: всё собирается в браузере.
//
// Сайт: index.html и <slug>.html на каждую страницу (renderPage в режиме export, без встроенного скрипта),
// site.css (движок), site.js (поведение блоков и общий код), assets/ (картинки и ролики проекта из IndexedDB),
// shared/ (нужные файлы ../shared/: шрифты, картинки, модули, клипы; для сцен с кодом — цепочка import).
// Пути относительные. Перед упаковкой проверяются битые ссылки; результат показывается в окне.

import * as db from './db.js';
import { renderPage } from '../engine/render.js';
import { runtimeSource } from '../engine/runtime.js';
import { behaviorsFor } from '../engine/registry.js';
import { loadAnimIcons } from '../engine/icons.js';
import { loadPacks } from '../blocks/index.js';
import { LIBRARY_IMAGES, LIBRARY_VIDEOS } from '../editor/library-assets.js';
import { makeZip } from './zip.js';
import {
  buildProjectFile, buildBlocksFile, readUpload, importProjectPack, importBlocksPack,
  mediaIdsIn, safeName, PROJECT_FORMAT, BLOCKS_FORMAT, PROJECT_EXT, BLOCKS_EXT,
} from './project-file.js';
import * as st from '../editor/state.js';
import { ensureMedia } from '../editor/media.js';
import { openModal, el } from '../editor/dialogs.js';

const SHARED_ROOT = new URL('../../shared/', import.meta.url);
const ENGINE_CSS = new URL('../engine/site.css', import.meta.url);

// Файлы, которые всегда нужны сайту (шрифты темы). Пути относительно shared/.
const FONT_FILES = [
  'fonts/Unbounded-var-cyrillic.woff2', 'fonts/Unbounded-var-latin.woff2',
  'fonts/GolosText-var-cyrillic.woff2', 'fonts/GolosText-var-latin.woff2',
];
// Список картинок встроенной библиотеки (его же ведёт редактор): при data.js копируется целиком.
const IMAGE_FILES = LIBRARY_IMAGES.map((x) => String(x.src).replace(/^\.\.\/shared\//, ''));
// Все известные файлы библиотеки (img/, video/): по ним проверяются имена, которые код склеивает сам.
const KNOWN_FILES = new Set([...LIBRARY_IMAGES, ...LIBRARY_VIDEOS].map((x) => String(x.src).replace(/^\.\.\/shared\//, '')));
// Для 3D-героя (hero3d.js): декодер Draco, three и модели.
const DRACO_FILES = ['vendor/draco/draco_decoder.js', 'vendor/draco/draco_decoder.wasm', 'vendor/draco/draco_wasm_wrapper.js'];
const MODEL_NAMES = ['cat', 'alien', 'bunny', 'octopus'];
// Кадры трейлера по прокрутке: shared/frames/f001.webp … f144.webp. Новые кадры — поменять число здесь.
const FRAME_COUNT = 144;
const THREE_FILE = 'vendor/three.module.min.js';
const THREE_ADDONS = 'vendor/jsm/';

// ---- пути и файлы shared ----

// Нормализация пути относительно shared/: убирает shared/, ./ и ../ внутри. null — если путь уходит выше shared/.
function normRel(p) {
  const s = String(p || '').replace(/^(\.\.\/|\.\/)*shared\//, '');
  const out = [];
  for (const seg of s.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (!out.length) return null;
      out.pop();
    } else {
      out.push(seg);
    }
  }
  return out.length ? out.join('/') : null;
}

// Пути вида "shared/x", "../shared/x" в строках кода и разметки.
const LITERAL_RE = /(["'`])((?:\.\.\/|\.\/)?shared\/[^"'`\s<>)\\]*)\1/g;
function literalRefs(text) {
  const out = [];
  for (const m of String(text).matchAll(LITERAL_RE)) {
    const rel = normRel(m[2]);
    if (rel) out.push(rel);
  }
  return out;
}

// Комментарии не считаются ссылками: в них бывают примеры путей (функции поведения копируются вместе с комментариями).
function stripComments(text) {
  return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');
}

// Спецификаторы import / export from / import() в коде модуля.
const SPEC_RE = /\b(?:from|import)\s*\(?\s*["']([^"'\n]+)["']/g;

// Куда указывает спецификатор импорта из файла fromRel (путь относительно shared/).
function resolveSpec(fromRel, spec) {
  if (/^(https?:|data:|blob:)/.test(spec)) return null;
  if (spec === 'three') return THREE_FILE;
  if (spec.startsWith('three/addons/')) return THREE_ADDONS + spec.slice('three/addons/'.length);
  if (spec.startsWith('./') || spec.startsWith('../')) {
    const dir = fromRel.includes('/') ? fromRel.slice(0, fromRel.lastIndexOf('/')) : '';
    return normRel(dir ? dir + '/' + spec : spec);
  }
  return null;
}

// Импорты из кода сцен на странице (блоки «Сцена с кодом»): цели внутри shared/ и пакеты three.
function moduleSeeds(html) {
  const out = [];
  for (const m of String(html).matchAll(/<script type="astro\/module"[^>]*>([\s\S]*?)<\/script>/g)) {
    for (const s of m[1].matchAll(SPEC_RE)) {
      const target = resolveSpec('', s[1]);
      if (target) out.push(target);
    }
  }
  return out;
}

// Скачивает файл из shared/. null — нет файла.
async function fetchShared(rel) {
  try {
    const res = await fetch(new URL(rel, SHARED_ROOT));
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch (e) {
    return null;
  }
}

// Обход зависимостей: от стартовых путей по import-цепочке и по строкам с путями внутри кода.
// Возвращает { files: Map(rel -> bytes), texts: [{ rel, text }] } для JS.
async function collectShared(seeds, warnings) {
  const files = new Map();
  const texts = [];
  const queue = [];
  const seen = new Set();
  const add = (p) => {
    if (!p || /\/$/.test(String(p))) return;   // папки не копируем: только файлы
    const rel = normRel(p);
    // строка без расширения (например, начало имени кадра 'frames/f' + номер) — не файл, а заготовка пути
    if (rel && !/\.[A-Za-z0-9]{1,6}$/.test(rel)) return;
    if (!rel || seen.has(rel)) return;
    seen.add(rel);
    queue.push(rel);
  };
  seeds.forEach(add);
  while (queue.length) {
    const rel = queue.shift();
    const bytes = await fetchShared(rel);
    if (!bytes) {
      warnings.push('Нет файла shared/' + rel + ', на него ссылается сайт');
      continue;
    }
    files.set(rel, bytes);
    if (!/\.m?js$/i.test(rel)) continue;
    const text = new TextDecoder().decode(bytes);
    texts.push({ rel, text });
    const scan = stripComments(text);
    // чужие и минифицированные строки не разбираем как импорты: нужны только three и относительные пути
    for (const m of scan.matchAll(SPEC_RE)) {
      const target = resolveSpec(rel, m[1]);
      if (target) add(target);
    }
    literalRefs(scan).forEach(add);
    if (rel === 'hero3d.js') DRACO_FILES.forEach(add);
    if (rel === 'data.js') IMAGE_FILES.forEach(add);
  }
  return { files, texts };
}

// Путь, который код склеивает из папки и имени ('shared/img/' + имя): кандидаты — имена файлов
// в той же странице (атрибуты data-*="x.webp" и строки 'x.webp'). Кладётся только то, что есть в shared/.
const DIR_JOIN_RE = /(["'`])((?:\.\.\/|\.\/)?shared\/[^"'`\s<>)\\]*\/)\1\s*\+/g;
const FILE_NAME_RE = /(["'`])([A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:webp|png|jpe?g|gif|svg|avif|mp4|webm|glb))\1/gi;
async function collectJoined(html, files) {
  const dirs = new Set();
  for (const m of html.matchAll(DIR_JOIN_RE)) {
    const rel = normRel(m[2]);
    if (rel) dirs.add(rel + '/');
  }
  if (!dirs.size) return;
  const names = new Set([...html.matchAll(FILE_NAME_RE)].map((m) => m[2]));
  for (const dir of dirs) {
    for (const name of names) {
      const rel = dir + name;
      if (files.has(rel)) continue;
      // в img/ и video/ — только файлы из списка библиотеки: лишние запросы дали бы 404 в консоли редактора
      if ((dir === 'img/' || dir === 'video/') && !KNOWN_FILES.has(rel)) continue;
      const bytes = await fetchShared(rel);
      if (bytes) files.set(rel, bytes);
    }
  }
}

// Модели героя: имя модели в тексте — цель. Без списка файлов из папки: имена перечислены здесь.
// В текст входят и общие модули сайта (data.js с HEROES): сцены часто берут имена героев оттуда.
async function collectModels(combinedText, files, warnings) {
  for (const name of MODEL_NAMES) {
    const word = new RegExp('(?<![\\w/-])' + name + '(?![\\w-])');
    const candidates = [];
    if (word.test(combinedText)) candidates.push('models/' + name + '.glb');
    if (combinedText.includes('game/' + name)) candidates.push('models/game/' + name + '.glb');
    for (const rel of candidates) {
      if (files.has(rel)) continue;
      const bytes = await fetchShared(rel);
      if (bytes) files.set(rel, bytes);
      else warnings.push('Нет файла shared/' + rel);
    }
  }
}

// ---- страницы и расширения ----

const EXT = {
  'image/webp': '.webp', 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif',
  'image/svg+xml': '.svg', 'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov',
};
function extFor(type, name) {
  if (EXT[type]) return EXT[type];
  const m = /\.[A-Za-z0-9]{1,5}$/.exec(String(name || ''));
  return m ? m[0].toLowerCase() : '';
}

// Имена файлов страниц: пустой адрес — index.html, остальные — <адрес>.html.
function pageFileNames(pages, warnings) {
  const taken = new Set();
  return pages.map((page, i) => {
    const slug = String(page.slug || '');
    let name;
    if (!slug) {
      name = 'index.html';
    } else if (/^[A-Za-z0-9_-]+$/.test(slug)) {
      name = slug + '.html';
    } else {
      name = 'page-' + (i + 1) + '.html';
      warnings.push('Адрес страницы «' + (page.title || slug) + '» нельзя сделать именем файла, она выгружена как ' + name);
    }
    if (taken.has(name)) {
      const alt = 'page-' + (i + 1) + '.html';
      warnings.push('Имя ' + name + ' уже занято, страница «' + (page.title || '') + '» выгружена как ' + alt);
      name = alt;
    }
    taken.add(name);
    return name;
  });
}

// Проверка ссылок во всех текстовых файлах выгрузки: src, href, poster, url(), пути shared/ в коде.
function checkLinks(names, texts, warnings) {
  const have = new Set(names);
  const seen = new Set();
  // только настоящие атрибуты: data-src, data-href и т. п. — данные для кода, не ссылки
  const ATTR_RE = /(?<![\w-])(?:src|href|poster)\s*=\s*["']([^"']+)["']/gi;
  const CSS_URL_RE = /url\(\s*["']?([^"')\s]+)["']?\s*\)/gi;
  for (const { name, text } of texts) {
    const dir = name.includes('/') ? name.slice(0, name.lastIndexOf('/')) : '';
    const refs = [];
    // атрибуты разметки — только в html; в js строки вида src = '…' к разметке не относятся
    if (/\.html$/i.test(name)) for (const m of text.matchAll(ATTR_RE)) refs.push(m[1]);
    if (/\.(html|css)$/i.test(name)) for (const m of text.matchAll(CSS_URL_RE)) refs.push(m[1]);
    refs.push(...literalRefsRaw(stripComments(text)));
    for (const ref of refs) {
      // заготовки шаблонных строк кода (${href}) — не ссылки
      if (ref && ref.includes('${')) continue;
      if (!ref || ref.endsWith('/') || /^(https?:|\/\/|data:|blob:|mailto:|tel:|tg:|javascript:|#)/i.test(ref)) continue;
      const path = joinPath(dir, ref.split('#')[0].split('?')[0]);
      if (path === null || path === '') continue;
      // начало имени файла в коде ('shared/frames/f' + номер) — не ссылка
      if (/^shared\//.test(path) && !/\.[A-Za-z0-9]{1,6}$/.test(path)) continue;
      if (!have.has(path)) {
        const msg = 'Битая ссылка: в файле ' + name + ' указан ' + ref + ', файла ' + path + ' в выгрузке нет';
        if (!seen.has(msg)) {
          seen.add(msg);
          warnings.push(msg);
        }
      }
    }
  }
}

function literalRefsRaw(text) {
  const out = [];
  for (const m of String(text).matchAll(LITERAL_RE)) out.push(m[2]);
  return out;
}

function joinPath(dir, ref) {
  let s = ref;
  let base = dir;
  if (s.startsWith('/')) {
    s = s.replace(/^\/+/, '');
    base = '';
  }
  const parts = (base ? base + '/' + s : s).split('/');
  const out = [];
  for (const seg of parts) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      if (!out.length) return null;
      out.pop();
    } else {
      out.push(seg);
    }
  }
  return out.join('/');
}

// Сборка сайта. Возвращает { blob, name, files, size, warnings }.
export async function buildSite(project, { getFile = db.getFile } = {}) {
  await loadPacks();
  const warnings = [];
  const proj = JSON.parse(JSON.stringify(project));
  // анимированные значки рисуются только после загрузки их данных, иначе в архив попадут пустые квадраты
  if (JSON.stringify(proj.pages || []).includes('"anim:')) {
    try { await loadAnimIcons(); } catch (e) { warnings.push('Анимированные значки не загрузились, на сайте они будут пустыми'); }
  }
  const pages = Array.isArray(proj.pages) ? proj.pages : [];

  // картинки и ролики проекта
  const mediaOut = new Map();   // id -> { path, blob }
  for (const id of mediaIdsIn({ pages, site: proj.site, theme: proj.theme })) {
    const row = await getFile(id);
    if (!row || !row.blob) {
      warnings.push('Файл ' + id + ' не найден в хранилище браузера, ссылка на него в сайте битая');
      continue;
    }
    mediaOut.set(id, { path: 'assets/' + id + extFor(row.type || row.blob.type, row.name), blob: row.blob });
  }

  // путь ../shared/… превращаем в shared/…; что используется — запоминаем для обхода
  const seeds = FONT_FILES.slice();
  const urlMap = (ref) => {
    const s = String(ref);
    if (s.startsWith('../shared/')) {
      seeds.push(s.slice('../shared/'.length));
      return 'shared/' + s.slice('../shared/'.length);
    }
    return s;
  };
  const mediaMap = (id) => (mediaOut.has(id) ? mediaOut.get(id).path : 'assets/' + id);
  const names = pageFileNames(pages, warnings);

  const rawHtml = pages.map((page) => renderPage(proj, page.id, {
    mode: 'export',
    url: urlMap,
    media: mediaMap,
    engineHref: 'site.css',
    fontUrl: (f) => 'shared/fonts/' + f,
    noScript: true,
  }));
  // пути сцен с кодом: ../shared/ → shared/ (страница лежит в корне сайта)
  const fix = (s) => String(s).replace(/\.\.\/shared\//g, 'shared/');
  const htmlList = rawHtml.map(fix);

  // поведение блоков: один site.js на все страницы
  const dataRt = new Set();
  for (const h of htmlList) for (const m of h.matchAll(/data-rt="([^"]+)"/g)) m[1].trim().split(/\s+/).forEach((n) => dataRt.add(n));
  const skin = String((proj.theme && proj.theme.skinCss) || '');
  for (const m of skin.matchAll(/data-rt="([^"]+)"/g)) m[1].trim().split(/\s+/).forEach((n) => dataRt.add(n));
  // запуск анимированных значков кладётся в site.js, только если они есть на страницах
  const hasAnimIcons = htmlList.some((h) => /data-ai-icon=/.test(h));
  if (htmlList.some((h) => /data-anim-pending=/.test(h))) warnings.push('Часть анимированных значков не дорисована: их данные не загрузились, на сайте они будут пустыми');
  const siteJs = fix(runtimeSource(behaviorsFor([...dataRt]), { mode: 'export', ...(hasAnimIcons ? {} : { anim: '' }) }));

  // обход общих файлов: пути в разметке и коде, импорты из кода сцен (three, three/addons/, ../shared/…)
  const seedList = [...seeds];
  for (const h of htmlList) {
    const scan = stripComments(h);
    seedList.push(...literalRefs(scan), ...moduleSeeds(scan));
  }
  seedList.push(...literalRefs(stripComments(siteJs)));
  const { files, texts } = await collectShared(seedList, warnings);
  // картинки, путь к которым склеивается в коде сцены: '../shared/img/' + img.dataset.img
  for (const h of htmlList) await collectJoined(stripComments(h), files);
  // data.js отдаёт адреса через img(имя) и video(имя): имена роликов игр лежат в самом data.js.
  // Ролики кладутся, только если код страниц берёт поле video из данных.
  if (files.has('data.js')) {
    const pagesCode = stripComments(htmlList.join('\n'));
    const dataText = new TextDecoder().decode(files.get('data.js'));
    const usesVideo = /\bvideo\s*\(|\.video\b/.test(pagesCode);
    const names = new Set([...dataText.matchAll(FILE_NAME_RE)].map((m) => m[2]).filter((n) => /\.(mp4|webm)$/i.test(n)));
    if (usesVideo) {
      for (const name of names) {
        const rel = 'video/' + name;
        if (files.has(rel) || !KNOWN_FILES.has(rel)) continue;
        const bytes = await fetchShared(rel);
        if (bytes) files.set(rel, bytes);
      }
    }
    // имена из data-* атрибутов страниц (data-video="g01.mp4") при коде, склеивающем путь из data.js
    await collectJoined(pagesCode + "\n'shared/img/' + x\n'shared/video/' + x", files);
  }
  const combined = stripComments(htmlList.join('\n') + '\n' + siteJs);
  if (files.has('hero3d.js')) {
    const sharedCode = texts.filter((t) => t.rel !== 'hero3d.js').map((t) => stripComments(t.text)).join('\n');
    await collectModels(combined + '\n' + sharedCode, files, warnings);
  }
  // кадры прокрутки (блок astro.scrub и сцены «трейлер по кадрам»): имена строятся в коде как frames/f001.webp …
  // Число кадров — из разметки блока (data-count); если его нет (сцена с кодом), копируется весь набор
  // shared/frames (FRAME_COUNT файлов).
  if (combined.includes('frames/f')) {
    const count = Math.max(0, ...[...combined.matchAll(/data-rt="astroScrub"[^>]*data-count="(\d+)"/g)].map((m) => Number(m[1])));
    const limit = Math.max(count, FRAME_COUNT);
    for (let i = 1; i <= limit; i++) {
      const rel = 'frames/f' + String(i).padStart(3, '0') + '.webp';
      if (files.has(rel)) continue;
      const bytes = await fetchShared(rel);
      if (bytes) files.set(rel, bytes);
      else warnings.push('Нет кадра shared/' + rel);
    }
  }

  // importmap только если three реально нужен
  const needMap = files.has(THREE_FILE);
  const importTag = needMap
    ? '<script type="importmap">' + JSON.stringify({ imports: { three: './shared/' + THREE_FILE, 'three/addons/': './shared/' + THREE_ADDONS } }).replace(/</g, '\\u003c') + '</script>\n'
    : '';

  const pageTexts = htmlList.map((h, i) => {
    let out = h;
    if (importTag) out = out.replace('</head>', importTag + '</head>');
    const at = out.lastIndexOf('</body>');
    out = at < 0 ? out + '<script src="site.js"></script>' : out.slice(0, at) + '<script src="site.js"></script>\n' + out.slice(at);
    return { name: names[i], text: out };
  });

  const engineCss = new TextDecoder().decode(new Uint8Array(await (await fetch(ENGINE_CSS)).arrayBuffer()));

  const entries = [];
  for (const p of pageTexts) entries.push({ name: p.name, data: p.text });
  entries.push({ name: 'site.css', data: engineCss });
  entries.push({ name: 'site.js', data: siteJs });
  for (const m of mediaOut.values()) entries.push({ name: m.path, data: m.blob });
  for (const [rel, bytes] of files) entries.push({ name: 'shared/' + rel, data: bytes });

  const checkTexts = [
    ...pageTexts,
    { name: 'site.css', text: engineCss },
    { name: 'site.js', text: siteJs },
    ...texts.map((t) => ({ name: 'shared/' + t.rel, text: t.text })),
  ];
  checkLinks(entries.map((e) => e.name), checkTexts, warnings);

  const blob = await makeZip(entries);
  return { blob, name: safeName(proj.name) + '.zip', files: entries.length, size: blob.size, warnings };
}

// ---- окно выгрузки ----

function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function fmtSize(n) {
  if (n < 1024 * 1024) return Math.max(1, Math.round(n / 1024)) + ' КБ';
  return (n / (1024 * 1024)).toFixed(1).replace('.', ',') + ' МБ';
}

// Окно выгрузки. Вызывается кнопкой «Выгрузка» в редакторе с текущим проектом.
export function exportSite(project, opts = {}) {
  const getFile = opts.getFile || db.getFile;
  const current = () => st.getProject() || project;
  const buttons = [];
  const log = el('div', { class: 'ed-hint', role: 'status', 'aria-live': 'polite' });

  const report = (text, warnings = []) => {
    const parts = [el('p', { class: 'ed-hint' }, text)];
    if (warnings.length) {
      parts.push(el('p', { class: 'ed-hint' }, 'Предупреждения: ' + warnings.length));
      parts.push(el('ul', { class: 'ed-hint' }, warnings.map((w) => el('li', {}, w))));
    }
    log.replaceChildren(...parts);
  };

  const action = (busyText, fn) => async () => {
    buttons.forEach((b) => { b.disabled = true; });
    report(busyText);
    try {
      await fn();
    } catch (e) {
      report('Не удалось выполнить действие: ' + ((e && e.message) || 'ошибка'));
    } finally {
      buttons.forEach((b) => { b.disabled = false; });
    }
  };

  const button = (text, primary, onClick) => {
    const b = el('button', { class: primary ? 'ed-btn ed-btn--primary' : 'ed-btn', type: 'button' }, text);
    b.addEventListener('click', onClick);
    buttons.push(b);
    return b;
  };

  const fileProject = el('input', { type: 'file', accept: PROJECT_EXT + ',application/json', hidden: true, 'data-role': 'project-file', 'aria-hidden': 'true' });
  const fileBlocks = el('input', { type: 'file', accept: BLOCKS_EXT + ',application/json', hidden: true, 'data-role': 'blocks-file', 'aria-hidden': 'true' });

  const zipBtn = button('Сайт архивом (ZIP)', true, action('Собираем архив', async () => {
    const r = await buildSite(current(), { getFile });
    saveBlob(r.blob, r.name);
    report('Архив ' + r.name + ': файлов ' + r.files + ', размер ' + fmtSize(r.size) + '.' + (r.warnings.length ? '' : ' Битых ссылок и пропавших файлов нет.'), r.warnings);
  }));

  const projBtn = button('Файл проекта', false, action('Готовим файл проекта', async () => {
    const r = await buildProjectFile(current(), { getFile });
    saveBlob(r.blob, r.name);
    report('Файл ' + r.name + ', размер ' + fmtSize(r.blob.size) + '. Его можно загрузить обратно как новый проект.', r.warnings);
  }));

  const loadProjBtn = button('Загрузить проект из файла', false, () => fileProject.click());
  fileProject.addEventListener('change', action('Загружаем проект', async () => {
    const file = fileProject.files && fileProject.files[0];
    fileProject.value = '';
    if (!file) return;
    const pack = await readUpload(file, PROJECT_FORMAT);
    const r = await importProjectPack(pack);
    report('Проект «' + r.project.name + '» добавлен в список проектов как новый.', r.warnings);
    if (typeof opts.openProject === 'function') {
      const open = el('button', { class: 'ed-btn ed-btn--primary', type: 'button' }, 'Открыть загруженный проект');
      open.addEventListener('click', () => { modal.close(); opts.openProject(r.project.id); });
      log.appendChild(el('div', { class: 'ed-row' }, [open]));
    } else {
      log.appendChild(el('p', { class: 'ed-hint' }, 'Открыть его можно кнопкой «Проекты».'));
    }
  }));

  const blocksOutBtn = button('Мои блоки: выгрузить', false, action('Готовим «Мои блоки»', async () => {
    const r = await buildBlocksFile(current(), { getFile });
    if (!r.blob) {
      report('Выгрузки нет.', r.warnings);
      return;
    }
    saveBlob(r.blob, r.name);
    report('Файл «Мои блоки»: блоков ' + r.count + ', размер ' + fmtSize(r.blob.size) + '.', r.warnings);
  }));

  const blocksInBtn = button('Мои блоки: загрузить', false, () => fileBlocks.click());
  fileBlocks.addEventListener('change', action('Загружаем «Мои блоки»', async () => {
    const file = fileBlocks.files && fileBlocks.files[0];
    fileBlocks.value = '';
    if (!file) return;
    if (!st.getProject()) throw new Error('Нет открытого проекта');
    const pack = await readUpload(file, BLOCKS_FORMAT);
    const r = await importBlocksPack(pack);
    st.commit('Загрузить мои блоки', (d) => {
      d.myBlocks = [...(d.myBlocks || []), ...r.items];
      d.media = { ...(d.media || {}), ...r.media };
    });
    await ensureMedia(st.getProject());
    report('Добавлено блоков: ' + r.items.length + '. Они лежат в библиотеке в разделе «Мои блоки».', r.warnings);
  }));

  const modal = openModal({
    title: 'Выгрузка',
    width: 620,
    build(body) {
      body.append(
        el('p', { class: 'ed-hint' }, 'Архив — готовый статичный сайт: страницы, картинки и общие файлы. Файл проекта хранит сайт целиком и открывается в этом же редакторе.'),
        el('p', { class: 'ed-label' }, 'Сайт'),
        el('div', { class: 'ed-row' }, [zipBtn, projBtn, loadProjBtn]),
        el('p', { class: 'ed-label' }, 'Мои блоки'),
        el('div', { class: 'ed-row' }, [blocksOutBtn, blocksInBtn]),
        log,
        fileProject,
        fileBlocks,
      );
    },
  });
}
