import { useState } from 'react';
import { catalog, demoLabels, itemTitle, type SceneItem } from './catalog';
import { bindingFor } from './playback';
import { lineBinding, type Flow, type StationItem } from './line';
import type { useSceneRun } from './useSceneRun';
import { formatValue, reading } from './timeline';
import { FlowSettings } from './FlowSettings';
import { BlockSettings } from './BlockSettings';
import { AppearanceSettings } from './AppearanceSettings';
import { QueueSnapshot } from './QueueSnapshot';
import { manualRoute, startOf } from './routes';

interface Props {
  items: SceneItem[];
  run: ReturnType<typeof useSceneRun>;
  route: StationItem[];
  item?: SceneItem;
  change: (patch: Partial<SceneItem>) => void;
  close: () => void;
  remove: () => void;
  pick: (id: number) => void;
  flow: Flow;
  onFlow: (value: Flow) => void;
}

export function SceneInspector({ items, run, route, item, change, close, remove, pick, flow, onFlow }: Props) {
  const { source, report, view, clock, seek } = run;
  const line = source === 'line';
  const [metric, setMetric] = useState('');
  const key = item ? (line ? lineBinding(item, route) : bindingFor(item, source === 'demo')) : metric;
  const [tab, setTab] = useState(!key || !report ? 'settings' : 'state');
  const stage = item?.station?.order;
  const value = (key: string) => {
    const s = reading(view, key, clock);
    return s ? formatValue(s.value) : '—';
  };
  const snapshot = (key: string, title: string, totalOnly = false) =>
    report && <QueueSnapshot metric={key} title={title} view={view} report={report} clock={clock} seek={seek} totalOnly={totalOnly} />;
  const label = key ? (view.blocks.get(key) ?? view.data.get(key)?.Name ?? key) : '';
  const title =
    source === 'demo' && item?.stage
      ? demoLabels[item.stage]
      : line
        ? key === 'queue:INPUT'
          ? 'Поступило'
          : item?.observe === -1
            ? 'Выпущено'
            : 'В очереди'
        : label;
  return (
    <aside className="scene-inspector" aria-label={item ? 'Свойства блока' : 'Обзор системы'}>
      <header>
        <strong>{item ? itemTitle(item) : line ? 'Маршрут и очереди' : 'Очереди и блоки GPSS'}</strong>
        <button aria-label="Закрыть панель" onClick={close}>
          ×
        </button>
      </header>
      {item && (
        <div className="scene-tabs">
          <button aria-pressed={tab === 'settings'} onClick={() => setTab('settings')}>
            Настройка
          </button>
          <button aria-pressed={tab === 'appearance'} onClick={() => setTab('appearance')}>
            Вид
          </button>
          <button aria-pressed={tab === 'state'} onClick={() => setTab('state')}>
            Состояние
          </button>
        </div>
      )}
      <div className="scene-inspector-body" key={tab}>
        {item && tab === 'appearance' ? (
          <AppearanceSettings item={item} change={change} />
        ) : item && tab === 'settings' ? (
          <>
            <BlockSettings items={items} item={item} route={route} source={source} view={view} change={change} />
            <div className="scene-in-out">
              <button onClick={() => change({ turns: (item.turns + 1) % 4 })}>Повернуть 90°</button>
              <button onClick={remove}>Удалить</button>
            </div>
            <p>
              {catalog[item.kind][0]} · X {item.x} · Z {item.z}
            </p>
          </>
        ) : item ? (
          <>
            {!key ? (
              <p>Назначьте роль или показатель на вкладке «Настройка».</p>
            ) : !report ? (
              <p>Запустите расчёт, чтобы увидеть заявки.</p>
            ) : (
              <>
                <p>
                  Модельное время <strong>{formatValue(clock)}</strong>
                </p>
                {line && stage ? (
                  <>
                    <div className="scene-in-out">
                      <span>
                        Выпуск <b>{value('queue:DONE' + stage)}</b>
                      </span>
                      <span>
                        Отказы <b>{value('queue:LOSS' + stage)}</b>
                      </span>
                    </div>
                    {snapshot('queue:WAIT' + stage, 'Ожидают')}
                    {snapshot('queue:BUSY' + stage, 'В работе · каналов ' + item.station?.channels)}
                    {!!item.station?.policy?.vehicles && snapshot('queue:DOCK' + stage, 'Ждут транспорт')}
                    {!!(item.station?.transfer || item.station?.policy?.speed) && snapshot('queue:MOVE' + stage, 'В пути')}
                    {!!item.station?.policy?.pool && snapshot('queue:PARK', 'Занято в общем парке')}
                    {!!item.station?.policy?.shift && snapshot('queue:REST' + stage, 'Перерыв')}
                    {!!item.station?.policy?.failure && snapshot('queue:DOWN' + stage, 'Ремонт')}
                    {view.events.has('queue:LOSS' + stage) && snapshot('queue:LOSS' + stage, 'Отказы', true)}
                  </>
                ) : (
                  snapshot(key, title, line ? item.observe === -1 || key === 'queue:INPUT' : source === 'demo' && item.stage === 'FINISHED')
                )}
              </>
            )}
          </>
        ) : line ? (
          <>
            <FlowSettings route={route} flow={flow} onFlow={onFlow} />
            {!route.length ? (
              <p>Выберите на сцене первый блок обработки.</p>
            ) : (
              <>
                <p>
                  {flow.streams?.length
                    ? 'Потоков · ' + flow.streams.length
                    : manualRoute(route)
                      ? 'Ручные связи · начало ' + itemTitle(startOf(route)!)
                      : 'Порядок прохождения заявок'}{' '}
                  · t = {formatValue(clock)}
                </p>
                {route.map((i) => {
                  const n = i.station.order;
                  return (
                    <button className="scene-step" key={i.id} onClick={() => pick(i.id)}>
                      <strong>
                        {n}. {itemTitle(i)}
                      </strong>
                      <span>
                        Очередь <b>{value('queue:WAIT' + n)}</b> · Занято{' '}
                        <b>
                          {value('queue:BUSY' + n)} / {i.station.channels}
                        </b>
                      </span>
                      <span>
                        Время {i.station.duration} · Мест {i.station.noWait ? '0' : i.station.limit || '∞'}
                      </span>
                      {!!(i.station.transfer || i.station.policy?.speed) && (
                        <span>
                          В пути <b>{value('queue:MOVE' + n)}</b> ·{' '}
                          {i.station.policy?.speed ? 'Скорость ' + i.station.policy.speed : 'Передача ' + i.station.transfer}
                        </span>
                      )}
                      {i.links && (
                        <span>
                          Далее ·{' '}
                          {i.links
                            .map((link) => {
                              const target = route.find((step) => step.id === link.to);
                              return target ? itemTitle(target) : 'Выпуск №' + (link.to + 1);
                            })
                            .join(', ') || 'Завершение'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </>
            )}
          </>
        ) : !report ? (
          <p>Сначала запустите модель.</p>
        ) : metric ? (
          <>
            <button onClick={() => setMetric('')}>← Все блоки</button>
            <p>Модельное время {formatValue(clock)}</p>
            {snapshot(metric, label)}
          </>
        ) : (
          <>
            <p>Заявки в момент t = {formatValue(clock)}</p>
            {['queue', 'block', 'storage', 'monitor'].map((type) => {
              const rows = Array.from(view.data).filter(([, s]) => s.Kind === type);
              if (!rows.length) return null;
              return (
                <section key={type}>
                  <h4>{{ queue: 'Очереди', block: 'Блоки', storage: 'Накопители', monitor: 'Мониторы' }[type]}</h4>
                  {rows.map(([k, s]) => (
                    <button key={k} className="scene-row" onClick={() => setMetric(k)}>
                      <span>{view.blocks.get(k) ?? s.Name}</span>
                      <b>{value(k)}</b>
                    </button>
                  ))}
                </section>
              );
            })}
          </>
        )}
      </div>
    </aside>
  );
}
