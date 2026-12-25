import { useEffect, useMemo, useRef, useState } from 'react';
import { createQueueingApi } from '../../../../shared/api/queueingApi';
import type { QueueingRunResult } from '../../../../shared/types/queueing';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { buildConstructorModel, compareStages, comparisonSignature, type MetricPair } from './constructorModel';
import { displayMetric, type ExperimentResult } from './experimentReport';

const comparisonColumns = ['Этап', 'Загрузка 3D, %', 'Загрузка СМО, %', 'Очередь 3D', 'Очередь СМО', 'Ожидание 3D', 'Ожидание СМО'] as const;

function formatConstructorValue(pair: MetricPair): string {
  if (pair.constructorMean === null) return '—';
  const base = displayMetric(pair.constructorMean);
  if (pair.constructorHalfWidth !== null) {
    return `${base} ± ${displayMetric(pair.constructorHalfWidth)}`;
  }
  return base;
}

function metricTooltip(pair: MetricPair, suffix = ''): string | undefined {
  const parts: string[] = [];
  if (pair.diff !== null) {
    const sign = pair.diff > 0 ? '+' : '';
    parts.push(`Разница 3D − СМО: ${sign}${displayMetric(pair.diff)}${suffix}`);
  }
  if (pair.analytic !== null) {
    parts.push(`Теория конструктора: ${displayMetric(pair.analytic)}${suffix}`);
  }
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

interface ComparisonState {
  signature: string;
  run: QueueingRunResult | null;
  error: string;
}

export function ConstructorComparison({ result }: { result: ExperimentResult }) {
  const apiUrl = useTebEditorStore((s) => s.apiBaseUrl);
  const signature = useMemo(() => comparisonSignature(result, apiUrl), [result, apiUrl]);
  const built = useMemo(() => buildConstructorModel(result.route, result.flow), [result.route, result.flow]);
  const [state, setState] = useState<ComparisonState | null>(null);
  const [busySignature, setBusySignature] = useState<string | null>(null);
  const sequence = useRef(0);

  useEffect(() => {
    return () => {
      sequence.current += 1;
    };
  }, [signature]);

  const activeRun = state?.signature === signature ? state.run : null;
  const activeError = state?.signature === signature ? state.error : '';
  const busy = busySignature === signature;

  const rows = useMemo(() => (activeRun ? compareStages(result, activeRun, built.nodeIds) : []), [activeRun, result, built.nodeIds]);

  async function runComparison() {
    if (!built.model || busy) return;
    const ticket = ++sequence.current;
    const currentSignature = signature;
    setBusySignature(currentSignature);
    setState((prev) => (prev?.signature === currentSignature ? { signature: currentSignature, run: prev.run, error: '' } : null));
    try {
      const run = await createQueueingApi(apiUrl).simulate(built.model);
      if (sequence.current !== ticket) return;
      setState({ signature: currentSignature, run, error: '' });
    } catch (e) {
      if (sequence.current !== ticket) return;
      setState({
        signature: currentSignature,
        run: null,
        error: e instanceof Error ? e.message : 'Не удалось выполнить сопоставление в конструкторе СМО.',
      });
    } finally {
      if (sequence.current === ticket) {
        setBusySignature((current) => (current === currentSignature ? null : current));
      }
    }
  }

  return (
    <section aria-label="Сопоставление с конструктором СМО">
      <h4 className="scene-stage-heading">Сопоставление с конструктором СМО</h4>
      <div className="scene-result-actions">
        <button type="button" disabled={busy || !built.model} onClick={() => void runComparison()}>
          {busy ? 'Расчёт в конструкторе…' : activeRun ? 'Повторить сопоставление' : 'Сопоставить с конструктором СМО'}
        </button>
      </div>
      {built.unsupported.length > 0 && (
        <>
          <p role="status">Эквивалентное сопоставление с конструктором СМО недоступно для текущих настроек 3D-сцены:</p>
          <ul>
            {built.unsupported.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </>
      )}
      {busy && <p role="status">Выполняется расчёт эквивалентной модели в конструкторе СМО…</p>}
      {activeError && <p role="alert">{activeError}</p>}
      {activeRun && built.model && (
        <>
          <p>
            Конструктор СМО: прогонов — {activeRun.Replications}, расчёт за {activeRun.ElapsedSeconds.toFixed(2)} с · горизонт {built.model.Duration}
            {built.model.WarmUp > 0 ? `, прогрев ${built.model.WarmUp}` : ''}.
          </p>
          {activeRun.Messages.map((msg) => (
            <p key={msg} role="status">
              {msg}
            </p>
          ))}
          <div className="scene-result-table">
            <table aria-label="Сопоставление этапов 3D и конструктора СМО" className="scene-stage-table">
              <thead>
                <tr>
                  {comparisonColumns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.stageId}>
                    <td data-field={comparisonColumns[0]}>{row.title}</td>
                    <td data-field={comparisonColumns[1]}>{displayMetric(row.utilization.scene)}</td>
                    <td data-field={comparisonColumns[2]} title={metricTooltip(row.utilization, ' %')}>
                      {formatConstructorValue(row.utilization)}
                    </td>
                    <td data-field={comparisonColumns[3]}>{displayMetric(row.meanQueue.scene)}</td>
                    <td data-field={comparisonColumns[4]} title={metricTooltip(row.meanQueue)}>
                      {formatConstructorValue(row.meanQueue)}
                    </td>
                    <td data-field={comparisonColumns[5]}>{displayMetric(row.meanWait.scene)}</td>
                    <td data-field={comparisonColumns[6]} title={metricTooltip(row.meanWait)}>
                      {formatConstructorValue(row.meanWait)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            В этой таблице обе оценки ожидания рассчитаны по правилу QT в GPSS. Суммарное время вышедших из очереди делится на число входов, включая оставшихся
            в очереди. В основных итогах ожидание считается только по начавшим обслуживание. В столбцах СМО показано среднее по прогонам конструктора и, если
            доступен, 95%-й доверительный интервал.
          </p>
        </>
      )}
    </section>
  );
}
