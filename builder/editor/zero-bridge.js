// Мост к окну свободного холста (блок type «zero»). Модуль ../zero/zero-editor.js пишется отдельно;
// пока его нет, редактор показывает вежливое сообщение.

import { toast } from './dialogs.js';

// opts: { block, project, onSave(props) }. onSave получает новые props блока.
export async function openZeroEditor(opts) {
  let mod = null;
  try {
    mod = await import('../zero/zero-editor.js');
  } catch (e) {
    console.warn('[zero] модуль не загружен: ' + (e && e.message));
  }
  if (!mod || typeof mod.openZeroEditor !== 'function') {
    toast('Окно свободного холста ещё не подключено. Блок сохранится без изменений');
    return null;
  }
  try {
    return mod.openZeroEditor(opts);
  } catch (e) {
    toast('Не удалось открыть свободный холст: ' + (e && e.message ? e.message : 'ошибка'));
    return null;
  }
}
