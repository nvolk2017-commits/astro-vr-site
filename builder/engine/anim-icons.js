// Анимированные значки для конструктора и выгрузки сайта.
// Данные — в ./anim-icons-data.js (пересчитано из @animateicons/vanilla 0.2.1, MIT; уведомления об авторских правах — в шапке файла данных).
//
// animIconHtml(name, { size, stroke, trigger }) — строка HTML со встроенным SVG.
//   trigger: 'hover' — по наведению на значок или на ближайший родительский элемент с data-ai-host;
//            'view' — один раз при появлении в зоне видимости;
//            'loop' — по кругу, пока значок в зоне видимости;
//            'none' — неподвижный значок в позе покоя.
// animIconsRuntime(root) — самодостаточная функция: без импортов и без замыканий на внешние переменные,
//   её можно вставить в выгруженный сайт строкой (animIconsRuntime.toString()). Она находит значки внутри root,
//   запускает анимации на Web Animations API и не дублирует обработчики при повторном вызове.
//   Все данные анимации лежат в атрибуте data-ai-anim самого значка, отдельный файл сайту не нужен.
//   При prefers-reduced-motion значки стоят неподвижно.
//
// Цвет значка — currentColor. Неизвестное имя — пустой квадрат нужного размера.

import { ANIM_ICON_DATA } from './anim-icons-data.js';

const TRIGGERS = ['hover', 'view', 'loop', 'none'];

