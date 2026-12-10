// Пустой сайт: одна страница без блоков. Стартовая точка для сборки с нуля.
import { newProject } from '../engine/model.js';

export default {
  id: 'blank',
  name: 'Пустой сайт',
  description: 'Одна страница без блоков. Блоки добавляются из библиотеки.',
  thumb: '',
  create() {
    return newProject('Новый сайт');
  },
};
