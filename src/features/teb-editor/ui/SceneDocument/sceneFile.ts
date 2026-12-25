import { catalog, demoLabels, type Appearance, type Kind, type RouteLink, type SceneItem, type Station } from './catalog';
import { flowProblem, validStation, type Flow } from './line';

export const SCENE_FILE_FORMAT = 'gpss-studio-scene';
export const SCENE_FILE_VERSION = 1;
export const MAX_SCENE_ITEMS = 500;
export const MAX_SCENE_FILE_BYTES = 4 * 1024 * 1024;

const MIN_X = -8;
const MAX_X = 8;
const MIN_Z = -6;
const MAX_Z = 6;
const MAX_TEXT_LENGTH = 200;

type Stage = keyof typeof demoLabels;

export interface SceneFileData {
  items: SceneItem[];
  flow: Flow;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function own(record: Record<string, unknown>, key: string): unknown {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isSafeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

function isKind(value: unknown): value is Kind {
  return typeof value === 'string' && Object.hasOwn(catalog, value);
}

function isStage(value: unknown): value is Stage {
  return typeof value === 'string' && Object.hasOwn(demoLabels, value);
}

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

function parseFlow(raw: unknown): Flow {
  if (!isRecord(raw)) {
    throw new Error('Параметры потока: ожидается объект.');
  }
  const interval = own(raw, 'interval');
  const horizon = own(raw, 'horizon');
  if (!isFiniteNumber(interval) || !isFiniteNumber(horizon)) {
    throw new Error('Параметры потока: интервал и время прогона должны быть конечными числами.');
  }

  const flow: Flow = { interval, horizon };
  if (raw.streams !== undefined) flow.streams = raw.streams as Flow['streams'];
  if (raw.resources !== undefined) flow.resources = raw.resources as number;
  if (raw.warmUp !== undefined) flow.warmUp = raw.warmUp as number;

  const spread = own(raw, 'spread');
  if (spread !== undefined) {
    if (!isFiniteNumber(spread)) {
      throw new Error('Параметры потока: разброс интервала должен быть конечным числом.');
    }
    flow.spread = spread;
  }

  const exponential = own(raw, 'exponential');
  if (exponential !== undefined) {
    if (typeof exponential !== 'boolean') {
      throw new Error('Параметры потока: признак экспоненциального распределения должен быть логическим значением.');
    }
    flow.exponential = exponential;
  }

  const seed = own(raw, 'seed');
  if (seed !== undefined) {
    if (!isSafeInt(seed)) {
      throw new Error('Параметры потока: начальное значение генератора должно быть целым числом.');
    }
    flow.seed = seed;
  }

  const batch = own(raw, 'batch');
  if (batch !== undefined) {
    if (!isSafeInt(batch)) {
      throw new Error('Параметры потока: размер партии должен быть целым числом.');
    }
    flow.batch = batch;
  }

  const problem = flowProblem(flow);
  if (problem) {
    throw new Error(problem);
  }
  return flow;
}

function parseAppearance(raw: unknown, label: string): Appearance {
  if (!isRecord(raw)) {
    throw new Error(`${label}: параметры внешнего вида должны быть объектом.`);
  }
  const result: Appearance = {};

  const scale = own(raw, 'scale');
  if (scale !== undefined) {
    if (!isFiniteNumber(scale) || scale < 0.4 || scale > 2) {
      throw new Error(`${label}: масштаб объекта должен быть числом от 0,4 до 2.`);
    }
    result.scale = scale;
  }

  const marker = own(raw, 'marker');
  if (marker !== undefined) {
    if (marker !== 'parcel' && marker !== 'person' && marker !== 'ball') {
      throw new Error(`${label}: неизвестный вид заявки.`);
    }
    result.marker = marker;
  }

  const markerScale = own(raw, 'markerScale');
  if (markerScale !== undefined) {
    if (!isFiniteNumber(markerScale) || markerScale < 0.6 || markerScale > 1.6) {
      throw new Error(`${label}: размер заявки должен быть числом от 0,6 до 1,6.`);
    }
    result.markerScale = markerScale;
  }

  const queueSide = own(raw, 'queueSide');
  if (queueSide !== undefined) {
    if (queueSide !== 'front' && queueSide !== 'back' && queueSide !== 'left' && queueSide !== 'right') {
      throw new Error(`${label}: недопустимое расположение очереди.`);
    }
    result.queueSide = queueSide;
  }

  const rowLength = own(raw, 'rowLength');
  if (rowLength !== undefined) {
    if (!isSafeInt(rowLength) || rowLength < 1 || rowLength > 8) {
      throw new Error(`${label}: число заявок в ряду должно быть целым числом от 1 до 8.`);
    }
    result.rowLength = rowLength;
  }

  const hideLabel = own(raw, 'hideLabel');
  if (hideLabel !== undefined) {
    if (typeof hideLabel !== 'boolean') {
      throw new Error(`${label}: флаг скрытия подписи должен быть логическим значением.`);
    }
    result.hideLabel = hideLabel;
  }

  const showIds = own(raw, 'showIds');
  if (showIds !== undefined) {
    if (typeof showIds !== 'boolean') {
      throw new Error(`${label}: флаг показа номеров заявок должен быть логическим значением.`);
    }
    result.showIds = showIds;
  }

  return result;
}

function parseStation(raw: unknown, label: string): Station {
  if (!isRecord(raw)) {
    throw new Error(`${label}: параметры этапа обработки должны быть объектом.`);
  }
  const order = own(raw, 'order');
  const duration = own(raw, 'duration');
  const channels = own(raw, 'channels');
  const limit = own(raw, 'limit');

  if (!isSafeInt(order) || order < 1) {
    throw new Error(`${label}: номер этапа должен быть целым числом не меньше 1.`);
  }
  if (!isFiniteNumber(duration) || !isSafeInt(channels) || !isSafeInt(limit)) {
    throw new Error(`${label}: некорректные числовые параметры этапа обработки.`);
  }

  const station: Station = { order, duration, channels, limit };
  if (raw.policy !== undefined) station.policy = raw.policy as Station['policy'];

  const spread = own(raw, 'spread');
  if (spread !== undefined) {
    if (!isFiniteNumber(spread)) {
      throw new Error(`${label}: разброс обработки должен быть конечным числом.`);
    }
    station.spread = spread;
  }

  const transfer = own(raw, 'transfer');
  if (transfer !== undefined) {
    if (!isFiniteNumber(transfer)) {
      throw new Error(`${label}: время передачи должно быть конечным числом.`);
    }
    station.transfer = transfer;
  }

  const transferSpread = own(raw, 'transferSpread');
  if (transferSpread !== undefined) {
    if (!isFiniteNumber(transferSpread)) {
      throw new Error(`${label}: разброс передачи должен быть конечным числом.`);
    }
    station.transferSpread = transferSpread;
  }

  const exponential = own(raw, 'exponential');
  if (exponential !== undefined) {
    if (typeof exponential !== 'boolean') {
      throw new Error(`${label}: признак экспоненциального обслуживания должен быть логическим значением.`);
    }
    station.exponential = exponential;
  }

  const noWait = own(raw, 'noWait');
  if (noWait !== undefined) {
    if (typeof noWait !== 'boolean') {
      throw new Error(`${label}: признак отказа без ожидания должен быть логическим значением.`);
    }
    station.noWait = noWait;
  }

  if (!validStation(station)) {
    throw new Error(`${label}: параметры этапа обработки выходят за допустимые пределы.`);
  }

  return station;
}

function parseLinks(raw: unknown, label: string): RouteLink[] {
  if (!Array.isArray(raw)) {
    throw new Error(`${label}: список связей должен быть массивом.`);
  }
  return raw.map((entry, linkIndex) => {
    if (!isRecord(entry)) {
      throw new Error(`${label}, связь #${linkIndex + 1}: ожидается объект.`);
    }
    const to = own(entry, 'to');
    const weight = own(entry, 'weight');
    const output = own(entry, 'output');

    if (!isSafeInt(to) || to < 0) {
      throw new Error(`${label}, связь #${linkIndex + 1}: идентификатор назначения должен быть целым неотрицательным числом.`);
    }
    if (!isSafeInt(weight) || weight < 1 || weight > 1000) {
      throw new Error(`${label}, связь #${linkIndex + 1}: вес перехода должен быть целым числом от 1 до 1000.`);
    }
    if (output !== undefined && typeof output !== 'boolean') {
      throw new Error(`${label}, связь #${linkIndex + 1}: признак выхода должен быть логическим значением.`);
    }

    const link: RouteLink = { to, weight };
    if (output !== undefined) link.output = output;
    return link;
  });
}

function parseItem(raw: unknown, index: number): SceneItem {
  const label = `Объект #${index + 1}`;
  if (!isRecord(raw)) {
    throw new Error(`${label}: ожидается объект.`);
  }

  const id = own(raw, 'id');
  const kind = own(raw, 'kind');
  const x = own(raw, 'x');
  const z = own(raw, 'z');
  const turns = own(raw, 'turns');

  if (!isSafeInt(id) || id < 0) {
    throw new Error(`${label}: идентификатор объекта должен быть целым неотрицательным числом.`);
  }
  if (!isKind(kind)) {
    throw new Error(`${label}: неизвестный тип модели.`);
  }
  if (!isFiniteNumber(x) || x < MIN_X || x > MAX_X) {
    throw new Error(`${label}: координата X должна быть в диапазоне от ${MIN_X} до ${MAX_X}.`);
  }
  if (!isFiniteNumber(z) || z < MIN_Z || z > MAX_Z) {
    throw new Error(`${label}: координата Z должна быть в диапазоне от ${MIN_Z} до ${MAX_Z}.`);
  }
  if (!isSafeInt(turns) || turns < 0 || turns > 3) {
    throw new Error(`${label}: поворот объекта должен быть целым числом от 0 до 3.`);
  }

  const item: SceneItem = { id, kind, x, z, turns };

  const stage = own(raw, 'stage');
  if (stage !== undefined) {
    if (!isStage(stage)) {
      throw new Error(`${label}: неизвестная стадия демонстрации.`);
    }
    item.stage = stage;
  }

  const binding = own(raw, 'binding');
  if (binding !== undefined) {
    if (typeof binding !== 'string' || binding.length > MAX_TEXT_LENGTH) {
      throw new Error(`${label}: привязка показателя должна быть строкой длиной до ${MAX_TEXT_LENGTH} символов.`);
    }
    item.binding = binding;
  }

  const title = own(raw, 'title');
  if (title !== undefined) {
    if (typeof title !== 'string' || title.length > MAX_TEXT_LENGTH) {
      throw new Error(`${label}: название объекта должно быть строкой длиной до ${MAX_TEXT_LENGTH} символов.`);
    }
    item.title = title;
  }

  if (Object.hasOwn(raw, 'station')) {
    const station = raw.station;
    if (station === null) {
      item.station = null;
    } else if (station !== undefined) {
      item.station = parseStation(station, label);
    }
  }

  const observe = own(raw, 'observe');
  if (observe !== undefined) {
    if (!isSafeInt(observe) || observe < -1) {
      throw new Error(`${label}: ссылка наблюдения должна быть целым числом не меньше -1.`);
    }
    item.observe = observe;
  }

  const appearance = own(raw, 'appearance');
  if (appearance !== undefined) {
    item.appearance = parseAppearance(appearance, label);
  }

  const links = own(raw, 'links');
  if (links !== undefined) {
    item.links = parseLinks(links, label);
  }

  const start = own(raw, 'start');
  if (start !== undefined) {
    if (typeof start !== 'boolean') {
      throw new Error(`${label}: признак стартового этапа должен быть логическим значением.`);
    }
    item.start = start;
  }

  const inlet = own(raw, 'inlet');
  if (inlet !== undefined) {
    if (!isSafeInt(inlet) || inlet < 0) {
      throw new Error(`${label}: идентификатор входа должен быть целым неотрицательным числом.`);
    }
    item.inlet = inlet;
  }

  return item;
}

function validateIntegrity(items: SceneItem[], flow: Flow): void {
  const byId = new Map<number, SceneItem>();
  const stationsById = new Map<number, { item: SceneItem; station: Station }>();

  for (const item of items) {
    if (byId.has(item.id)) {
      throw new Error(`Повторяется идентификатор объекта: ${item.id}.`);
    }
    byId.set(item.id, item);

    const station = item.station;
    if (station) {
      if (item.observe !== undefined) {
        throw new Error(`Объект ${item.id}: этап обработки не может одновременно быть очередью или выходом.`);
      }
      stationsById.set(item.id, { item, station });
    } else if (item.links !== undefined || item.start !== undefined || item.inlet !== undefined) {
      throw new Error(`Объект ${item.id}: параметры маршрута допускаются только у этапа обработки.`);
    }
  }

  for (const [index, stream] of (flow.streams ?? []).entries()) {
    if (!stationsById.has(stream.entry)) throw new Error('Поток ' + (index + 1) + '. Входной этап отсутствует.');
  }
  const orders = new Set<number>();
  for (const { station } of stationsById.values()) {
    if (orders.has(station.order)) {
      throw new Error(`Повторяется номер этапа обработки: ${station.order}.`);
    }
    orders.add(station.order);
  }
  for (let order = 1; order <= stationsById.size; order++) {
    if (!orders.has(order)) {
      throw new Error(`Нарушена нумерация этапов обработки: отсутствует этап ${order}.`);
    }
  }

  const observedStages = new Set<number>();
  for (const item of items) {
    if (item.observe === undefined || item.observe === -1) continue;
    if (item.observe === item.id) {
      throw new Error(`Объект ${item.id}: очередь не может ссылаться на саму себя.`);
    }
    if (!stationsById.has(item.observe)) {
      throw new Error(`Объект ${item.id}: очередь ссылается на несуществующий этап ${item.observe}.`);
    }
    if (observedStages.has(item.observe)) {
      throw new Error(`К этапу ${item.observe} привязано несколько отдельных очередей.`);
    }
    observedStages.add(item.observe);
  }

  let startCount = 0;
  for (const { item, station } of stationsById.values()) {
    const step = station.order;
    if (item.start === true) {
      startCount++;
      if (startCount > 1) {
        throw new Error('В маршруте указано несколько стартовых этапов.');
      }
    }

    if (item.inlet !== undefined) {
      if (item.start !== true) {
        throw new Error(`Этап ${step}: вход потока допускается только у стартового этапа.`);
      }
      if (item.inlet === item.id) {
        throw new Error(`Этап ${step}: вход потока не может ссылаться на самого себя.`);
      }
      const inletItem = byId.get(item.inlet);
      if (!inletItem) {
        throw new Error(`Этап ${step}: вход потока ссылается на несуществующий объект ${item.inlet}.`);
      }
      if (inletItem.station || inletItem.observe !== undefined) {
        throw new Error(`Этап ${step}: объект входа ${item.inlet} уже занят другой ролью.`);
      }
    }

    if (item.links !== undefined) {
      const seenTargets = new Set<number>();
      for (const link of item.links) {
        if (link.to === item.id) {
          throw new Error(`Этап ${step}: нельзя направлять переход этапа на самого себя.`);
        }
        if (seenTargets.has(link.to)) {
          throw new Error(`Этап ${step}: повторяется переход к объекту ${link.to}.`);
        }
        seenTargets.add(link.to);

        if (link.output) {
          const target = byId.get(link.to);
          if (!target) {
            throw new Error(`Этап ${step}: выход маршрута ссылается на несуществующий объект ${link.to}.`);
          }
          if (target.station || target.observe !== -1) {
            throw new Error(`Этап ${step}: выход маршрута должен указывать на объект выпуска (${link.to}).`);
          }
        } else if (!stationsById.has(link.to)) {
          throw new Error(`Этап ${step}: переход ссылается на несуществующий этап ${link.to}.`);
        }
      }
    }
  }
}

export function encodeScene(items: SceneItem[], flow: Flow): string {
  if (items.length > MAX_SCENE_ITEMS) {
    throw new Error(`Сцена содержит слишком много объектов (максимум ${MAX_SCENE_ITEMS}).`);
  }
  const payload = {
    format: SCENE_FILE_FORMAT,
    version: SCENE_FILE_VERSION,
    flow: parseFlow(flow),
    items: items.map(parseItem),
  };
  validateIntegrity(payload.items, payload.flow);
  const json = JSON.stringify(payload, null, 2);
  if (utf8ByteLength(json) > MAX_SCENE_FILE_BYTES) {
    throw new Error('Размер файла сцены превышает допустимый лимит 4 МБ.');
  }
  return json;
}

export function decodeScene(text: string): SceneFileData {
  if (typeof text !== 'string') {
    throw new Error('Файл сцены должен быть текстовой строкой JSON.');
  }
  if (text.length > MAX_SCENE_FILE_BYTES || utf8ByteLength(text) > MAX_SCENE_FILE_BYTES) {
    throw new Error('Размер файла сцены превышает допустимый лимит 4 МБ.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Не удалось прочитать файл сцены: повреждён формат JSON.');
  }

  if (!isRecord(parsed)) {
    throw new Error('Некорректный файл сцены: корневой элемент должен быть объектом.');
  }

  const format = own(parsed, 'format');
  if (format !== SCENE_FILE_FORMAT) {
    throw new Error('Неизвестный формат файла сцены или отсутствует маркер формата.');
  }

  const version = own(parsed, 'version');
  if (!isSafeInt(version) || version !== SCENE_FILE_VERSION) {
    throw new Error('Неподдерживаемая или отсутствующая версия файла сцены.');
  }

  const flow = parseFlow(own(parsed, 'flow'));

  const rawItems = own(parsed, 'items');
  if (!Array.isArray(rawItems)) {
    throw new Error('Список объектов сцены должен быть массивом.');
  }
  if (rawItems.length > MAX_SCENE_ITEMS) {
    throw new Error(`Сцена содержит слишком много объектов (максимум ${MAX_SCENE_ITEMS}).`);
  }

  const items = rawItems.map((entry, index) => parseItem(entry, index));
  validateIntegrity(items, flow);

  return { items, flow };
}
