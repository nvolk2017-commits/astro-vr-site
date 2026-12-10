// Правая панель: «Контент» (поля блока из его описания) и «Настройки» (отступы, фон, раскладка, появление,
// скрытие на устройствах, якорь, свой класс и CSS). Панель перестраивается при смене блока и при правках
// не из самой панели; текст, который печатают в панели, её не перестраивает.

import { el } from './dialogs.js';
import { renderFields } from './fields.js';
import { findBlock } from '../engine/registry.js';
import { normalizeBox } from '../engine/model.js';
import { resolveColors } from '../engine/theme.js';
import { getPath } from './ops.js';
import * as st from './state.js';
import * as ops from './ops.js';
import { openZeroEditor } from './zero-bridge.js';

const BOX_FIELDS = [
  {
    type: 'group', label: 'Отступы', fields: [
      { key: 'padTop', label: 'Сверху, px', type: 'range', min: 0, max: 200, step: 4 },
      { key: 'padBottom', label: 'Снизу, px', type: 'range', min: 0, max: 200, step: 4 },
    ],
  },
  {
    type: 'group', label: 'Фон', fields: [
      {
        key: 'bg.kind', label: 'Вид фона', type: 'select',
        options: [['none', 'Нет'], ['color', 'Цвет'], ['gradient', 'Градиент'], ['image', 'Картинка'], ['video', 'Видео']],
      },
      { key: 'bg.color', label: 'Цвет', type: 'color', show: (v) => ['color', 'gradient'].includes(v.bg.kind) },
      { key: 'bg.color2', label: 'Второй цвет градиента', type: 'color', show: (v) => v.bg.kind === 'gradient' },
      { key: 'bg.angle', label: 'Угол градиента, градусы', type: 'range', min: 0, max: 360, step: 5, show: (v) => v.bg.kind === 'gradient' },
      { key: 'bg.src', label: 'Картинка фона', type: 'image', show: (v) => v.bg.kind === 'image' },
      { key: 'bg.src', label: 'Ролик фона', type: 'video', show: (v) => v.bg.kind === 'video' },
      { key: 'bg.overlay', label: 'Затемнение', type: 'range', min: 0, max: 0.9, step: 0.05, show: (v) => v.bg.kind === 'image' || v.bg.kind === 'video' },
    ],
  },
  {
    type: 'group', label: 'Текст', fields: [
      {
        key: 'ink', label: 'Цвет текста', type: 'select',
        options: [['auto', 'Как у сайта'], ['light', 'Светлый'], ['dark', 'Тёмный']],
      },
    ],
  },
  {
    type: 'group', label: 'Раскладка', fields: [
      {
        key: 'width', label: 'Ширина', type: 'select',
        options: [['container', 'Как у сайта'], ['wide', 'Широко'], ['full', 'На всю ширину']],
      },
      { key: 'align', label: 'Выравнивание', type: 'align' },
    ],
  },
  {
    type: 'group', label: 'Появление', fields: [
      {
        key: 'anim', label: 'Появление при прокрутке', type: 'select',
        options: [['none', 'Нет'], ['fade', 'Плавно'], ['up', 'Снизу вверх'], ['zoom', 'Увеличение']],
      },
    ],
  },
  {
    type: 'group', label: 'Скрыть на устройствах', fields: [
      { key: 'hide.desktop', label: 'Компьютер', type: 'toggle' },
      { key: 'hide.tablet', label: 'Планшет', type: 'toggle' },
      { key: 'hide.mobile', label: 'Телефон', type: 'toggle' },
    ],
  },
  {
    type: 'group', label: 'Для тех, кто верстает', fields: [
      { key: 'anchor', label: 'Якорь', type: 'text', hint: 'Адрес #якорь ведёт к этому блоку. Латиница, без пробелов' },
      { key: 'cssClass', label: 'Свой класс', type: 'text' },
      { key: 'css', label: 'Свой CSS блока', type: 'code', hint: 'Правила действуют только внутри этого блока' },
    ],
  },
];

