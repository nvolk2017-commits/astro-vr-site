// Стартовый экран: список проектов в браузере, «Новый проект» с выбором шаблона, копия и удаление.
// Открывается при первом входе и по кнопке «Проекты».

import * as db from '../io/db.js';
import { el, confirmBox, toast, openModal } from './dialogs.js';
import { icon } from './icons.js';
import { loadTemplates } from '../templates/index.js';
import { genId } from '../engine/model.js';
import { readUpload, importProjectPack, PROJECT_FORMAT, PROJECT_EXT } from '../io/project-file.js';

const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// opts: { root, onOpen(project), currentId() — id открытого проекта или null, onClose() }.
// Возвращает { show(), hide(), newProject() }.
export function createStart({ root, onOpen, currentId = null, onClose = null }) {
  const openId = () => (typeof currentId === 'function' ? currentId() : currentId);
  let deletedOpen = false;   // открытый проект удалён: вернуться к нему нельзя
  const list = el('div', { class: 'ed-start__list', role: 'list' });
  const addBtn = el('button', { class: 'ed-btn ed-btn--primary', type: 'button' }, [
    el('span', { html: icon('file-plus') }),
    el('span', {}, 'Новый проект'),
  ]);
  const closeBtn = el('button', { class: 'ed-btn ed-btn--ghost', type: 'button', hidden: true }, 'Вернуться к сайту');
  // файл проекта (.astro.json), выгруженный раньше: добавляется в список как новый проект и сразу открывается
  const fileInput = el('input', { type: 'file', accept: '.json,application/json', class: 'ed-file-input', tabindex: '-1', 'aria-hidden': 'true' });
  const fileBtn = el('button', { class: 'ed-btn', type: 'button' }, [
    el('span', { html: icon('upload') }),
    el('span', {}, 'Открыть файл проекта'),
  ]);
  const head = el('header', { class: 'ed-start__head' }, [
    el('div', { class: 'ed-logo' }, [el('span', { class: 'ed-logo__text' }, 'ASTRO Конструктор')]),
    el('div', { class: 'ed-row' }, [closeBtn, fileBtn, addBtn, fileInput]),
  ]);
  const usage = el('p', { class: 'ed-hint ed-start__usage' });
  const main = el('main', { class: 'ed-start__main' }, [
    el('h1', { class: 'ed-start__title' }, 'Проекты'),
    el('p', { class: 'ed-hint' }, `Проекты хранятся только в этом браузере и сохраняются сами. Чтобы перенести сайт на другой компьютер или сохранить копию, выгрузите файл проекта: в редакторе «Выгрузить» → «Файл проекта». Открыть такой файл — кнопкой «Открыть файл проекта».`),
    list,
    usage,
  ]);
  root.append(head, main);

  closeBtn.addEventListener('click', () => { hide(); if (onClose) onClose(); });
  addBtn.addEventListener('click', () => newProject());
  fileBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    try {
      const pack = await readUpload(file, PROJECT_FORMAT);
      const r = await importProjectPack(pack);
      toast('Проект «' + r.project.name + '» добавлен' + (r.warnings && r.warnings.length ? '. Предупреждений: ' + r.warnings.length : ''));
      await openById(r.project.id);
    } catch (e) {
      toast('Не удалось открыть файл: ' + (e && e.message ? e.message : 'ошибка') + '. Нужен файл проекта ' + PROJECT_EXT);
    }
  });

  // «Занято на этом компьютере»: проекты и загруженные картинки и ролики
  async function refreshUsage() {
    try {
      const bytes = await db.storageUsage();
      usage.textContent = bytes ? 'Занято на этом компьютере: ' + (bytes / (1024 * 1024)).toFixed(1).replace('.', ',') + ' МБ' : '';
    } catch (e) {
      usage.textContent = '';
    }
  }

  async function render() {
    list.innerHTML = '';
    let rows = [];
    try {
      rows = await db.listProjects();
    } catch (e) {
      list.appendChild(el('p', { class: 'ed-notice ed-notice--error' }, 'Не удалось открыть хранилище проектов: ' + (e && e.message)));
      return;
    }
    refreshUsage();
    if (!rows.length) {
      const empty = el('div', { class: 'ed-start__empty' }, [
        el('p', { class: 'ed-start__empty-title' }, 'Проектов пока нет'),
        el('p', { class: 'ed-hint' }, 'Создайте первый сайт: выберите один из двенадцати готовых шаблонов ASTRO VR или пустой сайт и поменяйте тексты и картинки прямо на странице.'),
      ]);
      const go = el('button', { class: 'ed-btn', type: 'button' }, 'Создать сайт из шаблона');
      go.addEventListener('click', () => newProject());
      empty.appendChild(el('div', { class: 'ed-row' }, [go]));
      list.appendChild(empty);
      // шаблоны сразу на странице: нажатие открывает «Новый проект» с этим шаблоном
      loadTemplates().then((tpls) => {
        if (!empty.isConnected || !tpls.length) return;
        const grid = el('div', { class: 'ed-tpl-grid' });
        tpls.forEach((t, i) => {
          // свой класс плитки: .ed-tpl остаётся только у выбора в окне «Новый проект»
          const b = el('button', { class: 'ed-start-tpl', type: 'button', title: t.description || t.name }, [
            el('span', { class: 'ed-tpl__thumb' }, [
              t.thumb ? el('img', { src: t.thumb, alt: '', loading: 'lazy' }) : el('span', { class: 'ed-tpl__empty', html: icon('file-text') }),
            ]),
            el('span', { class: 'ed-tpl__name' }, t.name),
            el('span', { class: 'ed-tpl__desc' }, t.description),
          ]);
          const img = b.querySelector('img');
          if (img) img.addEventListener('error', () => { img.replaceWith(el('span', { class: 'ed-tpl__empty', html: icon('file-text') })); });
          b.addEventListener('click', () => newProject(i));
          grid.appendChild(b);
        });
        empty.append(el('p', { class: 'ed-start__pick' }, 'Шаблоны'), grid);
      }).catch(() => {});
      return;
    }
    for (const r of rows) {
      const card = el('article', { class: 'ed-project', role: 'listitem' });
      const open = el('button', { class: 'ed-project__open', type: 'button', 'aria-label': 'Открыть проект ' + r.name }, [
        el('span', { class: 'ed-project__name' }, r.name),
        el('span', { class: 'ed-project__meta' }, `${dateFmt.format(new Date(r.updated))} · страниц: ${r.pages}`),
      ]);
      open.addEventListener('click', () => openById(r.id));
      const copy = el('button', { class: 'ed-btn ed-btn--small', type: 'button' }, 'Копия');
      copy.addEventListener('click', async () => {
        try {
          await db.copyProject(r.id, { genId });
          toast('Копия проекта создана');
          render();
        } catch (e) { toast('Не удалось сделать копию: ' + (e && e.message)); }
      });
      const remove = el('button', { class: 'ed-btn ed-btn--small ed-btn--danger', type: 'button' }, 'Удалить');
      remove.addEventListener('click', async () => {
        const ok = await confirmBox({ title: 'Удалить проект?', text: `«${r.name}» и все его страницы будут удалены из этого браузера. Вернуть их будет нельзя.`, ok: 'Удалить проект', danger: true });
        if (!ok) return;
        await db.deleteProject(r.id);
        if (r.id === openId()) {
          deletedOpen = true;
          closeBtn.hidden = true;
          await db.setSetting('lastProject', null).catch(() => {});
        }
        toast('Проект удалён');
        render();
      });
      card.append(open, el('div', { class: 'ed-project__actions' }, [copy, remove]));
      list.appendChild(card);
    }
  }

  function show() {
    root.hidden = false;
    root.classList.add('is-open');
    closeBtn.hidden = !openId() || deletedOpen;
    render();
    setTimeout(() => addBtn.focus(), 0);
  }

  function hide() {
    root.classList.remove('is-open');
    root.hidden = true;
  }

  async function openById(id) {
    try {
      const project = await db.loadProject(id);
      if (!project) { toast('Проект не найден'); return; }
      await db.setSetting('lastProject', id);
      deletedOpen = false;
      hide();
      onOpen(project);
    } catch (e) {
      toast('Не удалось открыть проект: ' + (e && e.message));
    }
  }

  // Новый проект: имя и шаблон. Шаблоны подгружаются только здесь.
  async function newProject(preselect = 0) {
    let templates = [];
    let picked = null;
    const modal = openModal({
      title: 'Новый проект',
      width: 880,
      build(body) {
        const name = el('input', { type: 'text', class: 'ed-input', value: 'Мой сайт', 'aria-label': 'Название проекта' });
        const grid = el('div', { class: 'ed-tpl-grid', role: 'radiogroup', 'aria-label': 'Шаблон' });
        const status = el('p', { class: 'ed-hint' }, 'Загружаем шаблоны');
        const ok = el('button', { class: 'ed-btn ed-btn--primary', type: 'button', disabled: true }, 'Создать');
        body.append(el('label', { class: 'ed-label' }, 'Название'), name, el('p', { class: 'ed-label' }, 'Шаблон'), status, grid, el('div', { class: 'ed-row ed-row--end' }, [ok]));
        loadTemplates().then((list) => {
          templates = list;
          status.textContent = '';
          status.hidden = true;
          list.forEach((t, i) => {
            const b = el('button', { class: 'ed-tpl', type: 'button', role: 'radio', 'aria-checked': String(i === 0), title: t.description || t.name }, [
              el('span', { class: 'ed-tpl__thumb' }, [
                t.thumb ? el('img', { src: t.thumb, alt: '', loading: 'lazy', onerror: null }) : el('span', { class: 'ed-tpl__empty', html: icon('file-text') }),
              ]),
              el('span', { class: 'ed-tpl__name' }, t.name),
              el('span', { class: 'ed-tpl__desc' }, t.description),
            ]);
            const img = b.querySelector('img');
            if (img) img.addEventListener('error', () => { img.replaceWith(el('span', { class: 'ed-tpl__empty', html: icon('file-text') })); });
            b.addEventListener('click', () => choose(i));
            grid.appendChild(b);
          });
          choose(Number.isInteger(preselect) && preselect >= 0 && preselect < list.length ? preselect : 0);
        }).catch((e) => { status.textContent = 'Не удалось загрузить шаблоны: ' + (e && e.message); });
        const choose = (i) => {
          picked = i;
          grid.querySelectorAll('.ed-tpl').forEach((b, k) => {
            b.setAttribute('aria-checked', String(k === i));
            b.classList.toggle('is-on', k === i);
          });
          ok.disabled = false;
        };
        ok.addEventListener('click', async () => {
          const tpl = templates[picked];
          if (!tpl) return;
          const title = name.value.trim() || 'Мой сайт';
          try {
            const made = await tpl.create();
            const project = made && made.project ? made.project : made;
            project.id = genId('proj');
            project.name = title;
            project.site = { ...(project.site || {}), title };
            await db.saveProject(project);
            await db.setSetting('lastProject', project.id);
            deletedOpen = false;
            modal.close();
            hide();
            onOpen(project);
          } catch (e) {
            status.hidden = false;
            status.textContent = 'Не удалось создать сайт: ' + (e && e.message);
          }
        });
        name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ok.click(); } });
        setTimeout(() => name.select(), 0);
      },
    });
    return modal;
  }

  return { show, hide, newProject, openById, get shown() { return root.classList.contains('is-open'); } };
}
