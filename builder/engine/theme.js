// Темы сайта: палитры, пресеты стиля и CSS с переменными.
// Палитры «Трейлер» взяты из ../v1-box/style.css, пять остальных — из ../shared/palettes.css.
// Три акцента затемнены на несколько процентов светлоты (тон и насыщенность те же), чтобы текст на акценте
// и акцент как текст на фоне держали контраст не ниже 4.5: лаванда #7b5cff → #6a48ff, ночной фиолет
// #9d4eff → #9641ff, второй акцент овсяного крема #a47864 → #956a57, акцент #c0502a → #b14a27.
// Все цвета и размеры блоков читают только эти переменные (--c-*, --radius, --shadow и т. д.).

export const PALETTES = {
  trailer: {
    name: 'Трейлер',
    bg: '#1d0a4d', surface: '#2a0f66', ink: '#fff8e6', soft: '#d6c8ff', line: 'rgba(255, 248, 230, 0.14)',
    accent: '#ffc21a', onAccent: '#2c0f8a', accent2: '#b7f03c', onAccent2: '#1d0a4d',
  },
  lime: {
    name: 'Лайм на угле',
    bg: '#0a0c0a', surface: '#1c2420', ink: '#f1f6ee', soft: '#a3b0a6', line: 'rgba(241, 246, 238, 0.14)',
    accent: '#c8ff4d', onAccent: '#0a0c0a', accent2: '#2de2c4', onAccent2: '#0a0c0a',
  },
  lavender: {
    name: 'Лавандовый туман',
    bg: '#f2f0fa', surface: '#ffffff', ink: '#1b1830', soft: '#5d5978', line: 'rgba(27, 24, 48, 0.14)',
    accent: '#6a48ff', onAccent: '#ffffff', accent2: '#ff7eb3', onAccent2: '#1b1830',
  },
  violet: {
    name: 'Ночной фиолет',
    bg: '#0b0614', surface: '#1e1430', ink: '#f4eefc', soft: '#b3a5cc', line: 'rgba(244, 238, 252, 0.14)',
    accent: '#9641ff', onAccent: '#ffffff', accent2: '#e07fc0', onAccent2: '#0b0614',
  },
  oat: {
    name: 'Овсяный крем',
    bg: '#f3ece4', surface: '#fbf7f2', ink: '#2b211c', soft: '#6b5a50', line: 'rgba(43, 33, 28, 0.16)',
    accent: '#b14a27', onAccent: '#ffffff', accent2: '#956a57', onAccent2: '#ffffff',
  },
  amber: {
    name: 'Янтарь и уголь',
    bg: '#0c0906', surface: '#231a12', ink: '#fbf3e8', soft: '#bfae9a', line: 'rgba(251, 243, 232, 0.14)',
    accent: '#ffb23f', onAccent: '#0c0906', accent2: '#ff5a36', onAccent2: '#0c0906',
  },
};

// Пресеты стиля: радиусы, тени, обводки, вид карточек и кнопок.
// Ориентиры: s1-soft3d (soft), s2-brutal (brutal), s3-realism (realism), s4-dark (dark),
// s5-glass (glass), s6-bento (bento), s7-clay (clay); flat — без теней и с тонкой обводкой.
export const STYLES = {
  soft: {
    name: 'Мягкий',
    radius: 32, radiusBtn: 999,
    shadow: '0 24px 48px -20px rgba(0, 0, 0, 0.22)',
    border: '0px solid transparent',
    btnShadow: '0 12px 24px -12px rgba(0, 0, 0, 0.35)',
    cardBg: 'var(--c-surface)',
    btnBorder: '0px solid transparent',
    blur: '0px',
  },
  flat: {
    name: 'Плоский',
    radius: 12, radiusBtn: 8,
    shadow: 'none',
    border: '1px solid var(--c-line)',
    btnShadow: 'none',
    cardBg: 'var(--c-surface)',
    btnBorder: '1px solid transparent',
    blur: '0px',
  },
  brutal: {
    name: 'Брутал',
    radius: 0, radiusBtn: 0,
    shadow: '6px 6px 0 0 var(--c-ink)',
    border: '3px solid var(--c-ink)',
    btnShadow: '4px 4px 0 0 var(--c-ink)',
    cardBg: 'var(--c-surface)',
    btnBorder: '3px solid var(--c-ink)',
    blur: '0px',
  },
  glass: {
    name: 'Стекло',
    radius: 24, radiusBtn: 16,
    shadow: '0 16px 40px -16px rgba(0, 0, 0, 0.3)',
    border: '1px solid color-mix(in srgb, var(--c-ink) 16%, transparent)',
    btnShadow: 'none',
    cardBg: 'color-mix(in srgb, var(--c-surface) 62%, transparent)',
    btnBorder: '1px solid color-mix(in srgb, var(--c-ink) 24%, transparent)',
    blur: '16px',
  },
  clay: {
    name: 'Глина',
    radius: 36, radiusBtn: 28,
    shadow: 'inset 0 -6px 0 0 rgba(0, 0, 0, 0.08), 0 14px 28px -14px rgba(0, 0, 0, 0.25)',
    border: '0px solid transparent',
    btnShadow: 'inset 0 -4px 0 0 rgba(0, 0, 0, 0.14), 0 8px 16px -8px rgba(0, 0, 0, 0.3)',
    cardBg: 'var(--c-surface)',
    btnBorder: '0px solid transparent',
    blur: '0px',
  },
  bento: {
    name: 'Бенто',
    radius: 20, radiusBtn: 12,
    shadow: '0 1px 2px rgba(0, 0, 0, 0.06)',
    border: '1px solid var(--c-line)',
    btnShadow: 'none',
    cardBg: 'var(--c-surface)',
    btnBorder: '1px solid transparent',
    blur: '0px',
  },
  realism: {
    name: 'Реализм',
    radius: 12, radiusBtn: 6,
    shadow: '0 1px 1px rgba(0, 0, 0, 0.08), 0 6px 16px -6px rgba(0, 0, 0, 0.18)',
    border: '1px solid var(--c-line)',
    btnShadow: '0 1px 1px rgba(0, 0, 0, 0.12)',
    cardBg: 'var(--c-surface)',
    btnBorder: '1px solid transparent',
    blur: '0px',
  },
  dark: {
    name: 'Тёмный',
    radius: 16, radiusBtn: 10,
    shadow: 'none',
    border: '1px solid color-mix(in srgb, var(--c-ink) 14%, transparent)',
    btnShadow: 'none',
    cardBg: 'color-mix(in srgb, var(--c-surface) 92%, #000)',
    btnBorder: '1px solid transparent',
    blur: '0px',
  },
};

