import { ParameterSearch } from './ParameterSearch';
import type { Station } from './catalog';
import { SceneJournal } from './SceneJournal';
import { SceneVersions } from './SceneVersions';
import { useEffect, useMemo, useRef, useState } from 'react';
import { downloadTextFile } from '../../../../shared/lib/utils';
import { type Flow, type StationItem, lineText, validateLine, flowProblem, validStation, steps } from './line';
import type { SceneDraft } from './sceneHistory';
import type { ExperimentResult } from './experimentReport';
import type { useSceneRun } from './useSceneRun';
import { sceneMetrics } from './sceneMetrics';
import { encodeScene, decodeScene, MAX_SCENE_FILE_BYTES } from './sceneFile';
import { FlowSettings } from './FlowSettings';
import { ExperimentResults } from './ExperimentResults';
import { ReplicationPanel } from './ReplicationPanel';
import type { useSceneSeries } from './useSceneSeries';

interface Props {
  apply: (id: number, station: Station) => void;
  storageKey: string;
  series: ReturnType<typeof useSceneSeries>;
  draft: SceneDraft;
  route: StationItem[];
  run: ReturnType<typeof useSceneRun>;
  baseline: ExperimentResult | null;
  onBaseline: (r: ExperimentResult | null) => void;
  onFlow: (f: Flow) => void;
  load: (draft: SceneDraft) => void;
  close: () => void;
}

export function SceneExperiment({ apply, storageKey, series, draft, route, run, baseline, onBaseline, onFlow, load, close }: Props) {
  const { items, flow } = draft;
  const { report, view, end } = run;
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState(report ? 'Итоги' : 'Поток');
  const [candidate, setCandidate] = useState<SceneDraft | null>(null);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const problem = validateLine(route, flow);
  const code = problem ? '' : lineText(route, flow);
  const invalidParams = !!flowProblem(flow) || route.some((i) => !validStation(i.station));
  const result = useMemo(() => {
    const metrics = report ? sceneMetrics(route, view, end, flow.warmUp, true) : null;
    return metrics ? { route, metrics, flow } : null;
  }, [report, view, end, route, flow]);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  async function read(file: File) {
    setError('');
    setCandidate(null);
    setReading(true);
    try {
      if (file.size > MAX_SCENE_FILE_BYTES) throw new Error('Файл сцены больше 4 МБ.');
      setCandidate(decodeScene(await file.text()));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось прочитать файл.');
    } finally {
      setReading(false);
    }
  }
  function save() {
    try {
      const text = encodeScene(items, flow);
      downloadTextFile('gpss-scene.json', text, 'application/json');
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось сохранить сцену.');
    }
  }
  return (
    <dialog ref={ref} aria-label="Эксперимент" className="scene-experiment" onCancel={close}>
      <header>
        <strong>Эксперимент · Моя линия</strong>
        <button aria-label="Закрыть эксперимент" onClick={close}>
          ×
        </button>
      </header>
      <nav className="scene-tabs">
        {['Поток', 'Итоги', 'Серия', 'Подбор', 'Журнал', 'Файлы и GPSS'].map((t) => (
          <button disabled={series.current?.running && t !== 'Серия'} key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      <div className="scene-experiment-body" key={tab}>
        {tab === 'Серия' && <ReplicationPanel series={series} seed={flow.seed} problem={problem} />}
        {tab === 'Поток' && (
          <>
            <FlowSettings route={route} flow={flow} onFlow={onFlow} />
            <p>Этапов обработки · {route.length}. Все длительности задаются в одних единицах модельного времени.</p>
            {baseline && <p>Для сравнения сохранены итоги базового прогона.</p>}
            {problem ? (
              <p role="alert">{problem}</p>
            ) : report ? (
              <button onClick={() => setTab('Итоги')}>Посмотреть итоги</button>
            ) : (
              <button
                className="scene-primary"
                onClick={() => {
                  close();
                  void run.play();
                }}
              >
                Рассчитать и показать
              </button>
            )}
          </>
        )}
        {tab === 'Подбор' && <ParameterSearch route={route} flow={flow} apply={apply} />}
        {tab === 'Журнал' && (
          <SceneJournal
            view={view}
            seek={(time) => {
              run.seek(time);
              close();
            }}
          />
        )}
        {tab === 'Итоги' && (
          <ExperimentResults
            result={result}
            baseline={baseline}
            onBaseline={onBaseline}
            unavailable={
              !report ? 'Запустите линию на вкладке «Поток». Итоги появятся после расчёта.' : run.status || 'Нет полного журнала для расчёта итогов.'
            }
          />
        )}
        {tab === 'Файлы и GPSS' && (
          <>
            <SceneVersions draft={draft} storageKey={storageKey} load={load} />
            <h4>Сцена и параметры</h4>
            <div className="scene-result-actions">
              <button disabled={invalidParams} onClick={save}>
                Сохранить сцену
              </button>
              <label className="scene-file-picker">
                Открыть файл
                <input
                  type="file"
                  aria-label="Открыть файл сцены"
                  accept=".json,application/json"
                  disabled={reading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) void read(file);
                  }}
                />
              </label>
            </div>
            <p>Файл JSON содержит расстановку, маршруты и настройки. Для получения отчёта после переноса запустите расчёт заново.</p>
            {reading && <p role="status">Чтение файла…</p>}
            {error && <p role="alert">{error}</p>}
            {candidate && (
              <div className="scene-import">
                <p>
                  Заменить текущую сцену? В файле объектов — {candidate.items.length}, этапов — {steps(candidate.items).length}. Замену можно отменить.
                </p>
                <div className="scene-result-actions">
                  <button onClick={() => load(candidate)}>Заменить сцену</button>
                  <button onClick={() => setCandidate(null)}>Отмена</button>
                </div>
              </div>
            )}
            <h4>Модель GPSS</h4>
            {problem ? (
              <p role="alert">{problem}</p>
            ) : (
              <>
                <button onClick={() => downloadTextFile('gpss-line.gps', code)}>Скачать GPSS</button>
                <pre>{code}</pre>
              </>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
