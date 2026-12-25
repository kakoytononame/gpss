import { useCallback, useEffect, useRef, useState } from 'react';
import type { SimulationReport } from '../../../../shared/types/simulation';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { SceneLibrary } from './SceneLibrary';
import { catalog, collections, demoLabels, layouts, newItem, readItems, sectors, categories, sectorForCategory, type Kind, type SceneItem } from './catalog';
import { createViewport } from './viewport';
import { bindingFor, runExample, sceneReport, seriesKey } from './playback';

interface Props {
  name: string;
  storageKey: string;
  onChange: (name: string) => void;
}

export function SceneEditor({ name, storageKey, onChange }: Props) {
  const apiUrl = useTebEditorStore((s) => s.apiBaseUrl);
  const current = useTebEditorStore(sceneReport);
  const [items, setItems] = useState(() => readItems(storageKey, name));
  const savedItems = useRef(items);
  const [selected, setSelected] = useState<number | null>(null);
  const [library, setLibrary] = useState(() => window.innerWidth > 760);
  const [ready, setReady] = useState(false);
  const [demo, setDemo] = useState(!current?.Charts?.TimeSeries?.length);
  const [example, setExample] = useState<SimulationReport | null>(null);
  const [error, setError] = useState('');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(4);
  const [localOnly, setLocalOnly] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const viewport = useRef<ReturnType<typeof createViewport> | null>(null);
  const report = demo ? example : current;
  const series = report?.Charts?.TimeSeries;
  const start = report?.StartTime ?? 0;
  const end = report?.EndTime ?? 0;
  const clock = Math.max(start, Math.min(end, time));
  const item = items.find((i) => i.id === selected);

  const update = useCallback((id: number, patch: Partial<SceneItem>) => {
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);
  useEffect(() => {
    if (savedItems.current === items) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
      savedItems.current = items;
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
        const view = createViewport(node, setSelected, (id, x, z) => update(id, { x, z }));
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
  }, [update]);
  useEffect(() => viewport.current?.arrange(items, selected), [items, selected, ready]);
  useEffect(() => viewport.current?.show(items, series ?? [], demo, clock), [items, series, demo, clock, ready]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const elapsed = (now - last) / 1000;
      last = now;
      setTime((t) => Math.min(end, Math.max(start, t) + elapsed * speed));
    }, 40);
    return () => clearInterval(timer);
  }, [playing, start, end, speed]);
  useEffect(() => {
    if (playing && clock >= end) {
      const frame = requestAnimationFrame(() => setPlaying(false));
      return () => cancelAnimationFrame(frame);
    }
  }, [clock, end, playing]);

  async function play() {
    if (demo && !example) {
      setError('');
      setBusy(true);
      try {
        const result = await runExample(apiUrl);
        setExample(result);
        setTime(result.StartTime);
        setPlaying(true);
      } catch {
        setError('Не удалось получить пример. Проверьте подключение к серверу GPSS и повторите запуск.');
      } finally {
        setBusy(false);
      }
      return;
    }
    if (clock >= end) setTime(start);
    setPlaying(!playing);
  }
  const add = useCallback(
    (kind: Kind) => {
      const added = newItem(items, kind);
      setItems([...items, added]);
      setSelected(added.id);
      if (window.innerWidth <= 760) setLibrary(false);
    },
    [items],
  );
  const empty = !demo && !series?.length;
  const missingBinding = !!series?.length && items.length > 0 && !items.some((i) => series.some((s) => seriesKey(s) === bindingFor(i, demo)));

  return (
    <section className="scene-editor" aria-label="Редактор 3D-сцены">
      <div className="scene-toolbar">
        <button aria-pressed={library} onClick={() => setLibrary(!library)}>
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
        <span className="scene-spacer" />
        <span className="scene-count">На сцене · {items.length}</span>
        <select aria-label="Выбрать объект" value={selected ?? ''} onChange={(e) => setSelected(e.target.value === '' ? null : Number(e.target.value))}>
          <option value="">Выбрать объект</option>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {catalog[i.kind][0]} №{i.id + 1}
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
            <button aria-label="Приблизить" onClick={() => viewport.current?.zoom(1.25)}>
              +
            </button>
            <button aria-label="Отдалить" onClick={() => viewport.current?.zoom(0.8)}>
              −
            </button>
            <button onClick={() => viewport.current?.home()}>Общий вид</button>
          </div>
          {!item && <span className="scene-hint">Тяните объект для перемещения, фон — для вращения. Колесо меняет масштаб.</span>}
          {missingBinding && <span className="scene-binding-hint">Выберите объект и назначьте ему показатель прогона.</span>}
          {item && (
            <div className="scene-properties">
              <strong>{catalog[item.kind][0]}</strong>
              <select
                aria-label="Показатель объекта"
                value={demo ? (item.stage ?? '') : (item.binding ?? '')}
                onChange={(e) =>
                  update(item.id, demo ? { stage: (e.target.value || undefined) as SceneItem['stage'] } : { binding: e.target.value || undefined })
                }
              >
                <option value="">Без показателя</option>
                {demo
                  ? Object.entries(demoLabels).map(([key, title]) => (
                      <option key={key} value={key}>
                        {title}
                      </option>
                    ))
                  : series?.map((s) => (
                      <option key={seriesKey(s)} value={seriesKey(s)}>
                        {s.Name} · {{ queue: 'очередь', storage: 'накопитель', monitor: 'монитор' }[s.Kind]}
                      </option>
                    ))}
              </select>
              <button onClick={() => update(item.id, { turns: (item.turns + 1) % 4 })}>Повернуть 90°</button>
              <button
                onClick={() => {
                  setItems(items.filter((i) => i.id !== item.id));
                  setSelected(null);
                }}
              >
                Удалить
              </button>
              <button aria-label="Снять выделение" onClick={() => setSelected(null)}>
                ×
              </button>
            </div>
          )}
        </div>
      </div>
      {(empty || error || localOnly) && (
        <div className="scene-message" role="status">
          {localOnly && 'Изменения не сохраняются в браузере. '}
          {error || (empty && 'Нет временных рядов. Запустите модель с очередью, накопителем или монитором.')}
        </div>
      )}
      <div className="scene-playback">
        <select
          aria-label="Данные сцены"
          value={demo ? 'demo' : 'current'}
          disabled={busy}
          onChange={(e) => {
            setDemo(e.target.value === 'demo');
            setTime(0);
            setPlaying(false);
            setError('');
          }}
        >
          <option value="demo">Пример GPSS</option>
          <option value="current">Текущий прогон</option>
        </select>
        <button className="scene-play" disabled={failed || busy || empty || (!!report && end <= start)} onClick={() => void play()}>
          {busy
            ? 'Расчёт…'
            : playing
              ? 'Пауза'
              : demo && !example
                ? 'Запустить пример'
                : clock === start
                  ? 'Воспроизвести'
                  : clock === end
                    ? 'Сначала'
                    : 'Продолжить'}
        </button>
        <input
          type="range"
          aria-label="Модельное время"
          disabled={!series?.length}
          min={start}
          max={end}
          step="any"
          value={clock}
          onChange={(e) => {
            setPlaying(false);
            setTime(Number(e.target.value));
          }}
        />
        <output>{report ? clock.toFixed(1) + ' / ' + Number(end.toFixed(1)) : '— / —'}</output>
        <select aria-label="Скорость воспроизведения" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          {[1, 2, 4, 8, 16, 64, 256].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
