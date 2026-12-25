import { useMemo, useState } from 'react';
import { formatValue, type Timeline } from './timeline';
const codes: Record<string, string> = {
  WAIT: 'Ожидание',
  BUSY: 'Обслуживание',
  DONE: 'Этап завершён',
  MOVE: 'В пути',
  STREAM: 'Поступление из потока',
  DOCK: 'Ожидание транспорта',
  POOL: 'Общий парк',
  PARK: 'Ресурс парка',
  DOWN: 'Ремонт',
  REST: 'Перерыв',
  FULLQ: 'Очередь заполнена',
  LOSS: 'Отказ',
  TIMEOUT: 'Истекло время ожидания',
  BLOCKPOOL: 'Нет свободного ресурса',
  BLOCKSERVER: 'Каналы заняты',
  BLOCKSHIFT: 'Вне смены',
  BLOCKREPAIR: 'Идёт ремонт',
  INPUT: 'Вход',
  OUT: 'Выход',
};
function eventDescription(name: string, delta: number) {
  const parts = /^([A-Z]+)(\d*)$/.exec(name);
  if (!parts || !codes[parts[1]]) return name;
  const [, code, id] = parts;
  const ending = delta < 0 ? ' · конец' : '';
  return codes[code] + (id ? ' №' + id : '') + ending;
}
export function SceneJournal({ view, seek }: { view: Timeline; seek: (t: number) => void }) {
  const [page, setPage] = useState(0);
  const [mode, setMode] = useState('events');
  const [id, setId] = useState('');
  const rows = useMemo(
    () =>
      view.journal.filter((e) => {
        if (id && String(e.Transaction) !== id) return false;
        if (mode === 'all') return true;
        if (e.Kind !== 'queue') return false;
        if (mode === 'causes') return /^(BLOCK|FULLQ|LOSS|TIMEOUT|DOWN|REST|DOCK|PARK)/.test(e.Name);
        return !e.Name.startsWith('PATH');
      }),
    [view, mode, id],
  );
  const pages = Math.max(1, Math.ceil(rows.length / 50)),
    index = Math.min(page, pages - 1);
  if (!view.available) return <p>Сначала запустите линию с записью событий.</p>;
  return (
    <>
      <div className="scene-config scene-pair">
        <label>
          События
          <select
            aria-label="События журнала"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setPage(0);
            }}
          >
            <option value="events">Заявки и ресурсы</option>
            <option value="causes">Ожидание и отказы</option>
            <option value="all">Включая блоки GPSS</option>
          </select>
        </label>
        <label>
          Номер заявки
          <input
            type="number"
            min="1"
            value={id}
            placeholder="Все"
            onChange={(e) => {
              setId(e.target.value);
              setPage(0);
            }}
          />
        </label>
      </div>
      {Number.isFinite(view.through) && <p role="alert">Журнал обрезан. Последний момент может быть записан частично.</p>}
      <div className="scene-result-actions">
        <button disabled={!index} onClick={() => setPage(index - 1)}>
          Назад
        </button>
        <label>
          Страница{' '}
          <input
            type="number"
            min="1"
            max={pages}
            value={index + 1}
            onChange={(e) => setPage(Math.min(pages - 1, Math.max(0, Math.floor(Number(e.target.value)) - 1)))}
          />
        </label>
        <span>
          из {pages} · {rows.length} событий
        </span>
        <button disabled={index >= pages - 1} onClick={() => setPage(index + 1)}>
          Далее
        </button>
      </div>
      {!rows.length ? (
        <p>Нет событий по выбранному фильтру.</p>
      ) : (
        <div className="scene-result-table">
          <table aria-label="Журнал событий">
            <thead>
              <tr>
                <th>Время</th>
                <th>Заявка</th>
                <th>Событие</th>
                <th>Δ</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(index * 50, index * 50 + 50).map((e, i) => (
                <tr key={i}>
                  <td>
                    <button onClick={() => seek(e.Time)}>{formatValue(e.Time)}</button>
                  </td>
                  <td>№{e.Transaction}</td>
                  <td>{e.Kind === 'block' ? 'Блок ' + e.Block + ' · ' + e.Name : eventDescription(e.Name, e.Delta)}</td>
                  <td>{e.Delta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
