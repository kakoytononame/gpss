import type {
  CustomerClass,
  Distribution,
  MetricComparison,
  QueueDiscipline,
  QueueingModel,
  QueueingNode,
  QueueingRoute,
  QueueingRunResult,
} from '../../../../shared/types/queueing';
import { itemTitle, type Station } from './catalog';
import type { ExperimentResult } from './experimentReport';
import type { Flow, StationItem } from './line';
import { manualRoute, startOf } from './routes';

export const MAX_CONSTRUCTOR_NODES = 30;
export const MAX_CONSTRUCTOR_CLASSES = 10;
export const MAX_CONSTRUCTOR_POPULATION = 2000;
export const MIN_CONSTRUCTOR_PRIORITY = -1000;
export const MAX_CONSTRUCTOR_PRIORITY = 1000;
export const MAX_CONSTRUCTOR_CAPACITY = 100_000;
export const DEFAULT_CONSTRUCTOR_REPLICATIONS = 5;

export interface FlowStreamSpec {
  readonly entry: number;
  readonly interval: number;
  readonly priority: number;
  readonly population: number;
  readonly exponential: boolean;
}

export type SupportedDiscipline = 'Fifo' | 'Lifo' | 'Random' | 'Priority' | 'ShortestJob';

export interface StationPolicySpec {
  readonly discipline?: SupportedDiscipline;
  readonly patience?: number;
  readonly failure?: number;
  readonly repair?: number;
  readonly shift?: number;
  readonly rest?: number;
  readonly pool?: boolean;
  readonly assist?: boolean;
  readonly shortest?: boolean;
  readonly speed?: number;
  readonly vehicles?: number;
  readonly points?: readonly { readonly x: number; readonly z: number }[];
}

export type SceneFlowInput = Flow & {
  readonly warmUp?: number;
  readonly streams?: readonly FlowStreamSpec[];
  readonly resources?: number;
};

export type SceneStationInput = Station & {
  readonly policy?: StationPolicySpec;
};

export type SceneStationItemInput = Omit<StationItem, 'station'> & {
  readonly station: SceneStationInput;
};

export interface ConstructorModelBuild {
  readonly model: QueueingModel | null;
  readonly nodeIds: ReadonlyMap<number, string>;
  readonly unsupported: readonly string[];
}

export interface MetricPair {
  readonly scene: number | null;
  readonly constructorMean: number | null;
  readonly constructorHalfWidth: number | null;
  readonly analytic: number | null;
  readonly diff: number | null;
}

export interface StageComparisonRow {
  readonly stageId: number;
  readonly nodeId: string;
  readonly title: string;
  readonly kendall: string;
  readonly utilization: MetricPair;
  readonly meanQueue: MetricPair;
  readonly meanWait: MetricPair;
}

const SUPPORTED_DISCIPLINES: ReadonlySet<string> = new Set<SupportedDiscipline>(['Fifo', 'Lifo', 'Random', 'Priority', 'ShortestJob']);

function isSupportedDiscipline(value: unknown): value is SupportedDiscipline {
  return typeof value === 'string' && SUPPORTED_DISCIPLINES.has(value);
}

function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function stageNodeId(stageId: number): string {
  return `n${stageId}`;
}

function transferNodeId(stageId: number): string {
  return `t${stageId}`;
}

function stageLabel(item: SceneStationItemInput): string {
  return `Этап ${item.station.order} («${itemTitle(item)}»)`;
}

