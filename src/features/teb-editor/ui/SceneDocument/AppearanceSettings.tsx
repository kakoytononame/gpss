import type { Appearance, SceneItem } from './catalog';
import { maxMarkers } from './motion';

interface Props {
  item: SceneItem;
  change: (patch: Partial<SceneItem>) => void;
}

export function AppearanceSettings({ item, change }: Props) {
  const style = item.appearance ?? {};
  const update = (patch: Appearance) => change({ appearance: { ...style, ...patch } });
  const scale = Math.round(100 * (style.scale ?? 1));
  const markerScale = Math.round(100 * (style.markerScale ?? 1));
  return (
    <div className="scene-config">
      <label>
        Масштаб объекта · {scale} %
        <input
          type="range"
          min="40"
          max="200"
          step="5"
          aria-label="Масштаб объекта"
          value={scale}
          onChange={(e) => update({ scale: Number(e.target.value) / 100 })}
        />
      </label>
      <label>
        Вид заявки
        <select aria-label="Вид заявки" value={style.marker ?? 'parcel'} onChange={(e) => update({ marker: e.target.value as Appearance['marker'] })}>
          <option value="parcel">Коробка</option>
          <option value="person">Человек</option>
          <option value="ball">Шарик</option>
        </select>
      </label>
      <label>
        Размер заявки · {markerScale} %
        <input
          type="range"
          min="60"
          max="160"
          step="5"
          aria-label="Размер заявки"
          value={markerScale}
          onChange={(e) => update({ markerScale: Number(e.target.value) / 100 })}
        />
      </label>
      <label>
        Расположение очереди
        <select
          aria-label="Расположение очереди"
          value={style.queueSide ?? 'front'}
          onChange={(e) => update({ queueSide: e.target.value as Appearance['queueSide'] })}
        >
          <option value="front">{item.kind === 'queue' ? 'В ограждении' : 'Перед объектом'}</option>
          <option value="left">Слева</option>
          <option value="right">Справа</option>
          <option value="back">Позади объекта</option>
        </select>
      </label>
      <label>
        Заявок в ряду · {style.rowLength ?? 4}
        <input
          type="range"
          aria-label="Заявок в ряду"
          min="1"
          max="8"
          value={style.rowLength ?? 4}
          onChange={(e) => update({ rowLength: Number(e.target.value) })}
        />
      </label>
      <label>
        Номера заявок
        <select
          aria-label="Номера заявок"
          value={style.showIds === undefined ? 'auto' : style.showIds ? 'all' : 'none'}
          onChange={(e) => update({ showIds: e.target.value === 'auto' ? undefined : e.target.value === 'all' })}
        >
          <option value="auto">При перемещении</option>
          <option value="all">Показывать</option>
          <option value="none">Скрыть</option>
        </select>
      </label>
      <label className="scene-checkbox">
        <input type="checkbox" checked={!style.hideLabel} onChange={(e) => update({ hideLabel: !e.target.checked })} />
        Подпись объекта
      </label>
      <p>На макете видно до {maxMarkers} заявок в каждой очереди. Если очередь вынесена на отдельный объект, настройте её вид на нём.</p>
      <button onClick={() => change({ appearance: undefined })}>Сбросить внешний вид</button>
    </div>
  );
}
