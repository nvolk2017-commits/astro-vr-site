// Пак «zero»: свободный холст. Договор блока — dev/BLOCKS_GUIDE.md.
//
// props = { height: { d, t?, m? }, els: [элемент] }. Артборды: 1200 / 768 / 360 (ZERO_BP).
// Координаты, размеры и размеры шрифтов — в пикселях своего артборда. На сайте они переводятся в cqw
// от ширины холста (значение = px / ширина артборда * 100), поэтому макет масштабируется без скриптов.
// Если для ширины нет своих координат, берётся наследование от большей ширины с пропорциональным
// пересчётом (простой масштаб, см. zeroLayout). Выбор макета на сайте — по ширине холста:
// от 960px — 1200, от 560px — 768, меньше — 360 (контейнерные запросы в CSS блока).
//
// Элемент: { id, kind: text|image|shape|button|video|html, name, pos: { d, t?, m? }, z, rot, opacity,
//   anim, link, hide: { d, t, m }, lock, ...данные вида }. pos.* = { x, y, w, h, fs }.

import { BRAND } from '../../shared/data.js';

export const ZERO_BP = { d: 1200, t: 768, m: 360 };
export const ZERO_BP_IDS = ['d', 't', 'm'];
export const ZERO_KINDS = ['text', 'image', 'shape', 'button', 'video', 'html'];
export const ZERO_ANIMS = ['none', 'fade', 'up', 'zoom'];
export const ZERO_TOKENS = ['ink', 'soft', 'accent', 'onAccent', 'accent2', 'onAccent2', 'bg', 'surface', 'line'];
export const ZERO_NAMES = { text: 'Текст', image: 'Картинка', shape: 'Фигура', button: 'Кнопка', video: 'Видео', html: 'HTML' };

const TOKEN_VAR = {
  ink: '--c-ink', soft: '--c-soft', accent: '--c-accent', onAccent: '--c-on-accent',
  accent2: '--c-accent-2', onAccent2: '--c-on-accent-2', bg: '--c-bg', surface: '--c-surface', line: '--c-line',
};
const DEFAULT_H = 640;
const H_MIN = 120;
const H_MAX = 4000;
const SCALE_T = ZERO_BP.t / ZERO_BP.d;
const SCALE_M = ZERO_BP.m / ZERO_BP.t;

// Размеры по умолчанию для новых элементов (артборд 1200).
const RECT = {
  text: { x: 80, y: 80, w: 400, h: 90, fs: 32 },
  image: { x: 80, y: 80, w: 400, h: 300, fs: 16 },
  shape: { x: 80, y: 80, w: 240, h: 160, fs: 16 },
  button: { x: 80, y: 80, w: 240, h: 56, fs: 18 },
  video: { x: 80, y: 80, w: 480, h: 270, fs: 16 },
  html: { x: 80, y: 80, w: 320, h: 160, fs: 16 },
};

const num = (v, d) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? n : d;
};
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const round = (n) => Math.round(n * 100) / 100;
const str = (v, d, max) => (typeof v === 'string' ? v.slice(0, max) : d);
const oneOf = (v, list, d) => (list.includes(v) ? v : d);
const clampH = (n) => clamp(Math.round(n), H_MIN, H_MAX);

export function zeroId() {
  return 'e' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 7);
}

// Цвет: токен темы, #hex или rgb(a)(). Иначе — запасной.
export function zeroColorOk(v) {
  const s = typeof v === 'string' ? v.trim() : '';
  return /^#[0-9a-f]{3,8}$/i.test(s) || /^rgba?\([\d\s.,%]+\)$/i.test(s);
}

function zeroColor(v, fallback) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (ZERO_TOKENS.includes(s)) return s;
  if (zeroColorOk(s)) return s;
  return fallback;
}

// Заливка и обводка могут быть «нет».
function zeroFill(v, fallback) {
  if (v === 'none') return 'none';
  return zeroColor(v, fallback);
}

// CSS-значение цвета: токен → var(--c-…), иначе сам цвет.
export function zeroColorCss(v) {
  if (!v || v === 'none') return 'transparent';
  if (TOKEN_VAR[v]) return 'var(' + TOKEN_VAR[v] + ')';
  return zeroColorOk(v) ? v : 'transparent';
}

const WEIGHTS = [300, 400, 500, 600, 700, 800];
const weightOf = (v) => {
  const n = num(v, 400);
  return WEIGHTS.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a), 400);
};
const fontOf = (v) => (v === 'head' ? 'head' : 'body');
const alignOf = (v) => oneOf(v, ['left', 'center', 'right'], 'left');
const fitOf = (v) => oneOf(v, ['cover', 'contain', 'fill'], 'cover');
const stroke = (s) => {
  const o = s && typeof s === 'object' ? s : {};
  return { w: clamp(num(o.w, 0), 0, 80), color: zeroColor(o.color, 'ink') };
};

