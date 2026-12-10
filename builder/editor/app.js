// Точка входа редактора: сборка интерфейса, подписки на состояние, горячие клавиши, выгрузка и предпросмотр.
// Холст, панель, библиотека и окна — в соседних модулях editor/. Данные — в io/db.js, правки — в editor/ops.js.

import { loadPacks } from '../blocks/index.js';
import { renderPage } from '../engine/render.js';
import * as db from '../io/db.js';
import * as st from './state.js';
import * as ops from './ops.js';
import { createCanvas } from './canvas.js';
import { createPanel } from './panel.js';
import { openLibrary, saveToMine } from './library.js';
import { createStart } from './start.js';
import { openSiteSettings, openPages } from './site.js';
import { ensureMedia, mediaUrl } from './media.js';
import { icon } from './icons.js';
import { el, toast, hasModal } from './dialogs.js';
import { openHelp } from './help.js';

const $ = (id) => document.getElementById(id);

const ui = {
  app: $('app'),
  start: $('start'),
  projName: $('proj-name'),
  pageSelect: $('page-select'),
  btnPages: $('btn-pages'),
  btnUndo: $('btn-undo'),
  btnRedo: $('btn-redo'),
  widths: $('widths'),
  saveState: $('save-state'),
  btnProjects: $('btn-projects'),
  btnPreview: $('btn-preview'),
  btnExport: $('btn-export'),
  btnSite: $('btn-site'),
  host: $('canvas-host'),
  panel: $('panel'),
};

// Значки кнопок верхней панели.
const TOP_ICONS = [
  [ui.btnUndo, 'undo-2'], [ui.btnRedo, 'redo-2'],
];
for (const [btn, name] of TOP_ICONS) btn.innerHTML = icon(name);
// На узком окне (до 1600) эти кнопки показывают только значок; подпись остаётся в aria-label и подсказке.
for (const [btn, name] of [[$('btn-help'), 'circle-help'], [ui.btnPreview, 'monitor'], [ui.btnSite, 'settings']]) {
  const text = btn.textContent.trim();
  btn.innerHTML = `<span class="ed-btn__fold-ico">${icon(name)}</span><span class="ed-btn__fold-text">${text}</span>`;
  btn.title = text;
}
ui.btnUndo.setAttribute('aria-label', 'Отменить');
ui.btnRedo.setAttribute('aria-label', 'Повторить');

let lastPageId = null;
let lastBlockId = null;

const canvas = createCanvas({
  host: ui.host,
  onOpenLibrary(index) {
    openLibrary({ index, onInserted: (id) => { canvas.sync(); canvas.scrollToBlock(id); } });
  },
  onOpenPanel(tab, id) {
    panel.show(tab, id);
  },
  onShortcut: handleShortcut,
  onSaveMyBlock(block, name) {
    saveToMine(block, name);
  },
});

const panel = createPanel({ root: ui.panel });

const start = createStart({
  root: ui.start,
  onOpen: openProject,
  currentId: () => (st.getProject() && !ui.app.hidden ? st.getProject().id : null),
});

// ---- открытие проекта ----

// Вкладка помнит свой проект (sessionStorage): при перезагрузке открывается он, а не тот, что последним
// открыли в другой вкладке. Общая настройка lastProject — для новой вкладки.
const TAB_KEY = 'astro-constructor-tab-project';

async function openProject(project) {
  ui.app.hidden = false;
  st.setProject(project);   // подписчик 'load' перезагружает холст и панель
  ensureMedia(project, () => canvas.reload());
  try { sessionStorage.setItem(TAB_KEY, project.id); } catch (e) { /* нет доступа */ }
  announceOpen(project.id);
  await db.setSetting('lastProject', project.id).catch(() => {});
  showFirstTip();
}

