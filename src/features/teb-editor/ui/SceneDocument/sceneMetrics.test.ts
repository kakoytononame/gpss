import { describe, expect, it } from 'vitest';
import type { SceneEvent, SimulationReport } from '../../../../shared/types/simulation';
import type { RouteLink, Station } from './catalog';
import type { StationItem } from './line';
import { sceneMetrics } from './sceneMetrics';
import { timeline } from './timeline';

function makeReport(end: number): SimulationReport {
  return {
    ModelName: 'Моя линия',
    CreatedAt: '',
    StartTime: 0,
    EndTime: end,
    Sections: [],
    Charts: {
      TimeSeries: [],
      FacilityUtilization: [],
      QueueAverageContent: [],
      QueueAverageTime: [],
      StorageUtilization: [],
      BlockEntries: [],
      Tables: [],
    },
  };
}

function station(
  id: number,
  order: number,
  options: {
    station?: Partial<Station>;
    links?: RouteLink[];
    start?: boolean;
    inlet?: number;
  } = {},
): StationItem {
  return {
    id,
    kind: 'machine',
    x: order * 2,
    z: 0,
    turns: 0,
    ...(options.links !== undefined ? { links: options.links } : {}),
    ...(options.start !== undefined ? { start: options.start } : {}),
    ...(options.inlet !== undefined ? { inlet: options.inlet } : {}),
    station: {
      order,
      duration: 5,
      channels: 1,
      limit: 0,
      ...options.station,
    },
  };
}

function queueEvent(time: number, tx: number, name: string, delta = 1): SceneEvent {
  return { Time: time, Transaction: tx, Block: 1, Kind: 'queue', Name: name, Delta: delta };
}

function blockEvent(time: number, tx: number, name: string, delta = 1): SceneEvent {
  return { Time: time, Transaction: tx, Block: 1, Kind: 'block', Name: name, Delta: delta };
}

function makeView(route: StationItem[], events: SceneEvent[], end: number, truncated = false) {
  const outputs = route.flatMap((s) => s.links?.filter((l) => l.output).map((l) => l.to) ?? []);
  return timeline(makeReport(end), { Events: events, Truncated: truncated }, route.length, outputs);
}

