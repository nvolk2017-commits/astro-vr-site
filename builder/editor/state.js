// Состояние редактора: текущий проект, выбранная страница и блок, история правок, автосохранение.
// Все изменения проекта идут через commit(описание, изменение). Подписчики получают событие с подсказкой,
// что изменилось, чтобы холст перерисовал только нужное.

import { clone, getPage } from '../engine/model.js';
import * as db from '../io/db.js';

const HISTORY_LIMIT = 200;   // не меньше 50 шагов (по SPEC); 200 — запас для длинной правки
const SAVE_DELAY = 600;      // мс после последней правки
const COALESCE_MS = 1000;    // правки текста одного поля подряд — один шаг отмены
const CLIP_KEY = 'astro-constructor-clipboard';
// запасная копия несохранённой правки (закрытие вкладки). Ключ свой у каждого проекта: два проекта,
// открытые в двух вкладках, не затирают копии друг друга. Старый общий ключ читается при восстановлении.
const PENDING_PREFIX = 'astro-constructor-pending:';
const PENDING_LEGACY = 'astro-constructor-pending';
const pendingKey = (id) => PENDING_PREFIX + id;

let project = null;
let pageId = null;
let blockId = null;
let undoStack = [];
let redoStack = [];
let lastCoalesce = { key: '', at: 0 };
let saveTimer = null;
let saveState = 'idle';      // idle | saving | saved | error
let saveError = '';
const listeners = new Set();

function emit(ev) {
  for (const fn of [...listeners]) {
    try { fn(ev); } catch (e) { console.error('[state] подписчик: ' + (e && e.message)); }
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getProject() { return project; }
export function getPageId() { return pageId; }
export function getBlockId() { return blockId; }

export function currentPage() {
  return project ? getPage(project, pageId) : null;
}

export function currentBlock() {
  const page = currentPage();
  if (!page || !blockId) return null;
  return (page.blocks || []).find((b) => b.id === blockId) || null;
}

export function findBlockLocation(id) {
  if (!project) return null;
  for (const page of project.pages) {
    const i = (page.blocks || []).findIndex((b) => b.id === id);
    if (i >= 0) return { page, index: i, block: page.blocks[i] };
  }
  return null;
}

// Выбор страницы и блока. Не меняет проект и не пишет в историю.
export function select({ page, block } = {}) {
  const nextPage = page !== undefined ? page : pageId;
  const nextBlock = block !== undefined ? block : blockId;
  if (nextPage === pageId && nextBlock === blockId) return;
  pageId = nextPage;
  blockId = nextBlock;
  emit({ type: 'select', pageId, blockId });
}

// Новый открытый проект: сбрасывает историю и выбор.
export function setProject(p) {
  flushSave();
  project = p;
  undoStack = [];
  redoStack = [];
  lastCoalesce = { key: '', at: 0 };
  pageId = project.pages[0] ? project.pages[0].id : null;
  blockId = null;
  setSaveState('idle');
  emit({ type: 'load' });
}

// Изменение проекта. desc — подпись шага для истории. mutator(draft) меняет копию.
// opts.coalesce — ключ: правки с тем же ключом подряд сливаются в один шаг отмены.
// opts.hint — { textOnly: blockId } если холст уже показывает правку (например, текст на холсте).
export function commit(desc, mutator, opts = {}) {
  if (!project) return false;
  const before = clone(project);
  const draft = clone(project);
  const res = mutator(draft);
  if (res === false) return false;
  const now = Date.now();
  const merge = opts.coalesce && opts.coalesce === lastCoalesce.key && now - lastCoalesce.at < COALESCE_MS && undoStack.length;
  if (!merge) {
    undoStack.push({ desc, snapshot: before, pageId, blockId });
    if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
  }
  lastCoalesce = { key: opts.coalesce || '', at: now };
  redoStack = [];
  project = draft;
  if (!project.pages.some((p) => p.id === pageId)) {
    pageId = project.pages[0] ? project.pages[0].id : null;
    blockId = null;
  }
  if (blockId && !findBlockLocation(blockId)) blockId = null;
  scheduleSave();
  emit({ type: 'change', desc, hint: opts.hint || null });
  emitHistory();
  return true;
}

export function canUndo() { return undoStack.length > 0; }
export function canRedo() { return redoStack.length > 0; }
export function undoDescription() { return undoStack.length ? undoStack[undoStack.length - 1].desc : ''; }
export function redoDescription() { return redoStack.length ? redoStack[redoStack.length - 1].desc : ''; }

export function undo() {
  if (!undoStack.length) return false;
  const step = undoStack.pop();
  redoStack.push({ desc: step.desc, snapshot: clone(project), pageId, blockId });
  project = step.snapshot;
  restoreSelection(step);
  lastCoalesce = { key: '', at: 0 };
  scheduleSave();
  emit({ type: 'change', desc: 'Отмена', hint: null, undo: true });
  emitHistory();
  return true;
}

export function redo() {
  if (!redoStack.length) return false;
  const step = redoStack.pop();
  undoStack.push({ desc: step.desc, snapshot: clone(project), pageId, blockId });
  project = step.snapshot;
  restoreSelection(step);
  lastCoalesce = { key: '', at: 0 };
  scheduleSave();
  emit({ type: 'change', desc: 'Повтор', hint: null, undo: true });
  emitHistory();
  return true;
}

function restoreSelection(step) {
  pageId = project.pages.some((p) => p.id === step.pageId) ? step.pageId : (project.pages[0] && project.pages[0].id) || null;
  blockId = step.blockId && findBlockLocation(step.blockId) ? step.blockId : null;
}

function emitHistory() {
  emit({ type: 'history', canUndo: canUndo(), canRedo: canRedo(), undo: undoDescription(), redo: redoDescription() });
}

// ---- сохранение ----

function setSaveState(s, err = '') {
  saveState = s;
  saveError = err;
  emit({ type: 'save', state: s, error: err });
}

export function getSaveState() { return { state: saveState, error: saveError }; }

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  setSaveState('saving');
  saveTimer = setTimeout(() => { saveTimer = null; save(); }, SAVE_DELAY);
}

async function save() {
  if (!project) return;
  const snapshot = project;
  try {
    await db.saveProject(snapshot);
    if (snapshot === project) {
      setSaveState('saved');
      clearPending(snapshot.id);
    }
  } catch (e) {
    console.error('[state] сохранение: ' + (e && e.message));
    setSaveState('error', e && e.message ? e.message : 'Не удалось сохранить');
  }
}

// Немедленное сохранение (перед закрытием проекта и перезагрузкой).
// Запись в IndexedDB асинхронная и при закрытии вкладки может не успеть, поэтому несохранённая правка
// сначала синхронно кладётся в localStorage; при следующем запуске recoverPending() переносит её в хранилище.
export function flushSave() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
    writePending();
    save();
  }
}

