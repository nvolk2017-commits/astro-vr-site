// Готовые сцены для блока «Сцена с кодом» (misc.scene). Это не пак блоков: файл не регистрируется в движке.
// Скопируйте нужную сцену в блок: поля html, css, js и minHeight. Тексты, картинки и скорость — см. комментарии в js.
// Договор: код ищет элементы только от root; пути '../shared/…' в кавычках движок переводит сам;
// GSAP берём из ../shared/vendor/gsap/ (только в этом блоке, см. vendor/gsap/LICENSE.txt);
// gsap.matchMedia: обычный режим — с анимацией, «меньше движения» и сенсорный экран — статичный вид без потери текста.
// Контент взят из ../shared/data.js, картинки — из ../shared/img. Цвета — только переменные темы.

const pinHero = {
  id: 'pin-hero',
  name: 'Закреплённая сцена с героем',
  description: 'Блок закрепляется на экране на время прокрутки, герой поворачивается, текст проявляется.',
  minHeight: 640,
  html: `<div class="sc-pin">
  <div class="sc-pin__stage">
    <img class="sc-pin__hero" src="../shared/img/m-cat-front.webp" alt="Кошка-герой ASTRO VR">
    <div class="sc-pin__text">
      <p class="t-eyebrow">ASTRO VR</p>
      <h2 class="t-h2 sc-pin__title">Играем там, где удобно вам</h2>
      <p class="t-lead">Выездной VR на праздники и мероприятия в Москве. Привозим автономные шлемы, за 15 минут собираем игровую зону и ведём игры с оператором.</p>
    </div>
  </div>
</div>`,
  css: `.sc-pin { position: relative; }
.sc-pin__stage { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: center; min-height: 480px; padding: 48px 24px; box-sizing: border-box; }
.sc-pin__hero { display: block; width: auto; max-width: 100%; height: min(420px, 60vh); margin: 0 auto; object-fit: contain; transform-origin: 50% 80%; will-change: transform; }
.sc-pin__title { font-family: var(--font-head); color: var(--c-ink); margin: 16px 0; }
.sc-pin__text { color: var(--c-ink); }
.sc-pin__text .t-lead { color: var(--c-soft); }
@media (max-width: 767px) {
  .sc-pin__stage { grid-template-columns: minmax(0, 1fr); gap: 24px; min-height: 0; padding: 32px 16px; }
  .sc-pin__hero { height: min(300px, 50vh); }
}`,
  js: `// Закреплённая сцена. Текст и картинка героя — в html (src="../shared/img/m-cat-front.webp").
// Другие герои: m-bunny-front.webp, m-alien-front.webp, m-octopus-front.webp (папка ../shared/img).
// Скорость: end (длина прокрутки, сейчас +=150%), scrub (отставание поворота от колеса).
import { gsap } from '../shared/vendor/gsap/index.js';
import { ScrollTrigger } from '../shared/vendor/gsap/ScrollTrigger.js';
gsap.registerPlugin(ScrollTrigger);

const section = root.querySelector('.sc-pin');
const stage = root.querySelector('.sc-pin__stage');
const hero = root.querySelector('.sc-pin__hero');
const text = root.querySelector('.sc-pin__text');

const mm = gsap.matchMedia();

// Обычный режим: блок закреплён, пока идёт прокрутка; герой поворачивается и сдвигается.
mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
  if (!section || !stage) return;
  const tl = gsap.timeline({
    scrollTrigger: { trigger: section, start: 'top top', end: '+=150%', pin: stage, scrub: 0.6 },
  });
  if (hero) tl.fromTo(hero, { rotation: -12, xPercent: -12 }, { rotation: 8, xPercent: 12, ease: 'none' }, 0);
  if (text) tl.fromTo(text, { opacity: 0.45, y: 32 }, { opacity: 1, y: 0, ease: 'none' }, 0);
});

// «Меньше движения» и сенсорный экран: без закрепления и поворота, всё видно сразу.
mm.add('(prefers-reduced-motion: reduce), (hover: none)', () => {});
`,
};

