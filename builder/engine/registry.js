// Реестр блоков: паки регистрируются модулями blocks/<pack>.js, поиск по type, разделы библиотеки, поведения.

// Разделы библиотеки по category блока. Порядок вывода — порядок в этом списке.
export const SECTIONS = [
  ['base', 'Базовые'],
  ['cover', 'Обложки'],
  ['nav', 'Навигация'],
  ['text', 'Текст'],
  ['features', 'Преимущества'],
  ['media', 'Фото и видео'],
  ['catalog', 'Каталог и цены'],
  ['forms', 'Заявки и формы'],
  ['fun', 'Игры и сцены'],
  ['astro', 'ASTRO VR'],
  ['fx', 'Эффекты'],
  ['ui', 'Элементы интерфейса'],
  ['scenes', 'Сцены на GSAP'],
  ['misc', 'Разное'],
  ['zero', 'Свободный холст'],
];

const SECTION_TITLE = new Map(SECTIONS);
const packs = new Map();          // имя пака -> { name, defs: [def] }
const byType = new Map();         // type -> def
const behaviorFns = new Map();    // имя поведения (data-rt) -> функция

// Регистрирует пак: список описаний блоков и (по желанию) объект поведений.
export function registerPack(name, defs = [], behaviors = {}) {
  const list = [];
  for (const def of defs) {
    if (!def || !def.type || typeof def.render !== 'function') {
      console.warn(`[registry] пак ${name}: описание без type или render пропущено`);
      continue;
    }
    if (byType.has(def.type)) {
      console.warn(`[registry] тип ${def.type} уже зарегистрирован, новый вариант из пака ${name} заменяет старый`);
    }
    def.pack = name;
    def.category = def.category || 'misc';
    byType.set(def.type, def);
    list.push(def);
  }
  for (const [key, fn] of Object.entries(behaviors || {})) {
    if (typeof fn !== 'function') continue;
    if (behaviorFns.has(key)) console.warn(`[registry] поведение ${key} переопределено паком ${name}`);
    behaviorFns.set(key, fn);
  }
  packs.set(name, { name, defs: list });
  return list;
}

export function findBlock(type) {
  return byType.get(type) || null;
}

export function allBlocks() {
  return [...byType.values()];
}

export function packNames() {
  return [...packs.keys()];
}

// Разделы с блоками: [{ id, title, items: [def] }] в порядке SECTIONS; неизвестные категории — в конце.
export function sections() {
  const groups = new Map();
  for (const def of byType.values()) {
    const id = def.category || 'misc';
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(def);
  }
  const out = [];
  for (const [id, title] of SECTIONS) {
    if (groups.has(id)) out.push({ id, title, items: groups.get(id) });
    groups.delete(id);
  }
  for (const [id, items] of groups) out.push({ id, title: SECTION_TITLE.get(id) || id, items });
  return out;
}

// Поиск по названию, type и keywords (без учёта регистра).
export function searchBlocks(query = '') {
  const q = String(query).trim().toLowerCase();
  if (!q) return allBlocks();
  return allBlocks().filter((d) => {
    const hay = [d.name, d.type, d.category, ...(d.keywords || [])].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

// Поведения для страницы: names — список имён из data-rt. Возвращает { имя: функция } только для найденных.
export function behaviorsFor(names = []) {
  const out = {};
  for (const n of names) {
    if (behaviorFns.has(n)) out[n] = behaviorFns.get(n);
    else console.warn(`[registry] поведение «${n}» не найдено`);
  }
  return out;
}

export function behaviorNames() {
  return [...behaviorFns.keys()];
}