function buildDistribution(value: number, spread: number | undefined, exponential: boolean | undefined, context: string, errors: string[]): Distribution {
  const safeSpread = spread ?? 0;
  if (exponential) {
    if (safeSpread > 0) {
      errors.push(`${context}: нельзя одновременно задать экспоненциальный закон и равномерный разброс.`);
    }
    if (!Number.isFinite(value) || value <= 0) {
      errors.push(`${context}: среднее значение должно быть положительным числом.`);
      return { Kind: 'Exponential', Mean: 1 };
    }
    return { Kind: 'Exponential', Mean: value };
  }
  if (safeSpread !== 0) {
    if (!Number.isFinite(value) || !Number.isFinite(safeSpread) || safeSpread < 0 || safeSpread >= value) {
      errors.push(`${context}: разброс должен быть неотрицательным и строго меньше среднего значения.`);
      return { Kind: 'Deterministic', Mean: Math.max(value || 1, 0.01) };
    }
    return { Kind: 'Uniform', Min: value - safeSpread, Max: value + safeSpread };
  }
  if (!Number.isFinite(value) || value <= 0) {
    errors.push(`${context}: длительность должна быть положительным числом.`);
    return { Kind: 'Deterministic', Mean: 1 };
  }
  return { Kind: 'Deterministic', Mean: value };
}

function nodeExitProbability(node: QueueingNode): number {
  const sum = node.Routes.reduce((total, route) => (route.Target ? total + route.Probability : total), 0);
  return Math.max(0, 1 - sum);
}

function hasReachableExit(nodes: readonly QueueingNode[], classes: readonly CustomerClass[]): boolean {
  const byId = new Map(nodes.map((node) => [node.Id, node]));
  const canExit = new Set<string>();
  for (const node of nodes) {
    if (nodeExitProbability(node) > 1e-12) {
      canExit.add(node.Id);
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes) {
      if (canExit.has(node.Id)) continue;
      if (node.Routes.some((route) => route.Probability > 0 && route.Target && canExit.has(route.Target))) {
        canExit.add(node.Id);
        changed = true;
      }
    }
  }

  const reachable = new Set<string>();
  const stack: string[] = [];
  for (const cls of classes) {
    if (byId.has(cls.Entry) && !reachable.has(cls.Entry)) {
      reachable.add(cls.Entry);
      stack.push(cls.Entry);
    }
  }
  while (stack.length > 0) {
    const id = stack.pop()!;
    const node = byId.get(id);
    if (!node) continue;
    for (const route of node.Routes) {
      if (route.Probability > 0 && route.Target && byId.has(route.Target) && !reachable.has(route.Target)) {
        reachable.add(route.Target);
        stack.push(route.Target);
      }
    }
  }

  for (const id of reachable) {
    if (!canExit.has(id)) return false;
  }
  return true;
}

/**
 * Переводит 3D-модель (этапы и параметры потока) в эквивалентную модель конструктора СМО.
 * Если задействованы режимы, не поддерживаемые конструктором, возвращает model = null и подробный список причин.
 */
