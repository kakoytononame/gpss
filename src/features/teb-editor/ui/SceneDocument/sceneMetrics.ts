import type { StationItem } from './line';
import { manualRoute } from './routes';
import type { Timeline } from './timeline';

export interface StageMetrics {
  id: number;
  entered: number;
  served: number;
  lost: number;
  utilization: number;
  meanWait: number | null;
  maxQueue: number;
  meanQueue: number;
}

export interface SceneMetrics {
  arrived: number;
  completed: number;
  lost: number;
  active: number;
  meanTime: number | null;
  stages: StageMetrics[];
}

interface StageAccumulator {
  id: number;
  channels: number;
  entered: number;
  served: number;
  lost: number;
  waitCurrent: number;
  waitLastTime: number;
  waitArea: number;
  maxQueue: number;
  busyCurrent: number;
  busyLastTime: number;
  busyArea: number;
  waitSum: number;
  waitCount: number;
  openWaits: Map<number, number[]>;
}

/** Вычисляет сводные показатели прогона для «Моя линия» по полному журналу событий. */
export function sceneMetrics(route: StationItem[], view: Timeline, end: number): SceneMetrics | null {
  if (!route.length || !Number.isFinite(end) || end <= 0 || !view.available || !view.journal || view.through !== Infinity) {
    return null;
  }

  const manual = manualRoute(route);
  const waitByName = new Map<string, StageAccumulator>();
  const busyByName = new Map<string, StageAccumulator>();
  const lossByName = new Map<string, StageAccumulator>();
  const doneByName = new Map<string, StageAccumulator>();
  const completionQueues = new Set<string>();

  const accumulators: StageAccumulator[] = route.map((item) => {
    const order = item.station.order;
    const acc: StageAccumulator = {
      id: item.id,
      channels: Math.max(1, item.station.channels),
      entered: 0,
      served: 0,
      lost: 0,
      waitCurrent: 0,
      waitLastTime: 0,
      waitArea: 0,
      maxQueue: 0,
      busyCurrent: 0,
      busyLastTime: 0,
      busyArea: 0,
      waitSum: 0,
      waitCount: 0,
      openWaits: new Map(),
    };
    waitByName.set('WAIT' + order, acc);
    busyByName.set('BUSY' + order, acc);
    lossByName.set('LOSS' + order, acc);
    doneByName.set('DONE' + order, acc);
    if (manual) {
      const links = item.links ?? [];
      if (!links.length) {
        completionQueues.add('DONE' + order);
      } else {
        for (const link of links) {
          if (link.output) completionQueues.add('OUT' + link.to);
        }
      }
    }
    return acc;
  });

  if (!manual) {
    completionQueues.add('DONE' + route[route.length - 1].station.order);
  }

  const arrivals = new Map<number, number>();
  const completedTxs = new Set<number>();
  const lostTxs = new Set<number>();
  let systemTimeSum = 0;
  let systemTimeCount = 0;

  for (const event of view.journal) {
    if (event.Time > end) break;
    if (event.Kind !== 'queue' || event.Delta === 0) continue;

    const { Time: time, Transaction: tx, Name: name, Delta: delta } = event;

    const waitStage = waitByName.get(name);
    if (waitStage) {
      if (time > waitStage.waitLastTime) {
        if (waitStage.waitCurrent > waitStage.maxQueue) waitStage.maxQueue = waitStage.waitCurrent;
        waitStage.waitArea += waitStage.waitCurrent * (time - waitStage.waitLastTime);
        waitStage.waitLastTime = time;
      }
      if (delta > 0) {
        if (!arrivals.has(tx)) arrivals.set(tx, time);
        waitStage.entered += delta;
        let entries = waitStage.openWaits.get(tx);
        if (!entries) {
          entries = [];
          waitStage.openWaits.set(tx, entries);
        }
        for (let i = 0; i < delta; i++) entries.push(time);
      } else {
        const entries = waitStage.openWaits.get(tx);
        if (entries && entries.length > 0) {
          const departures = Math.min(-delta, entries.length);
          for (let i = 0; i < departures; i++) {
            const enteredAt = entries.shift();
            if (enteredAt !== undefined) {
              waitStage.waitSum += time - enteredAt;
              waitStage.waitCount += 1;
            }
          }
          if (entries.length === 0) waitStage.openWaits.delete(tx);
        }
      }
      waitStage.waitCurrent = Math.max(0, waitStage.waitCurrent + delta);
      continue;
    }

    const busyStage = busyByName.get(name);
    if (busyStage) {
      if (time > busyStage.busyLastTime) {
        busyStage.busyArea += busyStage.busyCurrent * (time - busyStage.busyLastTime);
        busyStage.busyLastTime = time;
      }
      busyStage.busyCurrent = Math.max(0, busyStage.busyCurrent + delta);
      continue;
    }

    const lossStage = lossByName.get(name);
    if (lossStage) {
      if (delta > 0) {
        if (!arrivals.has(tx)) arrivals.set(tx, time);
        lossStage.entered += delta;
        lossStage.lost += delta;
        lostTxs.add(tx);
      }
      continue;
    }

    const doneStage = doneByName.get(name);
    if (doneStage && delta > 0) {
      doneStage.served += delta;
    }

    if (delta > 0 && completionQueues.has(name) && !completedTxs.has(tx)) {
      completedTxs.add(tx);
      const arrivedAt = arrivals.get(tx);
      if (arrivedAt !== undefined) {
        systemTimeSum += time - arrivedAt;
        systemTimeCount += 1;
      }
    }
  }

  const stages: StageMetrics[] = accumulators.map((acc) => {
    if (acc.waitCurrent > acc.maxQueue) acc.maxQueue = acc.waitCurrent;
    if (end > acc.waitLastTime) acc.waitArea += acc.waitCurrent * (end - acc.waitLastTime);
    if (end > acc.busyLastTime) acc.busyArea += acc.busyCurrent * (end - acc.busyLastTime);

    const rawUtilization = acc.busyArea / (acc.channels * end);
    return {
      id: acc.id,
      entered: acc.entered,
      served: acc.served,
      lost: acc.lost,
      utilization: Math.min(1, Math.max(0, rawUtilization)),
      meanWait: acc.waitCount > 0 ? acc.waitSum / acc.waitCount : null,
      maxQueue: acc.maxQueue,
      meanQueue: acc.waitArea / end,
    };
  });

  let active = 0;
  for (const tx of arrivals.keys()) {
    if (!completedTxs.has(tx) && !lostTxs.has(tx)) active += 1;
  }

  return {
    arrived: arrivals.size,
    completed: completedTxs.size,
    lost: lostTxs.size,
    active,
    meanTime: systemTimeCount > 0 ? systemTimeSum / systemTimeCount : null,
    stages,
  };
}