const splitTitle = {
  id: 'split-title',
  name: 'Заголовок по буквам',
  description: 'Заголовок появляется по буквам (SplitText), когда доходит до экрана; подзаголовок выезжает следом.',
  minHeight: 320,
  html: `<div class="sc-split">
  <p class="t-eyebrow">ASTRO VR</p>
  <h2 class="t-h1 sc-split__title">Играем там, где удобно вам</h2>
  <p class="t-lead sc-split__lead">Выездной VR на праздники и мероприятия в Москве. Привозим автономные шлемы, за 15 минут собираем игровую зону и ведём игры с оператором.</p>
</div>`,
  css: `.sc-split { display: grid; gap: 16px; max-width: 880px; margin: 0 auto; padding: 64px 24px; box-sizing: border-box; }
.sc-split__title { font-family: var(--font-head); color: var(--c-ink); font-size: clamp(36px, 6vw, 72px); line-height: 1.05; margin: 0; text-wrap: balance; }
.sc-split__lead { color: var(--c-soft); margin: 0; }
@media (max-width: 767px) { .sc-split { padding: 40px 16px; } }`,
  js: `// Заголовок по буквам. Текст правьте в html (h2 с классом sc-split__title).
// Скорость: duration (длина одной буквы) и stagger (пауза между буквами) ниже.
import { gsap } from '../shared/vendor/gsap/index.js';
import { ScrollTrigger } from '../shared/vendor/gsap/ScrollTrigger.js';
import { SplitText } from '../shared/vendor/gsap/SplitText.js';
gsap.registerPlugin(ScrollTrigger, SplitText);

const title = root.querySelector('.sc-split__title');
const lead = root.querySelector('.sc-split__lead');

const mm = gsap.matchMedia();

// Обычный режим: SplitText режет заголовок на слова и буквы, mask прячет буквы до их появления.
mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
  if (!title) return;
  const split = SplitText.create(title, { type: 'words,chars', mask: 'chars' });
  gsap.from(split.chars, {
    yPercent: 110, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.025,
    scrollTrigger: { trigger: title, start: 'top 85%', once: true },
  });
  if (lead) {
    gsap.from(lead, {
      y: 24, opacity: 0, duration: 0.8, delay: 0.3, ease: 'power2.out',
      scrollTrigger: { trigger: lead, start: 'top 90%', once: true },
    });
  }
});

// «Меньше движения» и сенсорный экран: заголовок стоит целиком, без разбиения на буквы.
mm.add('(prefers-reduced-motion: reduce), (hover: none)', () => {});
`,
};

