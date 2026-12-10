// Файлы проекта: загрузка с компьютера (картинки уменьшаются и сохраняются webp), адреса в памяти страницы
// для холста и окно выбора файла (загрузка, встроенная библиотека, вставка адреса).

import * as db from '../io/db.js';
import * as st from './state.js';
import { genId } from '../engine/model.js';
import { icon } from './icons.js';
import { LIBRARY_IMAGES, LIBRARY_VIDEOS } from './library-assets.js';
import { openModal, el } from './dialogs.js';

const MAX_SIDE = 2400;
const urls = new Map();   // media id -> object URL
const loading = new Set();

// Адреса файлов проекта, которые уже загружены из IndexedDB.
export function mediaUrl(id) {
  return urls.get(id) || '';
}

// Загружает из IndexedDB все файлы, на которые ссылается проект. onLoaded() — когда что-то подгрузилось.
export async function ensureMedia(project, onLoaded) {
  const ids = Object.keys((project && project.media) || {});
  let changed = false;
  for (const id of ids) {
    if (urls.has(id) || loading.has(id)) continue;
    loading.add(id);
    try {
      const row = await db.getFile(id);
      if (row && row.blob) {
        urls.set(id, URL.createObjectURL(row.blob));
        changed = true;
      }
    } catch (e) {
      console.warn('[media] файл ' + id + ': ' + (e && e.message));
    } finally {
      loading.delete(id);
    }
  }
  if (changed && onLoaded) onLoaded();
}

// Картинка: уменьшение до 2400px по длинной стороне и webp. Ролик и SVG сохраняются как есть.
export async function prepareFile(file) {
  const isImage = /^image\//.test(file.type);
  const isVideo = /^video\//.test(file.type);
  if (!isImage && !isVideo) throw new Error('Выберите картинку или ролик');
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    const meta = await measure(file, isVideo);
    return { blob: file, type: file.type, name: file.name, ...meta };
  }
  if (isVideo) {
    if (file.size > 200 * 1024 * 1024) throw new Error('Ролик больше 200 МБ. Сожмите его перед загрузкой');
    const meta = await measure(file, true);
    return { blob: file, type: file.type, name: file.name, ...meta };
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
  if (bitmap.close) bitmap.close();
  const blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Не удалось сохранить картинку'))), 'image/webp', 0.9));
  return { blob, type: 'image/webp', name: file.name.replace(/\.[^.]+$/, '') + '.webp', w, h };
}

function measure(file, isVideo) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const done = (meta) => { URL.revokeObjectURL(url); resolve({ ...meta, size: file.size }); };
    if (isVideo) {
      const v = document.createElement('video');
      v.preload = 'metadata';
      v.onloadedmetadata = () => done({ w: v.videoWidth, h: v.videoHeight });
      v.onerror = () => done({ w: 0, h: 0 });
      v.src = url;
    } else {
      const img = new Image();
      img.onload = () => done({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => done({ w: 0, h: 0 });
      img.src = url;
    }
  });
}

// Сохраняет файл в IndexedDB и возвращает ссылку media:<id> и метаданные для project.media.
export async function storeFile(file) {
  const prepared = await prepareFile(file);
  const id = genId('m');
  await db.putFile(id, prepared.blob, { name: prepared.name, type: prepared.type, w: prepared.w, h: prepared.h });
  const url = URL.createObjectURL(prepared.blob);
  urls.set(id, url);
  const meta = { name: prepared.name, type: prepared.type, w: prepared.w || 0, h: prepared.h || 0, size: prepared.blob.size };
  // запись в проект: без неё после перезагрузки файл не загрузится из IndexedDB
  st.commit('Загрузить файл', (d) => { d.media = { ...(d.media || {}), [id]: meta }; });
  return { ref: 'media:' + id, meta };
}

// Подпись для поля: что за файл стоит за значением.
export function refLabel(ref) {
  const s = String(ref || '');
  if (!s) return 'Файл не выбран';
  if (s.startsWith('media:')) return 'Файл проекта';
  if (s.startsWith('../shared/')) return s.split('/').pop();
  return s.length > 48 ? s.slice(0, 45) + '…' : s;
}

