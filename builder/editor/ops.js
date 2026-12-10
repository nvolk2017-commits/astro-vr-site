// Правки проекта: вставка, копия, удаление, перенос блоков, запись полей. Каждая функция идёт через state.commit.
// Пути полей: 'title', 'items.0.text' (индекс — в списке list-поля).

import { newBlock, cloneBlock, normalizeBox, getPage } from '../engine/model.js';
import { findBlock } from '../engine/registry.js';
import * as st from './state.js';

// Значение по пути (объект или массив с числовыми индексами).
export function getPath(obj, path) {
  return String(path).split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

// Записывает значение по пути, создавая недостающие объекты.
export function setPath(obj, path, value) {
  const keys = String(path).split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    const nextIsIndex = /^\d+$/.test(keys[i + 1]);
    if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = nextIsIndex ? [] : {};
    cur = cur[k];
  }
  cur[keys[keys.length - 1]] = value;
  return obj;
}

// Описание поля по пути: проходит вложенные list-поля. Возвращает поле или null.
export function fieldAt(def, path) {
  if (!def || !Array.isArray(def.fields)) return null;
  const keys = String(path).split('.');
  let fields = def.fields;
  let found = null;
  for (const k of keys) {
    if (/^\d+$/.test(k)) continue;
    found = (fields || []).find((f) => f.key === k) || null;
    if (!found) return null;
    fields = found.fields || [];
  }
  return found;
}

// Блок в проекте: страница, индекс и сам блок.
export function locate(id) {
  return st.findBlockLocation(id);
}

function pageIdOf(project, id) {
  const loc = (project.pages || []).find((p) => (p.blocks || []).some((b) => b.id === id));
  return loc ? loc.id : null;
}

// Вставка блока на страницу (по умолчанию — текущую) в позицию index (по умолчанию — в конец).
// block — готовый объект блока; если нет, создаётся блок типа type.
export function insertBlock({ type, block, index, pageId, desc = 'Добавить блок', select = true } = {}) {
  const project = st.getProject();
  if (!project) return null;
  const pid = pageId || st.getPageId();
  const fresh = block ? cloneBlock(block) : newBlock(type);
  let at = index;
  st.commit(desc, (d) => {
    const page = getPage(d, pid);
    if (!page) return false;
    const list = page.blocks || (page.blocks = []);
    const i = typeof at === 'number' && at >= 0 && at <= list.length ? at : list.length;
    list.splice(i, 0, fresh);
  });
  if (select) st.select({ page: pid, block: fresh.id });
  return fresh.id;
}

export function duplicateBlock(id) {
  const loc = locate(id);
  if (!loc) return null;
  const copy = cloneBlock(loc.block);
  const pid = loc.page.id;
  const at = loc.index + 1;
  st.commit('Копия блока', (d) => {
    const page = getPage(d, pid);
    page.blocks.splice(at, 0, copy);
  });
  st.select({ page: pid, block: copy.id });
  return copy.id;
}

export function deleteBlock(id) {
  const loc = locate(id);
  if (!loc) return false;
  const pid = loc.page.id;
  st.commit('Удалить блок', (d) => {
    const page = getPage(d, pid);
    page.blocks = page.blocks.filter((b) => b.id !== id);
  });
  st.select({ block: null });
  return true;
}

// Перенос блока на позицию to в списке страницы (индекс после удаления исходного).
export function moveBlock(id, to, desc = 'Переставить блок') {
  const loc = locate(id);
  if (!loc) return false;
  const pid = loc.page.id;
  st.commit(desc, (d) => {
    const page = getPage(d, pid);
    const from = page.blocks.findIndex((b) => b.id === id);
    if (from < 0) return false;
    const [b] = page.blocks.splice(from, 1);
    const at = Math.max(0, Math.min(to, page.blocks.length));
    if (at === from) return false;
    page.blocks.splice(at, 0, b);
  });
  return true;
}

export function moveBlockBy(id, delta) {
  const loc = locate(id);
  if (!loc) return false;
  const to = loc.index + delta;
  if (to < 0 || to >= loc.page.blocks.length) return false;
  return moveBlock(id, to, delta < 0 ? 'Выше' : 'Ниже');
}

// Записать значение поля блока. hint — для правки текста прямо на холсте.
export function setBlockPath(id, path, value, { desc = 'Изменить блок', coalesce = '', hint = null } = {}) {
  if (!locate(id)) return false;
  return st.commit(desc, (d) => {
    const b = findInDraft(d, id);
    if (!b) return false;
    setPath(b.props || (b.props = {}), path, value);
  }, { coalesce: coalesce || '', hint });
}

// Записать поле box (настройки блока). Путь — например 'padTop' или 'bg.color'.
export function setBlockBox(id, path, value, { desc = 'Настройки блока', coalesce = '', hint = null } = {}) {
  if (!locate(id)) return false;
  return st.commit(desc, (d) => {
    const b = findInDraft(d, id);
    if (!b) return false;
    b.box = normalizeBox(b.box);
    setPath(b.box, path, value);
  }, { coalesce, hint });
}

// Заменить весь блок (например, после правки в окне «Свободный холст»).
export function replaceBlock(id, next, desc = 'Изменить блок') {
  if (!locate(id)) return false;
  return st.commit(desc, (d) => {
    const b = findInDraft(d, id);
    if (!b) return false;
    Object.assign(b, next);
  });
}

function findInDraft(draft, id) {
  for (const p of draft.pages) {
    const b = (p.blocks || []).find((x) => x.id === id);
    if (b) return b;
  }
  return null;
}

export function definitionOf(block) {
  return block ? findBlock(block.type) : null;
}

export { pageIdOf, normalizeBox };