describe('sceneMetrics — метрики «Моя линия»', () => {
  it('возвращает null при отсутствующем, пустом или обрезанном журнале, end <= 0 и пустом маршруте', () => {
    const route = [station(10, 1)];
    const validEvents = [
      queueEvent(2, 1, 'WAIT1', 1),
      queueEvent(2, 1, 'WAIT1', -1),
      queueEvent(2, 1, 'BUSY1', 1),
      queueEvent(6, 1, 'BUSY1', -1),
      queueEvent(6, 1, 'DONE1', 1),
    ];

    expect(sceneMetrics(route, timeline(makeReport(20), null, 1), 20)).toBeNull();
    expect(sceneMetrics(route, timeline(makeReport(20), { Events: [], Truncated: false }, 1), 20)).toBeNull();
    expect(sceneMetrics(route, makeView(route, validEvents, 20, true), 20)).toBeNull();
    expect(sceneMetrics(route, makeView(route, validEvents, 6, true), 6)).toBeNull();
    expect(sceneMetrics(route, makeView(route, validEvents, 20), 0)).toBeNull();
    expect(sceneMetrics(route, makeView(route, validEvents, 20), -5)).toBeNull();
    expect(sceneMetrics(route, makeView(route, validEvents, 20), Number.NaN)).toBeNull();
    expect(sceneMetrics(route, makeView(route, validEvents, 20), Number.POSITIVE_INFINITY)).toBeNull();
    expect(sceneMetrics([], makeView(route, validEvents, 20), 20)).toBeNull();
  });

  it('корректно работает при полном отсутствии событий WAIT и BUSY', () => {
    const route = [station(10, 1, { station: { channels: 2 } }), station(20, 2, { station: { channels: 1 } })];
    const onlyTimerBlocks = [blockEvent(50, 99, 'GENERATE', 1), blockEvent(50, 99, 'TERMINATE', -1)];
    const emptyResult = sceneMetrics(route, makeView(route, onlyTimerBlocks, 50), 50);

    expect(emptyResult).toEqual({
      arrived: 0,
      completed: 0,
      lost: 0,
      active: 0,
      meanTime: null,
      stages: [
        { id: 10, entered: 0, served: 0, lost: 0, utilization: 0, meanWait: null, maxQueue: 0, meanQueue: 0 },
        { id: 20, entered: 0, served: 0, lost: 0, utilization: 0, meanWait: null, maxQueue: 0, meanQueue: 0 },
      ],
    });

    const onlyLosses = [queueEvent(4, 1, 'LOSS1', 1), queueEvent(8, 2, 'LOSS1', 1)];
    const lossOnlyResult = sceneMetrics(route, makeView(route, onlyLosses, 20), 20);
    expect(lossOnlyResult).toEqual({
      arrived: 2,
      completed: 0,
      lost: 2,
      active: 0,
      meanTime: null,
      stages: [
        { id: 10, entered: 2, served: 0, lost: 2, utilization: 0, meanWait: null, maxQueue: 0, meanQueue: 0 },
        { id: 20, entered: 0, served: 0, lost: 0, utilization: 0, meanWait: null, maxQueue: 0, meanQueue: 0 },
      ],
    });

    const waitWithoutBusy = [queueEvent(5, 1, 'WAIT1', 1)];
    const waitOnlyResult = sceneMetrics(route, makeView(route, waitWithoutBusy, 20), 20);
    expect(waitOnlyResult).toEqual({
      arrived: 1,
      completed: 0,
      lost: 0,
      active: 1,
      meanTime: null,
      stages: [
        { id: 10, entered: 1, served: 0, lost: 0, utilization: 0, meanWait: null, maxQueue: 1, meanQueue: 0.75 },
        { id: 20, entered: 0, served: 0, lost: 0, utilization: 0, meanWait: null, maxQueue: 0, meanQueue: 0 },
      ],
    });
  });

  it('считает обычную линию, нулевые ожидания, maxQueue после всех событий момента и взвешенные интегралы', () => {
    const route = [station(10, 1, { station: { channels: 2 } }), station(20, 2, { station: { channels: 1 } })];
    // Горизонт end = 20:
    // tx1: приходит t=2, WAIT1 2->2 (wait=0), BUSY1 2->8, DONE1 t=8; WAIT2 8->8 (wait=0), BUSY2 8->12, DONE2 t=12 (время в системе 10)
    // tx2: приходит t=4, WAIT1 4->4 (wait=0), BUSY1 4->10, DONE1 t=10; WAIT2 10->12 (wait=2), BUSY2 12->16, DONE2 t=16 (время в системе 12)
    // tx3: приходит t=6, WAIT1 6->8 (wait=2), BUSY1 8->14, DONE1 t=14; WAIT2 14->16 (wait=2), BUSY2 16->20, DONE2 t=20 (время в системе 14)
    // tx4: приходит t=12, на WAIT2 в t=12 приходит tx4 и одновременно уходит tx2 — проверяем на WAIT1 в t=8:
    //      в t=8 tx3 уходит из WAIT1 (-1), а tx4 приходит в WAIT1 (+1) и уходит в t=10 (-1), BUSY1 10->18, DONE1 t=18,
    //      затем в t=18 tx4 входит в WAIT2 (+1) и остаётся ждать до end=20 (остаток!).
    const events: SceneEvent[] = [
      // t = 2
      queueEvent(2, 1, 'WAIT1', 1),
      queueEvent(2, 1, 'WAIT1', -1),
      queueEvent(2, 1, 'BUSY1', 1),
      // t = 4
      queueEvent(4, 2, 'WAIT1', 1),
      queueEvent(4, 2, 'WAIT1', -1),
      queueEvent(4, 2, 'BUSY1', 1),
      // t = 6 (оба канала этапа 1 заняты, tx3 ждёт в WAIT1)
      queueEvent(6, 3, 'WAIT1', 1),
      // t = 8 (tx4 пришёл в WAIT1 (+1 -> временно 2), tx1 освободил BUSY1, tx3 ушёл из WAIT1 (-1 -> итоговое состояние 1))
      queueEvent(8, 4, 'WAIT1', 1),
      queueEvent(8, 1, 'BUSY1', -1),
      queueEvent(8, 1, 'DONE1', 1),
      queueEvent(8, 3, 'WAIT1', -1),
      queueEvent(8, 3, 'BUSY1', 1),
      queueEvent(8, 1, 'WAIT2', 1),
      queueEvent(8, 1, 'WAIT2', -1),
      queueEvent(8, 1, 'BUSY2', 1),
      // t = 10
      queueEvent(10, 2, 'BUSY1', -1),
      queueEvent(10, 2, 'DONE1', 1),
      queueEvent(10, 4, 'WAIT1', -1),
      queueEvent(10, 4, 'BUSY1', 1),
      queueEvent(10, 2, 'WAIT2', 1),
      // t = 12
      queueEvent(12, 1, 'BUSY2', -1),
      queueEvent(12, 1, 'DONE2', 1),
      queueEvent(12, 2, 'WAIT2', -1),
      queueEvent(12, 2, 'BUSY2', 1),
      // t = 14
      queueEvent(14, 3, 'BUSY1', -1),
      queueEvent(14, 3, 'DONE1', 1),
      queueEvent(14, 3, 'WAIT2', 1),
      // t = 16
      queueEvent(16, 2, 'BUSY2', -1),
      queueEvent(16, 2, 'DONE2', 1),
      queueEvent(16, 3, 'WAIT2', -1),
      queueEvent(16, 3, 'BUSY2', 1),
      // t = 18
      queueEvent(18, 4, 'BUSY1', -1),
      queueEvent(18, 4, 'DONE1', 1),
      queueEvent(18, 4, 'WAIT2', 1),
      // t = 20
      queueEvent(20, 3, 'BUSY2', -1),
      queueEvent(20, 3, 'DONE2', 1),
    ];

    const result = sceneMetrics(route, makeView(route, events, 20), 20);
    expect(result).not.toBeNull();
    expect(result!.arrived).toBe(4);
    expect(result!.completed).toBe(3);
    expect(result!.lost).toBe(0);
    expect(result!.active).toBe(1);
    expect(result!.meanTime).toBeCloseTo((10 + 12 + 14) / 3, 10);

    const [stage1, stage2] = result!.stages;
    // Этап 1 (channels = 2):
    // WAIT1: [6,8)=1, [8,10)=1 (в t=8 после всех событий = 1, а не 2!) -> area=4, meanQueue=4/20=0.2, maxQueue=1
    // meanWait по 4 DEPART WAIT1: (0 + 0 + 2 + 2) / 4 = 1
    // BUSY1: [2,4)=1 (2), [4,14)=2 (20), [14,18)=1 (4) -> area=26, utilization=26/(2*20)=0.65
    expect(stage1.id).toBe(10);
    expect(stage1.entered).toBe(4);
    expect(stage1.served).toBe(4);
    expect(stage1.lost).toBe(0);
    expect(stage1.maxQueue).toBe(1);
    expect(stage1.meanWait).toBeCloseTo(1, 10);
    expect(stage1.meanQueue).toBeCloseTo(0.2, 10);
    expect(stage1.utilization).toBeCloseTo(0.65, 10);

    // Этап 2 (channels = 1):
    // WAIT2: [10,12)=1 (2), [14,16)=1 (2), [18,20]=1 (2) -> area=6, meanQueue=6/20=0.3, maxQueue=1
    // meanWait по 3 DEPART WAIT2 (tx4 не выходил из WAIT2!): (0 + 2 + 2) / 3 = 4/3
    // BUSY2: [8,20]=1 -> area=12, utilization=12/20=0.6
    expect(stage2.id).toBe(20);
    expect(stage2.entered).toBe(4);
    expect(stage2.served).toBe(3);
    expect(stage2.lost).toBe(0);
    expect(stage2.maxQueue).toBe(1);
    expect(stage2.meanWait).toBeCloseTo(4 / 3, 10);
    expect(stage2.meanQueue).toBeCloseTo(0.3, 10);
    expect(stage2.utilization).toBeCloseTo(0.6, 10);
  });

  it('учитывает потери на входе и на последующем этапе, а также остаток в MOVE и BUSY', () => {
    const route = [station(1, 1, { station: { limit: 1, transfer: 3 } }), station(2, 2, { station: { limit: 1 } })];
    // tx1: WAIT1 0->0, BUSY1 0->5, MOVE1 5->8, DONE1 t=8; WAIT2 8->8, BUSY2 8->18 (остаётся в BUSY2 на end=15 -> active)
    // tx2: LOSS1 в t=2 (отказ на входе, без WAIT1)
    // tx3: WAIT1 3->5 (wait=2), BUSY1 5->10, MOVE1 10->13, DONE1 t=13; LOSS2 в t=13 (отказ на этапе 2)
    // tx4: WAIT1 7->10 (wait=3), BUSY1 10->13, MOVE1 13->16 (на end=15 в MOVE1, не дошёл до DONE1 -> active)
    const events: SceneEvent[] = [
      queueEvent(0, 1, 'WAIT1', 1),
      queueEvent(0, 1, 'WAIT1', -1),
      queueEvent(0, 1, 'BUSY1', 1),
      queueEvent(2, 2, 'LOSS1', 1),
      queueEvent(3, 3, 'WAIT1', 1),
      queueEvent(5, 1, 'BUSY1', -1),
      queueEvent(5, 1, 'MOVE1', 1),
      queueEvent(5, 3, 'WAIT1', -1),
      queueEvent(5, 3, 'BUSY1', 1),
      queueEvent(7, 4, 'WAIT1', 1),
      queueEvent(8, 1, 'MOVE1', -1),
      queueEvent(8, 1, 'DONE1', 1),
      queueEvent(8, 1, 'WAIT2', 1),
      queueEvent(8, 1, 'WAIT2', -1),
      queueEvent(8, 1, 'BUSY2', 1),
      queueEvent(10, 3, 'BUSY1', -1),
      queueEvent(10, 3, 'MOVE1', 1),
      queueEvent(10, 4, 'WAIT1', -1),
      queueEvent(10, 4, 'BUSY1', 1),
      queueEvent(13, 3, 'MOVE1', -1),
      queueEvent(13, 3, 'DONE1', 1),
      queueEvent(13, 3, 'LOSS2', 1),
      queueEvent(13, 4, 'BUSY1', -1),
      queueEvent(13, 4, 'MOVE1', 1),
    ];

    const result = sceneMetrics(route, makeView(route, events, 15), 15);
    expect(result).not.toBeNull();
    expect(result!.arrived).toBe(4);
    expect(result!.completed).toBe(0);
    expect(result!.lost).toBe(2);
    expect(result!.active).toBe(2);
    expect(result!.meanTime).toBeNull();

    const [stage1, stage2] = result!.stages;
    // Этап 1: entered = 3 WAIT1 + 1 LOSS1 = 4, served = 2 (tx1, tx3), lost = 1 (tx2)
    // WAIT1: [3,5)=1 (2), [7,10)=1 (3) -> area=5, meanQueue=5/15=1/3, meanWait=(0+2+3)/3=5/3
    // BUSY1: [0,13)=1 -> area=13, utilization=13/15
    expect(stage1.entered).toBe(4);
    expect(stage1.served).toBe(2);
    expect(stage1.lost).toBe(1);
    expect(stage1.maxQueue).toBe(1);
    expect(stage1.meanWait).toBeCloseTo(5 / 3, 10);
    expect(stage1.meanQueue).toBeCloseTo(1 / 3, 10);
    expect(stage1.utilization).toBeCloseTo(13 / 15, 10);

    // Этап 2: entered = 1 WAIT2 + 1 LOSS2 = 2, served = 0, lost = 1 (tx3)
    // WAIT2: только нулевое ожидание tx1 -> meanWait=0, maxQueue=0, meanQueue=0
    // BUSY2: [8,15]=1 -> area=7, utilization=7/15
    expect(stage2.entered).toBe(2);
    expect(stage2.served).toBe(0);
    expect(stage2.lost).toBe(1);
    expect(stage2.maxQueue).toBe(0);
    expect(stage2.meanWait).toBe(0);
    expect(stage2.meanQueue).toBe(0);
    expect(stage2.utilization).toBeCloseTo(7 / 15, 10);
  });

  it('поддерживает ручное ветвление с выходами OUT<id> (включая id=0), тупиковым DONE и неиспользованной веткой', () => {
    const route = [
      station(10, 1, {
        start: true,
        inlet: 99,
        links: [
          { to: 20, weight: 1 },
          { to: 30, weight: 1 },
          { to: 40, weight: 1 },
          { to: 7, weight: 1, output: true },
        ],
      }),
      station(20, 2, { links: [] }), // завершение по DONE2
      station(30, 3, { links: [{ to: 0, weight: 1, output: true }] }), // завершение по OUT0
      station(40, 4, { links: [] }), // ни одна заявка не попала
    ];

    // tx1: INPUT -> этап 1 (1..3) -> OUT7 (t=3, время в системе 2)
    // tx2: INPUT -> этап 1 (3..6) -> этап 2 (6..10) -> DONE2 (t=10, время в системе 7)
    // tx3: INPUT -> этап 1 (6..8) -> этап 3 (8..13) -> OUT0 (t=13, время в системе 7)
    // tx4: INPUT -> этап 1 (10..12) -> DONE1 (t=12), дальше в этапе 3 ещё в BUSY3 на end=15 (active)
    const events: SceneEvent[] = [
      queueEvent(1, 1, 'INPUT', 1),
      queueEvent(1, 1, 'WAIT1', 1),
      queueEvent(1, 1, 'WAIT1', -1),
      queueEvent(1, 1, 'BUSY1', 1),
      queueEvent(3, 1, 'BUSY1', -1),
      queueEvent(3, 1, 'DONE1', 1),
      queueEvent(3, 1, 'OUT7', 1),

      queueEvent(3, 2, 'INPUT', 1),
      queueEvent(3, 2, 'WAIT1', 1),
      queueEvent(3, 2, 'WAIT1', -1),
      queueEvent(3, 2, 'BUSY1', 1),
      queueEvent(6, 2, 'BUSY1', -1),
      queueEvent(6, 2, 'DONE1', 1),
      queueEvent(6, 2, 'WAIT2', 1),
      queueEvent(6, 2, 'WAIT2', -1),
      queueEvent(6, 2, 'BUSY2', 1),

      queueEvent(6, 3, 'INPUT', 1),
      queueEvent(6, 3, 'WAIT1', 1),
      queueEvent(6, 3, 'WAIT1', -1),
      queueEvent(6, 3, 'BUSY1', 1),
      queueEvent(8, 3, 'BUSY1', -1),
      queueEvent(8, 3, 'DONE1', 1),
      queueEvent(8, 3, 'WAIT3', 1),
      queueEvent(8, 3, 'WAIT3', -1),
      queueEvent(8, 3, 'BUSY3', 1),

      queueEvent(10, 2, 'BUSY2', -1),
      queueEvent(10, 2, 'DONE2', 1),

      queueEvent(10, 4, 'INPUT', 1),
      queueEvent(10, 4, 'WAIT1', 1),
      queueEvent(10, 4, 'WAIT1', -1),
      queueEvent(10, 4, 'BUSY1', 1),
      queueEvent(12, 4, 'BUSY1', -1),
      queueEvent(12, 4, 'DONE1', 1),
      queueEvent(12, 4, 'WAIT3', 1),

      queueEvent(13, 3, 'BUSY3', -1),
      queueEvent(13, 3, 'DONE3', 1),
      queueEvent(13, 3, 'OUT0', 1),
      queueEvent(13, 4, 'WAIT3', -1),
      queueEvent(13, 4, 'BUSY3', 1),
    ];

    const result = sceneMetrics(route, makeView(route, events, 15), 15);
    expect(result).not.toBeNull();
    expect(result!.arrived).toBe(4);
    expect(result!.completed).toBe(3);
    expect(result!.lost).toBe(0);
    expect(result!.active).toBe(1);
    expect(result!.meanTime).toBeCloseTo((2 + 7 + 7) / 3, 10);

    expect(result!.stages[0]).toMatchObject({ id: 10, entered: 4, served: 4, lost: 0, maxQueue: 0, meanQueue: 0, meanWait: 0 });
    expect(result!.stages[1]).toMatchObject({ id: 20, entered: 1, served: 1, lost: 0, maxQueue: 0, meanQueue: 0, meanWait: 0 });
    expect(result!.stages[2].id).toBe(30);
    expect(result!.stages[2].entered).toBe(2);
    expect(result!.stages[2].served).toBe(1);
    expect(result!.stages[2].meanWait).toBeCloseTo(0.5, 10); // (0 + 1) / 2
    expect(result!.stages[2].meanQueue).toBeCloseTo(1 / 15, 10); // [12, 13)
    expect(result!.stages[2].utilization).toBeCloseTo(7 / 15, 10); // [8, 15]
    expect(result!.stages[3]).toEqual({
      id: 40,
      entered: 0,
      served: 0,
      lost: 0,
      utilization: 0,
      meanWait: null,
      maxQueue: 0,
      meanQueue: 0,
    });
  });

  it('не удваивает поступления на цикле возврата и корректно считает повторные проходы и отказ на возврате', () => {
    const route = [
      station(1, 1, { start: true, station: { limit: 1 }, links: [{ to: 2, weight: 1 }] }),
      station(2, 2, {
        links: [
          { to: 1, weight: 1 },
          { to: 9, weight: 3, output: true },
        ],
      }),
    ];

    // tx1: приходит t=0 -> этап 1 (0..2) -> этап 2 (2..4) -> возврат на этап 1 (WAIT1 4->5 wait=1, BUSY1 5..7) -> этап 2 (7..9) -> OUT9 (t=9)
    // tx2: приходит t=3 -> этап 1 (BUSY1 3..5) -> этап 2 (5..7) -> возврат на этап 1 в t=7, где LOSS1!
    // tx3: приходит t=4 -> ждёт на WAIT1 (4..7, wait=3), BUSY1 7..10 -> на end=10 остаётся в этапе 2 (WAIT2 с t=10) -> active
    const events: SceneEvent[] = [
      // tx1 проход 1
      queueEvent(0, 1, 'WAIT1', 1),
      queueEvent(0, 1, 'WAIT1', -1),
      queueEvent(0, 1, 'BUSY1', 1),
      queueEvent(2, 1, 'BUSY1', -1),
      queueEvent(2, 1, 'DONE1', 1),
      queueEvent(2, 1, 'WAIT2', 1),
      queueEvent(2, 1, 'WAIT2', -1),
      queueEvent(2, 1, 'BUSY2', 1),
      // tx2 проход 1
      queueEvent(3, 2, 'WAIT1', 1),
      queueEvent(3, 2, 'WAIT1', -1),
      queueEvent(3, 2, 'BUSY1', 1),
      // t=4: tx1 возвращается на WAIT1, tx3 приходит на WAIT1 -> очередь 2
      queueEvent(4, 1, 'BUSY2', -1),
      queueEvent(4, 1, 'DONE2', 1),
      queueEvent(4, 1, 'WAIT1', 1),
      queueEvent(4, 3, 'WAIT1', 1),
      // t=5: tx2 завершает этап 1, tx1 начинает повторную обработку на этапе 1
      queueEvent(5, 2, 'BUSY1', -1),
      queueEvent(5, 2, 'DONE1', 1),
      queueEvent(5, 1, 'WAIT1', -1),
      queueEvent(5, 1, 'BUSY1', 1),
      queueEvent(5, 2, 'WAIT2', 1),
      queueEvent(5, 2, 'WAIT2', -1),
      queueEvent(5, 2, 'BUSY2', 1),
      // t=7: tx2 завершает этап 2, возвращается на этап 1 и получает отказ LOSS1; tx1 завершает этап 1 и идёт на этап 2; tx3 начинает этап 1
      queueEvent(7, 2, 'BUSY2', -1),
      queueEvent(7, 2, 'DONE2', 1),
      queueEvent(7, 2, 'LOSS1', 1),
      queueEvent(7, 1, 'BUSY1', -1),
      queueEvent(7, 1, 'DONE1', 1),
      queueEvent(7, 3, 'WAIT1', -1),
      queueEvent(7, 3, 'BUSY1', 1),
      queueEvent(7, 1, 'WAIT2', 1),
      queueEvent(7, 1, 'WAIT2', -1),
      queueEvent(7, 1, 'BUSY2', 1),
      // t=9: tx1 выходит через OUT9
      queueEvent(9, 1, 'BUSY2', -1),
      queueEvent(9, 1, 'DONE2', 1),
      queueEvent(9, 1, 'OUT9', 1),
      // t=10: tx3 завершает этап 1 и встаёт в WAIT2 в момент end=10
      queueEvent(10, 3, 'BUSY1', -1),
      queueEvent(10, 3, 'DONE1', 1),
      queueEvent(10, 3, 'WAIT2', 1),
    ];

    const result = sceneMetrics(route, makeView(route, events, 10), 10);
    expect(result).not.toBeNull();
    expect(result!.arrived).toBe(3); // уникальные tx1, tx2, tx3 — без удвоения на возврате
    expect(result!.completed).toBe(1); // только tx1
    expect(result!.lost).toBe(1); // tx2 на возврате
    expect(result!.active).toBe(1); // tx3
    expect(result!.meanTime).toBeCloseTo(9, 10); // tx1: 9 - 0 = 9

    const [stage1, stage2] = result!.stages;
    // Этап 1: entered = tx1(2) + tx2(1 WAIT + 1 LOSS) + tx3(1) = 5; served = 4 (tx1 дважды, tx2, tx3); lost = 1
    // WAIT1: [4,5)=2 (2), [5,7)=1 (2) -> area=4, meanQueue=0.4, maxQueue=2
    // meanWait (4 DEPART WAIT1): (0 + 0 + 1 + 3) / 4 = 1
    // BUSY1: [0,2)=1 (2), [3,10)=1 (7) -> area=9, utilization=0.9
    expect(stage1.entered).toBe(5);
    expect(stage1.served).toBe(4);
    expect(stage1.lost).toBe(1);
    expect(stage1.maxQueue).toBe(2);
    expect(stage1.meanWait).toBeCloseTo(1, 10);
    expect(stage1.meanQueue).toBeCloseTo(0.4, 10);
    expect(stage1.utilization).toBeCloseTo(0.9, 10);

    // Этап 2: entered = tx1(2) + tx2(1) + tx3(1) = 4; served = 3; lost = 0
    // WAIT2: [10,10]=1 (в момент end=10 -> maxQueue=1, но area=0 -> meanQueue=0)
    // meanWait (3 DEPART WAIT2): 0
    // BUSY2: [2,4)=1 (2), [5,9)=1 (4) -> area=6, utilization=0.6
    expect(stage2.entered).toBe(4);
    expect(stage2.served).toBe(3);
    expect(stage2.lost).toBe(0);
    expect(stage2.maxQueue).toBe(1);
    expect(stage2.meanWait).toBe(0);
    expect(stage2.meanQueue).toBe(0);
    expect(stage2.utilization).toBeCloseTo(0.6, 10);
  });

  it('взвешивает meanQueue и utilization строго по длительности интервалов на [0, end]', () => {
    const route = [station(5, 1, { station: { channels: 2 } })];
    // WAIT1: [0,2)=0, [2,4)=1 (2), [4,12)=3 (24), [12,20]=0 -> area = 26, meanQueue = 26/20 = 1.3 (не среднее значений!)
    // BUSY1: [0,1)=0, [1,3)=1 (2), [3,15)=2 (24), [15,20]=1 (5) -> area = 31, utilization = 31/(2*20) = 0.775
    const events: SceneEvent[] = [
      queueEvent(1, 1, 'WAIT1', 1),
      queueEvent(1, 1, 'WAIT1', -1),
      queueEvent(1, 1, 'BUSY1', 1),
      queueEvent(2, 2, 'WAIT1', 1),
      queueEvent(3, 2, 'WAIT1', -1),
      queueEvent(3, 2, 'BUSY1', 1),
      queueEvent(3, 3, 'WAIT1', 1),
      queueEvent(4, 4, 'WAIT1', 1),
      queueEvent(4, 5, 'WAIT1', 1),
      queueEvent(12, 3, 'WAIT1', -1),
      queueEvent(12, 4, 'WAIT1', -1),
      queueEvent(12, 5, 'WAIT1', -1),
      queueEvent(15, 1, 'BUSY1', -1),
      queueEvent(15, 1, 'DONE1', 1),
    ];

    const result = sceneMetrics(route, makeView(route, events, 20), 20);
    expect(result).not.toBeNull();
    const [stage] = result!.stages;
    expect(stage.maxQueue).toBe(3);
    expect(stage.meanQueue).toBeCloseTo(1.3, 10);
    expect(stage.utilization).toBeCloseTo(0.775, 10);
    // Незавершённые в BUSY1 (tx2) и не вышедшие на DONE1 (tx3,tx4,tx5) остаются в active:
    expect(result!.arrived).toBe(5);
    expect(result!.completed).toBe(1);
    expect(result!.active).toBe(4);
    expect(result!.meanTime).toBeCloseTo(14, 10); // tx1: 15 - 1
  });
});
