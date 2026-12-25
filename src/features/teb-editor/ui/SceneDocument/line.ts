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

function validOptionalTime(value: number | undefined, max: number) {
  const n = value ?? 0;
  return Number.isFinite(n) && (n === 0 || (n >= 0.01 && n <= max));
}

function validSpread(value: number | undefined, base: number) {
  const n = value ?? 0;
  return Number.isFinite(n) && (n === 0 || (n >= 0.01 && n < base));
}

function stationProblem(s: Station) {
  if (
    !Number.isFinite(s.duration) ||
    s.duration < 0.01 ||
    s.duration > 100000 ||
    !Number.isInteger(s.channels) ||
    s.channels < 1 ||
    s.channels > 1000 ||
    !Number.isInteger(s.limit) ||
    s.limit < 0 ||
    s.limit > 10000
  )
    return 'Этап ' + s.order + '. Время от 0,01 до 100 000, каналов от 1 до 1000, мест ожидания от 0 до 10 000.';
  if (!validSpread(s.spread, s.duration)) return 'Этап ' + s.order + '. Разброс обработки должен быть 0 или от 0,01 и строго меньше времени обработки.';
  if (!validOptionalTime(s.transfer, 100000)) return 'Этап ' + s.order + '. Время передачи должно быть 0 или от 0,01 до 100 000.';
  if (!validSpread(s.transferSpread, s.transfer ?? 0))
    return (s.transfer ?? 0) === 0
      ? 'Этап ' + s.order + '. Разброс передачи должен быть 0 при нулевом времени передачи.'
      : 'Этап ' + s.order + '. Разброс передачи должен быть 0 или от 0,01 и строго меньше времени передачи.';
  return '';
}

export function validStation(s: Station) {
  return !stationProblem(s);
}

export function storableItems(items: SceneItem[], previous: SceneItem[]) {
  return items.map((item) => {
    const current: Station | null | undefined = item.station;
    if (!current || validStation(current)) return item;
    const prior: Station | null | undefined = previous.find((i) => i.id === item.id)?.station;
    const restored: Station =
      prior && validStation(prior)
        ? {
            order: current.order,
            duration: prior.duration,
            channels: prior.channels,
            limit: prior.limit,
            ...(prior.spread ? { spread: prior.spread } : {}),
            ...(prior.transfer ? { transfer: prior.transfer } : {}),
            ...(prior.transferSpread ? { transferSpread: prior.transferSpread } : {}),
          }
        : { order: current.order, duration: 5, channels: 1, limit: 0 };
    return { ...item, station: restored };
  });
}

export function validateLine(route: StationItem[], flow: Flow) {
  if (!route.length) return 'Выберите объект и назначьте ему роль «Обработка».';
  const flowError = flowProblem(flow);
  if (flowError) return flowError;
  for (const [index, { station: s }] of route.entries()) {
    if (s.order !== index + 1) return 'Проверьте порядок этапов в маршруте.';
    const error = stationProblem(s);
    if (error) return error;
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
    station: { order: n, channels, duration, limit, spread = 0, transfer = 0, transferSpread = 0 },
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
      spread > 0 ? 'ADVANCE ' + duration + ',' + spread : 'ADVANCE ' + duration,
      'DEPART BUSY' + n,
      'LEAVE UNIT' + n,
    );
    if (transfer > 0) {
      main.push('QUEUE MOVE' + n, transferSpread > 0 ? 'ADVANCE ' + transfer + ',' + transferSpread : 'ADVANCE ' + transfer, 'DEPART MOVE' + n);
    }
    main.push('QUEUE DONE' + n);
  }
  return [...defs, ...main, 'TERMINATE', ...overflow, 'GENERATE ' + flow.horizon, 'TERMINATE 1', 'START 1'].join('\n');
}

export function lineBinding(item: SceneItem, route: StationItem[]) {
  if (item.station) return 'queue:BUSY' + item.station.order;
  if (item.observe === -1 && route.length) return 'queue:DONE' + route.length;
  const target = route.find((i) => i.id === item.observe);
  return target ? 'queue:WAIT' + target.station.order : undefined;
}
