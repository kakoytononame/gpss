import { useEffect, useRef, useState } from 'react';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { lineText, type StationItem, type Flow } from './line';
import { runScene } from './playback';
import { timeline } from './timeline';
import { sceneMetrics } from './sceneMetrics';
import type { ExperimentResult } from './experimentReport';

interface Series {
  route: StationItem[];
  flow: Flow;
  results: ExperimentResult[];
  count: number;
  error?: string;
  running: boolean;
}

export function replicationSeed(seed: number | undefined, index: number) {
  // Начальное значение RN1 по умолчанию совпадает с RandomStreams.DefaultSeed(1).
  return (((seed ?? 1000040) - 1 + 104729 * index) % 2147483646) + 1;
}

export async function calculateSample(apiUrl: string, route: StationItem[], flow: Flow, i: number): Promise<ExperimentResult> {
  const settings = { ...flow, seed: replicationSeed(flow.seed, i) };
  const { report, trace } = await runScene(apiUrl, lineText(route, settings));
  const metrics = sceneMetrics(route, timeline(report, trace, route.length), report.EndTime, flow.warmUp);
  if (!metrics) throw new Error('Нет полного журнала. Уменьшите время прогона или число заявок.');
  return { metrics, flow: settings, route };
}

export function useSceneSeries(route: StationItem[], flow: Flow) {
  const apiUrl = useTebEditorStore((s) => s.apiBaseUrl);
  const [series, setSeries] = useState<Series | null>(null);
  const sequence = useRef(0);
  useEffect(
    () => () => {
      sequence.current++;
    },
    [flow, route, apiUrl],
  );
  const current = series?.flow === flow && series.route === route ? series : null;
  function stop() {
    sequence.current++;
    setSeries((s) => (s?.running ? { ...s, running: false } : s));
  }
  async function start(count: number) {
    if (current?.running || !Number.isInteger(count) || count < 2 || count > 20) return;
    const ticket = ++sequence.current;
    const state: Series = { route, flow, count, results: [], running: true };
    setSeries({ ...state });
    try {
      for (let i = 0; i < count; i++) {
        const sample = await calculateSample(apiUrl, route, flow, i);
        if (ticket !== sequence.current) return;
        state.results = [...state.results, sample];
        setSeries({ ...state, running: i + 1 < count });
      }
    } catch (e) {
      if (ticket === sequence.current) setSeries({ ...state, running: false, error: e instanceof Error ? e.message : 'Ошибка GPSS.' });
    }
  }
  return { current, stop, start };
}