// ---- один проект в двух вкладках ----
// Две вкладки с разными проектами работают независимо. Один и тот же проект в двух вкладках затирал бы
// правки друг друга (сохраняется последняя запись), поэтому вкладки сообщают друг другу, что открыто.
const tabId = Math.random().toString(36).slice(2);
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('astro-constructor') : null;
let warnedTwin = '';
function warnTwin(id) {
  if (warnedTwin === id) return;
  warnedTwin = id;
  toast('Этот проект открыт ещё в одной вкладке. Правьте его в одной вкладке, иначе правки затрут друг друга', { ms: 8000 });
}
function announceOpen(id) {
  warnedTwin = '';
  if (channel) channel.postMessage({ type: 'open', id, tab: tabId });
}
if (channel) {
  channel.addEventListener('message', (e) => {
    const m = e.data || {};
    const mine = st.getProject() && !ui.app.hidden ? st.getProject().id : null;
    if (!mine || m.tab === tabId || m.id !== mine) return;
    if (m.type === 'open') {
      channel.postMessage({ type: 'here', id: mine, tab: tabId });
      warnTwin(mine);
    }
    if (m.type === 'here') warnTwin(mine);
  });
}

// ---- подсказка при первом входе ----
// Один раз: где хранится работа и как сохранить проект файлом. Полоса под верхней панелью занимает своё место
// в раскладке (ничего не перекрывает) и закрывается кнопкой «Понятно».
async function showFirstTip() {
  if (document.querySelector('.ed-tip')) return;
  const seen = await db.getSetting('tip-storage-seen', false).catch(() => true);
  if (seen) return;
  const ok = el('button', { class: 'ed-btn ed-btn--small ed-btn--primary', type: 'button' }, 'Понятно');
  const help = el('button', { class: 'ed-btn ed-btn--small', type: 'button' }, 'Как пользоваться');
  const tip = el('div', { class: 'ed-tip', role: 'note', 'aria-label': 'Подсказка' }, [
    el('span', { class: 'ed-tip__ico', html: icon('save') }),
    el('p', { class: 'ed-tip__text' }, [
      el('b', {}, 'Работа сохраняется сама, в этом браузере. '),
      'Чтобы сохранить копию или перенести сайт на другой компьютер, выгрузите файл проекта: «Выгрузить» → «Файл проекта».',
    ]),
    help,
    ok,
  ]);
  const close = () => { tip.remove(); ui.app.classList.remove('has-tip'); db.setSetting('tip-storage-seen', true).catch(() => {}); };
  ok.addEventListener('click', close);
  help.addEventListener('click', () => openHelp());
  ui.app.insertBefore(tip, ui.app.querySelector('.ed-workspace'));
  ui.app.classList.add('has-tip');
}

// ---- подписка на состояние ----

st.subscribe((ev) => {
  if (ev.type === 'load') {
    lastPageId = st.getPageId();
    lastBlockId = null;
    canvas.reload();
    refreshTop();
    panel.refresh();
    return;
  }
  if (ev.type === 'select') {
    const pageChanged = st.getPageId() !== lastPageId;
    lastPageId = st.getPageId();
    lastBlockId = st.getBlockId();
    if (pageChanged) canvas.sync();
    canvas.positionOverlay();
    panel.refresh(ev);
    refreshTop();
    return;
  }
  if (ev.type === 'change') {
    const pageChanged = st.getPageId() !== lastPageId;
    lastPageId = st.getPageId();
    canvas.sync(ev.hint || null);
    if (pageChanged) canvas.positionOverlay();
    panel.refresh(ev);
    refreshTop();
    return;
  }
  if (ev.type === 'history') {
    ui.btnUndo.disabled = !ev.canUndo;
    ui.btnRedo.disabled = !ev.canRedo;
    ui.btnUndo.title = ev.canUndo ? 'Отменить: ' + ev.undo : 'Отменить';
    ui.btnRedo.title = ev.canRedo ? 'Повторить: ' + ev.redo : 'Повторить';
    return;
  }
  if (ev.type === 'save') {
    const text = {
      idle: '',
      saving: 'Сохраняем…',
      saved: 'Сохранено',
      error: 'Не сохранено',
    }[ev.state] || '';
    ui.saveState.textContent = text;
    ui.saveState.title = ev.state === 'error' ? (ev.error || '') : '';
    ui.saveState.classList.toggle('is-error', ev.state === 'error');
  }
});