function kindData(kind, e) {
  switch (kind) {
    case 'text':
      return {
        text: str(e.text, 'Текст', 4000), font: fontOf(e.font), weight: weightOf(e.weight),
        lh: clamp(num(e.lh, 1.4), 0.8, 3), align: alignOf(e.align), color: zeroColor(e.color, 'ink'),
      };
    case 'shape': {
      const g = e.grad && typeof e.grad === 'object' ? e.grad : {};
      return {
        shape: oneOf(e.shape, ['rect', 'ellipse', 'line'], 'rect'),
        fill: zeroFill(e.fill, 'accent'),
        grad: { on: !!g.on, to: zeroColor(g.to, 'accent2'), angle: clamp(num(g.angle, 135), 0, 360) },
        radius: clamp(num(e.radius, 0), 0, 2000),
        stroke: stroke(e.stroke),
        shadow: !!e.shadow,
      };
    }
    case 'image':
      return { src: str(e.src, '', 2000), fit: fitOf(e.fit), alt: str(e.alt, '', 300), radius: clamp(num(e.radius, 0), 0, 2000), stroke: stroke(e.stroke), shadow: !!e.shadow };
    case 'button':
      return {
        text: str(e.text, 'Кнопка', 120), btn: oneOf(e.btn, ['primary', 'outline', 'ghost'], 'primary'),
        font: fontOf(e.font), weight: weightOf(e.weight == null ? 600 : e.weight),
      };
    case 'video':
      return { src: str(e.src, '', 2000), fit: fitOf(e.fit), radius: clamp(num(e.radius, 0), 0, 2000) };
    case 'html':
      return { code: str(e.code, '', 20000) };
    default:
      return {};
  }
}

// Прямоугольник из источника; недостающие поля берутся из запасного.
function rect(src, fb) {
  const s = src && typeof src === 'object' ? src : {};
  return {
    x: num(s.x, fb.x),
    y: num(s.y, fb.y),
    w: clamp(num(s.w, fb.w), 1, 4000),
    h: clamp(num(s.h, fb.h), 1, 4000),
    fs: clamp(num(s.fs, fb.fs), 1, 400),
  };
}

function scaleRect(r, k) {
  return { x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k, fs: r.fs * k };
}

// Элемент приводится к виду по умолчанию. Лишние и испорченные поля отбрасываются.
export function zeroNormalizeEl(raw, index = 0) {
  const e = raw && typeof raw === 'object' ? raw : {};
  const kind = oneOf(e.kind, ZERO_KINDS, 'text');
  const p = e.pos && typeof e.pos === 'object' ? e.pos : {};
  const d = rect(p.d, RECT[kind]);
  const pos = { d };
  if (p.t) pos.t = rect(p.t, scaleRect(d, SCALE_T));
  if (p.m) pos.m = rect(p.m, scaleRect(pos.t || d, pos.t ? SCALE_M : SCALE_T * SCALE_M));
  const hide = e.hide && typeof e.hide === 'object' ? e.hide : {};
  return {
    id: typeof e.id === 'string' && /^[\w-]{1,40}$/.test(e.id) ? e.id : zeroId(),
    kind,
    name: str(e.name, ZERO_NAMES[kind], 80),
    pos,
    z: num(e.z, index),
    rot: clamp(num(e.rot, 0), -360, 360),
    opacity: clamp(num(e.opacity, 1), 0, 1),
    anim: oneOf(e.anim, ZERO_ANIMS, 'none'),
    link: str(e.link, '', 500),
    hide: { d: !!hide.d, t: !!hide.t, m: !!hide.m },
    lock: !!e.lock,
    ...kindData(kind, e),
  };
}

// Новый элемент вида kind (значения по умолчанию).
export function zeroNewEl(kind) {
  return zeroNormalizeEl({ kind }, 0);
}

// Props блока в безопасном виде. Пустой или испорченный ввод даёт пустой холст высотой 640.
export function zeroNormalize(p) {
  const src = p && typeof p === 'object' ? p : {};
  const h = src.height && typeof src.height === 'object' ? src.height : {};
  const d = clampH(num(h.d, DEFAULT_H));
  const height = { d };
  if (h.t != null) height.t = clampH(num(h.t, d * SCALE_T));
  if (h.m != null) height.m = clampH(num(h.m, (height.t || d * SCALE_T) * SCALE_M));
  const els = Array.isArray(src.els)
    ? src.els.filter((e) => e && typeof e === 'object').map((e, i) => zeroNormalizeEl(e, i))
    : [];
  return { height, els };
}

