import { useState } from 'react';
import { itemTitle, type SceneItem } from './catalog';
import type { StationItem } from './line';
import { manualItems, manualRoute, share, startAt, startOf, setLink, sequentialItems } from './routes';

interface Props {
  customSources: boolean;
  items: SceneItem[];
  route: StationItem[];
  from: number | null;
  select: (id: number | null) => void;
  chooseFrom: (id: number | null) => void;
  apply: (items: SceneItem[], message: string) => void;
  close: () => void;
}

export function RoutePanel({ customSources, items, route, from, select, chooseFrom, apply, close }: Props) {
  const [confirm, setConfirm] = useState(false);
  const preview = manualItems(items);
  const manual = manualRoute(route);
  const first = startOf(route);
  const title = (id: number) => {
    const item = items.find((i) => i.id === id);
    return item ? itemTitle(item) : '№' + id;
  };
  const options = items.map((i) => (
    <option key={i.id} value={i.id}>
      {itemTitle(i)}
    </option>
  ));
  const edges = preview.flatMap((i) => (i.links ?? []).map((edge) => ({ from: i, edge })));
  const queues = items.filter((i) => i.observe !== undefined && i.observe >= 0);
  const destination = (id: number) => {
    const queue = queues.find((q) => q.observe === id);
    return queue ? itemTitle(queue) + ' → ' + title(id) : title(id);
  };
  return (
    <aside className="scene-inspector scene-routes" aria-label="Редактор маршрута">
      <header>
        <strong>Связи объектов</strong>
        <button aria-label="Скрыть список связей" onClick={close}>
          ×
        </button>
      </header>
      <div className="scene-inspector-body">
        <div className="scene-config">
          <label>
            Откуда
            <select aria-label="Откуда" value={from ?? ''} onChange={(e) => chooseFrom(e.target.value === '' ? null : Number(e.target.value))}>
              <option value="">Выберите начало</option>
              {options}
            </select>
          </label>
          <label>
            Куда
            <select aria-label="Куда" value="" disabled={from === null} onChange={(e) => select(Number(e.target.value))}>
              <option value="" disabled>
                Выберите назначение
              </option>
              {options}
            </select>
          </label>
          {customSources && <small>Входы отдельных потоков задаются в разделе «Эксперимент» → «Поток».</small>}
          {first && !customSources && (
            <label>
              Начало потока
              <select
                aria-label="Начало потока"
                value={first.id}
                onChange={(e) => apply(startAt(items, Number(e.target.value), first.inlet), 'Начало потока изменено.')}
              >
                {route.map((i) => (
                  <option key={i.id} value={i.id}>
                    {itemTitle(i)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {!manual && <p>Пока действует порядок этапов. При изменении связи станут ручными.</p>}
        {!edges.length && !queues.length && <p>Выберите две модели. Объекты без роли станут этапами обработки.</p>}
        {first?.inlet !== undefined && (
          <div className="scene-edge">
            <span>
              {title(first.inlet)} → {destination(first.id)}
            </span>
            <button aria-label="Убрать вход" onClick={() => apply(startAt(items, first.id), 'Вход отсоединён.')}>
              ×
            </button>
          </div>
        )}
        {queues.map((q) => (
          <div key={q.id} className="scene-edge">
            <span>
              {itemTitle(q)} → {title(q.observe!)}
            </span>
            <button
              aria-label={'Отсоединить ' + itemTitle(q)}
              onClick={() =>
                apply(
                  items.map((i) => (i.id === q.id ? { ...i, observe: undefined } : i)),
                  'Очередь отображается у этапа.',
                )
              }
            >
              ×
            </button>
          </div>
        ))}
        {edges.length > 0 && <h4>Переходы · {edges.length}</h4>}
        {preview.some((i) => i.links && i.links.length > 1 && !i.station?.policy?.shortest) && (
          <p>У развилки задайте веса от 1 до 1000. Например, веса 3 и 1 дают вероятности 75 % и 25 %.</p>
        )}
        {edges.map(({ from: node, edge }) => {
          const text = itemTitle(node) + ' → ' + destination(edge.to);
          const links = node.links!;
          return (
            <div className="scene-edge" key={node.id + '-' + edge.to}>
              <span>{text}</span>
              <button
                title="Удалить связь"
                aria-label={'Удалить связь ' + text}
                onClick={() => apply(setLink(items, node.id, edge.to, null), 'Связь удалена.')}
              >
                ×
              </button>
              {node.station?.policy?.shortest && <small>Кратчайшая очередь</small>}
              {links.length > 1 && !node.station?.policy?.shortest && (
                <label>
                  Вес{' '}
                  <input
                    type="number"
                    aria-label={'Вес ' + text}
                    min="1"
                    max="1000"
                    value={edge.weight}
                    onChange={(e) => {
                      const weight = Number(e.target.value);
                      if (Number.isInteger(weight) && weight >= 1 && weight <= 1000) apply(setLink(items, node.id, edge.to, weight), 'Доли обновлены.');
                    }}
                  />
                  <b>{share(edge.weight, links)}</b>
                </label>
              )}
            </div>
          );
        })}
        {manual && (
          <>
            <p>Если у этапа нет исходящих связей, заявка завершает путь после обработки.</p>
            {confirm ? (
              <>
                <p>Заменить ручные связи последовательным маршрутом?</p>
                <div className="scene-in-out">
                  <button
                    onClick={() => {
                      apply(sequentialItems(items), 'Восстановлен порядок этапов.');
                      setConfirm(false);
                    }}
                  >
                    Заменить
                  </button>
                  <button onClick={() => setConfirm(false)}>Отмена</button>
                </div>
              </>
            ) : (
              <button onClick={() => setConfirm(true)}>Вернуть порядок этапов</button>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