const stripGames = {
  id: 'strip-games',
  name: 'Горизонтальная лента игр',
  description: 'Миры ASTRO Games едут горизонтально, пока блок закреплён на экране. На сенсорном экране лента листается пальцем.',
  minHeight: 520,
  html: `<div class="sc-strip">
  <div class="sc-strip__head">
    <p class="t-eyebrow">ASTRO Games</p>
    <h2 class="t-h2 sc-strip__title">Шесть миров для VR-арены</h2>
    <p class="t-lead">Наши собственные игры для арены. Вся компания играет одновременно в одном зале, оператор ведёт раунды с планшета.</p>
  </div>
  <div class="sc-strip__wrap">
    <div class="sc-strip__track">
      <article class="sc-strip__card">
        <img src="../shared/img/ag-w1.webp" alt="Мир «Богатырская застава»" loading="lazy">
        <h3 class="t-h4">Богатырская застава</h3>
        <p class="t-small">Кооперативный боевик</p>
      </article>
      <article class="sc-strip__card">
        <img src="../shared/img/ag-w2.webp" alt="Мир «Тайны Новогодней Звезды»" loading="lazy">
        <h3 class="t-h4">Тайны Новогодней Звезды</h3>
        <p class="t-small">Праздничный турнир</p>
      </article>
      <article class="sc-strip__card">
        <img src="../shared/img/ag-w3.webp" alt="Мир «Нашествие зомби»" loading="lazy">
        <h3 class="t-h4">Нашествие зомби</h3>
        <p class="t-small">Кооперативная оборона</p>
      </article>
      <article class="sc-strip__card">
        <img src="../shared/img/ag-w4.webp" alt="Мир «ASTRO: Контакт»" loading="lazy">
        <h3 class="t-h4">ASTRO: Контакт</h3>
        <p class="t-small">Тактический шутер</p>
      </article>
      <article class="sc-strip__card">
        <img src="../shared/img/ag-w5.webp" alt="Мир «ASTRO: Лишний»" loading="lazy">
        <h3 class="t-h4">ASTRO: Лишний</h3>
        <p class="t-small">Хоррор-квест</p>
      </article>
      <article class="sc-strip__card">
        <img src="../shared/img/ag-w6.webp" alt="Мир «Галактические каникулы»" loading="lazy">
        <h3 class="t-h4">Галактические каникулы</h3>
        <p class="t-small">Семейные мини-игры</p>
      </article>
    </div>
  </div>
</div>`,
  css: `.sc-strip { display: grid; gap: 32px; padding: 48px 0; }
.sc-strip__head { display: grid; gap: 12px; max-width: 880px; padding: 0 24px; }
.sc-strip__title { font-family: var(--font-head); color: var(--c-ink); margin: 0; }
.sc-strip__head .t-lead { color: var(--c-soft); margin: 0; }
.sc-strip__wrap { overflow-x: auto; overscroll-behavior-x: contain; }
.sc-strip__track { display: flex; gap: 16px; width: max-content; padding: 8px 24px; box-sizing: border-box; will-change: transform; }
.sc-strip__card { flex: 0 0 auto; width: min(360px, 78vw); display: grid; gap: 8px; padding: 16px; box-sizing: border-box; background: var(--c-surface); border: 1px solid var(--c-line); border-radius: var(--radius); }
.sc-strip__card img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: var(--radius); }
.sc-strip__card h3 { margin: 4px 0 0; color: var(--c-ink); }
.sc-strip__card p { margin: 0; color: var(--c-soft); }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .sc-strip__wrap { overflow: hidden; }
}`,
  js: `// Горизонтальная лента. Миры, подписи и картинки — в html (src="../shared/img/…": путь пишите целиком,
// тогда при выгрузке файл попадёт в архив).
// Скорость: scrub (отставание ленты от прокрутки) ниже.
import { gsap } from '../shared/vendor/gsap/index.js';
import { ScrollTrigger } from '../shared/vendor/gsap/ScrollTrigger.js';
gsap.registerPlugin(ScrollTrigger);

const strip = root.querySelector('.sc-strip');
const wrap = root.querySelector('.sc-strip__wrap');
const track = root.querySelector('.sc-strip__track');

const mm = gsap.matchMedia();

// Обычный режим: блок закрепляется целиком (заголовок и лента, по центру экрана), лента едет влево,
// пока идёт прокрутка страницы. Закреплять одну ленту нельзя: она прилипает к верху, под ней пустой экран.
mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
  if (!strip || !wrap || !track) return;
  const dist = () => Math.max(0, track.scrollWidth - wrap.clientWidth);
  gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: strip, pin: strip, scrub: 0.6,
      start: () => (strip.offsetHeight < window.innerHeight ? 'center center' : 'top top'),
      end: () => '+=' + dist(), invalidateOnRefresh: true,
    },
  });
});

// «Меньше движения» и сенсорный экран: лента обычная, её листают пальцем или прокруткой.
mm.add('(prefers-reduced-motion: reduce), (hover: none)', () => {});
`,
};

