// Виджеты полей для правой панели. Тип поля из описания блока (fields) или из box (настройки блока).
// Каждый виджет сообщает об изменении через api.set(путь, значение, { coalesce, desc }).

import { el, askText } from './dialogs.js';
import { icon } from './icons.js';
import { pickFile, refLabel, mediaUrl } from './media.js';
import { sanitizeHtml } from '../engine/render.js';
import { getPath } from './ops.js';
import { getProject } from './state.js';
import { iconHtml, onAnimIconsReady } from '../engine/icons.js';
import { openIconPicker, iconTitle } from './icon-picker.js';

const LINK_KINDS = [
  ['url', 'Адрес в интернете'],
  ['page', 'Страница сайта'],
  ['anchor', 'Якорь на этой странице'],
  ['popup', 'Всплывающее окно'],
  ['tel', 'Телефон'],
  ['mail', 'Почта'],
];

function optionList(options = []) {
  return options.map((o) => (Array.isArray(o) ? o : [o, o]));
}

// Строка поля: подпись и контрол.
function row(label, control, extra = {}) {
  const cls = 'ed-field' + (extra.wide ? ' ed-field--wide' : '');
  const head = label ? el('span', { class: 'ed-field__label' }, label) : null;
  const node = el('div', { class: cls }, [head, control, extra.hint ? el('span', { class: 'ed-field__hint' }, extra.hint) : null]);
  return node;
}

function inputText(value, onInput, attrs = {}) {
  const input = el('input', { type: 'text', class: 'ed-input', ...attrs });
  input.value = value == null ? '' : String(value);
  input.addEventListener('input', () => onInput(input.value));
  return input;
}

// Все поля списка fields над данными values. basePath — префикс пути (для вложенных полей списка).
export function renderFields(fields = [], values = {}, api, basePath = '') {
  const frag = el('div', { class: 'ed-fields' });
  for (const f of fields) {
    if (!f || (!f.key && f.type !== 'group')) continue;
    if (typeof f.show === 'function' && !f.show(values)) continue;
    frag.appendChild(renderField(f, values, api, basePath));
  }
  return frag;
}

export function renderField(f, values, api, basePath = '') {
  const path = basePath + (f.key || '');
  const value = getPath(values, f.key);
  const label = f.label || f.key || '';
  const hint = f.hint || '';
  switch (f.type) {
    case 'text':
      return row(label, inputText(value, (v) => api.set(path, v, { coalesce: 'f:' + path }), { placeholder: f.placeholder || '' }), { hint });
    case 'textarea': {
      const ta = el('textarea', { class: 'ed-input ed-input--area', rows: '3', 'aria-label': label });
      ta.value = value == null ? '' : String(value);
      ta.addEventListener('input', () => api.set(path, ta.value, { coalesce: 'f:' + path }));
      return row(label, ta, { hint });
    }
    case 'rich':
      return row(label, richEditor(value, (html) => api.set(path, html, { coalesce: 'f:' + path })), { hint, wide: true });
    case 'number': {
      const input = el('input', { type: 'number', class: 'ed-input ed-input--num', 'aria-label': label });
      if (f.min != null) input.min = f.min;
      if (f.max != null) input.max = f.max;
      if (f.step != null) input.step = f.step;
      input.value = value == null ? '' : String(value);
      input.addEventListener('input', () => {
        // пустое поле: значение не задано (null), например «по стилю»
        api.set(path, input.value === '' ? null : Number(input.value), { coalesce: 'f:' + path });
      });
      return row(label, input, { hint });
    }
    case 'range': {
      const wrap = el('div', { class: 'ed-range' });
      const r = el('input', { type: 'range', class: 'ed-range__input', 'aria-label': label });
      if (f.min != null) r.min = f.min;
      if (f.max != null) r.max = f.max;
      if (f.step != null) r.step = f.step;
      r.value = value == null ? '' : String(value);
      const out = el('output', { class: 'ed-range__out' }, String(value ?? ''));
      r.addEventListener('input', () => {
        out.textContent = r.value;
        api.set(path, Number(r.value), { coalesce: 'f:' + path });
      });
      wrap.append(r, out);
      return row(label, wrap, { hint });
    }
    case 'select': {
      const sel = el('select', { class: 'ed-input ed-input--select', 'aria-label': label });
      for (const [v, t] of optionList(f.options)) {
        const o = el('option', { value: v }, t);
        if (String(v) === String(value)) o.selected = true;
        sel.appendChild(o);
      }
      sel.addEventListener('change', () => api.set(path, sel.value, { desc: label }));
      return row(label, sel, { hint });
    }
    case 'toggle': {
      const cb = el('input', { type: 'checkbox', class: 'ed-switch__input', 'aria-label': label });
      cb.checked = !!value;
      cb.addEventListener('change', () => api.set(path, cb.checked, { desc: label }));
      const sw = el('label', { class: 'ed-switch' }, [cb, el('span', { class: 'ed-switch__text' }, label)]);
      return el('div', { class: 'ed-field ed-field--inline' }, [sw, hint ? el('span', { class: 'ed-field__hint' }, hint) : null]);
    }
    case 'color':
      return row(label, colorInput(value, (v) => api.set(path, v, { coalesce: 'f:' + path })), { hint });
    case 'image':
    case 'video':
      return row(label, mediaControl(f.type, value, (v) => api.set(path, v, { desc: label })), { hint, wide: true });
    case 'link':
      return row(label, linkControl(value, (v) => api.set(path, v, { coalesce: 'f:' + path })), { hint, wide: true });
    case 'icon':
      return row(label, iconControl(value, (v) => api.set(path, v, { desc: label })), { hint, wide: true });
    case 'align': {
      const seg = el('div', { class: 'ed-seg', role: 'radiogroup', 'aria-label': label });
      const items = [['left', 'Слева', 'align-left'], ['center', 'По центру', 'align-left'], ['right', 'Справа', 'align-left']];
      for (const [v, t] of items) {
        const b = el('button', { class: 'ed-seg__btn', type: 'button', role: 'radio', 'aria-checked': String(String(value) === v), title: t, 'aria-label': t }, t);
        if (String(value) === v) b.classList.add('is-on');
        b.addEventListener('click', () => api.set(path, v, { desc: label }));
        seg.appendChild(b);
      }
      return row(label, seg, { hint });
    }
    case 'code':
      return row(label, codeArea(value, (v) => api.set(path, v, { coalesce: 'f:' + path }), f), { hint, wide: true });
    case 'list':
      return listField(f, values, api, path, value);
    case 'group': {
      const box = el('fieldset', { class: 'ed-group' }, [el('legend', { class: 'ed-group__title' }, label)]);
      box.appendChild(renderFields(f.fields || [], values, api, basePath));
      return box;
    }
    default:
      return row(label, el('p', { class: 'ed-hint' }, 'Поле этого типа пока не поддерживается'), {});
  }
}

