import { useEffect, useMemo, useRef, useState } from 'react';
import { createSimulationApi } from '../../../../shared/api/simulationApi';
import type { SceneTrace, SimulationReport } from '../../../../shared/types/simulation';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { demoText, runScene, sceneReport, type SceneRun } from './playback';
import { timeline } from './timeline';
import { lineText, validateLine, type Flow, type Source, type StationItem } from './line';

export function useSceneRun(route: StationItem[], flow: Flow) {
  const apiUrl = useTebEditorStore((s) => s.apiBaseUrl);
  const current = useTebEditorStore(sceneReport);
  const session = useTebEditorStore((s) => s.simulationSessionId);
  const [source, setSource] = useState<Source>(() => (current ? 'current' : 'line'));
  const [local, setLocal] = useState<{ key: string; result: SceneRun } | null>(null);
  const [history, setHistory] = useState<{ report: SimulationReport; trace: SceneTrace | null } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(4);
  const sequence = useRef(0);

  const problem = source === 'line' ? validateLine(route, flow) : '';
  const text = source === 'demo' ? demoText : source === 'line' && !problem ? lineText(route, flow) : '';
  const key = source === 'line' ? text + ';' + route.map((i) => i.id).join(',') : text;
  const result = local?.key === key ? local.result : null;
  const report = source === 'current' ? current : (result?.report ?? null);
  const trace = source === 'current' ? (history?.report === current ? history?.trace : null) : result?.trace;
  const loadingHistory = source === 'current' && !!current && !!session && history?.report !== current;
  const view = useMemo(() => {
    const stations = source === 'line' ? route : [];
    const outputs = stations.flatMap((s) => s.links?.filter((e) => e.output).map((e) => e.to) ?? []);
    return timeline(report, trace ?? null, stations.length, outputs);
  }, [report, trace, route, source]);
  const start = report?.StartTime ?? 0,
    end = report?.EndTime ?? 0;
  const clock = Math.max(start, Math.min(end, time));

  useEffect(() => {
    if (source !== 'current' || !session || !current || history?.report === current) return;
    let active = true;
    void createSimulationApi(apiUrl)
      .sceneTrace(session)
      .catch(() => null)
      .then((data) => {
        if (active) setHistory({ report: current, trace: data });
      });
    return () => {
      active = false;
    };
  }, [apiUrl, session, current, history, source]);

  useEffect(() => {
    if (!playing || !report) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const elapsed = (now - last) / 1000;
      last = now;
      setTime((t) => Math.min(end, Math.max(start, t) + elapsed * speed));
    }, 40);
    return () => clearInterval(timer);
  }, [playing, report, start, end, speed]);
  useEffect(() => {
    if (playing && clock >= end) {
      const frame = requestAnimationFrame(() => setPlaying(false));
      return () => cancelAnimationFrame(frame);
    }
  }, [clock, end, playing]);

  function seek(t: number) {
    setTime(t);
    setPlaying(false);
  }
  function reset() {
    sequence.current++;
    seek(0);
    setError('');
    setBusy(false);
  }
  function invalidate() {
    if (source === 'line') {
      reset();
      setLocal(null);
    }
  }
  function change(next: Source) {
    reset();
    setSource(next);
  }
  async function play() {
    if (!report) {
      if (!text || busy || problem) return;
      const request = ++sequence.current;
      setError('');
      setBusy(true);
      try {
        const data = await runScene(apiUrl, text);
        if (sequence.current !== request) return;
        setLocal({ key, result: data });
        setTime(data.report.StartTime);
        setPlaying(true);
      } catch (e) {
        if (sequence.current === request) setError('Ошибка расчёта GPSS. ' + (e instanceof Error ? e.message : 'Проверьте соединение и повторите запуск.'));
      } finally {
        if (sequence.current === request) setBusy(false);
      }
      return;
    }
    if (clock >= end) setTime(start);
    setPlaying(!playing);
  }
  const action = busy
    ? 'Расчёт…'
    : playing
      ? 'Пауза'
      : !report && source !== 'current'
        ? source === 'demo'
          ? 'Запустить пример'
          : 'Запустить линию'
        : clock === start
          ? 'Воспроизвести'
          : clock === end
            ? 'Сначала'
            : 'Продолжить';
  const disabled = busy || !!problem || (source === 'current' && !report) || (!!report && end <= start);
  const status =
    error ||
    problem ||
    (source === 'current' && !report
      ? 'Запустите текущую модель GPSS и вернитесь к сцене.'
      : loadingHistory
        ? 'Загрузка журнала заявок…'
        : report && !view.available
          ? 'Доступен только отчёт. Для списка заявок нужен новый прогон на сервере с записью событий.'
          : trace?.Truncated
            ? 'Журнал заполнен. Точные данные доступны до t = ' + view.through + '. Для полного журнала сократите прогон.'
            : '');
  return { source, report, view, clock, start, end, speed, setSpeed, playing, seek, play, disabled, busy, action, change, invalidate, status };
}
