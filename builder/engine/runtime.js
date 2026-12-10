// Поведение готового сайта. Этот файл — источник для выгрузки: функция siteMain ниже
// переводится в строку через toString() и вставляется в страницу, поэтому она самодостаточна
// (без импортов и без замыканий на модуль). Поведения блоков передаются объектом B.

import { animInstallSource } from './icons.js';

// Строка для <script>: { имя: функция } из паков + основной код. mode: 'edit' | 'preview' | 'export'.
// anim: строка запуска анимированных значков. Если не задана — берётся animInstallSource, пока данные значков
// загружены (так общий site.js выгрузки тоже запускает анимации); пустая строка — без значков.
export function runtimeSource(behaviors = {}, { mode = 'preview', anim } = {}) {
  const animSrc = anim !== undefined ? anim : animInstallSource({ observe: mode === 'edit' });
  const entries = [];
  for (const [name, fn] of Object.entries(behaviors)) {
    if (typeof fn !== 'function') continue;
    const src = fn.toString();
    // метод-сокращение «имя(root) {…}» превращаем в выражение-функцию
    let expr;
    if (/^(function|async function|\(|class|async\s*\()/.test(src)) expr = src;
    else if (/^async\s+/.test(src)) expr = 'async function ' + src.replace(/^async\s+/, '');
    else expr = 'function ' + src;
    try {
      new Function('return (' + expr + ');'); // проверка синтаксиса до вставки в страницу
      entries.push(JSON.stringify(name) + ': ' + expr);
    } catch (e) {
      console.warn(`[runtime] поведение «${name}» пропущено: ${e.message}`);
    }
  }
  const B = '{' + entries.join(',\n') + '}';
  return '(function(){\n var B = ' + B + ';\n (' + siteMain.toString() + ')(B, ' + JSON.stringify(mode) + ');\n' +
    (animSrc ? ' ' + animSrc + '\n' : '') + '})();';
}

// Основной код сайта. Вызывается один раз: (behaviors, mode).
export function siteMain(B, M) {
  var doc = document;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  doc.documentElement.classList.add('js');

  function meta(name) {
    var m = doc.querySelector('meta[name="' + name + '"]');
    return m ? m.getAttribute('content') || '' : '';
  }

  function reveal() {
    var els = doc.querySelectorAll('[data-anim]');
    // в режиме edit блоки видны сразу (это же правило есть в site.css для блоков, вставленных позже)
    if (M === 'edit' || reduced || !('IntersectionObserver' in window)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add('is-in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  // Адрес папки shared: на холсте абсолютный, в выгрузке относительный ('shared/') — приводим к абсолютному.
  var SHARED = new URL(meta('astro-shared') || '../shared/', doc.baseURI).href;
  function sharedUrl(path) {
    return new URL(String(path || '').replace(/^(\.\.\/|\.\/)?shared\//, ''), SHARED).href;
  }
  // Второй аргумент поведений: api = { mode, shared(путь), load(путь) }.
  // load('../shared/hero3d.js') — динамический import модуля из shared в любом режиме.
  var API = {
    mode: M,
    reduced: reduced,
    shared: sharedUrl,
    load: function (path) { return import(sharedUrl(path)); },
  };

  function plate(host, text) {
    var p = doc.createElement('p');
    p.className = 'blk--error';
    p.setAttribute('role', 'alert');
    p.textContent = text;
    host.appendChild(p);
  }

  function runBehaviors() {
    var els = doc.querySelectorAll('[data-rt]');
    for (var i = 0; i < els.length; i++) {
      var names = els[i].getAttribute('data-rt').split(/\s+/);
      for (var k = 0; k < names.length; k++) {
        var fn = B[names[k]];
        if (typeof fn !== 'function') continue;
        try {
          var r = fn(els[i], API);
          if (r && typeof r.catch === 'function') r.catch(function (e) { console.error('[поведение] ' + (e && e.message)); });
        } catch (e) { console.error('[поведение ' + names[k] + '] ' + e.message); }
      }
    }
  }

  // Модульные скрипты блоков (ctx.module): <script type="astro/module">. Код получает root,
  // пути ../shared/ заменяются на адрес shared, ошибка показывается плашкой внутри блока.
  function runModules() {
    var list = doc.querySelectorAll('script[type="astro/module"]');
    for (var i = 0; i < list.length; i++) (function (s) {
      var sec = s.closest('[data-block]') || doc.body;
      var sel = s.getAttribute('data-root') || '';
      var label = s.getAttribute('data-label') || 'Ошибка в коде';
      var host = (sel && sec.querySelector(sel)) || sec;
      var key = '__astroRoot' + Math.random().toString(36).slice(2);
      window[key] = host;
      var code = s.textContent.replace(/(["'`])(?:\.\.\/|\.\/)?shared\//g, function (m, q) { return q + SHARED; });
      var src = 'const root = window[' + JSON.stringify(key) + '];\n' + code;
      var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      import(url).catch(function (e) {
        console.error('[' + label + '] ' + (e && e.message));
        plate(host === sec ? sec : host.parentNode || sec, label + ': ' + (e && e.message ? e.message : e));
      }).then(function () { URL.revokeObjectURL(url); });
    })(list[i]);
  }

  function openPopup(name) {
    var el = doc.querySelector('[data-popup="' + name.replace(/"/g, '') + '"]');
    if (!el) return;
    el.hidden = false;
    el.classList.add('is-open');
    var focusable = el.querySelector('button, a, input, textarea');
    if (focusable) focusable.focus();
  }

  function closePopups() {
    var open = doc.querySelectorAll('[data-popup].is-open');
    for (var i = 0; i < open.length; i++) {
      open[i].classList.remove('is-open');
      open[i].hidden = true;
    }
  }

  function scrollToId(id) {
    var t = doc.getElementById(id);
    if (!t) return false;
    t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    // на холсте редактора страница живёт в srcdoc: там адрес менять нельзя, и это не ошибка
    if (history.replaceState && location.protocol !== 'about:') {
      try { history.replaceState(null, '', '#' + id); } catch (e) { /* адрес не меняем */ }
    }
    return true;
  }

  function setStatus(form, text, ok) {
    var box = form.querySelector('[data-form-status]');
    if (!box) {
      box = doc.createElement('p');
      box.setAttribute('data-form-status', '');
      box.className = 'form-status';
      box.setAttribute('role', 'status');
      form.appendChild(box);
    }
    box.textContent = text;
    box.setAttribute('data-ok', ok ? '1' : '0');
  }

  function formText(data) {
    return Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
  }

  function sendForm(form) {
    var target = meta('astro-form-action').trim();
    var btn = form.querySelector('button[type="submit"], button:not([type])');
    var data = {};
    var fd = new FormData(form);
    fd.forEach(function (v, k) {
      if (typeof v === 'string') data[k] = v;
    });
    var text = formText(data);
    var subject = 'Заявка с сайта';
    if (!target) {
      setStatus(form, 'Адрес для заявок не настроен. Позвоните по телефону или напишите в Telegram.', false);
      return;
    }
    if (/^mailto:/i.test(target)) {
      location.href = target + (target.indexOf('?') < 0 ? '?' : '&') + 'subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      setStatus(form, 'Откроется почтовая программа с текстом заявки. Если она не открылась, напишите на указанный адрес.', true);
      return;
    }
    if (/^(https?:\/\/)?(t\.me|telegram\.me|telegram\.dog)\//i.test(target) || /^tg:/i.test(target)) {
      var tgUrl = target;
      var done = function () {
        window.open(tgUrl, '_blank', 'noopener');
        setStatus(form, 'Текст заявки скопирован. Вставьте его в переписку в Телеграм и отправьте.', true);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        done();
      }
      return;
    }
    if (btn) btn.disabled = true;
    setStatus(form, 'Отправляем заявку', true);
    fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.assign({ page: location.href }, data)),
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.reset();
      setStatus(form, 'Спасибо, заявка отправлена. Мы свяжемся с вами.', true);
    }).catch(function () {
      setStatus(form, 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните по телефону.', false);
    }).then(function () {
      if (btn) btn.disabled = false;
    });
  }

  function ready() {
    reveal();
    runBehaviors();
    runModules();

    doc.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) {
        // клик по фону попапа закрывает его
        if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-popup')) closePopups();
        return;
      }
      var href = a.getAttribute('href') || '';
      if (href.indexOf('#popup:') === 0) {
        ev.preventDefault();
        openPopup(href.slice(7));
        return;
      }
      if (href.charAt(0) === '#' && href.length > 1) {
        if (scrollToId(href.slice(1))) ev.preventDefault();
      }
    });

    doc.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('[data-popup-close]')) closePopups();
    });

    doc.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closePopups();
    });

    doc.addEventListener('submit', function (ev) {
      var f = ev.target;
      if (!f || !f.matches || !f.matches('form[data-form]')) return;
      ev.preventDefault();
      if (M === 'edit') return;
      sendForm(f);
    });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready);
  else ready();
}
