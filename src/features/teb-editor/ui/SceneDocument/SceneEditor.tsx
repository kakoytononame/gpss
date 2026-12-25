import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SceneLibrary } from './SceneLibrary';
import { collections, itemTitle, layouts, newItem, sectors, categories, sectorForCategory, type SceneItem } from './catalog';
import { createViewport } from './viewport';
import { bindingFor } from './playback';
import { configure, flowProblem, loadFlow, loadLine, removeItem, steps, storableItems, type Source } from './line';
import { useSceneRun } from './useSceneRun';
import { SceneInspector } from './SceneInspector';

interface Props {
  name: string;
  storageKey: string;
  onChange: (name: string) => void;
}

export function SceneEditor({ name, storageKey, onChange }: Props) {
  const [items, setItems] = useState(() => loadLine(storageKey, name));
  const savedItems = useRef(items);
  const [selected, setSelected] = useState<number | null>(null);
  const [library, setLibrary] = useState(() => window.innerWidth > 760);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);
  const [overview, setOverview] = useState(false);
  const [guides, setGuides] = useState(true);
  useEffect(() => {
    const narrow = window.matchMedia('(max-width:760px)');
    const hideLibrary = () => {
      if (narrow.matches) setLibrary(false);
    };
    narrow.addEventListener('change', hideLibrary);
    return () => narrow.removeEventListener('change', hideLibrary);
  }, []);
  const [flow, setFlow] = useState(() => loadFlow(storageKey));
  const host = useRef<HTMLDivElement>(null);
  const viewport = useRef<ReturnType<typeof createViewport> | null>(null);
  const route = useMemo(() => steps(items), [items]);
  const run = useSceneRun(route, flow);
  const { source, report, view, clock, start, end, speed, status } = run;
  const item = items.find((i) => i.id === selected);
  const pick = useCallback((id: number | null) => {
    setOverview(false);
    setSelected(id);
    if (id !== null && window.innerWidth <= 1000) setLibrary(false);
  }, []);
  const update = useCallback((id: number, patch: Partial<SceneItem>) => {
    setItems((list) => configure(list, id, patch));
  }, []);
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
        const view = createViewport(node, pick, (id, x, z) => update(id, { x, z }));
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

  useEffect(() => viewport.current?.arrange(items, selected), [items, selected, ready]);
  useEffect(() => viewport.current?.show(items, view, source, clock, route, guides), [items, view, source, clock, route, ready, guides]);
  const add = useCallback(
    (kind: SceneItem['kind']) => {
      const added = newItem(items, kind);
      setItems([...items, added]);
      pick(added.id);
    },
    [items, pick],
  );
  const missingBinding = !!report && source !== 'line' && items.length > 0 && !items.some((i) => view.data.has(bindingFor(i, source === 'demo') ?? ''));
  return (
    <section className="scene-editor" aria-label="Редактор 3D-сцены">
      <div className="scene-toolbar">
        <button
          aria-pressed={library}
          onClick={() => {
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
            setSelected(null);
            setOverview(!overview);
            if (window.innerWidth <= 1000) setLibrary(false);
          }}
        >
          Очереди и блоки
        </button>
        <span className="scene-spacer" />
        <span className="scene-count">На сцене · {items.length}</span>
        <select aria-label="Выбрать объект" value={selected ?? ''} onChange={(e) => pick(e.target.value === '' ? null : Number(e.target.value))}>
          <option value="">Выбрать объект</option>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {itemTitle(i)}
            </option>
          ))}
        </select>
      </div>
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
            <button aria-pressed={guides} onClick={() => setGuides(!guides)} title="Показать или скрыть линии движения">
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
            !item && !overview && <span className="scene-hint">Тяните объект для перемещения, фон — для вращения. Колесо меняет масштаб.</span>
          )}
          {!item && !overview && missingBinding && <span className="scene-binding-hint">Выберите объект и назначьте ему показатель прогона.</span>}
        </div>
        {(item || overview) && (
          <SceneInspector
            key={source + '-' + (item?.id ?? 'system')}
            run={run}
            route={route}
            item={item}
            close={() => pick(null)}
            pick={pick}
            flow={flow}
            onFlow={(next) => {
              run.invalidate();
              setFlow(next);
              if (!flowProblem(next))
                try {
                  localStorage.setItem(storageKey + '/flow', JSON.stringify(next));
                } catch {
                  setLocalOnly(true);
                }
            }}
            change={(patch) => {
              if (!item) return;
              if (patch.station !== undefined && (patch.station || item.station)) run.invalidate();
              update(item.id, patch);
            }}
            remove={() => {
              if (!item) return;
              if (item.station) run.invalidate();
              setItems(removeItem(items, item.id));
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
        <select aria-label="Данные сцены" value={source} disabled={run.busy} onChange={(e) => run.change(e.target.value as Source)}>
          <option value="line">Моя линия</option>
          <option value="demo">Пример GPSS</option>
          <option value="current">Текущий прогон</option>
        </select>
        <button className="scene-play" disabled={failed || run.disabled} onClick={() => void run.play()}>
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
