import type { Station } from './catalog';
import { disciplines, type Policy } from './operatingRules';
export function StationRules({ station, change }: { station: Station; change: (station: Station) => void }) {
  const p = station.policy ?? {};
  const patch = (values: Partial<Policy>) => change({ ...station, policy: { ...p, ...values } });
  const points = p.points ?? [];
  const quantity = (key: 'shift' | 'rest' | 'failure' | 'repair' | 'patience' | 'speed' | 'vehicles', title: string) => (
    <label>
      {title}
      <input
        type="number"
        step={key === 'vehicles' ? 1 : 'any'}
        min={key === 'vehicles' ? 1 : 0.01}
        placeholder="Нет"
        value={p[key] ?? ''}
        onChange={(e) => patch({ [key]: e.target.value === '' ? undefined : Number(e.target.value) })}
      />
    </label>
  );
  return (
    <>
      <details className="scene-rules">
        <summary>Очередь и ресурсы</summary>
        <label>
          Дисциплина
          <select aria-label="Дисциплина" value={p.discipline ?? 'Fifo'} onChange={(e) => patch({ discipline: e.target.value as Policy['discipline'] })}>
            {Object.entries(disciplines).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {quantity('patience', 'Предельное ожидание')}
        <label className="scene-checkbox">
          <input type="checkbox" checked={!!p.shortest} onChange={(e) => patch({ shortest: e.target.checked })} />В кратчайшую очередь
        </label>
        <label className="scene-checkbox">
          <input type="checkbox" checked={!!p.pool} onChange={(e) => patch({ pool: e.target.checked })} />
          Брать ресурс из общего парка
        </label>
        <label className="scene-checkbox">
          <input type="checkbox" checked={!!p.assist} onChange={(e) => patch({ assist: e.target.checked })} />
          Взаимопомощь каналов
        </label>
        <small>Свободные каналы вместе берут одну заявку. Время работы делится на число занятых ею каналов. Размер парка задаётся в «Эксперименте».</small>
      </details>
      <details className="scene-rules">
        <summary>Смены и ремонт</summary>
        <div className="scene-pair">
          {quantity('shift', 'Длина смены')}
          {quantity('rest', 'Перерыв')}
        </div>
        <div className="scene-pair">
          {quantity('failure', 'До поломки')}
          {quantity('repair', 'Ремонт')}
        </div>
        <small>Циклы повторяются независимо. В перерыв и при ремонте начатые работы завершаются, новые ждут. Для отключения очистите оба поля пары.</small>
      </details>
      <details className="scene-rules">
        <summary>Транспорт и путь</summary>
        <div className="scene-pair">
          {quantity('speed', 'Скорость')}
          {quantity('vehicles', 'Вместимость')}
        </div>
        <small>
          Скорость в клетках за единицу времени заменяет время передачи. Вместимость ограничивает число заявок в пути с этого этапа. Без ограничения заявки
          отправляются сразу.
        </small>
        {points.map((point, i) => (
          <div key={i} className="scene-point">
            {(['x', 'z'] as const).map((axis) => (
              <label key={axis}>
                {axis.toUpperCase()} · {i + 1}
                <input
                  type="number"
                  min={axis === 'x' ? -8 : -6}
                  max={axis === 'x' ? 8 : 6}
                  step="any"
                  value={point[axis]}
                  onChange={(e) => patch({ points: points.map((v, k) => (k === i ? { ...v, [axis]: Number(e.target.value) } : v)) })}
                />
              </label>
            ))}
            <button aria-label={'Удалить точку ' + (i + 1)} onClick={() => patch({ points: points.filter((_, k) => k !== i) })}>
              ×
            </button>
          </div>
        ))}
        <button disabled={points.length >= 20} onClick={() => patch({ speed: p.speed ?? 1, points: [...points, { x: 0, z: 0 }] })}>
          Добавить точку пути
        </button>
      </details>
    </>
  );
}