// Текстовое поле с форматированием. Значение — очищенный HTML.
function richEditor(value, onChange) {
  const bar = el('div', { class: 'ed-richtools' }, [
    el('button', { class: 'ed-icon-btn', type: 'button', 'aria-label': 'Жирный', 'data-cmd': 'bold', html: icon('bold') }),
    el('button', { class: 'ed-icon-btn', type: 'button', 'aria-label': 'Курсив', 'data-cmd': 'italic', html: icon('italic') }),
    el('button', { class: 'ed-icon-btn', type: 'button', 'aria-label': 'Ссылка', 'data-cmd': 'link', html: icon('link') }),
  ]);
  const area = el('div', { class: 'ed-input ed-input--rich', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Текст с оформлением' });
  area.innerHTML = sanitizeHtml(value || '');
  area.addEventListener('input', () => onChange(sanitizeHtml(area.innerHTML)));
  area.addEventListener('paste', (e) => {
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData && e.clipboardData.getData('text/plain')) || '');
  });
  bar.addEventListener('mousedown', (e) => e.preventDefault());
  bar.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-cmd]');
    if (!b) return;
    const cmd = b.getAttribute('data-cmd');
    if (cmd === 'link') {
      // окно редактора вместо системного prompt; выделение запоминаем до открытия окна
      const sel = window.getSelection();
      const range = sel && sel.rangeCount && area.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
      if (!range || range.collapsed) { area.focus(); return; }
      const url = await askText({ title: 'Ссылка', label: 'Адрес ссылки', value: 'https://', ok: 'Сделать ссылкой' });
      if (!url) return;
      area.focus();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('createLink', false, url);
    } else {
      area.focus();
      document.execCommand(cmd);
    }
    onChange(sanitizeHtml(area.innerHTML));
  });
  return el('div', { class: 'ed-richfield' }, [bar, area]);
}

