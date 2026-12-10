// Библиотека блоков: окно с разделами слева, поиском и сеткой миниатюр. Миниатюра — живой уменьшенный рендер
// блока с его значениями по умолчанию (или сохранённого блока). Миниатюры рисуются лениво, когда попадают в поле зрения.
// Вкладка «Мои блоки»: вставить, переименовать, удалить.

import { el, openModal, askText, confirmBox, toast } from './dialogs.js';
import { icon } from './icons.js';
import { sections, searchBlocks, allBlocks } from '../engine/registry.js';
import { newBlock, genId, cloneBlock } from '../engine/model.js';
import { renderPage } from '../engine/render.js';
import { mediaUrl } from './media.js';
import * as st from './state.js';
import * as ops from './ops.js';

const THUMB_W = 228;
const SRC_W = 1200;

// Миниатюра: изолированный iframe с одним блоком, масштабированный под THUMB_W. Рисуется, когда виден.
export function makeThumb(block, project) {
  let scale = THUMB_W / SRC_W;
  const wrap = el('div', { class: 'ed-thumb' });
  const inner = el('div', { class: 'ed-thumb__box' });
  const frame = el('iframe', { class: 'ed-thumb__frame', tabindex: '-1', 'aria-hidden': 'true', scrolling: 'no', sandbox: 'allow-same-origin' });
  frame.style.width = SRC_W + 'px';
  frame.style.height = '900px';
  frame.style.transformOrigin = '0 0';
  inner.appendChild(frame);
  wrap.appendChild(inner);
  let drawn = false;
  const draw = () => {
    if (drawn) return;
    drawn = true;
    const mini = {
      ...project,
      site: { ...(project.site || {}), headHtml: '' },
      pages: [{ id: 'thumb', title: 'Миниатюра', slug: '', seo: { title: '', description: '' }, blocks: [cloneBlock(block)] }],
      myBlocks: [],
    };
    // миниатюра во всю ширину карточки, высота постоянная; короткий блок стоит по центру
    scale = (wrap.clientWidth || THUMB_W) / SRC_W;
    frame.style.transform = `scale(${scale})`;
    frame.onload = () => {
      try {
        const d = frame.contentDocument;
        const h = Math.min(900, Math.ceil(d.body.getBoundingClientRect().height));
        frame.style.height = Math.max(h, 1) + 'px';
        frame.style.top = Math.max(0, (wrap.clientHeight - h * scale) / 2) + 'px';
        inner.style.background = getComputedStyle(d.body).backgroundColor;
      } catch (e) { /* без измерения миниатюра остаётся по умолчанию */ }
    };
    // миниатюра статична: скрипты страницы не нужны. Режим холста: пустые поля показаны заготовками
    // («Картинка не выбрана», «Вставьте ссылку»), липкие и всплывающие блоки стоят на месте, а не пропадают
    frame.srcdoc = renderPage(mini, 'thumb', { mode: 'edit', media: mediaUrl, noScript: true });
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); draw(); }
    }, { rootMargin: '200px 0px' });
    // ждём, пока карточка появится в документе
    queueMicrotask(() => io.observe(wrap));
  } else draw();
  return wrap;
}

