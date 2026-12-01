import type { RandomSettings, SimulationReport } from '../../../shared/types/simulation';
import type { SeriesResultPayload, SimulationResultDetail, SingleResultPayload } from '../../../shared/types/result';

type Value = string | number | null;
type Values = Map<string, Value>;

export interface ComparisonRow {
  label: string;
  left: Value;
  right: Value;
  difference: number | null;
}

function compare(left: Values, right: Values, changesOnly = false): ComparisonRow[] {
  return [...new Set([...left.keys(), ...right.keys()])].flatMap((label) => {
    const a = left.get(label) ?? null;
    const b = right.get(label) ?? null;
    if (changesOnly && a === b) return [];
    return [{ label, left: a, right: b, difference: typeof a === 'number' && typeof b === 'number' ? b - a : null }];
  });
}

export function randomDefaults(random: RandomSettings) {
  return `Lehmer: модуль ${random.Modulus}, множитель ${random.Multiplier}. Начальное значение RN(k) = ${random.DefaultOffset} + ${random.DefaultStride} × k.`;
}

function randomValues(random?: RandomSettings | null, prefix = ''): Values {
  const values: Values = new Map();
  if (!random) return values;
  values.set(`${prefix}Генератор по умолчанию`, randomDefaults(random));
  for (const seed of random.Streams) {
    values.set(
      `${prefix}RN${seed.Stream}`,
      `${seed.Seed} (${seed.Source === 'default' ? 'по умолчанию' : seed.Source === 'replication' ? 'повтор серии' : seed.Source})`,
    );
  }
  values.set(`${prefix}Установки начальных значений по порядку`, random.Overrides.map((seed) => `RN${seed.Stream} = ${seed.Seed}`).join(', ') || 'Нет');
  return values;
}

function reportValues(report: SimulationReport | null): Values {
  const values: Values = new Map();
  for (const section of report?.Sections ?? []) {
    for (const row of section.Rows) {
      // Use the report's entity name and any identifying coordinates (e.g. matrix row and column).
      const identity =
        section.Id === 'general'
          ? []
          : section.Id === 'matrices'
            ? [0, 1, 2]
            : section.Id === 'tables'
              ? [0, 3, 4]
              : section.Id === 'groups'
                ? [0, 1]
                : section.Id === 'blocks'
                  ? row[0]
                    ? [0, 2]
                    : [1, 2]
                  : [0];
      const entity = identity.map((index) => row[index]).join(' / ');
      // A labelled block's position is not part of its identity or a performance indicator.
      const identifying = section.Id === 'blocks' ? [0, 1, 2] : identity;
      for (const [index, column] of section.Columns.entries()) {
        const value = row[index]?.trim();
        if (identifying.includes(index) || !value || !Number.isFinite(Number(value))) continue;
        const key = [section.Label, entity, column].filter(Boolean).join(' · ');
        values.set(key, Number(value));
      }
    }
  }
  return values;
}

function singleParameters(payload: SingleResultPayload): Values {
  const { Run: run } = payload;
  return new Map<string, Value>([
    ['Модель', payload.ModelName],
    ['Форма', payload.FormName ?? 'Без формы'],
    ['Число завершений (START) по форме', payload.StartCount],
    ['Выполненные запуски (START)', run?.RunSettings ? run.RunSettings.StartCounts.join(', ') || 'Нет' : null],
    [
      'Команды сеанса',
      run
        ? run.Actions.map((action) => action.Command)
            .filter(Boolean)
            .join(' → ') || 'Нет'
        : null,
    ],
    ['Точки останова в строках', run ? run.BreakpointLines.join(', ') || 'Нет' : null],
    ['Сбор динамики', run ? run.Monitoring?.monitors.map((monitor) => monitor.Expression).join(', ') || 'Нет' : null],
    ['Интервал сбора динамики', run?.Monitoring?.interval ?? null],
    ...payload.Inputs.map(({ Input, Name, Operand, Value }) => [`${Input} · ${Name} (${Operand})`, Value] as const),
  ]);
}

