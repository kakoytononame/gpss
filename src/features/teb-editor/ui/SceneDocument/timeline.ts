import type { SceneTrace, SceneEvent, SimulationReport } from '../../../../shared/types/simulation';
import { sample, seriesKey, type SceneSeries } from './playback';

export interface Timeline {
  data: Map<string, SceneSeries>;
  events: Map<string, SceneEvent[]>;
  blocks: Map<string, string>;
  through: number;
  available: boolean;
  journal: readonly SceneEvent[];
}

export function timeline(report: SimulationReport | null, trace: SceneTrace | null, stationCount = 0, outputs: number[] = []): Timeline {
  const data = new Map<string, SceneSeries>();
  const events = new Map<string, SceneEvent[]>();
  const blocks = new Map<string, string>();
  const through = trace?.Truncated ? (trace.Events.at(-1)?.Time ?? 0) : Infinity;
  const available = !!trace?.Events.length;
  const journal = trace?.Events ?? [];
  for (const s of report?.Charts.TimeSeries ?? []) data.set(seriesKey(s), s);
  if (report) {
    for (const id of outputs) {
      const name = 'OUT' + id;
      if (!data.has('queue:' + name)) data.set('queue:' + name, { Name: name, Kind: 'queue', Points: [[0, 0]] });
    }
    for (let i = 1; i <= stationCount; i++)
      for (const prefix of ['WAIT', 'BUSY', 'MOVE', 'DONE', 'LOSS', 'REST', 'DOWN', 'DOCK']) {
        const name = prefix + i;
        if (!data.has('queue:' + name)) data.set('queue:' + name, { Name: name, Kind: 'queue', Points: [[0, 0]] });
      }
  }
  for (const row of report?.Sections.find((s) => s.Id === 'blocks')?.Rows ?? []) {
    const key = 'block:' + row[1];
    blocks.set(key, '№' + row[1] + ' ' + row[2] + (row[0] ? ' · ' + row[0] : ''));
    // На старом сервере известно только состояние на момент отчёта.
    data.set(key, { Name: row[1], Kind: 'block', Points: available ? [[0, 0]] : [[report!.EndTime, Number(row[4])]] });
  }
  if (!report || !available) return { data, events, blocks, through, available, journal };
  for (const e of journal) {
    const key = e.Kind + ':' + (e.Kind === 'block' ? e.Block : e.Name);
    const list = events.get(key);
    if (list) list.push(e);
    else events.set(key, [e]);
  }
  for (const [key, list] of events) {
    const points: SceneSeries['Points'] = [[0, 0]];
    let value = 0;
    for (const e of list) {
      if (e.Time >= through) break;
      value += e.Delta;
      if (points[points.length - 1][0] === e.Time) points[points.length - 1][1] = value;
      else points.push([e.Time, value]);
    }
    const first = list[0];
    data.set(key, { Name: first.Kind === 'block' ? String(first.Block) : first.Name, Kind: first.Kind, Points: points });
  }
  return { data, events, blocks, through, available, journal };
}

export function reading(view: Timeline, key: string, time: number) {
  const series = view.data.get(key);
  if (!series || (time >= view.through && (series.Kind === 'block' || series.Kind === 'queue'))) return null;
  return sample(series, time);
}

export function occupants(events: SceneEvent[], time: number) {
  const current = new Map<number, { entered: number; units: number }>();
  let entered = 0,
    departed = 0,
    unmatched = false;
  for (const e of events) {
    if (e.Time > time) break;
    const previous = current.get(e.Transaction);
    const units = (previous?.units ?? 0) + e.Delta;
    if (e.Delta > 0) entered += e.Delta;
    else departed -= e.Delta;
    if (units < 0) unmatched = true;
    if (units <= 0) current.delete(e.Transaction);
    else current.set(e.Transaction, { units, entered: previous?.entered ?? e.Time });
  }
  return { current, entered, departed, unmatched };
}

export function eventWindow(events: SceneEvent[], time: number, start = 0) {
  let left = 0,
    right = events.length;
  while (left < right) {
    const mid = (left + right) >>> 1;
    if (events[mid].Time <= time) left = mid + 1;
    else right = mid;
  }
  const end = left;
  left = 0;
  right = end;
  while (left < right) {
    const mid = (left + right) >>> 1;
    if (events[mid].Time < time) left = mid + 1;
    else right = mid;
  }
  const prev = events[left - 1];
  return {
    previous: prev && prev.Time >= start ? prev : undefined,
    next: events[end],
    recent: events
      .slice(Math.max(0, end - 12), end)
      .filter((e) => e.Time >= start)
      .reverse(),
  };
}

export const formatValue = (n: number) => String(Number(n.toFixed(3)));