export function buildConstructorModel(
  route: readonly SceneStationItemInput[],
  flow: SceneFlowInput,
  replications = DEFAULT_CONSTRUCTOR_REPLICATIONS,
): ConstructorModelBuild {
  const unsupported: string[] = [];
  const nodeIds = new Map<number, string>();

  if (route.length === 0) {
    unsupported.push('В 3D-сцене нет этапов обработки.');
    return { model: null, nodeIds, unsupported };
  }

  if (!Number.isFinite(flow.horizon) || flow.horizon <= 0 || flow.horizon > 1e9) {
    unsupported.push('Длительность сбора статистики (horizon) должна быть положительным числом до 10⁹.');
  }

  const warmUp = flow.warmUp ?? 0;
  if (!Number.isFinite(warmUp) || warmUp < 0 || warmUp > 1e9) {
    unsupported.push('Время прогрева (warmUp) должно быть неотрицательным числом до 10⁹.');
  }

  if (!Number.isInteger(replications) || replications < 1 || replications > 30) {
    unsupported.push('Число прогонов конструктора СМО должно быть целым от 1 до 30.');
  }

  if (flow.resources !== undefined && flow.resources !== 0 && route.some((item) => item.station.policy?.pool)) {
    unsupported.push(
      flow.resources > 0
        ? 'Общий пул ресурсов/операторов (resources) не поддерживается конструктором СМО: в конструкторе у каждого узла собственные независимые каналы.'
        : 'Некорректное значение общего пула ресурсов (resources).',
    );
  }

  const hasStreams = Array.isArray(flow.streams) && flow.streams.length > 0;
  if (!hasStreams && flow.batch !== undefined) {
    unsupported.push(
      'Лимит общего числа заявок за прогон (batch) не поддерживается конструктором СМО: открытый поток в конструкторе поступает непрерывно на протяжении всего горизонта.',
    );
  }

  const byId = new Map<number, SceneStationItemInput>();
  for (const item of route) {
    if (byId.has(item.id)) {
      unsupported.push(`${stageLabel(item)}: повторяется идентификатор этапа (${item.id}).`);
    }
    byId.set(item.id, item);
    nodeIds.set(item.id, stageNodeId(item.id));
  }

  const routeItems: StationItem[] = [...route];
  const isManual = manualRoute(routeItems);
  const nodes: QueueingNode[] = [];

  for (let index = 0; index < route.length; index++) {
    const item = route[index];
    const station = item.station;
    const label = stageLabel(item);
    const policy = station.policy;

    if (!Number.isInteger(station.channels) || station.channels < 1 || station.channels > 1000) {
      unsupported.push(`${label}: число каналов должно быть целым от 1 до 1000.`);
    }

    const service = buildDistribution(station.duration, station.spread, station.exponential, `${label}, обслуживание`, unsupported);

    let capacity: number | null = null;
    if (station.noWait) {
      if (station.limit > 0) {
        unsupported.push(`${label}: режим отказа без ожидания (noWait) несовместим с числом мест в очереди (${station.limit}).`);
      }
      capacity = station.channels;
    } else if (station.limit > 0) {
      if (!Number.isInteger(station.limit)) {
        unsupported.push(`${label}: число мест ожидания должно быть целым числом.`);
      } else {
        capacity = station.channels + station.limit;
        if (capacity > MAX_CONSTRUCTOR_CAPACITY) {
          unsupported.push(`${label}: суммарная вместимость узла (${capacity}) превышает предел конструктора (${MAX_CONSTRUCTOR_CAPACITY}).`);
        }
      }
    } else if (station.limit < 0 || !Number.isInteger(station.limit)) {
      unsupported.push(`${label}: число мест ожидания не может быть отрицательным.`);
    }

    let discipline: QueueDiscipline = 'Fifo';
    if (policy?.discipline !== undefined) {
      if (isSupportedDiscipline(policy.discipline)) {
        discipline = policy.discipline;
      } else {
        unsupported.push(`${label}: дисциплина обслуживания «${String(policy.discipline)}» не поддерживается для сопоставления.`);
      }
    }

    let patience: Distribution | null = null;
    if (policy?.patience !== undefined && policy.patience !== 0) {
      if (!Number.isFinite(policy.patience) || policy.patience < 0) {
        unsupported.push(`${label}: таймаут ожидания (patience) должен быть положительным числом.`);
      } else {
        patience = { Kind: 'Deterministic', Mean: policy.patience };
      }
    }

    let timeToFailure: Distribution | null = null;
    let repair: Distribution | null = null;
    const hasFailure = policy?.failure !== undefined && policy.failure !== 0;
    const hasRepair = policy?.repair !== undefined && policy.repair !== 0;
    if (hasFailure !== hasRepair) {
      unsupported.push(
        `${label}: для переноса отказов оборудования в конструктор СМО должны быть заданы оба параметра — время до отказа (failure) и время ремонта (repair).`,
      );
    } else if (hasFailure && hasRepair) {
      const f = policy?.failure ?? 0;
      const r = policy?.repair ?? 0;
      if (!Number.isFinite(f) || f <= 0 || !Number.isFinite(r) || r <= 0) {
        unsupported.push(`${label}: время до отказа (failure) и время ремонта (repair) должны быть положительными числами.`);
      } else {
        timeToFailure = { Kind: 'Deterministic', Mean: f };
        repair = { Kind: 'Deterministic', Mean: r };
      }
    }

    if ((policy?.shift !== undefined && policy.shift !== 0) || (policy?.rest !== undefined && policy.rest !== 0)) {
      unsupported.push(
        `${label}: сменный график и перерывы по расписанию (shift/rest) не поддерживаются конструктором СМО — в конструкторе доступны только отказы оборудования и отпуска при пустом узле.`,
      );
    }
    if (policy?.pool) {
      unsupported.push(`${label}: работа из общего пула ресурсов (pool) не поддерживается конструктором СМО — каналы каждого узла независимы.`);
    }
    if (policy?.assist) {
      unsupported.push(`${label}: режим помощи свободных операторов (assist) не поддерживается конструктором СМО.`);
    }
    if (policy?.shortest) {
      unsupported.push(
        `${label}: маршрутизация в наименьшую очередь (shortest) не поддерживается конструктором СМО — переходы между узлами задаются фиксированными вероятностями.`,
      );
    }
    if (
      (policy?.speed !== undefined && policy.speed !== 0) ||
      (policy?.vehicles !== undefined && policy.vehicles !== 0) ||
      (Array.isArray(policy?.points) && policy.points.length > 0)
    ) {
      unsupported.push(
        `${label}: транспортная доставка со скоростью, парком машин или путевыми точками (speed/vehicles/points) не поддерживается конструктором СМО.`,
      );
    }

    const outgoingRoutes: QueueingRoute[] = [];
    if (!isManual) {
      if (index < route.length - 1) {
        outgoingRoutes.push({ Target: stageNodeId(route[index + 1].id), Probability: 1 });
      }
    } else {
      const links = item.links ?? [];
      if (links.length > 0) {
        let totalWeight = 0;
        let validLinks = true;
        for (const link of links) {
          if (!Number.isFinite(link.weight) || link.weight <= 0) {
            unsupported.push(`${label}: вес перехода должен быть положительным числом.`);
            validLinks = false;
            continue;
          }
          if (!link.output && !byId.has(link.to)) {
            unsupported.push(`${label}: переход указывает на неизвестный этап (${link.to}).`);
            validLinks = false;
            continue;
          }
          totalWeight += link.weight;
        }
        if (validLinks && totalWeight > 0) {
          const stationLinks = links.filter((link) => !link.output);
          const hasOutputLink = links.some((link) => link.output);
          let assigned = 0;
          for (let i = 0; i < stationLinks.length; i++) {
            const link = stationLinks[i];
            const isLastAllStation = !hasOutputLink && i === stationLinks.length - 1;
            const probability = isLastAllStation ? Math.max(0, 1 - assigned) : link.weight / totalWeight;
            assigned += probability;
            outgoingRoutes.push({ Target: stageNodeId(link.to), Probability: probability });
          }
        }
      }
    }

    const transfer = station.transfer ?? 0;
    const transferSpread = station.transferSpread ?? 0;
    if (transfer < 0 || !Number.isFinite(transfer)) {
      unsupported.push(`${label}: время передачи должно быть неотрицательным числом.`);
    } else if (transfer === 0 && transferSpread !== 0) {
      unsupported.push(`${label}: разброс передачи задан при нулевом времени передачи.`);
    }

    const hasTransfer = Number.isFinite(transfer) && transfer > 0;
    const nodeId = stageNodeId(item.id);
    const delayId = transferNodeId(item.id);

    nodes.push({
      Id: nodeId,
      Name: itemTitle(item),
      Servers: station.channels,
      Capacity: capacity,
      Discipline: discipline,
      Service: service,
      WhenFull: 'Lose',
      Retrial: null,
      Patience: patience,
      Balking: 'None',
      TimeToFailure: timeToFailure,
      Repair: repair,
      Vacation: null,
      Routes: hasTransfer ? [{ Target: delayId, Probability: 1 }] : outgoingRoutes,
    });

    if (hasTransfer) {
      const transferService = buildDistribution(transfer, transferSpread, false, `${label}, передача`, unsupported);
      nodes.push({
        Id: delayId,
        Name: `Передача · ${itemTitle(item)}`,
        Servers: 0,
        Capacity: null,
        Discipline: 'Fifo',
        Service: transferService,
        WhenFull: 'Lose',
        Retrial: null,
        Patience: null,
        Balking: 'None',
        TimeToFailure: null,
        Repair: null,
        Vacation: null,
        Routes: outgoingRoutes,
      });
    }
  }

  const classes: CustomerClass[] = [];
  if (hasStreams) {
    const streams = flow.streams!;
    if (streams.length > MAX_CONSTRUCTOR_CLASSES) {
      unsupported.push(`Конструктор СМО поддерживает не более ${MAX_CONSTRUCTOR_CLASSES} классов заявок (в 3D задано ${streams.length}).`);
    }
    for (let i = 0; i < streams.length; i++) {
      const stream = streams[i];
      const streamLabel = `Поток ${i + 1}`;
      if (!byId.has(stream.entry)) {
        unsupported.push(`${streamLabel}: стартовый этап (entry = ${stream.entry}) не найден в маршруте.`);
      }
      if (!Number.isInteger(stream.priority) || stream.priority < MIN_CONSTRUCTOR_PRIORITY || stream.priority > MAX_CONSTRUCTOR_PRIORITY) {
        unsupported.push(`${streamLabel}: приоритет должен быть целым числом от ${MIN_CONSTRUCTOR_PRIORITY} до ${MAX_CONSTRUCTOR_PRIORITY}.`);
      }
      if (!Number.isInteger(stream.population) || stream.population < 0) {
        unsupported.push(`${streamLabel}: размер популяции (population) должен быть целым неотрицательным числом.`);
        continue;
      }

      const entryNodeId = stageNodeId(stream.entry);
      if (stream.population === 0) {
        const arrival = buildDistribution(stream.interval, 0, stream.exponential, `${streamLabel}, интервал поступления`, unsupported);
        classes.push({
          Id: `c${i + 1}`,
          Name: streamLabel,
          Kind: 'Open',
          Arrival: arrival,
          Batch: null,
          Priority: stream.priority,
          Entry: entryNodeId,
          Services: [],
        });
      } else {
        if (stream.population > MAX_CONSTRUCTOR_POPULATION) {
          unsupported.push(
            `${streamLabel}: число заявок замкнутого класса (${stream.population}) превышает предел конструктора (${MAX_CONSTRUCTOR_POPULATION}).`,
          );
        }
        let think: Distribution | null = null;
        if (!Number.isFinite(stream.interval) || stream.interval < 0) {
          unsupported.push(`${streamLabel}: время вне системы должно быть неотрицательным числом.`);
        } else if (stream.interval === 0) {
          if (stream.exponential) {
            unsupported.push(`${streamLabel}: для экспоненциального времени вне системы среднее должно быть положительным.`);
          }
        } else {
          think = stream.exponential ? { Kind: 'Exponential', Mean: stream.interval } : { Kind: 'Deterministic', Mean: stream.interval };
        }
        classes.push({
          Id: `c${i + 1}`,
          Name: `Замкнутый ${streamLabel.toLowerCase()}`,
          Kind: 'Closed',
          Arrival: null,
          Batch: null,
          Population: stream.population,
          Think: think,
          Priority: stream.priority,
          Entry: entryNodeId,
          Services: [],
        });
      }
    }
  } else {
    const entryItem = isManual ? startOf(routeItems) : route[0];
    if (!entryItem) {
      unsupported.push('Не удалось определить стартовый этап маршрута.');
    } else {
      const arrival = buildDistribution(flow.interval, flow.spread, flow.exponential, 'Поток заявок', unsupported);
      classes.push({
        Id: 'c1',
        Name: 'Поток заявок',
        Kind: 'Open',
        Arrival: arrival,
        Batch: null,
        Priority: 0,
        Entry: stageNodeId(entryItem.id),
        Services: [],
      });
    }
  }

  if (nodes.length > MAX_CONSTRUCTOR_NODES) {
    unsupported.push(`Конструктор СМО поддерживает не более ${MAX_CONSTRUCTOR_NODES} узлов (для текущей сцены требуется ${nodes.length}).`);
  }

  if (unsupported.length === 0 && !hasReachableExit(nodes, classes)) {
    unsupported.push('В маршруте есть замкнутый цикл без выхода из системы: конструктор СМО требует наличие пути к выходу для каждого достижимого узла.');
  }

  if (unsupported.length > 0) {
    return { model: null, nodeIds, unsupported };
  }

  const seed = Number.isInteger(flow.seed) && (flow.seed ?? 0) >= 1 ? flow.seed! : 1;
  const model: QueueingModel = {
    Name: '3D-сцена',
    TimeUnit: 'ед. вр.',
    Duration: flow.horizon,
    WarmUp: warmUp,
    Replications: replications,
    Seed: seed,
    Classes: classes,
    Nodes: nodes,
  };

  return { model, nodeIds, unsupported };
}

