// Сборщик ZIP без зависимостей: метод store (без сжатия), CRC32, имена файлов в UTF-8 (флаг 0x0800).
// Результат — Blob. Ограничения формата: до 65535 файлов и до 4 ГБ в сумме (ZIP64 не нужен для сайта).

const encoder = new TextEncoder();
let crcTable = null;

function table() {
  if (crcTable) return crcTable;
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  crcTable = t;
  return t;
}

// CRC32 по байтам (стандартный полином, как в ZIP).
export function crc32(bytes) {
  const t = table();
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

// Дата и время в формате MS-DOS.
function dosDateTime(d) {
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
  const date = (Math.max(0, d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { time, date };
}

// Имя внутри архива: прямые слеши, без начального слеша, без «..» и пустых сегментов.
function normalizeName(name) {
  const s = String(name || '').replace(/\\/g, '/');
  const parts = s.split('/');
  if (!s || s.startsWith('/') || parts.some((p) => p === '' || p === '.' || p === '..')) {
    throw new Error('Недопустимое имя файла в архиве: ' + s);
  }
  return s;
}

async function toBytes(data, name) {
  if (typeof data === 'string') return encoder.encode(data);
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (typeof Blob !== 'undefined' && data instanceof Blob) return new Uint8Array(await data.arrayBuffer());
  throw new Error('Неизвестный тип данных для файла ' + name);
}

// entries: [{ name, data }], data — строка, Uint8Array, ArrayBuffer или Blob. Возвращает Promise<Blob>.
export async function makeZip(entries, { date = new Date() } = {}) {
  if (entries.length > 0xFFFF) throw new Error('В архиве больше 65535 файлов');
  const { time, date: dosDate } = dosDateTime(date);
  const parts = [];
  const central = [];
  const seen = new Set();
  let offset = 0;

  for (const entry of entries) {
    const name = normalizeName(entry.name);
    if (seen.has(name)) throw new Error('Имя повторяется в архиве: ' + name);
    seen.add(name);
    const nameBytes = encoder.encode(name);
    const bytes = await toBytes(entry.data, name);
    if (bytes.length > 0xFFFFFFFF) throw new Error('Файл больше 4 ГБ: ' + name);
    const crc = crc32(bytes);
    const size = bytes.length;

    // локальный заголовок
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);          // версия для распаковки: 2.0
    lv.setUint16(6, 0x0800, true);      // имя в UTF-8
    lv.setUint16(8, 0, true);           // метод: store
    lv.setUint16(10, time, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);
    parts.push(lh, bytes);

    // запись в центральном каталоге
    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);          // версия, которой создан: 2.0
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);          // поле extra
    cv.setUint16(32, 0, true);          // комментарий
    cv.setUint16(34, 0, true);          // номер диска
    cv.setUint16(36, 0, true);          // внутренние атрибуты
    cv.setUint32(38, 0, true);          // внешние атрибуты
    cv.setUint32(42, offset, true);     // смещение локального заголовка
    ch.set(nameBytes, 46);
    central.push(ch);

    offset += lh.length + size;
  }

  const cdSize = central.reduce((n, c) => n + c.length, 0);
  if (offset > 0xFFFFFFFF || cdSize > 0xFFFFFFFF) throw new Error('Архив больше 4 ГБ');

  // конец центрального каталога
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}
