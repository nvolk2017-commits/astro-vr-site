// Значки окна свободного холста. Основной набор — editor/icons.js; здесь только недостающие (линейные, 24x24, штрих 1.5).
import { icon as editorIcon } from '../editor/icons.js';

const EXTRA = {
  circle: '<circle cx="12" cy="12" r="9" />',
  minus: '<path d="M5 12h14" />',
  button: '<rect x="3" y="8" width="18" height="8" rx="4" />',
  'align-center': '<path d="M21 6H3" /><path d="M17 12H7" /><path d="M19 18H5" />',
  'align-right': '<path d="M21 6H3" /><path d="M21 12H9" /><path d="M21 18H7" />',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />',
  unlock: '<rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 7.5-1.7" />',
};

export function zicon(name, cls = '') {
  const body = EXTRA[name];
  if (!body) return editorIcon(name, cls);
  return `<svg class="ico ${cls}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