// Окно библиотеки. opts: { index, project }. Вставка идёт через ops.insertBlock.
export function openLibrary({ index = null, onInserted = null } = {}) {
  const project = st.getProject();
  if (!project) return;
  const page = st.currentPage();
  let tab = 'library';      // library | mine
  let section = 'all';
  let query = '';

  const modal = openModal({
    title: 'Библиотека блоков',
    width: 980,
    className: 'ed-library',
    build(body) {
      const side = el('nav', { class: 'ed-lib__side', 'aria-label': 'Разделы библиотеки' });
      const main = el('div', { class: 'ed-lib__main' });
      const searchInput = el('input', { type: 'search', class: 'ed-input ed-lib__search', placeholder: 'Поиск блоков', 'aria-label': 'Поиск блоков' });
      const grid = el('div', { class: 'ed-lib__grid', role: 'list' });
      const head = el('div', { class: 'ed-lib__top' }, [searchInput]);
      main.append(head, grid);
      body.append(el('div', { class: 'ed-lib' }, [side, main]));

      const drawSide = () => {
        side.innerHTML = '';
        const mk = (id, title, count) => {
          const b = el('button', { class: 'ed-lib__sec' + (tab === 'mine' ? (id === 'mine' ? ' is-on' : '') : (section === id ? ' is-on' : '')), type: 'button', 'data-sec': id, 'aria-current': String((tab === 'mine' && id === 'mine') || (tab === 'library' && section === id)) }, [
            el('span', {}, title),
            el('span', { class: 'ed-lib__count' }, count == null ? '' : String(count)),
          ]);
          b.addEventListener('click', () => {
            if (id === 'mine') { tab = 'mine'; } else { tab = 'library'; section = id; }
            drawSide();
            draw();
          });
          side.appendChild(b);
        };
        mk('all', 'Все блоки', allBlocks().length);
        for (const s of sections()) mk(s.id, s.title, s.items.length);
        side.appendChild(el('div', { class: 'ed-lib__sep' }));
        mk('mine', 'Мои блоки', (st.getProject() || project).myBlocks.length);
      };

      const draw = () => {
        grid.innerHTML = '';
        searchInput.disabled = tab === 'mine';
        searchInput.placeholder = tab === 'mine' ? 'Поиск в «Моих блоках» не нужен: их мало' : 'Поиск блоков';
        if (tab === 'mine') return drawMine(grid);
        let items = query ? searchBlocks(query) : allBlocks();
        if (section !== 'all') items = items.filter((d) => (d.category || 'misc') === section);
        if (!items.length) {
          grid.appendChild(el('p', { class: 'ed-hint ed-lib__empty' }, query ? 'Ничего не нашлось. Попробуйте другое слово' : 'В этом разделе пока нет блоков'));
          return;
        }
        for (const def of items) {
          const card = el('div', { class: 'ed-card', role: 'listitem' });
          const thumb = makeThumb(newBlock(def.type), project);
          const pick = el('button', { class: 'ed-card__pick', type: 'button', 'aria-label': 'Добавить блок: ' + def.name }, [
            thumb,
            el('span', { class: 'ed-card__name' }, def.name),
          ]);
          pick.addEventListener('click', () => insertAndClose(() => ops.insertBlock({ type: def.type, index, pageId: page && page.id, desc: 'Добавить блок' })));
          card.appendChild(pick);
          grid.appendChild(card);
        }
      };

      const drawMine = (host) => {
        // после переименования и удаления проект уже другой объект: берём текущий
        const mineList = (st.getProject() || project).myBlocks || [];
        if (!mineList.length) {
          host.appendChild(el('p', { class: 'ed-hint ed-lib__empty' }, 'Здесь будут блоки, которые вы сохранили кнопкой «В мои блоки» на холсте.'));
          return;
        }
        for (const mb of mineList) {
          const card = el('div', { class: 'ed-card ed-card--mine', role: 'listitem' });
          const pick = el('button', { class: 'ed-card__pick', type: 'button', 'aria-label': 'Вставить блок: ' + mb.name }, [
            makeThumb(mb.block, project),
            el('span', { class: 'ed-card__name' }, mb.name),
          ]);
          pick.addEventListener('click', () => insertAndClose(() => ops.insertBlock({ block: mb.block, index, pageId: page && page.id, desc: 'Вставить из «Моих блоков»' })));
          const rename = el('button', { class: 'ed-btn ed-btn--small', type: 'button' }, 'Переименовать');
          const remove = el('button', { class: 'ed-btn ed-btn--small ed-btn--danger', type: 'button' }, 'Удалить');
          rename.addEventListener('click', async () => {
            const name = await askText({ title: 'Переименовать блок', label: 'Название', value: mb.name });
            if (!name) return;
            renameMine(mb.id, name);
            drawSide();
            draw();
          });
          remove.addEventListener('click', async () => {
            const ok = await confirmBox({ title: 'Удалить блок из «Моих блоков»?', text: `«${mb.name}» исчезнет из библиотеки. Страницы, где он уже стоит, не меняются.`, ok: 'Удалить', danger: true });
            if (!ok) return;
            removeMine(mb.id);
            drawSide();
            draw();
          });
          card.append(pick, el('div', { class: 'ed-card__actions' }, [rename, remove]));
          host.appendChild(card);
        }
      };

      searchInput.addEventListener('input', () => { query = searchInput.value.trim(); if (tab === 'library') draw(); });
      drawSide();
      draw();
    },
  });

  function insertAndClose(fn) {
    const id = fn();
    modal.close();
    if (id && onInserted) onInserted(id);
  }

  return modal;
}

// Сохранить блок в «Мои блоки».
export function saveToMine(block, name) {
  const project = st.getProject();
  if (!project) return;
  const mine = { id: genId('mb'), name: name || 'Блок', block: cloneBlock(block) };
  st.commit('В мои блоки', (d) => {
    d.myBlocks = [...(d.myBlocks || []), mine];
  });
  toast('Блок сохранён в «Моих блоках»');
}

function renameMine(id, name) {
  st.commit('Переименовать блок', (d) => {
    const m = d.myBlocks.find((x) => x.id === id);
    if (m) m.name = name;
  });
}

function removeMine(id) {
  st.commit('Удалить из «Моих блоков»', (d) => {
    d.myBlocks = d.myBlocks.filter((x) => x.id !== id);
  });
}
