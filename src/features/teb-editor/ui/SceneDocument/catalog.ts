import { equipmentGroups, equipmentPacks, type EquipmentKind, type EquipmentPack } from './extended/groups';

const originalCategories = [
  'Производство',
  'Склад',
  'Дороги и АЗС',
  'Порт и железная дорога',
  'Обслуживание и медицина',
  'Связь и вычисления',
  'Агропарк и стройка',
  'Поток заявок',
  'Нефтедобыча',
  'НПЗ и нефтебаза',
  'Энергетика',
  'Химия и коммунальные системы',
  'Добыча и металлургия',
  'Ферма и сырьё',
  'Пекарня и кондитерская',
  'Молоко и напитки',
  'Фасовка и холод',
  'Общепит и кухня',
  'Магазин и маркетплейс',
  'Банк, офис и связь',
  'Медицина и аптека',
  'Гостиницы, услуги и досуг',
  'Автосервис и доставка',
  'Машиностроение',
  'Лёгкая промышленность',
  'Электроника и упаковка',
  'Строительство и переработка',
  'Аэропорт и пассажирский транспорт',
];

const originalCatalog = {
  factory: ['Цех', 0],
  machine: ['Станок ЧПУ', 0],
  robot: ['Робот', 0],
  belt: ['Конвейер', 0],
  warehouse: ['Ангар', 1],
  rack: ['Стеллаж', 1],
  forklift: ['Погрузчик', 1],
  pallet: ['Палета', 1],
  box: ['Коробка', 1],
  car: ['Автомобиль', 2],
  truck: ['Грузовик', 2],
  bus: ['Автобус', 2],
  fuel: ['Колонка АЗС', 2],
  gate: ['Шлагбаум', 2],
  road: ['Дорога', 2],
  ship: ['Судно', 3],
  pier: ['Причал', 3],
  crane: ['Портовый кран', 3],
  container: ['Контейнер', 3],
  wagon: ['Вагон', 3],
  rails: ['Рельсы', 3],
  people: ['Посетитель', 4],
  counter: ['Стойка', 4],
  cashier: ['Касса', 4],
  table: ['Стол', 4],
  bench: ['Скамья', 4],
  hospital: ['Больница', 4],
  server: ['Сервер', 5],
  terminal: ['Терминал', 5],
  antenna: ['Антенна', 5],
  silo: ['Силос', 6],
  tractor: ['Трактор', 6],
  towerCrane: ['Башенный кран', 6],
  tree: ['Дерево', 6],
  entry: ['Вход', 7],
  exit: ['Выход', 7],
  queue: ['Очередь', 7],
  buffer: ['Буфер', 7],
  split: ['Развилка', 7],
  control: ['Пост контроля', 7],
  pumpjack: ['Станок-качалка', 8, 'energy'],
  derrick: ['Буровая вышка', 8, 'energy'],
  wellhead: ['Устье скважины', 8, 'energy'],
  oilPump: ['Насосная станция', 8, 'energy'],
  separator: ['Сепаратор', 8, 'energy'],
  pipeline: ['Трубопровод', 8, 'energy'],
  valve: ['Задвижка', 8, 'energy'],
  flare: ['Факельная установка', 8, 'energy'],
  distiller: ['Ректификационная колонна', 9, 'energy'],
  heater: ['Трубчатая печь', 9, 'energy'],
  exchanger: ['Теплообменник', 9, 'energy'],
  oilTank: ['Резервуар нефти', 9, 'energy'],
  gasSphere: ['Газгольдер', 9, 'energy'],
  loadingArm: ['Наливная эстакада', 9, 'energy'],
  tanker: ['Автоцистерна', 9, 'energy'],
  tankCar: ['Вагон-цистерна', 9, 'energy'],
  windTurbine: ['Ветрогенератор', 10, 'energy'],
  solarPanel: ['Солнечная батарея', 10, 'energy'],
  powerTower: ['Опора ЛЭП', 10, 'energy'],
  transformer: ['Трансформатор', 10, 'energy'],
  generator: ['Дизель-генератор', 10, 'energy'],
  battery: ['Блок аккумуляторов', 10, 'energy'],
  coolingTower: ['Градирня', 10, 'energy'],
  turbine: ['Турбина', 10, 'energy'],
  reactor: ['Реактор с мешалкой', 11, 'energy'],
  compressor: ['Компрессор', 11, 'energy'],
  filter: ['Напорный фильтр', 11, 'energy'],
  clarifier: ['Отстойник', 11, 'energy'],
  waterTower: ['Водонапорная башня', 11, 'energy'],
  boiler: ['Котёл', 11, 'energy'],
  drums: ['Бочки', 11, 'energy'],
  ibc: ['Еврокуб', 11, 'energy'],
  excavator: ['Экскаватор', 12, 'energy'],
  dumpTruck: ['Карьерный самосвал', 12, 'energy'],
  crusher: ['Дробилка', 12, 'energy'],
  hopper: ['Бункер', 12, 'energy'],
  furnace: ['Доменная печь', 12, 'energy'],
  ladle: ['Литейный ковш', 12, 'energy'],
  rollingMill: ['Прокатный стан', 12, 'energy'],
  steelCoil: ['Рулон стали', 12, 'energy'],
  greenhouse: ['Теплица', 13, 'food'],
  barn: ['Коровник', 13, 'food'],
  combine: ['Зерноуборочный комбайн', 13, 'food'],
  grainCart: ['Зерновоз', 13, 'food'],
  grainMill: ['Мукомольная мельница', 13, 'food'],
  produceBin: ['Ящик овощей', 13, 'food'],
  field: ['Поле зерновых', 13, 'food'],
  milkTank: ['Танк-охладитель молока', 13, 'food'],
  flourSacks: ['Мешки муки', 14, 'food'],
  kneader: ['Тестомес', 14, 'food'],
  divider: ['Делитель теста', 14, 'food'],
  proofer: ['Расстоечный шкаф', 14, 'food'],
  breadOven: ['Хлебопекарная печь', 14, 'food'],
  breadRack: ['Тележка с хлебом', 14, 'food'],
  chocolate: ['Глазировочная машина', 14, 'food'],
  cakes: ['Витрина десертов', 14, 'food'],
  pasteurizer: ['Пастеризатор', 15, 'food'],
  cheeseVat: ['Сырная ванна', 15, 'food'],
  cheeseRack: ['Стеллаж сыров', 15, 'food'],
  brewKettle: ['Варочный чан', 15, 'food'],
  fermenter: ['Бродильный танк', 15, 'food'],
  bottler: ['Линия розлива', 15, 'food'],
  capper: ['Укупорочная машина', 15, 'food'],
  bottleCrate: ['Ящик бутылок', 15, 'food'],
  washer: ['Мойка овощей', 16, 'food'],
  cutter: ['Овощерезка', 16, 'food'],
  weigher: ['Весовой дозатор', 16, 'food'],
  bagger: ['Фасовочный автомат', 16, 'food'],
  labeler: ['Этикетировщик', 16, 'food'],
  sealer: ['Запайщик лотков', 16, 'food'],
  freezer: ['Камера заморозки', 16, 'food'],
  reefer: ['Рефрижератор', 16, 'food'],
  stove: ['Плита', 17, 'food'],
  fryer: ['Фритюрница', 17, 'food'],
  grill: ['Гриль', 17, 'food'],
  hood: ['Вытяжной зонт', 17, 'food'],
  sink: ['Мойка посуды', 17, 'food'],
  dishwasher: ['Посудомоечная машина', 17, 'food'],
  coffee: ['Кофемашина', 17, 'food'],
  buffet: ['Линия раздачи', 17, 'food'],
  shop: ['Магазин', 18, 'business'],
  shelf: ['Торговый стеллаж', 18, 'business'],
  cart: ['Тележка покупателя', 18, 'business'],
  selfCheckout: ['Касса самообслуживания', 18, 'business'],
  fridge: ['Холодильная витрина', 18, 'business'],
  locker: ['Постамат', 18, 'business'],
  pickup: ['Выдача заказов', 18, 'business'],
  vending: ['Вендинговый автомат', 18, 'business'],
  atm: ['Банкомат', 19, 'business'],
  teller: ['Банковское окно', 19, 'business'],
  vault: ['Сейф', 19, 'business'],
  cubicle: ['Кабина оператора', 19, 'business'],
  meeting: ['Переговорная', 19, 'business'],
  printer: ['Копир', 19, 'business'],
  ticket: ['Талонный автомат', 19, 'business'],
  turnstile: ['Турникет', 19, 'business'],
  ambulance: ['Скорая помощь', 20, 'business'],
  bed: ['Больничная койка', 20, 'business'],
  scanner: ['Томограф', 20, 'business'],
  dental: ['Кресло стоматолога', 20, 'business'],
  lab: ['Лабораторный стол', 20, 'business'],
  pharmacy: ['Аптечный шкаф', 20, 'business'],
  stretcher: ['Каталка', 20, 'business'],
  wheelchair: ['Инвалидная коляска', 20, 'business'],
  hotel: ['Гостиница', 21, 'business'],
  hotelBed: ['Гостиничный номер', 21, 'business'],
  barber: ['Парикмахерское кресло', 21, 'business'],
  laundry: ['Прачечная', 21, 'business'],
  cinema: ['Кинозал', 21, 'business'],
  gym: ['Беговая дорожка', 21, 'business'],
  classroom: ['Учебная аудитория', 21, 'business'],
  stage: ['Сцена с освещением', 21, 'business'],
  carLift: ['Автоподъёмник', 22, 'business'],
  washBay: ['Автомойка', 22, 'business'],
  tire: ['Шиномонтаж', 22, 'business'],
  evCharger: ['Зарядная станция', 22, 'business'],
  parking: ['Парковочное место', 22, 'business'],
  van: ['Курьерский фургон', 22, 'business'],
  scooter: ['Скутер доставки', 22, 'business'],
  bike: ['Велосипед', 22, 'business'],
  lathe: ['Токарный станок', 23, 'industry'],
  press: ['Гидравлический пресс', 23, 'industry'],
  drill: ['Сверлильный станок', 23, 'industry'],
  welder: ['Сварочный пост', 23, 'industry'],
  laser: ['Лазерный раскрой', 23, 'industry'],
  paint: ['Покрасочная камера', 23, 'industry'],
  workbench: ['Верстак', 23, 'industry'],
  bridgeCrane: ['Мостовой кран', 23, 'industry'],
  loom: ['Ткацкий станок', 24, 'industry'],
  sewing: ['Швейная машина', 24, 'industry'],
  fabric: ['Рулоны ткани', 24, 'industry'],
  garment: ['Вешало с одеждой', 24, 'industry'],
  saw: ['Циркулярная пила', 24, 'industry'],
  lumber: ['Штабель досок', 24, 'industry'],
  paper: ['Бумажная машина', 24, 'industry'],
  printing: ['Печатный станок', 24, 'industry'],
  printer3d: ['3D-принтер', 25, 'industry'],
  pcb: ['Плата электроники', 25, 'industry'],
  smt: ['Установщик компонентов', 25, 'industry'],
  tester: ['Испытательный стенд', 25, 'industry'],
  molder: ['Термопластавтомат', 25, 'industry'],
  wrapper: ['Палетообмотчик', 25, 'industry'],
  sorter: ['Сортировочная лента', 25, 'industry'],
  agv: ['Робот-тележка', 25, 'industry'],
  mixerTruck: ['Автобетоносмеситель', 26, 'industry'],
  blocks: ['Пачка кирпича', 26, 'industry'],
  cement: ['Бетоносмеситель', 26, 'industry'],
  scaffold: ['Леса', 26, 'industry'],
  skip: ['Бункер отходов', 26, 'industry'],
  baler: ['Пресс вторсырья', 26, 'industry'],
  recycle: ['Раздельный сбор', 26, 'industry'],
  pipeStack: ['Штабель труб', 26, 'industry'],
  plane: ['Самолёт', 27, 'industry'],
  runway: ['Взлётная полоса', 27, 'industry'],
  airportTower: ['Диспетчерская вышка', 27, 'industry'],
  luggage: ['Багажная тележка', 27, 'industry'],
  security: ['Досмотр багажа', 27, 'industry'],
  busStop: ['Остановка', 27, 'industry'],
  train: ['Локомотив', 27, 'industry'],
  platform: ['Перрон', 27, 'industry'],
} as const;

