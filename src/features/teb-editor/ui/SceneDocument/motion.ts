import { pathLength } from './operatingRules';
import type { SceneItem } from './catalog';
import type { Source, StationItem } from './line';
import { bindingFor } from './playback';
import { manualRoute, startOf } from './routes';
import type { Timeline } from './timeline';

export type Phase = 'wait' | 'work' | 'move' | 'exit' | 'loss';
export interface Stop {
  item: SceneItem;
  phase: Phase;
  next?: Stop;
}
interface Visit {
  stop: Stop;
  id: number;
  start: number;
  end: number;
  units: number;
  previous?: Stop;
  target?: Stop;
  entrySlot: number;
  targetSlot?: number;
}
export interface MotionPlan {
  visits: Visit[];
  links: [Stop, Stop][];
  through: number;
}
export interface Marker {
  id: number;
  stop: Stop;
  phase: Phase;
  slot: number;
  progress: number;
  from?: Stop;
  to?: Stop;
  fraction: number;
  targetSlot?: number;
}

function bindings(items: SceneItem[], route: StationItem[], source: Source) {
  const nodes = new Map<string, Stop>();
  const links: [Stop, Stop][] = [];
  const paths = new Map<string, Stop>();
  const link = (a?: Stop, b?: Stop) => {
    if (a && b && a !== b) links.push([a, b]);
  };
  if (source === 'line') {
    const output = items.find((i) => i.observe === -1);
    const exit: Stop | undefined = output ? { item: output, phase: 'exit' } : undefined;
    const stations = route.map((item) => {
      const n = item.station.order;
      const wait: Stop = { item: items.find((i) => i.observe === item.id) ?? item, phase: 'wait' };
      const work: Stop = { item, phase: 'work' };
      nodes.set('queue:WAIT' + n, wait);
      nodes.set('queue:BUSY' + n, work);
      nodes.set('queue:DOCK' + n, { item, phase: 'wait' });
      nodes.set('queue:LOSS' + n, { item: wait.item, phase: 'loss' });
      if (wait.item !== work.item) link(wait, work);
      return { wait, work };
    });
    const manual = manualRoute(route);
    const byId = new Map(stations.map((s) => [s.work.item.id, s]));
    const exits = new Map<number, Stop>();
    for (const item of items.filter((i) => i.observe === -1)) {
      const destination: Stop = { item, phase: 'exit' };
      exits.set(item.id, destination);
      if (manual) nodes.set('queue:OUT' + item.id, destination);
    }
    const first = startOf(route);
    const input = items.find((i) => i.id === first?.inlet);
    if (manual && input && first) {
      const origin: Stop = { item: input, phase: 'work' };
      nodes.set('queue:INPUT', origin);
      const station = byId.get(first.id)!;
      link(origin, station.wait.item === first ? station.work : station.wait);
    }
    stations.forEach(({ work }, i) => {
      if (manual) {
        const outgoing = work.item.links ?? [];
        const destinations = outgoing.map((edge) => {
          const target = byId.get(edge.to);
          if (edge.output) return exits.get(edge.to);
          if (!target) return undefined;
          return work.item.station?.policy?.speed || target.wait.item === target.work.item ? target.work : target.wait;
        });
        destinations.forEach((target, k) => {
          link(work, target);
          if (target) paths.set('PATH' + (i + 1) + 'X' + (k + 1), target);
        });
        nodes.set('queue:MOVE' + (i + 1), { item: work.item, phase: 'move', next: destinations.length === 1 ? destinations[0] : undefined });
        return;
      }
      const station = stations[i + 1];
      const next = station ? (work.item.station?.policy?.speed || station.wait.item === station.work.item ? station.work : station.wait) : exit;
      nodes.set('queue:MOVE' + (i + 1), { item: work.item, phase: 'move', next });
      link(work, next);
    });
    if (!manual && exit) nodes.set('queue:DONE' + route.length, exit);
  } else {
    for (const item of items) {
      const key = bindingFor(item, source === 'demo');
      if (!key || nodes.has(key)) continue;
      const phase: Phase =
        source === 'demo' ? (item.stage === 'WAITING' ? 'wait' : item.stage === 'FINISHED' ? 'exit' : 'work') : key.startsWith('queue:') ? 'wait' : 'work';
      nodes.set(key, { item, phase });
    }
    if (source === 'demo') {
      const stops = ['WAITING', 'WORKING', 'TRANSIT', 'FINISHED'].map((s) => nodes.get('queue:' + s)).filter((s): s is Stop => !!s);
      stops.forEach((s, i) => link(stops[i - 1], s));
    }
  }
  return { nodes, links, paths };
}

