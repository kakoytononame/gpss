import type { RouteLink, SceneItem, Station } from './catalog';
import { initialItems, readItems } from './catalog';
import { cleanRoutes, manualRoute, routeBinding, startOf, steps } from './routes';
import { extraFlowProblem, operationalProblem, policyProblem, type Stream } from './operatingRules';
import { networkText } from './networkText';
export { steps } from './routes';

export interface Flow {
  streams?: Stream[];
  resources?: number;
  warmUp?: number;
  interval: number;
  horizon: number;
  spread?: number;
  exponential?: boolean;
  seed?: number;
  batch?: number;
}
export const defaultFlow: Flow = { interval: 4, horizon: 120 };
export type StationItem = SceneItem & { station: Station; targets?: (SceneItem | undefined)[] };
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
    return cleanRoutes(list);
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
  const extra = extraFlowProblem(flow);
  if (extra) return extra;
  if (
    !Number.isFinite(flow.interval) ||
    flow.interval < 0.01 ||
    flow.interval > 100000 ||
    !Number.isFinite(flow.horizon) ||
    flow.horizon <= (flow.streams?.length ? 0 : flow.interval) ||
    flow.horizon > 1000000
  )
    return 'Укажите интервал от 0,01 до 100 000 и время прогона больше интервала, до 1 000 000.';
  if (
    (flow.exponential !== undefined && typeof flow.exponential !== 'boolean') ||
    !validSpread(flow.spread, flow.interval) ||
    (flow.exponential && flow.spread)
  )
    return 'Разброс поступления должен быть меньше интервала и равен нулю для экспоненциального закона.';
  if (flow.seed !== undefined && (!Number.isInteger(flow.seed) || flow.seed < 1 || flow.seed > 2147483646))
    return 'Начальное число генератора должно быть целым от 1 до 2 147 483 646.';
  if (flow.batch !== undefined && (!Number.isInteger(flow.batch) || flow.batch < 1 || flow.batch > 10000))
    return 'Размер партии должен быть целым от 1 до 10 000.';
  if (!flow.streams?.length && !flow.batch && Math.ceil((flow.horizon + (flow.warmUp ?? 0)) / flow.interval) > 10000)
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
  const extra = policyProblem(s.policy);
  if (extra) return 'Этап ' + s.order + '. ' + extra;
  if (
    (s.exponential !== undefined && typeof s.exponential !== 'boolean') ||
    (s.noWait !== undefined && typeof s.noWait !== 'boolean') ||
    (s.exponential && s.spread) ||
    (s.noWait && s.limit)
  )
    return 'Этап ' + s.order + '. Проверьте закон обслуживания и режим ожидания.';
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
  // Не применять миграцию старого шаблона к сцене, в которой нет ни одного этапа.
  if (items.every((item) => item.station === undefined)) return items.map((item) => ({ ...item, station: null }));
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
            ...(prior.policy ? { policy: prior.policy } : {}),
            ...(prior.exponential ? { exponential: true } : {}),
            ...(prior.noWait ? { noWait: true } : {}),
            ...(prior.spread ? { spread: prior.spread } : {}),
            ...(prior.transfer ? { transfer: prior.transfer } : {}),
            ...(prior.transferSpread ? { transferSpread: prior.transferSpread } : {}),
          }
        : { order: current.order, duration: 5, channels: 1, limit: 0 };
    return { ...item, station: restored };
  });
}

function formatFraction(weight: number, total: number) {
  const ratio = weight / total;
  const edge = Math.min(ratio, 1 - ratio);
  const digits = Math.min(12, Math.max(6, Math.ceil(-Math.log10(edge)) + 2));
  return ratio.toFixed(digits).replace(/\.?0+$/, '');
}

