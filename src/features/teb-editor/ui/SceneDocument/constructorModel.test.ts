import { createElement } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { QueueingModel, QueueingRunResult } from '../../../../shared/types/queueing';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { ConstructorComparison } from './ConstructorComparison';
import {
  buildConstructorModel,
  compareStages,
  DEFAULT_CONSTRUCTOR_REPLICATIONS,
  stageNodeId,
  type SceneFlowInput,
  type SceneStationInput,
  type SceneStationItemInput,
} from './constructorModel';
import type { ExperimentResult } from './experimentReport';
import { defaultFlow } from './line';

function makeStage(
  id: number,
  order: number,
  overrides: Omit<Partial<SceneStationItemInput>, 'station'> & { station?: Partial<SceneStationInput> } = {},
): SceneStationItemInput {
  const { station: stationPatch, ...rest } = overrides;
  return {
    id,
    kind: 'machine',
    x: order * 2,
    z: 0,
    turns: 0,
    title: `Станок ${order}`,
    ...rest,
    station: {
      order,
      duration: 6,
      channels: 1,
      limit: 0,
      ...stationPatch,
    },
  };
}

function makeExperimentResult(
  route: SceneStationItemInput[],
  flow: SceneFlowInput = defaultFlow,
  stageMetricsOverrides?: Partial<ExperimentResult['metrics']['stages'][number]>[],
): ExperimentResult {
  return {
    flow,
    route: [...route],
    metrics: {
      arrived: 30,
      completed: 28,
      lost: 0,
      active: 2,
      meanTime: 10,
      stages: route.map((item, idx) => ({
        id: item.id,
        entered: 30,
        served: 28,
        lost: 0,
        utilization: 0.75,
        meanWait: 3.5,
        maxQueue: 4,
        meanQueue: 1.25,
        ...stageMetricsOverrides?.[idx],
      })),
    },
  };
}

function makeRunResult(
  nodes: { nodeId: string; name: string; util: number; lq: number; wq: number; halfWidth?: number; analyticUtil?: number }[],
): QueueingRunResult {
  return {
    ModelText: '; GPSS',
    Replications: 5,
    ElapsedSeconds: 0.14,
    Messages: [],
    Analysis: {
      Network: 'Джексона',
      Messages: [],
      Classes: [],
      Nodes: nodes.map((n) => ({
        NodeId: n.nodeId,
        Name: n.name,
        Kendall: 'M/M/1',
        Discipline: 'FIFO',
        Quality: 'Exact',
        Method: 'M/M/1',
        Notes: [],
        Metrics: {},
      })),
    },
    Classes: [],
    Nodes: nodes.map((n) => ({
      NodeId: n.nodeId,
      Name: n.name,
      GpssName: 'Node1',
      Analysis: {
        NodeId: n.nodeId,
        Name: n.name,
        Kendall: 'M/M/1',
        Discipline: 'FIFO',
        Quality: 'Exact',
        Method: 'M/M/1',
        Notes: [],
        Metrics: {},
      },
      Metrics: [
        { Key: 'Utilization', Label: 'Загрузка канала ρ', Mean: n.util, HalfWidth: n.halfWidth ?? 0, Analytic: n.analyticUtil ?? null },
        { Key: 'Lq', Label: 'Средняя длина очереди Lq', Mean: n.lq, HalfWidth: n.halfWidth ?? 0 },
        { Key: 'Wq', Label: 'Среднее время ожидания Wq', Mean: n.wq, HalfWidth: n.halfWidth ?? 0 },
      ],
    })),
  };
}

