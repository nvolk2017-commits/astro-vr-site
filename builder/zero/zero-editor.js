// Окно свободного холста (блок type «zero»). openZeroEditor({ block, project, onSave }) открывает
// полноэкранное окно поверх редактора. «Готово» вызывает onSave(props), «Отмена» закрывает без изменений
// (с вопросом, если правки были). Данные и отрисовка элементов — в blocks/zero.js; здесь только окно.

import { el, confirmBox, toast } from '../editor/dialogs.js';
import * as db from '../io/db.js';
import { pickFile, mediaUrl, ensureMedia, refLabel } from '../editor/media.js';
import { buildCtx } from '../engine/render.js';
import { resolveColors, styleFor } from '../engine/theme.js';
import {
  ZERO_BP, ZERO_BP_IDS, ZERO_TOKENS, ZERO_NAMES, zeroNormalize, zeroNewEl, zeroHeights, zeroLayout,
  zeroVisualCss, zeroInner, zeroColorOk, zeroId,
} from '../blocks/zero.js';
import { zicon } from './zero-icons.js';

const CSS_HREF = new URL('./zero.css', import.meta.url).href;
const HISTORY = 50;
const SNAP = 6;            // порог прилипания, экранные px
const MIN_SIZE = 4;        // минимальный размер элемента, px артборда
const H_MIN = 120;
const H_MAX = 4000;
const BP_NAME = { d: '1200', t: '768', m: '360' };
const TOKEN_TITLE = {
  ink: 'Основной текст', soft: 'Вторичный текст', accent: 'Акцент', onAccent: 'Текст на акценте',
  accent2: 'Второй акцент', onAccent2: 'Текст на втором акценте', bg: 'Фон сайта', surface: 'Поверхность', line: 'Линия',
};
const ANIM_TITLE = { none: 'Нет', fade: 'Плавно', up: 'Снизу вверх', zoom: 'Увеличение' };
const WEIGHT_TITLE = [[300, 'Тонкий'], [400, 'Обычный'], [500, 'Средний'], [600, 'Полужирный'], [700, 'Жирный'], [800, 'Очень жирный']];
const KIND_ICON = { text: 'type', image: 'image', shape: 'square', button: 'button', video: 'video', html: 'file-code' };

// Таблица стилей окна грузится асинхронно: до её загрузки размеры холста не измеряются.
let cssPromise = null;
function ensureCss() {
  if (cssPromise) return cssPromise;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = CSS_HREF;
  link.setAttribute('data-zero-css', '');
  cssPromise = new Promise((resolve) => {
    link.addEventListener('load', () => resolve());
    link.addEventListener('error', () => resolve());
  });
  document.head.appendChild(link);
  return cssPromise;
}

