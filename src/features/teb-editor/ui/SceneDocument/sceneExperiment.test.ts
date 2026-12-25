import { it, expect, describe } from 'vitest';
import { initialHistory, editHistory } from './sceneHistory';
import { lineText, steps, loadLine, flowProblem, defaultFlow, storableItems } from './line';
import { decodeScene, encodeScene } from './sceneFile';
import { layouts, collections, newItem } from './catalog';
import { reportCsv, seriesRows, seriesCsv } from './experimentReport';
import { replicationSeed } from './useSceneSeries';

describe('Эксперимент в 3D', () => {
  it('для повторных прогонов меняет число генератора и пропускает неопределённые показатели', () => {
    const seed = 2147483646;
    const seeds = Array.from({ length: 20 }, (_, i) => replicationSeed(seed, i));
    expect(new Set(seeds).size).toBe(20);
    expect(seeds[0]).toBe(seed);
    expect(seeds.every((v) => v > 0 && v <= seed)).toBe(true);
    const runs = [0, 1, 2].map((n) => ({
      route: [],
      flow: { ...defaultFlow, seed: seeds[n] },
      metrics: { arrived: n, completed: n, lost: 0, active: 0, meanTime: n ? 2 * n : null, stages: [] },
    }));
    expect(seriesRows(runs).at(-1)).toEqual(['Время в системе', 2, 3, 2, 4]);
    expect(seriesCsv(runs)).toContain('1;2147483646;0;0');
  });
  it('формирует интервалы, предельное число поступлений, отказы и воспроизводимый поток', () => {
    const route = steps(loadLine('flow-settings', 'Заводская линия'));
    route[0].station = { ...route[0].station, noWait: true, exponential: true };
    const code = lineText(route, { ...defaultFlow, exponential: true, seed: 312, batch: 25 });
    expect(code).toContain('GENERATE (Exponential(1,0,4)),,,25');
    expect(code).toContain('BUFFER\nTEST L Q$BUSY1,1,OVER1');
    expect(code).toContain('ADVANCE (Exponential(1,0,6))');
    expect(code).toContain('RMULT 312\nSTART 1');
    expect(lineText(route, { ...defaultFlow, spread: 1, batch: 9 })).toContain('GENERATE 4,1,,9');
    expect(storableItems([{ ...route[0], station: { ...route[0].station, duration: -1 } }], route)[0].station).toMatchObject({
      noWait: true,
      exponential: true,
    });
  });
  it('проверяет противоречивые параметры', () => {
    for (const patch of [{ spread: 4 }, { batch: 0 }, { seed: 0 }, { seed: 2147483647 }, { batch: 1.5 }, { exponential: true, spread: 1 }]) {
      expect(flowProblem({ ...defaultFlow, ...patch })).not.toBe('');
    }
  });
  it('после импорта не подставляет роли старого шаблона и не повторяет большие идентификаторы', () => {
    const items = [newItem([], 'counter')];
    localStorage.setItem('import-state', JSON.stringify(storableItems(items, [])));
    expect(steps(loadLine('import-state', 'Столовая'))).toHaveLength(0);
    items[0].id = Number.MAX_SAFE_INTEGER;
    items.push(newItem(items, 'robot'));
    items.push(newItem(items, 'machine'));
    expect(new Set(items.map((i) => i.id)).size).toBe(3);
    expect(items.every((i) => Number.isSafeInteger(i.id))).toBe(true);
  });
  it('отмена импорта во время ввода восстанавливает последние рабочие параметры', () => {
    const original = { items: loadLine('original', 'Заводская линия'), flow: defaultFlow };
    let h = initialHistory(original);
    h = editHistory(h, { type: 'change', apply: (s) => ({ ...s, flow: { ...s.flow, interval: 0 } }) });
    h = editHistory(h, { type: 'change', apply: () => ({ items: [], flow: { ...defaultFlow, interval: 7 } }) });
    const restored = editHistory(h, { type: 'undo' });
    expect(restored.current).toBe(original);
    expect(editHistory(restored, { type: 'redo' }).current.flow.interval).toBe(7);
  });
  it('все готовые расстановки можно перенести между браузерами', () => {
    for (const name of [...Object.keys(layouts), ...Object.keys(collections)]) {
      const items = loadLine('transfer-' + name, name);
      const data = decodeScene(encodeScene(items, defaultFlow));
      expect(data.items, name).toEqual(items);
    }
  });
  it('объединяет один жест, отменяет импорт и сбрасывает повтор при новом действии', () => {
    const original = { items: loadLine('draft', 'Заводская линия'), flow: defaultFlow };
    let h = initialHistory(original);
    for (const x of [1, 2, 3])
      h = editHistory(h, { type: 'change', drag: 0, apply: (s) => ({ ...s, items: s.items.map((i) => (i.id === 0 ? { ...i, x } : i)) }) });
    h = editHistory(h, { type: 'drop' });
    expect(h.past).toHaveLength(1);
    const moved = h.current;
    h = editHistory(h, { type: 'change', apply: () => ({ items: [], flow: { ...defaultFlow, batch: 3 } }) });
    expect(editHistory(h, { type: 'undo' }).current).toBe(moved);
    h = editHistory(editHistory(h, { type: 'undo' }), { type: 'undo' });
    expect(h.current).toBe(original);
    expect(editHistory(h, { type: 'redo' }).current).toBe(moved);
    expect(editHistory(h, { type: 'change', apply: (s) => ({ ...s, items: [] }) }).future).toHaveLength(0);
  });
  it('экранирует название этапа при экспорте электронной таблицы', () => {
    const route = steps(loadLine('csv', 'Заводская линия'));
    route[0].title = '=1+1';
    const file = reportCsv(
      {
        flow: defaultFlow,
        route,
        metrics: {
          arrived: 1,
          lost: 0,
          completed: 0,
          active: 1,
          meanTime: null,
          stages: [{ id: route[0].id, entered: 1, served: 0, lost: 0, utilization: 0.5, meanWait: 0, maxQueue: 0, meanQueue: 0 }],
        },
      },
      null,
    );
    expect(file).toContain("'=1+1");
  });
});
