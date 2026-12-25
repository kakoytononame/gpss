import { createElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { initialItems, newItem } from './catalog';
import { BlockSettings } from './BlockSettings';
import { configure, defaultFlow, lineBinding, lineText, loadLine, removeItem, steps, storableItems, validStation, validateLine } from './line';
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
  it('генерирует ровно прежнюю модель без разброса и передачи, а с ними вставляет ADVANCE с разбросом и MOVE перед DONE', () => {
    const base = initialItems('Своя сцена');
    const a = newItem(base, 'machine');
    const b = newItem([a], 'robot');
    const legacy = configure(configure([a, b], a.id, { station: { order: 1, channels: 2, duration: 6, limit: 0 } }), b.id, {
      station: { order: 2, channels: 1, duration: 3, limit: 0 },
    });
    const expectedLegacy = [
      'UNIT1 STORAGE 2',
      'UNIT2 STORAGE 1',
      'GENERATE 4',
      'QUEUE WAIT1',
      'ENTER UNIT1',
      'DEPART WAIT1',
      'QUEUE BUSY1',
      'ADVANCE 6',
      'DEPART BUSY1',
      'LEAVE UNIT1',
      'QUEUE DONE1',
      'QUEUE WAIT2',
      'ENTER UNIT2',
      'DEPART WAIT2',
      'QUEUE BUSY2',
      'ADVANCE 3',
      'DEPART BUSY2',
      'LEAVE UNIT2',
      'QUEUE DONE2',
      'TERMINATE',
      'GENERATE 120',
      'TERMINATE 1',
      'START 1',
    ].join('\n');
    expect(lineText(steps(legacy), defaultFlow)).toBe(expectedLegacy);

    const explicitZero = configure(
      configure(legacy, a.id, {
        station: { order: 1, channels: 2, duration: 6, limit: 0, spread: 0, transfer: 0, transferSpread: 0 },
      }),
      b.id,
      { station: { order: 2, channels: 1, duration: 3, limit: 0, spread: 0, transfer: 0, transferSpread: 0 } },
    );
    expect(lineText(steps(explicitZero), defaultFlow)).toBe(expectedLegacy);

    const extended = configure(
      configure(legacy, a.id, {
        station: { order: 1, channels: 2, duration: 6, limit: 0, spread: 1.5, transfer: 2, transferSpread: 0 },
      }),
      b.id,
      { station: { order: 2, channels: 1, duration: 3, limit: 0, spread: 0.5, transfer: 1.25, transferSpread: 0.25 } },
    );
    const lines = lineText(steps(extended), defaultFlow).split('\n');
    expect(lines).toEqual([
      'UNIT1 STORAGE 2',
      'UNIT2 STORAGE 1',
      'GENERATE 4',
      'QUEUE WAIT1',
      'ENTER UNIT1',
      'DEPART WAIT1',
      'QUEUE BUSY1',
      'ADVANCE 6,1.5',
      'DEPART BUSY1',
      'LEAVE UNIT1',
      'QUEUE MOVE1',
      'ADVANCE 2',
      'DEPART MOVE1',
      'QUEUE DONE1',
      'QUEUE WAIT2',
      'ENTER UNIT2',
      'DEPART WAIT2',
      'QUEUE BUSY2',
      'ADVANCE 3,0.5',
      'DEPART BUSY2',
      'LEAVE UNIT2',
      'QUEUE MOVE2',
      'ADVANCE 1.25,0.25',
      'DEPART MOVE2',
      'QUEUE DONE2',
      'TERMINATE',
      'GENERATE 120',
      'TERMINATE 1',
      'START 1',
    ]);
  });
  it('валидирует разброс, передачу, минимум 0.01 и сохраняет последнюю валидную конфигурацию в storableItems', () => {
    const base = { order: 1, channels: 2, duration: 5, limit: 3 };
    expect(validStation({ ...base, spread: 0.01, transfer: 0.01, transferSpread: 0 })).toBe(true);
    expect(validStation({ ...base, duration: 100000, spread: 99999.99, transfer: 100000, transferSpread: 99999.99 })).toBe(true);
    expect(validStation({ ...base, spread: 5 })).toBe(false);
    expect(validStation({ ...base, spread: 6 })).toBe(false);
    expect(validStation({ ...base, spread: -0.5 })).toBe(false);
    expect(validStation({ ...base, spread: 0.005 })).toBe(false);
    expect(validStation({ ...base, spread: 1e-7 })).toBe(false);
    expect(validStation({ ...base, transfer: -1 })).toBe(false);
    expect(validStation({ ...base, transfer: 0.009 })).toBe(false);
    expect(validStation({ ...base, transfer: 100001 })).toBe(false);
    expect(validStation({ ...base, transfer: 0, transferSpread: 0.5 })).toBe(false);
    expect(validStation({ ...base, transfer: undefined, transferSpread: 0.1 })).toBe(false);
    expect(validStation({ ...base, transfer: 2, transferSpread: 2 })).toBe(false);
    expect(validStation({ ...base, transfer: 2, transferSpread: 2.5 })).toBe(false);
    expect(validStation({ ...base, transfer: 2, transferSpread: 0.001 })).toBe(false);

    const item = newItem(initialItems('Своя сцена'), 'machine');
    const prev = configure([item], item.id, {
      station: { order: 1, channels: 2, duration: 8, limit: 4, spread: 1.5, transfer: 2.5, transferSpread: 0.5 },
    });
    const invalidSpread = configure(prev, item.id, {
      station: { order: 1, channels: 2, duration: 8, limit: 4, spread: 8, transfer: 2.5, transferSpread: 0.5 },
    });
    expect(validateLine(steps(invalidSpread), defaultFlow)).toContain('Разброс обработки');
    expect(() => lineText(steps(invalidSpread), defaultFlow)).toThrow();
    expect(storableItems(invalidSpread, prev)[0].station).toEqual({
      order: 1,
      channels: 2,
      duration: 8,
      limit: 4,
      spread: 1.5,
      transfer: 2.5,
      transferSpread: 0.5,
    });

    const invalidTransferSpread = configure(prev, item.id, {
      station: { order: 1, channels: 2, duration: 8, limit: 4, spread: 1.5, transfer: 0, transferSpread: 0.5 },
    });
    expect(validateLine(steps(invalidTransferSpread), defaultFlow)).toContain('нулевом времени передачи');
    expect(lineText(steps(prev), defaultFlow)).not.toMatch(/\d+e[+-]\d+/i);
  });
  it('отображает и обновляет расширенные поля расчёта в BlockSettings с одной подсказкой', () => {
    const item = configure([newItem(initialItems('Своя сцена'), 'machine')], 0, {
      station: { order: 1, channels: 1, duration: 5, limit: 0 },
    })[0];
    const route = steps([item]);
    const change = vi.fn();
    const view = timeline(null, null, 1);

    const { container, rerender } = render(createElement(BlockSettings, { item, route, source: 'line', view, change }));
    expect(container.querySelectorAll('.scene-config p')).toHaveLength(1);
    const spreadInput = screen.getByLabelText('Разброс обработки (±)');
    const transferInput = screen.getByLabelText('Время передачи');
    const transferSpreadInput = screen.getByLabelText('Разброс передачи (±)');
    expect((spreadInput as HTMLInputElement).value).toBe('0');
    expect((transferInput as HTMLInputElement).value).toBe('0');
    expect((transferSpreadInput as HTMLInputElement).disabled).toBe(true);

    fireEvent.change(spreadInput, { target: { value: '1.5' } });
    expect(change).toHaveBeenLastCalledWith({ station: expect.objectContaining({ spread: 1.5 }) });

    fireEvent.change(transferInput, { target: { value: '2' } });
    expect(change).toHaveBeenLastCalledWith({ station: expect.objectContaining({ transfer: 2, transferSpread: 0 }) });

    const withTransfer = configure([item], item.id, {
      station: { order: 1, channels: 1, duration: 5, limit: 0, transfer: 2, transferSpread: 0.5 },
    })[0];
    rerender(createElement(BlockSettings, { item: withTransfer, route: steps([withTransfer]), source: 'line', view, change }));
    expect((screen.getByLabelText('Разброс передачи (±)') as HTMLInputElement).disabled).toBe(false);

    fireEvent.change(screen.getByLabelText('Время передачи'), { target: { value: '0' } });
    expect(change).toHaveBeenLastCalledWith({ station: expect.objectContaining({ transfer: 0, transferSpread: 0 }) });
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