describe('constructorModel: перенос 3D-модели в QueueingModel', () => {
  it('переносит интервал, распределения (постоянное, равномерное, экспоненциальное), прогрев, горизонт и seed', () => {
    const route = [
      makeStage(10, 1, { station: { duration: 5, spread: 1.5, channels: 2, limit: 0 } }),
      makeStage(20, 2, { station: { duration: 8, exponential: true, channels: 1, limit: 4 } }),
      makeStage(30, 3, { station: { duration: 3, channels: 3, noWait: true, limit: 0 } }),
    ];
    const flow: SceneFlowInput = {
      interval: 4,
      spread: 1,
      horizon: 500,
      warmUp: 120,
      seed: 777,
    };

    const built = buildConstructorModel(route, flow);
    expect(built.unsupported).toEqual([]);
    expect(built.model).not.toBeNull();
    const model = built.model!;

    expect(model.Duration).toBe(500);
    expect(model.WarmUp).toBe(120);
    expect(model.Seed).toBe(777);
    expect(model.Replications).toBe(DEFAULT_CONSTRUCTOR_REPLICATIONS);

    expect(model.Classes).toHaveLength(1);
    expect(model.Classes[0]).toMatchObject({
      Kind: 'Open',
      Entry: 'n10',
      Priority: 0,
      Arrival: { Kind: 'Uniform', Min: 3, Max: 5 },
    });

    expect(model.Nodes).toHaveLength(3);
    expect(model.Nodes[0]).toMatchObject({
      Id: 'n10',
      Servers: 2,
      Capacity: null,
      Service: { Kind: 'Uniform', Min: 3.5, Max: 6.5 },
      Routes: [{ Target: 'n20', Probability: 1 }],
    });
    expect(model.Nodes[1]).toMatchObject({
      Id: 'n20',
      Servers: 1,
      Capacity: 5, // 1 канал + 4 места ожидания
      WhenFull: 'Lose',
      Service: { Kind: 'Exponential', Mean: 8 },
      Routes: [{ Target: 'n30', Probability: 1 }],
    });
    expect(model.Nodes[2]).toMatchObject({
      Id: 'n30',
      Servers: 3,
      Capacity: 3, // noWait => 0 мест ожидания => ёмкость = число каналов
      WhenFull: 'Lose',
      Service: { Kind: 'Deterministic', Mean: 3 },
      Routes: [],
    });
  });

  it('переносит время передачи через вспомогательный узел задержки (Servers: 0) с сохранением маршрута', () => {
    const route = [
      makeStage(1, 1, { station: { duration: 4, channels: 1, limit: 0, transfer: 2, transferSpread: 0.5 } }),
      makeStage(2, 2, { station: { duration: 5, channels: 1, limit: 0 } }),
    ];
    const built = buildConstructorModel(route, { interval: 6, horizon: 200, exponential: true });
    expect(built.unsupported).toEqual([]);
    const model = built.model!;
    expect(model.Nodes).toHaveLength(3);
    expect(model.Nodes[0]).toMatchObject({ Id: 'n1', Servers: 1, Routes: [{ Target: 't1', Probability: 1 }] });
    expect(model.Nodes[1]).toMatchObject({
      Id: 't1',
      Servers: 0,
      Capacity: null,
      Service: { Kind: 'Uniform', Min: 1.5, Max: 2.5 },
      Routes: [{ Target: 'n2', Probability: 1 }],
    });
    expect(model.Nodes[2]).toMatchObject({ Id: 'n2', Servers: 1, Routes: [] });
  });

  it('переносит streams (замена штатного источника), приоритеты, открытые и замкнутые классы', () => {
    const route = [
      makeStage(5, 1, { station: { duration: 3, channels: 1, limit: 0, policy: { discipline: 'Priority' } } }),
      makeStage(8, 2, { station: { duration: 4, channels: 2, limit: 0, policy: { discipline: 'ShortestJob' } } }),
    ];
    // Даже при указанном batch штатный источник полностью заменяется непустым streams.
    const flow: SceneFlowInput = {
      interval: 10,
      horizon: 400,
      batch: 50,
      streams: [
        { entry: 5, interval: 6, priority: 2, population: 0, exponential: true },
        { entry: 8, interval: 15, priority: 5, population: 12, exponential: false },
        { entry: 5, interval: 0, priority: 1, population: 4, exponential: false },
      ],
    };

    const built = buildConstructorModel(route, flow);
    expect(built.unsupported).toEqual([]);
    const model = built.model!;
    expect(model.Classes).toHaveLength(3);
    expect(model.Classes[0]).toMatchObject({
      Kind: 'Open',
      Entry: 'n5',
      Priority: 2,
      Arrival: { Kind: 'Exponential', Mean: 6 },
    });
    expect(model.Classes[1]).toMatchObject({
      Kind: 'Closed',
      Entry: 'n8',
      Priority: 5,
      Population: 12,
      Think: { Kind: 'Deterministic', Mean: 15 },
    });
    expect(model.Classes[2]).toMatchObject({
      Kind: 'Closed',
      Entry: 'n5',
      Priority: 1,
      Population: 4,
      Think: null,
    });
    expect(model.Nodes[0].Discipline).toBe('Priority');
    expect(model.Nodes[1].Discipline).toBe('ShortestJob');
  });

  it('переносит дисциплины Lifo/Random, таймаут ожидания и детерминированные отказы оборудования', () => {
    const route = [
      makeStage(1, 1, {
        station: {
          duration: 5,
          channels: 2,
          limit: 5,
          policy: {
            discipline: 'Lifo',
            patience: 12,
            failure: 100,
            repair: 15,
            shift: 0,
            rest: 0,
            pool: false,
            assist: false,
            shortest: false,
            speed: 0,
            vehicles: 0,
            points: [],
          },
        },
      }),
      makeStage(2, 2, {
        station: {
          duration: 3,
          channels: 1,
          limit: 0,
          policy: { discipline: 'Random' },
        },
      }),
    ];

    const built = buildConstructorModel(route, { interval: 4, horizon: 300 });
    expect(built.unsupported).toEqual([]);
    const model = built.model!;
    expect(model.Nodes[0]).toMatchObject({
      Discipline: 'Lifo',
      Patience: { Kind: 'Deterministic', Mean: 12 },
      TimeToFailure: { Kind: 'Deterministic', Mean: 100 },
      Repair: { Kind: 'Deterministic', Mean: 15 },
    });
    expect(model.Nodes[1].Discipline).toBe('Random');
    expect(model.Nodes[1].Patience).toBeNull();
    expect(model.Nodes[1].TimeToFailure).toBeNull();
    expect(model.Nodes[1].Repair).toBeNull();
  });

  it('переносит ручные маршруты с ветвлением, возвратом и частичным выходом', () => {
    const route = [
      makeStage(10, 1, {
        start: true,
        links: [
          { to: 20, weight: 3 },
          { to: 30, weight: 1 },
        ],
      }),
      makeStage(20, 2, {
        links: [
          { to: 10, weight: 1 },
          { to: 99, weight: 3, output: true },
        ],
      }),
      makeStage(30, 3, {
        links: [{ to: 99, weight: 1, output: true }],
      }),
    ];

    const built = buildConstructorModel(route, { interval: 5, horizon: 200 });
    expect(built.unsupported).toEqual([]);
    const model = built.model!;

    expect(model.Classes[0].Entry).toBe('n10');
    expect(model.Nodes[0].Routes).toEqual([
      { Target: 'n20', Probability: 0.75 },
      { Target: 'n30', Probability: 0.25 },
    ]);
    expect(model.Nodes[1].Routes).toEqual([{ Target: 'n10', Probability: 0.25 }]);
    expect(model.Nodes[2].Routes).toEqual([]);
  });

  it('не выдаёт за эквивалентные режимы, которые конструктор не поддерживает, и даёт объяснение', () => {
    const cases: { name: string; route: SceneStationItemInput[]; flow: SceneFlowInput; pattern: RegExp }[] = [
      {
        name: 'resources',
        route: [makeStage(1, 1, { station: { policy: { pool: true } } })],
        flow: { interval: 4, horizon: 120, resources: 3 },
        pattern: /resources/i,
      },
      {
        name: 'batch',
        route: [makeStage(1, 1)],
        flow: { interval: 4, horizon: 120, batch: 20 },
        pattern: /batch/i,
      },
      {
        name: 'shift/rest',
        route: [makeStage(1, 1, { station: { policy: { shift: 60, rest: 10 } } })],
        flow: defaultFlow,
        pattern: /shift\/rest/i,
      },
      {
        name: 'pool',
        route: [makeStage(1, 1, { station: { policy: { pool: true } } })],
        flow: defaultFlow,
        pattern: /pool/i,
      },
      {
        name: 'assist',
        route: [makeStage(1, 1, { station: { policy: { assist: true } } })],
        flow: defaultFlow,
        pattern: /assist/i,
      },
      {
        name: 'shortest',
        route: [makeStage(1, 1, { station: { policy: { shortest: true } } })],
        flow: defaultFlow,
        pattern: /shortest/i,
      },
      {
        name: 'speed',
        route: [makeStage(1, 1, { station: { policy: { speed: 2 } } })],
        flow: defaultFlow,
        pattern: /speed\/vehicles\/points/i,
      },
      {
        name: 'vehicles',
        route: [makeStage(1, 1, { station: { policy: { vehicles: 2 } } })],
        flow: defaultFlow,
        pattern: /speed\/vehicles\/points/i,
      },
      {
        name: 'points',
        route: [makeStage(1, 1, { station: { policy: { points: [{ x: 0, z: 0 }] } } })],
        flow: defaultFlow,
        pattern: /speed\/vehicles\/points/i,
      },
      {
        name: 'failure без repair',
        route: [makeStage(1, 1, { station: { policy: { failure: 50 } } })],
        flow: defaultFlow,
        pattern: /failure.*repair/i,
      },
      {
        name: 'замкнутый цикл без выхода',
        route: [makeStage(1, 1, { start: true, links: [{ to: 2, weight: 1 }] }), makeStage(2, 2, { links: [{ to: 1, weight: 1 }] })],
        flow: defaultFlow,
        pattern: /цикл без выхода/i,
      },
      {
        name: 'превышение числа классов конструктора (> 10)',
        route: [makeStage(1, 1)],
        flow: {
          interval: 4,
          horizon: 120,
          streams: Array.from({ length: 11 }, () => ({ entry: 1, interval: 10, priority: 0, population: 0, exponential: true })),
        },
        pattern: /не более 10 классов/i,
      },
      {
        name: 'превышение числа узлов конструктора (> 30 с учётом передач)',
        route: Array.from({ length: 16 }, (_, i) => makeStage(i + 1, i + 1, { station: { transfer: 1 } })),
        flow: defaultFlow,
        pattern: /не более 30 узлов/i,
      },
    ];

    for (const c of cases) {
      const built = buildConstructorModel(c.route, c.flow);
      expect(built.model, c.name).toBeNull();
      expect(built.unsupported.length, c.name).toBeGreaterThan(0);
      expect(
        built.unsupported.some((msg) => c.pattern.test(msg)),
        `${c.name}: ${built.unsupported.join('; ')}`,
      ).toBe(true);
    }
  });

  it('сопоставляет метрики этапов (Utilization в %, Lq, Wq) и игнорирует служебные узлы передачи', () => {
    const route = [
      makeStage(10, 1, { station: { duration: 4, channels: 1, limit: 0, transfer: 2 } }),
      makeStage(20, 2, { station: { duration: 3, channels: 1, limit: 0 } }),
    ];
    const result = makeExperimentResult(route, defaultFlow, [
      { utilization: 0.72, meanQueue: 1.4, meanWait: 5.2 },
      { utilization: 0.4, meanQueue: 0, meanWait: null },
    ]);
    const built = buildConstructorModel(route, defaultFlow);
    const run = makeRunResult([
      { nodeId: 'n10', name: 'Станок 1', util: 0.75, lq: 1.5, wq: 5.5, halfWidth: 0.05, analyticUtil: 0.75 },
      { nodeId: 't10', name: 'Передача · Станок 1', util: 0, lq: 0, wq: 0 },
      { nodeId: 'n20', name: 'Станок 2', util: 0.42, lq: 0.1, wq: 0.2 },
    ]);

    const rows = compareStages(result, run, built.nodeIds);
    expect(rows).toHaveLength(2);
    expect(rows[0].stageId).toBe(10);
    expect(rows[0].nodeId).toBe(stageNodeId(10));
    expect(rows[0].utilization.scene).toBeCloseTo(72);
    expect(rows[0].utilization.constructorMean).toBeCloseTo(75);
    expect(rows[0].utilization.constructorHalfWidth).toBeCloseTo(5);
    expect(rows[0].utilization.analytic).toBeCloseTo(75);
    expect(rows[0].utilization.diff).toBeCloseTo(-3);
    expect(rows[0].meanQueue.scene).toBeCloseTo(1.4);
    expect(rows[0].meanQueue.constructorMean).toBeCloseTo(1.5);
    expect(rows[0].meanWait.scene).toBeCloseTo(5.2);
    expect(rows[0].meanWait.constructorMean).toBeCloseTo(5.5);

    expect(rows[1].stageId).toBe(20);
    expect(rows[1].meanWait.scene).toBeNull();
    expect(rows[1].meanWait.diff).toBeNull();
    expect(rows[1].meanWait.constructorMean).toBeCloseTo(0.2);
  });
});