function colorInput(value, onChange) {
  const wrap = el('div', { class: 'ed-color' });
  const pick = el('input', { type: 'color', class: 'ed-color__pick', 'aria-label': 'Цвет' });
  const txt = el('input', { type: 'text', class: 'ed-input ed-color__text', 'aria-label': 'Цвет текстом', placeholder: '#000000' });
  let parsed = parseCssColor(value);
  pick.value = parsed ? parsed.hex : '#000000';
  txt.value = value || '';
  pick.addEventListener('input', () => {
    // у цвета с прозрачностью меняется только сам цвет, прозрачность остаётся прежней
    const a = parsed && parsed.alpha < 1 ? parsed.alpha : 1;
    const v = a < 1 ? hexToRgba(pick.value, a) : pick.value;
    txt.value = v;
    onChange(v);
  });
  txt.addEventListener('input', () => {
    const v = txt.value.trim();
    const p = parseCssColor(v);
    if (p) { parsed = p; pick.value = p.hex; }
    onChange(v);
  });
  wrap.append(pick, txt);
  return wrap;
}

// Любая запись цвета CSS → { hex: '#rrggbb', alpha: 0..1 }. Непонятная строка → null.
let colorProbe = null;
function parseCssColor(value) {
  const v = String(value || '').trim();
  if (!v) return null;
  if (/^#[0-9a-f]{6}$/i.test(v)) return { hex: v.toLowerCase(), alpha: 1 };
  try {
    if (!colorProbe) colorProbe = document.createElement('canvas').getContext('2d');
    // недопустимая строка не меняет fillStyle: проверяем на двух разных исходных значениях
    colorProbe.fillStyle = '#000001'; colorProbe.fillStyle = v; const a = colorProbe.fillStyle;
    colorProbe.fillStyle = '#000002'; colorProbe.fillStyle = v; const b = colorProbe.fillStyle;
    if (a !== b) return null;
    if (/^#[0-9a-f]{6}$/i.test(a)) return { hex: a.toLowerCase(), alpha: 1 };
    const m = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\s*\)$/.exec(a);
    if (!m) return null;
    const h = (n) => Number(n).toString(16).padStart(2, '0');
    return { hex: '#' + h(m[1]) + h(m[2]) + h(m[3]), alpha: m[4] === undefined ? 1 : Number(m[4]) };
  } catch (e) { return null; }
}
function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function codeArea(value, onChange, f = {}) {
  const ta = el('textarea', { class: 'ed-code', spellcheck: 'false', 'aria-label': f.label || 'Код', style: `min-height:${Math.max(240, Number(f.minHeight) || 240)}px` });
  ta.value = value == null ? '' : String(value);
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ta.selectionStart;
      ta.setRangeText('  ', s, ta.selectionEnd, 'end');
      onChange(ta.value);
    }
  });
  ta.addEventListener('input', () => onChange(ta.value));
  return ta;
}

function mediaControl(kind, value, onChange) {
  const wrap = el('div', { class: 'ed-media' });
  const thumb = el('div', { class: 'ed-media__thumb' });
  const name = el('div', { class: 'ed-media__name' }, refLabel(value));
  const showThumb = () => {
    thumb.innerHTML = '';
    if (!value) { thumb.appendChild(el('span', { class: 'ed-media__empty' }, kind === 'video' ? 'Ролик не выбран' : 'Картинка не выбрана')); return; }
    if (kind === 'video') thumb.appendChild(el('span', { class: 'ed-media__empty', html: icon('video') }));
    else {
      const src = String(value).startsWith('media:') ? mediaUrl(String(value).slice(6)) : value;
      thumb.appendChild(el('img', { alt: '', loading: 'lazy', src: src || null }));
    }
  };
  showThumb();
  const pickBtn = el('button', { class: 'ed-btn', type: 'button' }, 'Выбрать');
  const clearBtn = el('button', { class: 'ed-btn ed-btn--ghost', type: 'button' }, 'Убрать');
  pickBtn.addEventListener('click', async () => {
    const next = await pickFile({ kind, current: value, project: getProject() });
    if (next) onChange(next);
  });
  clearBtn.addEventListener('click', () => onChange(''));
  wrap.append(thumb, name, el('div', { class: 'ed-row' }, [pickBtn, clearBtn]));
  return wrap;
}

