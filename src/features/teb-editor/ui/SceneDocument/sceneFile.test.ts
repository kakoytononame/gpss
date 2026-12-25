import { describe, expect, it, vi } from 'vitest';
import type { SceneItem, Station } from './catalog';
import { defaultFlow, type Flow } from './line';
import { decodeScene, encodeScene, MAX_SCENE_FILE_BYTES, MAX_SCENE_ITEMS, SCENE_FILE_FORMAT, SCENE_FILE_VERSION } from './sceneFile';

function makePayload(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    format: SCENE_FILE_FORMAT,
    version: SCENE_FILE_VERSION,
    flow: { ...defaultFlow },
    items: [],
    ...overrides,
  });
}

function expectRussianError(fn: () => unknown): void {
  let caught: unknown;
  try {
    fn();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(Error);
  expect((caught as Error).message).toMatch(/[А-Яа-яЁё]/);
}

describe('Экспорт и импорт файла 3D-сцены', () => {
  it('выполняет полный roundtrip со всеми полями, включая расширенные поля Flow и Station', () => {
    const uniformFlow: Flow = {
      interval: 5.5,
      horizon: 240,
      spread: 1.25,
      exponential: false,
      seed: 42,
      batch: 3,
    };
    const firstStation: Station = {
      order: 1,
      duration: 6,
      channels: 2,
      limit: 4,
      spread: 1.5,
      transfer: 2,
      transferSpread: 0.5,
      exponential: false,
      noWait: false,
    };
    const secondStation: Station = {
      order: 2,
      duration: 3.5,
      channels: 1,
      limit: 0,
      exponential: true,
      noWait: true,
    };
    const items: SceneItem[] = [
      {
        id: 0,
        kind: 'entry',
        x: -7.5,
        z: 0,
        turns: 0,
        title: 'Вход заявок',
      },
      {
        id: 1,
        kind: 'queue',
        x: -4,
        z: 0.5,
        turns: 1,
        observe: 2,
        stage: 'WAITING',
        binding: 'queue:WAIT1',
        appearance: {
          scale: 1.2,
          marker: 'person',
          markerScale: 0.9,
          queueSide: 'left',
          rowLength: 6,
          hideLabel: true,
          showIds: false,
        },
      },
      {
        id: 2,
        kind: 'process0',
        x: -1.25,
        z: -2,
        turns: 2,
        title: 'Первый станок',
        station: firstStation,
        start: true,
        inlet: 0,
        links: [
          { to: 3, weight: 3 },
          { to: 4, weight: 1, output: true },
        ],
      },
      {
        id: 3,
        kind: 'service40',
        x: 3.5,
        z: 1.75,
        turns: 3,
        station: secondStation,
        links: [{ to: 4, weight: 5, output: true }],
      },
      {
        id: 4,
        kind: 'exit',
        x: 7.5,
        z: 5.5,
        turns: 0,
        observe: -1,
        stage: 'FINISHED',
      },
      {
        id: 5,
        kind: 'tree',
        x: 8,
        z: -6,
        turns: 0,
        station: null,
        appearance: {
          scale: 0.4,
          marker: 'ball',
          markerScale: 1.6,
          queueSide: 'back',
          rowLength: 1,
          hideLabel: false,
          showIds: true,
        },
      },
    ];

    const encoded = encodeScene(items, uniformFlow);
    const parsed = JSON.parse(encoded) as Record<string, unknown>;
    expect(parsed.format).toBe(SCENE_FILE_FORMAT);
    expect(parsed.version).toBe(SCENE_FILE_VERSION);

    const decoded = decodeScene(encoded);
    expect(decoded.flow).toEqual(uniformFlow);
    expect(decoded.items).toEqual(items);
    expect(decoded.items).not.toBe(items);
    expect(decoded.flow).not.toBe(uniformFlow);

    const expFlow: Flow = { interval: 4, horizon: 120, exponential: true, seed: 777, batch: 2 };
    expect(decodeScene(encodeScene(items, expFlow)).flow).toEqual(expFlow);
  });

  it('разрешает пустую и ещё не достроенную сцену, включая недостижимые этапы и циклы', () => {
    const empty = decodeScene(encodeScene([], defaultFlow));
    expect(empty).toEqual({ items: [], flow: defaultFlow });

    const unfinished: SceneItem[] = [
      { id: 10, kind: 'machine', x: -2, z: 0, turns: 0, station: { order: 1, duration: 5, channels: 1, limit: 0 }, start: true, links: [] },
      { id: 20, kind: 'robot', x: 2, z: 0, turns: 1, station: { order: 2, duration: 4, channels: 2, limit: 3 }, links: [{ to: 30, weight: 2 }] },
      { id: 30, kind: 'belt', x: 5, z: 2, turns: 2, station: { order: 3, duration: 2, channels: 1, limit: 0 }, links: [{ to: 20, weight: 1 }] },
      { id: 40, kind: 'tree', x: -7, z: -5, turns: 0 },
    ];
    const decoded = decodeScene(encodeScene(unfinished, defaultFlow));
    expect(decoded.items).toEqual(unfinished);
  });

  it('принимает ровно 500 моделей и отклоняет 501 модель', () => {
    const maxItems: SceneItem[] = Array.from({ length: MAX_SCENE_ITEMS }, (_, id) => ({
      id,
      kind: 'box',
      x: 0,
      z: 0,
      turns: id % 4,
    }));
    const encoded = encodeScene(maxItems, defaultFlow);
    expect(decodeScene(encoded).items).toHaveLength(MAX_SCENE_ITEMS);

    const tooMany: SceneItem[] = [...maxItems, { id: MAX_SCENE_ITEMS, kind: 'box', x: 0, z: 0, turns: 0 }];
    expectRussianError(() => encodeScene(tooMany, defaultFlow));
    expectRussianError(() => decodeScene(makePayload({ items: tooMany })));
  });

  it('отклоняет файлы больше 4 МБ и повреждённый JSON', () => {
    const hugeAscii = ' '.repeat(MAX_SCENE_FILE_BYTES + 1);
    expectRussianError(() => decodeScene(hugeAscii));

    const hugeCyrillic = 'я'.repeat(Math.floor(MAX_SCENE_FILE_BYTES / 2) + 1);
    expectRussianError(() => decodeScene(hugeCyrillic));

    expectRussianError(() => decodeScene('{broken json'));
    expectRussianError(() => decodeScene('[]'));
    expectRussianError(() => decodeScene('null'));
    expectRussianError(() => decodeScene('"text"'));
  });

  it('требует обязательный маркер формата и поддерживаемую версию', () => {
    expectRussianError(() => decodeScene(makePayload({ format: undefined })));
    expectRussianError(() => decodeScene(makePayload({ format: 'other-format' })));
    expectRussianError(() => decodeScene(makePayload({ version: undefined })));
    expectRussianError(() => decodeScene(makePayload({ version: 2 })));
    expectRussianError(() => decodeScene(makePayload({ version: '1' })));
    expectRussianError(() => decodeScene(makePayload({ version: 1.5 })));
  });

  it('отклоняет некорректные параметры flow', () => {
    const badFlows: unknown[] = [
      null,
      [],
      { interval: 0, horizon: 120 },
      { interval: 10, horizon: 10 },
      { interval: 0.01, horizon: 1000 },
      { interval: '4', horizon: 120 },
      { interval: 4, horizon: 120, spread: 4 },
      { interval: 4, horizon: 120, spread: -1 },
      { interval: 4, horizon: 120, spread: 0.005 },
      { interval: 4, horizon: 120, exponential: 'yes' },
      { interval: 4, horizon: 120, exponential: true, spread: 1 },
      { interval: 4, horizon: 120, seed: 0 },
      { interval: 4, horizon: 120, seed: -1 },
      { interval: 4, horizon: 120, seed: 2147483647 },
      { interval: 4, horizon: 120, seed: 1.5 },
      { interval: 4, horizon: 120, batch: 0 },
      { interval: 4, horizon: 120, batch: 1.5 },
    ];
    for (const flow of badFlows) {
      expectRussianError(() => decodeScene(makePayload({ flow })));
    }
  });

  it('отклоняет неверные координаты, kind, turns, stage, title, binding и appearance', () => {
    const base = { id: 0, kind: 'machine', x: 0, z: 0, turns: 0 };
    const badItems: unknown[] = [
      null,
      { ...base, id: -1 },
      { ...base, id: 1.5 },
      { ...base, kind: 'unknown_model' },
      { ...base, kind: 'toString' },
      { ...base, kind: '__proto__' },
      { ...base, x: -8.01 },
      { ...base, x: 8.01 },
      { ...base, z: -6.01 },
      { ...base, z: 6.01 },
      { ...base, x: '0' },
      { ...base, turns: -1 },
      { ...base, turns: 4 },
      { ...base, turns: 1.5 },
      { ...base, stage: 'UNKNOWN' },
      { ...base, title: 123 },
      { ...base, title: 'а'.repeat(201) },
      { ...base, binding: 42 },
      { ...base, appearance: 'compact' },
      { ...base, appearance: { scale: 0.39 } },
      { ...base, appearance: { scale: 2.01 } },
      { ...base, appearance: { marker: 'cube' } },
      { ...base, appearance: { markerScale: 0.5 } },
      { ...base, appearance: { queueSide: 'top' } },
      { ...base, appearance: { rowLength: 0 } },
      { ...base, appearance: { rowLength: 9 } },
      { ...base, appearance: { rowLength: 2.5 } },
      { ...base, appearance: { hideLabel: 1 } },
      { ...base, appearance: { showIds: 'all' } },
    ];
    for (const item of badItems) {
      expectRussianError(() => decodeScene(makePayload({ items: [item] })));
    }
  });

  it('отклоняет некорректные station и нарушения нумерации order', () => {
    const base = { id: 0, kind: 'machine', x: 0, z: 0, turns: 0 };
    const badStations: unknown[] = [
      'station',
      { order: 0, duration: 5, channels: 1, limit: 0 },
      { order: 1, duration: 0, channels: 1, limit: 0 },
      { order: 1, duration: 5, channels: 1.5, limit: 0 },
      { order: 1, duration: 5, channels: 1, limit: -1 },
      { order: 1, duration: 5, channels: 1, limit: 0, spread: 5 },
      { order: 1, duration: 5, channels: 1, limit: 0, transfer: 0, transferSpread: 0.5 },
      { order: 1, duration: 5, channels: 1, limit: 0, exponential: 1 },
      { order: 1, duration: 5, channels: 1, limit: 0, exponential: true, spread: 1 },
      { order: 1, duration: 5, channels: 1, limit: 0, noWait: 'true' },
      { order: 1, duration: 5, channels: 1, limit: 2, noWait: true },
    ];
    for (const station of badStations) {
      expectRussianError(() => decodeScene(makePayload({ items: [{ ...base, station }] })));
    }

    // Пропуск order (начинается с 2)
    expectRussianError(() =>
      decodeScene(
        makePayload({
          items: [{ ...base, station: { order: 2, duration: 5, channels: 1, limit: 0 } }],
        }),
      ),
    );
    // Дубликат order
    expectRussianError(() =>
      decodeScene(
        makePayload({
          items: [
            { ...base, id: 0, station: { order: 1, duration: 5, channels: 1, limit: 0 } },
            { ...base, id: 1, station: { order: 1, duration: 5, channels: 1, limit: 0 } },
          ],
        }),
      ),
    );
  });

  it('отклоняет дубликаты id и разрушенную ссылочную целостность (observe, links, веса, inlet, start)', () => {
    const stage1 = { id: 1, kind: 'machine', x: -2, z: 0, turns: 0, station: { order: 1, duration: 5, channels: 1, limit: 0 } };
    const stage2 = { id: 2, kind: 'robot', x: 2, z: 0, turns: 0, station: { order: 2, duration: 4, channels: 1, limit: 0 } };
    const free = { id: 3, kind: 'entry', x: -5, z: 0, turns: 0 };
    const exit = { id: 4, kind: 'exit', x: 5, z: 0, turns: 0, observe: -1 };

    // Дубликат id
    expectRussianError(() => decodeScene(makePayload({ items: [free, { ...free }] })));

    // Конфликт station + observe
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, observe: -1 }] })));

    // Маршрутные поля на объекте без station
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...free, links: [] }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...free, start: true }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...free, inlet: 1 }] })));

    // Некорректный observe
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...free, observe: -2 }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...free, observe: 3 }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...free, observe: 99 }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [free, { id: 5, kind: 'queue', x: 0, z: 1, turns: 0, observe: 3 }] })));
    expectRussianError(() =>
      decodeScene(
        makePayload({
          items: [stage1, { id: 5, kind: 'queue', x: -3, z: 1, turns: 0, observe: 1 }, { id: 6, kind: 'queue', x: -3, z: -1, turns: 0, observe: 1 }],
        }),
      ),
    );

    // Некорректные links и веса
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, links: [{ to: 1, weight: 1 }] }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, links: [{ to: 99, weight: 1 }] }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, links: [{ to: 3, weight: 1 }] }, free] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, links: [{ to: 3, weight: 1, output: true }] }, free] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, links: [{ to: 2, weight: 1, output: true }] }, stage2] })));
    expectRussianError(() =>
      decodeScene(
        makePayload({
          items: [
            {
              ...stage1,
              links: [
                { to: 2, weight: 1 },
                { to: 2, weight: 2 },
              ],
            },
            stage2,
          ],
        }),
      ),
    );
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, links: [{ to: 2, weight: 0 }] }, stage2] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, links: [{ to: 2, weight: 1001 }] }, stage2] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, links: [{ to: 2, weight: 1.5 }] }, stage2] })));

    // Некорректные start и inlet
    expectRussianError(() =>
      decodeScene(
        makePayload({
          items: [
            { ...stage1, start: true },
            { ...stage2, start: true },
          ],
        }),
      ),
    );
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, inlet: 3 }, free] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, start: true, inlet: 99 }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, start: true, inlet: 1 }] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, start: true, inlet: 2 }, stage2] })));
    expectRussianError(() => decodeScene(makePayload({ items: [{ ...stage1, start: true, inlet: 4 }, exit] })));
  });

  it('не обращается к localStorage и защищает от прототипных ключей', () => {
    const getSpy = vi.spyOn(Storage.prototype, 'getItem');
    const setSpy = vi.spyOn(Storage.prototype, 'setItem');
    const raw =
      '{"format":"gpss-studio-scene","version":1,"__proto__":{"polluted":true},"flow":{"interval":4,"horizon":120},"items":[{"id":0,"kind":"box","x":0,"z":0,"turns":0}]}';

    const decoded = decodeScene(raw);
    encodeScene(decoded.items, decoded.flow);

    expect(getSpy).not.toHaveBeenCalled();
    expect(setSpy).not.toHaveBeenCalled();
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    getSpy.mockRestore();
    setSpy.mockRestore();
  });
});