const parallaxCover = {
  id: 'parallax-cover',
  name: 'Параллакс обложки',
  description: 'Фото в обложке движется медленнее прокрутки, текст движется в другую сторону.',
  minHeight: 560,
  html: `<div class="sc-cover">
  <div class="sc-cover__bg">
    <img class="sc-cover__img" src="../shared/img/lobby.webp" alt="Игровая зона ASTRO VR">
  </div>
  <div class="sc-cover__veil"></div>
  <div class="sc-cover__text">
    <p class="t-eyebrow">ASTRO VR</p>
    <h2 class="t-h1 sc-cover__title">Играем там, где удобно вам</h2>
    <p class="t-lead">Выездной VR на праздники и мероприятия в Москве.</p>
  </div>
</div>`,
  css: `.sc-cover { position: relative; display: grid; align-items: end; min-height: 560px; overflow: hidden; border-radius: var(--radius); background: var(--c-surface); }
.sc-cover__bg { position: absolute; left: 0; right: 0; top: -12%; bottom: -12%; }
.sc-cover__img { display: block; width: 100%; height: 100%; object-fit: cover; }
.sc-cover__veil { position: absolute; inset: 0; background: linear-gradient(to top, var(--c-bg) 0%, transparent 60%); }
.sc-cover__text { position: relative; display: grid; gap: 12px; max-width: 760px; padding: 48px 24px; box-sizing: border-box; color: var(--c-ink); }
.sc-cover__title { font-family: var(--font-head); color: var(--c-ink); margin: 0; }
.sc-cover__text .t-lead { color: var(--c-soft); margin: 0; }
@media (max-width: 767px) { .sc-cover { min-height: 480px; } .sc-cover__text { padding: 32px 16px; } }`,
  js: `// Параллакс обложки. Картинка — src в html (путь ../shared/img/… целиком). Текст — класс sc-cover__text.
// Сила сдвига: yPercent фото (сейчас -8 и 8) и y текста (48 и -24). Больше число — сильнее движение.
import { gsap } from '../shared/vendor/gsap/index.js';
import { ScrollTrigger } from '../shared/vendor/gsap/ScrollTrigger.js';
gsap.registerPlugin(ScrollTrigger);

const cover = root.querySelector('.sc-cover');
const bg = root.querySelector('.sc-cover__bg');
const text = root.querySelector('.sc-cover__text');

const range = () => ({ trigger: cover, start: 'top bottom', end: 'bottom top', scrub: true });

const mm = gsap.matchMedia();

// Обычный режим: фото и текст двигаются с разной скоростью, пока обложка в зоне экрана.
mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
  if (!cover) return;
  if (bg) gsap.fromTo(bg, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: range() });
  if (text) gsap.fromTo(text, { y: 48 }, { y: -24, ease: 'none', scrollTrigger: range() });
});

// «Меньше движения» и сенсорный экран: обложка стоит на месте, текст виден целиком.
mm.add('(prefers-reduced-motion: reduce), (hover: none)', () => {});
`,
};

