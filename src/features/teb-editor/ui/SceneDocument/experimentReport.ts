import type { SceneMetrics } from './sceneMetrics';
import type { Flow, StationItem } from './line';
import { itemTitle } from './catalog';

export interface ExperimentResult {
  metrics: SceneMetrics;
  flow: Flow;
  route: StationItem[];
}
export function measures(result: ExperimentResult) {
  const { metrics: m, flow } = result;
  return [
    ['На начало периода', m.initial ?? 0],
    ['Поступило', m.arrived],
    ['Выпущено', m.completed],
    ['Отказы', m.lost],
    ['Осталось в системе', m.active],
    ['Доля отказов, %', (m.initial ?? 0) + m.arrived ? (100 * m.lost) / (m.arrived + (m.initial ?? 0)) : null],
    ['Выпуск за ед. времени', m.completed / flow.horizon],
    ['Время в системе', m.meanTime],
  ] as const;
}
export const stageColumns = ['Этап', 'Пришло', 'Выпуск', 'Отказы', 'Загрузка, %', 'Очередь в среднем', 'Макс. очередь', 'Ожидание'];
export function stageRows({ metrics, route }: ExperimentResult) {
  return metrics.stages.map((s) => {
    const item = route.find((i) => i.id === s.id)!;
    return [itemTitle(item), s.entered, s.served, s.lost, s.utilization * 100, s.meanQueue, s.maxQueue, s.meanWait] as const;
  });
}
export function displayMetric(value: string | number | null) {
  return value === null ? '—' : typeof value === 'number' ? value.toLocaleString('ru-RU', { maximumFractionDigits: 4 }) : value;
}
function csvCell(value: string | number | null) {
  if (value === null) return '';
  if (typeof value === 'number') return String(value).replace('.', ',');
  const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}
export function reportCsv(result: ExperimentResult, baseline: ExperimentResult | null) {
  const rowsFor = (r: ExperimentResult, name: string) => [
    [name],
    ['Длительность', r.flow.horizon],
    ['Разогрев', r.flow.warmUp ?? 0],
    ['Интервал', r.flow.streams?.length ? null : r.flow.interval],
    ...(r.flow.streams ?? []).map((stream, i) => [
      'Поток ' + (i + 1),
      stream.population ? 'Замкнутый' : 'Открытый',
      stream.interval,
      stream.priority,
      stream.population,
    ]),
    ['Разброс', r.flow.spread ?? 0],
    ['Поток', r.flow.streams?.length ? 'Несколько источников' : r.flow.exponential ? 'Пуассоновский' : r.flow.spread ? 'Равномерный' : 'Постоянный'],
    ['Число генератора', r.flow.seed ?? 'По умолчанию'],
    ['Лимит заявок', r.flow.batch ?? 10000],
    ...measures(r),
    [],
    stageColumns,
    ...stageRows(r),
    [],
  ];
  const rows = rowsFor(result, 'Текущий прогон');
  if (baseline) rows.push(...rowsFor(baseline, 'Базовый прогон'));
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(';')).join('\r\n');
}
export function seriesRows(runs: ExperimentResult[]) {
  if (!runs.length) return [];
  const values = runs.map(measures);
  return values[0].map(([label], i) => {
    const samples = values.map((row) => row[i][1]).filter((v): v is number => v !== null);
    const mean = samples.length ? samples.reduce((s, n) => s + n, 0) / samples.length : null;
    return [label, samples.length, mean, samples.length ? Math.min(...samples) : null, samples.length ? Math.max(...samples) : null] as const;
  });
}

// Двусторонний интервал Стьюдента для выборок от 2 до 20 наблюдений.
const critical95 = [
  12.7062, 4.30265, 3.18245, 2.77645, 2.57058, 2.44691, 2.36462, 2.306, 2.26216, 2.22814, 2.20099, 2.17881, 2.16037, 2.14479, 2.13145, 2.11991, 2.10982,
  2.10092, 2.09302,
];
export function confidence95(samples: number[]) {
  const n = samples.length;
  if (n < 2 || n > 20) return [null, null] as const;
  const mean = samples.reduce((sum, v) => sum + v, 0) / n;
  const half = critical95[n - 2] * Math.sqrt(samples.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (n * (n - 1)));
  return [mean - half, mean + half] as const;
}
export const seriesColumns = ['Показатель', 'Наблюдений', 'Среднее', 'Минимум', 'Максимум', 'Нижняя 95 %', 'Верхняя 95 %'];
export function intervalRows(runs: ExperimentResult[]) {
  const records = runs.map(measures);
  return seriesRows(runs).map((row, i) => [...row, ...confidence95(records.map((r) => r[i][1]).filter((n): n is number => n !== null))]);
}

export function seriesCsv(runs: ExperimentResult[]) {
  if (!runs.length) return '';
  const rows = [
    ['Прогон', 'Число генератора', ...measures(runs[0]).map(([label]) => label)],
    ...runs.map((run, i) => [i + 1, run.flow.seed ?? null, ...measures(run).map(([, value]) => value)]),
    [],
    seriesColumns,
    ...intervalRows(runs),
  ];
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(';')).join('\r\n');
}
