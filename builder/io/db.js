// Хранилище редактора: IndexedDB. Три хранилища: projects (JSON проекта), files (картинки и ролики
// как Blob вместе с метаданными), settings (ключ–значение: буфер блока, последний проект и т. п.).
// Сайт без сервера: всё лежит в браузере пользователя.

const DB_NAME = 'astro-constructor';
const DB_VERSION = 1;
const STORES = ['projects', 'files', 'settings'];

let dbPromise = null;

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('Этот браузер не поддерживает IndexedDB'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { dbPromise = null; reject(req.error || new Error('Не удалось открыть хранилище')); };
    req.onblocked = () => { dbPromise = null; reject(new Error('Хранилище открыто в другой вкладке. Закройте её и обновите страницу')); };
  });
  return dbPromise;
}

function tx(store, mode, fn) {
  return open().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    let result;
    const req = fn(s);
    if (req) req.onsuccess = () => { result = req.result; };
    t.oncomplete = () => resolve(result);
    t.onerror = () => reject(t.error || new Error('Ошибка хранилища'));
    t.onabort = () => reject(t.error || new Error('Запись прервана'));
  }));
}

function getAll(store) {
  return open().then((db) => new Promise((resolve, reject) => {
    const req = db.transaction(store, 'readonly').objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  }));
}

// ---- проекты ----

// Список без тяжёлых полей: имя, id, даты, число страниц.
export async function listProjects() {
  const rows = await getAll('projects');
  return rows
    .map((r) => ({
      id: r.id,
      name: r.name || 'Без названия',
      updated: r.updated || 0,
      created: r.created || 0,
      pages: Array.isArray(r.data && r.data.pages) ? r.data.pages.length : 0,
    }))
    .sort((a, b) => b.updated - a.updated);
}

export async function saveProject(project) {
  if (!project || !project.id) throw new Error('У проекта нет id');
  const prev = await tx('projects', 'readonly', (s) => s.get(project.id)).catch(() => null);
  const now = Date.now();
  const row = {
    id: project.id,
    name: project.name || 'Без названия',
    created: (prev && prev.created) || now,
    updated: now,
    data: project,
  };
  await tx('projects', 'readwrite', (s) => s.put(row));
  return row.updated;
}

export async function loadProject(id) {
  const row = await tx('projects', 'readonly', (s) => s.get(id));
  return row ? row.data : null;
}

// Идентификаторы файлов, на которые ссылается проект (media:<id> в любых полях и реестр media).
function mediaIdsOf(project) {
  const ids = new Set(Object.keys((project && project.media) || {}));
  const text = JSON.stringify(project || {}) || '';
  const re = /media:([A-Za-z0-9_-]+)/g;
  let m;
  while ((m = re.exec(text))) ids.add(m[1]);
  return ids;
}

// Удаляет проект. Файлы удаляются только те, на которые не ссылается ни один другой проект
// (копии проектов делят файлы по id, поэтому общие файлы остаются).
export async function deleteProject(id) {
  const row = await tx('projects', 'readonly', (s) => s.get(id)).catch(() => null);
  const own = row && row.data ? mediaIdsOf(row.data) : new Set();
  await tx('projects', 'readwrite', (s) => s.delete(id));
  if (!own.size) return;
  const rest = await getAll('projects');
  const kept = new Set();
  for (const r of rest) {
    if (r.id === id || !r.data) continue;
    for (const fid of mediaIdsOf(r.data)) kept.add(fid);
  }
  for (const fid of own) {
    if (!kept.has(fid)) await tx('files', 'readwrite', (s) => s.delete(fid));
  }
}

// Занятое место в байтах: проекты (JSON) и файлы (картинки, ролики).
export async function storageUsage() {
  const [projects, files] = await Promise.all([getAll('projects'), getAll('files')]);
  let bytes = 0;
  for (const r of projects) bytes += new Blob([JSON.stringify(r.data || {})]).size;
  for (const f of files) bytes += Number(f.size) || (f.blob && f.blob.size) || 0;
  return bytes;
}

// Копия проекта: новый id, новое имя, те же файлы (файлы общие по id).
export async function copyProject(id, { genId } = {}) {
  const src = await loadProject(id);
  if (!src) throw new Error('Проект не найден');
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = (genId ? genId('proj') : 'proj-' + Date.now().toString(36));
  copy.name = `${src.name || 'Сайт'} (копия)`;
  await saveProject(copy);
  return copy;
}

// ---- файлы (картинки, ролики) ----

// meta: { name, type, w, h, size }. Blob хранится как есть.
export async function putFile(id, blob, meta = {}) {
  const row = {
    id,
    blob,
    name: meta.name || id,
    type: meta.type || (blob && blob.type) || '',
    w: meta.w || 0,
    h: meta.h || 0,
    size: blob ? blob.size : 0,
    created: Date.now(),
  };
  await tx('files', 'readwrite', (s) => s.put(row));
  return row;
}

export async function getFile(id) {
  return tx('files', 'readonly', (s) => s.get(id));
}

export async function deleteFile(id) {
  await tx('files', 'readwrite', (s) => s.delete(id));
}

// ---- настройки ----

export async function getSetting(key, fallback = null) {
  const row = await tx('settings', 'readonly', (s) => s.get(key));
  return row ? row.value : fallback;
}

export async function setSetting(key, value) {
  await tx('settings', 'readwrite', (s) => s.put({ id: key, value }));
}

export async function deleteSetting(key) {
  await tx('settings', 'readwrite', (s) => s.delete(key));
}