const tariffsCascade = {
  id: 'tariffs-cascade',
  name: 'Тарифы каскадом',
  description: 'Три корпоративных тарифа появляются каскадом, когда блок доходит до экрана.',
  minHeight: 360,
  html: `<div class="sc-tariffs">
  <p class="t-eyebrow">Корпоративы</p>
  <h2 class="t-h2 sc-tariffs__title">Тарифы для корпоративов</h2>
  <div class="sc-tariffs__grid">
    <article class="sc-tariffs__card">
      <h3 class="t-h3">ASTRO Start</h3>
      <p class="sc-tariffs__price">от 59&nbsp;900&nbsp;₽</p>
      <p class="t-small sc-tariffs__tag">Для небольших корпоративов до 50 гостей</p>
      <ul class="sc-tariffs__list">
        <li>1 игровая зона</li>
        <li>Более 30 игровых сценариев</li>
        <li>До 40 участников в час</li>
        <li>Монтаж за 15 минут</li>
      </ul>
    </article>
    <article class="sc-tariffs__card sc-tariffs__card--hit">
      <span class="sc-tariffs__badge">Хит</span>
      <h3 class="t-h3">ASTRO Max</h3>
      <p class="sc-tariffs__price">от 109&nbsp;900&nbsp;₽</p>
      <p class="t-small sc-tariffs__tag">Две игровые зоны одновременно</p>
      <ul class="sc-tariffs__list">
        <li>2 игровые зоны</li>
        <li>Командные турниры и соревнования</li>
        <li>До 80 участников в час</li>
        <li>Больше гостей без очередей</li>
      </ul>
    </article>
    <article class="sc-tariffs__card">
      <h3 class="t-h3">ASTRO Grand</h3>
      <p class="sc-tariffs__price">от 149&nbsp;900&nbsp;₽</p>
      <p class="t-small sc-tariffs__tag">Для крупных мероприятий и фестивалей</p>
      <ul class="sc-tariffs__list">
        <li>3 игровые зоны</li>
        <li>Индивидуальная конфигурация площадки</li>
        <li>Интеграция в сценарий мероприятия</li>
        <li>Разделение потоков гостей</li>
      </ul>
    </article>
  </div>
  <p class="t-small sc-tariffs__note">Минимум 2 часа.</p>
</div>`,
  css: `.sc-tariffs { display: grid; gap: 24px; padding: 48px 24px; box-sizing: border-box; }
.sc-tariffs__title { font-family: var(--font-head); color: var(--c-ink); margin: 0; }
.sc-tariffs__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.sc-tariffs__card { position: relative; display: grid; gap: 12px; align-content: start; padding: 24px; box-sizing: border-box; background: var(--c-surface); border: 1px solid var(--c-line); border-radius: var(--radius); }
.sc-tariffs__card--hit { border-color: var(--c-accent); }
.sc-tariffs__card h3 { margin: 0; color: var(--c-ink); }
.sc-tariffs__price { margin: 0; font-family: var(--font-head); font-size: clamp(24px, 2.6vw, 32px); color: var(--c-ink); }
.sc-tariffs__tag, .sc-tariffs__note { margin: 0; color: var(--c-soft); }
.sc-tariffs__list { display: grid; gap: 8px; margin: 0; padding-left: 20px; color: var(--c-ink); }
.sc-tariffs__badge { position: absolute; top: 16px; right: 16px; padding: 4px 8px; border-radius: var(--radius); background: var(--c-accent); color: var(--c-on-accent); font-size: 13px; line-height: 20px; }
@media (max-width: 1199px) { .sc-tariffs__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 767px) { .sc-tariffs { padding: 32px 16px; } .sc-tariffs__grid { grid-template-columns: minmax(0, 1fr); } }`,
  js: `// Тарифы каскадом. Цены, названия и пункты — в html; правьте там. Скорость: duration и stagger ниже.
// Тарифы берутся из ../shared/data.js (TARIFFS.corporate); при смене цены поправьте текст в html.
import { gsap } from '../shared/vendor/gsap/index.js';
import { ScrollTrigger } from '../shared/vendor/gsap/ScrollTrigger.js';
gsap.registerPlugin(ScrollTrigger);

const grid = root.querySelector('.sc-tariffs__grid');
const cards = root.querySelectorAll('.sc-tariffs__card');

const mm = gsap.matchMedia();

// Обычный режим: карточки выезжают снизу одна за другой.
mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
  if (!grid || !cards.length) return;
  gsap.from(cards, {
    y: 48, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.15,
    scrollTrigger: { trigger: grid, start: 'top 80%', once: true },
  });
});

// «Меньше движения» и сенсорный экран: карточки видны сразу.
mm.add('(prefers-reduced-motion: reduce), (hover: none)', () => {});
`,
};

