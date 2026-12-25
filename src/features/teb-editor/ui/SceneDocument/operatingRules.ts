import type { Flow, StationItem } from './line';

export interface Stream {
  entry: number;
  interval: number;
  priority: number;
  population: number;
  exponential: boolean;
}
export const disciplines = {
  Fifo: 'FIFO · в порядке поступления',
  Lifo: 'LIFO · последний первым',
  Random: 'Случайный ключ',
  Priority: 'Приоритет потока',
  ShortestJob: 'Сначала короткие работы',
};
export interface Policy {
  discipline?: keyof typeof disciplines;
  patience?: number;
  shift?: number;
  rest?: number;
  failure?: number;
  repair?: number;
  assist?: boolean;
  pool?: boolean;
  shortest?: boolean;
  speed?: number;
  vehicles?: number;
  points?: Point[];
}
export interface Point {
  x: number;
  z: number;
}
const duration = (value: number) => Number.isFinite(value) && value >= 0.01 && value <= 100000;
const integer = (n: number, min: number, max: number) => Number.isSafeInteger(n) && n >= min && n <= max;

export function extraFlowProblem(flow: Flow) {
  if (flow.warmUp !== undefined && (!Number.isFinite(flow.warmUp) || flow.warmUp < 0 || flow.warmUp > 1000000))
    return 'Разогрев должен быть от 0 до 1 000 000.';
  if (flow.resources !== undefined && !integer(flow.resources, 1, 1000)) return 'Укажите от 1 до 1000 единиц в общем парке.';
  if (flow.streams !== undefined) {
    if (!Array.isArray(flow.streams) || flow.streams.length > 16) return 'Допускается до 16 потоков.';
    for (const [index, s] of flow.streams.entries()) {
      if (
        !s ||
        !integer(s.entry, 0, Number.MAX_SAFE_INTEGER) ||
        !duration(s.interval) ||
        !integer(s.population, 0, 10000) ||
        !integer(s.priority, 0, 99) ||
        typeof s.exponential !== 'boolean'
      )
        return 'Поток ' + (index + 1) + '. Проверьте интервал, число источников и приоритет от 0 до 99.';
    }
    if (flow.streams.reduce((sum, s) => sum + (s.population || Math.ceil((flow.horizon + (flow.warmUp ?? 0)) / s.interval)), 0) > 10000)
      return 'Сократите длительность или число источников. Лимит — 10 000 внешних поступлений и источников.';
  }
  return '';
}
export function policyProblem(p: Policy | undefined) {
  if (p === undefined) return '';
  if (!p || typeof p !== 'object' || Array.isArray(p)) return 'Не удалось прочитать параметры этапа.';
  if (p.discipline !== undefined && (typeof p.discipline !== 'string' || !Object.hasOwn(disciplines, p.discipline))) return 'Неизвестный порядок обслуживания.';
  if ([p.assist, p.pool, p.shortest].some((x) => x !== undefined && typeof x !== 'boolean')) return 'Проверьте флаги этапа.';
  if ([p.patience, p.shift, p.rest, p.failure, p.repair, p.speed].some((x) => x !== undefined && !duration(x)))
    return 'Длительности и скорость должны быть от 0,01 до 100 000.';
  if ((p.shift === undefined) !== (p.rest === undefined) || (p.failure === undefined) !== (p.repair === undefined)) return 'Задайте обе длительности в паре.';
  if (p.vehicles !== undefined && !integer(p.vehicles, 1, 1000)) return 'Вместимость транспорта — от 1 до 1000.';
  if (
    p.points !== undefined &&
    (!Array.isArray(p.points) ||
      p.points.length > 20 ||
      p.points.some((pt) => !pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.z) || Math.abs(pt.x) > 8 || Math.abs(pt.z) > 6))
  )
    return 'До 20 точек пути. X от −8 до 8, Z от −6 до 6.';
  if (p.points?.length && !p.speed) return 'Укажите скорость для движения по точкам.';
  return '';
}

export function operationalProblem(route: StationItem[], flow: Flow) {
  for (const [index, s] of (flow.streams ?? []).entries())
    if (!route.some((item) => item.id === s.entry)) return 'Поток ' + (index + 1) + '. Выберите существующий входной этап.';
  for (const [i, item] of route.entries()) {
    const p = item.station.policy;
    if (!p) continue;
    const prefix = 'Этап ' + (i + 1) + '. ';
    if (p.shortest && (!item.links || item.links.length < 2 || item.links.some((edge) => edge.output)))
      return prefix + 'Для кратчайшей очереди соедините этап с двумя или более этапами без прямого выхода.';
    if (p.assist && item.station.channels < 2) return prefix + 'Для взаимопомощи нужно хотя бы два канала.';
    if (p.patience && item.station.noWait) return prefix + 'Тайм-аут несовместим с отказом без ожидания.';
    if (p.vehicles && !p.speed && !item.station.transfer) return prefix + 'Укажите время передачи или скорость.';
    if (p.speed) {
      const targets = destinations(item, route);
      if (!targets.length || targets.some((t) => !t || pathLength([item, ...(p.points ?? []), t]) / p.speed! < 0.000001))
        return prefix + 'Нужен путь ненулевой длины к этапу или выходу.';
    }
  }
  return '';
}

export function destinations(item: StationItem, route: StationItem[]) {
  if (item.targets) return item.targets;
  if (item.links) return item.links.map((link) => route.find((s) => s.id === link.to));
  return route.slice(item.station.order, item.station.order + 1);
}
export function pathLength(points: Point[]) {
  return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.z - points[i].z), 0);
}
export function pathPosition(points: Point[], fraction: number) {
  let remaining = pathLength(points) * fraction;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      len = Math.hypot(b.x - a.x, b.z - a.z);
    if (len && remaining <= len) return { x: a.x + ((b.x - a.x) * remaining) / len, z: a.z + ((b.z - a.z) * remaining) / len };
    remaining -= len;
  }
  return points[points.length - 1];
}
