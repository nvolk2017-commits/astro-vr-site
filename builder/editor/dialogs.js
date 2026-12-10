// Окна и уведомления редактора: модальное окно, подтверждение, ввод строки, всплывающее сообщение.
// Построено на обычном DOM, без библиотек.

import { icon } from './icons.js';

// Создание элемента. attrs: атрибуты; class → className; html → innerHTML; дети — строка, узел или массив.
export function el(tag, attrs = {}, children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'value') node.value = v;
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  if (children != null) {
    const list = Array.isArray(children) ? children : [children];
    for (const c of list) {
      if (c == null || c === false) continue;
      node.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    }
  }
  return node;
}

const stack = [];

// Модальное окно. build(body, api) заполняет тело. Возвращает { close, body }.
export function openModal({ title = '', width = 640, className = '', onClose, build } = {}) {
  const previous = document.activeElement;
  const body = el('div', { class: 'ed-modal__body' });
  const head = el('header', { class: 'ed-modal__head' }, [
    el('h2', { class: 'ed-modal__title' }, title),
    el('button', { class: 'ed-icon-btn', type: 'button', 'aria-label': 'Закрыть окно', html: icon('x') }),
  ]);
  const box = el('div', { class: 'ed-modal ' + className, role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: `width:min(${width}px, calc(100vw - 48px))` }, [head, body]);
  const backdrop = el('div', { class: 'ed-backdrop' }, [box]);
  let closed = false;
  // Escape закрывает верхнее окно, даже если фокус потерялся при перерисовке содержимого
  const onKey = (e) => {
    if (e.key === 'Escape' && stack[stack.length - 1] === api) { e.stopPropagation(); api.close(); }
  };
  const api = {
    body,
    box,
    close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey, true);
      backdrop.remove();
      const i = stack.indexOf(api);
      if (i >= 0) stack.splice(i, 1);
      if (previous && previous.focus && document.contains(previous)) previous.focus();
      if (onClose) onClose();
    },
  };
  head.querySelector('button').addEventListener('click', () => api.close());
  backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) api.close(); });
  document.addEventListener('keydown', onKey, true);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') trap(e, box);
  });
  stack.push(api);
  document.body.appendChild(backdrop);
  if (build) build(body, api);
  const first = box.querySelector('input, textarea, select, button:not([aria-label="Закрыть окно"])');
  setTimeout(() => (first || box.querySelector('button')).focus(), 0);
  return api;
}

function trap(e, box) {
  const items = [...box.querySelectorAll('button, input, textarea, select, [tabindex]:not([tabindex="-1"])')].filter((n) => !n.disabled && n.offsetParent !== null);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

// Есть ли открытое окно (для горячих клавиш, которые не должны срабатывать поверх него).
export function hasModal() {
  return stack.length > 0;
}

// Подтверждение. Возвращает Promise<boolean>.
export function confirmBox({ title = 'Подтвердите действие', text = '', ok = 'Да', cancel = 'Отмена', danger = false } = {}) {
  return new Promise((resolve) => {
    let answered = false;
    const modal = openModal({
      title,
      width: 440,
      onClose: () => { if (!answered) resolve(false); },
      build(body) {
        body.appendChild(el('p', { class: 'ed-text' }, text));
        const row = el('div', { class: 'ed-row ed-row--end' });
        const cancelBtn = el('button', { class: 'ed-btn', type: 'button' }, cancel);
        const okBtn = el('button', { class: 'ed-btn ' + (danger ? 'ed-btn--danger' : 'ed-btn--primary'), type: 'button' }, ok);
        cancelBtn.addEventListener('click', () => modal.close());
        okBtn.addEventListener('click', () => { answered = true; modal.close(); resolve(true); });
        row.append(cancelBtn, okBtn);
        body.appendChild(row);
      },
    });
    return modal;
  });
}

// Ввод строки. Возвращает Promise<string|null>.
export function askText({ title = '', label = '', value = '', ok = 'Сохранить', placeholder = '' } = {}) {
  return new Promise((resolve) => {
    let answered = false;
    const modal = openModal({
      title,
      width: 440,
      onClose: () => { if (!answered) resolve(null); },
      build(body) {
        const input = el('input', { type: 'text', class: 'ed-input', value, placeholder, 'aria-label': label || title });
        const submit = () => {
          answered = true;
          modal.close();
          resolve(input.value.trim());
        };
        if (label) body.appendChild(el('label', { class: 'ed-label' }, label));
        body.appendChild(input);
        // preventDefault: иначе тот же Enter нажмёт кнопку, на которую вернулся фокус после закрытия окна, и окно откроется снова
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
        const row = el('div', { class: 'ed-row ed-row--end' }, [
          el('button', { class: 'ed-btn', type: 'button' }, 'Отмена'),
          el('button', { class: 'ed-btn ed-btn--primary', type: 'button' }, ok),
        ]);
        row.firstChild.addEventListener('click', () => modal.close());
        row.lastChild.addEventListener('click', submit);
        body.appendChild(row);
        setTimeout(() => { input.focus(); input.select(); }, 0);
      },
    });
    return modal;
  });
}

// Короткое сообщение внизу экрана.
let toastHost = null;
export function toast(text, { ms = 3500, kind = '' } = {}) {
  if (!toastHost) {
    toastHost = el('div', { class: 'ed-toasts', role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(toastHost);
  }
  const item = el('div', { class: 'ed-toast ' + (kind ? 'ed-toast--' + kind : '') }, text);
  toastHost.appendChild(item);
  setTimeout(() => item.remove(), ms);
}