const round2 = (n) => Math.round(n * 100) / 100;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const fmt = (n) => String(Math.round((Number(n) || 0) * 10) / 10);
const boxOf = (list) => {
  if (!list.length) return { x: 0, y: 0, w: 0, h: 0 };
  const x0 = Math.min(...list.map((r) => r.x));
  const y0 = Math.min(...list.map((r) => r.y));
  const x1 = Math.max(...list.map((r) => r.x + r.w));
  const y1 = Math.max(...list.map((r) => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};
const JSONcopy = (v) => JSON.parse(JSON.stringify(v));

// Выбор значка: кнопка с aria-label.
function iconBtn(name, label, onClick, extra = '') {
  const b = el('button', { class: 'zx-ibtn ' + extra, type: 'button', 'aria-label': label, title: label, html: zicon(name) });
  b.addEventListener('click', (ev) => { ev.stopPropagation(); onClick(); });
  return b;
}

// Поля панели свойств.
function numberField(label, value, apply, opts = {}) {
  const inp = el('input', {
    class: 'zx-input', type: 'number', value: fmt(value), 'aria-label': label,
    min: opts.min, max: opts.max, step: opts.step || 1,
  });
  inp.addEventListener('change', () => {
    const v = parseFloat(String(inp.value).replace(',', '.'));
    if (!Number.isFinite(v)) { inp.value = fmt(value); return; }
    apply(v);
  });
  return el('label', { class: 'zx-field' }, [el('span', {}, label), inp]);
}

function textField(label, value, apply, placeholder = '', max = 500) {
  const inp = el('input', { class: 'zx-input', type: 'text', value: value || '', placeholder, maxlength: String(max), 'aria-label': label });
  inp.addEventListener('change', () => apply(inp.value.trim()));
  return el('label', { class: 'zx-field' }, [el('span', {}, label), inp]);
}

function selectField(label, options, value, apply) {
  const sel = el('select', { class: 'zx-select', 'aria-label': label });
  for (const [v, t] of options) {
    const o = el('option', { value: v }, t);
    if (String(v) === String(value)) o.selected = true;
    sel.appendChild(o);
  }
  sel.addEventListener('change', () => apply(sel.value));
  return el('label', { class: 'zx-field' }, [el('span', {}, label), sel]);
}

function checkField(label, checked, apply) {
  const cb = el('input', { type: 'checkbox', 'aria-label': label });
  cb.checked = !!checked;
  cb.addEventListener('change', () => apply(cb.checked));
  return el('label', { class: 'zx-check' }, [cb, el('span', {}, label)]);
}

function segField(label, options, value, apply) {
  const group = el('div', { class: 'zx-seg', role: 'group', 'aria-label': label });
  for (const [v, t, ic] of options) {
    const b = el('button', { type: 'button', 'aria-pressed': String(v === value), 'aria-label': t, title: t, html: ic ? zicon(ic) : '', });
    if (!ic) b.textContent = t;
    b.addEventListener('click', () => apply(v));
    group.appendChild(b);
  }
  return el('div', { class: 'zx-field' }, [el('span', {}, label), group]);
}

// Цвет: токен темы, «нет» (если разрешено) или свой #hex.
function colorField(label, value, allowNone, apply) {
  const isToken = ZERO_TOKENS.includes(value) || value === 'none';
  const opts = [];
  if (allowNone) opts.push(['none', 'Нет']);
  for (const t of ZERO_TOKENS) opts.push([t, TOKEN_TITLE[t]]);
  opts.push(['custom', 'Свой цвет']);
  const sel = el('select', { class: 'zx-select', 'aria-label': label });
  for (const [v, t] of opts) {
    const o = el('option', { value: v }, t);
    if ((isToken && v === value) || (!isToken && v === 'custom')) o.selected = true;
    sel.appendChild(o);
  }
  const hex = el('input', {
    class: 'zx-input', type: 'text', value: isToken ? '' : value, placeholder: '#RRGGBB',
    'aria-label': label + ', свой цвет', maxlength: '40',
  });
  sel.addEventListener('change', () => {
    if (sel.value === 'custom') { hex.focus(); return; }
    apply(sel.value);
  });
  hex.addEventListener('change', () => {
    const v = hex.value.trim();
    if (!zeroColorOk(v)) { toast('Цвет указывается как #RRGGBB'); hex.value = isToken ? '' : value; return; }
    apply(v);
  });
  return el('div', { class: 'zx-field' }, [el('span', {}, label), el('div', { class: 'zx-row2' }, [sel, hex])]);
}

export function openZeroEditor(opts = {}) {
  const { block, project, onSave } = opts;
  if (!block) return null;
  const cssLoaded = ensureCss();

  let props = zeroNormalize(block.props);
  const startJson = JSON.stringify(props);
  let lastJson = startJson;
  const past = [];
  const future = [];
  let bp = 'd';
  let sel = new Set();
  let gridOn = true;
  let zoomMul = 1;
  let zoom = 1;
  let guides = [];
  let marquee = null;
  let editing = null;
  let clip = [];
  let gesture = null;
  let dragId = null;
  let closed = false;
  const theme = (project && project.theme) || {};
  const ctx = buildCtx(project || {}, null, { mode: 'edit', media: (id) => mediaUrl(id) });

  // ── Черновик ──────────────────────────────────────────────────
  // Правки живут в памяти до «Готово» и сохраняются черновиком в хранилище (не реже раза в 2 с).
  // При следующем открытии блока черновик предлагается к восстановлению. «Готово» и «Отмена» его удаляют.
  const DRAFT_KEY = project ? `zero-draft:${project.id}:${block.id}` : '';
  const DRAFT_DELAY = 1000;
  let draftTimer = null;
  function scheduleDraft() {
    if (!DRAFT_KEY || closed || draftTimer) return;
    // таймер не сбрасывается при новых правках: черновик пишется не реже раза в секунду
    draftTimer = setTimeout(saveDraft, DRAFT_DELAY);
  }
  function saveDraft() {
    draftTimer = null;
    if (!DRAFT_KEY || closed) return;
    const work = lastJson === startJson
      ? db.deleteSetting(DRAFT_KEY)
      : db.setSetting(DRAFT_KEY, { at: Date.now(), props: JSONcopy(props) });
    work.catch(() => {});
  }
  function dropDraft() {
    if (!DRAFT_KEY) return;
    if (draftTimer) { clearTimeout(draftTimer); draftTimer = null; }
    db.deleteSetting(DRAFT_KEY).catch(() => {});
  }

  // ── Разметка окна ─────────────────────────────────────────────
  const root = el('div', { class: 'zx', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Свободный холст' });

  const segBtns = {};
  const seg = el('div', { class: 'zx-seg', role: 'group', 'aria-label': 'Ширина артборда' });
  for (const b of ZERO_BP_IDS) {
    const btn = el('button', { type: 'button', 'aria-pressed': 'false', 'data-bp': b, title: 'Артборд ' + BP_NAME[b] + ' px' }, BP_NAME[b]);
    btn.addEventListener('click', () => setBp(b));
    segBtns[b] = btn;
    seg.appendChild(btn);
  }
  const badge = el('span', { class: 'zx-badge', 'aria-live': 'polite' });
  const gridBtn = el('button', { class: 'zx-ibtn', type: 'button', 'aria-label': 'Сетка', title: 'Сетка', html: zicon('layout-grid') });
  gridBtn.addEventListener('click', () => { gridOn = !gridOn; renderAll(); });
  const zoomOut = iconBtn('minus', 'Уменьшить', () => { zoomMul = clamp(zoomMul / 1.2, 0.4, 3); fitZoom(); renderAll(); });
  const zoomIn = iconBtn('plus', 'Увеличить', () => { zoomMul = clamp(zoomMul * 1.2, 0.4, 3); fitZoom(); renderAll(); });
  const zoomLbl = el('span', { class: 'zx-zoom', 'aria-live': 'polite' });
  const zoomFit = el('button', { class: 'zx-btn zx-btn--small', type: 'button' }, 'По размеру');
  zoomFit.addEventListener('click', () => { zoomMul = 1; fitZoom(); renderAll(); });
  const undoBtn = iconBtn('undo-2', 'Отменить правку (Cmd+Z)', () => undo());
  const redoBtn = iconBtn('redo-2', 'Повторить правку (Shift+Cmd+Z)', () => redo());
  const cancelBtn = el('button', { class: 'zx-btn', type: 'button' }, 'Отмена');
  cancelBtn.addEventListener('click', () => requestClose());
  const doneBtn = el('button', { class: 'zx-btn zx-btn--primary', type: 'button' }, 'Готово');
  doneBtn.addEventListener('click', () => done());

  const top = el('header', { class: 'zx-top' }, [
    el('div', { class: 'zx-top__l' }, [el('span', { class: 'zx-title' }, 'Свободный холст'), el('span', { class: 'zx-sub' }, 'элементы и координаты')]),
    el('div', { class: 'zx-top__m' }, [seg, badge, gridBtn, zoomOut, zoomLbl, zoomIn, zoomFit]),
    el('div', { class: 'zx-top__r' }, [undoBtn, redoBtn, cancelBtn, doneBtn]),
  ]);

  const addBox = el('div', { class: 'zx-sec' });
  const layerList = el('div', { class: 'zx-layers', role: 'listbox', 'aria-label': 'Слои' });
  const layersHead = el('div', { class: 'zx-sec zx-layers__head' });
  const left = el('aside', { class: 'zx-left', 'aria-label': 'Добавить и слои' }, [addBox, el('div', { class: 'zx-sec zx-sec--flush' }, [layersHead, layerList])]);

  const stage = el('main', { class: 'zx-stage', 'aria-label': 'Артборд' });
  const box = el('div', { class: 'zx-box' });
  const art = el('div', { class: 'zx-art', role: 'application', 'aria-label': 'Артборд свободного холста' });
  const hh = el('div', { class: 'zx-hh', role: 'separator', 'aria-orientation': 'horizontal', 'aria-label': 'Высота артборда, тянуть за нижний край', title: 'Тянуть, чтобы поменять высоту' });
  box.append(art, hh);
  stage.appendChild(box);

  const right = el('aside', { class: 'zx-right', 'aria-label': 'Свойства' });
  const body = el('div', { class: 'zx-body' }, [left, stage, right]);
  root.append(top, body);

  // ── Состояние и история ───────────────────────────────────────
  const A = () => ZERO_BP[bp];
  const H = () => zeroHeights(props)[bp];
  const byId = (id) => props.els.find((e) => e.id === id) || null;
  const selEls = () => props.els.filter((e) => sel.has(e.id));

  // Позиция элемента в текущем артборде. Для своих координат ширины создаётся копия наследуемой геометрии.
  function ownPos(e) {
    if (bp === 'd') return e.pos.d;
    if (!e.pos[bp]) e.pos[bp] = zeroLayout(e, bp);
    return e.pos[bp];
  }
  const boundsOf = (list) => boxOf(list.map((e) => zeroLayout(e, bp)));

  function commit() {
    const j = JSON.stringify(props);
    if (j === lastJson) return false;
    past.push(lastJson);
    if (past.length > HISTORY) past.shift();
    lastJson = j;
    future.length = 0;
    scheduleDraft();
    return true;
  }
  function restore(j) {
    props = JSON.parse(j);
    lastJson = j;
    sel = new Set([...sel].filter((id) => byId(id)));
    editing = null;
    scheduleDraft();
    renderAll();
  }
  function undo() {
    if (editing) finishEdit();
    if (!past.length) return;
    future.push(lastJson);
    restore(past.pop());
  }
  function redo() {
    if (editing) finishEdit();
    if (!future.length) return;
    past.push(lastJson);
    restore(future.pop());
  }

  function nextZ() {
    return props.els.reduce((m, e) => Math.max(m, e.z), -1) + 1;
  }

  // Добавление элемента: по центру текущего артборда и по центру 1200.
  function addElement(kind, patch = {}, size = null) {
    const e = zeroNewEl(kind);
    Object.assign(e, patch);
    if (size) { e.pos.d.w = size.w; e.pos.d.h = size.h; }
    const dh = zeroHeights(props).d;
    e.pos.d.x = Math.round((ZERO_BP.d - e.pos.d.w) / 2);
    e.pos.d.y = Math.round((dh - e.pos.d.h) / 2);
    if (bp !== 'd') {
      const L = { ...e.pos.d };
      L.x = Math.round((ZERO_BP[bp] - L.w) / 2);
      L.y = Math.round((H() - L.h) / 2);
      e.pos[bp] = L;
    }
    e.z = nextZ();
    props.els.push(e);
    sel = new Set([e.id]);
    commit();
    renderAll();
    return e;
  }

  async function chooseFile(id, kind) {
    const e = byId(id);
    if (!e) return;
    const ref = await pickFile({ kind, current: kind === 'video' ? e.src : e.src, project });
    if (ref == null) return;
    const cur = byId(id);
    if (!cur) return;
    cur.src = ref;
    commit();
    renderAll();
  }

  // ── Геометрия и масштаб ───────────────────────────────────────
  function toArt(cx, cy) {
    const r = art.getBoundingClientRect();
    return { x: (cx - r.left) / zoom, y: (cy - r.top) / zoom };
  }

  function fitZoom() {
    const cw = stage.clientWidth - 96;
    const ch = stage.clientHeight - 136;
    const base = Math.min(cw / A(), ch / H(), 1.5);
    zoom = clamp(base * zoomMul, 0.15, 3);
  }

  function targets(exclude) {
    const Aw = A();
    const Ah = H();
    const xs = [0, Aw / 2, Aw];
    const ys = [0, Ah / 2, Ah];
    for (const e of props.els) {
      if (exclude.has(e.id) || e.hide[bp]) continue;
      const L = zeroLayout(e, bp);
      xs.push(L.x, L.x + L.w / 2, L.x + L.w);
      ys.push(L.y, L.y + L.h / 2, L.y + L.h);
    }
    return { xs, ys };
  }

  // Ближайшая цель для набора значений в пределах порога. Возвращает смещение и линию-подсказку.
  function snapAxis(vals, list) {
    const thr = SNAP / zoom;
    let best = null;
    for (const v of vals) {
      for (const t of list) {
        const d = t - v;
        if (Math.abs(d) <= thr && (!best || Math.abs(d) < Math.abs(best.delta))) best = { delta: d, at: t };
      }
    }
    return best || { delta: 0, at: null };
  }

  function setBp(next) {
    if (next === bp) return;
    if (editing) finishEdit();
    bp = next;
    fitZoom();
    renderAll();
  }

  // ── Отрисовка холста ──────────────────────────────────────────
  function elementNode(e) {
    const L = zeroLayout(e, bp);
    const Aw = A();
    const u = { d: (px) => round2(px * Aw / ZERO_BP.d) + 'px' };
    const style = 'left:' + L.x + 'px;top:' + L.y + 'px;width:' + L.w + 'px;height:' + L.h + 'px;z-index:' + Math.round(e.z) +
      ';font-size:' + L.fs + 'px;' + zeroVisualCss(e, u);
    const cls = ['zx-el', 'zx-el--' + e.kind];
    if (e.hide[bp]) cls.push('is-off');
    if (e.lock) cls.push('is-locked');
    if (editing === e.id) cls.push('is-editing');
    const node = el('div', { class: cls.join(' '), 'data-id': e.id, style });
    node.innerHTML = zeroInner(e, ctx, props.els.indexOf(e));
    if (editing === e.id) node.setAttribute('contenteditable', 'true');
    return node;
  }

  function selectionNode(list) {
    const bb = boundsOf(list);
    const single = list.length === 1 ? list[0] : null;
    const wrap = el('div', {
      class: 'zx-sel' + (single ? '' : ' zx-sel--group'),
      style: 'left:' + bb.x + 'px;top:' + bb.y + 'px;width:' + bb.w + 'px;height:' + bb.h + 'px;' +
        (single && single.rot ? 'rotate:' + round2(single.rot) + 'deg;' : ''),
    });
    const frag = document.createDocumentFragment();
    frag.appendChild(wrap);
    if (single && !single.lock && editing !== single.id) {
      const stem = el('div', { class: 'zx-stem', style: 'left:50%;top:' + (-24 / zoom) + 'px;height:' + (24 / zoom) + 'px' });
      wrap.appendChild(stem);
      const dirs = [['nw', 0, 0], ['n', 0.5, 0], ['ne', 1, 0], ['e', 1, 0.5], ['se', 1, 1], ['s', 0.5, 1], ['sw', 0, 1], ['w', 0, 0.5]];
      for (const [k, fx, fy] of dirs) {
        wrap.appendChild(el('div', { class: 'zx-h zx-h--' + k, 'data-h': k, style: 'left:' + fx * 100 + '%;top:' + fy * 100 + '%' }));
      }
      wrap.appendChild(el('div', { class: 'zx-h zx-h--rot', 'data-h': 'rot', style: 'left:50%;top:' + (-24 / zoom) + 'px' }));
    }
    return frag;
  }

  function renderCanvas() {
    const Aw = A();
    const Ah = H();
    art.style.width = Aw + 'px';
    art.style.height = Ah + 'px';
    art.style.transform = 'scale(' + zoom + ')';
    art.style.setProperty('--zx-z', String(zoom));
    box.style.width = Aw * zoom + 'px';
    box.style.height = Ah * zoom + 'px';
    hh.style.top = Ah * zoom + 12 + 'px';
    hh.title = 'Высота ' + Math.round(Ah) + ' px. Тянуть за нижний край';

    const frag = document.createDocumentFragment();
    if (gridOn) frag.appendChild(el('div', { class: 'zx-grid' }));
    const order = props.els.slice().sort((a, b) => a.z - b.z);
    for (const e of order) frag.appendChild(elementNode(e));
    const list = selEls();
    if (list.length) frag.appendChild(selectionNode(list));
    for (const g of guides) {
      frag.appendChild(g.axis === 'x'
        ? el('div', { class: 'zx-guide zx-guide--x', style: 'left:' + g.at + 'px;height:' + Ah + 'px' })
        : el('div', { class: 'zx-guide zx-guide--y', style: 'top:' + g.at + 'px;width:' + Aw + 'px' }));
    }
    if (marquee) {
      const x = Math.min(marquee.x0, marquee.x1);
      const y = Math.min(marquee.y0, marquee.y1);
      frag.appendChild(el('div', { class: 'zx-marquee', style: 'left:' + x + 'px;top:' + y + 'px;width:' + Math.abs(marquee.x1 - marquee.x0) + 'px;height:' + Math.abs(marquee.y1 - marquee.y0) + 'px' }));
    }
    art.replaceChildren(frag);
  }

  // ── Панель слоёв ──────────────────────────────────────────────
  function select(id, toggle) {
    if (editing) finishEdit();
    if (toggle) {
      const s = new Set(sel);
      if (s.has(id)) s.delete(id); else s.add(id);
      sel = s;
    } else {
      sel = new Set([id]);
    }
    renderAll();
  }

  function toggleHide(e) {
    e.hide[bp] = !e.hide[bp];
    commit();
    renderAll();
  }

  function toggleLock(e) {
    e.lock = !e.lock;
    commit();
    renderAll();
  }

  function moveLayer(fromId, toId) {
    const order = props.els.slice().sort((a, b) => b.z - a.z);
    const from = order.findIndex((e) => e.id === fromId);
    const to = order.findIndex((e) => e.id === toId);
    if (from < 0 || to < 0 || from === to) return;
    const [item] = order.splice(from, 1);
    order.splice(to, 0, item);
    order.forEach((e, i) => { e.z = order.length - 1 - i; });
    commit();
    renderAll();
  }

  function renameLayer(e, nameEl) {
    const inp = el('input', { class: 'zx-layer__edit', type: 'text', value: e.name || ZERO_NAMES[e.kind], 'aria-label': 'Название слоя', maxlength: '80' });
    nameEl.replaceWith(inp);
    inp.focus();
    inp.select();
    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      if (save) {
        e.name = inp.value.trim().slice(0, 80) || ZERO_NAMES[e.kind];
        commit();
      }
      renderAll();
    };
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
      if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
    });
    inp.addEventListener('blur', () => finish(true));
  }

  function layerRow(e) {
    const on = sel.has(e.id);
    const row = el('div', {
      class: 'zx-layer' + (on ? ' is-sel' : '') + (e.hide[bp] ? ' is-off' : ''),
      role: 'option', 'aria-selected': String(on), 'data-id': e.id, draggable: 'true',
    });
    const grip = el('span', { class: 'zx-layer__grip', 'aria-hidden': 'true', html: zicon('grip-vertical') });
    const ico = el('span', { 'aria-hidden': 'true', html: zicon(KIND_ICON[e.kind] || 'square') });
    const name = el('span', { class: 'zx-layer__name', title: 'Двойной щелчок — переименовать' }, e.name || ZERO_NAMES[e.kind]);
    name.addEventListener('dblclick', (ev) => { ev.stopPropagation(); renameLayer(e, name); });
    const tools = el('span', { class: 'zx-layer__tools' }, [
      iconBtn(e.hide[bp] ? 'eye-off' : 'eye', e.hide[bp] ? 'Показать на ширине ' + BP_NAME[bp] : 'Скрыть на ширине ' + BP_NAME[bp], () => toggleHide(e)),
      iconBtn(e.lock ? 'lock' : 'unlock', e.lock ? 'Разблокировать' : 'Заблокировать', () => toggleLock(e)),
    ]);
    row.append(grip, ico, name, tools);
    row.addEventListener('click', (ev) => {
      if (ev.target.closest('button')) return;
      select(e.id, ev.shiftKey);
    });
    row.addEventListener('dragstart', (ev) => {
      dragId = e.id;
      ev.dataTransfer.effectAllowed = 'move';
      ev.dataTransfer.setData('text/plain', e.id);
    });
    row.addEventListener('dragover', (ev) => {
      if (!dragId || dragId === e.id) return;
      ev.preventDefault();
      row.classList.add('is-over');
    });
    row.addEventListener('dragleave', () => row.classList.remove('is-over'));
    row.addEventListener('drop', (ev) => {
      ev.preventDefault();
      row.classList.remove('is-over');
      if (dragId) moveLayer(dragId, e.id);
      dragId = null;
    });
    row.addEventListener('dragend', () => { dragId = null; });
    return row;
  }

  function renderLayers() {
    const rows = props.els.slice().sort((a, b) => b.z - a.z);
    layersHead.replaceChildren(el('p', { class: 'zx-h3' }, 'Слои'), el('span', { class: 'zx-hint' }, String(rows.length)));
    layerList.replaceChildren(...rows.map((e) => layerRow(e)));
    if (!rows.length) layerList.appendChild(el('p', { class: 'zx-hint', style: 'padding:4px' }, 'Слоёв пока нет. Добавьте элемент слева.'));
  }

  // ── Добавление ────────────────────────────────────────────────
  function renderAdd() {
    const items = [
      ['text', 'Текст', 'type', () => addElement('text')],
      ['image', 'Картинка', 'image', () => { const e = addElement('image'); chooseFile(e.id, 'image'); }],
      ['rect', 'Прямоуг.', 'square', () => addElement('shape', { shape: 'rect' })],
      ['circle', 'Круг', 'circle', () => addElement('shape', { shape: 'ellipse', fill: 'accent2' }, { w: 160, h: 160 })],
      ['line', 'Линия', 'minus', () => addElement('shape', { shape: 'line', fill: 'ink' }, { w: 320, h: 6 })],
      ['button', 'Кнопка', 'button', () => addElement('button')],
      ['video', 'Видео', 'video', () => { const e = addElement('video'); chooseFile(e.id, 'video'); }],
      ['html', 'HTML', 'file-code', () => addElement('html')],
    ];
    const grid = el('div', { class: 'zx-grid2' });
    for (const [, label, ic, fn] of items) {
      const b = el('button', { class: 'zx-add', type: 'button', 'aria-label': 'Добавить: ' + label, title: 'Добавить: ' + label, html: zicon(ic) + '<span>' + label + '</span>' });
      b.addEventListener('click', () => fn());
      grid.appendChild(b);
    }
    addBox.replaceChildren(el('p', { class: 'zx-sec__t' }, 'Добавить'), grid);
  }

  // ── Панель свойств ────────────────────────────────────────────
  function patchSel(fn) {
    for (const e of selEls()) fn(e);
    commit();
    renderAll();
  }

  function resetBp(list) {
    if (bp === 'd') return;
    const targetList = list || props.els;
    for (const e of targetList) delete e.pos[bp];
    if (!list) delete props.height[bp];
    commit();
    renderAll();
  }

  function artboardSection() {
    const h = zeroHeights(props)[bp];
    const own = props.height[bp] != null || props.els.some((e) => e.pos[bp]);
    const nodes = [
      el('p', { class: 'zx-sec__t' }, 'Артборд ' + BP_NAME[bp] + ' px'),
      el('div', { class: 'zx-fields' }, [
        numberField('Высота, px', h, (v) => {
          props.height[bp] = clamp(Math.round(v), H_MIN, H_MAX);
          commit();
          renderAll();
        }, { min: H_MIN, max: H_MAX }),
      ]),
    ];
    if (bp === 'd') {
      nodes.push(el('p', { class: 'zx-hint', style: 'margin-top:10px' }, 'Основной макет. Ширины 768 и 360 берут координаты отсюда, пока не заданы свои.'));
    } else {
      nodes.push(el('p', { class: 'zx-hint', style: 'margin-top:10px' }, own
        ? 'Для этой ширины заданы свои координаты. Они не меняются при правке основного макета.'
        : 'Координаты и высота наследуются из большей ширины с пропорциональным пересчётом.'));
      const reset = el('button', { class: 'zx-btn zx-btn--small zx-btn--wide', type: 'button', style: 'margin-top:10px' }, 'Сбросить к наследованию');
      reset.addEventListener('click', () => resetBp(null));
      nodes.push(reset);
    }
    nodes.push(el('p', { class: 'zx-hint', style: 'margin-top:12px' }, 'Выберите элемент на холсте или в слоях, чтобы поменять его свойства.'));
    return el('div', { class: 'zx-sec' }, nodes);
  }

  function alignSel(mode) {
    const list = selEls().filter((e) => !e.lock);
    if (list.length < 2) return;
    const bb = boxOf(list.map((e) => zeroLayout(e, bp)));
    for (const e of list) {
      const L = zeroLayout(e, bp);
      const p = ownPos(e);
      if (mode === 'left') p.x = bb.x;
      else if (mode === 'hcenter') p.x = bb.x + (bb.w - L.w) / 2;
      else if (mode === 'right') p.x = bb.x + bb.w - L.w;
      else if (mode === 'top') p.y = bb.y;
      else if (mode === 'vcenter') p.y = bb.y + (bb.h - L.h) / 2;
      else if (mode === 'bottom') p.y = bb.y + bb.h - L.h;
      p.x = round2(p.x);
      p.y = round2(p.y);
    }
    commit();
    renderAll();
  }

  function distributeSel(axis) {
    const list = selEls().filter((e) => !e.lock);
    if (list.length < 3) return;
    const items = list.map((e) => ({ e, L: zeroLayout(e, bp) }))
      .sort((a, b) => (axis === 'x' ? a.L.x - b.L.x : a.L.y - b.L.y));
    const first = items[0].L;
    const last = items[items.length - 1].L;
    const start = axis === 'x' ? first.x : first.y;
    const end = axis === 'x' ? last.x + last.w : last.y + last.h;
    const total = items.reduce((s, it) => s + (axis === 'x' ? it.L.w : it.L.h), 0);
    const gap = (end - start - total) / (items.length - 1);
    let cur = start;
    for (const it of items) {
      const p = ownPos(it.e);
      if (axis === 'x') p.x = round2(cur); else p.y = round2(cur);
      cur += (axis === 'x' ? it.L.w : it.L.h) + gap;
    }
    commit();
    renderAll();
  }

  function selectionSection(list) {
    const nodes = [];
    const single = list.length === 1 ? list[0] : null;
    const L = single ? zeroLayout(single, bp) : null;
    const ids = list.map((e) => e.id);
    nodes.push(el('p', { class: 'zx-sec__t' }, single ? (single.name || ZERO_NAMES[single.kind]) : 'Выбрано элементов: ' + list.length));

    if (list.length > 1) {
      const alignBtn = (mode, label) => {
        const b = el('button', { class: 'zx-btn zx-btn--small', type: 'button' }, label);
        b.addEventListener('click', () => alignSel(mode));
        return b;
      };
      const distBtn = (axis, label) => {
        const b = el('button', { class: 'zx-btn zx-btn--small', type: 'button' }, label);
        b.addEventListener('click', () => distributeSel(axis));
        return b;
      };
      nodes.push(el('div', { class: 'zx-grid3', style: 'margin-bottom:6px' }, [
        alignBtn('left', 'Слева'), alignBtn('hcenter', 'По центру'), alignBtn('right', 'Справа'),
        alignBtn('top', 'Сверху'), alignBtn('vcenter', 'По середине'), alignBtn('bottom', 'Снизу'),
      ]));
      nodes.push(el('div', { class: 'zx-grid2', style: 'margin-bottom:12px' }, [
        distBtn('x', 'Распределить по X'), distBtn('y', 'Распределить по Y'),
      ]));
    }

    if (single) {
      nodes.push(el('div', { class: 'zx-grid2', style: 'margin-bottom:8px' }, [
        numberField('X', L.x, (v) => { ownPos(single).x = round2(v); commit(); renderAll(); }),
        numberField('Y', L.y, (v) => { ownPos(single).y = round2(v); commit(); renderAll(); }),
        numberField('Ширина', L.w, (v) => { ownPos(single).w = clamp(round2(v), MIN_SIZE, 4000); commit(); renderAll(); }, { min: MIN_SIZE }),
        numberField('Высота', L.h, (v) => { ownPos(single).h = clamp(round2(v), MIN_SIZE, 4000); commit(); renderAll(); }, { min: MIN_SIZE }),
        numberField('Поворот, °', single.rot, (v) => patchSel((e) => { e.rot = clamp(round2(v), -360, 360); }), { step: 1 }),
      ]));
    }
    nodes.push(el('div', { class: 'zx-grid2', style: 'margin-bottom:12px' }, [
      numberField('Прозрачность, %', Math.round(list[0].opacity * 100), (v) => patchSel((e) => { e.opacity = clamp(v / 100, 0, 1); }), { min: 0, max: 100 }),
      selectField('Появление', Object.entries(ANIM_TITLE), single ? single.anim : list[0].anim, (v) => patchSel((e) => { e.anim = v; })),
    ]));

    // Типографика и заливка по виду
    const kinds = new Set(list.map((e) => e.kind));
    const kind = single ? single.kind : (kinds.size === 1 ? [...kinds][0] : null);
    if (kind === 'text' && single) nodes.push(...textSection(single, L));
    if (kind === 'shape' && single) nodes.push(...shapeSection(single, L));
    if (kind === 'image' && single) nodes.push(...imageSection(single, 'image'));
    if (kind === 'video' && single) nodes.push(...imageSection(single, 'video'));
    if (kind === 'button' && single) nodes.push(...buttonSection(single, L));
    if (kind === 'html' && single) nodes.push(...htmlSection(single));
    if (!single && kind === 'text') nodes.push(el('p', { class: 'zx-hint' }, 'Шрифт и цвет меняются по одному элементу. Поля ниже применяются ко всем выбранным.'));

    if (kind !== 'html') {
      nodes.push(el('div', { class: 'zx-fields', style: 'margin-top:12px' }, [
        textField('Ссылка', single ? single.link : list[0].link, (v) => patchSel((e) => { e.link = v; }), 'https://, #якорь, tel:', 500),
      ]));
    }

    // слой и видимость
    nodes.push(el('div', { class: 'zx-fields', style: 'margin-top:12px' }, [
      checkField('Скрыть на ширине ' + BP_NAME[bp], list.every((e) => e.hide[bp]), (v) => patchSel((e) => { e.hide[bp] = v; })),
      checkField('Заблокировать', list.every((e) => e.lock), (v) => patchSel((e) => { e.lock = v; })),
    ]));
    const zRow = el('div', { class: 'zx-row', style: 'margin-top:10px' }, [
      el('button', { class: 'zx-btn zx-btn--small', type: 'button' }, 'На передний план'),
      el('button', { class: 'zx-btn zx-btn--small', type: 'button' }, 'На задний план'),
    ]);
    zRow.children[0].addEventListener('click', () => reorderSel('front'));
    zRow.children[1].addEventListener('click', () => reorderSel('back'));
    nodes.push(zRow);

    if (bp !== 'd') {
      const own = list.every((e) => e.pos[bp]);
      nodes.push(el('p', { class: 'zx-hint', style: 'margin-top:12px' }, own
        ? 'Для ширины ' + BP_NAME[bp] + ' у выбранного свои координаты.'
        : 'Для ширины ' + BP_NAME[bp] + ' координаты наследуются.'));
      const reset = el('button', { class: 'zx-btn zx-btn--small zx-btn--wide', type: 'button', style: 'margin-top:6px' }, 'Сбросить к наследованию');
      reset.addEventListener('click', () => resetBp(list));
      nodes.push(reset);
    }

    const del = el('button', { class: 'zx-btn zx-btn--danger zx-btn--wide', type: 'button', style: 'margin-top:12px' }, 'Удалить');
    del.addEventListener('click', () => deleteSel());
    nodes.push(del);
    void ids;
    return [el('div', { class: 'zx-sec' }, nodes)];
  }

  function reorderSel(where) {
    const list = selEls();
    if (!list.length) return;
    const others = props.els.filter((e) => !sel.has(e.id)).sort((a, b) => a.z - b.z);
    const picked = list.slice().sort((a, b) => a.z - b.z);
    const ordered = where === 'front' ? [...others, ...picked] : [...picked, ...others];
    ordered.forEach((e, i) => { e.z = i; });
    commit();
    renderAll();
  }

  function textSection(e, L) {
    const theme2 = theme || {};
    const ta = el('textarea', { class: 'zx-textarea', 'aria-label': 'Текст', rows: '3' });
    ta.value = e.text;
    ta.addEventListener('input', () => { e.text = ta.value.slice(0, 4000); renderCanvas(); });
    ta.addEventListener('change', () => { commit(); renderAll(); });
    return [el('div', { class: 'zx-sec', style: 'padding:12px 0 0' }, [
      el('p', { class: 'zx-sec__t' }, 'Текст'),
      el('div', { class: 'zx-fields' }, [
        el('label', { class: 'zx-field' }, [el('span', {}, 'Содержимое'), ta]),
        selectField('Шрифт', [
          ['head', 'Заголовок: ' + (theme2.fontHead || 'Unbounded')],
          ['body', 'Текст: ' + (theme2.fontBody || 'Golos Text')],
        ], e.font, (v) => patchSel((x) => { x.font = v; })),
        el('div', { class: 'zx-grid2' }, [
          numberField('Размер, px', L.fs, (v) => { ownPos(e).fs = clamp(round2(v), 1, 400); commit(); renderAll(); }, { min: 1 }),
          selectField('Насыщенность', WEIGHT_TITLE, e.weight, (v) => patchSel((x) => { x.weight = Number(v); })),
          numberField('Интерлиньяж', e.lh, (v) => patchSel((x) => { x.lh = clamp(round2(v), 0.8, 3); }), { min: 0.8, max: 3, step: 0.05 }),
        ]),
        segField('Выравнивание', [['left', 'Слева', 'align-left'], ['center', 'По центру', 'align-center'], ['right', 'Справа', 'align-right']], e.align,
          (v) => patchSel((x) => { x.align = v; })),
        colorField('Цвет текста', e.color, false, (v) => patchSel((x) => { x.color = v; })),
      ]),
    ])];
  }

  function shapeSection(e) {
    const nodes = [];
    const isLine = e.shape === 'line';
    nodes.push(el('p', { class: 'zx-sec__t' }, 'Фигура'));
    nodes.push(el('div', { class: 'zx-fields' }, [
      selectField('Вид', [['rect', 'Прямоугольник'], ['ellipse', 'Круг или овал'], ['line', 'Линия']], e.shape, (v) => patchSel((x) => { x.shape = v; })),
      colorField('Заливка', e.fill, true, (v) => patchSel((x) => { x.fill = v; })),
      checkField('Градиент', e.grad.on, (v) => patchSel((x) => { x.grad.on = v; })),
    ]));
    if (e.grad.on) {
      nodes.push(el('div', { class: 'zx-fields', style: 'margin-top:10px' }, [
        colorField('Второй цвет', e.grad.to, false, (v) => patchSel((x) => { x.grad.to = v; })),
        numberField('Угол градиента, °', e.grad.angle, (v) => patchSel((x) => { x.grad.angle = clamp(v, 0, 360); })),
      ]));
    }
    const fields = [];
    if (!isLine && e.shape !== 'ellipse') fields.push(numberField('Скругление, px', e.radius, (v) => patchSel((x) => { x.radius = clamp(v, 0, 2000); }), { min: 0 }));
    fields.push(numberField('Обводка, px', e.stroke.w, (v) => patchSel((x) => { x.stroke.w = clamp(v, 0, 80); }), { min: 0, max: 80 }));
    if (e.stroke.w > 0) fields.push(colorField('Цвет обводки', e.stroke.color, false, (v) => patchSel((x) => { x.stroke.color = v; })));
    fields.push(checkField('Тень', e.shadow, (v) => patchSel((x) => { x.shadow = v; })));
    if (isLine) fields.push(el('p', { class: 'zx-hint' }, 'Толщина линии — высота элемента. Обводка у линии не нужна.'));
    nodes.push(el('div', { class: 'zx-fields', style: 'margin-top:10px' }, fields));
    return [el('div', { class: 'zx-sec', style: 'padding:12px 0 0' }, nodes)];
  }

  function imageSection(e, kind) {
    const isImg = kind === 'image';
    const fitOpts = [['cover', 'Заполнить'], ['contain', 'Вписать'], ['fill', 'Растянуть']];
    const pick = el('button', { class: 'zx-btn zx-btn--wide', type: 'button' }, isImg ? 'Выбрать картинку' : 'Выбрать ролик');
    pick.addEventListener('click', () => chooseFile(e.id, kind));
    const fields = [
      el('div', { class: 'zx-field' }, [el('span', {}, 'Файл'), pick, el('span', { class: 'zx-hint' }, e.src ? refLabel(e.src) : 'Файл не выбран')]),
      selectField('Подгонка', fitOpts, e.fit, (v) => patchSel((x) => { x.fit = v; })),
    ];
    if (isImg) fields.push(textField('Описание картинки', e.alt, (v) => patchSel((x) => { x.alt = v.slice(0, 300); }), 'Для поисковых систем и чтения с экрана', 300));
    fields.push(numberField('Скругление, px', e.radius, (v) => patchSel((x) => { x.radius = clamp(v, 0, 2000); }), { min: 0 }));
    if (isImg) {
      fields.push(numberField('Обводка, px', e.stroke.w, (v) => patchSel((x) => { x.stroke.w = clamp(v, 0, 80); }), { min: 0, max: 80 }));
      fields.push(checkField('Тень', e.shadow, (v) => patchSel((x) => { x.shadow = v; })));
    }
    return [el('div', { class: 'zx-sec', style: 'padding:12px 0 0' }, [
      el('p', { class: 'zx-sec__t' }, isImg ? 'Картинка' : 'Ролик'),
      el('div', { class: 'zx-fields' }, fields),
    ])];
  }

  function buttonSection(e, L) {
    return [el('div', { class: 'zx-sec', style: 'padding:12px 0 0' }, [
      el('p', { class: 'zx-sec__t' }, 'Кнопка'),
      el('div', { class: 'zx-fields' }, [
        textField('Текст кнопки', e.text, (v) => patchSel((x) => { x.text = v.slice(0, 120); }), 'Текст', 120),
        selectField('Вид', [['primary', 'Основная'], ['outline', 'Контурная'], ['ghost', 'Текстовая']], e.btn, (v) => patchSel((x) => { x.btn = v; })),
        el('div', { class: 'zx-grid2' }, [
          numberField('Размер, px', L.fs, (v) => { ownPos(e).fs = clamp(round2(v), 1, 400); commit(); renderAll(); }, { min: 1 }),
          selectField('Насыщенность', WEIGHT_TITLE, e.weight, (v) => patchSel((x) => { x.weight = Number(v); })),
        ]),
        selectField('Шрифт', [['head', 'Заголовок'], ['body', 'Текст']], e.font, (v) => patchSel((x) => { x.font = v; })),
      ]),
    ])];
  }

  function htmlSection(e) {
    const ta = el('textarea', { class: 'zx-textarea zx-textarea--code', 'aria-label': 'HTML-код', spellcheck: 'false' });
    ta.value = e.code;
    ta.addEventListener('change', () => patchSel((x) => { x.code = ta.value.slice(0, 20000); }));
    return [el('div', { class: 'zx-sec', style: 'padding:12px 0 0' }, [
      el('p', { class: 'zx-sec__t' }, 'HTML-код'),
      el('div', { class: 'zx-fields' }, [
        el('label', { class: 'zx-field' }, [el('span', {}, 'Код'), ta]),
        el('p', { class: 'zx-hint' }, 'Скрипты и обработчики событий на сайт не выводятся.'),
      ]),
    ])];
  }

  function renderRight() {
    const list = selEls();
    if (!list.length) {
      right.replaceChildren(artboardSection());
      return;
    }
    right.replaceChildren(...selectionSection(list));
  }

  // ── Удаление, копии, буфер ────────────────────────────────────
  function deleteSel() {
    const ids = new Set(selEls().filter((e) => !e.lock).map((e) => e.id));
    if (!ids.size) return;
    props.els = props.els.filter((e) => !ids.has(e.id));
    sel = new Set();
    commit();
    renderAll();
  }

  function cloneEls(list, offset) {
    const base = nextZ();
    return list.slice().sort((a, b) => a.z - b.z).map((src, i) => {
      const c = JSONcopy(src);
      c.id = zeroId();
      c.z = base + i;
      if (bp === 'd') {
        c.pos.d.x += offset;
        c.pos.d.y += offset;
      } else {
        const L = zeroLayout(src, bp);
        c.pos[bp] = { ...L, x: L.x + offset, y: L.y + offset };
      }
      return c;
    });
  }

  function duplicateSel() {
    const list = selEls().filter((e) => !e.lock);
    if (!list.length) return;
    const copies = cloneEls(list, 16);
    props.els.push(...copies);
    sel = new Set(copies.map((c) => c.id));
    commit();
    renderAll();
  }

  function copySel() {
    const list = selEls();
    if (!list.length) return;
    clip = list.map((e) => JSONcopy(e));
    toast('Скопировано: ' + list.length);
  }

  function pasteClip() {
    if (!clip.length) return;
    const copies = cloneEls(clip, 24);
    props.els.push(...copies);
    sel = new Set(copies.map((c) => c.id));
    commit();
    renderAll();
  }

  function nudge(dx, dy) {
    const list = selEls().filter((e) => !e.lock);
    if (!list.length) return;
    for (const e of list) {
      const p = ownPos(e);
      p.x = round2(p.x + dx);
      p.y = round2(p.y + dy);
    }
    commit();
    renderAll();
  }

  // ── Правка текста на холсте ───────────────────────────────────
  function startEdit(id) {
    editing = id;
    renderCanvas();
    const node = art.querySelector('.zx-el[data-id="' + id + '"]');
    if (!node) { editing = null; return; }
    node.focus();
    const range = document.createRange();
    range.selectNodeContents(node);
    const s = window.getSelection();
    s.removeAllRanges();
    s.addRange(range);
    node.addEventListener('blur', () => finishEdit());
    node.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); finishEdit(); }
    });
    node.addEventListener('paste', (ev) => {
      ev.preventDefault();
      document.execCommand('insertText', false, ev.clipboardData.getData('text/plain'));
    });
  }

  function finishEdit() {
    if (!editing) return;
    const id = editing;
    const node = art.querySelector('.zx-el[data-id="' + id + '"]');
    const e = byId(id);
    editing = null;
    if (node && e) {
      const txt = String(node.innerText || '').replace(/ /g, ' ').replace(/\n$/, '');
      e.text = txt.slice(0, 4000);
    }
    commit();
    renderAll();
  }

  // ── Жесты мыши ────────────────────────────────────────────────
  function begin() {
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function onArtDown(ev) {
    if (ev.button !== 0) return;
    if (editing && ev.target.closest('[contenteditable="true"]')) return;
    if (editing) finishEdit();
    const h = ev.target.closest('[data-h]');
    if (h) {
      const list = selEls();
      if (list.length !== 1) return;
      const e = list[0];
      ev.preventDefault();
      const L0 = zeroLayout(e, bp);
      if (h.dataset.h === 'rot') {
        gesture = { type: 'rot', id: e.id, cx: L0.x + L0.w / 2, cy: L0.y + L0.h / 2, moved: false };
      } else {
        gesture = { type: 'resize', id: e.id, dir: h.dataset.h, o: L0, sx: ev.clientX, sy: ev.clientY, moved: false };
      }
      begin();
      return;
    }
    const node = ev.target.closest('.zx-el');
    if (node) {
      const e = byId(node.dataset.id);
      if (!e) return;
      ev.preventDefault();
      if (ev.shiftKey) {
        const s = new Set(sel);
        if (s.has(e.id)) s.delete(e.id); else s.add(e.id);
        sel = s;
        if (!sel.has(e.id)) { renderAll(); return; }
      } else if (!sel.has(e.id)) {
        sel = new Set([e.id]);
      }
      renderAll();
      const movable = selEls().filter((x) => !x.lock);
      if (!movable.length) return;
      const origin = new Map(movable.map((x) => [x.id, zeroLayout(x, bp)]));
      gesture = { type: 'move', ids: movable.map((x) => x.id), origin, sx: ev.clientX, sy: ev.clientY, moved: false };
      begin();
      return;
    }
    // пустое место: рамка выделения
    ev.preventDefault();
    const p = toArt(ev.clientX, ev.clientY);
    if (!ev.shiftKey) sel = new Set();
    gesture = { type: 'marquee', x0: p.x, y0: p.y, base: new Set(sel), moved: false };
    begin();
    renderAll();
  }

  function onMove(ev) {
    const g = gesture;
    if (!g) return;
    if (g.type === 'move') {
      if (!g.moved) {
        if (Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) < 3) return;
        g.moved = true;
      }
      let dx = (ev.clientX - g.sx) / zoom;
      let dy = (ev.clientY - g.sy) / zoom;
      const bb = boxOf([...g.origin.values()]);
      const t = targets(new Set(g.ids));
      const sx = snapAxis([bb.x + dx, bb.x + dx + bb.w / 2, bb.x + dx + bb.w], t.xs);
      const sy = snapAxis([bb.y + dy, bb.y + dy + bb.h / 2, bb.y + dy + bb.h], t.ys);
      dx += sx.delta;
      dy += sy.delta;
      guides = [];
      if (sx.at != null) guides.push({ axis: 'x', at: sx.at });
      if (sy.at != null) guides.push({ axis: 'y', at: sy.at });
      for (const id of g.ids) {
        const e = byId(id);
        const o = g.origin.get(id);
        if (!e || !o) continue;
        const p = ownPos(e);
        p.x = round2(o.x + dx);
        p.y = round2(o.y + dy);
      }
      renderCanvas();
      return;
    }
    if (g.type === 'resize') {
      if (!g.moved) {
        if (Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) < 2) return;
        g.moved = true;
      }
      const e = byId(g.id);
      if (!e) return;
      const o = g.o;
      const dx = (ev.clientX - g.sx) / zoom;
      const dy = (ev.clientY - g.sy) / zoom;
      const t = targets(new Set([g.id]));
      guides = [];
      let left = o.x;
      let right = o.x + o.w;
      let top = o.y;
      let bottom = o.y + o.h;
      if (g.dir.includes('e')) {
        const s = snapAxis([right + dx], t.xs);
        right = right + dx + s.delta;
        if (s.at != null) guides.push({ axis: 'x', at: s.at });
      }
      if (g.dir.includes('w')) {
        const s = snapAxis([left + dx], t.xs);
        left = left + dx + s.delta;
        if (s.at != null) guides.push({ axis: 'x', at: s.at });
      }
      if (g.dir.includes('s')) {
        const s = snapAxis([bottom + dy], t.ys);
        bottom = bottom + dy + s.delta;
        if (s.at != null) guides.push({ axis: 'y', at: s.at });
      }
      if (g.dir.includes('n')) {
        const s = snapAxis([top + dy], t.ys);
        top = top + dy + s.delta;
        if (s.at != null) guides.push({ axis: 'y', at: s.at });
      }
      if (right - left < MIN_SIZE) { if (g.dir.includes('w')) left = right - MIN_SIZE; else right = left + MIN_SIZE; }
      if (bottom - top < MIN_SIZE) { if (g.dir.includes('n')) top = bottom - MIN_SIZE; else bottom = top + MIN_SIZE; }
      const p = ownPos(e);
      p.x = round2(left);
      p.y = round2(top);
      p.w = round2(right - left);
      p.h = round2(bottom - top);
      renderCanvas();
      return;
    }
    if (g.type === 'rot') {
      const e = byId(g.id);
      if (!e) return;
      const p = toArt(ev.clientX, ev.clientY);
      let a = (Math.atan2(p.y - g.cy, p.x - g.cx) * 180) / Math.PI + 90;
      a = ((a + 180) % 360 + 360) % 360 - 180;
      if (ev.shiftKey) a = Math.round(a / 15) * 15;
      e.rot = round2(a);
      g.moved = true;
      renderCanvas();
      return;
    }
    if (g.type === 'marquee') {
      g.moved = true;
      const p = toArt(ev.clientX, ev.clientY);
      marquee = { x0: g.x0, y0: g.y0, x1: p.x, y1: p.y };
      const r = { x0: Math.min(g.x0, p.x), y0: Math.min(g.y0, p.y), x1: Math.max(g.x0, p.x), y1: Math.max(g.y0, p.y) };
      const hit = new Set(g.base);
      for (const e of props.els) {
        if (e.lock) continue;
        const L = zeroLayout(e, bp);
        if (L.x < r.x1 && L.x + L.w > r.x0 && L.y < r.y1 && L.y + L.h > r.y0) hit.add(e.id);
      }
      sel = hit;
      renderCanvas();
      return;
    }
    if (g.type === 'height') {
      const nh = clamp(Math.round(g.h0 + (ev.clientY - g.sy) / zoom), H_MIN, H_MAX);
      props.height[bp] = nh;
      g.moved = true;
      renderCanvas();
    }
  }

  function onUp() {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    const g = gesture;
    gesture = null;
    guides = [];
    marquee = null;
    if (g && g.type === 'move' && !g.moved && !editing) {
      renderAll();
      return;
    }
    commit();
    renderAll();
  }

  // Верхний элемент в точке артборда (art-координаты).
  function topAt(p) {
    return props.els
      .filter((e) => !e.hide[bp])
      .filter((e) => {
        const L = zeroLayout(e, bp);
        return p.x >= L.x && p.x <= L.x + L.w && p.y >= L.y && p.y <= L.y + L.h;
      })
      .sort((a, b) => b.z - a.z)[0] || null;
  }

  // Двойной щелчок определяется по двум нажатиям подряд. Родной dblclick не используется:
  // первое нажатие перерисовывает холст, и браузер теряет второй щелчок.
  let lastDown = null;
  function isDoubleDown(ev) {
    const now = performance.now();
    const prev = lastDown;
    lastDown = { t: now, x: ev.clientX, y: ev.clientY };
    return !!prev && now - prev.t < 450 && Math.hypot(ev.clientX - prev.x, ev.clientY - prev.y) < 6;
  }

  art.addEventListener('pointerdown', (ev) => {
    if (ev.button === 0 && !editing && isDoubleDown(ev)) {
      const top = topAt(toArt(ev.clientX, ev.clientY));
      if (top && top.kind === 'text' && !top.lock) {
        ev.preventDefault();
        sel = new Set([top.id]);
        lastDown = null;
        startEdit(top.id);
        return;
      }
    }
    onArtDown(ev);
  });
  stage.addEventListener('pointerdown', (ev) => {
    if (ev.target === stage) {
      if (editing) finishEdit();
      sel = new Set();
      renderAll();
    }
  });
  hh.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    gesture = { type: 'height', sy: ev.clientY, h0: H(), moved: false };
    begin();
  });

  // ── Клавиатура ────────────────────────────────────────────────
  function onKey(ev) {
    if (closed) return;
    if (document.querySelector('.ed-backdrop')) return;
    const t = ev.target;
    const typing = !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      if (editing) { finishEdit(); return; }
      if (typing) { t.blur(); return; }
      if (sel.size) { sel = new Set(); renderAll(); return; }
      requestClose();
      return;
    }
    if (typing || editing) return;
    const mod = ev.metaKey || ev.ctrlKey;
    const k = String(ev.key || '').toLowerCase();
    if (mod) {
      if (k === 'z') { ev.preventDefault(); if (ev.shiftKey) redo(); else undo(); return; }
      if (k === 'y') { ev.preventDefault(); redo(); return; }
      if (k === 'd') { ev.preventDefault(); duplicateSel(); return; }
      if (k === 'c') { ev.preventDefault(); copySel(); return; }
      if (k === 'v') { ev.preventDefault(); pasteClip(); return; }
      if (k === 'a') { ev.preventDefault(); sel = new Set(props.els.filter((e) => !e.lock).map((e) => e.id)); renderAll(); }
      return;
    }
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); deleteSel(); return; }
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[ev.key]) {
      ev.preventDefault();
      const s = ev.shiftKey ? 10 : 1;
      nudge(arrows[ev.key][0] * s, arrows[ev.key][1] * s);
    }
  }

  function onResize() {
    fitZoom();
    renderCanvas();
  }

  // ── Заголовок и история ───────────────────────────────────────
  function updateHeader() {
    for (const b of ZERO_BP_IDS) segBtns[b].setAttribute('aria-pressed', String(b === bp));
    if (bp === 'd') {
      badge.textContent = 'основной макет';
      badge.className = 'zx-badge';
    } else {
      const own = props.height[bp] != null || props.els.some((e) => e.pos[bp]);
      badge.textContent = own ? 'свои координаты' : 'по наследованию';
      badge.className = 'zx-badge' + (own ? ' is-own' : '');
    }
    gridBtn.setAttribute('aria-pressed', String(gridOn));
    zoomLbl.textContent = Math.round(zoom * 100) + '%';
    undoBtn.disabled = !past.length;
    redoBtn.disabled = !future.length;
  }

  function renderAll() {
    updateHeader();
    renderCanvas();
    renderAdd();
    renderLayers();
    renderRight();
  }

  // ── Выход ─────────────────────────────────────────────────────
  // Выход по «Готово» или по «Отмена» (с подтверждением): черновик удаляется.
  function teardown() {
    if (closed) return;
    closed = true;
    dropDraft();
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    root.remove();
  }

  // Полоса предложения: черновик отличается от сохранённого блока.
  function offerDraft(draft) {
    const bar = el('div', {
      class: 'zx-draftbar',
      role: 'status',
      style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:8px 16px;font:14px/1.4 "Golos Text", system-ui, sans-serif;background:#FFF6D6;color:#1C1C1A;border-bottom:1px solid rgba(28,28,26,.14)',
    }, [el('span', {}, 'Есть несохранённые правки этого холста.')]);
    const restoreBtn = el('button', { class: 'zx-btn zx-btn--primary', type: 'button' }, 'Восстановить несохранённые правки');
    const dropBtn = el('button', { class: 'zx-btn', type: 'button' }, 'Отбросить');
    restoreBtn.addEventListener('click', () => {
      bar.remove();
      if (closed) return;
      if (editing) finishEdit();
      // через историю: восстановление можно отменить
      props = zeroNormalize(JSONcopy(draft.props));
      sel = new Set();
      commit();
      renderAll();
    });
    dropBtn.addEventListener('click', () => {
      bar.remove();
      db.deleteSetting(DRAFT_KEY).catch(() => {});
    });
    bar.append(restoreBtn, dropBtn);
    root.insertBefore(bar, body);
  }

  if (DRAFT_KEY) {
    db.getSetting(DRAFT_KEY, null).then((draft) => {
      if (closed || !draft || !draft.props) return;
      const draftJson = JSON.stringify(zeroNormalize(JSONcopy(draft.props)));
      if (draftJson === startJson) { db.deleteSetting(DRAFT_KEY).catch(() => {}); return; }
      offerDraft(draft);
    }).catch(() => {});
  }

  function requestClose() {
    if (closed) return;
    if (editing) finishEdit();
    if (JSON.stringify(props) === startJson) { teardown(); return; }
    confirmBox({
      title: 'Закрыть без сохранения?',
      text: 'Правки холста будут потеряны.',
      ok: 'Закрыть',
      cancel: 'Остаться',
      danger: true,
    }).then((yes) => { if (yes) teardown(); });
  }

  function done() {
    if (closed) return;
    if (editing) finishEdit();
    const out = zeroNormalize(JSONcopy(props));
    teardown();
    if (typeof onSave === 'function') onSave(out);
  }

  // ── Запуск ────────────────────────────────────────────────────
  // Цвета и шрифты темы на артборде: те же переменные, что на сайте (--c-*, --font-head, --font-body).
  function applyTheme() {
    const c = resolveColors(theme);
    const sty = styleFor(theme);
    const vars = {
      '--c-bg': c.bg, '--c-surface': c.surface, '--c-ink': c.ink, '--c-soft': c.soft, '--c-line': c.line,
      '--c-accent': c.accent, '--c-on-accent': c.onAccent, '--c-accent-2': c.accent2, '--c-on-accent-2': c.onAccent2,
      '--font-head': '"' + (theme.fontHead || 'Unbounded') + '", sans-serif',
      '--font-body': '"' + (theme.fontBody || 'Golos Text') + '", sans-serif',
      '--radius-btn': sty.radiusBtn + 'px',
      '--btn-shadow': sty.btnShadow,
    };
    for (const [k, v] of Object.entries(vars)) art.style.setProperty(k, v);
  }

  document.body.appendChild(root);
  applyTheme();
  root.style.visibility = 'hidden';
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', onResize);
  renderAll();
  ensureMedia(project || {}, () => { if (!closed) renderCanvas(); });
  cssLoaded.then(() => {
    if (closed) return;
    root.style.visibility = '';
    fitZoom();
    renderAll();
    doneBtn.focus();
  });
  return { close: requestClose };
}