// Русские названия и ключевые слова для ходовых значков. Остальные — английское имя из набора.
const RU = {
  'lucide/phone': ['Телефон', 'звонок связь трубка'],
  'lucide/gamepad': ['Геймпад', 'игра джойстик консоль'],
  'lucide/mail': ['Почта', 'письмо email конверт'],
  'lucide/calendar': ['Календарь', 'дата расписание день'],
  'lucide/star': ['Звезда', 'рейтинг избранное звёзды'],
  'lucide/heart': ['Сердце', 'любовь нравится лайк'],
  'lucide/rocket': ['Ракета', 'запуск старт космос'],
  'lucide/user': ['Пользователь', 'человек профиль аккаунт'],
  'lucide/users': ['Пользователи', 'люди команда гости группа'],
  'lucide/shopping-cart': ['Корзина', 'покупка заказ магазин'],
  'lucide/arrow-right': ['Стрелка вправо', 'далее вперёд'],
  'lucide/arrow-left': ['Стрелка влево', 'назад'],
  'lucide/arrow-up': ['Стрелка вверх', 'наверх'],
  'lucide/arrow-down': ['Стрелка вниз', 'вниз скачать'],
  'lucide/check': ['Галочка', 'готово выполнено да'],
  'lucide/circle-check': ['Галочка в круге', 'готово выполнено успех'],
  'lucide/clock': ['Часы', 'время'],
  'lucide/timer': ['Таймер', 'время отсчёт'],
  'lucide/hourglass': ['Песочные часы', 'ожидание время'],
  'lucide/map-pin': ['Метка на карте', 'карта место адрес локация'],
  'lucide/globe': ['Глобус', 'мир сайт язык карта'],
  'lucide/search': ['Поиск', 'найти лупа'],
  'lucide/settings': ['Настройки', 'шестерёнка опции'],
  'lucide/bell': ['Колокольчик', 'уведомления звонок'],
  'lucide/bell-ring': ['Звонок', 'уведомление напоминание'],
  'lucide/trophy': ['Кубок', 'победа приз чемпион'],
  'huge/award-0-1': ['Награда', 'приз медаль'],
  'lucide/gift': ['Подарок', 'сюрприз бонус'],
  'lucide/camera': ['Фото', 'камера снимок'],
  'lucide/camera-off': ['Камера выключена', 'фото без съёмки'],
  'lucide/music': ['Музыка', 'звук нота трек'],
  'lucide/video': ['Видео', 'ролик запись кино'],
  'lucide/image': ['Картинка', 'изображение фото'],
  'lucide/play': ['Пуск', 'воспроизведение плей'],
  'lucide/pause': ['Пауза', 'остановка'],
  'lucide/volume-2': ['Громкость', 'звук динамик'],
  'lucide/download': ['Скачать', 'загрузка файл'],
  'lucide/upload': ['Загрузить', 'отправить файл'],
  'lucide/share': ['Поделиться', 'отправить ссылка'],
  'lucide/link': ['Ссылка', 'адрес url'],
  'lucide/lock': ['Замок', 'безопасность закрыто пароль'],
  'lucide/lock-open': ['Открыто', 'доступ разблокировано'],
  'lucide/eye': ['Глаз', 'просмотр видно'],
  'lucide/eye-off': ['Скрыто', 'не видно'],
  'lucide/trash-2': ['Корзина удалить', 'удалить мусор'],
  'lucide/plus': ['Плюс', 'добавить'],
  'lucide/minus': ['Минус', 'убрать'],
  'lucide/x': ['Крестик', 'закрыть отмена'],
  'lucide/pencil': ['Карандаш', 'правка редактировать'],
  'lucide/message-circle': ['Сообщение', 'чат комментарий'],
  'lucide/message-square': ['Чат', 'сообщение переписка'],
  'lucide/bookmark': ['Закладка', 'сохранить'],
  'lucide/sun': ['Солнце', 'день светло'],
  'lucide/moon': ['Луна', 'ночь тёмная тема'],
  'lucide/cloud': ['Облако', 'погода'],
  'lucide/wifi': ['Wi-Fi', 'сеть интернет'],
  'lucide/battery-charging': ['Зарядка', 'батарея энергия'],
  'lucide/cpu': ['Процессор', 'чип железо'],
  'lucide/monitor': ['Монитор', 'экран компьютер'],
  'lucide/smartphone': ['Смартфон', 'телефон мобильный'],
  'lucide/tablet': ['Планшет', 'экран'],
  'lucide/headphones': ['Наушники', 'звук музыка'],
  'lucide/mic': ['Микрофон', 'голос запись'],
  'lucide/chart-bar': ['Диаграмма', 'статистика график'],
  'lucide/trending-up': ['Рост', 'прогресс тренд'],
  'lucide/coffee': ['Кофе', 'перерыв'],
  'lucide/sparkles': ['Искры', 'магия эффект новое'],
  'huge/smile': ['Улыбка', 'радость эмоция'],
  'lucide/thumbs-up': ['Нравится', 'одобрение лайк'],
  'lucide/thumbs-down': ['Не нравится', 'отказ'],
  'lucide/crown': ['Корона', 'король премиум'],
  'lucide/target': ['Цель', 'мишень точность'],
  'lucide/shield': ['Щит', 'защита'],
  'lucide/shield-check': ['Защищено', 'безопасность проверено'],
  'lucide/key': ['Ключ', 'доступ пароль'],
  'lucide/credit-card': ['Карта оплаты', 'банковская карта оплата'],
  'lucide/wallet': ['Кошелёк', 'деньги оплата'],
  'lucide/ticket': ['Билет', 'вход пропуск'],
  'lucide/truck': ['Доставка', 'грузовик перевозка'],
  'lucide/package': ['Посылка', 'коробка заказ'],
  'lucide/box': ['Коробка', 'упаковка'],
  'lucide/printer': ['Принтер', 'печать'],
  'lucide/file': ['Файл', 'документ'],
  'lucide/folder': ['Папка', 'файлы'],
  'lucide/file-text': ['Текст документа', 'заметка'],
  'lucide/swords': ['Мечи', 'бой сражение битва'],
  'lucide/ghost': ['Призрак', 'привидение хеллоуин'],
  'lucide/brain': ['Мозг', 'разум идея'],
  'lucide/lightbulb': ['Лампочка', 'идея подсказка'],
  'lucide/send': ['Отправить', 'отправка письмо'],
  'lucide/mouse': ['Мышь', 'компьютер клик'],
  'lucide/keyboard': ['Клавиатура', 'ввод текста'],
  'lucide/party-popper': ['Хлопушка', 'праздник вечеринка'],
  'lucide/tent': ['Палатка', 'лагерь кемпинг'],
  'lucide/plane': ['Самолёт', 'перелёт полёт'],
  'lucide/car': ['Машина', 'авто транспорт'],
  'lucide/gauge': ['Датчик', 'скорость показатель'],
  'lucide/info': ['Информация', 'сведения'],
  'huge/help-circle': ['Вопрос', 'помощь FAQ'],
  'lucide/circle-alert': ['Внимание', 'предупреждение ошибка'],
  'lucide/loader': ['Загрузка', 'ожидание крутится'],
  'lucide/refresh-cw': ['Обновить', 'перезагрузка синхронизация'],
  'lucide/rotate-cw': ['Повернуть', 'поворот'],
  'lucide/repeat': ['Повтор', 'цикл'],
  'lucide/shuffle': ['Перемешать', 'случайно'],
  'lucide/maximize': ['Развернуть', 'размер площадь'],
  'lucide/minimize': ['Свернуть', 'уменьшить'],
  'lucide/zoom-in': ['Приблизить', 'увеличить'],
  'lucide/zoom-out': ['Отдалить', 'уменьшить'],
  'lucide/filter': ['Фильтр', 'отбор сортировка'],
  'lucide/menu': ['Меню', 'навигация'],
  'lucide/list': ['Список', 'пункты'],
  'lucide/handshake': ['Рукопожатие', 'договорённость партнёр'],
  'lucide/heart-handshake': ['Партнёрство', 'забота поддержка'],
  'lucide/building-2': ['Здание', 'офис компания'],
  'lucide/house': ['Дом', 'главная'],
  'lucide/school': ['Школа', 'обучение'],
  'lucide/graduation-cap': ['Диплом', 'учёба выпускник'],
  'lucide/scissors': ['Ножницы', 'вырезать'],
  'lucide/palette': ['Палитра', 'цвета дизайн'],
  'lucide/paintbrush': ['Кисть', 'рисование'],
  'lucide/dog': ['Собака', 'питомец'],
  'lucide/cat': ['Кот', 'питомец'],
  'lucide/fish': ['Рыба', 'вода'],
  'lucide/leaf': ['Лист', 'природа экология'],
  'lucide/sprout': ['Росток', 'рост новое'],
  'lucide/mountain': ['Гора', 'горы поход'],
  'lucide/droplet': ['Капля', 'вода'],
  'lucide/umbrella': ['Зонт', 'дождь'],
  'lucide/snowflake': ['Снежинка', 'зима холод'],
  'lucide/thermometer': ['Термометр', 'температура'],
  'lucide/rainbow': ['Радуга', 'цвета'],
  'lucide/wind': ['Ветер', 'воздух'],
  'lucide/bolt': ['Молния', 'энергия быстро'],
  'lucide/puzzle': ['Пазл', 'головоломка квест'],
  'lucide/dumbbell': ['Гантель', 'спорт тренировка'],
  'lucide/ruler': ['Линейка', 'размер замер'],
  'huge/apple': ['Яблоко', 'фрукт еда'],
  'lucide/cookie': ['Печенье', 'еда'],
  'lucide/hand': ['Рука', 'жест'],
  'lucide/megaphone': ['Мегафон', 'реклама объявление'],
  'lucide/radio': ['Радио', 'эфир'],
  'lucide/tv': ['Телевизор', 'экран'],
  'lucide/film': ['Кино', 'фильм'],
  'lucide/clapperboard': ['Съёмка', 'кино клапперборд'],
  'lucide/user-plus': ['Добавить пользователя', 'регистрация'],
  'lucide/log-in': ['Вход', 'войти'],
  'lucide/log-out': ['Выход', 'выйти'],
};

