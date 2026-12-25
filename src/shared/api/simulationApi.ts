import type { ExampleModel, SceneEvent, SceneTrace, SimulationResult } from '../types/simulation';
import { createHttpClient, type HttpRequest } from './httpClient';

const SIMULATION_ROOT = '/api/alina-gpss/studio/simulation';
export const SCENE_PAGE_LIMIT = 5000;
const MAX_SCENE_PAGES = 100;
const MAX_SCENE_RESTARTS = 2;

interface ScenePagePayload {
  Events: SceneEvent[];
  Truncated: boolean;
  Offset?: number;
  Limit?: number;
  Total?: number;
  HasMore?: boolean;
  Revision?: number;
}

function isScenePagePayload(value: unknown): value is ScenePagePayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const record = value as Record<string, unknown>;
  return Array.isArray(record.Events) && typeof record.Truncated === 'boolean';
}

async function loadSceneTrace(request: HttpRequest, id: string): Promise<SceneTrace> {
  const basePath = `${SIMULATION_ROOT}/sessions/${encodeURIComponent(id)}/scene`;

  for (let attempt = 0; attempt <= MAX_SCENE_RESTARTS; attempt += 1) {
    const events: SceneEvent[] = [];
    let truncated = false;
    let offset = 0;
    let expectedRevision: number | undefined;
    let lastTotal: number | undefined;
    let restarted = false;

    for (let pageIndex = 0; pageIndex < MAX_SCENE_PAGES; pageIndex += 1) {
      const payload = await request(`${basePath}?offset=${offset}&limit=${SCENE_PAGE_LIMIT}`);
      if (!isScenePagePayload(payload)) {
        throw new Error('Некорректный ответ журнала сцены.');
      }

      const isPaginated = typeof payload.HasMore === 'boolean';
      if (!isPaginated) {
        if (offset === 0) {
          // Old server without pagination support: return the single snapshot as-is.
          return { Events: payload.Events, Truncated: payload.Truncated };
        }

        throw new Error('Сервер вернул нестраничный ответ журнала сцены при продолжении загрузки.');
      }

      const hasRevision = typeof payload.Revision === 'number';
      if (pageIndex === 0) {
        expectedRevision = hasRevision ? payload.Revision : undefined;
      } else if (expectedRevision !== undefined ? payload.Revision !== expectedRevision : hasRevision) {
        restarted = true;
        break;
      }

      if (typeof payload.Total === 'number') {
        if (!Number.isInteger(payload.Total) || payload.Total < 0) {
          throw new Error('Некорректный размер журнала сцены.');
        }

        if (lastTotal !== undefined && payload.Total < lastTotal) {
          restarted = true;
          break;
        }

        lastTotal = payload.Total;
      }

      if (typeof payload.Offset === 'number' && payload.Offset !== offset) {
        throw new Error('Смещение страницы журнала сцены не соответствует запросу.');
      }

      for (const item of payload.Events) {
        events.push(item);
      }

      truncated = truncated || payload.Truncated;

      if (!payload.HasMore) {
        return { Events: events, Truncated: truncated };
      }

      if (payload.Events.length === 0) {
        throw new Error('Сервер вернул пустую страницу журнала сцены при HasMore=true.');
      }

      if (typeof payload.Total === 'number' && offset + payload.Events.length >= payload.Total) {
        throw new Error('Несогласованная пагинация журнала сцены.');
      }

      offset += payload.Events.length;
    }

    if (!restarted) {
      throw new Error('Превышено максимальное число страниц журнала сцены.');
    }
  }

  throw new Error('Журнал сцены изменился во время загрузки.');
}

/** Indicators collected over model time ("динамика показателей") and the sampling interval. */
export interface SimulationMonitoring {
  monitors: Array<{ Expression: string; Label?: string | null }>;
  interval: number;
}

export interface SimulationApi {
  closeSession: (sessionId: string) => Promise<void>;
  translate: (text: string) => Promise<SimulationResult>;
  createSession: (
    text: string,
    modelName: string,
    breakpointLines?: number[],
    monitoring?: SimulationMonitoring | null,
    captureScene?: boolean,
  ) => Promise<SimulationResult>;
  sceneTrace: (sessionId: string) => Promise<SceneTrace>;
  execute: (sessionId: string, command: string) => Promise<SimulationResult>;
  /** Values of SNA expressions in the current state of a session (null where not computable). */
  evaluate: (sessionId: string, expressions: string[]) => Promise<Array<number | null>>;
  getExample: (exampleId: string) => Promise<ExampleModel>;
}

/** Client of the server-side GPSS simulator. */
export function createSimulationApi(apiBaseUrl: string, fetchImpl?: typeof fetch): SimulationApi {
  const request = createHttpClient(apiBaseUrl, fetchImpl);
  const post = (path: string, body: unknown) => request(`${SIMULATION_ROOT}${path}`, { method: 'POST', body: JSON.stringify(body) });

  return {
    closeSession: async (id) => {
      await request(`${SIMULATION_ROOT}/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
    translate: async (text) => (await post('/translate', { text })) as SimulationResult,
    sceneTrace: (id) => loadSceneTrace(request, id),
    createSession: async (text, modelName, breakpointLines = [], monitoring = null, captureScene = false) =>
      (await post('/sessions', {
        text,
        modelName,
        BreakpointLines: breakpointLines,
        ...(captureScene ? { CaptureScene: true } : {}),
        ...(monitoring && monitoring.monitors.length > 0 ? { Monitors: monitoring.monitors, MonitorInterval: monitoring.interval } : {}),
      })) as SimulationResult,
    execute: async (sessionId, command) => (await post(`/sessions/${encodeURIComponent(sessionId)}/commands`, { command })) as SimulationResult,
    evaluate: async (sessionId, expressions) =>
      (await post(`/sessions/${encodeURIComponent(sessionId)}/evaluate`, { Expressions: expressions })) as Array<number | null>,
    getExample: async (exampleId) => (await request(`${SIMULATION_ROOT}/examples/${encodeURIComponent(exampleId)}`)) as ExampleModel,
  };
}
