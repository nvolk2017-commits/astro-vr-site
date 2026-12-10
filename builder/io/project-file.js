// Файлы проекта и «Моих блоков»: JSON с вложенными файлами (картинки и ролики в base64).
// Загрузка проекта создаёт новый проект (новый id), существующие не трогает.
// Файлы в IndexedDB общие по id: если такой id уже есть, существующий файл сохраняется.

import * as db from './db.js';
import { migrateProject, genId, cloneBlock, normalizeBox } from '../engine/model.js';

export const PROJECT_FORMAT = 'astro-constructor-project';
export const BLOCKS_FORMAT = 'astro-constructor-blocks';
export const PROJECT_EXT = '.astro.json';
export const BLOCKS_EXT = '.astro-blocks.json';

// Идентификаторы файлов, на которые ссылаются значения media:<id> внутри данных.
export function mediaIdsIn(value) {
  const text = typeof value === 'string' ? value : (JSON.stringify(value) || '');
  const out = new Set();
  const re = /media:([A-Za-z0-9_-]+)/g;
  let m;
  while ((m = re.exec(text))) out.add(m[1]);
  return out;
}

// Безопасное имя файла: без символов, запрещённых в путях, пробелы заменены дефисами.
export function safeName(name, fallback = 'Сайт') {
  const s = String(name || '').trim().replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '');
  return s.slice(0, 80) || fallback;
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result || '');
      resolve(s.slice(s.indexOf(',') + 1));
    };
    r.onerror = () => reject(r.error || new Error('Не удалось прочитать файл'));
    r.readAsDataURL(blob);
  });
}

export async function base64ToBlob(b64, type) {
  const res = await fetch('data:' + (type || 'application/octet-stream') + ';base64,' + (b64 || ''));
  return res.blob();
}

// Упаковка файлов проекта: { [id]: { name, type, w, h, size, base64 } }. Недостающие файлы — в warnings.
async function packFiles(ids, media, getFile, warnings) {
  const files = {};
  for (const id of ids) {
    const row = await getFile(id);
    if (!row || !row.blob) {
      warnings.push('Файл ' + id + ' нет в хранилище браузера, в выгрузке его нет');
      continue;
    }
    const meta = (media && media[id]) || {};
    files[id] = {
      name: row.name || meta.name || id,
      type: row.type || meta.type || row.blob.type || '',
      w: row.w || meta.w || 0,
      h: row.h || meta.h || 0,
      size: row.blob.size,
      base64: await blobToBase64(row.blob),
    };
  }
  return files;
}

// Файл проекта: { format, v, exportedAt, project, files }.
export async function buildProjectFile(project, { getFile = db.getFile } = {}) {
  const warnings = [];
  const proj = JSON.parse(JSON.stringify(project));
  const ids = new Set([...Object.keys(proj.media || {}), ...mediaIdsIn(proj)]);
  const files = await packFiles([...ids], proj.media, getFile, warnings);
  const pack = { format: PROJECT_FORMAT, v: 1, exportedAt: new Date().toISOString(), project: proj, files };
  const blob = new Blob([JSON.stringify(pack)], { type: 'application/json' });
  return { blob, name: safeName(project.name) + PROJECT_EXT, warnings, count: ids.size };
}

// Файл «Моих блоков»: { format, v, exportedAt, blocks, media, files }.
export async function buildBlocksFile(project, { getFile = db.getFile } = {}) {
  const warnings = [];
  const blocks = JSON.parse(JSON.stringify(project.myBlocks || []));
  if (!blocks.length) return { blob: null, name: '', warnings: ['В «Моих блоках» пока нет блоков'], count: 0 };
  const ids = mediaIdsIn(blocks);
  const media = {};
  for (const id of ids) if (project.media && project.media[id]) media[id] = project.media[id];
  const files = await packFiles([...ids], media, getFile, warnings);
  const pack = { format: BLOCKS_FORMAT, v: 1, exportedAt: new Date().toISOString(), blocks, media, files };
  const blob = new Blob([JSON.stringify(pack)], { type: 'application/json' });
  return { blob, name: 'Мои блоки' + BLOCKS_EXT, warnings, count: blocks.length };
}

// Читает загруженный файл и проверяет формат. Бросает понятную ошибку.
export async function readUpload(file, format) {
  const text = await file.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error('Файл повреждён: это не JSON');
  }
  if (!data || data.format !== format) {
    throw new Error(format === PROJECT_FORMAT ? 'Это не файл проекта ASTRO Конструктора' : 'Это не файл «Моих блоков» ASTRO Конструктора');
  }
  return data;
}

// Сохраняет в IndexedDB файлы, на которые есть ссылки. Существующий файл с тем же id не перезаписывается.
async function storeFiles(ids, files, media, warnings) {
  const metaOut = {};
  for (const id of ids) {
    const f = files[id];
    const existing = await db.getFile(id);
    if (existing) {
      metaOut[id] = media[id] || { name: existing.name, type: existing.type, w: existing.w, h: existing.h, size: existing.size };
      continue;
    }
    if (!f) {
      warnings.push('В файле нет картинки или ролика ' + id + ', на нём могут остаться пустые места');
      continue;
    }
    const blob = await base64ToBlob(f.base64, f.type);
    await db.putFile(id, blob, { name: f.name, type: f.type, w: f.w, h: f.h });
    metaOut[id] = media[id] || { name: f.name, type: f.type, w: f.w || 0, h: f.h || 0, size: blob.size };
  }
  return metaOut;
}

// Загрузка файла проекта: создаёт новый проект в списке. Возвращает { project, warnings }.
export async function importProjectPack(pack) {
  const warnings = [];
  if (!pack.project || typeof pack.project !== 'object') throw new Error('В файле нет проекта');
  const project = migrateProject(pack.project);
  project.id = genId('proj');
  const ids = new Set([...Object.keys(project.media || {}), ...mediaIdsIn(project)]);
  const meta = await storeFiles([...ids], pack.files || {}, project.media || {}, warnings);
  project.media = { ...(project.media || {}), ...meta };
  await db.saveProject(project);
  return { project, warnings };
}

// Загрузка «Моих блоков»: возвращает элементы для project.myBlocks и метаданные файлов. Сам проект не меняет.
export async function importBlocksPack(pack) {
  const warnings = [];
  if (!Array.isArray(pack.blocks)) throw new Error('В файле нет блоков');
  const ids = mediaIdsIn(pack.blocks);
  const meta = await storeFiles([...ids], pack.files || {}, pack.media || {}, warnings);
  const items = [];
  for (const mb of pack.blocks) {
    const block = mb && mb.block;
    if (!block || typeof block.type !== 'string' || !block.type) {
      warnings.push('Блок «' + ((mb && mb.name) || 'без названия') + '» пропущен: в нём нет типа');
      continue;
    }
    const copy = cloneBlock({ id: '', type: block.type, props: block.props || {}, box: normalizeBox(block.box) });
    items.push({ id: genId('mb'), name: String(mb.name || 'Блок'), block: copy });
  }
  return { items, media: meta, warnings };
}
