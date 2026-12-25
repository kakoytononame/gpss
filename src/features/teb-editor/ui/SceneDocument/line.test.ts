import { describe, expect, it } from 'vitest';
import { initialItems, newItem } from './catalog';
import { configure, defaultFlow, lineBinding, lineText, loadLine, removeItem, steps, storableItems, validateLine } from './line';
import { eventWindow, occupants, reading, timeline } from './timeline';
import type { SceneEvent, SimulationReport } from '../../../../shared/types/simulation';

describe('Маршрут 3D-сцены', () => {
  it('не теряет объекты при дробном числе каналов и не переносит роли примера в свой маршрут', () => {
    const list = initialItems('Заводская линия');
    const demo = list.slice(0, 2).map((i) => ({ ...i, stage: 'WORKING' }));
    localStorage.setItem('line-draft', JSON.stringify(demo));
    expect(steps(loadLine('line-draft', 'Своя сцена'))).toHaveLength(0);
    const prev = configure(list, 0, { station: { order: 1, channels: 3, limit: 0, duration: 7 } });
    const bad = configure(prev, 0, { station: { order: 1, channels: 1.5, limit: 0, duration: 7 } });
    expect(storableItems(bad, prev)[0].station?.channels).toBe(3);
    localStorage.setItem('line-draft', JSON.stringify(bad));
    const restored = loadLine('line-draft', 'Своя сцена');
    expect(restored).toHaveLength(list.length);
    expect(restored[0].station?.channels).toBe(1);
    expect(restored[0].station?.duration).toBe(7);
  });
  it('превращает любой объект в этап и сохраняет порядок после переноса и удаления', () => {
    const base = initialItems('Своя сцена');
    const pump = newItem(base, 'process0');
    const desk = newItem([pump], 'service40');
    const queue = newItem([pump, desk], 'queue');
    const first = configure([pump, desk, queue], pump.id, { station: { order: 1, channels: 2, duration: 3, limit: 4 } });
    const next = configure(first, desk.id, { station: { order: 1, channels: 3, duration: 2.5, limit: 0 } });
    const items = configure(next, queue.id, { observe: pump.id });
    const route = steps(items);
    expect(route.map((i) => i.id)).toEqual([desk.id, pump.id]);
    expect(lineBinding(items[2], route)).toBe('queue:WAIT2');
    const code = lineText(route, defaultFlow);
    expect(code).toContain('UNIT1 STORAGE 3');
    expect(code).toContain('ADVANCE 2.5');
    expect(code).toContain('TEST L Q$WAIT2,4,OVER2');
    expect(code).not.toContain('OVER1');
    const single = removeItem(items, desk.id);
    expect(steps(single)[0].station.order).toBe(1);
    expect(lineBinding(single[1], steps(single))).toBe('queue:WAIT1');
    expect(removeItem(single, pump.id)[0].observe).toBeUndefined();
  });
  it('сохраняет отключённые шаги и не включает пользовательские названия в текст GPSS', () => {
    const list = loadLine('factory-test', 'Заводская линия');
    expect(steps(list)).toHaveLength(2);
    const item = steps(list)[0];
    item.title = 'X\nGENERATE 99';
    expect(lineText(steps(list), defaultFlow)).not.toContain('GENERATE 99');
    const edited = steps(list).reduce((state, i) => configure(state, i.id, { station: null }), list);
    localStorage.setItem('factory-test', JSON.stringify(edited));
    expect(steps(loadLine('factory-test', 'Заводская линия'))).toEqual([]);
  });
  it('отклоняет пустой маршрут, нулевой интервал, дробные каналы и отрицательный лимит', () => {
    const route = steps(loadLine('validation', 'Заводская линия'));
    expect(validateLine([], defaultFlow)).not.toBe('');
    expect(validateLine(route, { ...defaultFlow, interval: 0 })).not.toBe('');
    route[0].station.channels = 1.5;
    expect(() => lineText(route, defaultFlow)).toThrow();
    route[0].station.channels = 1;
    route[0].station.limit = -1;
    expect(() => lineText(route, defaultFlow)).toThrow();
  });
});

