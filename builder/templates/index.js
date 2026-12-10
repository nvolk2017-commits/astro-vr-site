// Список шаблонов для стартового экрана. Файлы templates/<id>.js подгружаются динамически:
// пока файла нет, шаблон просто не показывается. Пустой сайт (blank.js) есть всегда.
// Миниатюры: ../_shots/<первая часть id>.jpg (например, v1-box → v1.jpg).

export const TEMPLATE_IDS = [
  'v1-box', 'v2-trailer', 'v3-posters', 'v4-kiosk', 'v5-lobby',
  's1-soft3d', 's2-brutal', 's3-realism', 's4-dark', 's5-glass', 's6-bento', 's7-clay',
];

// Возвращает [{ id, name, description, thumb, create }], сначала «Пустой сайт», затем шаблоны по порядку.
export async function loadTemplates() {
  const blank = (await import('./blank.js')).default;
  const results = await Promise.allSettled(TEMPLATE_IDS.map((id) => import(`./${id}.js`)));
  const out = [blank];
  results.forEach((r, i) => {
    if (r.status !== 'fulfilled') return;
    const mod = r.value && r.value.default;
    if (!mod || typeof mod.create !== 'function') return;
    const id = TEMPLATE_IDS[i];
    out.push({
      id: mod.id || id,
      name: mod.name || id,
      description: mod.description || '',
      thumb: mod.thumb || `../_shots/${id.split('-')[0]}.jpg`,
      create: mod.create,
    });
  });
  return out;
}