export type Kind = keyof typeof originalCatalog | EquipmentKind;
export const categories = [...originalCategories];
export const sectors = [
  'Базовая библиотека',
  'Нефть, газ и энергетика',
  'Технологические процессы',
  'Агропромышленный комплекс',
  'Пищевая промышленность',
  'Промышленное производство',
  'Логистика и стройка',
  'Бизнес, медицина и услуги',
  'Город и транспорт',
];
export const sectorForCategory = [5, 6, 8, 6, 7, 7, 3, 0, 1, 1, 1, 2, 2, 3, 4, 4, 4, 4, 7, 7, 7, 7, 7, 5, 5, 5, 6, 8];
const extendedCatalog = {} as Record<EquipmentKind, readonly [string, number, EquipmentPack, number]>;
export const collections: Record<string, Placement[]> = {};
// В подборке каждый ряд занимает отдельную полосу. Показатели назначает пользователь.
for (const pack of equipmentPacks) {
  let index = 0;
  equipmentGroups[pack].forEach(([name, labels], groupIndex) => {
    const category = categories.push(name) - 1;
    sectorForCategory.push(1 + equipmentPacks.indexOf(pack) * 2 + Math.floor(groupIndex / 10));
    collections[name] = labels.map((label, j): Placement => {
      const id: EquipmentKind = `${pack}${index}`;
      extendedCatalog[id] = [label, category, pack, index++];
      if (j < 4) return [id, (j - 1.5) * 3.94, -3.76];
      return [id, (((j - 4) % 3) - 1) * 4.84, j < 7 ? 0 : 3.76];
    });
  });
}
export const catalog = Object.assign({}, originalCatalog, extendedCatalog);
export const kinds = Object.keys(catalog) as Kind[];
export const demoLabels = { WAITING: 'В очереди', WORKING: 'В работе', TRANSIT: 'В пути', FINISHED: 'Готово' };
type Stage = keyof typeof demoLabels;
type Placement = [kind: Kind, x: number, z: number, stage?: Stage, turns?: number];
import { policyProblem, type Policy } from './operatingRules';
export interface Station {
  policy?: Policy;
  exponential?: boolean;
  noWait?: boolean;
  order: number;
  duration: number;
  channels: number;
  limit: number;
  spread?: number;
  transfer?: number;
  transferSpread?: number;
}
export interface Appearance {
  scale?: number;
  marker?: 'parcel' | 'person' | 'ball';
  markerScale?: number;
  queueSide?: 'front' | 'back' | 'left' | 'right';
  rowLength?: number;
  hideLabel?: boolean;
  showIds?: boolean;
}
export interface RouteLink {
  to: number;
  weight: number;
  output?: boolean;
}
export interface SceneItem {
  id: number;
  kind: Kind;
  x: number;
  z: number;
  turns: number;
  stage?: Stage;
  binding?: string;
  title?: string;
  station?: Station | null;
  observe?: number;
  appearance?: Appearance;
  links?: RouteLink[];
  start?: boolean;
  inlet?: number;
}