const factsCounters = {
  id: 'facts-counters',
  name: 'Счётчики фактов',
  description: 'Цифры о выезде считаются от нуля, когда блок появляется на экране.',
  minHeight: 280,
  html: `<div class="sc-count">
  <h2 class="t-h2 sc-count__title">Коротко о выезде</h2>
  <div class="sc-count__grid">
    <div class="sc-count__item">
      <p class="sc-count__value"><span>от </span><b data-count="4">4</b><span> м²</span></p>
      <p class="t-small sc-count__label">хватит для игры</p>
    </div>
    <div class="sc-count__item">
      <p class="sc-count__value"><b data-count="6">6</b><span>+</span></p>
      <p class="t-small sc-count__label">игры для всех возрастов</p>
    </div>
    <div class="sc-count__item">
      <p class="sc-count__value"><b data-count="15">15</b><span> минут</span></p>
      <p class="t-small sc-count__label">на монтаж зоны</p>
    </div>
    <div class="sc-count__item">
      <p class="sc-count__value"><span>до </span><b data-count="30">30</b></p>
      <p class="t-small sc-count__label">игроков на арене в ASTRO Games</p>
    </div>
  </div>
</div>`,
  css: `.sc-count { display: grid; gap: 24px; padding: 48px 24px; box-sizing: border-box; }
.sc-count__title { font-family: var(--font-head); color: var(--c-ink); margin: 0; }
.sc-count__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.sc-count__item { display: grid; gap: 8px; align-content: start; padding: 24px; box-sizing: border-box; background: var(--c-surface); border: 1px solid var(--c-line); border-radius: var(--radius); }
.sc-count__value { margin: 0; font-family: var(--font-head); font-size: clamp(24px, 2.4vw, 36px); line-height: 1.1; color: var(--c-ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sc-count__value b { font-weight: inherit; color: var(--c-accent); }
.sc-count__label { margin: 0; color: var(--c-soft); }
@media (max-width: 1199px) { .sc-count__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 767px) { .sc-count { padding: 32px 16px; } .sc-count__value { font-size: 32px; } }`,
  js: `// Счётчики фактов. Итоговые числа — в атрибуте data-count (html), подписи правьте там же.
// Скорость: duration (сейчас 1.8 с) ниже.
import { gsap } from '../shared/vendor/gsap/index.js';
import { ScrollTrigger } from '../shared/vendor/gsap/ScrollTrigger.js';
gsap.registerPlugin(ScrollTrigger);

const counters = root.querySelectorAll('[data-count]');

const mm = gsap.matchMedia();

// Обычный режим: число начинается с нуля и растёт до data-count, когда блок виден.
mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
  counters.forEach((el) => {
    const to = Number(el.dataset.count) || 0;
    const obj = { v: 0 };
    el.textContent = '0';
    gsap.to(obj, {
      v: to,
      duration: 1.8,
      ease: 'power2.out',
      onUpdate() { el.textContent = String(Math.round(obj.v)); },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
});

// «Меньше движения» и сенсорный экран: сразу итоговые числа из html.
mm.add('(prefers-reduced-motion: reduce), (hover: none)', () => {});
`,
};

