import { catalog, demoLabels, itemTitle, type SceneItem } from './catalog';
import type { Source, StationItem } from './line';
import type { Timeline } from './timeline';

interface Props {
  item: SceneItem;
  route: StationItem[];
  source: Source;
  view: Timeline;
  change: (patch: Partial<SceneItem>) => void;
}

export function BlockSettings({ item, route, source, view, change }: Props) {
  const station = item.station;
  const role = station ? 'station' : item.observe === -1 ? 'output' : item.observe !== undefined ? 'watch' : 'none';
  const choices = route.filter((s) => s.id !== item.id);
  const binding = item.binding ?? '';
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
              <option value="none">Вне линии</option>
              <option value="station">Обработка</option>
              <option value="watch" disabled={!choices.length}>
                Очередь перед этапом
              </option>
              <option value="output">Готовая продукция</option>
            </select>
          </label>
          {station && (
            <>
              <label>
                Позиция в маршруте
                <select
                  aria-label="Позиция в маршруте"
                  value={station.order}
                  onChange={(e) => change({ station: { ...station, order: Number(e.target.value) } })}
                >
                  {route.map((step, i) => (
                    <option value={i + 1} key={step.id}>
                      {i + 1} · {step.id === item.id ? 'текущая позиция' : itemTitle(step)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Время обработки
                <input
                  type="number"
                  min=".01"
                  max="100000"
                  step="any"
                  value={station.duration}
                  onChange={(e) => change({ station: { ...station, duration: Number(e.target.value) } })}
                />
              </label>
              <label>
                Каналы обслуживания
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={station.channels || ''}
                  onChange={(e) => change({ station: { ...station, channels: Number(e.target.value) } })}
                />
              </label>
              <label>
                Места в очереди
                <input
                  type="number"
                  min="0"
                  max="10000"
                  value={station.limit}
                  onChange={(e) => change({ station: { ...station, limit: Number(e.target.value) } })}
                />
              </label>
              <p>0 — без ограничения. Когда очередь заполнена, новая заявка покидает линию. Первой обслуживается самая ранняя заявка.</p>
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
