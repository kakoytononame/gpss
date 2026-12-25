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
    ['Поступило', m.arrived],
    ['Выпущено', m.completed],
    ['Отказы', m.lost],
    ['Осталось в системе', m.active],
    ['Доля отказов, %', m.arrived ? (100 * m.lost) / m.arrived : null],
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
    ['Интервал', r.flow.interval],
    ['Разброс', r.flow.spread ?? 0],
    ['Поток', r.flow.exponential ? 'Пуассоновский' : r.flow.spread ? 'Равномерный' : 'Постоянный'],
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

export function seriesCsv(runs: ExperimentResult[]) {
  if (!runs.length) return '';
  const rows = [
    ['Прогон', 'Число генератора', ...measures(runs[0]).map(([label]) => label)],
    ...runs.map((run, i) => [i + 1, run.flow.seed ?? null, ...measures(run).map(([, value]) => value)]),
    [],
    ['Показатель', 'Наблюдений', 'Среднее', 'Минимум', 'Максимум'],
    ...seriesRows(runs),
  ];
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(';')).join('\r\n');
}