function kebabWords(stem) {
  return stem.split(/[-\s]+/).filter(Boolean);
}

export const ANIM_ICONS = Object.keys(ANIM_ICON_DATA)
  .sort()
  .map((name) => {
    const stem = name.slice(name.indexOf('/') + 1);
    const ru = RU[name];
    return ru
      ? { name, title: ru[0], keywords: ru[1].split(' ').concat(kebabWords(stem)) }
      : { name, title: stem, keywords: kebabWords(stem) };
  });

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const TRANSFORM_KEYS = ['x', 'y', 'rotate', 'scale', 'scaleX', 'scaleY'];

// Поза покоя: transform из значений покоя узла (как в runtime, но один раз, для разметки).
function restTransform(b) {
  if (!b || !TRANSFORM_KEYS.some((k) => k in b)) return '';
  const sx = 'scaleX' in b ? b.scaleX : 'scale' in b ? b.scale : 1;
  const sy = 'scaleY' in b ? b.scaleY : 'scale' in b ? b.scale : 1;
  return `translate(${b.x || 0}px,${b.y || 0}px) rotate(${b.rotate || 0}deg) scale(${sx},${sy})`;
}

function attrString(attrs) {
  return Object.keys(attrs)
    .map((k) => ` ${k}="${esc(attrs[k])}"`)
    .join('');
}