// Высоты артборда по ширинам: свои или наследованные (пропорционально).
export function zeroHeights(props) {
  const h = (props && props.height) || {};
  const d = clampH(num(h.d, DEFAULT_H));
  const t = h.t != null ? clampH(num(h.t, d * SCALE_T)) : d * SCALE_T;
  const m = h.m != null ? clampH(num(h.m, t * SCALE_M)) : t * SCALE_M;
  return { d, t, m };
}

// Геометрия элемента в артборде ширины bp (px этого артборда).
export function zeroLayout(el, bp) {
  const pos = (el && el.pos) || {};
  const d = pos.d || RECT[(el && el.kind) || 'text'];
  if (bp === 'd') return { ...d };
  const t = pos.t ? { ...pos.t } : scaleRect(d, SCALE_T);
  if (bp === 't') return t;
  return pos.m ? { ...pos.m } : scaleRect(t, SCALE_M);
}

// Длина в cqw от ширины артборда base (px артборда → доля ширины холста).
export function cq(px, base) {
  return Math.round((px / base) * 100000) / 1000 + 'cqw';
}

// Визуальный стиль элемента. u.d(px) — длина для величин в масштабе 1200 (радиусы, обводки, тени).
export function zeroVisualCss(el, u) {
  const s = [];
  if (el.opacity < 1) s.push('opacity:' + round(el.opacity));
  if (el.rot) s.push('rotate:' + round(el.rot) + 'deg');
  if (el.kind === 'text') {
    s.push('color:' + zeroColorCss(el.color));
    s.push('font-family:var(' + (el.font === 'head' ? '--font-head' : '--font-body') + ')');
    s.push('font-weight:' + el.weight);
    s.push('line-height:' + round(el.lh));
    s.push('text-align:' + el.align);
  } else if (el.kind === 'shape') {
    if (el.grad && el.grad.on && el.fill !== 'none') {
      s.push('background:linear-gradient(' + round(el.grad.angle) + 'deg,' + zeroColorCss(el.fill) + ',' + zeroColorCss(el.grad.to) + ')');
    } else {
      s.push('background:' + (el.fill === 'none' ? 'transparent' : zeroColorCss(el.fill)));
    }
    const r = el.shape === 'ellipse' ? '50%' : el.shape === 'line' ? '0' : u.d(el.radius);
    s.push('border-radius:' + r);
    s.push(el.stroke.w > 0 ? 'border:' + u.d(el.stroke.w) + ' solid ' + zeroColorCss(el.stroke.color) : 'border:0 none');
    s.push(el.shadow ? 'box-shadow:0 ' + u.d(12) + ' ' + u.d(32) + ' rgba(0,0,0,.25)' : 'box-shadow:none');
  } else if (el.kind === 'image' || el.kind === 'video') {
    s.push('border-radius:' + u.d(el.radius));
    if (el.kind === 'image') {
      s.push(el.stroke.w > 0 ? 'border:' + u.d(el.stroke.w) + ' solid ' + zeroColorCss(el.stroke.color) : 'border:0 none');
      s.push(el.shadow ? 'box-shadow:0 ' + u.d(12) + ' ' + u.d(32) + ' rgba(0,0,0,.25)' : 'box-shadow:none');
    }
  } else if (el.kind === 'button') {
    s.push('font-family:var(' + (el.font === 'head' ? '--font-head' : '--font-body') + ')');
    s.push('font-weight:' + el.weight);
  }
  return s.join(';');
}

// Содержимое элемента. В режиме edit показываются заготовки для пустых полей.
export function zeroInner(el, ctx, idx) {
  const edit = ctx.mode === 'edit';
  const ph = (t) => '<span class="b-zero__ph">' + t + '</span>';
  switch (el.kind) {
    case 'text': {
      if (!el.text) return edit ? ph('Текст') : '';
      return ctx.esc(el.text).replace(/\n/g, '<br>');
    }
    case 'image': {
      const src = ctx.url(el.src);
      if (!src) return edit ? ph('Выберите картинку') : '';
      return '<img class="b-zero__media" src="' + ctx.esc(src) + '" alt="' + ctx.esc(el.alt) + '" style="object-fit:' + el.fit + '" loading="lazy" draggable="false">';
    }
    case 'video': {
      const src = ctx.url(el.src);
      if (!src) return edit ? ph('Выберите ролик') : '';
      return '<video class="b-zero__media" src="' + ctx.esc(src) + '" style="object-fit:' + el.fit + '" muted loop playsinline' + (edit ? ' preload="metadata"' : ' autoplay') + '></video>';
    }
    case 'button': {
      const cls = 'b-zero__btn b-zero__btn--' + el.btn;
      const text = ctx.esc(el.text || (edit ? 'Кнопка' : ''));
      if (edit) return '<span class="' + cls + '"' + ctx.edit('els.' + idx + '.text') + '>' + text + '</span>';
      return '<a class="' + cls + '"' + ctx.link(el.link || '#') + ctx.edit('els.' + idx + '.text') + '>' + text + '</a>';
    }
    case 'html': {
      const html = ctx.rich(el.code);
      if (!html) return edit ? ph('HTML-код') : '';
      return html;
    }
    default:
      return '';
  }
}