// Значок: превью, подпись и кнопки окна выбора (обычные и анимированные значки). Значение — строка.
function iconControl(value, onChange) {
  let current = value == null ? '' : String(value);
  const wrap = el('div', { class: 'ed-icon-field' });
  const preview = el('span', { class: 'ed-icon-field__preview', 'aria-hidden': 'true' });
  const name = el('div', { class: 'ed-icon-field__name' });
  const paint = () => {
    preview.innerHTML = iconHtml(current, '');
    name.textContent = iconTitle(current);
  };
  // анимированный значок до загрузки данных показан пустым квадратом: перерисовать после загрузки
  const off = onAnimIconsReady(() => {
    if (!wrap.isConnected) { off(); return; }
    paint();
  });
  paint();
  const pickBtn = el('button', { class: 'ed-btn', type: 'button' }, 'Выбрать значок');
  const clearBtn = el('button', { class: 'ed-btn ed-btn--ghost', type: 'button', disabled: current ? null : true }, 'Убрать');
  pickBtn.addEventListener('click', () => openIconPicker({
    value: current,
    onPick: (v) => { current = v; paint(); clearBtn.disabled = !v; onChange(v); },
  }));
  clearBtn.addEventListener('click', () => { current = ''; paint(); clearBtn.disabled = true; onChange(''); });
  wrap.append(preview, name, el('div', { class: 'ed-row' }, [pickBtn, clearBtn]));
  return wrap;
}

