// Холст: страница в iframe (renderPage, режим edit). Наведение и рамка, панель кнопок блока, «+» между блоками,
// правка текста прямо на холсте, перетаскивание блоков за ручку. Перерисовывается только изменённый блок;
// блоки с признаком reload перезагружают холст целиком с сохранением прокрутки.

import { renderPage, renderBlock, buildCtx, collectCss, sanitizeHtml } from '../engine/render.js';
import { themeCss } from '../engine/theme.js';
import { findBlock } from '../engine/registry.js';
import { getPage, cloneBlock } from '../engine/model.js';
import * as st from './state.js';
import { mediaUrl } from './media.js';
import { icon } from './icons.js';
import { el, askText, toast } from './dialogs.js';
import * as ops from './ops.js';

// Только для холста: скрытый на текущей ширине блок не пропадает, а показан приглушённым с пунктирной рамкой,
// иначе его не выбрать и не вернуть. В предпросмотре и выгрузке скрытие работает как обычно.
const EDIT_CSS = [
  '@media (min-width: 1200px) { body.is-edit > section.hide-desktop { display: block !important; } }',
  '@media (min-width: 768px) and (max-width: 1199px) { body.is-edit > section.hide-tablet { display: block !important; } }',
  '@media (max-width: 767px) { body.is-edit > section.hide-mobile { display: block !important; } }',
  '@media (min-width: 1200px) { body.is-edit > section.hide-desktop { opacity: 0.4 !important; outline: 2px dashed #5B3DF5; outline-offset: -4px; } }',
  '@media (min-width: 768px) and (max-width: 1199px) { body.is-edit > section.hide-tablet { opacity: 0.4 !important; outline: 2px dashed #5B3DF5; outline-offset: -4px; } }',
  '@media (max-width: 767px) { body.is-edit > section.hide-mobile { opacity: 0.4 !important; outline: 2px dashed #5B3DF5; outline-offset: -4px; } }',
].join('\n');

const EMPTY_DOC = '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><style>body{margin:0;background:#fff;font-family:"Golos Text",system-ui,sans-serif;color:#8A8A84;display:grid;place-items:center;height:100vh;font-size:14px}</style></head><body>Выберите страницу</body></html>';

