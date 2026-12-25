import { StreamSettings } from './StreamSettings';
import type { Flow, StationItem } from './line';

export function FlowSettings({ flow, onFlow, route }: { route: StationItem[]; flow: Flow; onFlow: (flow: Flow) => void }) {
  const single = !flow.streams?.length;
  const patch = (next: Partial<Flow>) => onFlow({ ...flow, ...next });
  return (
    <div className="scene-config scene-flow">
      {single && (
        <label>
          Поток заявок
          <select
            aria-label="Поток заявок"
            value={flow.exponential ? 'exponential' : flow.spread !== undefined ? 'uniform' : 'constant'}
            onChange={(e) => {
              const law = e.target.value;
              patch({ exponential: law === 'exponential', spread: law === 'uniform' ? Math.max(0.01, Number((flow.interval / 4).toFixed(3))) : undefined });
            }}
          >
            <option value="constant">Постоянный интервал</option>
            <option value="uniform">Равномерный интервал</option>
            <option value="exponential">Пуассоновский поток</option>
          </select>
        </label>
      )}
      <div className="scene-pair">
        {single && (
          <label>
            {flow.exponential || flow.spread ? 'Средний интервал' : 'Интервал поступления'}
            <input type="number" step="any" min=".01" max="100000" value={flow.interval || ''} onChange={(e) => patch({ interval: Number(e.target.value) })} />
          </label>
        )}
        <label>
          Время прогона
          <input type="number" step="any" min=".01" max="1000000" value={flow.horizon || ''} onChange={(e) => patch({ horizon: Number(e.target.value) })} />
        </label>
      </div>
      {single && !flow.exponential && flow.spread !== undefined && (
        <label>
          Разброс поступления (±)
          <input type="number" min="0" step="any" value={flow.spread} onChange={(e) => patch({ spread: Number(e.target.value) })} />
        </label>
      )}
      <div className="scene-pair">
        {single && (
          <label>
            Лимит заявок
            <input
              type="number"
              min="1"
              max="10000"
              placeholder="До 10 000"
              value={flow.batch ?? ''}
              onChange={(e) => patch({ batch: e.target.value === '' ? undefined : Number(e.target.value) })}
            />
          </label>
        )}
        <label>
          Число генератора
          <input
            type="number"
            min="1"
            max="2147483646"
            placeholder="По умолчанию"
            value={flow.seed ?? ''}
            onChange={(e) => patch({ seed: e.target.value === '' ? undefined : Number(e.target.value) })}
          />
        </label>
      </div>
      {single && (
        <small>Лимит останавливает поступления. Обработка продолжается до конца прогона. Для другой случайной выборки измените число генератора.</small>
      )}
      <StreamSettings flow={flow} change={onFlow} route={route} />
    </div>
  );
}