export const DEFAULT_THEME = {
  palette: 'lavender',
  colors: {},
  fontHead: 'Unbounded',
  fontBody: 'Golos Text',
  style: 'soft',
  radius: null,
  container: 1200,
  skinCss: '',
};

// Цвета темы: палитра, поверх неё — переопределения из theme.colors.
export function resolveColors(theme = {}) {
  const base = PALETTES[theme.palette] || PALETTES.lavender;
  const o = theme.colors || {};
  const pick = (k, fallback) => (o[k] && String(o[k]).trim()) || fallback;
  return {
    bg: pick('bg', base.bg),
    surface: pick('surface', base.surface),
    ink: pick('ink', base.ink),
    soft: pick('soft', base.soft),
    line: pick('line', base.line),
    accent: pick('accent', base.accent),
    onAccent: pick('onAccent', base.onAccent),
    accent2: pick('accent2', base.accent2),
    onAccent2: pick('onAccent2', base.onAccent2),
  };
}

// Есть ли свои цвета поверх палитры (theme.colors с хотя бы одним заданным цветом).
export function hasCustomColors(theme = {}) {
  const o = theme.colors || {};
  return Object.keys(o).some((k) => String(o[k] == null ? '' : o[k]).trim() !== '');
}

export function styleFor(theme = {}) {
  return STYLES[theme.style] || STYLES.soft;
}

export function paletteList() {
  return Object.entries(PALETTES).map(([id, p]) => ({ id, name: p.name, bg: p.bg, accent: p.accent, ink: p.ink }));
}

export function styleList() {
  return Object.entries(STYLES).map(([id, s]) => ({ id, name: s.name }));
}

const FONT_FILES = [
  ['Unbounded', 'Unbounded-var-cyrillic.woff2', 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'],
  ['Unbounded', 'Unbounded-var-latin.woff2', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'],
  ['Golos Text', 'GolosText-var-cyrillic.woff2', 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'],
  ['Golos Text', 'GolosText-var-latin.woff2', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'],
];

// fontUrl(name) отдаёт адрес файла шрифта; в выгрузке render подменяет путь через ctx.url.
export function fontFaceCss(fontUrl = (f) => `../shared/fonts/${f}`) {
  return FONT_FILES.map(([family, file, range]) =>
    `@font-face { font-family: "${family}"; src: url("${fontUrl(file)}") format("woff2"); font-weight: 200 900; font-display: swap; unicode-range: ${range}; }`
  ).join('\n');
}

// CSS с переменными темы. Возвращает строку для <style>; вызывается на каждой странице.
export function themeCss(theme = {}, fontUrl) {
  const c = resolveColors(theme);
  const s = styleFor(theme);
  const radius = theme.radius != null && theme.radius !== '' ? Number(theme.radius) : s.radius;
  const container = Number(theme.container) || DEFAULT_THEME.container;
  const headFont = theme.fontHead || DEFAULT_THEME.fontHead;
  const bodyFont = theme.fontBody || DEFAULT_THEME.fontBody;
  return [
    fontFaceCss(fontUrl),
    ':root {',
    `  --c-bg: ${c.bg};`,
    `  --c-surface: ${c.surface};`,
    `  --c-ink: ${c.ink};`,
    `  --c-soft: ${c.soft};`,
    `  --c-line: ${c.line};`,
    `  --c-accent: ${c.accent};`,
    `  --c-on-accent: ${c.onAccent};`,
    `  --c-accent-2: ${c.accent2};`,
    `  --c-on-accent-2: ${c.onAccent2};`,
    `  --radius: ${radius}px;`,
    `  --radius-btn: ${s.radiusBtn}px;`,
    `  --shadow: ${s.shadow};`,
    `  --border: ${s.border};`,
    `  --btn-shadow: ${s.btnShadow};`,
    `  --btn-border: ${s.btnBorder};`,
    `  --card-bg: ${s.cardBg};`,
    `  --blur: ${s.blur};`,
    `  --font-head: "${headFont}", "Golos Text", system-ui, sans-serif;`,
    `  --font-body: "${bodyFont}", system-ui, sans-serif;`,
    `  --container: ${container}px;`,
    '}',
  ].join('\n');
}