export function animIconHtml(name, opts = {}) {
  const size = num(opts.size, 24);
  const trigger = TRIGGERS.includes(opts.trigger) ? opts.trigger : 'hover';
  const hasItem = Object.prototype.hasOwnProperty.call(ANIM_ICON_DATA, name);
  if (!hasItem) {
    return `<span aria-hidden="true" style="display:inline-block;width:${size}px;height:${size}px;vertical-align:middle"></span>`;
  }
  const stroke = opts.stroke == null || opts.stroke === '' ? null : Number(opts.stroke);
  const anim = [];
  let counter = 0;

  function node(n, isRoot) {
    const idx = counter++;
    const attrs = { ...(n.a || {}) };
    if (isRoot) {
      attrs.width = size;
      attrs.height = size;
      attrs['aria-hidden'] = 'true';
      attrs.focusable = 'false';
      if (stroke != null && Number.isFinite(stroke)) attrs['stroke-width'] = stroke;
    }
    const styleParts = [];
    if (n.s) styleParts.push(n.s);
    if (isRoot) styleParts.push('display:block;overflow:visible');
    const b = n.b || {};
    const tr = restTransform(b);
    if (tr) styleParts.push(`transform:${tr}`);
    if ('strokeDashoffset' in b) styleParts.push(`stroke-dashoffset:${b.strokeDashoffset}px`);
    if ('strokeWidth' in b) styleParts.push(`stroke-width:${b.strokeWidth}px`);
    if (n.t && trigger !== 'none') anim.push({ i: idx, b, t: n.t });
    if (styleParts.length) attrs.style = styleParts.join(';');
    const kids = (n.c || []).map((c) => node(c, false)).join('');
    return kids ? `<${n.g}${attrString(attrs)}>${kids}</${n.g}>` : `<${n.g}${attrString(attrs)}/>`;
  }

  const svg = node(ANIM_ICON_DATA[name], true);
  const animAttr = anim.length && trigger !== 'none'
    ? ` data-ai-anim="${esc(JSON.stringify(anim))}"`
    : '';
  return (
    `<span class="ai-icon" data-ai-icon="${esc(name)}" data-ai-trigger="${trigger}"${animAttr}` +
    ` style="display:inline-block;width:${size}px;height:${size}px;line-height:0;vertical-align:middle;color:inherit">` +
    svg +
    `</span>`
  );
}

