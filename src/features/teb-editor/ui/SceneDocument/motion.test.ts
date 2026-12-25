import { describe, it, expect } from 'vitest';
import type { SceneEvent, SimulationReport } from '../../../../shared/types/simulation';
import { initialItems, readItems, type SceneItem } from './catalog';
import { loadLine, steps } from './line';
import { frameAt, planMotion, maxMarkers } from './motion';
import { timeline, reading } from './timeline';
import { position } from './traffic';

const report: SimulationReport = {
  StartTime: 0,
  EndTime: 50,
  CreatedAt: '',
  ModelName: 'Линия',
  Sections: [],
  Charts: { TimeSeries: [], BlockEntries: [], QueueAverageTime: [], QueueAverageContent: [], FacilityUtilization: [], StorageUtilization: [], Tables: [] },
};
function event(time: number, id: number, name: string, change: number, block?: number): SceneEvent {
  return { Time: time, Transaction: id, Name: name, Delta: change, Kind: block ? 'block' : 'queue', Block: block ?? 1 };
}
const scene = loadLine('motion', 'Заводская линия');
const route = steps(scene);
const track = (events: SceneEvent[], items = scene, truncated = false) =>
  planMotion(items, steps(items), 'line', timeline(report, { Events: events, Truncated: truncated }, 2));
const between = [event(1, 1, 'BUSY1', 1), event(4, 1, 'BUSY1', -1), event(4, 1, 'MOVE1', 1), event(6, 1, 'MOVE1', -1)];

describe('Положение заявок в 3D', () => {
  it('воспроизводит передачу в модельном времени, пропуская очередь нулевой длины', () => {
    const plan = track([...between, event(6, 1, 'WAIT2', 1), event(6, 1, 'WAIT2', -1), event(6, 1, 'BUSY2', 1)]);
    const mid = frameAt(plan, 5);
    expect(mid).toHaveLength(1);
    expect(mid[0]).toMatchObject({
      id: 1,
      phase: 'move',
      fraction: 0.5,
      from: { item: { id: route[0].id } },
      to: { phase: 'work', item: { id: route[1].id } },
    });
    expect(frameAt(plan, 6)[0].phase).toBe('work');
    expect(frameAt(plan, 5)).toEqual(mid);
    expect(frameAt(plan, 0.5)).toEqual([]);
  });
  it('направляет прибывающую заявку в хвост очереди, если другая уже ждёт', () => {
    const plan = track([...between.slice(0, 3), event(5, 9, 'WAIT2', 1), event(6, 1, 'MOVE1', -1), event(6, 1, 'WAIT2', 1), event(9, 9, 'WAIT2', -1)]);
    expect(frameAt(plan, 5.5)[0]).toMatchObject({ to: { phase: 'wait' }, targetSlot: 1 });
    expect(frameAt(plan, 7).map((m) => m.id)).toEqual([9, 1]);
    expect(frameAt(plan, 10)[0]).toMatchObject({ id: 1, slot: 0 });
  });
  it('не показывает один транзакт дважды при пересечении блока с очередью', () => {
    const items: SceneItem[] = [
      { ...scene[0], binding: 'queue:WAIT' },
      { ...scene[1], binding: 'block:3' },
    ];
    const plan = planMotion(
      items,
      [],
      'current',
      timeline(report, {
        Events: [event(1, 2, 'WAIT', 1), event(1, 2, 'ADVANCE', 1, 3), event(6, 2, 'ADVANCE', -1, 3), event(6, 2, 'WAIT', -1)],
        Truncated: false,
      }),
    );
    expect(frameAt(plan, 4)).toHaveLength(1);
    expect(plan.links).toHaveLength(0);
    expect(frameAt(plan, 6)).toEqual([]);
  });
  it('прекращает показ при неизвестном составе, возобновляет после опустошения', () => {
    const plan = track([event(1, 2, 'WAIT1', 2), event(2, 7, 'WAIT1', -1), event(3, 3, 'WAIT1', -1), event(5, 8, 'WAIT1', 1)]);
    expect(frameAt(plan, 1)).toHaveLength(1);
    expect(frameAt(plan, 2)).toEqual([]);
    expect(frameAt(plan, 3)).toEqual([]);
    expect(frameAt(plan, 7)[0].id).toBe(8);
  });
  it('ограничивает только графику и не показывает события за пределами записи', () => {
    const events = Array.from({ length: 40 }, (_, i) => event(i, 1 + i, 'WAIT1', 1));
    const view = timeline(report, { Events: events, Truncated: false }, 2);
    expect(frameAt(track(events), 43)).toHaveLength(maxMarkers);
    expect(reading(view, 'queue:WAIT1', 43)?.value).toBe(40);
    expect(frameAt(track(events, scene, true), 39)).toEqual([]);
  });
  it('возвращает настройки вида и не накладывает крупные коробки друг на друга', () => {
    const item = initialItems('Заводская линия').find((i) => i.kind === 'queue')!;
    item.appearance = { scale: 0.4, rowLength: 8, markerScale: 1.6 };
    localStorage.setItem('test-marker', JSON.stringify([item]));
    const [restored] = readItems('test-marker', 'Своя сцена');
    expect(restored.appearance?.showIds).toBeUndefined();
    const pos = (n: number) => position({ item: restored, phase: 'wait' }, { width: 2, depth: 1, base: 0 }, n);
    expect(pos(0).distanceTo(pos(1))).toBeGreaterThan(0.38 * 1.6);
  });
});