function validateManualRoute(route: StationItem[], flow: Flow) {
  const byId = new Map<number, StationItem>();
  for (const item of route) {
    const n = item.station.order;
    if (!Number.isSafeInteger(item.id) || item.id < 0) return 'Этап ' + n + '. Идентификатор объекта должен быть целым неотрицательным числом.';
    if (byId.has(item.id)) return 'Этап ' + n + '. Повторяется идентификатор объекта этапа.';
    byId.set(item.id, item);
  }
  const start = startOf(route);
  if (!start) return 'Укажите стартовый этап маршрута.';
  for (const item of route) {
    const n = item.station.order;
    if (item.inlet !== undefined && (!Number.isSafeInteger(item.inlet) || item.inlet < 0)) {
      return 'Этап ' + n + '. Идентификатор входа должен быть целым неотрицательным числом.';
    }
    const links = item.links ?? [];
    const seen = new Set<number>();
    for (const link of links) {
      if (!Number.isSafeInteger(link.to) || link.to < 0) {
        return 'Этап ' + n + '. Идентификатор назначения должен быть целым неотрицательным числом.';
      }
      if (link.to === item.id) {
        return 'Этап ' + n + '. Нельзя направлять переход этапа на самого себя.';
      }
      if (link.output) {
        const station = byId.get(link.to);
        if (station) return 'Этап ' + n + '. Выход маршрута не может совпадать с этапом ' + station.station.order + '.';
      } else if (!byId.has(link.to)) {
        return 'Этап ' + n + '. Переход указывает на неизвестный этап.';
      }
      if (seen.has(link.to)) {
        const target = byId.get(link.to);
        return target ? 'Этап ' + n + '. Повторяется переход к этапу ' + target.station.order + '.' : 'Этап ' + n + '. Повторяется переход к выходу.';
      }
      seen.add(link.to);
      if (!Number.isInteger(link.weight) || link.weight < 1 || link.weight > 1000) {
        return 'Этап ' + n + '. Вес перехода должен быть целым числом от 1 до 1000.';
      }
    }
  }
  const reachable = new Set<number>(flow.streams?.length ? flow.streams.map((s) => s.entry) : [start.id]);
  const forwardQueue: number[] = Array.from(reachable);
  for (let i = 0; i < forwardQueue.length; i++) {
    const current = byId.get(forwardQueue[i]);
    for (const link of current?.links ?? []) {
      if (link.output || reachable.has(link.to)) continue;
      reachable.add(link.to);
      forwardQueue.push(link.to);
    }
  }
  const unreachable = route.filter((item) => !reachable.has(item.id));
  if (unreachable.length) {
    const orders = unreachable.map((item) => item.station.order).join(', ');
    if (flow.streams?.length) return 'Нет пути от входных потоков к этапам ' + orders + '.';
    return unreachable.length === 1
      ? 'Этап ' + orders + ' недостижим из стартового этапа ' + start.station.order + '.'
      : 'Этапы ' + orders + ' недостижимы из стартового этапа ' + start.station.order + '.';
  }
  const incoming = new Map<number, number[]>();
  const canExit = new Set<number>();
  const reverseQueue: number[] = [];
  for (const item of route) {
    const links = item.links ?? [];
    if (!links.length || links.some((link) => link.output)) {
      canExit.add(item.id);
      reverseQueue.push(item.id);
    }
    for (const link of links) {
      if (link.output) continue;
      const parents = incoming.get(link.to);
      if (parents) parents.push(item.id);
      else incoming.set(link.to, [item.id]);
    }
  }
  for (let i = 0; i < reverseQueue.length; i++) {
    for (const parent of incoming.get(reverseQueue[i]) ?? []) {
      if (canExit.has(parent)) continue;
      canExit.add(parent);
      reverseQueue.push(parent);
    }
  }
  const trapped = route.filter((item) => !canExit.has(item.id));
  if (trapped.length) {
    const orders = trapped.map((item) => item.station.order).join(', ');
    return trapped.length === 1 ? 'Этап ' + orders + ' не имеет пути к завершению маршрута.' : 'Замкнутый цикл без пути к завершению: этапы ' + orders + '.';
  }
  return '';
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
  const extra = operationalProblem(route, flow);
  if (extra) return extra;
  if (manualRoute(route)) return validateManualRoute(route, flow);
  return '';
}

