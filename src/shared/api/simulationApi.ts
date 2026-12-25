import type { ExampleModel, SimulationResult, SceneTrace } from '../types/simulation';
import { createHttpClient } from './httpClient';

const SIMULATION_ROOT = '/api/alina-gpss/studio/simulation';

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
    sceneTrace: async (id) => (await request(`${SIMULATION_ROOT}/sessions/${encodeURIComponent(id)}/scene`)) as SceneTrace,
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
