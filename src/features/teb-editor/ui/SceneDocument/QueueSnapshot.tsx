import type { SimulationReport } from '../../../../shared/types/simulation';
import { eventWindow, formatValue, occupants, reading, type Timeline } from './timeline';

interface Props {
  metric: string;
  clock: number;
  title: string;
  view: Timeline;
  seek: (time: number) => void;
  report: SimulationReport;
  totalOnly?: boolean;
}

export function QueueSnapshot({ metric, clock, title, view, seek, report, totalOnly }: Props) {
  const events = view.events.get(metric) ?? [];
  const known = view.available && clock < view.through;
  const data = view.data.get(metric);
  const point = reading(view, metric, clock);
  const snapshot = known && !totalOnly ? occupants(events, clock) : null;
  const { previous, next, recent } = eventWindow(events, clock, report.StartTime);
  const queue = data?.Kind === 'queue' ? report.Sections.find((section) => section.Id === 'queues')?.Rows.find((row) => row[0] === data.Name) : null;
  const block = data?.Kind === 'block' ? report.Sections.find((section) => section.Id === 'blocks')?.Rows.find((row) => row[1] === data.Name) : null;
  const interactive = data?.Kind === 'block' || data?.Kind === 'queue';
  return (
    <section className="scene-snapshot">
      <h4>
        {title}
        <b>{point ? formatValue(point.value) : '—'}</b>
      </h4>
      {!data && <p>Показатель отсутствует в этом прогоне.</p>}
      {data && !point && <p>{clock >= view.through ? 'Запись событий закончилась.' : 'Для этого момента данных нет.'}</p>}
      {point && snapshot && interactive && !totalOnly && (
        <div className="scene-in-out">
          <span>
            {block ? 'Появилось' : 'Вошло'} <b>{snapshot.entered}</b>
          </span>
          <span>
            Вышло <b>{snapshot.departed}</b>
          </span>
        </div>
      )}
      {snapshot && interactive && !totalOnly && report.StartTime > 0 && <p>События с начала сеанса. Отчёт с t = {formatValue(report.StartTime)}.</p>}
      {queue && !totalOnly && (
        <p>
          Отчёт · максимум {queue[1]}, среднее время {queue[6]}
        </p>
      )}
      {block && (
        <p>
          Отчёт · входов {block[3]}, осталось {block[4]}, ждут условия {block[5]}
          {block[2] === 'SPLIT' ? ' · копии учитываются только в составе блока.' : ''}
        </p>
      )}
      {data && !interactive && <p>Ряд показателя не содержит номеров заявок.</p>}
      {interactive &&
        snapshot &&
        !totalOnly &&
        (snapshot.unmatched ? (
          <p>Списание выполнил другой транзакт. Точный состав неизвестен.</p>
        ) : snapshot.current.size > 0 ? (
          <div className="scene-scroll">
            <table>
              <thead>
                <tr>
                  <th>Заявка</th>
                  <th>Вход</th>
                  <th>Прошло</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(snapshot.current, ([id, info]) => (
                  <tr key={id}>
                    <td>
                      №{id}
                      {info.units > 1 ? ' × ' + info.units : ''}
                    </td>
                    <td>{formatValue(info.entered)}</td>
                    <td>{formatValue(Math.max(0, clock - info.entered))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Сейчас заявок нет.</p>
        ))}
      {interactive && events.length > 0 && (
        <details>
          <summary>Последние события · {recent.length}</summary>
          <div className="scene-in-out">
            <button disabled={!previous} onClick={() => previous && seek(previous.Time)}>
              ← Назад
            </button>
            <button disabled={!next || next.Time >= view.through} onClick={() => next && seek(next.Time)}>
              Вперёд →
            </button>
          </div>
          {recent.map((e, i) => (
            <button className="scene-event" key={i} onClick={() => seek(Math.max(report.StartTime, e.Time))}>
              <span>{formatValue(e.Time)}</span>
              <span>№{e.Transaction}</span>
              <span>
                {totalOnly ? 'Учтено' : e.Delta > 0 ? 'Вход' : 'Выход'}
                {Math.abs(e.Delta) > 1 ? ' × ' + Math.abs(e.Delta) : ''}
              </span>
            </button>
          ))}
        </details>
      )}
    </section>
  );
}
