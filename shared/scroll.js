// Скролл-анимации: один цикл кадров на страницу, сглаженная позиция скролла.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const map = (v, a, b, c = 0, d = 1) => c + (d - c) * clamp((v - a) / (b - a));
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const subs = new Set();
let smooth = window.scrollY, last = -1, running = false, force = true;

function frame() {
  const y = window.scrollY;
  smooth = reduced ? y : lerp(smooth, y, 0.14);
  if (Math.abs(smooth - y) < 0.2) smooth = y;
  if (force || Math.abs(smooth - last) > 0.05) {
    force = false; last = smooth;
    const vh = window.innerHeight;
    for (const f of subs) f(smooth, vh);
  }
  requestAnimationFrame(frame);
}

/** Подписка на кадр: cb(scrollY сглаженный, высота окна). Вызывается, только когда позиция менялась. */
export function onScroll(cb) {
  subs.add(cb);
  if (!running) { running = true; addEventListener('resize', () => { force = true; }); requestAnimationFrame(frame); }
  force = true;
  return () => subs.delete(cb);
}
export const refresh = () => { force = true; };

/** Прогресс 0..1 высокой секции с липкой сценой внутри: 0 — верх секции у верха окна, 1 — низ секции у низа окна. */
export function pinProgress(el, y, vh) {
  const top = el.offsetTop, h = el.offsetHeight - vh;
  return h <= 0 ? 0 : clamp((y - top) / h);
}
/** Прогресс 0..1 проезда элемента через окно: 0 — верх элемента у низа окна, 1 — низ элемента у верха окна. */
export function viewProgress(el, y, vh) {
  const top = absTop(el);
  return clamp((y + vh - top) / (vh + el.offsetHeight));
}
export function absTop(el) {
  let t = 0;
  while (el) { t += el.offsetTop; el = el.offsetParent; }
  return t;
}
