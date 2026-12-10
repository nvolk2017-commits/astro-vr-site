// Модель проекта: создание проекта, страниц и блоков, id, копирование, перенос старых версий.
// Формат описан в dev/SPEC.md. Версия формата — поле v.

import { findBlock } from './registry.js';
import { DEFAULT_THEME } from './theme.js';

export const FORMAT_VERSION = 1;

export const DEFAULT_BOX = {
  padTop: 64,
  padBottom: 64,
  bg: { kind: 'none', color: '', color2: '', angle: 180, src: '', overlay: 0 },
  ink: 'auto',
  width: 'container',
  align: 'left',
  anim: 'fade',
  hide: { desktop: false, tablet: false, mobile: false },
  anchor: '',
  cssClass: '',
  css: '',
};

// Короткий случайный id: префикс и 8 символов. Уникален в пределах проекта.
export function genId(prefix = 'id') {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  const bytes = (globalThis.crypto && crypto.getRandomValues) ? crypto.getRandomValues(new Uint8Array(8)) : null;
  for (let i = 0; i < 8; i++) {
    const n = bytes ? bytes[i] : Math.floor(Math.random() * 256);
    s += alphabet[n % alphabet.length];
  }
  return `${prefix}-${s}`;
}

// Глубокое копирование JSON-совместимых данных (без ссылок на исходный объект).
export function clone(value) {
  if (typeof structuredClone === 'function') {
    try { return structuredClone(value); } catch (e) { /* функции в данных: падаем на JSON */ }
  }
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

// Объединяет box с DEFAULT_BOX, не теряя вложенные поля (bg, hide).
export function normalizeBox(box = {}) {
  const d = clone(DEFAULT_BOX);
  const b = box && typeof box === 'object' ? box : {};
  return {
    ...d,
    ...b,
    bg: { ...d.bg, ...(b.bg || {}) },
    hide: { ...d.hide, ...(b.hide || {}) },
  };
}

// Блок: props берутся из defaults описания блока, если не переданы; box — по умолчанию.
export function newBlock(type, { props, box } = {}) {
  const def = findBlock(type);
  const defaults = def && typeof def.defaults === 'function' ? def.defaults() : {};
  const boxBase = def && def.boxDefaults ? { ...DEFAULT_BOX, ...def.boxDefaults } : DEFAULT_BOX;
  return {
    id: genId('b'),
    type,
    props: clone(props ?? defaults) ?? {},
    box: normalizeBox({ ...boxBase, ...(box || {}) }),
  };
}

export function newPage(title = 'Главная', slug = '') {
  return {
    id: genId('p'),
    title,
    slug,
    seo: { title: '', description: '' },
    blocks: [],
  };
}

export function newProject(name = 'Новый сайт', { theme, site } = {}) {
  return {
    v: FORMAT_VERSION,
    id: genId('proj'),
    name,
    theme: { ...clone(DEFAULT_THEME), colors: {}, ...(theme || {}) },
    site: {
      title: name,
      description: '',
      lang: 'ru',
      favicon: '',
      headHtml: '',
      formAction: '',
      ...(site || {}),
    },
    pages: [newPage('Главная', '')],
    myBlocks: [],
    media: {},
  };
}

// Перенос проекта старой версии к текущей. Не трогает данные, только добавляет пропущенные поля.
// Принимает строку JSON или объект. Бросает ошибку, если данных нет совсем.
export function migrateProject(input) {
  const src = typeof input === 'string' ? JSON.parse(input) : clone(input);
  if (!src || typeof src !== 'object') throw new Error('Файл проекта пуст или повреждён');
  const from = Number(src.v) || 0;
  const p = { ...src };

  // v0 и без версии: блоки без box, страницы без blocks, тема без colors
  if (from < 1) {
    p.name = p.name || 'Сайт';
    p.theme = { ...clone(DEFAULT_THEME), colors: {}, ...(p.theme || {}) };
    p.site = { title: p.name, description: '', lang: 'ru', favicon: '', headHtml: '', formAction: '', ...(p.site || {}) };
    p.pages = Array.isArray(p.pages) && p.pages.length ? p.pages : [newPage('Главная', '')];
    p.myBlocks = Array.isArray(p.myBlocks) ? p.myBlocks : [];
    p.media = p.media && typeof p.media === 'object' ? p.media : {};
  }

  p.v = FORMAT_VERSION;
  p.id = p.id || genId('proj');
  p.theme = { ...clone(DEFAULT_THEME), colors: {}, ...(p.theme || {}) };
  p.theme.colors = p.theme.colors || {};
  p.site = { title: p.name || '', description: '', lang: 'ru', favicon: '', headHtml: '', formAction: '', ...(p.site || {}) };
  p.pages = (Array.isArray(p.pages) ? p.pages : []).map((pg) => ({
    id: pg.id || genId('p'),
    title: pg.title || 'Страница',
    slug: pg.slug || '',
    seo: { title: '', description: '', ...(pg.seo || {}) },
    blocks: (Array.isArray(pg.blocks) ? pg.blocks : []).map(migrateBlock),
  }));
  if (!p.pages.length) p.pages = [newPage('Главная', '')];
  p.myBlocks = (Array.isArray(p.myBlocks) ? p.myBlocks : []).map((mb) => ({
    id: mb.id || genId('mb'),
    name: mb.name || 'Блок',
    block: migrateBlock(mb.block || {}),
  }));
  p.media = p.media && typeof p.media === 'object' ? p.media : {};
  return p;
}

function migrateBlock(b) {
  return {
    id: b.id || genId('b'),
    type: b.type || 'unknown',
    props: b.props && typeof b.props === 'object' ? b.props : {},
    box: normalizeBox(b.box),
  };
}

export function getPage(project, pageId) {
  const pages = project.pages || [];
  return pages.find((p) => p.id === pageId) || pages.find((p) => p.slug === '') || pages[0] || null;
}

// Копия блока с новыми id (для «копия» и вставки из «Мои блоки»).
export function cloneBlock(block) {
  const c = clone(block);
  c.id = genId('b');
  return c;
}
