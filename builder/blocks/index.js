// Загрузка паков блоков. Каждый пак — отдельный модуль blocks/<имя>.js с default-экспортом (описания)
// и необязательным export const behaviors. Пак, которого нет или который сломан, не роняет остальные.

import { registerPack, packNames } from '../engine/registry.js';

export const PACK_NAMES = ['base', 'cover', 'nav', 'text', 'features', 'media', 'catalog', 'forms', 'fun', 'misc', 'astro', 'zero', 'fx-scroll', 'fx-hover', 'ui', 'scenes'];

let loading = null;

// Возвращает промис, который выполняется, когда все паки обработаны. Повторные вызовы — тот же промис.
export function loadPacks() {
  if (loading) return loading;
  loading = Promise.allSettled(PACK_NAMES.map((name) => import(`./${name}.js`)))
    .then((results) => {
      results.forEach((r, i) => {
        const name = PACK_NAMES[i];
        if (r.status === 'fulfilled') {
          const mod = r.value || {};
          try {
            registerPack(name, Array.isArray(mod.default) ? mod.default : [], mod.behaviors || {});
          } catch (e) {
            console.warn(`[blocks] пак ${name} не зарегистрирован: ${e && e.message}`);
          }
        } else {
          const reason = r.reason && r.reason.message ? r.reason.message : String(r.reason);
          console.warn(`[blocks] пак ${name} не загружен: ${reason}`);
        }
      });
      return packNames();
    });
  return loading;
}

export { packNames };
