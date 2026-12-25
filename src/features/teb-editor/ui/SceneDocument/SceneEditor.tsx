import { useCallback, useReducer, useEffect, useMemo, useRef, useState } from 'react';
import { editHistory, initialHistory } from './sceneHistory';
import { SceneExperiment } from './SceneExperiment';
import type { ExperimentResult } from './experimentReport';
import { SceneLibrary } from './SceneLibrary';
import { collections, itemTitle, layouts, newItem, sectors, categories, sectorForCategory, type SceneItem } from './catalog';
import { createViewport } from './viewport';
import { bindingFor } from './playback';
import { configure, flowProblem, loadFlow, loadLine, removeItem, steps, storableItems, type Source } from './line';
import { useSceneRun } from './useSceneRun';
import { useSceneSeries } from './useSceneSeries';
import { SceneInspector } from './SceneInspector';
import { RoutePanel } from './RoutePanel';
import { cleanRoutes, connect } from './routes';

interface Props {
  name: string;
  storageKey: string;
  onChange: (name: string) => void;
}

export function SceneEditor({ name, storageKey, onChange }: Props) {
  const [history, dispatch] = useReducer(editHistory, storageKey, (key) => initialHistory({ items: loadLine(key, name), flow: loadFlow(key) }));
  const { items, flow } = history.current;
  const [experiment, setExperiment] = useState(false);
  const [reference, setReference] = useState<{ scenario?: symbol; result: ExperimentResult } | null>(null);
  const setItems = useCallback((items: SceneItem[]) => dispatch({ type: 'change', apply: (draft) => ({ ...draft, items }) }), []);
  const savedFlow = useRef(flow);
  const savedItems = useRef(items);
  const [selected, setSelected] = useState<number | null>(null);
  const [library, setLibrary] = useState(() => window.innerWidth > 760);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);
  const [overview, setOverview] = useState(false);
  const [guides, setGuides] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [from, setFrom] = useState<number | null>(null);
  const [via, setVia] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [showLinks, setShowLinks] = useState(true);
  useEffect(() => {
    const narrow = window.matchMedia('(max-width:760px)');
    const hideLibrary = () => {
      if (narrow.matches) setLibrary(false);
    };
    narrow.addEventListener('change', hideLibrary);
    return () => narrow.removeEventListener('change', hideLibrary);
  }, []);

  const host = useRef<HTMLDivElement>(null);
  const viewport = useRef<ReturnType<typeof createViewport> | null>(null);
  const route = useMemo(() => steps(items), [items]);
  const run = useSceneRun(route, flow);
  const series = useSceneSeries(route, flow);
  const { source, report, view, clock, start, end, speed, status } = run;
  const item = items.find((i) => i.id === selected);
  const pick = useCallback((id: number | null) => {
    setOverview(false);
    setSelected(id);
    if (id !== null && window.innerWidth <= 1000) setLibrary(false);
  }, []);
  const update = useCallback((id: number, patch: Partial<SceneItem>) => {
    dispatch({
      type: 'change',
      drag: patch.x !== undefined ? id : undefined,
      apply: (draft) => {
        const list = draft.items;
        const previous = list.find((i) => i.id === id);
        if (!previous || (patch.x !== undefined && previous.x === patch.x && previous.z === patch.z)) return draft;
        const updated = configure(list, id, patch);
        return { ...draft, items: patch.station !== undefined || patch.observe !== undefined ? cleanRoutes(updated) : updated };
      },
    });
  }, []);
  const changeFlow = (next: typeof flow) => {
    run.invalidate();
    dispatch({ type: 'change', apply: (draft) => ({ ...draft, flow: next }) });
  };
  function restore(type: 'undo' | 'redo') {
    finishConnecting();
    pick(null);
    run.invalidate();
    dispatch({ type });
  }
  useEffect(() => {
    if (savedFlow.current === flow || flowProblem(flow)) return;
    try {
      localStorage.setItem(storageKey + '/flow', JSON.stringify(flow));
      savedFlow.current = flow;
    } catch {
      const frame = requestAnimationFrame(() => setLocalOnly(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [flow, storageKey]);
  useEffect(() => {
    if (savedItems.current === items) return;
    try {
      const valid = storableItems(items, savedItems.current);
      localStorage.setItem(storageKey, JSON.stringify(valid));
      savedItems.current = valid;
    } catch {
      const frame = requestAnimationFrame(() => setLocalOnly(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [storageKey, items]);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const frame = requestAnimationFrame(() => {
      try {
        const view = createViewport(
          node,
          pick,
          (id, x, z) => update(id, { x, z }),
          () => dispatch({ type: 'drop' }),
        );
        viewport.current = view;
        setReady(true);
      } catch {
        setFailed(true);
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      viewport.current?.dispose();
      viewport.current = null;
    };
  }, [update, pick]);

  function finishConnecting() {
    setConnecting(false);
    setFrom(null);
    setVia(null);
    setFeedback('');
  }
  function toggleConnecting() {
    if (connecting) {
      finishConnecting();
      return;
    }
    if (source !== 'line') run.change('line');
    else run.seek(clock);
    setFrom(selected);
    pick(null);
    setLibrary(false);
    setShowLinks(window.innerWidth > 1000);
    setConnecting(true);
    setGuides(true);
    setFeedback('');
  }
  function editLinks(list: SceneItem[], message: string) {
    if (list !== items) {
      run.invalidate();
      setItems(list);
      setFrom(null);
      setVia(null);
    }
    setFeedback(message);
  }
  function endpoint(id: number | null) {
    if (id === null || from === null) {
      setFrom(id);
      setVia(null);
      setFeedback('');
      return;
    }
    const target = items.find((i) => i.id === id);
    if (via === null && id !== from && target?.kind === 'queue' && !target.station && target.observe === undefined) {
      setVia(id);
      setFeedback('');
      return;
    }
    const result = connect(items, from, id, via);
    editLinks(result.items, result.message);
  }
  useEffect(() => {
    if (!connecting) return;
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      if (from !== null) {
        setFrom(null);
        setVia(null);
        setFeedback('');
      } else finishConnecting();
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [connecting, from]);
  useEffect(() => {
    viewport.current?.setConnector(connecting ? endpoint : null);
  });
  useEffect(() => viewport.current?.arrange(items, connecting ? (via ?? from) : selected), [items, selected, ready, connecting, from, via]);
  useEffect(
    () => viewport.current?.show(items, view, source, clock, route, guides, connecting, via ?? from),
    [items, view, source, clock, route, ready, guides, connecting, from, via],
  );
  const add = useCallback(
    (kind: SceneItem['kind']) => {
      const added = newItem(
        items,
        kind,
        flow.streams?.map((s) => s.entry),
      );
      setItems([...items, added]);
      pick(added.id);
    },
    [items, pick, setItems, flow.streams],
  );
  const missingBinding = !!report && source !== 'line' && items.length > 0 && !items.some((i) => view.data.has(bindingFor(i, source === 'demo') ?? ''));
  return (
    <section className="scene-editor" aria-label="Редактор 3D-сцены" data-connecting={connecting}>
      <div className="scene-toolbar">
        <button
          aria-pressed={library}
          onClick={() => {
            finishConnecting();
            if (!library && window.innerWidth <= 1000) pick(null);
            setLibrary(!library);
          }}
        >
          Библиотека
        </button>
        <select aria-label="Шаблон сцены" value={name} onChange={(e) => onChange(e.target.value)}>
          <optgroup label="Готовые сцены">
            {Object.keys(layouts).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </optgroup>
          {sectors.slice(1).map((sector, i) => (
            <optgroup key={sector} label={'Подборки · ' + sector}>
              {categories
                .filter((c, k) => sectorForCategory[k] === i + 1 && collections[c])
                .map((c) => (
                  <option key={c}>{c}</option>
                ))}
            </optgroup>
          ))}
        </select>
        <button
          aria-pressed={overview}
          onClick={() => {
            finishConnecting();
            setSelected(null);
            setOverview(!overview);
            if (window.innerWidth <= 1000) setLibrary(false);
          }}
        >
          Очереди и блоки
        </button>
        <button className="scene-connect" aria-pressed={connecting} disabled={run.busy} onClick={toggleConnecting}>
          {connecting ? 'Готово' : 'Соединить'}
        </button>
        {connecting && (
          <button aria-pressed={showLinks} className="scene-toggle-links" onClick={() => setShowLinks(!showLinks)}>
            Связи
          </button>
        )}
        {!connecting && (
          <div className="scene-tools">
            <button title="Отменить действие" aria-label="Отменить действие" disabled={!history.past.length || run.busy} onClick={() => restore('undo')}>
              ↶
            </button>
            <button title="Повторить действие" aria-label="Повторить действие" disabled={!history.future.length || run.busy} onClick={() => restore('redo')}>
              ↷
            </button>
            <button
              disabled={run.busy}
              onClick={() => {
                if (source !== 'line') run.change('line');
                else run.seek(clock);
                setExperiment(true);
              }}
            >
              Эксперимент
            </button>
          </div>
        )}
        <span className="scene-spacer" />
        <span className="scene-count">На сцене · {items.length}</span>
        {!connecting && (
          <select aria-label="Выбрать объект" value={selected ?? ''} onChange={(e) => pick(e.target.value === '' ? null : Number(e.target.value))}>
            <option value="">Выбрать объект</option>
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {itemTitle(i)}
              </option>
            ))}
          </select>
        )}
      </div>
      {experiment && (
        <SceneExperiment
          storageKey={storageKey}
          apply={(id, station) => {
            run.invalidate();
            update(id, { station });
            setExperiment(false);
            pick(id);
          }}
          series={series}
          draft={history.current}
          route={route}
          run={run}
          onFlow={changeFlow}
          baseline={reference && reference.scenario === history.current.scenario ? reference.result : null}
          onBaseline={(result) => setReference(result ? { scenario: history.current.scenario, result } : null)}
          close={() => {
            if (series.current?.running) series.stop();
            setExperiment(false);
          }}
          load={(draft) => {
            run.invalidate();
            pick(null);
            setLibrary(false);
            const scenario = Symbol();
            dispatch({ type: 'change', apply: () => ({ ...draft, scenario }) });
            setExperiment(false);
          }}
        />
      )}
      {connecting && (
        <div className="scene-connect-tip" role="status">
          <span>
            {from === null
              ? 'Выберите начало связи'
              : itemTitle(items.find((i) => i.id === from)!) +
                (via === null ? ' → выберите назначение' : ' → ' + itemTitle(items.find((i) => i.id === via)!) + ' → выберите этап обработки')}
          </span>
          {from !== null && <button onClick={() => endpoint(null)}>Отмена</button>}
          {feedback && <strong>{feedback}</strong>}
        </div>
      )}
      <div className="scene-body">
        {library && <SceneLibrary initialGroup={collections[name] ? categories.indexOf(name) : -1} add={add} disabled={!ready || failed} />}
        <div className="scene-stage">
          <div className="scene-viewport" ref={host} />
          {failed ? (
            <div className="scene-notice" role="alert">
              Не удалось открыть 3D-сцену. Проверьте поддержку WebGL 2 и аппаратное ускорение браузера.
            </div>
          ) : !ready ? (
            <div className="scene-notice" role="status">
              Подготовка моделей…
            </div>
          ) : (
            !items.length && <div className="scene-notice">Выберите элемент в библиотеке, чтобы добавить его на площадку.</div>
          )}
          <div className="scene-camera">
            <button aria-pressed={guides} disabled={connecting} onClick={() => setGuides(!guides)} title="Показать или скрыть линии движения">
              Маршрут
            </button>
            <button aria-label="Приблизить" onClick={() => viewport.current?.zoom(1.25)}>
              +
            </button>
            <button aria-label="Отдалить" onClick={() => viewport.current?.zoom(0.8)}>
              −
            </button>
            <button onClick={() => viewport.current?.home()}>Общий вид</button>
          </div>
          {view.available ? (
            <div className="scene-legend">
              <span>Ожидание</span>
              <span>В пути</span>
              <span>В работе</span>
              <span>Отказ</span>
            </div>
          ) : (
            !item && !overview && !connecting && <span className="scene-hint">Тяните объект для перемещения, фон — для вращения. Колесо меняет масштаб.</span>
          )}
          {!item && !overview && missingBinding && <span className="scene-binding-hint">Выберите объект и назначьте ему показатель прогона.</span>}
        </div>
        {connecting && showLinks && (
          <RoutePanel
            customSources={!!flow.streams?.length}
            items={items}
            route={route}
            from={from}
            select={endpoint}
            chooseFrom={(id) => {
              setFrom(id);
              setVia(null);
              setFeedback('');
            }}
            apply={editLinks}
            close={() => setShowLinks(false)}
          />
        )}
        {(item || overview) && (
          <SceneInspector
            items={items}
            key={source + '-' + (item?.id ?? 'system')}
            run={run}
            route={route}
            item={item}
            close={() => pick(null)}
            pick={pick}
            flow={flow}
            onFlow={changeFlow}
            change={(patch) => {
              if (!item) return;
              if (patch.station !== undefined || patch.observe !== undefined) run.invalidate();
              update(item.id, patch);
            }}
            remove={() => {
              if (!item) return;
              run.invalidate();
              setItems(cleanRoutes(removeItem(items, item.id)));
              pick(null);
            }}
          />
        )}
      </div>
      {(status || localOnly) && (
        <div className="scene-message" role="status">
          {localOnly && 'Изменения не сохраняются в браузере. '}
          {status}
        </div>
      )}
      <div className="scene-playback">
        <select
          aria-label="Данные сцены"
          value={source}
          disabled={run.busy}
          onChange={(e) => {
            finishConnecting();
            run.change(e.target.value as Source);
          }}
        >
          <option value="line">Моя линия</option>
          <option value="demo">Пример GPSS</option>
          <option value="current">Текущий прогон</option>
        </select>
        <button
          className="scene-play"
          disabled={failed || run.disabled}
          onClick={() => {
            finishConnecting();
            void run.play();
          }}
        >
          {run.action}
        </button>
        <input
          type="range"
          aria-label="Модельное время"
          disabled={!report || end <= start}
          min={start}
          max={end}
          step="any"
          value={clock}
          onChange={(e) => run.seek(Number(e.target.value))}
        />
        <output>{report ? clock.toFixed(1) + ' / ' + Number(end.toFixed(1)) : '— / —'}</output>
        <select aria-label="Скорость воспроизведения" value={speed} onChange={(e) => run.setSpeed(Number(e.target.value))}>
          {[0.25, 0.5, 1, 2, 4, 8, 16, 64, 256].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
