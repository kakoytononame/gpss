import { describe, expect, it } from 'vitest';
import { newItem, type SceneItem } from './catalog';
import { defaultFlow, lineBinding, loadLine, removeItem, steps, validateLine } from './line';
import { cleanRoutes, connect, manualRoute, sequentialItems, setLink, startOf } from './routes';
import { frameAt, planMotion } from './motion';
import { timeline } from './timeline';
import type { SceneEvent } from '../../../../shared/types/simulation';

function custom() {
  const items: SceneItem[] = [];
  for (const kind of ['entry', 'queue', 'machine', 'robot', 'exit', 'belt'] as const) items.push(newItem(items, kind));
  const inlet = connect(items, 0, 2, 1).items;
  const pair = connect(inlet, 2, 3).items;
  return connect(pair, 3, 4).items;
}
describe('Редактирование маршрутов', () => {
  it('сохраняет вход при добавлении обратного ребра к началу', () => {
    const items = custom().map((i) => ({ ...i, station: undefined, observe: undefined, inlet: undefined, start: undefined, links: undefined }));
    const pair = connect(connect(items, 2, 4).items, 3, 2).items;
    expect(startOf(steps(pair))?.id).toBe(3);
    expect(startOf(steps(connect(pair, 2, 3).items))?.id).toBe(3);
  });
  it('вставляет очередь в уже существующий переход шаблона без дублирования', () => {
    const items = loadLine('test-queue-link', 'Заводская линия');
    const queue = newItem(items, 'queue');
    const result = connect([...items, queue], 12, 13, queue.id).items;
    expect(result.at(-1)?.observe).toBe(13);
    expect(result.find((i) => i.id === 12)?.links).toEqual([{ to: 13, weight: 1 }]);
  });
  it('превращает обычные модели в этапы, сохраняет вход, очередь и выход', () => {
    const list = custom();
    localStorage.setItem('test-routes', JSON.stringify(list));
    const items = loadLine('test-routes', 'Своя сцена');
    const route = steps(items);
    expect(route.map((i) => i.id)).toEqual([2, 3]);
    expect(startOf(route)?.inlet).toBe(0);
    expect(items.slice(0, 5).map((i) => lineBinding(i, route))).toEqual(['queue:INPUT', 'queue:WAIT1', 'queue:BUSY1', 'queue:BUSY2', 'queue:OUT4']);
    expect(validateLine(route, defaultFlow)).toBe('');
    expect(connect(items, 2, 2).items).toBe(items);
    expect(connect(items, 2, 3).items).toBe(items);
    expect(connect(items, 4, 3).items).toBe(items);
  });
  it('при добавлении ветви в шаблон сохраняет начальные стрелки и позволяет вернуться к порядку этапов', () => {
    const old = loadLine('test-branches', 'Заводская линия');
    const list = setLink(connect(old, 12, 14).items, 12, 14, 3);
    expect(list.find((i) => i.id === 12)?.links).toEqual([
      { to: 13, weight: 1 },
      { to: 14, weight: 3 },
    ]);
    expect(list.find((i) => i.id === 13)?.links).toEqual([{ to: 15, weight: 1, output: true }]);
    expect(validateLine(steps(setLink(list, 12, 14, null)), defaultFlow)).toContain('недостижим');
    expect(manualRoute(steps(sequentialItems(list)))).toBe(false);
  });
  it('очищает связи удалённых объектов без неявного перенаправления', () => {
    const list = custom();
    const gone = cleanRoutes(removeItem(list, 3));
    expect(gone.find((i) => i.id === 2)?.links).toEqual([]);
    expect(steps(cleanRoutes(removeItem(list, 4)))[1].links).toEqual([]);
    expect(steps(cleanRoutes(removeItem(list, 0)))[0].inlet).toBeUndefined();
  });
  it('отображает стрелки и ведёт заявку по фактической ветви GPSS, включая повторную обработку', () => {
    const list = connect(connect(custom(), 2, 5).items, 3, 1).items;
    const event = (Time: number, Name: string, Delta = 1): SceneEvent => ({ Time, Transaction: 123, Kind: 'queue', Block: 1, Name, Delta });
    const journal = [
      event(1, 'INPUT'),
      event(1, 'BUSY1'),
      event(5, 'BUSY1', -1),
      event(5, 'MOVE1'),
      event(7, 'MOVE1', -1),
      event(7, 'BUSY2'),
      event(10, 'BUSY2', -1),
      event(10, 'WAIT1'),
      event(15, 'WAIT1', -1),
      event(15, 'BUSY1'),
      event(18, 'BUSY1', -1),
      event(18, 'MOVE1'),
      event(20, 'MOVE1', -1),
      event(20, 'BUSY3'),
    ];
    const plan = planMotion(list, steps(list), 'line', { ...timeline(null, null), journal });
    expect(plan.links.map(([a, b]) => [a.item.id, b.item.id])).toEqual(
      expect.arrayContaining([
        [0, 1],
        [1, 2],
        [2, 3],
        [2, 5],
        [3, 4],
        [3, 1],
      ]),
    );
    expect(frameAt(plan, 1.1)[0].from?.item.id).toBe(0);
    expect(frameAt(plan, 19)[0].to?.item.id).toBe(5);
    expect(frameAt(plan, 12)[0].stop.item.id).toBe(1);
    expect(frameAt(plan, 6)[0].to?.item.id).toBe(3);
  });
});