function pairMetric(scene: number | null, metrics: readonly MetricComparison[] | undefined, key: string, scale = 1): MetricPair {
  const found = metrics?.find((metric) => metric.Key === key);
  const constructorMean = isFiniteNumber(found?.Mean) ? found.Mean * scale : null;
  const constructorHalfWidth = isFiniteNumber(found?.HalfWidth) && found.HalfWidth > 0 ? found.HalfWidth * scale : null;
  const analytic = isFiniteNumber(found?.Analytic) ? found.Analytic * scale : null;
  const diff = scene !== null && constructorMean !== null ? scene - constructorMean : null;
  return { scene, constructorMean, constructorHalfWidth, analytic, diff };
}

/** Сопоставляет показатели этапов 3D-прогона с результатами конструктора СМО по сопоставимым метрикам (Utilization, Lq, Wq). */
export function compareStages(result: ExperimentResult, run: QueueingRunResult, nodeIds: ReadonlyMap<number, string>): StageComparisonRow[] {
  const byNodeId = new Map(run.Nodes.map((node) => [node.NodeId, node]));
  const itemsById = new Map(result.route.map((item) => [item.id, item]));

  return result.metrics.stages.map((stage) => {
    const item = itemsById.get(stage.id);
    const nodeId = nodeIds.get(stage.id) ?? stageNodeId(stage.id);
    const node = byNodeId.get(nodeId);
    const title = item ? itemTitle(item) : (node?.Name ?? nodeId);

    return {
      stageId: stage.id,
      nodeId,
      title,
      kendall: node?.Analysis.Kendall ?? '',
      utilization: pairMetric(stage.utilization * 100, node?.Metrics, 'Utilization', 100),
      meanQueue: pairMetric(stage.meanQueue, node?.Metrics, 'Lq', 1),
      meanWait: pairMetric(stage.queueTime ?? stage.meanWait, node?.Metrics, 'Wq', 1),
    };
  });
}

/** Сигнатура текущего результата и модели 3D-сцены для мгновенного сброса устаревших сопоставлений. */
export function comparisonSignature(result: ExperimentResult, apiBaseUrl: string): string {
  const flow: SceneFlowInput = result.flow;
  const route: readonly SceneStationItemInput[] = result.route;
  return JSON.stringify([
    apiBaseUrl,
    flow,
    route.map((item) => ({
      id: item.id,
      kind: item.kind,
      title: item.title,
      start: item.start,
      inlet: item.inlet,
      links: item.links,
      station: item.station,
    })),
    result.metrics,
  ]);
}
