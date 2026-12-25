import type { Flow, StationItem } from './line';
import type { Stream } from './operatingRules';
import { itemTitle } from './catalog';
import { startOf } from './routes';
export function StreamSettings({ flow, route, change }: { flow: Flow; route: StationItem[]; change: (flow: Flow) => void }) {
  const streams = flow.streams ?? [];
  const apply = (streams: Stream[]) => change({ ...flow, streams: streams.length ? streams : undefined });
  const edit = (index: number, patch: Partial<Stream>) => apply(streams.map((s, i) => (index === i ? { ...s, ...patch } : s)));
  const first = startOf(route);
  return (
    <>
      <div className="scene-pair">
        <label>
          Разогрев
          <input
            type="number"
            min="0"
            max="1000000"
            step="any"
            value={flow.warmUp ?? 0}
            onChange={(e) => change({ ...flow, warmUp: Number(e.target.value) })}
          />
        </label>
        <label>
          Общий парк, ед.
          <input type="number" min="1" max="1000" value={flow.resources ?? 1} onChange={(e) => change({ ...flow, resources: Number(e.target.value) })} />
        </label>
      </div>
      <small>Разогрев добавляется перед периодом наблюдения. Общий ресурс занимают только этапы, где включён парк.</small>
      {streams.map((s, i) => (
        <fieldset key={i} className="scene-stream">
          <legend>Поток {i + 1}</legend>
          <label>
            Входной этап
            <select aria-label={'Вход потока ' + (i + 1)} value={s.entry} onChange={(e) => edit(i, { entry: Number(e.target.value) })}>
              {!route.some((t) => t.id === s.entry) && <option value={s.entry}>Выберите этап</option>}
              {route.map((t) => (
                <option key={t.id} value={t.id}>
                  {itemTitle(t)}
                </option>
              ))}
            </select>
          </label>
          <div className="scene-pair">
            <label>
              Тип потока
              <select
                aria-label={'Тип потока ' + (i + 1)}
                value={s.population ? 'closed' : 'open'}
                onChange={(e) => edit(i, { population: e.target.value === 'closed' ? 5 : 0 })}
              >
                <option value="open">Открытый</option>
                <option value="closed">Замкнутый</option>
              </select>
            </label>
            <label>
              Приоритет
              <input type="number" min="0" max="99" value={s.priority} onChange={(e) => edit(i, { priority: Number(e.target.value) })} />
            </label>
          </div>
          <div className="scene-pair">
            <label>
              {s.population ? 'Время вне системы' : 'Интервал'}
              <input type="number" min=".01" step="any" value={s.interval || ''} onChange={(e) => edit(i, { interval: Number(e.target.value) })} />
            </label>
            {!!s.population && (
              <label>
                Источников
                <input type="number" min="1" max="10000" value={s.population} onChange={(e) => edit(i, { population: Math.max(1, Number(e.target.value)) })} />
              </label>
            )}
          </div>
          <label className="scene-checkbox">
            <input type="checkbox" checked={s.exponential} onChange={(e) => edit(i, { exponential: e.target.checked })} />
            Экспоненциальный интервал
          </label>
          <button onClick={() => apply(streams.filter((_, k) => k !== i))}>Удалить поток {i + 1}</button>
        </fieldset>
      ))}
      <button
        disabled={!first || streams.length >= 16}
        onClick={() => {
          if (first) apply([...streams, { entry: first.id, interval: flow.interval, priority: 0, population: 0, exponential: !!flow.exponential }]);
        }}
      >
        {streams.length ? 'Добавить поток' : 'Настроить отдельные потоки'}
      </button>
      {!!streams.length && (
        <small>
          Потоки заменяют стандартный источник. Чем выше приоритет, тем раньше обслуживание на этапах с дисциплиной «Приоритет потока». Удалите все потоки,
          чтобы вернуть стандартный источник.
        </small>
      )}
    </>
  );
}