// Самодостаточная функция. Не ссылаться на импорты и внешние переменные: её вставляют строкой в выгрузку.
export function animIconsRuntime(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const TRANSFORM_KEYS = ['x', 'y', 'rotate', 'scale', 'scaleX', 'scaleY'];
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const list = Array.prototype.slice.call(root.querySelectorAll('[data-ai-icon]'));
  if (typeof root.matches === 'function' && root.matches('[data-ai-icon]')) list.unshift(root);

  function bez(c, t) {
    const x1 = c[0], y1 = c[1], x2 = c[2], y2 = c[3];
    let lo = 0, hi = 1, s = t, x = 0, i;
    for (i = 0; i < 30; i++) {
      x = 3 * (1 - s) * (1 - s) * s * x1 + 3 * (1 - s) * s * s * x2 + s * s * s;
      if (Math.abs(x - t) < 0.000001) break;
      if (x < t) lo = s; else hi = s;
      s = (lo + hi) / 2;
    }
    return 3 * (1 - s) * (1 - s) * s * y1 + 3 * (1 - s) * s * s * y2 + s * s * s;
  }

  function val(tr, time) {
    const v = tr.v, n = v.length;
    const local = time - (tr.dl || 0);
    const d = tr.d || 0;
    if (local < 0) return v[0];
    if (local >= d) return v[n - 1];
    const u = local / d;
    let j, f;
    if (tr.o) {
      j = 0;
      while (j < n - 2 && u >= tr.o[j + 1]) j++;
      f = (u - tr.o[j]) / ((tr.o[j + 1] - tr.o[j]) || 1);
    } else {
      const k = u * (n - 1);
      j = Math.min(Math.floor(k), n - 2);
      f = k - j;
    }
    const c = tr.e;
    if (c) {
      const cc = Array.isArray(c[0]) ? c[j] : c;
      if (cc) f = bez(cc, f);
    }
    return v[j] + (v[j + 1] - v[j]) * f;
  }

  function frames(p) {
    const span = p.span;
    const count = Math.max(2, Math.min(240, Math.ceil(span * 60) + 1));
    const hasT = p.tracks.some((t) => TRANSFORM_KEYS.indexOf(t.p) !== -1);
    // точки выборки: равномерные и границы сегментов с заданными долями времени (скачки не сглаживаются)
    let times = [];
    for (let k = 0; k < count; k++) times.push((span * k) / (count - 1));
    p.tracks.forEach((t) => {
      if (t.o) t.o.forEach((o) => times.push((t.dl || 0) + o * (t.d || 0)));
    });
    times = times
      .filter((x) => x >= 0 && x <= span)
      .sort((a, b) => a - b)
      .filter((x, i, arr) => i === 0 || x - arr[i - 1] > 0.000001);
    const out = [];
    times.forEach((time) => {
      const st = { x: 0, y: 0, rotate: 0, scale: 1 };
      Object.keys(p.base).forEach((key) => { st[key] = p.base[key]; });
      p.tracks.forEach((t) => { st[t.p] = val(t, time); });
      const f = { offset: time / span };
      if (hasT) {
        const sx = st.scaleX !== undefined ? st.scaleX : st.scale;
        const sy = st.scaleY !== undefined ? st.scaleY : st.scale;
        f.transform = 'translate(' + st.x + 'px,' + st.y + 'px) rotate(' + st.rotate + 'deg) scale(' + sx + ',' + sy + ')';
      }
      p.tracks.forEach((t) => {
        if (TRANSFORM_KEYS.indexOf(t.p) !== -1) return;
        const unit = t.p === 'opacity' ? '' : 'px';
        f[t.p] = st[t.p] + unit;
      });
      out.push(f);
    });
    return out;
  }

  function setup(el) {
    if (el.getAttribute('data-ai-ready') === '1') return;
    el.setAttribute('data-ai-ready', '1');
    const svg = el.querySelector('svg');
    const trigger = el.getAttribute('data-ai-trigger') || 'none';
    const raw = el.getAttribute('data-ai-anim');
    if (!svg || !raw || reduce || trigger === 'none') return;
    let items;
    try { items = JSON.parse(raw); } catch (e) { return; }
    const nodes = [svg].concat(Array.prototype.slice.call(svg.querySelectorAll('*')));
    const plans = [];
    items.forEach((it) => {
      const node = nodes[it.i];
      if (!node || !it.t || !it.t.length) return;
      let span = 0;
      it.t.forEach((t) => { span = Math.max(span, (t.dl || 0) + (t.d || 0)); });
      plans.push({ node: node, base: it.b || {}, tracks: it.t, span: span || 0.3, frames: null });
    });
    if (!plans.length) return;

    let anims = [];
    function play(fill) {
      stop();
      plans.forEach((p) => {
        if (!p.frames) p.frames = frames(p);
        anims.push(p.node.animate(p.frames, { duration: p.span * 1000, fill: fill, easing: 'linear' }));
      });
    }
    function stop() {
      anims.forEach((a) => { try { a.cancel(); } catch (e) { /* уже снята */ } });
      anims = [];
    }
    const maxSpan = plans.reduce((m, p) => Math.max(m, p.span), 0);

    if (trigger === 'hover') {
      const host = (typeof el.closest === 'function' && el.closest('[data-ai-host]')) || el;
      host.addEventListener('mouseenter', () => play('forwards'));
      host.addEventListener('mouseleave', stop);
      return;
    }
    if (trigger === 'view') {
      if (typeof IntersectionObserver !== 'function') { play('forwards'); return; }
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          play('forwards');
          io.disconnect();
        }
      }, { threshold: 0.3 });
      io.observe(el);
      return;
    }
    if (trigger === 'loop') {
      let visible = typeof IntersectionObserver !== 'function';
      let running = false;
      function tick() {
        if (!el.isConnected) { running = false; return; }
        if (!visible) { running = false; return; }
        play('none');
        setTimeout(tick, maxSpan * 1000 + 1200);
      }
      function start() {
        if (running) return;
        running = true;
        tick();
      }
      if (typeof IntersectionObserver !== 'function') { start(); return; }
      const io = new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) start();
      }, { threshold: 0.3 });
      io.observe(el);
    }
  }

  list.forEach(setup);
}