// Элемент для сайта, предпросмотра и холста: три положения в переменных, скрытие по ширинам.
export function zeroElMarkup(el, idx, ctx) {
  const edit = ctx.mode === 'edit';
  const inner = zeroInner(el, ctx, idx);
  if (!edit && !inner && el.kind !== 'shape' && el.kind !== 'text') return '';
  if (!edit && el.kind === 'text' && !el.text) return '';
  const useLink = !!el.link && el.kind !== 'button' && !edit;
  const tag = useLink ? 'a' : 'div';
  const hide = ZERO_BP_IDS.filter((b) => el.hide[b]).map((b) => ' b-zero__el--h' + b).join('');
  const vars = ZERO_BP_IDS.map((bp) => {
    const L = zeroLayout(el, bp);
    const base = ZERO_BP[bp];
    return '--zx-' + bp + ':' + cq(L.x, base) + ';--zy-' + bp + ':' + cq(L.y, base) + ';--zw-' + bp + ':' + cq(L.w, base) +
      ';--zh-' + bp + ':' + cq(L.h, base) + ';--zfs-' + bp + ':' + cq(L.fs, base);
  }).join(';');
  const u = { d: (px) => cq(px, ZERO_BP.d) };
  const attrs = ['class="b-zero__el b-zero__el--' + el.kind + hide + '"'];
  attrs.push('style="' + vars + ';z-index:' + Math.round(el.z) + ';' + zeroVisualCss(el, u) + '"');
  if (useLink) attrs.push(ctx.link(el.link).trim());
  if (el.anim !== 'none') attrs.push('data-anim="' + el.anim + '"');
  if (el.kind === 'text') attrs.push(ctx.edit('els.' + idx + '.text').trim());
  return '<' + tag + ' ' + attrs.join(' ') + '>' + inner + '</' + tag + '>';
}

// Пример: свои координаты для 1200, 768 и 360, чтобы на телефоне текст не уменьшался наследованием.
const zeroDefaults = () => {
  const mk = (kind, pos, patch) => {
    const e = zeroNormalizeEl({ kind, ...patch }, 0);
    e.pos = { d: rect(pos.d, RECT[kind]), t: rect(pos.t, RECT[kind]), m: rect(pos.m, RECT[kind]) };
    return e;
  };
  const els = [
    mk('shape', {
      d: { x: 640, y: 300, w: 360, h: 360 }, t: { x: 400, y: 380, w: 220, h: 220 }, m: { x: 190, y: 200, w: 150, h: 150 },
    }, { shape: 'ellipse', fill: 'accent2', name: 'Круг' }),
    mk('image', {
      d: { x: 700, y: 64, w: 420, h: 512 }, t: { x: 440, y: 60, w: 280, h: 420 }, m: { x: 24, y: 24, w: 312, h: 320 },
    }, { src: '../shared/img/lobby.webp', alt: 'Игровая зона ASTRO VR', radius: 32, shadow: true, fit: 'cover', name: 'Фото зоны' }),
    mk('shape', {
      d: { x: 600, y: 40, w: 120, h: 120 }, t: { x: 400, y: 36, w: 96, h: 96 }, m: { x: 250, y: 0, w: 70, h: 70 },
    }, { shape: 'rect', fill: 'accent', radius: 24, name: 'Квадрат' }),
    mk('text', {
      d: { x: 80, y: 88, w: 580, h: 230, fs: 60 }, t: { x: 48, y: 80, w: 330, h: 200, fs: 46 }, m: { x: 24, y: 372, w: 312, h: 150, fs: 34 },
    }, { text: BRAND.slogan, font: 'head', weight: 700, lh: 1.1, color: 'ink', name: 'Заголовок' }),
    mk('text', {
      d: { x: 80, y: 340, w: 500, h: 120, fs: 20 }, t: { x: 48, y: 300, w: 340, h: 120, fs: 18 }, m: { x: 24, y: 530, w: 312, h: 110, fs: 16 },
    }, { text: BRAND.about, font: 'body', weight: 400, lh: 1.5, color: 'soft', name: 'Описание' }),
    mk('button', {
      d: { x: 80, y: 486, w: 280, h: 60, fs: 18 }, t: { x: 48, y: 440, w: 240, h: 52, fs: 17 }, m: { x: 24, y: 656, w: 312, h: 52, fs: 16 },
    }, { text: 'Написать в Telegram', btn: 'primary', link: BRAND.telegram, name: 'Кнопка' }),
  ];
  return { height: { d: 640, t: 620, m: 720 }, els: els.map((e, i) => ({ ...e, z: i })) };
};