function writePending() {
  if (!project) return;
  try {
    localStorage.setItem(pendingKey(project.id), JSON.stringify({ id: project.id, at: Date.now(), data: project }));
  } catch (e) { /* места нет: остаётся обычное сохранение */ }
}

function clearPending(id) {
  try {
    localStorage.removeItem(pendingKey(id));
    const raw = localStorage.getItem(PENDING_LEGACY);
    if (raw) {
      const rec = JSON.parse(raw);
      if (!rec || rec.id === id) localStorage.removeItem(PENDING_LEGACY);
    }
  } catch (e) {
    try { localStorage.removeItem(PENDING_LEGACY); } catch (e2) { /* нет доступа */ }
  }
}

// При запуске: если в прошлый раз вкладку закрыли до записи в хранилище, переносим запасные копии.
// Копия берётся, только если проект ещё есть в хранилище и копия новее сохранённой версии.
// Копию проекта, который сейчас открыт в другой вкладке, та вкладка запишет сама: её не трогаем, если она свежая.
export async function recoverPending() {
  let keys = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k === PENDING_LEGACY || k.startsWith(PENDING_PREFIX))) keys.push(k);
    }
  } catch (e) { keys = []; }
  let recovered = false;
  let rows = null;
  for (const key of keys) {
    let rec = null;
    try { rec = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { rec = null; }
    if (!rec || !rec.id || !rec.data) { try { localStorage.removeItem(key); } catch (e) { /* нет доступа */ } continue; }
    try {
      if (!rows) rows = await db.listProjects();
      const row = rows.find((r) => r.id === rec.id);
      if (row && rec.at > row.updated) {
        await db.saveProject(rec.data);
        recovered = true;
      }
      localStorage.removeItem(key);
    } catch (e) { /* хранилище недоступно: копия остаётся до следующего запуска */ }
  }
  return recovered;
}

// ---- буфер блоков (Cmd+C / Cmd+V) ----
// Хранится в localStorage: доступен и между страницами, и между проектами одного браузера.

export function copyBlockToClipboard(block) {
  try {
    localStorage.setItem(CLIP_KEY, JSON.stringify({ kind: 'block', block: clone(block) }));
    return true;
  } catch (e) {
    return false;
  }
}

export function readClipboard() {
  try {
    const raw = localStorage.getItem(CLIP_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && data.kind === 'block' && data.block ? data : null;
  } catch (e) {
    return null;
  }
}