// Верхняя панель: название, список страниц, ширина холста.
function refreshTop() {
  const p = st.getProject();
  if (!p) return;
  if (document.activeElement !== ui.projName) ui.projName.value = p.name || '';
  ui.pageSelect.innerHTML = '';
  for (const pg of p.pages) {
    const o = el('option', { value: pg.id }, pg.slug ? `${pg.title} · /${pg.slug}` : pg.title);
    if (pg.id === st.getPageId()) o.selected = true;
    ui.pageSelect.appendChild(o);
  }
}

// название сохраняется по ходу набора (одним шагом отмены), пустое — не записывается
ui.projName.addEventListener('input', () => {
  const v = ui.projName.value.trim();
  if (!v || (st.getProject() && st.getProject().name === v)) return;
  st.commit('Название проекта', (d) => { d.name = v; }, { coalesce: 'project-name' });
});
ui.projName.addEventListener('change', () => {
  if (!ui.projName.value.trim()) refreshTop();
});

ui.pageSelect.addEventListener('change', () => {
  st.select({ page: ui.pageSelect.value, block: null });
});

ui.btnPages.addEventListener('click', () => openPages());
ui.btnUndo.addEventListener('click', () => st.undo());
ui.btnRedo.addEventListener('click', () => st.redo());
ui.btnSite.addEventListener('click', () => openSiteSettings());
$('btn-help').addEventListener('click', () => openHelp());
ui.btnProjects.addEventListener('click', () => {
  st.flushSave();
  start.show();
});

ui.btnPreview.addEventListener('click', () => {
  const p = st.getProject();
  const page = st.currentPage();
  if (!p || !page) return;
  const html = renderPage(p, page.id, { mode: 'preview', media: mediaUrl });
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const w = window.open(url, '_blank');
  if (!w) toast('Браузер заблокировал новую вкладку. Разрешите всплывающие окна для этой страницы');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
});

ui.btnExport.addEventListener('click', async () => {
  const p = st.getProject();
  if (!p) return;
  st.flushSave();
  let mod = null;
  try {
    mod = await import('../io/export.js');
  } catch (e) {
    mod = null;
  }
  const fn = mod && (mod.exportSite || mod.default);
  if (typeof fn !== 'function') {
    toast('Модуль выгрузки ещё не подключён');
    return;
  }
  try {
    // окно выгрузки само сообщает, что собрано и скачано
    await fn(p, {
      getFile: db.getFile,
      mediaUrl,
      openProject: (id) => { st.flushSave(); start.openById(id); },
    });
  } catch (e) {
    toast('Не удалось выгрузить сайт: ' + (e && e.message ? e.message : 'ошибка'));
  }
});

// Ширина холста: компьютер 1440, планшет 768, телефон 390.
function setWidth(w) {
  canvas.setWidth(w);
  ui.widths.querySelectorAll('button').forEach((b) => {
    const on = Number(b.dataset.w) === w;
    b.setAttribute('aria-checked', String(on));
    b.classList.toggle('is-on', on);
  });
  ui.widths.dataset.current = String(w);
  localStorage.setItem('astro-constructor-width', String(w));
}

ui.widths.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-w]');
  if (b) setWidth(Number(b.dataset.w));
});

// ---- горячие клавиши ----

function isEditable(t) {
  return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
}

