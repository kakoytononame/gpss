import { createSimulationApi } from '../../../../shared/api/simulationApi';
import type { ChartSeries, SceneTrace, SimulationReport } from '../../../../shared/types/simulation';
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

export type SceneSeries = Omit<ChartSeries, 'Kind'> & { Kind: ChartSeries['Kind'] | 'block' };
export interface SceneRun {
  report: SimulationReport;
  trace: SceneTrace | null;
}

export async function runScene(url: string, text: string): Promise<SceneRun> {
  const api = createSimulationApi(url);
  const result = await api.createSession(text, '3D · Линия обслуживания', [], null, true);
  try {
    // У случайного потока первое поступление может оказаться за горизонтом прогона.
    if (!result.Success || result.State !== 'completed' || !result.Report || result.Report.EndTime <= result.Report.StartTime)
      throw new Error(result.RuntimeError || result.Errors[0]?.Message || 'Нет данных прогона.');
    const trace = result.SessionId ? await api.sceneTrace(result.SessionId).catch(() => null) : null;
    return { report: result.Report, trace };
  } finally {
    if (result.SessionId)
      void api.closeSession(result.SessionId).catch(() => {
        /* Сервер удалит сеанс по тайм-ауту. */
      });
  }
}

export function seriesKey(series: SceneSeries) {
  return series.Kind + ':' + series.Name;
}

export function bindingFor(item: SceneItem, demo: boolean) {
  return demo ? item.stage && 'queue:' + item.stage : item.binding;
}

export function sample(series: SceneSeries, time: number) {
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
