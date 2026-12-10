// Настройки сайта (палитра, свои цвета, шрифты, стиль, радиус, ширина, название, описание, адрес для форм,
// код в head, свой CSS сайта) и управление страницами (добавить, переименовать, адрес, удалить, копия, порядок).

import { el, openModal, askText, confirmBox, toast } from './dialogs.js';
import { renderFields } from './fields.js';
import { icon } from './icons.js';
import { PALETTES, styleList, resolveColors, hasCustomColors } from '../engine/theme.js';
import { newPage, genId, cloneBlock } from '../engine/model.js';
import * as st from './state.js';
import { setPath } from './ops.js';

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const COLOR_KEYS = [
  ['bg', 'Фон'], ['surface', 'Поверхность'], ['ink', 'Текст'], ['soft', 'Второй текст'], ['line', 'Линии'],
  ['accent', 'Акцент'], ['onAccent', 'Текст на акценте'], ['accent2', 'Второй акцент'], ['onAccent2', 'Текст на втором акценте'],
];

function projectCommit(desc, fn, opts) {
  return st.commit(desc, (d) => { fn(d); }, opts);
}

// Окно «Настройки сайта».
export function openSiteSettings() {
  const project = st.getProject();
  if (!project) return;
  const body = el('div', { class: 'ed-site' });
  let rendering = false;
  // раскрытые разделы помним между перерисовками окна; по умолчанию открыты палитра и стиль/шрифты
  const openState = new Map([['Палитра и цвета', true], ['Шрифты и форма', true]]);
  let colorsHost = null;
  let resetBtn = null;

  const api = {
    set(path, value, opts = {}) {
      if (path === 'theme.palette') {
        // выбор палитры сбрасывает свои цвета: один шаг отмены возвращает и палитру, и цвета
        const had = hasCustomColors((st.getProject() || {}).theme || {});
        projectCommit('Палитра', (d) => {
          setPath(d, path, value);
          if (had) d.theme.colors = {};
        });
        renderColors();
        return;
      }
      // набор в поле (свой CSS, код в head, цвет текстом): холст перезагружается после паузы в наборе
      projectCommit(opts.desc || 'Настройки сайта', (d) => setPath(d, path, value), { coalesce: opts.coalesce || '', hint: opts.coalesce ? { defer: true } : null });
      if (!opts.coalesce) draw();
    },
  };

  // Свои цвета: сетка из двух столбцов, подпись и кнопка возврата к палитре.
  function renderColors() {
    if (!colorsHost) return;
    const p = st.getProject();
    if (!p) return;
    const resolved = resolveColors(p.theme);
    const custom = hasCustomColors(p.theme);
    colorsHost.innerHTML = '';
    colorsHost.appendChild(el('p', { class: 'ed-site__caption' }, 'Свои цвета поверх палитры'));
    colorsHost.appendChild(el('p', { class: 'ed-hint' }, 'Выбор другой палитры сбрасывает их. Отмена вернёт прежние цвета.'));
    const grid = el('div', { class: 'ed-site__colors', style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px 16px' });
    for (const [key, label] of COLOR_KEYS) {
      grid.appendChild(renderFields([{ key: `colors.${key}`, label, type: 'color' }], { colors: { [key]: (p.theme.colors || {})[key] || resolved[key] } }, {
        set(path, value, opts) {
          api.set('theme.' + path, value, { ...opts, desc: 'Свой цвет' });
          // поле цвета не перерисовываем (открытый выбор цвета не должен закрываться), только кнопку возврата
          if (resetBtn) resetBtn.disabled = !hasCustomColors((st.getProject() || {}).theme || {});
        },
      }, ''));
    }
    colorsHost.appendChild(grid);
    resetBtn = el('button', { class: 'ed-btn ed-btn--ghost', type: 'button', disabled: custom ? null : true }, 'Вернуть цвета палитры');
    resetBtn.addEventListener('click', () => api.set('theme.colors', {}, { desc: 'Сброс цветов' }));
    colorsHost.appendChild(el('div', { class: 'ed-row' }, [resetBtn]));
  }

  function draw() {
    if (rendering) return;
    const p = st.getProject();
    if (!p) return;
    rendering = true;
    try {
      body.innerHTML = '';
      const palettes = Object.entries(PALETTES).map(([k, v]) => [k, v.name]);
      // разделы окна: название, поля (палитра выводится отдельно, с цветами)
      const sections = [
        ['Палитра и цвета', null],
        ['Шрифты и форма', [
          { key: 'theme.style', label: 'Стиль карточек и кнопок', type: 'select', options: styleList().map((s) => [s.id, s.name]) },
          { key: 'theme.radius', label: 'Радиус скругления, px (пусто — по стилю)', type: 'number', min: 0, max: 64 },
          { key: 'theme.container', label: 'Ширина содержимого, px', type: 'number', min: 960, max: 1600, step: 10 },
          { key: 'theme.fontHead', label: 'Шрифт заголовков', type: 'select', options: [['Unbounded', 'Unbounded'], ['Golos Text', 'Golos Text']] },
          { key: 'theme.fontBody', label: 'Шрифт текста', type: 'select', options: [['Golos Text', 'Golos Text'], ['Unbounded', 'Unbounded']] },
        ]],
        ['О сайте', [
          { key: 'site.title', label: 'Название сайта', type: 'text' },
          { key: 'site.description', label: 'Описание для поисковых систем', type: 'textarea' },
        ]],
        ['Формы', [
          { key: 'site.formAction', label: 'Адрес для заявок из форм', type: 'text', hint: 'Адрес https://, почта mailto: или Телеграм t.me/… Пусто — заявки не уходят' },
        ]],
        ['Свой CSS и код', [
          { key: 'site.headHtml', label: 'Код в head', type: 'code', hint: 'Счётчики и подключения. Скрипты выполняются на опубликованном сайте' },
          { key: 'theme.skinCss', label: 'Свой CSS сайта', type: 'code', hint: 'Общие правила поверх блоков' },
        ]],
      ];
      for (const [title, fields] of sections) {
        const content = el('div', { class: 'ed-site__content' });
        if (fields === null) {
          content.appendChild(renderFields([{ key: 'theme.palette', label: 'Палитра', type: 'select', options: palettes }], p, api, ''));
          colorsHost = el('div', { class: 'ed-site__colorsbox' });
          content.appendChild(colorsHost);
        } else {
          content.appendChild(renderFields(fields, p, api, ''));
        }
        const details = el('details', { class: 'ed-site__group', open: openState.get(title) ? true : null }, [
          el('summary', { class: 'ed-site__title' }, title),
          content,
        ]);
        details.addEventListener('toggle', () => openState.set(title, details.open));
        body.appendChild(details);
      }
      renderColors();
    } finally {
      rendering = false;
    }
  }

  openModal({
    title: 'Настройки сайта',
    width: 720,
    className: 'ed-modal--tall',
    build(root) {
      root.appendChild(body);
      draw();
    },
  });
}

// Окно «Страницы»: список, добавление, переименование, адрес, копия, порядок, удаление.
export function openPages() {
  const body = el('div', { class: 'ed-pages' });

  function draw() {
    const p = st.getProject();
    body.innerHTML = '';
    const current = st.getPageId();
    p.pages.forEach((pg, i) => {
      const row = el('div', { class: 'ed-page-row' + (pg.id === current ? ' is-on' : '') });
      const title = el('button', { class: 'ed-page-row__title', type: 'button' }, [
        el('span', { class: 'ed-page-row__name' }, pg.title || 'Страница'),
        el('span', { class: 'ed-page-row__slug' }, pg.slug ? `/${pg.slug}` : 'Главная, index.html'),
      ]);
      title.addEventListener('click', () => { st.select({ page: pg.id, block: null }); close(); });
      const mk = (label, ic, fn, disabled = false) => {
        const b = el('button', { class: 'ed-icon-btn', type: 'button', 'aria-label': label, title: label, html: icon(ic), disabled: disabled ? true : null });
        b.addEventListener('click', fn);
        return b;
      };
      const actions = el('div', { class: 'ed-page-row__actions' }, [
        mk('Переименовать', 'pencil', async () => {
          const name = await askText({ title: 'Название страницы', label: 'Название', value: pg.title });
          if (!name) return;
          st.commit('Переименовать страницу', (d) => { d.pages.find((x) => x.id === pg.id).title = name; });
          draw();
        }),
        mk('Адрес страницы', 'link', async () => {
          const slug = await askText({ title: 'Адрес страницы', label: 'Часть адреса латиницей, например about. Главная — пусто', value: pg.slug, placeholder: 'about' });
          if (slug == null) return;
          const clean = slug.trim().toLowerCase();
          if (clean && !SLUG_RE.test(clean)) { toast('Адрес: латиница, цифры и дефис'); return; }
          if (p.pages.some((x) => x.id !== pg.id && x.slug === clean)) { toast(clean ? 'Такой адрес уже занят' : 'Главная страница уже есть. Задайте адрес латиницей, например about'); return; }
          st.commit('Адрес страницы', (d) => { d.pages.find((x) => x.id === pg.id).slug = clean; });
          draw();
        }),
        mk('Копия страницы', 'copy', () => duplicate(pg.id)),
        mk('Выше', 'arrow-up', () => move(i, -1), i === 0),
        mk('Ниже', 'arrow-down', () => move(i, 1), i === p.pages.length - 1),
        mk('Удалить страницу', 'trash-2', async () => {
          if (p.pages.length < 2) { toast('Нельзя удалить единственную страницу'); return; }
          const ok = await confirmBox({ title: 'Удалить страницу?', text: `«${pg.title}» и все её блоки будут удалены. Отменить можно кнопкой «Отмена» в редакторе.`, ok: 'Удалить', danger: true });
          if (!ok) return;
          st.commit('Удалить страницу', (d) => { d.pages = d.pages.filter((x) => x.id !== pg.id); });
          draw();
        }, p.pages.length < 2),
      ]);
      row.append(title, actions);
      body.appendChild(row);
    });
    const add = el('button', { class: 'ed-btn ed-btn--primary', type: 'button' }, [el('span', { html: icon('plus') }), el('span', {}, 'Добавить страницу')]);
    add.addEventListener('click', async () => {
      const name = await askText({ title: 'Новая страница', label: 'Название страницы', value: 'Новая страница' });
      if (!name) return;
      const id = genId('p');
      // у каждой страницы, кроме главной, свой адрес: иначе при выгрузке две страницы спорят за index.html
      const slug = uniqueSlug(st.getProject().pages, slugFrom(name) || 'page');
      st.commit('Добавить страницу', (d) => { d.pages.push({ ...newPage(name, slug), id }); });
      st.select({ page: id, block: null });
      draw();
    });
    body.appendChild(el('div', { class: 'ed-row' }, [add]));
  }

  // Адрес из названия: транслитерация, латиница, цифры и дефис.
  function slugFrom(title) {
    const map = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
    return String(title || '').toLowerCase().split('').map((c) => (c in map ? map[c] : c)).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
  }

  function uniqueSlug(pages, base) {
    if (!base) return '';
    let s = base;
    let n = 2;
    while (pages.some((x) => x.slug === s)) s = base + '-' + n++;
    return s;
  }

  function duplicate(id) {
    const src = st.getProject().pages.find((x) => x.id === id);
    if (!src) return;
    const copy = {
      ...JSON.parse(JSON.stringify(src)),
      id: genId('p'),
      title: src.title + ' (копия)',
      slug: uniqueSlug(st.getProject().pages, (src.slug || slugFrom(src.title) || 'page') + '-copy'),
      blocks: (src.blocks || []).map((b) => cloneBlock(b)),
    };
    st.commit('Копия страницы', (d) => {
      const at = d.pages.findIndex((x) => x.id === id);
      d.pages.splice(at + 1, 0, copy);
    });
    draw();
  }

  function move(i, delta) {
    const to = i + delta;
    st.commit('Порядок страниц', (d) => {
      const [x] = d.pages.splice(i, 1);
      d.pages.splice(to, 0, x);
    });
    draw();
  }

  const modal = openModal({
    title: 'Страницы',
    width: 640,
    build(root) {
      root.appendChild(body);
      draw();
    },
  });
  function close() { modal.close(); }
  return modal;
}