// options: { host, onOpenLibrary(index), onOpenPanel(tab, blockId), onShortcut(e), onSaveMyBlock(block) }
export function createCanvas(options) {
  const host = options.host;
  const stage = el('div', { class: 'ed-stage' });
  const frame = el('iframe', { class: 'ed-iframe', title: 'Холст сайта', 'aria-label': 'Холст сайта' });
  stage.appendChild(frame);
  host.appendChild(stage);

  // оверлей в координатах окна (position: fixed), сам по себе не перехватывает мышь
  const overlay = el('div', { class: 'ed-overlay' });
  document.body.appendChild(overlay);
  const hoverFrame = el('div', { class: 'ed-frame ed-frame--hover' });
  const selFrame = el('div', { class: 'ed-frame ed-frame--sel' });
  const toolbar = el('div', { class: 'ed-blocktools', role: 'toolbar', 'aria-label': 'Действия с блоком' });
  const dropLine = el('div', { class: 'ed-dropline' });
  const plus = el('button', { class: 'ed-plus', type: 'button', 'aria-label': 'Добавить блок сюда', html: icon('plus') });
  const emptyAdd = el('button', { class: 'ed-empty-add', type: 'button' }, [
    el('span', { class: 'ed-empty-add__icon', html: icon('plus') }),
    el('span', {}, 'Добавить первый блок'),
  ]);
  const richBar = el('div', { class: 'ed-richbar', role: 'toolbar', 'aria-label': 'Оформление текста' });
  const richBtns = [
    ['bold', 'Жирный', 'bold'],
    ['italic', 'Курсив', 'italic'],
    ['link', 'Ссылка', 'link'],
  ];
  for (const [key, label, ic] of richBtns) {
    const b = el('button', { class: 'ed-icon-btn', type: 'button', 'aria-label': label, 'data-rich': key, html: icon(ic) });
    richBar.appendChild(b);
  }
  overlay.append(selFrame, hoverFrame, dropLine, toolbar, plus, emptyAdd, richBar);

  let doc = null;
  let win = null;
  let ready = false;
  let pageKey = null;
  let themeSig = '';
  let sigs = new Map();
  let hoverId = null;
  let plusIndex = null;
  let loadingScroll = 0;
  let drag = null;
  let richRange = null;
  let richField = false;
  let scrollTimer = null;
  let plusHover = false;
  let lastPointer = null;      // последняя позиция курсора над холстом (координаты окна холста)
  // холст рисуется в настоящей ширине (1440 / 768 / 390) и уменьшается, если не помещается
  let widthPx = 1440;
  let scale = 1;

  const TOOLS = [
    ['grip', 'Перетащить блок', 'grip-vertical'],
    ['content', 'Контент', 'type'],
    ['settings', 'Настройки', 'sliders-horizontal'],
    ['up', 'Выше', 'arrow-up'],
    ['down', 'Ниже', 'arrow-down'],
    ['copy', 'Копия', 'copy'],
    ['hide', 'Скрыть на этом размере', 'eye-off'],
    ['save', 'В мои блоки', 'bookmark-plus'],
    ['delete', 'Удалить', 'trash-2'],
  ];
  for (const [key, label, ic] of TOOLS) {
    const b = el('button', { class: 'ed-tool' + (key === 'delete' ? ' ed-tool--danger' : ''), type: 'button', 'data-tool': key, 'aria-label': label, title: label, html: icon(ic) });
    toolbar.appendChild(b);
  }

  // ---- загрузка страницы ----

  function deviceFlag() {
    const w = widthPx;
    if (w >= 1200) return 'desktop';
    if (w >= 768) return 'tablet';
    return 'mobile';
  }

  function sigOf(block) { return JSON.stringify(block); }
  function themeSigOf(project) { return JSON.stringify({ t: project.theme, s: project.site }); }

  function pageHtml(project, page) {
    return renderPage(project, page.id, { mode: 'edit', media: mediaUrl });
  }

  // Полная перезагрузка холста (тема, смена страницы, блок с кодом, появление новых скриптов).
  function fullLoad(keepScroll = true) {
    const project = st.getProject();
    const page = st.currentPage();
    if (!project || !page) {
      ready = false;
      frame.onload = null;
      frame.srcdoc = EMPTY_DOC;
      pageKey = null;
      positionOverlay();
      return;
    }
    loadingScroll = keepScroll && pageKey === page.id && win ? win.scrollY || 0 : 0;
    ready = false;
    pageKey = page.id;
    frame.onload = onFrameLoad;
    frame.srcdoc = pageHtml(project, page);
  }

  function onFrameLoad() {
    doc = frame.contentDocument;
    win = frame.contentWindow;
    lastPointer = null;
    if (!doc || !doc.body) return;
    const project = st.getProject();
    const page = st.currentPage();
    if (!project || !page) return;
    attach();
    // CSS блоков страницы: помечаем, чтобы обновлять без перезагрузки
    const css = collectCss(page.blocks || []);
    const styles = [...doc.querySelectorAll('style')];
    let mine = styles.find((s) => s.textContent === css && css !== '');
    if (!mine) {
      mine = doc.createElement('style');
      mine.textContent = css;
      doc.head.appendChild(mine);
    }
    mine.id = 'ed-blocks-css';
    // стили темы и свой CSS сайта: помечаем, чтобы при наборе в настройках сайта менять их сразу, без перезагрузки
    const themeStyle = styles.find((s) => s.textContent.includes('--c-bg:'));
    if (themeStyle) themeStyle.id = 'ed-theme-css';
    const skin = String((project.theme || {}).skinCss || '');
    const skinStyle = skin ? styles.find((s) => s !== mine && s.textContent === skin.replace(/<\/(style)/gi, '<\\/$1')) : null;
    if (skinStyle) skinStyle.id = 'ed-skin-css';
    const edStyle = doc.createElement('style');
    edStyle.id = 'ed-edit-css';
    edStyle.textContent = EDIT_CSS;
    doc.head.appendChild(edStyle);
    sigs = new Map((page.blocks || []).map((b) => [b.id, sigOf(b)]));
    themeSig = themeSigOf(project);
    markEditable(doc.body);
    win.scrollTo(0, loadingScroll);
    ready = true;
    positionOverlay();
  }

  // ---- частичное обновление ----

  // Отложенная полная перезагрузка: пока печатают в поле (код сцены, свой CSS, текст блока со скриптом),
  // холст не перезапускается на каждом промежуточном состоянии, а ждёт паузы в наборе или ухода из поля.
  const DEFER_MS = 800;
  let deferTimer = null;
  function deferFullLoad() {
    clearTimeout(deferTimer);
    deferTimer = setTimeout(() => { deferTimer = null; fullLoad(); }, DEFER_MS);
  }
  function fullLoadNow(keepScroll = true) {
    if (deferTimer) { clearTimeout(deferTimer); deferTimer = null; }
    fullLoad(keepScroll);
  }
  // Уход из поля ввода в окне редактора: отложенная перезагрузка выполняется сразу.
  function flushDeferred() {
    if (!deferTimer) return;
    clearTimeout(deferTimer);
    deferTimer = null;
    fullLoad();
  }
  document.addEventListener('focusout', (e) => {
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) flushDeferred();
  });

  // Вызывается при каждом изменении проекта. hint.textOnly — текст уже виден на холсте.
  // hint.defer — правка идёт набором в поле: полную перезагрузку холста можно отложить.
  function sync(hint) {
    const project = st.getProject();
    const page = st.currentPage();
    const defer = !!(hint && hint.defer);
    if (!ready || !doc || !project || !page) return fullLoadNow();
    if (page.id !== pageKey) return fullLoadNow(false);
    if (themeSigOf(project) !== themeSig) {
      if (!defer) return fullLoadNow();
      previewTheme(project, page);
      return deferFullLoad();
    }

    const blocks = page.blocks || [];
    if (hint && hint.textOnly) {
      const b = blocks.find((x) => x.id === hint.textOnly);
      if (b) sigs.set(b.id, sigOf(b));
      positionOverlay();
      return;
    }

    const ids = new Set(blocks.map((b) => b.id));
    const domNodes = [...doc.body.querySelectorAll(':scope > section[data-block]')];
    const domIds = domNodes.map((n) => n.getAttribute('data-block'));

    // какие блоки изменились, удалены, добавлены
    const changed = [];
    for (const b of blocks) {
      if (!sigs.has(b.id) || sigs.get(b.id) !== sigOf(b) || !domIds.includes(b.id)) changed.push(b);
    }
    const removed = domIds.filter((id) => !ids.has(id));
    const survivingDomOrder = domIds.filter((id) => ids.has(id));
    const newOrder = blocks.map((b) => b.id).filter((id) => survivingDomOrder.includes(id));
    const moved = survivingDomOrder.join('|') !== newOrder.join('|');

    const hasReloadBlock = blocks.some((b) => (findBlock(b.type) || {}).reload);
    const touchedReload = changed.some((b) => (findBlock(b.type) || {}).reload)
      || removed.some((id) => {
        const old = domNodes.find((n) => n.getAttribute('data-block') === id);
        return old && (findBlock(old.getAttribute('data-type')) || {}).reload;
      });
    if (touchedReload || (moved && hasReloadBlock)) return defer ? deferFullLoad() : fullLoadNow();

    const ctx = buildCtx(project, page, { mode: 'edit', media: mediaUrl });
    for (const b of changed) {
      const html = renderBlock(b, ctx);
      if (/data-rt=|<script/i.test(html)) return defer ? deferFullLoad() : fullLoadNow();
    }
    // правка не требует перезагрузки, но ждущая перезагрузка (от прежнего набора) остаётся в силе

    for (const n of domNodes) {
      if (removed.includes(n.getAttribute('data-block'))) n.remove();
    }
    for (const b of changed) {
      const html = renderBlock(b, ctx);
      const tpl = doc.createElement('template');
      tpl.innerHTML = html.trim();
      const node = tpl.content.firstElementChild;
      const old = doc.body.querySelector(':scope > section[data-block="' + cssEsc(b.id) + '"]');
      if (old) old.replaceWith(node);
      else doc.body.appendChild(node);
      markEditable(node);
    }
    // порядок: как в проекте
    for (const b of blocks) {
      const n = doc.body.querySelector(':scope > section[data-block="' + cssEsc(b.id) + '"]');
      if (n) doc.body.appendChild(n);
    }
    const style = doc.getElementById('ed-blocks-css');
    const css = collectCss(blocks);
    if (style) style.textContent = css;
    else {
      const s = doc.createElement('style');
      s.id = 'ed-blocks-css';
      s.textContent = css;
      doc.head.appendChild(s);
    }
    sigs = new Map(blocks.map((b) => [b.id, sigOf(b)]));
    positionOverlay();
  }

  // Быстрый показ правки темы (цвет, свой CSS) до отложенной перезагрузки: переменные темы и свой CSS сайта
  // меняются на месте. Полная перезагрузка после паузы всё равно приводит холст к точному виду.
  function previewTheme(project, page) {
    if (!doc) return;
    try {
      const ctx = buildCtx(project, page, { mode: 'edit', media: mediaUrl });
      const theme = project.theme || {};
      const t = doc.getElementById('ed-theme-css');
      if (t) t.textContent = themeCss(theme, (f) => ctx.url('../shared/fonts/' + f));
      let skin = doc.getElementById('ed-skin-css');
      if (!skin && theme.skinCss) {
        skin = doc.createElement('style');
        skin.id = 'ed-skin-css';
        doc.head.appendChild(skin);
      }
      if (skin) skin.textContent = String(theme.skinCss || '');
      positionOverlay();
    } catch (e) { /* показ до перезагрузки необязателен */ }
  }

  function cssEsc(s) { return String(s).replace(/["\\]/g, '\\$&'); }

  // Правка на холсте: редактируемые поля и показ появляющихся блоков (в режиме edit всё видно сразу).
  function markEditable(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.matches && root.matches('[data-anim]')) root.classList.add('is-in');
    root.querySelectorAll('[data-anim]').forEach((n) => n.classList.add('is-in'));
    root.querySelectorAll('[data-edit]').forEach((n) => {
      n.setAttribute('contenteditable', 'true');
      n.setAttribute('spellcheck', 'false');
      // поле «многострочный текст»: переносы видны на холсте так же, как введены
      const field = fieldOfNode(n);
      if (field && field.type === 'textarea') n.style.whiteSpace = 'pre-line';
    });
  }

  // Описание поля, которое правится в узле [data-edit] (или null).
  function fieldOfNode(node) {
    const sec = node.closest ? node.closest('section[data-block]') : null;
    const loc = sec ? st.findBlockLocation(sec.getAttribute('data-block')) : null;
    if (!loc) return null;
    return ops.fieldAt(findBlock(loc.block.type), node.getAttribute('data-edit'));
  }

  // Текст из contenteditable с переносами: <br> и блоки (div, p) дают перевод строки.
  // textContent теряет переносы, поэтому обходим узлы сами.
  function plainTextOf(node) {
    let out = '';
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { out += n.nodeValue; return; }
      if (n.nodeType !== 1) return;
      if (n.nodeName === 'BR') { out += '\n'; return; }
      const block = /^(DIV|P|LI|H[1-6])$/.test(n.nodeName);
      if (block && out && !out.endsWith('\n')) out += '\n';
      out += plainTextOf(n);
    });
    return out;
  }

  // ---- события внутри холста ----

  function attach() {
    doc.addEventListener('click', onClick, true);
    // с клавиатуры: фокус вошёл в блок (Tab по ссылкам и тексту холста) — блок выбирается, появляются его кнопки
    doc.addEventListener('focusin', (e) => {
      const id = blockIdOf(e.target);
      if (id && id !== st.getBlockId()) {
        const page = st.currentPage();
        st.select({ page: page && page.id, block: id });
      }
    });
    doc.addEventListener('mousemove', onMove);
    // уход курсора из холста: «+» держим, пока курсор не на нём (кнопка за пределами холста)
    doc.documentElement.addEventListener('mouseleave', () => {
      lastPointer = null;
      setTimeout(() => { if (!plusHover) { plusIndex = null; positionOverlay(); } }, 250);
    });
    doc.addEventListener('input', onInput);
    doc.addEventListener('paste', onPaste);
    doc.addEventListener('keydown', onKeydown);
    doc.addEventListener('selectionchange', onSelectionChange);
    doc.addEventListener('scroll', onFrameScroll, true);
    win.addEventListener('scroll', onFrameScroll);
    win.addEventListener('resize', positionOverlay);
  }

  function blockIdOf(node) {
    const sec = node && node.closest ? node.closest('section[data-block]') : null;
    return sec ? sec.getAttribute('data-block') : null;
  }

  function onClick(e) {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a) e.preventDefault();
    const id = blockIdOf(e.target);
    const page = st.currentPage();
    if (id) st.select({ page: page && page.id, block: id });
    else st.select({ block: null });
  }

  // Прокрутка без движения мыши: блок под курсором определяем заново, иначе панель остаётся
  // у липкой шапки, хотя курсор уже над блоком ниже.
  function onFrameScroll() {
    if (lastPointer && doc) {
      const under = doc.elementFromPoint(lastPointer.x, lastPointer.y);
      const id = blockIdOf(under);
      if (id !== hoverId) hoverId = id;
    }
    positionOverlay();
  }

  function onMove(e) {
    lastPointer = { x: e.clientX, y: e.clientY };
    const id = blockIdOf(e.target);
    if (id !== hoverId) {
      hoverId = id;
      positionOverlay();
    }
    // «+» у границы между блоками
    const page = st.currentPage();
    let next = null;
    if (page && !drag) {
      const secs = [...doc.body.querySelectorAll(':scope > section[data-block]')];
      const y = e.clientY;
      for (let i = 0; i < secs.length; i++) {
        const r = secs[i].getBoundingClientRect();
        if (Math.abs(y - r.top) < 14) { next = i; break; }
        if (i === secs.length - 1 && Math.abs(y - r.bottom) < 14) { next = secs.length; break; }
      }
    }
    if (next !== plusIndex) {
      plusIndex = next;
      positionOverlay();
    }
  }

  function onInput(e) {
    const target = e.target.closest ? e.target.closest('[data-edit]') : null;
    if (!target) return;
    const id = blockIdOf(target);
    const loc = st.findBlockLocation(id);
    if (!loc) return;
    const path = target.getAttribute('data-edit');
    const def = findBlock(loc.block.type);
    const field = ops.fieldAt(def, path);
    const rich = !!(field && field.type === 'rich');
    let value;
    if (rich) value = sanitizeHtml(target.innerHTML);
    else if (field && field.type === 'textarea') value = plainTextOf(target);
    else value = plainTextOf(target).replace(/\n+/g, ' ');   // однострочное поле: перенос не нужен
    ops.setBlockPath(id, path, value, { desc: 'Текст', coalesce: 'text:' + id + ':' + path, hint: { textOnly: id } });
  }

  function onPaste(e) {
    const target = e.target.closest ? e.target.closest('[data-edit]') : null;
    if (!target) return;
    e.preventDefault();
    const text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
    doc.execCommand('insertText', false, text);
  }

  function onKeydown(e) {
    const target = e.target;
    const edit = target && target.closest && target.closest('[data-edit]');
    if (edit && e.key === 'Enter') {
      const field = fieldOfNode(edit);
      // в многострочном поле Enter даёт перенос строки, в однострочном — завершает правку
      if (!field || field.type !== 'textarea') {
        e.preventDefault();
        if (!field || field.type === 'text') edit.blur();
      }
    }
    if (options.onShortcut) options.onShortcut(e, { fromCanvas: true });
  }

  // ---- панель форматирования (жирный, курсив, ссылка) ----

  function onSelectionChange() {
    if (!doc) return;
    const sel = doc.getSelection();
    richRange = null;
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) { hideRich(); return; }
    const node = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    const edit = node && node.closest ? node.closest('[data-edit]') : null;
    if (!edit) { hideRich(); return; }
    const id = blockIdOf(edit);
    const loc = st.findBlockLocation(id);
    const field = loc ? ops.fieldAt(findBlock(loc.block.type), edit.getAttribute('data-edit')) : null;
    if (!field || field.type !== 'rich') { hideRich(); return; }
    richRange = sel.getRangeAt(0).cloneRange();
    richField = true;
    positionRich();
  }

  function hideRich() {
    richField = false;
    richBar.classList.remove('is-on');
  }

  function positionRich() {
    if (!richField || !richRange) return;
    const r = richRange.getBoundingClientRect();
    const fr = frame.getBoundingClientRect();
    if (!r.width && !r.height) { hideRich(); return; }
    richBar.classList.add('is-on');
    richBar.style.left = (fr.left + (r.left + r.width / 2) * scale) + 'px';
    richBar.style.top = (fr.top + r.top * scale - 44) + 'px';
  }

  richBar.addEventListener('mousedown', (e) => e.preventDefault());
  richBar.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-rich]');
    if (!btn || !doc) return;
    const key = btn.getAttribute('data-rich');
    if (key === 'bold') doc.execCommand('bold');
    if (key === 'italic') doc.execCommand('italic');
    if (key === 'link') {
      const range = richRange ? richRange.cloneRange() : null;
      const url = await askText({ title: 'Ссылка', label: 'Адрес ссылки', value: 'https://', ok: 'Сделать ссылкой' });
      if (!url || !range) return;
      const sel = doc.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      doc.execCommand('createLink', false, url);
    }
    const sel = doc.getSelection();
    if (sel && sel.rangeCount) {
      const node = sel.anchorNode && sel.anchorNode.parentElement;
      const edit = node && node.closest ? node.closest('[data-edit]') : null;
      if (edit) {
        const id = blockIdOf(edit);
        const path = edit.getAttribute('data-edit');
        ops.setBlockPath(id, path, sanitizeHtml(edit.innerHTML), { desc: 'Текст', coalesce: 'text:' + id + ':' + path, hint: { textOnly: id } });
      }
    }
  });

  // ---- панель кнопок блока ----

  toolbar.addEventListener('mousedown', (e) => {
    if (e.target.closest('[data-tool]') && e.target.closest('[data-tool]').getAttribute('data-tool') !== 'grip') e.preventDefault();
  });

  toolbar.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-tool]');
    if (!btn) return;
    const id = currentToolId();
    if (!id) return;
    const tool = btn.getAttribute('data-tool');
    const loc = st.findBlockLocation(id);
    if (!loc) return;
    st.select({ page: loc.page.id, block: id });
    if (tool === 'content') options.onOpenPanel('content', id);
    if (tool === 'settings') options.onOpenPanel('settings', id);
    if (tool === 'up') ops.moveBlockBy(id, -1);
    if (tool === 'down') ops.moveBlockBy(id, 1);
    if (tool === 'copy') ops.duplicateBlock(id);
    if (tool === 'hide') {
      const flag = deviceFlag();
      const cur = loc.block.box && loc.block.box.hide ? !!loc.block.box.hide[flag] : false;
      ops.setBlockBox(id, 'hide.' + flag, !cur, { desc: cur ? 'Показать блок' : 'Скрыть блок' });
      toast(cur ? 'Блок показан на этом размере' : 'Блок скрыт на этом размере');
    }
    if (tool === 'save') {
      const name = await askText({ title: 'В мои блоки', label: 'Название блока', value: findBlockTitle(loc.block), ok: 'Сохранить блок' });
      if (name && options.onSaveMyBlock) options.onSaveMyBlock(loc.block, name);
    }
    if (tool === 'delete') ops.deleteBlock(id);
  });

  function findBlockTitle(block) {
    const def = findBlock(block.type);
    return def ? def.name : 'Блок';
  }

  function currentToolId() {
    return hoverId || st.getBlockId();
  }

  // ---- перетаскивание ----

  toolbar.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('[data-tool="grip"]');
    if (!grip) return;
    e.preventDefault();
    const id = currentToolId();
    if (!id) return;
    startDrag(id, e);
  });

  function startDrag(id, e) {
    const page = st.currentPage();
    const from = page ? page.blocks.findIndex((b) => b.id === id) : -1;
    if (from < 0) return;
    drag = { id, from, to: from, scrollTimer: null };
    selFrame.classList.add('is-dragging');
    // пока тянут блок, холст не забирает мышь: иначе движения над iframe не доходят до окна редактора
    frame.style.pointerEvents = 'none';
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd);
    window.addEventListener('pointercancel', onDragEnd);
    drag.scrollTimer = setInterval(autoScroll, 16);
    onDragMove(e);
  }

  let lastPointerY = 0;
  function onDragMove(e) {
    if (!drag || !win) return;
    lastPointerY = e.clientY;
    const fr = frame.getBoundingClientRect();
    const y = (e.clientY - fr.top) / scale;
    const secs = [...doc.body.querySelectorAll(':scope > section[data-block]')].filter((n) => n.getAttribute('data-block') !== drag.id);
    let idx = 0;
    for (const n of secs) {
      const r = n.getBoundingClientRect();
      if (y > r.top + r.height / 2) idx++;
    }
    drag.to = idx;
    // линия вставки
    let lineY;
    if (!secs.length) lineY = 0;
    else if (idx === 0) lineY = secs[0].getBoundingClientRect().top;
    else lineY = secs[idx - 1].getBoundingClientRect().bottom;
    dropLine.style.display = 'block';
    dropLine.style.left = fr.left + 'px';
    dropLine.style.width = fr.width + 'px';
    dropLine.style.top = (fr.top + lineY * scale - 2) + 'px';
  }

  function autoScroll() {
    if (!drag || !win) return;
    const fr = frame.getBoundingClientRect();
    const y = lastPointerY - fr.top;
    const band = 60;
    if (y < band && y > -200) win.scrollBy(0, -12);
    else if (y > fr.height - band && y < fr.height + 200) win.scrollBy(0, 12);
    positionOverlay();
  }

  function onDragEnd() {
    if (!drag) return;
    const { id, from, to } = drag;
    clearInterval(drag.scrollTimer);
    drag = null;
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', onDragEnd);
    window.removeEventListener('pointercancel', onDragEnd);
    selFrame.classList.remove('is-dragging');
    frame.style.pointerEvents = '';
    dropLine.style.display = 'none';
    if (to !== from) ops.moveBlock(id, to);
    positionOverlay();
  }

  // ---- оверлей: рамки, кнопки, «+» ----

  function positionOverlay() {
    const hostR = host.getBoundingClientRect();
    const frameR = frame.getBoundingClientRect();
    const visibleTop = Math.max(hostR.top, frameR.top);
    const visibleBottom = Math.min(hostR.bottom, frameR.bottom);
    const visibleLeft = Math.max(hostR.left, frameR.left);
    const visibleRight = Math.min(hostR.right, frameR.right);
    const canShow = ready && doc && visibleBottom > visibleTop && visibleRight > visibleLeft;
    overlay.style.display = canShow ? 'block' : 'none';
    if (!canShow) { richBar.classList.remove('is-on'); return; }
    // r — прямоугольник внутри холста (координаты iframe); видимость считается в координатах окна редактора,
    // иначе при сдвинутом холсте (подсказка над рабочей областью) верхний блок считался невидимым
    const inView = (r) => {
      const top = frameR.top + r.top * scale, bottom = frameR.top + r.bottom * scale;
      const left = frameR.left + r.left * scale, right = frameR.left + r.right * scale;
      return bottom > visibleTop && top < visibleBottom && right > visibleLeft && left < visibleRight;
    };
    const boxOf = (node) => {
      const r = node.getBoundingClientRect();
      return { left: frameR.left + r.left * scale, top: frameR.top + r.top * scale, width: r.width * scale, height: r.height * scale };
    };
    const place = (elm, b) => {
      elm.style.left = b.left + 'px';
      elm.style.top = b.top + 'px';
      elm.style.width = b.width + 'px';
      elm.style.height = b.height + 'px';
    };

    const selId = st.getBlockId();
    const selNode = selId && node(selId);
    if (selNode && inView(selNode.getBoundingClientRect())) {
      selFrame.style.display = 'block';
      place(selFrame, boxOf(selNode));
    } else selFrame.style.display = 'none';

    const toolId = currentToolId();
    const toolNode = toolId && node(toolId);
    if (toolNode && inView(toolNode.getBoundingClientRect()) && !drag) {
      const b = boxOf(toolNode);
      hoverFrame.style.display = toolId === selId ? 'none' : 'block';
      place(hoverFrame, b);
      toolbar.style.display = 'flex';
      const tbH = 36;
      const above = b.top - tbH - 6 > visibleTop;
      toolbar.style.top = (above ? b.top - tbH - 6 : b.top + 6) + 'px';
      toolbar.style.left = Math.max(visibleLeft + 4, Math.min(b.left + b.width - toolbar.offsetWidth - 6, visibleRight - toolbar.offsetWidth - 4)) + 'px';
      const flag = deviceFlag();
      const loc = st.findBlockLocation(toolId);
      const hidden = !!(loc && loc.block.box && loc.block.box.hide && loc.block.box.hide[flag]);
      const hideBtn = toolbar.querySelector('[data-tool="hide"]');
      if (hideBtn) {
        hideBtn.classList.toggle('is-on', hidden);
        hideBtn.setAttribute('aria-pressed', String(hidden));
      }
      const delBtn = toolbar.querySelector('[data-tool="up"]');
      const idx = loc ? loc.index : 0;
      const total = loc ? loc.page.blocks.length : 0;
      if (delBtn) delBtn.disabled = idx <= 0;
      const downBtn = toolbar.querySelector('[data-tool="down"]');
      if (downBtn) downBtn.disabled = idx >= total - 1;
    } else {
      hoverFrame.style.display = 'none';
      toolbar.style.display = 'none';
    }

    // «+» и пустая страница
    const page = st.currentPage();
    const secs = doc ? [...doc.body.querySelectorAll(':scope > section[data-block]')] : [];
    if (page && page.blocks.length === 0) {
      emptyAdd.style.display = 'flex';
      const cx = (visibleLeft + visibleRight) / 2;
      const cy = (visibleTop + visibleBottom) / 2;
      emptyAdd.style.left = (cx - 90) + 'px';
      emptyAdd.style.top = (cy - 20) + 'px';
    } else {
      emptyAdd.style.display = 'none';
    }
    plus.style.display = 'none';
    if (page && plusIndex != null && !drag && secs.length) {
      let y;
      if (plusIndex >= secs.length) y = boxOf(secs[secs.length - 1]).top + boxOf(secs[secs.length - 1]).height;
      else y = boxOf(secs[plusIndex]).top;
      // у нижнего края холста кнопка прижимается внутрь видимой области
      if (plusIndex >= secs.length && y > visibleBottom - 18) y = visibleBottom - 18;
      if (y > visibleTop + 18 && y < visibleBottom) {
        plus.style.display = 'grid';
        plus.style.left = ((visibleLeft + visibleRight) / 2 - 16) + 'px';
        plus.style.top = (y - 16) + 'px';
        plus.dataset.index = String(plusIndex);
      }
    }
    dropLine.style.display = drag ? 'block' : 'none';
    positionRich();
  }

  function node(id) {
    if (!doc) return null;
    return doc.body.querySelector(':scope > section[data-block="' + cssEsc(id) + '"]');
  }

  plus.addEventListener('mouseenter', () => { plusHover = true; });
  plus.addEventListener('mouseleave', () => { plusHover = false; plusIndex = null; positionOverlay(); });
  plus.addEventListener('click', () => {
    const idx = Number(plus.dataset.index);
    options.onOpenLibrary(Number.isFinite(idx) ? idx : null);
  });
  emptyAdd.addEventListener('click', () => options.onOpenLibrary(null));

  // ---- выбор ширины и служебное ----

  function setWidth(px) {
    widthPx = Number(px) || 1440;
    fit();
  }

  // Масштаб холста: ширина страницы настоящая, при нехватке места холст уменьшается целиком.
  function fit() {
    const hw = host.clientWidth;
    const hh = host.clientHeight;
    if (!hw || !hh) return;
    const pad = widthPx < 1200 ? 24 : 0;
    scale = Math.min(1, (hw - pad * 2) / widthPx);
    stage.style.width = widthPx + 'px';
    stage.style.height = (hh - pad * 2) / scale + 'px';
    stage.style.transform = scale < 1 ? `scale(${scale})` : '';
    stage.style.left = Math.max(0, (hw - widthPx * scale) / 2) + 'px';
    stage.style.top = pad + 'px';
    positionOverlay();
  }

  function reload() { fullLoadNow(true); }

  host.addEventListener('scroll', positionOverlay);
  window.addEventListener('resize', fit);
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(host);

  // Ушедший из холста курсор: убрать рамку наведения.
  function clearHover() {
    hoverId = null;
    positionOverlay();
  }

  function setFocusOnCanvas() {
    if (win) win.focus();
  }

  // Прокрутка к блоку (например, после вставки).
  function scrollToBlock(id) {
    const n = node(id);
    if (n && win) {
      n.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setTimeout(positionOverlay, 350);
    }
  }

  function selectedBlockNode() {
    return node(st.getBlockId());
  }

  return {
    sync,
    reload,
    setWidth,
    clearHover,
    positionOverlay,
    scrollToBlock,
    focus: setFocusOnCanvas,
    selectedBlockNode,
    get loaded() { return ready; },
    get doc() { return doc; },
    get frame() { return frame; },
    copyFor(block) { return cloneBlock(block); },
  };
}

export { getPage };