const flipFilter = {
  id: 'flip-filter',
  name: 'Игры по меткам (Flip)',
  description: 'Нажмите жанр: подходящие игры встают в начало сетки, остальные плавно уезжают назад (Flip).',
  minHeight: 480,
  html: `<div class="sc-flip">
  <div class="sc-flip__head">
    <p class="t-eyebrow">VR-игры</p>
    <h2 class="t-h2 sc-flip__title">Известные VR-хиты</h2>
    <p class="t-lead">Кроме своих игр привозим известные VR-хиты. На празднике оператор подбирает игру под возраст и настроение гостей.</p>
  </div>
  <div class="sc-flip__tags" role="group" aria-label="Жанры">
    <button type="button" class="sc-flip__tag is-on" data-tag="" aria-pressed="true">Все</button>
    <button type="button" class="sc-flip__tag" data-tag="Ритм" aria-pressed="false">Ритм</button>
    <button type="button" class="sc-flip__tag" data-tag="Аркада" aria-pressed="false">Аркада</button>
    <button type="button" class="sc-flip__tag" data-tag="Экшен" aria-pressed="false">Экшен</button>
    <button type="button" class="sc-flip__tag" data-tag="Комедия" aria-pressed="false">Комедия</button>
    <button type="button" class="sc-flip__tag" data-tag="Стрельба из лука" aria-pressed="false">Стрельба из лука</button>
    <button type="button" class="sc-flip__tag" data-tag="Зомби-шутер" aria-pressed="false">Зомби-шутер</button>
    <button type="button" class="sc-flip__tag" data-tag="Аттракцион" aria-pressed="false">Аттракцион</button>
    <button type="button" class="sc-flip__tag" data-tag="Бокс" aria-pressed="false">Бокс</button>
    <button type="button" class="sc-flip__tag" data-tag="Спорт" aria-pressed="false">Спорт</button>
  </div>
  <ul class="sc-flip__grid">
    <li class="sc-flip__card" data-tag="Ритм"><b>Beat Saber</b><span>Ритм</span></li>
    <li class="sc-flip__card" data-tag="Аркада"><b>Fruit Ninja VR</b><span>Аркада</span></li>
    <li class="sc-flip__card" data-tag="Экшен"><b>Superhot VR</b><span>Экшен</span></li>
    <li class="sc-flip__card" data-tag="Комедия"><b>Job Simulator</b><span>Комедия</span></li>
    <li class="sc-flip__card" data-tag="Аркада"><b>Angry Birds VR</b><span>Аркада</span></li>
    <li class="sc-flip__card" data-tag="Стрельба из лука"><b>Elven Assassin</b><span>Стрельба из лука</span></li>
    <li class="sc-flip__card" data-tag="Зомби-шутер"><b>Arizona Sunshine</b><span>Зомби-шутер</span></li>
    <li class="sc-flip__card" data-tag="Аттракцион"><b>Richie’s Plank Experience</b><span>Аттракцион</span></li>
    <li class="sc-flip__card" data-tag="Бокс"><b>Creed: Rise to Glory</b><span>Бокс</span></li>
    <li class="sc-flip__card" data-tag="Спорт"><b>Eleven Table Tennis</b><span>Спорт</span></li>
    <li class="sc-flip__card" data-tag="Спорт"><b>Walkabout Mini Golf</b><span>Спорт</span></li>
    <li class="sc-flip__card" data-tag="Аттракцион"><b>Epic Roller Coasters</b><span>Аттракцион</span></li>
  </ul>
  <p class="t-small sc-flip__note">Черновой список для макета. Пришлите свой — заменим</p>
</div>`,
  css: `.sc-flip { display: grid; gap: 24px; padding: 48px 24px; box-sizing: border-box; }
.sc-flip__head { display: grid; gap: 12px; max-width: 880px; }
.sc-flip__title { font-family: var(--font-head); color: var(--c-ink); margin: 0; }
.sc-flip__head .t-lead { color: var(--c-soft); margin: 0; }
.sc-flip__tags { display: flex; flex-wrap: wrap; gap: 8px; }
.sc-flip__tag { min-height: 36px; padding: 0 16px; border: 1px solid var(--c-line); border-radius: var(--radius); background: var(--c-surface); color: var(--c-ink); font: inherit; cursor: pointer; }
.sc-flip__tag.is-on { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-on-accent); }
.sc-flip__tag:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
.sc-flip__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin: 0; padding: 0; list-style: none; }
.sc-flip__card { display: grid; gap: 4px; align-content: start; padding: 16px; box-sizing: border-box; background: var(--c-surface); border: 1px solid var(--c-line); border-radius: var(--radius); }
.sc-flip__card b { font-weight: 500; color: var(--c-ink); }
.sc-flip__card span { color: var(--c-soft); font-size: 14px; }
/* неподходящие карточки отходят на второй план без бледного текста: контраст подписи остаётся 4.5 и выше */
.sc-flip__card.is-dim { background: transparent; border-style: dashed; }
.sc-flip__card.is-dim b { color: var(--c-soft); }
.sc-flip__note { margin: 0; color: var(--c-soft); }
@media (max-width: 1199px) { .sc-flip__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 767px) { .sc-flip { padding: 32px 16px; } .sc-flip__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }`,
  js: `// Игры по меткам. Игры и жанры — в html: data-tag у карточки совпадает с текстом кнопки жанра.
// Скорость перестановки: duration и stagger в функции sortBy ниже.
import { gsap } from '../shared/vendor/gsap/index.js';
import { Flip } from '../shared/vendor/gsap/Flip.js';
gsap.registerPlugin(Flip);

const grid = root.querySelector('.sc-flip__grid');
const buttons = Array.from(root.querySelectorAll('.sc-flip__tag'));
const cards = Array.from(root.querySelectorAll('.sc-flip__card'));
const original = cards.slice(); // порядок из html, к нему возвращаемся по «Все»

const motion = () => window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover)').matches;

function sortBy(tag) {
  const matched = (card) => !tag || card.dataset.tag === tag;
  const state = motion() ? Flip.getState(cards) : null;
  // подходящие карточки — в начало, остальные — за ними
  const order = original.filter(matched).concat(original.filter((card) => !matched(card)));
  order.forEach((card) => grid.appendChild(card));
  cards.forEach((card) => card.classList.toggle('is-dim', !matched(card)));
  buttons.forEach((btn) => {
    const on = btn.dataset.tag === (tag || '');
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if (state) {
    Flip.from(state, { duration: 0.6, ease: 'power2.inOut', stagger: 0.03 });
  }
}

buttons.forEach((btn) => {
  btn.addEventListener('click', () => sortBy(btn.dataset.tag || ''));
});
`,
};