export function itemTitle(item: SceneItem) {
  return item.title?.trim() || catalog[item.kind][0] + ' №' + (item.id + 1);
}

const road: Placement[] = [-6, -2, 2, 6].map((x) => ['road', x, 4]);
const trees: Placement[] = [
  ['tree', -7, -4],
  ['tree', -7, -2.5],
  ['tree', 7, -4],
];
export const layouts: Record<string, Placement[]> = {
  'Заводская линия': [
    ...road,
    ...trees,
    ['factory', -3.8, -3.3],
    ['rack', 0.1, -3.7],
    ['warehouse', 4, -3.3],
    ['pallet', -6, 0.4],
    ['queue', -4, 0.4, 'WAITING'],
    ['machine', -1.6, 0.4, 'WORKING'],
    ['belt', 1.1, 0.4, 'TRANSIT'],
    ['robot', 3.6, 0.4],
    ['pallet', 5.7, 0.4, 'FINISHED'],
    ['gate', -6, 3.8, undefined, 1],
    ['truck', 1, 4],
    ['forklift', 6, 2.1, undefined, 2],
  ],
  Склад: [
    ...road,
    ...trees,
    ['warehouse', -4, -3],
    ['rack', 0, -3],
    ['rack', 3, -3],
    ['pallet', 6, -2],
    ['truck', -4, 4],
    ['buffer', -4, 1, 'WAITING'],
    ['forklift', -1, 1, 'WORKING'],
    ['belt', 2, 1, 'TRANSIT'],
    ['box', 5, 1, 'FINISHED'],
  ],
  АЗС: [
    ...road,
    ...trees,
    ['counter', -3, -3, 'FINISHED'],
    ['fuel', 0, -2],
    ['fuel', 3, -2],
    ['car', 0, -0.5, 'WORKING'],
    ['car', 3, -0.5],
    ['queue', -4, 1, 'WAITING'],
    ['bus', -3, 4],
    ['gate', 5, 1, 'TRANSIT', 1],
  ],
  'Морской порт': [
    ['pier', -3.8, 1],
    ['pier', 0, 1],
    ['pier', 3.8, 1],
    ['ship', 0, 1.9, 'TRANSIT'],
    ['crane', 0, -1.5, 'WORKING'],
    ['container', -4, -2, 'WAITING'],
    ['container', -4, -3.5],
    ['truck', 4, -2, 'FINISHED'],
  ],
  'Грузовая станция': [
    ...trees,
    ...[-6, -2, 2, 6].map((x): Placement => ['rails', x, 3]),
    ['wagon', -3.5, 3],
    ['wagon', 0, 3, 'TRANSIT'],
    ['wagon', 3.5, 3],
    ['crane', 0, -1, 'WORKING'],
    ['container', -4, -1, 'WAITING'],
    ['warehouse', 4, -2.5, 'FINISHED'],
  ],
  Поликлиника: [
    ...trees,
    ['hospital', 0, -3, 'FINISHED'],
    ['bench', -4, 0],
    ['bench', -4, 2],
    ['people', -4, 3.2, 'WAITING'],
    ['counter', 0, 1, 'WORKING'],
    ['people', 0, 2.3],
    ['control', 4, 1, 'TRANSIT'],
    ['car', 5, 4],
  ],
  Столовая: [
    ['counter', -4, -2, 'WORKING'],
    ['queue', -4, 1, 'WAITING'],
    ['people', -4, 3],
    ['cashier', 0, -2, 'TRANSIT'],
    ['people', 0, -0.5],
    ['table', 4, -2, 'FINISHED'],
    ['table', 4, 1],
    ['table', 1, 3],
    ['table', -1.5, 3],
  ],
  'Вычислительный центр': [
    ['antenna', -5, -2, 'TRANSIT'],
    ['buffer', -4, 1, 'WAITING'],
    ['server', -1, -2, 'WORKING'],
    ['server', 0.6, -2],
    ['server', 2.2, -2],
    ['server', 3.8, -2],
    ['terminal', 0, 2],
    ['terminal', 3, 2, 'FINISHED'],
  ],
  Агропарк: [
    ...road,
    ...trees,
    ['silo', -4, -3, 'WAITING'],
    ['silo', -1.5, -3],
    ['warehouse', 3, -3, 'FINISHED'],
    ['tractor', -3, 1, 'WORKING'],
    ['pallet', 3, 1],
    ['truck', 2, 4, 'TRANSIT'],
  ],
  Стройплощадка: [
    ...road,
    ...trees,
    ['towerCrane', 1, -2, 'WORKING'],
    ['container', -4, -2, 'WAITING'],
    ['pallet', 4, -2],
    ['box', 4, 1, 'FINISHED'],
    ['forklift', -3, 1],
    ['truck', -2, 4, 'TRANSIT'],
  ],
  'Система обслуживания': [
    ['entry', -6, 0],
    ['queue', -3.5, 0, 'WAITING'],
    ['split', -1, 0],
    ['control', 2, -1.7, 'WORKING'],
    ['buffer', 2, 1.7, 'TRANSIT'],
    ['exit', 5, 0, 'FINISHED'],
  ],
  Нефтепромысел: [
    ['derrick', -5.7, -3.5],
    ['pumpjack', -5.6, 0, 'WORKING'],
    ['wellhead', -1.75, 0, 'WAITING'],
    ['separator', -1.75, -3.5],
    ['oilPump', 1.95, 0],
    ['pipeline', 1.95, 3.75, 'TRANSIT'],
    ['valve', 5.7, 3.75],
    ['flare', 5.7, -3.5],
    ['tanker', -4.5, 3.75],
    ['oilTank', 2, -3.5, 'FINISHED'],
  ],
  'Нефтеперерабатывающий завод': [
    ['heater', -5.7, -3.5, 'WAITING'],
    ['distiller', -1.9, -3.5, 'WORKING'],
    ['exchanger', -5.7, 0],
    ['gasSphere', 2, -3.5],
    ['oilTank', 5.7, -3.5],
    ['loadingArm', 2, 0, 'TRANSIT'],
    ['tanker', 5.6, 0, 'FINISHED'],
    ['tankCar', 4.5, 3.5],
    ['pipeline', -1.95, 0],
    ['valve', -4.7, 3.5],
  ],
  Энергокомплекс: [
    ['windTurbine', -5.7, -3.6],
    ['coolingTower', -1.95, -3.6, 'WORKING'],
    ['powerTower', 1.95, -3.6],
    ['turbine', 5.7, -3.6],
    ['generator', -5.7, 0, 'WAITING'],
    ['transformer', -1.95, 0],
    ['battery', 1.95, 0, 'TRANSIT'],
    ['solarPanel', 5.7, 0, 'FINISHED'],
    ['tree', -4, 3.8],
    ['tree', 4, 3.8],
  ],
  'Химическое производство': [
    ['waterTower', -5.7, -3.6],
    ['reactor', -1.95, -3.6, 'WORKING'],
    ['boiler', 1.95, -3.6],
    ['clarifier', 5.7, -3.6],
    ['drums', -5.7, 0, 'WAITING'],
    ['compressor', -1.95, 0],
    ['filter', 1.95, 0, 'TRANSIT'],
    ['ibc', 5.7, 0, 'FINISHED'],
    ['forklift', -4, 3.8],
    ['pallet', 4, 3.8],
  ],
  'Карьер и металлургия': [
    ['excavator', -5.7, -3.6],
    ['hopper', -1.95, -3.6, 'WORKING'],
    ['furnace', 1.95, -3.6],
    ['rollingMill', 5.7, -3.6],
    ['dumpTruck', -5.7, 0, 'WAITING'],
    ['crusher', -1.95, 0],
    ['ladle', 1.95, 0, 'TRANSIT'],
    ['steelCoil', 5.7, 0, 'FINISHED'],
    ['truck', -4, 3.8],
    ['gate', 4, 3.8],
  ],
  Агрокомбинат: [
    ['greenhouse', -5.7, -3.6],
    ['barn', -1.95, -3.6, 'WORKING'],
    ['grainMill', 1.95, -3.6],
    ['milkTank', 5.7, -3.6],
    ['field', -5.7, 0, 'WAITING'],
    ['combine', -1.95, 0],
    ['grainCart', 1.95, 0, 'TRANSIT'],
    ['produceBin', 5.7, 0, 'FINISHED'],
    ['tractor', -4, 3.8],
    ['silo', 4, 3.8],
  ],
  Хлебозавод: [
    ['flourSacks', -5.7, -3.6, 'WAITING'],
    ['kneader', -1.95, -3.6, 'WORKING'],
    ['proofer', 1.95, -3.6],
    ['breadOven', 5.7, -3.6],
    ['divider', -5.7, 0, 'TRANSIT'],
    ['breadRack', -1.95, 0, 'FINISHED'],
    ['chocolate', 1.95, 0],
    ['cakes', 5.7, 0],
    ['van', -4, 3.8],
    ['pallet', 4, 3.8],
  ],
  'Молочный завод и напитки': [
    ['pasteurizer', -5.7, -3.6, 'WORKING'],
    ['cheeseVat', -1.95, -3.6],
    ['brewKettle', 1.95, -3.6],
    ['fermenter', 5.7, -3.6],
    ['cheeseRack', -5.7, 0],
    ['bottler', -1.95, 0, 'TRANSIT'],
    ['capper', 1.95, 0],
    ['bottleCrate', 5.7, 0, 'FINISHED'],
    ['milkTank', -4, 3.8, 'WAITING'],
    ['reefer', 4, 3.8],
  ],
  'Фасовка и холодовая цепь': [
    ['washer', -5.7, -3.6],
    ['cutter', -1.95, -3.6],
    ['weigher', 1.95, -3.6, 'WORKING'],
    ['freezer', 5.7, -3.6],
    ['bagger', -5.7, 0, 'TRANSIT'],
    ['sealer', -1.95, 0],
    ['labeler', 1.95, 0],
    ['reefer', 5.7, 0, 'FINISHED'],
    ['produceBin', -4, 3.8, 'WAITING'],
    ['pallet', 4, 3.8],
  ],
  'Кухня ресторана': [
    ['hood', -5.7, -3.6],
    ['sink', -1.95, -3.6, 'WORKING'],
    ['dishwasher', 1.95, -3.6],
    ['coffee', 5.7, -3.6],
    ['stove', -5.7, 0, 'WAITING'],
    ['fryer', -1.95, 0],
    ['grill', 1.95, 0, 'TRANSIT'],
    ['buffet', 5.7, 0, 'FINISHED'],
    ['table', -4, 3.8],
    ['table', 4, 3.8],
  ],
  'Супермаркет и выдача заказов': [
    ['shop', -5.7, -3.6],
    ['fridge', -1.95, -3.6, 'WORKING'],
    ['shelf', 1.95, -3.6],
    ['locker', 5.7, -3.6],
    ['cart', -5.7, 0, 'WAITING'],
    ['vending', -1.95, 0],
    ['selfCheckout', 1.95, 0, 'TRANSIT'],
    ['pickup', 5.7, 0, 'FINISHED'],
    ['people', -4, 3.8],
    ['van', 4, 3.8],
  ],
  'Банк и офис': [
    ['vault', -5.7, -3.6],
    ['meeting', -1.95, -3.6, 'WORKING'],
    ['cubicle', 1.95, -3.6],
    ['printer', 5.7, -3.6],
    ['ticket', -5.7, 0, 'WAITING'],
    ['teller', -1.95, 0],
    ['atm', 1.95, 0, 'TRANSIT'],
    ['turnstile', 5.7, 0, 'FINISHED'],
    ['bench', -4, 3.8],
    ['people', 4, 3.8],
  ],
  'Медицинский центр': [
    ['scanner', -5.7, -3.6],
    ['dental', -1.95, -3.6, 'WORKING'],
    ['lab', 1.95, -3.6],
    ['pharmacy', 5.7, -3.6],
    ['stretcher', -5.7, 0, 'WAITING'],
    ['bed', -1.95, 0],
    ['wheelchair', 1.95, 0, 'TRANSIT'],
    ['ambulance', 5.7, 0, 'FINISHED'],
    ['counter', -4, 3.8],
    ['bench', 4, 3.8],
  ],
  'Гостиничный комплекс': [
    ['hotel', -5.7, -3.6],
    ['hotelBed', -1.95, -3.6, 'WORKING'],
    ['gym', 1.95, -3.6],
    ['cinema', 5.7, -3.6],
    ['laundry', -5.7, 0, 'WAITING'],
    ['barber', -1.95, 0],
    ['classroom', 1.95, 0, 'TRANSIT'],
    ['stage', 5.7, 0, 'FINISHED'],
    ['counter', -4, 3.8],
    ['car', 4, 3.8],
  ],
  'Автосервис и доставка': [
    ['washBay', -5.7, -3.6],
    ['carLift', -1.95, -3.6, 'WORKING'],
    ['tire', 1.95, -3.6],
    ['evCharger', 5.7, -3.6],
    ['parking', -5.7, 0, 'WAITING'],
    ['van', -1.95, 0],
    ['scooter', 1.95, 0, 'TRANSIT'],
    ['bike', 5.7, 0, 'FINISHED'],
    ['car', -4, 3.8],
    ['gate', 4, 3.8],
  ],
  'Машиностроительный завод': [
    ['bridgeCrane', -5.7, -3.6],
    ['lathe', -1.95, -3.6, 'WORKING'],
    ['press', 1.95, -3.6],
    ['paint', 5.7, -3.6],
    ['workbench', -5.7, 0, 'WAITING'],
    ['drill', -1.95, 0],
    ['laser', 1.95, 0, 'TRANSIT'],
    ['welder', 5.7, 0, 'FINISHED'],
    ['steelCoil', -4, 3.8],
    ['forklift', 4, 3.8],
  ],
  'Производство потребительских товаров': [
    ['loom', -5.7, -3.6],
    ['sewing', -1.95, -3.6, 'WORKING'],
    ['paper', 1.95, -3.6],
    ['printing', 5.7, -3.6],
    ['fabric', -5.7, 0, 'WAITING'],
    ['garment', -1.95, 0],
    ['lumber', 1.95, 0, 'TRANSIT'],
    ['saw', 5.7, 0, 'FINISHED'],
    ['pallet', -4, 3.8],
    ['truck', 4, 3.8],
  ],
  'Электроника и упаковка': [
    ['printer3d', -5.7, -3.6],
    ['smt', -1.95, -3.6, 'WORKING'],
    ['tester', 1.95, -3.6],
    ['molder', 5.7, -3.6],
    ['pcb', -5.7, 0, 'WAITING'],
    ['agv', -1.95, 0],
    ['sorter', 1.95, 0, 'TRANSIT'],
    ['wrapper', 5.7, 0, 'FINISHED'],
    ['pallet', -4, 3.8],
    ['rack', 4, 3.8],
  ],
  'Стройка и вторсырьё': [
    ['scaffold', -5.7, -3.6],
    ['cement', -1.95, -3.6, 'WORKING'],
    ['baler', 1.95, -3.6],
    ['skip', 5.7, -3.6],
    ['blocks', -5.7, 0, 'WAITING'],
    ['mixerTruck', -1.95, 0],
    ['pipeStack', 1.95, 0, 'TRANSIT'],
    ['recycle', 5.7, 0, 'FINISHED'],
    ['forklift', -4, 3.8],
    ['truck', 4, 3.8],
  ],
  'Транспортный узел': [
    ['airportTower', -5.75, -3.9],
    ['plane', -1.85, -3.65, 'WORKING'],
    ['runway', 2.25, -3.65],
    ['security', 5.95, -3.65],
    ['luggage', -1.6, 0, 'WAITING'],
    ['busStop', -5.55, 0],
    ['train', 2.35, 0, 'TRANSIT'],
    ['platform', 5.95, 0, 'FINISHED'],
    ['bus', -5.45, 3.65],
    ['people', 1.95, 3.65],
  ],
  'Своя сцена': [],
};