// Блок, который ставится в страницу.
const zero = {
  type: 'zero',
  name: 'Свободный холст',
  category: 'zero',
  keywords: ['холст', 'свободный', 'элементы', 'макет', 'фигуры', 'произвольный'],
  editor: 'zero',
  reload: true,
  defaults: () => zeroDefaults(),
  fields: [],
  render(p, ctx) {
    const props = zeroNormalize(p);
    const h = zeroHeights(props);
    const stage = '--zsh-d:' + cq(h.d, ZERO_BP.d) + ';--zsh-t:' + cq(h.t, ZERO_BP.t) + ';--zsh-m:' + cq(h.m, ZERO_BP.m);
    const order = props.els.map((el, i) => ({ el, i })).sort((a, b) => (a.el.z - b.el.z) || (a.i - b.i));
    const body = order.map(({ el, i }) => zeroElMarkup(el, i, ctx)).join('');
    const empty = !props.els.length && ctx.mode === 'edit'
      ? '<p class="b-zero__empty">Холст пуст. Откройте его кнопкой «Открыть холст» и добавьте элементы.</p>'
      : '';
    return '<div class="b-zero__root"><div class="b-zero__stage" style="' + stage + '">' + body + '</div>' + empty + '</div>';
  },
  css: `
.b-zero__root { container: zero / inline-size; position: relative; width: 100%; }
.b-zero__stage { position: relative; width: 100%; height: var(--zsh-d); }
.b-zero__el { position: absolute; left: var(--zx-d); top: var(--zy-d); width: var(--zw-d); height: var(--zh-d); font-size: var(--zfs-d); box-sizing: border-box; margin: 0; color: var(--c-ink); text-decoration: none; overflow-wrap: anywhere; }
.b-zero__el--image, .b-zero__el--video, .b-zero__el--shape, .b-zero__el--html { overflow: hidden; }
.b-zero__media { display: block; width: 100%; height: 100%; }
.b-zero__html { width: 100%; height: 100%; overflow: hidden; }
.b-zero__btn { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; box-sizing: border-box; padding: 0 0.6em; border-radius: var(--radius-btn); font-size: 1em; font-weight: 600; line-height: 1.2; text-align: center; text-decoration: none; white-space: normal; transition: transform 0.2s ease; }
.b-zero__btn--primary { background: var(--c-accent); color: var(--c-on-accent); box-shadow: var(--btn-shadow, none); }
.b-zero__btn--outline { background: transparent; color: var(--c-ink); box-shadow: inset 0 0 0 2px var(--c-ink); }
.b-zero__btn--ghost { background: transparent; color: var(--c-ink); text-decoration: underline; }
.b-zero__btn:hover { transform: translateY(-1px); }
.b-zero__btn:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }
.b-zero__ph { color: var(--c-soft); opacity: 0.7; }
.b-zero__empty { margin: 16px 0 0; color: var(--c-soft); font-size: 14px; }
@container zero (max-width: 959px) {
  .b-zero__stage { height: var(--zsh-t); }
  .b-zero__el { left: var(--zx-t); top: var(--zy-t); width: var(--zw-t); height: var(--zh-t); font-size: var(--zfs-t); }
}
@container zero (max-width: 559px) {
  .b-zero__stage { height: var(--zsh-m); }
  .b-zero__el { left: var(--zx-m); top: var(--zy-m); width: var(--zw-m); height: var(--zh-m); font-size: var(--zfs-m); }
}
@container zero (min-width: 960px) { .b-zero__el--hd { display: none; } }
@container zero (min-width: 560px) and (max-width: 959px) { .b-zero__el--ht { display: none; } }
@container zero (max-width: 559px) { .b-zero__el--hm { display: none; } }
@media (prefers-reduced-motion: reduce) { .b-zero__btn { transition: none; } }
`,
};

export default [zero];
