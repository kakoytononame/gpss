import type { SceneItem, Station } from './catalog';
import { initialItems, readItems } from './catalog';

export const defaultFlow = { interval: 4, horizon: 120 };
export type Flow = typeof defaultFlow;
export type StationItem = SceneItem & { station: Station };
export type Source = 'line' | 'demo' | 'current';

export function loadFlow(key: string): Flow {
  try {
    const value = JSON.parse(localStorage.getItem(key + '/flow') ?? 'null');
    if (value && !flowProblem(value)) return value;
  } catch {
    /* Используем исходные параметры. */
  }
  return defaultFlow;
}

export function loadLine(key: string, name: string) {
  const list = readItems(key, name);
  if (list.some((i) => i.station !== undefined)) {
    const route = steps(list);
    route.forEach((item, index) => {
      item.station.order = index + 1;
    });
    return list;
  }
  const defaults = initialItems(name);
  const role = (i: SceneItem) => defaults.find((d) => d.id === i.id && d.kind === i.kind)?.stage;
  const service = list.find((i) => role(i) === 'WORKING');
  if (!service) return list;
  return list.map((item): SceneItem => {
    const stage = role(item);
    if (stage === 'WAITING') return { ...item, observe: service.id };
    if (stage === 'FINISHED') return { ...item, observe: -1 };
    if (stage === 'WORKING' || stage === 'TRANSIT') {
      const work = stage === 'WORKING';
      return { ...item, station: { order: work ? 1 : 2, duration: work ? 6 : 2, channels: 1, limit: 0 } };
    }
    return item;
  });
}

export function steps(items: SceneItem[]) {
  return items.filter((i): i is StationItem => !!i.station).sort((a, b) => a.station.order - b.station.order || a.id - b.id);
}

export function configure(items: SceneItem[], id: number, patch: Partial<SceneItem>) {
  const updated = items.map((i) => (i.id === id ? { ...i, ...patch } : i));
  if (patch.station === undefined) return updated;
  const route = steps(updated)
    .filter((i) => i.id !== id)
    .map((i) => i.id);
  if (patch.station) route.splice(patch.station.order - 1, 0, id);
  return updated.map((i) => {
    if (i.station) return { ...i, station: { ...i.station, order: route.indexOf(i.id) + 1 } };
    if (i.observe === id && !patch.station) return { ...i, observe: undefined };
    return i;
  });
}

export function removeItem(items: SceneItem[], id: number) {
  return configure(items, id, { station: null }).filter((i) => i.id !== id);
}

export function flowProblem(flow: Flow) {
  if (
    !Number.isFinite(flow.interval) ||
    flow.interval < 0.01 ||
    flow.interval > 100000 ||
    !Number.isFinite(flow.horizon) ||
    flow.horizon <= flow.interval ||
    flow.horizon > 1000000
  )
    return 'Укажите интервал от 0,01 до 100 000 и время прогона больше интервала, до 1 000 000.';
  if (Math.ceil(flow.horizon / flow.interval) > 10000)
    return 'За один прогон допускается до 10 000 поступлений. Увеличьте интервал или сократите время прогона.';
  return '';
}

export function validStation(s: Station) {
  return (
    Number.isFinite(s.duration) &&
    s.duration >= 0.01 &&
    s.duration <= 100000 &&
    Number.isInteger(s.channels) &&
    s.channels >= 1 &&
    s.channels <= 1000 &&
    Number.isInteger(s.limit) &&
    s.limit >= 0 &&
    s.limit <= 10000
  );
}

export function storableItems(items: SceneItem[], previous: SceneItem[]) {
  return items.map((item) => {
    if (!item.station || validStation(item.station)) return item;
    const prior = previous.find((i) => i.id === item.id)?.station;
    return { ...item, station: { duration: prior?.duration ?? 5, channels: prior?.channels ?? 1, limit: prior?.limit ?? 0, order: item.station.order } };
  });
}

export function validateLine(route: StationItem[], flow: Flow) {
  if (!route.length) return 'Выберите объект и назначьте ему роль «Обработка».';
  if (flowProblem(flow)) return flowProblem(flow);
  for (const [index, { station: s }] of route.entries()) {
    if (s.order !== index + 1) return 'Проверьте порядок этапов в маршруте.';
    if (!validStation(s)) return 'Этап ' + s.order + '. Время от 0,01 до 100 000, каналов от 1 до 1000, мест ожидания от 0 до 10 000.';
  }
  return '';
}

// Статические имена по порядку этапов. Пользовательские подписи в GPSS не попадают.
export function lineText(route: StationItem[], flow: Flow) {
  const problem = validateLine(route, flow);
  if (problem) throw new Error(problem);
  const defs: string[] = [],
    main = ['GENERATE ' + flow.interval],
    overflow: string[] = [];
  for (const {
    station: { order: n, channels, duration, limit },
  } of route) {
    defs.push('UNIT' + n + ' STORAGE ' + channels);
    if (limit > 0) {
      main.push('TEST L Q$WAIT' + n + ',' + limit + ',OVER' + n);
      overflow.push('OVER' + n + ' QUEUE LOSS' + n, 'TERMINATE');
    }
    main.push(
      'QUEUE WAIT' + n,
      'ENTER UNIT' + n,
      'DEPART WAIT' + n,
      'QUEUE BUSY' + n,
      'ADVANCE ' + duration,
      'DEPART BUSY' + n,
      'LEAVE UNIT' + n,
      'QUEUE DONE' + n,
    );
  }
  return [...defs, ...main, 'TERMINATE', ...overflow, 'GENERATE ' + flow.horizon, 'TERMINATE 1', 'START 1'].join('\n');
}

export function lineBinding(item: SceneItem, route: StationItem[]) {
  if (item.station) return 'queue:BUSY' + item.station.order;
  if (item.observe === -1 && route.length) return 'queue:DONE' + route.length;
  const target = route.find((i) => i.id === item.observe);
  return target ? 'queue:WAIT' + target.station.order : undefined;
}