// Ссылка: тип и значение. Хранится строка href (адрес, якорь, #popup:имя, tel:, mailto:, путь к странице).
function linkControl(value, onChange) {
  const str = String(value || '');
  let kind = 'url';
  let rest = str;
  if (/^tel:/i.test(str)) { kind = 'tel'; rest = str.replace(/^tel:/i, ''); }
  else if (/^mailto:/i.test(str)) { kind = 'mail'; rest = str.replace(/^mailto:/i, ''); }
  else if (str.startsWith('#popup:')) { kind = 'popup'; rest = str.slice(7); }
  else if (str.startsWith('#')) { kind = 'anchor'; rest = str.slice(1); }
  else if (/\.html$|^index\.html$/i.test(str) || (str && !/^(https?:|\/\/)/i.test(str) && !str.includes('/'))) { kind = 'page'; rest = str.replace(/\.html$/i, '').replace(/^index$/, ''); }
  const wrap = el('div', { class: 'ed-link' });
  const sel = el('select', { class: 'ed-input ed-input--select', 'aria-label': 'Тип ссылки' });
  for (const [v, t] of LINK_KINDS) {
    const o = el('option', { value: v }, t);
    if (v === kind) o.selected = true;
    sel.appendChild(o);
  }
  const input = el('input', { type: 'text', class: 'ed-input', 'aria-label': 'Адрес' });
  const pages = el('select', { class: 'ed-input ed-input--select', 'aria-label': 'Страница сайта' });
  const build = () => {
    input.placeholder = { url: 'https://…', anchor: 'id блока', popup: 'имя окна', tel: '+7 …', mail: 'почта@пример.ru', page: 'адрес страницы' }[sel.value] || '';
    input.value = rest;
    input.style.display = sel.value === 'page' ? 'none' : '';
    pages.style.display = sel.value === 'page' ? '' : 'none';
    pages.innerHTML = '';
    const project = getProject();
    for (const p of (project && project.pages) || []) {
      const slug = p.slug ? p.slug + '.html' : 'index.html';
      const o = el('option', { value: slug }, p.title || slug);
      if (slug === str || slug === rest + '.html' || (!p.slug && rest === '')) o.selected = true;
      pages.appendChild(o);
    }
  };
  const emit = () => {
    const v = input.value.trim();
    let out = v;
    if (sel.value === 'tel') out = v ? 'tel:' + v.replace(/\s+/g, '') : '';
    else if (sel.value === 'mail') out = v ? 'mailto:' + v : '';
    else if (sel.value === 'popup') out = v ? '#popup:' + v : '';
    else if (sel.value === 'anchor') out = v ? '#' + v.replace(/^#/, '') : '';
    else if (sel.value === 'page') out = pages.value || 'index.html';
    onChange(out);
  };
  sel.addEventListener('change', () => { rest = ''; build(); emit(); });
  input.addEventListener('input', emit);
  pages.addEventListener('change', emit);
  build();
  wrap.append(sel, input, pages);
  return wrap;
}

// Список (list): строки с вложенными полями, добавление, удаление и перетаскивание.
function listField(f, values, api, path, value) {
  const items = Array.isArray(value) ? value : [];
  // строки списка берутся из проекта в момент нажатия: панель не перестраивается, пока печатают в полях,
  // и снимок items на момент отрисовки мог устареть (иначе удаление строки стёрло бы только что введённый текст)
  const now = () => {
    const v = typeof api.get === 'function' ? api.get(path) : undefined;
    return Array.isArray(v) ? v : items;
  };
  const wrap = el('div', { class: 'ed-list' });
  const head = el('div', { class: 'ed-list__head' }, [
    el('span', { class: 'ed-field__label' }, f.label || f.key),
    el('button', { class: 'ed-btn ed-btn--small', type: 'button' }, [el('span', { html: icon('plus') }), el('span', {}, 'Добавить')]),
  ]);
  if (f.max && items.length >= f.max) {
    const addBtn = head.querySelector('button');
    addBtn.disabled = true;
    addBtn.title = 'Не больше ' + f.max;
  }
  head.querySelector('button').addEventListener('click', () => {
    // новая строка: f.item() из описания поля или пустые значения подполей (sub.default, если задан)
    let blank = typeof f.item === 'function' ? f.item() : null;
    if (!blank) {
      blank = {};
      for (const sub of f.fields || []) {
        if (!sub.key) continue;
        blank[sub.key] = sub.default != null ? sub.default : sub.type === 'toggle' ? false : sub.type === 'list' ? [] : sub.type === 'number' || sub.type === 'range' ? (sub.min ?? 0) : '';
      }
    }
    const cur = now();
    if (f.max && cur.length >= f.max) return;
    api.set(path, [...cur, blank], { desc: 'Добавить строку' });
  });
  wrap.appendChild(head);
  const list = el('div', { class: 'ed-list__rows' });
  items.forEach((item, i) => {
    const r = el('div', { class: 'ed-list__row', 'data-index': String(i) });
    const bar = el('div', { class: 'ed-list__bar' }, [
      el('button', { class: 'ed-icon-btn ed-list__grip', type: 'button', 'aria-label': 'Перетащить строку', title: 'Перетащить строку', html: icon('grip-vertical') }),
      el('span', { class: 'ed-list__num' }, `${f.itemLabel || 'Строка'} ${i + 1}`),
      el('button', { class: 'ed-icon-btn', type: 'button', 'aria-label': 'Вверх', disabled: i === 0 ? true : null, html: icon('arrow-up') }),
      el('button', { class: 'ed-icon-btn', type: 'button', 'aria-label': 'Вниз', disabled: i === items.length - 1 ? true : null, html: icon('arrow-down') }),
      el('button', { class: 'ed-icon-btn ed-icon-btn--danger', type: 'button', 'aria-label': 'Удалить строку', html: icon('trash-2') }),
    ]);
    const [grip, up, down, del] = bar.querySelectorAll('button');
    const swap = (to) => {
      const next = now().slice();
      const [x] = next.splice(i, 1);
      next.splice(to, 0, x);
      api.set(path, next, { desc: 'Порядок строк' });
    };
    up.addEventListener('click', () => swap(i - 1));
    down.addEventListener('click', () => swap(i + 1));
    del.addEventListener('click', () => api.set(path, now().filter((_, k) => k !== i), { desc: 'Удалить строку' }));
    grip.addEventListener('pointerdown', (e) => startRowDrag(e, list, i, items.length, swap));
    r.append(bar, renderFields(f.fields || [], item, api, path + '.' + i + '.'));
    list.appendChild(r);
  });
  wrap.appendChild(list);
  if (!items.length) wrap.appendChild(el('p', { class: 'ed-hint' }, 'Строк пока нет'));
  return wrap;
}

// Перетаскивание строки списка мышью: при отпускании переставляет строку.
// Место вставки считается по серединам остальных строк: строка встаёт туда, где линия.
function startRowDrag(e, list, index, count, swap) {
  if (e.button != null && e.button !== 0) return;
  e.preventDefault();
  const rows = [...list.querySelectorAll(':scope > .ed-list__row')];
  if (rows.length < 2) return;
  const others = rows.filter((_, k) => k !== index);
  let target = index;
  const mark = el('div', { class: 'ed-list__mark' });
  list.appendChild(mark);
  rows[index].classList.add('is-dragging');
  const move = (ev) => {
    const y = ev.clientY;
    // сколько остальных строк выше курсора — это и есть новое место строки
    let slot = 0;
    for (const r of others) {
      const b = r.getBoundingClientRect();
      if (y > b.top + b.height / 2) slot++;
    }
    target = Math.max(0, Math.min(count - 1, slot));
    const lr = list.getBoundingClientRect();
    let lineY;
    if (slot === 0) lineY = others[0].getBoundingClientRect().top - 4;
    else lineY = others[slot - 1].getBoundingClientRect().bottom + 3;
    mark.style.top = (lineY - lr.top) + 'px';
  };
  const up = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    mark.remove();
    rows[index].classList.remove('is-dragging');
    if (target !== index) swap(target);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  move(e);
}
