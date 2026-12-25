import { itemTitle, type SceneItem, type RouteLink } from './catalog';
import type { StationItem } from './line';

export function manualRoute(route: StationItem[]) {
  return route.some((item) => item.links !== undefined);
}

export function startOf(route: StationItem[]) {
  const chosen = route.find((item) => item.start);
  if (chosen) return chosen;
  const incoming = new Set(route.flatMap((item) => item.links?.map((edge) => edge.to) ?? []));
  return route.find((item) => !incoming.has(item.id)) ?? route[0];
}

export function steps(items: SceneItem[]) {
  const stages = items.filter((i): i is StationItem => !!i.station).sort((a, b) => a.station.order - b.station.order || a.id - b.id);
  return stages.map((s, i) => {
    if (!s.station.policy?.speed) return s;
    const targets = s.links ? s.links.map((e) => items.find((item) => item.id === e.to)) : [stages[i + 1] ?? items.find((item) => item.observe === -1)];
    return { ...s, targets };
  });
}

export function manualItems(items: SceneItem[]) {
  const route = steps(items);
  if (manualRoute(route)) return items;
  const exit = items.find((i) => i.observe === -1);
  return items.map((item) => {
    if (!item.station) return item;
    const next = route[item.station.order];
    const links: RouteLink[] = next ? [{ to: next.id, weight: 1 }] : exit ? [{ to: exit.id, weight: 1, output: true }] : [];
    return { ...item, links };
  });
}

export function sequentialItems(items: SceneItem[]) {
  return items.map((i) => ({ ...i, links: undefined, start: undefined, inlet: undefined }));
}

export function startAt(items: SceneItem[], id: number, inlet?: number) {
  return manualItems(items).map((i) => ({ ...i, start: i.id === id || undefined, inlet: i.id === id ? inlet : undefined }));
}

export function setLink(items: SceneItem[], from: number, to: number, weight: number | null) {
  return manualItems(items).map((i) => {
    if (i.id !== from) return i;
    const links = (i.links ?? [])
      .filter((link) => weight !== null || link.to !== to)
      .map((link) => (link.to === to && weight !== null ? { ...link, weight } : link));
    return { ...i, links };
  });
}

// Смена роли, удаление и повторное использование номера не должны переносить старые связи.
export function cleanRoutes(items: SceneItem[]) {
  const route = steps(items);
  const manual = manualRoute(route);
  const stations = new Set(route.map((i) => i.id));
  const exits = new Set(items.filter((i) => i.observe === -1).map((i) => i.id));
  const free = new Set(items.filter((i) => !i.station && i.observe === undefined).map((i) => i.id));
  return items.map((i) => {
    if (!i.station || !manual) return { ...i, start: undefined, inlet: undefined, links: undefined };
    return {
      ...i,
      inlet: i.start && i.inlet !== undefined && free.has(i.inlet) ? i.inlet : undefined,
      links: (i.links ?? []).filter((link) => (link.output ? exits.has(link.to) : stations.has(link.to))),
    };
  });
}

export function queueAvailable(items: SceneItem[], id: number, target: number) {
  return !items.some((i) => i.id !== id && i.observe === target);
}

export function connect(items: SceneItem[], fromId: number, toId: number, via: number | null = null): { items: SceneItem[]; message: string } {
  const from = items.find((i) => i.id === fromId);
  let to = items.find((i) => i.id === toId);
  const fail = (message: string) => ({ items, message });
  if (!from || !to) return fail('Выберите два объекта.');
  if (via !== null) {
    if (fromId === toId || via === toId || via === fromId) return { items, message: 'Выберите другой этап.' };
    const queue = items.find((i) => i.id === via);
    if (!queue || queue.kind !== 'queue' || queue.station || queue.observe !== undefined) return fail('Выберите свободную очередь.');
    const existing = manualItems(items)
      .find((i) => i.id === fromId)
      ?.links?.some((e) => e.to === toId);
    const direct = existing ? { items, message: '' } : connect(items, fromId, toId);
    if (!existing && direct.items === items) return direct;
    const attached = connect(direct.items, via, toId);
    if (attached.items === direct.items) return fail(attached.message);
    return { items: attached.items, message: 'Добавлено · ' + itemTitle(from) + ' → ' + itemTitle(queue) + ' → ' + itemTitle(to) };
  }
  if (fromId === toId) return fail('Укажите другой объект назначения.');
  const message = 'Добавлено · ' + itemTitle(from) + ' → ' + itemTitle(to);
  const inlet = !from.station && from.kind === 'entry' && from.observe === undefined;
  const observer = !from.station && from.kind === 'queue';
  if (from.observe === -1 || (!from.station && from.kind === 'exit')) return fail('Выход завершает маршрут. Выберите другой начальный объект.');
  if (!observer && from.observe !== undefined) return fail('Очередь связана с этапом. Начните переход от самого этапа.');
  if (!to.station && to.kind === 'entry') return fail('Вход можно выбрать только в начале маршрута.');
  const observed = to.observe;
  if (observed !== undefined && observed >= 0) to = items.find((i) => i.id === observed);
  if (!to) return fail('У очереди нет связанного этапа.');
  if (to.id === fromId) return fail('Объект уже связан с этой очередью.');
  if (!to.station && to.kind === 'queue') return fail('Сначала соедините очередь с этапом обслуживания, затем направьте к ней поток.');
  const out = to.observe === -1 || (!to.station && to.kind === 'exit');
  if ((inlet || observer) && out) return fail('Выберите этап обработки перед выходом.');
  const target = to.id;
  let next = manualItems(items);
  let order = steps(next).length;
  function promote(id: number) {
    next = next.map((i) => (i.id !== id || i.station ? i : { ...i, station: { order: ++order, channels: 1, limit: 0, duration: 5 }, links: [] }));
  }
  if (!inlet && !observer) promote(fromId);
  if (out) next = next.map((i) => (i.id === target ? { ...i, observe: -1 } : i));
  else promote(target);
  if (inlet) return { items: startAt(next, target, fromId), message };
  if (observer) {
    if (!queueAvailable(next, fromId, target)) return fail('У этапа уже есть отдельная очередь. Сначала отсоедините её.');
    return { items: next.map((i) => (i.id === fromId ? { ...i, observe: target, station: null } : i)), message };
  }
  if (next.find((i) => i.id === fromId)?.links?.some((e) => e.to === target)) return fail('Такая связь уже есть.');
  const edge: RouteLink = out ? { to: target, weight: 1, output: true } : { to: target, weight: 1 };
  const first = startOf(steps(items));
  next = next.map((i) => (i.id === fromId ? { ...i, links: [...(i.links ?? []), edge] } : i));
  // При замыкании цикла сохраняем исходный вход, даже если его добавили позже других станций.
  if (first && !first.start && target === first.id) {
    const route = steps(next);
    const incoming = new Set(route.flatMap((step) => step.links?.map((link) => link.to) ?? []));
    if (route.every((step) => incoming.has(step.id))) next = startAt(next, first.id);
  }
  return { items: next, message };
}

export function routeBinding(item: SceneItem, route: StationItem[]) {
  if (item.observe === -1 && manualRoute(route)) return 'queue:OUT' + item.id;
  if (!item.station && route.some((s) => s.inlet === item.id)) return 'queue:INPUT';
  return undefined;
}

export function share(weight: number, links: RouteLink[]) {
  const total = links.reduce((n, edge) => n + edge.weight, 0);
  return ((100 * weight) / total).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' %';
}
