import { createSimulationApi } from '../../../../shared/api/simulationApi';
import type { ChartSeries } from '../../../../shared/types/simulation';
import type { SceneItem } from './catalog';
import { belongsToCurrentModel } from '../../store/runSnapshot';
import type { TebEditorStore } from '../../store/types';

export function sceneReport(state: TebEditorStore) {
  const run = state.lastSimulationRun;
  if (
    !run ||
    !belongsToCurrentModel(state, run) ||
    run.payload.ModelText !== state.modelText ||
    !run.sessionId ||
    run.sessionId !== state.simulationSessionId ||
    run.payload.Run?.State === 'error'
  )
    return null;
  return run.payload.Report;
}

export const demoText = `GENERATE 4,1
QUEUE WAITING
SEIZE STATION
DEPART WAITING
QUEUE WORKING
ADVANCE 5,2
DEPART WORKING
RELEASE STATION
QUEUE TRANSIT
ADVANCE 2
DEPART TRANSIT
QUEUE FINISHED
TERMINATE
GENERATE 120
TERMINATE 1
START 1`;

export async function runExample(url: string) {
  const api = createSimulationApi(url);
  const result = await api.createSession(demoText, '3D · Линия обслуживания');
  if (result.SessionId)
    void api.closeSession(result.SessionId).catch(() => {
      /* Сервер удалит сеанс по тайм-ауту. */
    });
  if (!result.Success || !result.Report?.Charts.TimeSeries.length) throw new Error(result.RuntimeError || result.Errors[0]?.Message || 'Нет данных прогона.');
  return result.Report;
}

export function seriesKey(series: ChartSeries) {
  return series.Kind + ':' + series.Name;
}

export function bindingFor(item: SceneItem, demo: boolean) {
  return demo ? item.stage && 'queue:' + item.stage : item.binding;
}

export function sample(series: ChartSeries, time: number) {
  const points = series.Points;
  let left = 0,
    right = points.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (points[mid][0] <= time) left = mid + 1;
    else right = mid;
  }
  if (!left) return null;
  const [start, value] = points[left - 1];
  const end = points[left]?.[0];
  return { value, progress: end > start ? (time - start) / (end - start) : 0 };
}