// Статические имена по порядку этапов. Пользовательские подписи в GPSS не попадают.
export function lineText(route: StationItem[], flow: Flow) {
  const problem = validateLine(route, flow);
  if (problem) throw new Error(problem);
  if (flow.streams?.length || route.some((s) => s.station.policy && Object.values(s.station.policy).some((v) => !!v)))
    return networkText(route, flow, formatFraction);
  const manual = manualRoute(route);
  const byId = new Map(route.map((item) => [item.id, item]));
  const interval = flow.exponential ? '(Exponential(1,0,' + flow.interval + '))' : String(flow.interval);
  const batch = flow.batch ?? (flow.exponential || flow.spread ? 10000 : undefined);
  const defs: string[] = [],
    main = ['GENERATE ' + interval + (flow.spread ? ',' + flow.spread : '') + (batch ? (flow.spread ? ',,' : ',,,') + batch : '')],
    overflow: string[] = [],
    outputIds = new Set<number>();
  if (manual) {
    const start = startOf(route)!;
    if (start.inlet !== undefined) main.push('QUEUE INPUT');
    main.push('TRANSFER ,STEP' + start.station.order);
  }

  const labelOf = (link: RouteLink) => {
    if (link.output) {
      outputIds.add(link.to);
      return 'EXIT' + link.to;
    }
    return 'STEP' + byId.get(link.to)!.station.order;
  };

  for (const item of route) {
    const { order: n, channels, duration, limit, spread = 0, transfer = 0, transferSpread = 0 } = item.station;
    const step = manual ? 'STEP' + n + ' ' : '';
    defs.push('UNIT' + n + ' STORAGE ' + channels);
    if (limit > 0 || item.station.noWait) {
      const capacity = item.station.noWait ? 'Q$BUSY' + n + ',' + channels : 'Q$WAIT' + n + ',' + limit;
      // В тот же момент сначала освобождаются каналы с завершённым обслуживанием.
      if (item.station.noWait) main.push(step + 'BUFFER');
      main.push((item.station.noWait ? '' : step) + 'TEST L ' + capacity + ',OVER' + n, 'QUEUE WAIT' + n);
      overflow.push('OVER' + n + ' QUEUE LOSS' + n, 'TERMINATE');
    } else {
      main.push(step + 'QUEUE WAIT' + n);
    }
    main.push(
      'ENTER UNIT' + n,
      'DEPART WAIT' + n,
      'QUEUE BUSY' + n,
      item.station.exponential ? 'ADVANCE (Exponential(1,0,' + duration + '))' : spread > 0 ? 'ADVANCE ' + duration + ',' + spread : 'ADVANCE ' + duration,
      'DEPART BUSY' + n,
      'LEAVE UNIT' + n,
    );
    if (transfer > 0) {
      main.push('QUEUE MOVE' + n, transferSpread > 0 ? 'ADVANCE ' + transfer + ',' + transferSpread : 'ADVANCE ' + transfer, 'DEPART MOVE' + n);
    }
    main.push('QUEUE DONE' + n);
    if (!manual) continue;
    const links = item.links ?? [];
    if (!links.length) {
      main.push('TERMINATE');
      continue;
    }
    let remaining = links.reduce((sum, link) => sum + link.weight, 0);
    for (let i = 0; i < links.length - 1; i++) {
      const link = links[i];
      main.push('TRANSFER ' + formatFraction(link.weight, remaining) + ',,' + labelOf(link));
      remaining -= link.weight;
    }
    main.push('TRANSFER ,' + labelOf(links[links.length - 1]));
  }

  if (!manual) main.push('TERMINATE');
  const exits = Array.from(outputIds, (id) => ['EXIT' + id + ' QUEUE OUT' + id, 'TERMINATE']).flat();
  return [
    ...defs,
    ...main,
    ...overflow,
    ...exits,
    'GENERATE ' + (flow.horizon + (flow.warmUp ?? 0)),
    'TERMINATE 1',
    ...(flow.seed ? ['RMULT ' + flow.seed] : []),
    'START 1',
  ].join('\n');
}

export function lineBinding(item: SceneItem, route: StationItem[]) {
  const special = routeBinding(item, route);
  if (special) return special;
  if (item.station) return 'queue:BUSY' + item.station.order;
  if (item.observe === -1 && route.length) return 'queue:DONE' + route.length;
  const target = route.find((i) => i.id === item.observe);
  return target ? 'queue:WAIT' + target.station.order : undefined;
}