const report: SimulationReport = {
  ModelName: 'Queue',
  StartTime: 0,
  EndTime: 20,
  CreatedAt: '',
  Sections: [{ Id: 'blocks', Label: '', Columns: [], Rows: [['', '1', 'QUEUE', '2', '0', '0']] }],
  Charts: {
    TimeSeries: [
      {
        Kind: 'queue',
        Name: 'Q',
        Points: [
          [0, 0],
          [20, 0],
        ],
      },
    ],
    QueueAverageContent: [],
    QueueAverageTime: [],
    StorageUtilization: [],
    FacilityUtilization: [],
    Tables: [],
    BlockEntries: [],
  },
};
const events: SceneEvent[] = [
  { Time: 1, Transaction: 3, Block: 1, Kind: 'block', Name: 'QUEUE', Delta: 1 },
  { Time: 1, Transaction: 3, Block: 1, Kind: 'queue', Name: 'Q', Delta: 2 },
  { Time: 4, Transaction: 3, Block: 1, Kind: 'block', Name: 'QUEUE', Delta: -1 },
  { Time: 4, Transaction: 3, Block: 2, Kind: 'queue', Name: 'Q', Delta: -1 },
  { Time: 4, Transaction: 9, Block: 1, Kind: 'queue', Name: 'Q', Delta: 1 },
  { Time: 5, Transaction: 9, Block: 2, Kind: 'queue', Name: 'Q', Delta: -1 },
  { Time: 6, Transaction: 3, Block: 2, Kind: 'queue', Name: 'Q', Delta: -1 },
];
describe('Журнал GPSS', () => {
  it('возвращает нулевое состояние до первого поступления и находит предыдущий момент за пределами 12 событий', () => {
    const view = timeline(report, { Events: events, Truncated: false }, 2);
    expect(reading(view, 'queue:BUSY2', 4)?.value).toBe(0);
    expect(reading(view, 'queue:DONE2', 4)?.value).toBe(0);
    const simultaneous = [events[0], ...Array(15).fill(events[2])];
    expect(eventWindow(simultaneous, 4).previous?.Time).toBe(1);
    expect(eventWindow(simultaneous, 4, 2).previous).toBeUndefined();
  });
  it('воспроизводит точное состояние между прореженными отсчётами и сохраняет порядок событий с равными метками', () => {
    const view = timeline(report, { Events: events, Truncated: false });
    expect(reading(view, 'queue:Q', 4)?.value).toBe(2);
    expect(reading(view, 'block:1', 3)?.value).toBe(1);
    expect(reading(view, 'block:1', 4)?.value).toBe(0);
    const changes = view.events.get('queue:Q')!;
    expect(Array.from(occupants(changes, 4).current)).toEqual([
      [3, { entered: 1, units: 1 }],
      [9, { entered: 4, units: 1 }],
    ]);
    expect(occupants(changes, 7).current.size).toBe(0);
    expect(occupants(changes, 2).current.get(3)?.units).toBe(2);
    expect(eventWindow(changes, 4).next?.Time).toBe(5);
  });
  it('не достраивает неизвестное состояние при обрыве журнала или старом сервере', () => {
    const view = timeline(report, { Events: events.slice(0, 4), Truncated: true });
    expect(reading(view, 'queue:Q', 3)?.value).toBe(2);
    expect(reading(view, 'queue:Q', 4)).toBeNull();
    const old = timeline(report, null);
    expect(old.available).toBe(false);
    expect(reading(old, 'block:1', 4)).toBeNull();
    expect(reading(old, 'block:1', 20)?.value).toBe(0);
  });
  it('не приписывает чужой выход ожидающей заявке', () => {
    expect(occupants([events[1], events[5]], 5).unmatched).toBe(true);
  });
});
