// Окно выбора значка для поля «Значок». Вкладки: «Обычные» (набор lucide) и «Анимированные» (engine/anim-icons.js).
// Данные анимации грузятся только при открытии вкладки «Анимированные» или когда значок нужен для показа.
// Сетка анимированных значков рисуется лениво: значок появляется, когда клетка попадает в видимую часть окна.

import { el, openModal } from './dialogs.js';
import { subscribe } from './state.js';
import {
  ICON_LIST, iconSvg, parseIconValue, animValue, ANIM_TRIGGERS,
  loadAnimIcons, getAnimModule, animIconsLoaded, onAnimIconsReady, refreshAnimIn,
} from '../engine/icons.js';

const TAB_NORMAL = 'normal';
const TAB_ANIM = 'anim';
const CELL_ICON_SIZE = 28;

function norm(s) {
  return String(s || '').toLowerCase().replace(/ё/g, 'е');
}

// Подпись значка для поля (обычного или анимированного).
export function iconTitle(value) {
  const p = parseIconValue(value);
  if (!p) return 'Без значка';
  if (p.kind === 'static') {
    const hit = ICON_LIST.find(([n]) => n === p.name);
    return hit ? hit[1] : p.name;
  }
  const mod = getAnimModule();
  const hit = mod && mod.ANIM_ICONS.find((it) => it.name === p.name);
  return hit ? hit.title : p.name.slice(p.name.indexOf('/') + 1);
}