// options: { root, getProject } — root: элемент панели. Возвращает { refresh(), show(tab, blockId) }.
export function createPanel({ root }) {
  let tab = 'content';
  let writing = false;     // идёт запись из панели: перестраивать не нужно
  let blockId = null;
  let textTimer = null;
  const head = el('div', { class: 'ed-panel__head' });
  const tabs = el('div', { class: 'ed-tabs ed-tabs--panel', role: 'tablist', 'aria-label': 'Раздел панели' });
  const bodyEl = el('div', { class: 'ed-panel__body', role: 'tabpanel' });
  root.append(head, tabs, bodyEl);

  const tabDefs = [['content', 'Контент'], ['settings', 'Настройки']];
  for (const [id, label] of tabDefs) {
    const b = el('button', { class: 'ed-tab', type: 'button', role: 'tab', 'data-tab': id }, label);
    b.addEventListener('click', () => { tab = id; renderBody(); });
    tabs.appendChild(b);
  }

  function paint() {
    tabs.querySelectorAll('button').forEach((b) => {
      const on = b.getAttribute('data-tab') === tab;
      b.setAttribute('aria-selected', String(on));
      b.classList.toggle('is-on', on);
    });
  }

  // Запись значения в блок из панели.
  const propsApi = {
    get(path) {
      const loc = blockId ? st.findBlockLocation(blockId) : null;
      return loc ? getPath(loc.block.props || {}, path) : undefined;
    },
    set(path, value, opts = {}) {
      writing = true;
      try {
        // набор в поле (coalesce): полную перезагрузку холста (сцена с кодом, блок со скриптом) холст откладывает
        // до паузы в наборе или ухода из поля, иначе он перезапускается на каждом промежуточном состоянии
        ops.setBlockPath(blockId, path, value, { desc: opts.desc || 'Изменить блок', coalesce: opts.coalesce || '', hint: opts.coalesce ? { defer: true } : null });
      } finally { writing = false; }
      if (!opts.coalesce) renderBody();
    },
  };
  const boxApi = {
    get(path) {
      const loc = blockId ? st.findBlockLocation(blockId) : null;
      return loc ? getPath(normalizeBox(loc.block.box), path) : undefined;
    },
    set(path, value, opts = {}) {
      writing = true;
      try {
        // фон «Цвет» или «Градиент» без своих цветов был бы прозрачным: подставляются цвета палитры сайта
        const cur = path === 'bg.kind' ? boxApi.get('bg') : null;
        if (cur && (value === 'color' || value === 'gradient') && (!cur.color || (value === 'gradient' && !cur.color2))) {
          const c = resolveColors((st.getProject() || {}).theme || {});
          const bg = { ...cur, kind: value, color: cur.color || c.accent, color2: cur.color2 || c.accent2 };
          ops.setBlockBox(blockId, 'bg', bg, { desc: opts.desc || 'Настройки блока' });
        } else {
          ops.setBlockBox(blockId, path, value, { desc: opts.desc || 'Настройки блока', coalesce: opts.coalesce || '', hint: opts.coalesce ? { defer: true } : null });
        }
      } finally { writing = false; }
      if (!opts.coalesce) renderBody();
    },
  };

  function renderHead(block, def) {
    head.innerHTML = '';
    if (!block) {
      head.appendChild(el('p', { class: 'ed-panel__title' }, 'Блок не выбран'));
      head.appendChild(el('p', { class: 'ed-hint' }, 'Нажмите на блок на холсте. Его поля и настройки появятся здесь.'));
      return;
    }
    head.appendChild(el('p', { class: 'ed-panel__title' }, def ? def.name : 'Неизвестный блок'));
    if (!def) head.appendChild(el('p', { class: 'ed-hint' }, 'Тип «' + block.type + '» не найден в библиотеке. Блок можно удалить или оставить как есть.'));
  }

  let shownId = null;
  function renderBody() {
    paint();
    // тот же блок: прокрутка панели остаётся на месте (после добавления строки, выбора картинки и т. п.)
    const key = blockId + ':' + tab;
    const keepScroll = shownId === key ? bodyEl.scrollTop : 0;
    shownId = key;
    requestAnimationFrame(() => { bodyEl.scrollTop = keepScroll; });
    bodyEl.innerHTML = '';
    const loc = blockId ? st.findBlockLocation(blockId) : null;
    // без выбранного блока вкладки ни к чему: подсказка уже в шапке панели
    tabs.hidden = !loc;
    if (!loc) {
      renderHead(null, null);
      return;
    }
    const block = loc.block;
    const def = findBlock(block.type);
    renderHead(block, def);
    if (tab === 'content') {
      if (!def) {
        bodyEl.appendChild(el('p', { class: 'ed-hint ed-panel__pad' }, 'Описание этого блока не найдено. Он сохранён в проекте и выводится как есть.'));
        return;
      }
      if (def.editor === 'zero' || block.type === 'zero' || block.type.startsWith('zero.')) {
        bodyEl.appendChild(el('div', { class: 'ed-panel__pad' }, [
          el('p', { class: 'ed-hint' }, 'Свободный холст правится в отдельном окне: элементы ставятся и тянутся мышью.'),
          el('button', { class: 'ed-btn ed-btn--primary', type: 'button', id: 'zero-open' }, 'Открыть холст'),
        ]));
        bodyEl.querySelector('#zero-open').addEventListener('click', () => openZeroEditor({ block, project: st.getProject(), onSave: (props) => onZeroSave(block.id, props) }));
        return;
      }
      if (def.reload) {
        bodyEl.appendChild(el('div', { class: 'ed-panel__pad ed-panel__pad--top' }, [el('p', { class: 'ed-notice' }, 'Правка этого блока перезагружает холст целиком. Прокрутка сохраняется.')]));
      }
      if (!def.fields || !def.fields.length) {
        bodyEl.appendChild(el('p', { class: 'ed-hint ed-panel__pad' }, 'У этого блока нет полей. Его оформление — на вкладке «Настройки».'));
        return;
      }
      const wrap = el('div', { class: 'ed-panel__pad' });
      wrap.appendChild(renderFields(def.fields, block.props || {}, propsApi, ''));
      bodyEl.appendChild(wrap);
    } else {
      const box = normalizeBox(block.box);
      const wrap = el('div', { class: 'ed-panel__pad' });
      wrap.appendChild(renderFields(BOX_FIELDS, box, boxApi, ''));
      bodyEl.appendChild(wrap);
    }
  }

  function onZeroSave(id, props) {
    if (!props || !st.findBlockLocation(id)) return;
    ops.replaceBlock(id, { props }, 'Свободный холст');
  }

  return {
    // Перестроить, если блок или набор полей не менялся из самой панели.
    refresh(evt) {
      if (writing) return;
      if (evt && evt.hint && evt.hint.textOnly) {
        // текст правят на холсте: панель того же блока обновляется после паузы в наборе,
        // иначе в её полях остаётся старый текст и следующая правка из панели вернула бы его
        if (evt.hint.textOnly === blockId) {
          clearTimeout(textTimer);
          textTimer = setTimeout(() => {
            if (root.contains(document.activeElement)) return;
            if (st.getBlockId() === blockId) renderBody();
          }, 600);
        }
        return;
      }
      clearTimeout(textTimer);
      const current = st.getBlockId();
      if (current !== blockId) blockId = current;
      renderBody();
    },
    show(nextTab, id) {
      if (nextTab) tab = nextTab;
      blockId = id || st.getBlockId();
      renderBody();
    },
    get blockId() { return blockId; },
  };
}

// Поля box для проверки в тестах: имена путей.
export const BOX_PATHS = BOX_FIELDS.flatMap((g) => g.fields.map((f) => f.key));