describe('ConstructorComparison UI', () => {
  it('вызывает simulate конструктора, отображает таблицу с scene-stage-table и data-field и сбрасывает результат при изменении модели', async () => {
    useTebEditorStore.setState({ apiBaseUrl: 'http://127.0.0.1:3001' });
    const capturedBodies: QueueingModel[] = [];
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedBodies.push(JSON.parse(String(init?.body)) as QueueingModel);
      return new Response(JSON.stringify(makeRunResult([{ nodeId: 'n1', name: 'Станок 1', util: 0.8, lq: 1.5, wq: 4.2, halfWidth: 0.02 }])), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const route1 = [makeStage(1, 1, { station: { duration: 3, channels: 1, limit: 0 } })];
    const result1 = makeExperimentResult(route1, { interval: 4, horizon: 120, warmUp: 20 });

    const { rerender, container } = render(createElement(ConstructorComparison, { result: result1 }));

    const button = screen.getByRole('button', { name: 'Сопоставить с конструктором СМО' });
    expect(button).toBeEnabled();
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByRole('table', { name: 'Сопоставление этапов 3D и конструктора СМО' })).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain('/api/alina-gpss/studio/queueing/simulate');
    expect(capturedBodies[0].Duration).toBe(120);
    expect(capturedBodies[0].WarmUp).toBe(20);

    const table = container.querySelector('.scene-result-table table.scene-stage-table');
    expect(table).not.toBeNull();
    const cells = table!.querySelectorAll('tbody td[data-field]');
    expect(cells).toHaveLength(7);
    expect(cells[0]).toHaveTextContent('Станок 1');
    expect(cells[1]).toHaveAttribute('data-field', 'Загрузка 3D, %');
    expect(cells[2]).toHaveAttribute('data-field', 'Загрузка СМО, %');
    expect(cells[2]).toHaveTextContent('80 ± 2');

    // При изменении модели устаревшие результаты должны сразу исчезнуть.
    const result2 = makeExperimentResult(route1, { interval: 5, horizon: 120, warmUp: 20 });
    rerender(createElement(ConstructorComparison, { result: result2 }));

    expect(screen.queryByRole('table', { name: 'Сопоставление этапов 3D и конструктора СМО' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Сопоставить с конструктором СМО' })).toBeEnabled();
  });

  it('игнорирует запоздалый ответ simulate, если модель успела измениться до завершения запроса', async () => {
    useTebEditorStore.setState({ apiBaseUrl: 'http://127.0.0.1:3001' });
    let resolveFetch!: (response: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const route = [makeStage(1, 1)];
    const result1 = makeExperimentResult(route, { interval: 4, horizon: 120 });
    const result2 = makeExperimentResult(route, { interval: 6, horizon: 120 });

    const { rerender } = render(createElement(ConstructorComparison, { result: result1 }));
    fireEvent.click(screen.getByRole('button', { name: 'Сопоставить с конструктором СМО' }));

    rerender(createElement(ConstructorComparison, { result: result2 }));

    resolveFetch(
      new Response(JSON.stringify(makeRunResult([{ nodeId: 'n1', name: 'Станок 1', util: 0.8, lq: 1.5, wq: 4.2 }])), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await Promise.resolve();
    await Promise.resolve();
    expect(screen.queryByRole('table', { name: 'Сопоставление этапов 3D и конструктора СМО' })).not.toBeInTheDocument();
  });

  it('блокирует сопоставление и объясняет причину при неподдерживаемом режиме', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const route = [makeStage(1, 1, { station: { policy: { shift: 40, rest: 10, pool: true } } })];
    const result = makeExperimentResult(route, { interval: 4, horizon: 120, resources: 2 });

    render(createElement(ConstructorComparison, { result }));

    expect(screen.getByRole('button', { name: 'Сопоставить с конструктором СМО' })).toBeDisabled();
    expect(screen.getByText(/Эквивалентное сопоставление с конструктором СМО недоступно/)).toBeInTheDocument();
    expect(screen.getByText(/shift\/rest/i)).toBeInTheDocument();
    expect(screen.getByText(/resources/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('показывает ошибку запроса simulate и очищает её при изменении модели', async () => {
    useTebEditorStore.setState({ apiBaseUrl: 'http://127.0.0.1:3001' });
    const fetchMock = vi.fn(async () => new Response('Сервер недоступен', { status: 500, statusText: 'Internal Server Error' }));
    vi.stubGlobal('fetch', fetchMock);

    const route = [makeStage(1, 1)];
    const result1 = makeExperimentResult(route, { interval: 4, horizon: 120 });
    const result2 = makeExperimentResult(route, { interval: 8, horizon: 120 });

    const { rerender } = render(createElement(ConstructorComparison, { result: result1 }));
    fireEvent.click(screen.getByRole('button', { name: 'Сопоставить с конструктором СМО' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    rerender(createElement(ConstructorComparison, { result: result2 }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