function handleShortcut(e) {
  // открыто окно или свободный холст: у них свои клавиши (иначе Cmd+Z и Delete сработали бы и в редакторе страницы)
  if (hasModal() || document.querySelector('.zx')) return;
  const mod = e.metaKey || e.ctrlKey;
  const key = String(e.key || '').toLowerCase();
  const editable = isEditable(e.target);
  const id = st.getBlockId();
  const inPanel = !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('#panel'));

  if (mod && key === 'z' && !e.shiftKey) {
    if (editable) return;
    e.preventDefault();
    st.undo();
    return;
  }
  if (mod && ((key === 'z' && e.shiftKey) || key === 'y')) {
    if (editable) return;
    e.preventDefault();
    st.redo();
    return;
  }
  if (editable || inPanel) return;

  if (mod && key === 'd') {
    if (!id) return;
    e.preventDefault();
    ops.duplicateBlock(id);
    return;
  }
  if (mod && key === 'c') {
    const win = e.view || window;
    if (win.getSelection && String(win.getSelection()).length) return;
    if (!id) return;
    const loc = st.findBlockLocation(id);
    if (!loc) return;
    e.preventDefault();
    st.copyBlockToClipboard(loc.block);
    toast('Блок скопирован');
    return;
  }
  if (mod && key === 'v') {
    const clip = st.readClipboard();
    if (!clip) return;
    e.preventDefault();
    const loc = id ? st.findBlockLocation(id) : null;
    const index = loc ? loc.index + 1 : null;
    const pageId = loc ? loc.page.id : st.getPageId();
    ops.insertBlock({ block: clip.block, index, pageId, desc: 'Вставить блок' });
    return;
  }
  // Alt + стрелка: выбранный блок выше или ниже
  if (e.altKey && !mod && (key === 'arrowup' || key === 'arrowdown') && id) {
    e.preventDefault();
    if (ops.moveBlockBy(id, key === 'arrowup' ? -1 : 1)) canvas.scrollToBlock(id);
    return;
  }
  if ((key === 'delete' || key === 'backspace') && id && !mod) {
    e.preventDefault();
    ops.deleteBlock(id);
  }
}

document.addEventListener('keydown', (e) => {
  if (e.target && e.target.ownerDocument !== document) return; // из холста обрабатывает холст
  handleShortcut(e);
});

// ---- запуск ----

async function boot() {
  await loadPacks();
  // адрес файла шрифтов и поведение по умолчанию уже в engine; здесь — стартовый экран
  const width = Number(localStorage.getItem('astro-constructor-width')) || 1440;
  setWidth([1440, 768, 390].includes(width) ? width : 1440);

  let opened = false;
  try {
    // правка, которая не успела записаться при закрытии вкладки
    if (await st.recoverPending()) toast('Восстановлена последняя правка, которая не успела сохраниться');
    let own = null;
    try { own = sessionStorage.getItem(TAB_KEY); } catch (e) { own = null; }
    const shared = await db.getSetting('lastProject', null);
    // проект этой вкладки (если его не удалили), иначе последний открытый
    let project = own ? await db.loadProject(own) : null;
    if (!project && shared) project = await db.loadProject(shared);
    if (project) {
      await openProject(project);
      opened = true;
    }
  } catch (e) {
    toast('Хранилище недоступно: ' + (e && e.message ? e.message : 'ошибка'));
  }
  if (!opened) {
    ui.app.hidden = true;
    start.show();
  }
}

// Предупреждение, если пользователь закрывает вкладку с несохранённой правкой.
window.addEventListener('beforeunload', () => st.flushSave());
window.addEventListener('pagehide', () => st.flushSave());
// вкладку свернули или переключили: сохранить сразу, не дожидаясь паузы автосохранения
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') st.flushSave(); });

boot().catch((e) => {
  console.error('[редактор] ' + (e && e.message));
  ui.start.hidden = false;
  ui.start.classList.add('is-open');
  ui.start.textContent = 'Не удалось запустить редактор: ' + (e && e.message ? e.message : 'ошибка');
});
