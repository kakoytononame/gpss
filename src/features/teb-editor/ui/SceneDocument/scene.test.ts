import { Box3, Mesh, Vector3, type Group } from 'three';
import { describe, expect, it } from 'vitest';
import { catalog, categories, collections, initialItems, kinds, layouts, newItem, readItems, supportHeight, sectors } from './catalog';
import { modelFor } from './models';
import { searchEquipment } from './equipmentSearch';
import { bindingFor, sample, sceneReport, seriesKey } from './playback';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { newRunSnapshot } from '../../store/runSnapshot';
import type { ChartSeries } from '../../../../shared/types/simulation';

// Проекции треугольников на вертикальную ось должны покрывать высоту
// оборудования без крупных пустых промежутков между узлами.
function largestVerticalGap(model: Group) {
  const spans: [number, number][] = [];
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const points = node.geometry.getAttribute('position');
    const indices = node.geometry.index;
    const y = (i: number) => points.getY(indices ? indices.getX(i) : i) * node.matrixWorld.elements[5] + node.matrixWorld.elements[13];
    for (let i = 0; i < (indices?.count ?? points.count); i += 3) {
      const a = y(i),
        b = y(i + 1),
        c = y(i + 2);
      spans.push([Math.min(a, b, c), Math.max(a, b, c)]);
    }
  });
  let gap = 0,
    top = 0;
  for (const [low, high] of spans.sort((a, b) => a[0] - b[0])) {
    gap = Math.max(gap, low - top);
    top = Math.max(high, top);
  }
  return gap;
}

describe('Библиотека 3D-сцен', () => {
  it('находит все объекты при поиске по названию отрасли', () => {
    sectors.forEach((name, index) => {
      const byFilter = searchEquipment('', index);
      expect(byFilter.length).toBeGreaterThan(0);
      expect(searchEquipment(name)).toEqual(expect.arrayContaining(byFilter));
    });
  });
  it('фильтрует поиск по нескольким словам, группе и отрасли', () => {
    expect(searchEquipment('нефть насос').map((k) => catalog[k][0])).toContain('Буровой насос');
    expect(searchEquipment('еда молоко').length).toBeGreaterThan(1);
    expect(searchEquipment('самолет')).toContain('plane');
    expect(searchEquipment('', 1, 28)).toHaveLength(10);
    expect(searchEquipment('', 2, 28)).toEqual([]);
    expect(searchEquipment('нет такого оборудования')).toEqual([]);
  });
  it('покрывает каталог готовыми композициями и оставляет пустую сцену', () => {
    const used = new Set(Object.keys({ ...layouts, ...collections }).flatMap((name) => initialItems(name).map((item) => item.kind)));
    expect(used).toEqual(new Set(kinds));
    expect(used.size).toBe(1000);
    expect(new Set(kinds.map((kind) => catalog[kind][0])).size).toBe(1000);
    expect(categories).toHaveLength(108);
    expect(Object.keys(collections)).toHaveLength(80);
    expect(Object.keys(layouts)).toHaveLength(32);
    expect(initialItems('Своя сцена')).toEqual([]);
  });
  it.each(kinds)('строит объёмную модель %s с конечными координатами', (kind) => {
    const model = modelFor(kind);
    expect(model.name).toMatch(new RegExp('^(infra:)?' + kind + '$'));
    const bounds = new Box3().setFromObject(model);
    expect(
      bounds
        .getSize(new Vector3())
        .toArray()
        .every((n) => Number.isFinite(n) && n > 0),
    ).toBe(true);
    expect(bounds.min.y).toBeGreaterThan(-0.05);
    if (catalog[kind].length === 4) {
      expect(bounds.min.y).toBeCloseTo(0);
      expect(largestVerticalGap(model)).toBeLessThan(0.09);
    }
  });
  it('опускает вагон на площадку, если убрать рельсы', () => {
    const items = initialItems('Грузовая станция');
    const wagon = items.find((i) => i.kind === 'wagon')!;
    expect(supportHeight(wagon, items)).toBeCloseTo(0.164);
    expect(supportHeight(wagon, [wagon])).toBe(0);
    expect(supportHeight({ ...wagon, z: 0 }, items)).toBe(0);
  });
  it('сохраняет независимые привязки и не повторяет номера после удаления', () => {
    const first = newItem([], 'machine');
    const second = { ...newItem([first], 'belt'), binding: 'storage:WORKING', stage: 'TRANSIT' as const };
    const third = newItem([second], 'box');
    expect(third.id).not.toEqual(second.id);
    localStorage.setItem('test-layout', JSON.stringify([second, third]));
    const [saved] = readItems('test-layout', 'Своя сцена');
    expect(bindingFor(saved, true)).toBe('queue:TRANSIT');
    expect(bindingFor(saved, false)).toBe('storage:WORKING');
    localStorage.setItem('test-layout', JSON.stringify([second, second]));
    expect(readItems('test-layout', 'Своя сцена')).toEqual([]);
    localStorage.removeItem('test-layout');
  });
});

describe('Воспроизведение GPSS', () => {
  it('не показывает отчёт предыдущей модели или сеанса', () => {
    const state = useTebEditorStore.getState();
    const run = newRunSnapshot(state, 'Проверка');
    run.sessionId = 'run';
    run.payload.Report = {
      ModelName: 'Проверка',
      StartTime: 0,
      EndTime: 10,
      CreatedAt: '',
      Sections: [],
      Charts: { TimeSeries: [], BlockEntries: [], FacilityUtilization: [], QueueAverageContent: [], QueueAverageTime: [], StorageUtilization: [], Tables: [] },
    };
    const active = { ...state, lastSimulationRun: run, simulationSessionId: 'run' };
    expect(sceneReport(active)).toBe(run.payload.Report);
    expect(sceneReport({ ...active, modelText: state.modelText + '\n* изменено' })).toBeNull();
    expect(sceneReport({ ...active, simulationSessionId: null })).toBeNull();
    expect(sceneReport({ ...active, projectModelIndex: state.projectModelIndex + 1 })).toBeNull();
  });
  const queue: ChartSeries = {
    Kind: 'queue',
    Name: 'Q',
    Points: [
      [1, 0],
      [4, 1],
      [4, 2],
      [8, 0],
    ],
  };
  it('различает одноимённые показатели', () => {
    expect(seriesKey(queue)).not.toBe(seriesKey({ ...queue, Kind: 'monitor' }));
  });
  it('берёт последнее событие в момент изменения и не интерполирует длину очереди', () => {
    expect(sample(queue, 0)).toBeNull();
    expect(sample(queue, 4)).toEqual({ value: 2, progress: 0 });
    expect(sample(queue, 6)).toEqual({ value: 2, progress: 0.5 });
    expect(sample(queue, 8)).toEqual({ value: 0, progress: 0 });
    expect(sample({ ...queue, Points: [] }, 9)).toBeNull();
  });
});
