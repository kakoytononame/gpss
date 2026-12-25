import { describe, it, expect } from 'vitest';
import type { SceneItem } from './catalog';
import { newItem } from './catalog';
import { lineText, steps, defaultFlow, validateLine, type StationItem } from './line';
import { decodeScene, encodeScene } from './sceneFile';
import { confidence95 } from './experimentReport';
import { sceneMetrics } from './sceneMetrics';
import { timeline } from './timeline';
import { frameAt, planMotion } from './motion';
import { pathPosition, type Policy } from './operatingRules';
import { buildConstructorModel } from './constructorModel';
const station = (id: number, policy?: Policy): StationItem => ({
  kind: 'machine',
  id,
  x: (id - 1) * 7,
  z: 0,
  turns: 0,
  station: { order: id, duration: 3, limit: 0, channels: 2, policy },
});
const stream = { entry: 1, interval: 3, priority: 5, population: 4, exponential: false };
const flow = { ...defaultFlow, warmUp: 10, streams: [stream, { ...stream, entry: 2, population: 0, priority: 1 }] };
function event(Time: number, Name: string, Delta = 1, Transaction = 1) {
  return { Time, Name, Delta, Transaction, Block: 1, Kind: 'queue' as const };
}
const view = (...journal: ReturnType<typeof event>[]) => ({ ...timeline(null, null), journal, available: true });

describe('Сеть 3D', () => {
  it('хранит версии параметров, классы, таймеры, источник и общий ресурс', () => {
    const items = [station(1, { patience: 5, discipline: 'Priority', pool: true, shift: 12, rest: 4, failure: 9, repair: 2 }), station(2, { assist: true })];
    const data = decodeScene(encodeScene(items, flow));
    expect(data).toEqual({ items, flow });
    const program = lineText(steps(data.items), data.flow);
    for (const command of [
      'GENERATE ,,0,4',
      'THINK1 ADVANCE 3',
      'GENERATE 3,,,10000',
      'PRIORITY P$Rank',
      'SPLIT 1,TIMER1',
      'LINK LINE1,PR',
      'QUEUE DOWN1',
      'QUEUE REST1',
      'ENTER FLEET',
      'QUEUE TIMEOUT1',
      'ADVANCE (P$Svc/P$Team)',
      'GENERATE 130',
    ])
      expect(program).toContain(command);
  });
  it('проверяет независимую достижимость и не возвращает поток на переиспользованный номер', () => {
    const route = [
      { ...station(1), links: [] },
      { ...station(2), links: [] },
    ];
    expect(validateLine(route, flow)).toBe('');
    expect(validateLine(route, defaultFlow)).toContain('недостижим');
    expect(newItem([route[0]], 'box', [2]).id).not.toBe(2);
    expect(() => encodeScene([route[0]], flow)).toThrow('Входной этап');
    expect(validateLine(route, { ...flow, streams: [{ ...stream, priority: 100 }] })).not.toBe('');
    expect(buildConstructorModel([station(1)], { ...defaultFlow, resources: 2 }).model).not.toBeNull();
  });
  it('считает повторные циклы одного номера и переносит незавершённые заявки через границу разогрева', () => {
    const data = view(
      event(1, 'WAIT1'),
      event(3, 'WAIT1', -1),
      event(3, 'BUSY1'),
      event(6, 'BUSY1', -1),
      event(6, 'DONE1'),
      event(8, 'WAIT1'),
      event(9, 'WAIT1', -1),
      event(9, 'TIMEOUT1'),
      event(9, 'LOSS1'),
      event(10, 'WAIT1'),
    );
    const m = sceneMetrics([station(1)], data, 12, 4)!;
    expect(m).toMatchObject({ initial: 1, arrived: 2, completed: 1, lost: 1, active: 1, meanTime: 5 });
    expect(m.stages[0]).toMatchObject({ entered: 2, served: 1, lost: 1, meanWait: null, meanQueue: 3 / 8, utilization: 2 / 16 });
  });
  it('считает QT по числу входов отдельно от ожидания обслуженных', () => {
    const data = view(event(1, 'WAIT1'), event(2, 'WAIT1', 1, 2), event(5, 'WAIT1', -1));
    expect(sceneMetrics([station(1)], data, 8, 0, true)?.stages[0]).toMatchObject({ meanWait: 4, queueTime: 2 });
  });
  it('путь и скорость согласованы с GPSS при обрыве и завершении поездки', () => {
    const queue: SceneItem = { id: 3, x: 2, z: 0, turns: 0, kind: 'queue', observe: 2 };
    const list = [station(1, { speed: 1, vehicles: 1 }), station(2), queue];
    const route = steps(list);
    expect(lineText(route, defaultFlow)).toContain('ADVANCE 7.00000000');
    for (const end of [[], [event(10, 'MOVE1', -1), event(10, 'WAIT2')]]) {
      const plan = planMotion(list, route, 'line', view(event(3, 'MOVE1'), ...end));
      const [marker] = frameAt(plan, 4);
      expect(marker.to?.item.id).toBe(2);
      expect(marker.fraction).toBeCloseTo(1 / 7);
    }
    const points = [
      { x: 0, z: 0 },
      { x: 0, z: 4 },
      { x: 3, z: 4 },
    ];
    expect(pathPosition(points, 5 / 7)).toEqual({ x: 1, z: 4 });
  });
  it('доверительный интервал использует число реализаций', () => {
    expect(confidence95([1])).toEqual([null, null]);
    expect(confidence95([1, 3])[0]).toBeCloseTo(-10.7062, 4);
    expect(confidence95([3, 3, 3])).toEqual([3, 3]);
  });
  it('выбор кратчайшей очереди учитывает только этапы', () => {
    const first = {
      ...station(1, { shortest: true }),
      links: [
        { to: 2, weight: 1 },
        { to: 3, weight: 1 },
      ],
    };
    const route = [first, { ...station(2), links: [] }, { ...station(3), links: [] }];
    expect(lineText(route, defaultFlow)).toContain('TEST L Q$WAIT3,P$Best');
    expect(validateLine([{ ...first, links: [] }, station(2)], defaultFlow)).toContain('кратчайшей');
  });
});
