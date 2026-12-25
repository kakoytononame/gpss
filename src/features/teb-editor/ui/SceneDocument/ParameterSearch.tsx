import { useEffect, useRef, useState } from 'react';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { itemTitle, type Station } from './catalog';
import { type StationItem, type Flow, validateLine } from './line';
import { calculateSample } from './useSceneSeries';
import { displayMetric, confidence95 } from './experimentReport';

interface Option {
  value: number;
  score: number;
  interval: readonly (number | null)[];
}
export function ParameterSearch({ route, flow, apply }: { route: StationItem[]; flow: Flow; apply: (id: number, station: Station) => void }) {
  const url = useTebEditorStore((s) => s.apiBaseUrl);
  const [id, setId] = useState(route[0]?.id);
  const [parameter, setParameter] = useState<'channels' | 'limit' | 'duration'>('channels');
  const [goal, setGoal] = useState('completed');
  const [min, setMin] = useState(1),
    [max, setMax] = useState(4),
    [repeats, setRepeats] = useState(3);
  const [pending, setPending] = useState(false),
    [error, setError] = useState('');
  const [rows, setRows] = useState<Option[]>([]);
  const token = useRef(0);
  useEffect(
    () => () => {
      token.current++;
    },
    [],
  );
  const item = route.find((s) => s.id === id);
  const problem = validateLine(route, flow);
  const rangeOk =
    Number.isInteger(min) &&
    Number.isInteger(max) &&
    min >= 1 &&
    max > min &&
    max - min < 10 &&
    max <= 1000 &&
    Number.isInteger(repeats) &&
    repeats >= 2 &&
    repeats <= 10;
  const best = [...rows].sort((a, b) => (goal === 'completed' ? b.score - a.score : a.score - b.score) || a.value - b.value)[0];
  function stop() {
    token.current++;
    setPending(false);
  }
  async function search() {
    const ticket = ++token.current;
    setRows([]);
    setError('');
    setPending(true);
    try {
      for (let value = min; value <= max; value++) {
        const variant = route.map((s) => (s.id === id ? { ...s, station: { ...s.station, [parameter]: value } } : s));
        const samples: number[] = [];
        for (let i = 0; i < repeats; i++) {
          const { metrics } = await calculateSample(url, variant, flow, i);
          if (ticket !== token.current) return;
          const score = goal === 'completed' ? metrics.completed : goal === 'lost' ? metrics.lost : metrics.meanTime;
          if (score === null) throw new Error('Нет завершений для сравнения времени. Увеличьте длительность.');
          samples.push(score);
        }
        const score = samples.reduce((a, b) => a + b, 0) / samples.length;
        setRows((list) => [...list, { value, score, interval: confidence95(samples) }]);
      }
    } catch (e) {
      if (ticket === token.current) setError(e instanceof Error ? e.message : 'Сбой расчёта.');
    } finally {
      if (ticket === token.current) setPending(false);
    }
  }
  if (problem || !item) return <p role="alert">{problem || 'Выберите этап.'}</p>;
  return (
    <>
      <fieldset
        className="scene-config scene-stream"
        disabled={pending}
        onChange={() => {
          setRows([]);
          setError('');
        }}
      >
        <label>
          Этап подбора
          <select aria-label="Этап подбора" value={id} onChange={(e) => setId(Number(e.target.value))}>
            {route.map((s) => (
              <option key={s.id} value={s.id}>
                {itemTitle(s)}
              </option>
            ))}
          </select>
        </label>
        <div className="scene-pair">
          <label>
            Параметр
            <select aria-label="Параметр" value={parameter} onChange={(e) => setParameter(e.target.value as typeof parameter)}>
              <option value="channels">Каналы</option>
              <option value="limit">Места в очереди</option>
              <option value="duration">Время обработки</option>
            </select>
          </label>
          <label>
            Критерий
            <select aria-label="Критерий" value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="completed">Максимум выпуска</option>
              <option value="lost">Минимум отказов</option>
              <option value="time">Минимум времени в системе</option>
            </select>
          </label>
        </div>
        <div className="scene-pair">
          <label>
            От
            <input type="number" value={min} onChange={(e) => setMin(Number(e.target.value))} />
          </label>
          <label>
            До
            <input type="number" value={max} onChange={(e) => setMax(Number(e.target.value))} />
          </label>
        </div>
        <label>
          Повторов на вариант
          <input type="number" value={repeats} onChange={(e) => setRepeats(Number(e.target.value))} />
        </label>
      </fieldset>
      <p>
        От 2 до 10 целых значений в диапазоне 1–1000, от 2 до 10 повторов. Для всех вариантов используется один набор начальных чисел. При равенстве средних
        выбирается меньшее значение параметра.
      </p>
      {pending ? (
        <button onClick={stop}>Остановить подбор</button>
      ) : (
        <button className="scene-primary" disabled={!rangeOk} onClick={() => void search()}>
          Начать подбор
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {!!rows.length && (
        <div className="scene-result-table">
          <table>
            <thead>
              <tr>
                <th>Значение</th>
                <th>Среднее</th>
                <th>Интервал 95 %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.value}>
                  <td>{r.value}</td>
                  <td>{displayMetric(r.score)}</td>
                  <td>{r.interval.map(displayMetric).join(' … ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {best && !pending && !error && rows.length === max - min + 1 && (
        <button onClick={() => apply(id, { ...item.station, [parameter]: best.value })}>Применить лучший вариант · {best.value}</button>
      )}
    </>
  );
}