export function initialItems(name: string): SceneItem[] {
  return (layouts[name] ?? collections[name]).map(([kind, x, z, stage, turns = 0], id) => ({ id, kind, x, z, stage, turns }));
}

export function supportHeight(item: SceneItem, items: SceneItem[]) {
  const support = item.kind === 'wagon' ? 'rails' : item.kind === 'ship' ? 'pier' : null;
  if (!support) return 0;
  return items.some((base) => {
    if (base.kind !== support) return false;
    const angle = (base.turns * Math.PI) / 2;
    const dx = item.x - base.x,
      dz = item.z - base.z;
    const x = dx * Math.cos(angle) - dz * Math.sin(angle);
    const z = dx * Math.sin(angle) + dz * Math.cos(angle);
    return support === 'rails' ? Math.abs(x) <= 2 && Math.abs(z) <= 0.78 : Math.abs(x) <= 1.9 && z >= 0.18 && z <= 1.3;
  })
    ? support === 'rails'
      ? 0.164
      : 0.13
    : 0;
}

function restoredAppearance(value: Appearance): Appearance {
  const between = (n: number | undefined, low: number, high: number) => (n !== undefined && Number.isFinite(n) && n >= low && n <= high ? n : undefined);
  return {
    scale: between(value.scale, 0.4, 2),
    markerScale: between(value.markerScale, 0.6, 1.6),
    marker: value.marker === 'person' || value.marker === 'ball' || value.marker === 'parcel' ? value.marker : undefined,
    queueSide:
      value.queueSide === 'back' || value.queueSide === 'left' || value.queueSide === 'right' || value.queueSide === 'front' ? value.queueSide : undefined,
    rowLength: Number.isInteger(value.rowLength) ? between(value.rowLength, 1, 8) : undefined,
    hideLabel: value.hideLabel === true,
    showIds: typeof value.showIds === 'boolean' ? value.showIds : undefined,
  };
}