// value — текущее значение поля; onPick(значение) — выбор (строка значка или '' без значка).
export function openIconPicker({ value = '', onPick } = {}) {
  const cur = parseIconValue(value);
  const curAnim = cur && cur.kind === 'anim' ? cur : null;
  const curStatic = cur && cur.kind === 'static' ? cur.name : '';
  let tab = curAnim ? TAB_ANIM : TAB_NORMAL;
  let trigger = curAnim ? curAnim.trigger : 'hover';
  let io = null;
  let closed = false;
  let modal = null;
  let panel = null;

  const stopLazy = () => {
    if (io) { io.disconnect(); io = null; }
  };
  const choose = (v) => {
    if (closed) return;
    modal.close();
    if (onPick) onPick(v);
  };

  const bNormal = el('button', { class: 'ed-ipick__tab', type: 'button', role: 'tab', 'data-tab': TAB_NORMAL }, 'Обычные');
  const bAnim = el('button', { class: 'ed-ipick__tab', type: 'button', role: 'tab', 'data-tab': TAB_ANIM }, 'Анимированные');
  const tabButtons = { [TAB_NORMAL]: bNormal, [TAB_ANIM]: bAnim };

  const markTabs = () => {
    for (const [id, b] of Object.entries(tabButtons)) {
      const on = id === tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    }
  };

  // Обычные значки: поиск по русскому названию и английскому имени, сетка сразу целиком (их немного).
  let normalQuery = '';
  function drawNormal() {
    stopLazy();
    panel.innerHTML = '';
    const q = el('input', {
      type: 'search', class: 'ed-input ed-ipick__search', placeholder: 'Например: телефон, звезда, check',
      'aria-label': 'Поиск значка', autocomplete: 'off', value: normalQuery,
    });
    const status = el('p', { class: 'ed-ipick__status', role: 'status' });
    const grid = el('div', { class: 'ed-ipick__grid' });
    panel.append(q, status, grid);
    const paint = () => {
      grid.innerHTML = '';
      const words = norm(normalQuery).split(/\s+/).filter(Boolean);
      const list = [['', 'Без значка'], ...ICON_LIST].filter(([name, title]) => {
        if (!words.length) return true;
        if (!name) return false;
        const hay = ' ' + norm(`${title} ${name}`).replace(/[^a-zа-я0-9]+/g, ' ');
        return words.every((w) => hay.includes(' ' + w) || hay.includes(w));
      });
      status.textContent = words.length ? `Найдено: ${list.length} из ${ICON_LIST.length}` : `Значков: ${ICON_LIST.length}`;
      if (!list.length) {
        grid.appendChild(el('p', { class: 'ed-hint' }, 'Ничего не нашлось. Попробуйте другое слово или вкладку «Анимированные».'));
        return;
      }
      for (const [name, title] of list) {
        const on = !curAnim && name === curStatic;
        const cell = el('button', {
          class: 'ed-ipick__cell' + (on ? ' is-on' : ''), type: 'button', title, 'aria-label': title, 'aria-pressed': String(on),
        }, [
          el('span', { class: 'ed-ipick__ico', 'aria-hidden': 'true', html: name ? iconSvg(name) : '' }),
          el('span', { class: 'ed-ipick__cap' }, title),
        ]);
        cell.addEventListener('click', () => choose(name));
        grid.appendChild(cell);
      }
    };
    q.addEventListener('input', () => { normalQuery = q.value; paint(); });
    paint();
  }

  function drawAnim() {
    stopLazy();
    panel.innerHTML = '';
    const myPanel = panel;
    const q = el('input', {
      type: 'search', class: 'ed-input ed-ipick__search', placeholder: 'Например: звезда, arrow, почта',
      'aria-label': 'Поиск анимированного значка', autocomplete: 'off',
    });
    const sel = el('select', { class: 'ed-input ed-input--select ed-ipick__trigger', 'aria-label': 'Запуск анимации' });
    for (const [v, t] of ANIM_TRIGGERS) {
      const o = el('option', { value: v }, t);
      if (v === trigger) o.selected = true;
      sel.appendChild(o);
    }
    const status = el('p', { class: 'ed-ipick__status', role: 'status' });
    const grid = el('div', { class: 'ed-ipick__grid ed-ipick__grid--anim' });
    panel.append(el('div', { class: 'ed-ipick__bar' }, [q, sel]), status, grid);

    // показ одной клетки: значок создаётся, когда клетка появляется в окне прокрутки
    const fill = (cell, mod) => {
      const ico = cell.querySelector('.ed-ipick__ico');
      ico.innerHTML = mod.animIconHtml(cell.getAttribute('data-name'), { size: CELL_ICON_SIZE, trigger });
      mod.animIconsRuntime(cell);
    };

    function paint() {
      stopLazy();
      grid.innerHTML = '';
      const mod = getAnimModule();
      if (!mod) return;
      // слово запроса ищется с начала слов названия: «елка» не находит «стрелка», «звезд» находит «звезда»
      const words = norm(q.value).split(/[\s/-]+/).filter(Boolean);
      const found = mod.ANIM_ICONS.filter((it) => {
        if (!words.length) return true;
        const stem = it.name.slice(it.name.indexOf('/') + 1);
        const hay = ' ' + norm(`${it.title} ${stem} ${it.keywords.join(' ')}`).replace(/[^a-zа-я0-9]+/g, ' ');
        return words.every((w) => hay.includes(' ' + w));
      });
      status.textContent = `Найдено: ${found.length} из ${mod.ANIM_ICONS.length}`;
      if (!found.length) {
        grid.appendChild(el('p', { class: 'ed-hint' }, 'Ничего не нашлось. Попробуйте другое слово.'));
        return;
      }
      const frag = document.createDocumentFragment();
      for (const it of found) {
        const on = !!curAnim && curAnim.name === it.name;
        const cell = el('button', {
          class: 'ed-ipick__cell ed-ipick__cell--anim' + (on ? ' is-on' : ''), type: 'button', 'data-ai-host': '',
          'data-name': it.name, title: it.title, 'aria-label': it.title, 'aria-pressed': String(on),
        }, [
          el('span', { class: 'ed-ipick__ico', 'aria-hidden': 'true' }),
          el('span', { class: 'ed-ipick__cap' }, it.title),
        ]);
        cell.addEventListener('click', () => choose(animValue(it.name, trigger)));
        frag.appendChild(cell);
      }
      grid.appendChild(frag);
      const lazy = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          lazy.unobserve(e.target);
          fill(e.target, mod);
        }
      }, { root: grid, rootMargin: '160px 0px' });
      io = lazy;
      grid.querySelectorAll('.ed-ipick__cell').forEach((c) => lazy.observe(c));
    }

    sel.addEventListener('change', () => { trigger = sel.value; paint(); });
    let qTimer = 0;
    q.addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(paint, 100); });

    if (animIconsLoaded()) {
      paint();
    } else {
      status.textContent = 'Загружаем анимированные значки';
      loadAnimIcons().then(() => {
        // окно могли переключить на другую вкладку, пока шла загрузка
        if (!closed && myPanel === panel) paint();
      }, () => {
        if (myPanel === panel) status.textContent = 'Не удалось загрузить анимированные значки. Откройте окно снова.';
      });
    }
  }

  function show(id) {
    tab = id;
    markTabs();
    if (id === TAB_ANIM) drawAnim();
    else drawNormal();
  }

  bNormal.addEventListener('click', () => show(TAB_NORMAL));
  bAnim.addEventListener('click', () => show(TAB_ANIM));

  modal = openModal({
    title: 'Значок',
    width: 720,
    className: 'ed-ipick-modal',
    onClose() { closed = true; stopLazy(); },
    build(body) {
      const tabs = el('div', { class: 'ed-ipick__tabs', role: 'tablist', 'aria-label': 'Вид значков' }, [bNormal, bAnim]);
      panel = el('div', { class: 'ed-ipick__panel', role: 'tabpanel' });
      body.append(tabs, panel);
    },
  });
  show(tab);
  return modal;
}

// Холст редактора: после загрузки данных значков, после правки проекта и после загрузки холста
// пустые квадраты заменяются настоящими значками, анимации запускаются.
function refreshCanvases() {
  if (!animIconsLoaded()) return;
  document.querySelectorAll('iframe').forEach((f) => {
    try { refreshAnimIn(f.contentDocument); } catch (e) { /* холст ещё не готов */ }
  });
}

subscribe((ev) => {
  if (ev.type === 'change' || ev.type === 'load') queueMicrotask(refreshCanvases);
});
onAnimIconsReady(refreshCanvases);
document.addEventListener('load', (e) => {
  if (e.target && e.target.tagName === 'IFRAME') refreshCanvases();
}, true);
