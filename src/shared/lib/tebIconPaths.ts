const shapePaths: Record<string, string> = {
  Прямоугольник: 'M3 6h18v12H3z',
  Круг: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z',
  Эллипс: 'M22 12a10 6 0 1 1-20 0 10 6 0 1 1 20 0z',
  'Треугольник 1': 'M3 20 12 4l9 16z',
  'Треугольник 2': 'M3 4h18l-9 16z',
  'ТЭБ с данными': 'M4 6c0-4 16-4 16 0s-16 4-16 0zm0 0v12c0 4 16 4 16 0V6',
  Шестиугольник: 'm7 4 10 0 5 8-5 8H7l-5-8z',
};

export const BASIC_TEB_SHAPES = Object.keys(shapePaths);

// Special-purpose library entries and built-in example blocks have no GPSS mnemonic.
const libraryPaths: Record<string, string> = {
  Устройство: 'M5 5h14v14H5zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z',
  Очередь: 'M3 6v12m5-12v12m5-12v12m2-6h7m-3-3 3 3-3 3',
  'Многоканальное устройство': 'M3 4h18v4H3zm0 6h18v4H3zm0 6h18v4H3z',
  'Логический ключ': 'M2 16h4m12 0h4M7 15l9-8M8 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm11 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z',
  'Сохраняемая величина': 'M4 3h13l3 3v15H4zM8 3v6h8V3M8 21v-7h8v7',
  Матрица: 'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
  'Поток транзактов': 'M2 6h6l6 6h7m-4-4 4 4-4 4M2 12h8m-8 6h6l4-4',
  'Внешняя анимация': 'M2 4h20v14H2zM9 8l5 3-5 3zM8 21h8',
  'API внешней анимации': 'M3 5h18v14H3zM8 9l-3 3 3 3m8-6 3 3-3 3m-3-7-2 8',
  'Генератор XN-потоков': 'M2 5h5v5H2zm0 9h5v5H2zm5-7h4l3 5h7m-14 5h4l3-5m3-4 4 4-4 4',
  'Начало задачи': 'M4 3v18m4-15 11 6-11 6z',
  'Завершение задачи': 'M19 3v18M4 6h11v12H4z',
  'Начало события временной шкалы': 'M3 20h18M6 17V4l11 5-11 4',
  'Событие временной шкалы': 'M3 20h18m-9-3v-4m0-10 5 5-5 5-5-5z',
  'Окончание события временной шкалы': 'M3 20h18m-4-3V4H6v8h11',
  'Блок шахтного поля': 'm3 17 6-10 4 6 2-3 6 10H3zm7 3v-4h4v4',
  'cash-register': 'M5 3h10v5H5zm6 5v3m-5 0h11l4 7v3H3v-3zm-2 7h17m-11-4h1m3 0h1',
  table: 'M5 7h14v9H5zM7 16v5m10-5v5M3 3h4m10 0h4',
  composite: 'M3 3h18v18H3zM6 9h4v4H6zm8 3h4v4h-4zm-4-1h2v3h2',
  block: 'M4 5h16v14H4zM1 12h3m16 0h3',
};

export function tebIconPath(symbol: string): string | undefined {
  if (Object.hasOwn(shapePaths, symbol)) return shapePaths[symbol];
  if (Object.hasOwn(libraryPaths, symbol)) return libraryPaths[symbol];
  return undefined;
}