export function readItems(key: string, name: string): SceneItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (
      Array.isArray(data) &&
      new Set(data.map((i) => i.id)).size === data.length &&
      data.every(
        (i) =>
          i &&
          kinds.includes(i.kind) &&
          Number.isSafeInteger(i.id) &&
          Number.isFinite(i.x) &&
          Number.isFinite(i.z) &&
          Number.isInteger(i.turns) &&
          (i.title === undefined || typeof i.title === 'string') &&
          (i.observe === undefined || Number.isSafeInteger(i.observe)) &&
          (i.stage === undefined || Object.hasOwn(demoLabels, i.stage)) &&
          (i.binding === undefined || typeof i.binding === 'string'),
      )
    )
      return data.map((item: SceneItem) => {
        const s = item.station;
        if (item.links !== undefined) {
          item.links = Array.isArray(item.links)
            ? item.links.filter(
                (edge) =>
                  edge &&
                  Number.isSafeInteger(edge.to) &&
                  Number.isSafeInteger(edge.weight) &&
                  edge.weight >= 1 &&
                  edge.weight <= 1000 &&
                  (!edge.output || edge.output === true),
              )
            : [];
        }
        if (item.start !== true) delete item.start;
        if (!Number.isSafeInteger(item.inlet)) delete item.inlet;
        if (item.appearance) item.appearance = restoredAppearance(item.appearance);
        if (!s) return item;
        const delay = (n: number | undefined) => (n !== undefined && Number.isFinite(n) && n >= 0.01 && n <= 100000 ? n : 0);
        const transfer = delay(s.transfer);
        return {
          ...item,
          station: {
            ...(s.policy && !policyProblem(s.policy) ? { policy: s.policy } : {}),
            ...(s.exponential === true ? { exponential: true } : {}),
            ...(s.noWait === true ? { noWait: true } : {}),
            order: Number.isSafeInteger(s.order) && s.order > 0 ? s.order : 1,
            channels: Number.isSafeInteger(s.channels) && s.channels > 0 && s.channels <= 1000 ? s.channels : 1,
            duration: Number.isFinite(s.duration) && s.duration >= 0.01 && s.duration <= 100000 ? s.duration : 5,
            limit: Number.isSafeInteger(s.limit) && s.limit >= 0 && s.limit <= 10000 ? s.limit : 0,
            spread: delay(s.spread) < s.duration ? delay(s.spread) : 0,
            transfer,
            transferSpread: delay(s.transferSpread) < transfer ? delay(s.transferSpread) : 0,
          },
        };
      });
  } catch {
    /* Хранилище браузера может быть недоступно. */
  }
  return initialItems(name);
}

export function newItem(items: SceneItem[], kind: Kind, reserved: number[] = []): SceneItem {
  let id = Math.max(-1, ...items.map((i) => i.id), ...reserved) + 1;
  if (!Number.isSafeInteger(id)) {
    const occupied = new Set([...items.map((item) => item.id), ...reserved]);
    id = 0;
    while (occupied.has(id)) id++;
  }
  const cells = Array.from({ length: 35 }, (_, i) => ({ x: ((i % 7) - 3) * 2, z: (Math.floor(i / 7) - 2) * 2 }));
  const distance = (x: number, z: number) => Math.min(...items.map((i) => Math.hypot(i.x - x, i.z - z)));
  cells.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  const place = cells.find((p) => distance(p.x, p.z) >= 2.5) ?? cells.sort((a, b) => distance(b.x, b.z) - distance(a.x, a.z))[0];
  return { id, kind, turns: 0, ...place };
}