// Строим интервалы пребывания один раз, не полагаясь на порядок отрисовки или направление перемотки.
export function planMotion(items: SceneItem[], route: StationItem[], source: Source, view: Timeline): MotionPlan {
  const { nodes, links, paths } = bindings(items, route, source);
  const visits: Visit[] = [];
  const open = new Map<Stop, Map<number, Visit>>();
  const previous = new Map<number, Visit>();
  const seen = new Set<string>();
  const remaining = new Map<Stop, number>();
  const unknown = new Set<Stop>();
  const generated = new Map<number, Stop>();
  const destination = new Map<number, Stop>();
  const pulses = new Map<number, Visit>();
  for (const event of view.journal) {
    const { Time: time, Transaction: id, Delta: delta } = event;
    if (time >= view.through) break;
    if (source === 'line' && event.Kind === 'queue') {
      const path = paths.get(event.Name);
      if (path) {
        if (delta > 0) destination.set(id, path);
        else destination.delete(id);
      }
      if (delta > 0 && event.Name.startsWith('STREAM')) {
        const pulse = pulses.get(id);
        if (pulse) pulse.end = Math.min(time, pulse.end);
      }
    }
    const stop = nodes.get(event.Kind + ':' + (event.Kind === 'block' ? event.Block : event.Name));
    if (!stop) continue;
    if (source === 'line' && event.Name === 'INPUT') {
      generated.set(id, stop);
      continue;
    }
    let active = open.get(stop);
    if (!active) {
      active = new Map();
      open.set(stop, active);
    }
    const visit = active.get(id);
    const balance = (remaining.get(stop) ?? 0) + delta;
    remaining.set(stop, balance);
    if (unknown.has(stop) || (delta < 0 && (!visit || visit.units + delta < 0))) {
      // GPSS допускает списание единиц очереди другим транзактом.
      // При неопределённом составе оставляем только числовой показатель.
      for (const member of active.values()) member.end = time;
      active.clear();
      if (balance > 0) unknown.add(stop);
      else unknown.delete(stop);
      continue;
    }
    if (visit) {
      visit.units += delta;
      if (visit.units <= 0) {
        visit.end = time;
        active.delete(id);
      }
      continue;
    }
    if (delta <= 0) continue;
    const ending = stop.phase === 'exit' || stop.phase === 'loss';
    const next: Visit = { stop, id, start: time, end: ending ? time + 1.6 : Infinity, units: delta, entrySlot: active.size };
    if (stop.phase === 'move') next.target = destination.get(id);
    if (ending) pulses.set(id, next);
    if (!ending) active.set(id, next);
    visits.push(next);
  }
  for (const next of visits) {
    const { id, stop, start, end } = next;
    if (start === end && source !== 'current') continue;
    const last = previous.get(id);
    // Два привязанных показателя могут наблюдать один и тот же транзакт одновременно.
    const origin = last && last.end <= start && last.stop.phase !== 'exit' && last.stop.phase !== 'loss' ? last.stop : undefined;
    next.previous = origin ?? (!last || last.stop.phase === 'exit' || last.stop.phase === 'loss' ? generated.get(id) : undefined);
    if (last && origin?.phase === 'move') {
      if (!origin.item.station?.policy?.speed || (!last.target && !origin.next)) last.target = stop;
      last.targetSlot = next.entrySlot;
    }
    if (source === 'current' && origin && origin !== stop && origin.item.id !== stop.item.id) {
      const pair = origin.item.id + '>' + stop.item.id;
      if (!seen.has(pair)) {
        seen.add(pair);
        links.push([origin, stop]);
      }
    }
    if (!last || last.end <= end) previous.set(id, next);
  }
  // На выходе из последнего привязанного мгновенного блока показываем короткий
  // импульс поступления. Числовой счётчик остаётся равным состоянию GPSS.
  if (source === 'current')
    for (const visit of previous.values()) {
      if (visit.start === visit.end && visit.stop.phase === 'work') {
        visit.stop = { item: visit.stop.item, phase: 'exit' };
        visit.end += 1.6;
      }
    }
  return { visits, links, through: view.through };
}

export const maxMarkers = 24;

export function frameAt(plan: MotionPlan, time: number): Marker[] {
  if (time >= plan.through) return [];
  const markers: Marker[] = [];
  const counts = new Map<Stop, number>();
  const recentRemoval = new Map<Stop, number>();
  const shown = new Set<number>();
  for (const visit of plan.visits) {
    if (visit.start > time) break;
    const { stop, id, start, end } = visit;
    if (end <= time) {
      if (stop.phase === 'wait' && end > start) recentRemoval.set(stop, Math.max(end, recentRemoval.get(stop) ?? 0));
      continue;
    }
    if (shown.has(id)) continue;
    const slot = counts.get(stop) ?? 0;
    if (slot >= maxMarkers) continue;
    shown.add(id);
    counts.set(stop, slot + 1);
    const elapsed = time - start;
    const duration = end - start;
    const progress = Number.isFinite(duration) ? elapsed / duration : 0;
    if (stop.phase === 'move') {
      // Незавершённое перемещение не имеет отметки выхода. Не дорисовываем прибытие.
      const policy = stop.item.station?.policy;
      const to = visit.target ?? stop.next;
      const delay = policy?.speed && to ? pathLength([stop.item, ...(policy.points ?? []), to.item]) / policy.speed : stop.item.station?.transfer;
      const fraction = Number.isFinite(end) ? progress : Math.min(0.95, elapsed / (delay || 1));
      markers.push({ id, stop, slot, progress, phase: 'move', from: visit.previous, to: visit.target ?? stop.next, targetSlot: visit.targetSlot, fraction });
      continue;
    }
    const ending = stop.phase === 'exit' || stop.phase === 'loss';
    const transit = visit.previous?.phase === 'move';
    const from = transit ? undefined : visit.previous;
    const fraction = ending ? progress : Math.min(1, elapsed / Math.min(1.6, duration * 0.42));
    const approach = !transit && fraction < 1 && stop.phase !== 'loss';
    const shift = recentRemoval.get(stop) ?? -Infinity;
    const offset = stop.phase === 'wait' && start < shift ? Math.max(0, 1 - (time - shift) / 0.55) : 0;
    markers.push({
      id,
      stop,
      slot: slot + offset,
      progress,
      phase: approach ? 'move' : stop.phase,
      from: approach ? from : undefined,
      to: approach ? stop : undefined,
      fraction,
    });
  }
  return markers;
}