// Окно выбора файла. kind: 'image' | 'video'. Возвращает Promise<string|null> — новое значение или null.
export function pickFile({ kind = 'image', current = '', project } = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      modal.close();
      resolve(value);
    };
    const modal = openModal({
      title: kind === 'video' ? 'Выбор ролика' : 'Выбор картинки',
      width: 760,
      onClose: () => { if (!settled) { settled = true; resolve(null); } },
      build(body) {
        const tabs = [
          ['upload', 'С компьютера'],
          ['library', 'Встроенная библиотека'],
          ['url', 'Вставить адрес'],
        ];
        const tabBar = el('div', { class: 'ed-tabs', role: 'tablist' });
        const pane = el('div', { class: 'ed-pane' });
        const show = (id) => {
          tabBar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
          pane.innerHTML = '';
          if (id === 'upload') paneUpload(pane, finish, kind);
          if (id === 'library') paneLibrary(pane, finish, kind, project);
          if (id === 'url') paneUrl(pane, finish, kind, current);
        };
        for (const [id, label] of tabs) {
          const b = el('button', { class: 'ed-tab', type: 'button', role: 'tab', 'data-tab': id }, label);
          b.addEventListener('click', () => show(id));
          tabBar.appendChild(b);
        }
        body.append(tabBar, pane);
        show(kind === 'video' && current && !/^media:/.test(current) ? 'library' : 'upload');
      },
    });
  });
}

function paneUpload(pane, finish, kind) {
  const input = el('input', { type: 'file', accept: kind === 'video' ? 'video/mp4,video/webm' : 'image/*', class: 'ed-file-input' });
  const status = el('p', { class: 'ed-hint', role: 'status' }, kind === 'video' ? 'Ролик MP4 или WebM, до 200 МБ.' : 'Картинка уменьшится до 2400 пикселей по длинной стороне и сохранится в webp.');
  const drop = el('label', { class: 'ed-drop', tabindex: '0' }, [
    el('span', { class: 'ed-drop__icon', html: icon(kind === 'video' ? 'video' : 'upload') }),
    el('span', {}, 'Выберите файл или перетащите его сюда'),
  ]);
  drop.appendChild(input);
  const handle = async (file) => {
    if (!file) return;
    status.textContent = 'Загружаем файл';
    try {
      const { ref, meta } = await storeFile(file);
      finish(ref);
      void meta;
    } catch (e) {
      status.textContent = e && e.message ? e.message : 'Не удалось загрузить файл';
      status.classList.add('ed-hint--error');
    }
  };
  input.addEventListener('change', () => handle(input.files && input.files[0]));
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('is-over');
    handle(e.dataTransfer.files && e.dataTransfer.files[0]);
  });
  pane.append(drop, status);
}

function paneLibrary(pane, finish, kind, project) {
  const list = kind === 'video' ? LIBRARY_VIDEOS : LIBRARY_IMAGES;
  const grid = el('div', { class: 'ed-lib-grid' });
  for (const item of list) {
    const media = kind === 'video'
      ? el('video', { src: item.src, muted: '', preload: 'metadata', class: 'ed-lib-grid__media' })
      : el('img', { src: item.src, alt: '', loading: 'lazy', class: 'ed-lib-grid__media' });
    const b = el('button', { class: 'ed-lib-grid__item', type: 'button', title: item.name, 'aria-label': 'Выбрать ' + item.name }, [
      media,
      el('span', { class: 'ed-lib-grid__name' }, item.name),
    ]);
    b.addEventListener('click', () => finish(item.src));
    grid.appendChild(b);
  }
  // уже загруженные в проект файлы тоже можно выбрать
  const own = Object.entries((project && project.media) || {}).filter(([, m]) => (kind === 'video' ? /^video\//.test(m.type || '') : /^image\//.test(m.type || '')));
  if (own.length) {
    grid.appendChild(el('p', { class: 'ed-lib-grid__head' }, 'Загруженные в проект'));
    for (const [id, m] of own) {
      const b = el('button', { class: 'ed-lib-grid__item', type: 'button', 'aria-label': 'Выбрать ' + (m.name || id) }, [
        el('span', { class: 'ed-lib-grid__name' }, m.name || id),
      ]);
      b.addEventListener('click', () => finish('media:' + id));
      grid.appendChild(b);
    }
  }
  pane.appendChild(grid);
}

function paneUrl(pane, finish, kind, current) {
  const input = el('input', { type: 'text', class: 'ed-input', placeholder: 'https://… или ../shared/…', value: /^media:/.test(current) ? '' : current, 'aria-label': 'Адрес файла' });
  const hint = el('p', { class: 'ed-hint' }, kind === 'video' ? 'Адрес ролика: https:// или путь к файлу сайта.' : 'Адрес картинки: https:// или путь к файлу сайта.');
  const ok = el('button', { class: 'ed-btn ed-btn--primary', type: 'button' }, 'Вставить');
  const submit = () => {
    const v = input.value.trim();
    if (!v) { hint.textContent = 'Укажите адрес файла'; return; }
    if (/^javascript:/i.test(v)) { hint.textContent = 'Такой адрес не подходит'; return; }
    finish(v);
  };
  ok.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  pane.append(input, hint, el('div', { class: 'ed-row ed-row--end' }, [ok]));
  setTimeout(() => input.focus(), 0);
}