const routeDraw = {
  id: 'route-draw',
  name: 'Линия маршрута',
  description: 'Линия маршрута рисуется по мере прокрутки, пункты загораются, когда линия до них доходит (DrawSVG).',
  minHeight: 320,
  html: `<div class="sc-route">
  <div class="sc-route__head">
    <p class="t-eyebrow">Выезд</p>
    <h2 class="t-h2 sc-route__title">Что входит в выезд</h2>
  </div>
  <div class="sc-route__body">
    <svg class="sc-route__svg" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="sc-route__path" d="M20 0 L20 100"></path>
    </svg>
    <ol class="sc-route__list">
      <li class="sc-route__stop"><h3 class="t-h4">Доставка, монтаж и демонтаж</h3></li>
      <li class="sc-route__stop"><h3 class="t-h4">Оператор следит за безопасностью и помогает</h3></li>
      <li class="sc-route__stop"><h3 class="t-h4">Фото каждого гостя в шлеме</h3></li>
      <li class="sc-route__stop"><h3 class="t-h4">Шуточные номинации в финале</h3></li>
      <li class="sc-route__stop"><h3 class="t-h4">Видеомонтаж лучших моментов на следующий день</h3></li>
    </ol>
  </div>
</div>`,
  css: `.sc-route { display: grid; gap: 32px; max-width: 880px; margin: 0 auto; padding: 48px 24px; box-sizing: border-box; }
.sc-route__title { font-family: var(--font-head); color: var(--c-ink); margin: 0; }
.sc-route__body { position: relative; padding-left: 56px; }
.sc-route__svg { position: absolute; left: 0; top: 0; width: 40px; height: 100%; overflow: visible; }
.sc-route__path { fill: none; stroke: var(--c-accent); stroke-width: 2; stroke-linecap: round; }
.sc-route__list { display: grid; gap: 40px; margin: 0; padding: 0; list-style: none; }
.sc-route__stop { position: relative; }
.sc-route__stop::before { content: ''; position: absolute; left: -42px; top: 8px; width: 12px; height: 12px; border-radius: 50%; background: var(--c-accent); }
.sc-route__stop h3 { margin: 0; color: var(--c-ink); }
@media (max-width: 767px) { .sc-route { padding: 32px 16px; } .sc-route__body { padding-left: 40px; } .sc-route__stop::before { left: -26px; } }`,
  js: `// Линия маршрута. Пункты — в html (li.sc-route__stop). Цвет линии — переменная --c-accent в css.
// Скорость: scrub (отставание линии от прокрутки) и диапазон start/end ниже.
import { gsap } from '../shared/vendor/gsap/index.js';
import { ScrollTrigger } from '../shared/vendor/gsap/ScrollTrigger.js';
import { DrawSVGPlugin } from '../shared/vendor/gsap/DrawSVGPlugin.js';
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

const body = root.querySelector('.sc-route__body');
const path = root.querySelector('.sc-route__path');
const stops = Array.from(root.querySelectorAll('.sc-route__stop'));

const mm = gsap.matchMedia();

// Обычный режим: линия рисуется от первого пункта к последнему, каждый пункт загорается у своей точки.
mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
  if (!body || !path) return;
  gsap.fromTo(path, { drawSVG: '0% 0%' }, {
    drawSVG: '0% 100%', ease: 'none',
    scrollTrigger: { trigger: body, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
  });
  stops.forEach((stop) => {
    gsap.fromTo(stop, { opacity: 0.2 }, {
      opacity: 1, ease: 'none',
      scrollTrigger: { trigger: stop, start: 'top 75%', end: 'top 45%', scrub: true },
    });
  });
});

// «Меньше движения» и сенсорный экран: линия нарисована целиком, пункты видны.
mm.add('(prefers-reduced-motion: reduce), (hover: none)', () => {});
`,
};

export default [pinHero, splitTitle, stripGames, parallaxCover, tariffsCascade, factsCounters, flipFilter, routeDraw];
