import { downloadTextFile } from '../../../../shared/lib/utils';
import { ConstructorComparison } from './ConstructorComparison';
import { displayMetric, measures, reportCsv, stageRows, stageColumns, type ExperimentResult } from './experimentReport';

interface Props {
  result: ExperimentResult | null;
  baseline: ExperimentResult | null;
  onBaseline: (r: ExperimentResult | null) => void;
  unavailable: string;
}
export function ExperimentResults({ result, baseline, onBaseline, unavailable }: Props) {
  if (!result) return <p role="status">{unavailable}</p>;
  const reference = baseline ? measures(baseline) : null;
  return (
    <>
      <div className="scene-result-actions">
        <button onClick={() => onBaseline(result)}>{baseline ? 'Обновить базу' : 'Запомнить для сравнения'}</button>
        {baseline && <button onClick={() => onBaseline(null)}>Убрать сравнение</button>}
        <button onClick={() => downloadTextFile('gpss-results.csv', reportCsv(result, baseline), 'text/csv;charset=utf-8')}>Скачать CSV</button>
      </div>
      <h4>
        Период наблюдения · {result.flow.horizon} ед. времени {result.flow.warmUp ? 'после разогрева ' + result.flow.warmUp : ''}
      </h4>
      {baseline && (
        <p>
          Базовый прогон · {baseline.flow.horizon} ед. времени, интервал {baseline.flow.interval}, этапов {baseline.route.length}. Сравнение действует до смены
          сцены.{baseline.flow.horizon !== result.flow.horizon ? ' Длительность различается. Сравнивайте выпуск за единицу времени.' : ''}
        </p>
      )}
      <div className="scene-result-table">
        <table aria-label="Итоги прогона">
          <thead>
            <tr>
              <th>Показатель</th>
              <th>Сейчас</th>
              {baseline && (
                <>
                  <th>База</th>
                  <th>Разница</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {measures(result).map(([label, value], i) => {
              const other = reference?.[i][1] ?? null;
              const diff = value === null || other === null ? null : value - other;
              return (
                <tr key={label}>
                  <td>{label}</td>
                  <td>{displayMetric(value)}</td>
                  {baseline && (
                    <>
                      <td>{displayMetric(other)}</td>
                      <td>
                        {diff !== null && diff > 0 ? '+' : ''}
                        {displayMetric(diff)}
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {[result, ...(baseline ? [baseline] : [])].map((run, i) => (
        <div key={i}>
          <h4 className="scene-stage-heading">{i ? 'Этапы базового прогона' : 'Показатели этапов'}</h4>
          <div className="scene-result-table">
            <table className="scene-stage-table">
              <thead>
                <tr>
                  {stageColumns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stageRows(run).map((row, j) => (
                  <tr key={j}>
                    {row.map((value, k) => (
                      <td key={k} data-field={stageColumns[k]}>
                        {displayMetric(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <p>
        На начало периода показаны заявки, поступившие до конца разогрева и ещё находящиеся в системе. Каждый цикл замкнутого источника учитывается как новое
        обращение. Время в системе усредняется по вышедшим заявкам, ожидание — по начавшим обслуживание, включая нулевое ожидание. Прочерк означает, что
        наблюдений нет.
      </p>
      <ConstructorComparison result={result} />
    </>
  );
}
