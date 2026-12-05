// Калькулятор тарифов ASTRO VR. Правило владельца: подбираем тариф и показываем «от … ₽»,
// точную сумму считает менеджер. Цены только те, что опубликованы на astro-vr.ru.
import { TARIFFS, PROGRAMS, BRAND, rub } from './data.js';

export const LIMITS = { guests: { min: 4, max: 300, step: 1 }, hours: { min: 2, max: 8, step: 1 } };

/**
 * @param {{type:'birthday'|'corporate', guests:number, hours:number, program:string}} q
 * @returns {{tariff:object, from:number, fromText:string, zones:number, notes:string[], includes:string[], summary:string, messageUrl:string}}
 */
export function estimate(q) {
  const type = q.type === 'corporate' ? 'corporate' : 'birthday';
  const guests = Math.max(LIMITS.guests.min, Math.min(LIMITS.guests.max, Math.round(q.guests || 10)));
  const hours = Math.max(TARIFFS.minHours, Math.min(LIMITS.hours.max, Math.round(q.hours || 2)));
  const list = TARIFFS[type];
  const notes = [];
  let tariff = list.find((t) => t.guestsMax == null || guests <= t.guestsMax) || list[list.length - 1];

  if (type === 'birthday' && guests > 30) {
    notes.push('Гостей больше 30: менеджер предложит дополнительные зоны');
  }
  if (type === 'corporate' && tariff.perHour && guests > tariff.perHour * hours) {
    // за выбранное время не все успеют сыграть на этом числе зон — поднимаем тариф
    const i = list.indexOf(tariff);
    if (i < list.length - 1) tariff = list[i + 1];
  }
  if (hours > TARIFFS.minHours) {
    notes.push(`Цена указана за ${TARIFFS.minHours} часа. Дополнительное время посчитает менеджер`);
  }
  const program = (PROGRAMS.find((p) => p[0] === q.program) || PROGRAMS[0])[1];
  const typeText = type === 'birthday' ? 'День рождения' : 'Корпоратив';
  const summary = `${typeText}, ${guests} ${plural(guests, 'гость', 'гостя', 'гостей')}, ${hours} ${plural(hours, 'час', 'часа', 'часов')}, программа «${program}»`;
  const text = `Здравствуйте. Хочу расчёт: ${summary}. Калькулятор подобрал тариф «${tariff.name}», от ${rub(tariff.from)}.`;
  return {
    tariff,
    from: tariff.from,
    fromText: 'от ' + rub(tariff.from),
    zones: tariff.zones,
    notes,
    includes: tariff.features,
    summary,
    messageUrl: BRAND.telegram + '?text=' + encodeURIComponent(text),
  };
}

export function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}
