import { StationRules } from './StationRules';
import { catalog, demoLabels, itemTitle, type SceneItem, type Station } from './catalog';
import type { Source, StationItem } from './line';
import type { Timeline } from './timeline';
import { manualRoute, queueAvailable } from './routes';

interface Props {
  items?: SceneItem[];
  item: SceneItem;
  route: StationItem[];
  source: Source;
  view: Timeline;
  change: (patch: Partial<SceneItem>) => void;
}

const fieldRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 8,
  alignItems: 'end',
} as const;

export function BlockSettings({ items = [], item, route, source, view, change }: Props) {
  const station: Station | null | undefined = item.station;
  const updateStation = (next: Station) => change({ station: next });
  const inlet = route.some((step) => step.inlet === item.id);
  const role = station ? 'station' : item.observe === -1 ? 'output' : item.observe !== undefined ? 'watch' : inlet ? 'entry' : 'none';
  const choices = route.filter((s) => s.id !== item.id && queueAvailable(items, item.id, s.id));
  const binding = item.binding ?? '';
  const transfer = station?.transfer ?? 0;
  const transferSpread = station?.transferSpread ?? 0;
  return (
    <div className="scene-config">
      <label>
        Название блока
        <input
          value={item.title ?? ''}
          maxLength={54}
          placeholder={catalog[item.kind][0] + ' №' + (item.id + 1)}
          onChange={(e) => change({ title: e.target.value })}
        />
      </label>
      {source === 'line' ? (
        <>
          <label>
            Роль в линии
            <select
              aria-label="Роль в линии"
              value={role}
              onChange={(e) => {
                const value = e.target.value;
                change({
                  station: value === 'station' ? { order: route.length + 1, duration: 5, channels: 1, limit: 0 } : null,
                  observe: value === 'output' ? -1 : value === 'watch' ? choices[0].id : undefined,
                });
              }}
            >
              {inlet ? <option value="entry">Вход потока</option> : <option value="none">Вне линии</option>}
              <option value="station">Обработка</option>
              <option value="watch" disabled={!choices.length}>
                Очередь перед этапом
              </option>
              <option value="output">Готовая продукция</option>
            </select>
          </label>
          {station && (
            <>
              {manualRoute(route) ? (
                <p>Этап {station.order}. Для изменения маршрута нажмите «Соединить».</p>
              ) : (
                <label>
                  Позиция в маршруте
                  <select aria-label="Позиция в маршруте" value={station.order} onChange={(e) => updateStation({ ...station, order: Number(e.target.value) })}>
                    {route.map((step, i) => (
                      <option value={i + 1} key={step.id}>
                        {i + 1} · {step.id === item.id ? 'текущая позиция' : itemTitle(step)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Закон обслуживания
                <select
                  aria-label="Закон обслуживания"
                  value={station.exponential ? 'exp' : 'uniform'}
                  onChange={(e) => updateStation({ ...station, exponential: e.target.value === 'exp', spread: 0 })}
                >
                  <option value="uniform">Фиксированное время или разброс</option>
                  <option value="exp">Экспоненциальный</option>
                </select>
              </label>
              <div style={fieldRowStyle}>
                <label>
                  {station.exponential ? 'Среднее время' : 'Время обработки'}
                  <input
                    type="number"
                    min=".01"
                    max="100000"
                    step="any"
                    value={station.duration}
                    onChange={(e) => updateStation({ ...station, duration: Number(e.target.value) })}
                  />
                </label>
                <label>
                  Разброс обработки (±)
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    step="any"
                    disabled={station.exponential}
                    value={station.spread ?? 0}
                    onChange={(e) => updateStation({ ...station, spread: Number(e.target.value) })}
                  />
                </label>
              </div>
              <div style={fieldRowStyle}>
                <label>
                  Время передачи
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    step="any"
                    disabled={!!station.policy?.speed}
                    value={transfer}
                    onChange={(e) => {
                      const nextTransfer = Number(e.target.value);
                      updateStation({
                        ...station,
                        transfer: nextTransfer,
                        transferSpread: nextTransfer === 0 ? 0 : transferSpread,
                      });
                    }}
                  />
                </label>
                <label>
                  Разброс передачи (±)
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    step="any"
                    value={transferSpread}
                    disabled={!!station.policy?.speed || (!(transfer > 0) && !(transferSpread > 0))}
                    onChange={(e) => updateStation({ ...station, transferSpread: Number(e.target.value) })}
                  />
                </label>
              </div>
              <div style={fieldRowStyle}>
                <label>
                  Каналы обслуживания
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={station.channels || ''}
                    onChange={(e) => updateStation({ ...station, channels: Number(e.target.value) })}
                  />
                </label>
                <label>
                  Места в очереди
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    disabled={station.noWait}
                    value={station.limit}
                    onChange={(e) => updateStation({ ...station, limit: Number(e.target.value) })}
                  />
                </label>
              </div>
              <label className="scene-checkbox">
                <input type="checkbox" checked={!!station.noWait} onChange={(e) => updateStation({ ...station, noWait: e.target.checked, limit: 0 })} />
                Отказ без ожидания
              </label>
              <StationRules station={station} change={updateStation} />
              <p>
                {station.exponential ? 'Задайте среднее время обслуживания.' : 'При времени 5 и разбросе ±1 обработка займёт от 4 до 6 единиц времени.'}{' '}
                Передача 0 означает мгновенный переход.{' '}
                {station.noWait
                  ? 'При занятых каналах заявка сразу получает отказ.'
                  : 'Ноль мест означает неограниченную очередь. При заполненной очереди заявка получает отказ.'}
              </p>
            </>
          )}
          {role === 'watch' && (
            <label>
              Перед каким этапом
              <select value={item.observe} onChange={(e) => change({ observe: Number(e.target.value) })}>
                {choices.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.station.order} · {itemTitle(i)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {role === 'none' && <p>Выберите «Обработка», чтобы включить объект в маршрут и настроить его очередь.</p>}
        </>
      ) : (
        <label>
          Показатель объекта
          <select
            aria-label="Показатель объекта"
            value={source === 'demo' ? (item.stage ?? '') : binding}
            onChange={(e) =>
              change(source === 'demo' ? { stage: (e.target.value || undefined) as SceneItem['stage'] } : { binding: e.target.value || undefined })
            }
          >
            <option value="">Без показателя</option>
            {source === 'demo' ? (
              Object.entries(demoLabels).map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))
            ) : (
              <>
                {binding && !view.data.has(binding) && (
                  <option value={binding} disabled>
                    Нет в прогоне · {binding}
                  </option>
                )}
                <optgroup label="Очереди, накопители и мониторы">
                  {Array.from(view.data, ([key, s]) =>
                    s.Kind === 'block' ? null : (
                      <option key={key} value={key}>
                        {s.Name} · {{ queue: 'очередь', storage: 'накопитель', monitor: 'монитор' }[s.Kind]}
                      </option>
                    ),
                  )}
                </optgroup>
                <optgroup label="Блоки GPSS">
                  {Array.from(view.blocks, ([key, title]) => (
                    <option value={key} key={key}>
                      {title}
                    </option>
                  ))}
                </optgroup>
              </>
            )}
          </select>
        </label>
      )}
      {source !== 'line' && <p>Параметры обработки меняются в режиме «Моя линия». Привязка показывает данные существующего прогона.</p>}
    </div>
  );
}
