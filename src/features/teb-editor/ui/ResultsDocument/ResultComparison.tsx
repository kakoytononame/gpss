import { useMemo } from 'react';
import type { SimulationResultDetail, SimulationResultSummary } from '../../../../shared/types/result';
import { compareSimulationResults, type ComparisonRow } from '../../model/compareSimulationResults';
import { useTebEditorStore } from '../../store/useTebEditorStore';

const numberFormat = new Intl.NumberFormat('ru-RU', { maximumSignificantDigits: 7 });

function valueText(value: ComparisonRow['left']) {
  if (value === null) return 'Нет данных';
  return typeof value === 'string' ? value : numberFormat.format(value);
}

function ComparisonTable({ label, rows, left, right, empty }: { label: string; rows: ComparisonRow[]; left: string; right: string; empty: string }) {
  if (!rows.length) return <p className="results-empty">{empty}</p>;
  return (
    <div className="results-table-scroll">
      <table className="experiment-table results-comparison__table" aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Показатель</th>
            <th scope="col">{left}</th>
            <th scope="col">{right}</th>
            <th scope="col">Разница</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{valueText(row.left)}</td>
              <td>{valueText(row.right)}</td>
              <td>{row.difference === null ? '—' : `${row.difference > 0 ? '+' : ''}${valueText(row.difference)}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ResultComparison({ result, options }: { result: SimulationResultDetail; options: SimulationResultSummary[] }) {
  const other = useTebEditorStore((state) => state.comparisonResult);
  const busy = useTebEditorStore((state) => state.comparisonBusy);
  const error = useTebEditorStore((state) => state.comparisonError);
  const compareResult = useTebEditorStore((state) => state.compareResult);
  const comparison = useMemo(() => (other ? compareSimulationResults(result, other) : null), [result, other]);
  const choices = options.filter((option) => option.Id !== result.Id && option.Kind === result.Kind);
  const label = (item: SimulationResultSummary) => {
    const duplicates = options.filter((option) => option.Kind === item.Kind && option.Name === item.Name);
    return duplicates.length > 1 ? `${item.Name} (${duplicates.findIndex((entry) => entry.Id === item.Id) + 1})` : item.Name;
  };

  if (!choices.length) return <p className="results-empty">Сохраните ещё один результат этого вида, чтобы сравнить прогоны.</p>;

  return (
    <div className="results-comparison">
      <label className="results-comparison__selection">
        Сравнить с
        <select value={other?.Id ?? ''} disabled={busy} onChange={(event) => void compareResult(event.target.value || null)}>
          <option value="">Выберите сохранённый результат</option>
          {choices.map((option) => (
            <option key={option.Id} value={option.Id}>
              {label(option)}
            </option>
          ))}
        </select>
      </label>
      {busy && <p role="status">Загрузка результата для сравнения…</p>}
      {error && <p role="alert">{error}</p>}
      {comparison && other && (
        <>
          <h4>Изменения параметров</h4>
          <ComparisonTable
            label="Изменения параметров"
            rows={comparison.parameters}
            left={label(result)}
            right={label(other)}
            empty="Сохранённые параметры совпадают."
          />
          {result.Payload.ModelText !== other.Payload.ModelText && (
            <details>
              <summary>Текст модели изменился</summary>
              <div className="results-comparison__sources">
                {[result, other].map((item) => (
                  <div key={item.Id}>
                    <h5>{label(item)}</h5>
                    <pre className="results-model-text">{item.Payload.ModelText || 'Текст модели не сохранён.'}</pre>
                  </div>
                ))}
              </div>
            </details>
          )}
          <h4>Длительность</h4>
          <ComparisonTable label="Длительность" rows={comparison.times} left={label(result)} right={label(other)} empty="Длительность не сохранена." />
          <h4>Изменения показателей</h4>
          <ComparisonTable
            label="Изменения показателей"
            rows={comparison.indicators}
            left={label(result)}
            right={label(other)}
            empty="Нет различий в доступных показателях."
          />
          <details open={result.Kind === 'single'}>
            <summary>Настройки случайных чисел</summary>
            <ComparisonTable
              label="Настройки случайных чисел"
              rows={comparison.random}
              left={label(result)}
              right={label(other)}
              empty="Нет различий в сохранённых настройках случайных чисел или настройки недоступны."
            />
          </details>
        </>
      )}
    </div>
  );
}
