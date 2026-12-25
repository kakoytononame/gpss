import { useState } from 'react';
import { downloadTextFile } from '../../../../shared/lib/utils';
import { displayMetric, seriesCsv, seriesRows } from './experimentReport';
import { replicationSeed, type useSceneSeries } from './useSceneSeries';

export function ReplicationPanel({ series, problem, seed }: { series: ReturnType<typeof useSceneSeries>; problem: string; seed?: number }) {
  const { current, start, stop } = series;
  const [count, setCount] = useState(current?.count ?? 5);
  const results = current?.results ?? [];
  if (problem) return <p role="alert">{problem}</p>;
  return (
    <>
      <h4>Повторные прогоны</h4>
      <p>Меняется только начальное число генератора. Первое число — {replicationSeed(seed, 0)}. Если в модели нет случайных событий, результаты совпадут.</p>
      <div className="scene-result-actions">
        <label>
          Прогонов <input type="number" min="2" max="20" value={count || ''} disabled={current?.running} onChange={(e) => setCount(Number(e.target.value))} />
        </label>
        {current?.running ? (
          <button onClick={stop}>Остановить серию</button>
        ) : (
          <button className="scene-primary" disabled={!Number.isInteger(count) || count < 2 || count > 20} onClick={() => void start(count)}>
            Запустить серию
          </button>
        )}
        {!!results.length && !current?.running && (
          <button onClick={() => downloadTextFile('gpss-series.csv', seriesCsv(results), 'text/csv;charset=utf-8')}>CSV серии</button>
        )}
      </div>
      {(!Number.isInteger(count) || count < 2 || count > 20) && <p role="alert">Укажите от 2 до 20 прогонов.</p>}
      {current && (
        <p role="status">
          {current.running ? 'Выполняется' : current.error ? 'Ошибка расчёта' : results.length === current.count ? 'Серия завершена' : 'Серия остановлена'} ·{' '}
          {results.length} из {current.count}
        </p>
      )}
      {current?.error && <p role="alert">{current.error}</p>}
      {!!results.length && (
        <>
          <div className="scene-result-table">
            <table aria-label="Статистика серии" className="scene-stage-table">
              <thead>
                <tr>
                  {['Показатель', 'Наблюдений', 'Среднее', 'Минимум', 'Максимум'].map((name) => (
                    <th key={name}>{name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {seriesRows(results).map((row) => (
                  <tr key={row[0]}>
                    {row.map((v, k) => (
                      <td key={k} data-field={['Показатель', 'Наблюдений', 'Среднее', 'Минимум', 'Максимум'][k]}>
                        {displayMetric(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Среднее по завершённым прогонам с доступным значением. Минимум и максимум показывают наблюдаемый диапазон. В CSV сохраняются результаты каждого
            прогона с его начальным числом.
          </p>
        </>
      )}
    </>
  );
}
