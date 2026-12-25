import { catalog, categories, kinds, sectors, sectorForCategory, type Kind } from './catalog';

const synonyms: Record<string, string> = {
  Нефтедобыча: 'нефть газ нефтянка добыча скважина',
  'НПЗ и нефтебаза': 'нефть газ нефтянка переработка',
  'Бурение и освоение': 'нефть газ скважина нефтянка',
  'Подготовка нефти': 'нефть газ нефтянка',
  'Газ и СПГ': 'газовая промышленность газопровод',
  Нефтепереработка: 'нефть нефтянка нпз',
  'Трубопроводная арматура': 'нефть газ задвижки трубы',
  'Пекарня и кондитерская': 'хлеб выпечка',
  'Молоко и напитки': 'молочный завод сыр',
  'Фасовка и холод': 'холодильник упаковка',
  'Общепит и кухня': 'кафе ресторан столовая',
  'Ресторан и фастфуд': 'кафе столовая',
  'Узлы имитационной модели': 'смо gpss транзакт заявки очередь обслуживание',
  'Поток заявок': 'смо gpss транзакт',
  'Банк, офис и связь': 'финансы',
  'Медицина и аптека': 'клиника медцентр',
  'Диагностика и лечение': 'медицина больница клиника',
  'Приём пациентов': 'медицина больница клиника',
  'Аптека и фармпроизводство': 'медицина лекарства',
  'Пассажирский транспорт': 'вокзал метро поезд',
  'Сортировка посылок': 'почта доставка склад',
  'Внутрискладская техника': 'склад доставка погрузка',
  'Конвейерные модули': 'конвейер склад',
  'Складские системы': 'склад стеллажи',
  Автозавод: 'автомобили автосборка',
  'Продуктовый магазин': 'супермаркет продукты',
  'Текстиль и обувь': 'швейное производство одежда',
};

function normalize(text: string) {
  return text.toLowerCase().replaceAll('ё', 'е').replace(/[-,]/g, ' ').trim();
}

const entries = kinds.map((kind) => {
  const [label, group] = catalog[kind];
  const title = categories[group];
  const sector = sectorForCategory[group];
  const extra = sector === 3 || sector === 4 ? 'еда пищевое производство продукты' : sector === 5 ? 'завод производство' : sector === 6 ? 'логистика' : '';
  return { kind, group, sector, words: normalize([label, title, extra, synonyms[title], kind].join(' ')) };
});

export function searchEquipment(query: string, sector = -1, category = -1): Kind[] {
  const phrase = normalize(query);
  const tokens = phrase.split(/\s+/);
  return entries
    .filter(
      (item) =>
        (sector < 0 || sector === item.sector) &&
        (category < 0 || category === item.group) &&
        (normalize(sectors[item.sector]).includes(phrase) || tokens.every((term) => item.words.includes(term))),
    )
    .map((item) => item.kind);
}