function singleTimes(payload: SingleResultPayload): Values {
  const { Report: report, Run: run } = payload;
  return new Map([
    ['Длительность по модельному времени', report ? report.EndTime - report.StartTime : null],
    ['Время выполнения, с', run?.RunSettings?.ElapsedSeconds ?? null],
  ]);
}

function seriesParameters(payload: SeriesResultPayload): Values {
  return new Map<string, Value>([
    ['Модель', payload.ModelName],
    ['Повторов в точке', payload.Replications],
    ['Число завершений (START) для модели без START', payload.StartCount],
    [
      'Целевой показатель',
      payload.ObjectiveIndicator === undefined
        ? null
        : payload.ObjectiveIndicator === null
          ? 'Нет'
          : (payload.Indicators[payload.ObjectiveIndicator]?.Expression ?? null),
    ],
    ['Направление оптимизации', payload.Maximize ? 'Максимум' : 'Минимум'],
    ...payload.Factors.map(
      ({ Name, Kind, Levels, Line, Operand }) => [`Фактор ${Name} · ${Kind} ${[Line, Operand].filter(Boolean).join(' ')}`.trim(), Levels.join(', ')] as const,
    ),
  ]);
}

function pointLabel(payload: SeriesResultPayload, levels: number[]) {
  return payload.Factors.length ? payload.Factors.map((factor, index) => `${factor.Name} = ${levels[index]}`).join(', ') : 'Без факторов';
}

function seriesValues(payload: SeriesResultPayload): Values {
  const values: Values = new Map();
  for (const point of payload.Result.Points) {
    point.Indicators.forEach((value, index) => {
      const expression = payload.Indicators[index]?.Expression ?? payload.Result.IndicatorNames[index];
      values.set(`${pointLabel(payload, point.Factors)} · ${expression} (среднее)`, value?.Mean ?? null);
    });
  }
  return values;
}

function seriesRandom(payload: SeriesResultPayload): Values {
  const values: Values = new Map();
  for (const run of payload.Result.Runs) {
    if (!run.Random) continue;
    const label = `${pointLabel(payload, run.Factors)} · повтор ${run.Replication + 1} · `;
    for (const [key, value] of randomValues(run.Random, label)) values.set(key, value);
  }
  return values;
}

function seriesTimes(payload: SeriesResultPayload): Values {
  const { Result: result } = payload;
  return new Map<string, Value>([
    ['Время выполнения, с', result.ElapsedSeconds],
    ['Выполнено прогонов', result.Runs.length],
    ...result.Runs.map((run) => [`${pointLabel(payload, run.Factors)} · повтор ${run.Replication + 1} · модельное время`, run.Clock] as const),
  ]);
}

export function compareSimulationResults(left: SimulationResultDetail, right: SimulationResultDetail) {
  if (left.Kind === 'single' && right.Kind === 'single') {
    return {
      parameters: compare(singleParameters(left.Payload), singleParameters(right.Payload), true),
      times: compare(singleTimes(left.Payload), singleTimes(right.Payload)),
      random: compare(randomValues(left.Payload.Run?.RunSettings?.Random), randomValues(right.Payload.Run?.RunSettings?.Random)),
      indicators: compare(reportValues(left.Payload.Report), reportValues(right.Payload.Report), true),
    };
  }
  if (left.Kind === 'series' && right.Kind === 'series') {
    return {
      parameters: compare(seriesParameters(left.Payload), seriesParameters(right.Payload), true),
      times: compare(seriesTimes(left.Payload), seriesTimes(right.Payload)),
      random: compare(seriesRandom(left.Payload), seriesRandom(right.Payload), true),
      indicators: compare(seriesValues(left.Payload), seriesValues(right.Payload), true),
    };
  }
  return null;
}
