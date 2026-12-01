import type { LibraryDropPayload } from '../../../shared/lib/libraryDrag';
import type { StudioProject, TebScheme } from '../../../shared/types/project';

const descriptions: Record<string, string> = {
  ADOPT: 'Меняет семейство транзакта.',
  ADVANCE: 'Задерживает транзакт на заданное модельное время.',
  ALTER: 'Изменяет атрибуты членов группы.',
  ASSEMBLE: 'Объединяет транзакты одного семейства.',
  ASSIGN: 'Записывает значение в параметр транзакта.',
  BUFFER: 'Передаёт управление другим транзактам текущего времени.',
  CLOSE: 'Закрывает канал файла.',
  COUNT: 'Считает объекты, удовлетворяющие условию.',
  DEPART: 'Уменьшает содержимое очереди.',
  DISPLACE: 'Перемещает другой транзакт к заданному блоку.',
  ENTER: 'Занимает единицы многоканального устройства.',
  EXAMINE: 'Проверяет принадлежность к группе.',
  EXECUTE: 'Выполняет действие указанного блока.',
  FAVAIL: 'Возвращает устройство в доступное состояние.',
  FUNAVAIL: 'Делает устройство недоступным.',
  GATE: 'Проверяет состояние объекта перед переходом.',
  GATHER: 'Ожидает заданное число транзактов одного семейства.',
  GENERATE: 'Создаёт поток транзактов.',
  INDEX: 'Вычисляет индекс и записывает его в параметр.',
  JOIN: 'Включает объект в группу.',
  LEAVE: 'Освобождает единицы многоканального устройства.',
  LINK: 'Помещает транзакт в пользовательский список.',
  LOGIC: 'Изменяет состояние логического ключа.',
  LOOP: 'Повторяет участок модели по счётчику.',
  MARK: 'Запоминает текущее модельное время.',
  MATCH: 'Синхронизирует транзакты одного семейства в паре блоков.',
  MSAVEVALUE: 'Записывает значение в ячейку матрицы.',
  OPEN: 'Открывает канал файла.',
  PLUS: 'Вызывает процедуру PLUS.',
  PREEMPT: 'Занимает устройство с прерыванием обслуживания.',
  PRIORITY: 'Изменяет приоритет транзакта.',
  QUEUE: 'Увеличивает содержимое очереди и начинает учёт ожидания.',
  READ: 'Читает данные из канала файла.',
  RELEASE: 'Освобождает занятое устройство.',
  REMOVE: 'Исключает объект из группы.',
  RETURN: 'Освобождает устройство после прерывания.',
  SAVAIL: 'Возвращает доступ к многоканальному устройству.',
  SAVEVALUE: 'Записывает значение в сохраняемую ячейку.',
  SCAN: 'Ищет члена группы по условию.',
  SEEK: 'Меняет позицию чтения или записи в файле.',
  SEIZE: 'Занимает устройство и ожидает, пока оно освободится.',
  SELECT: 'Выбирает объект по заданному условию.',
  SPLIT: 'Создаёт копии активного транзакта.',
  SUNAVAIL: 'Закрывает доступ к многоканальному устройству.',
  TABULATE: 'Добавляет наблюдение в статистическую таблицу.',
  TERMINATE: 'Удаляет транзакт и при необходимости уменьшает счётчик завершения.',
  TEST: 'Сравнивает два выражения и определяет переход.',
  TRACE: 'Включает трассировку транзакта.',
  TRANSFER: 'Направляет транзакт по выбранному маршруту.',
  UNLINK: 'Извлекает транзакты из пользовательского списка.',
  UNTRACE: 'Выключает трассировку транзакта.',
  WRITE: 'Записывает данные в канал файла.',
};

export function libraryDetails(item: LibraryDropPayload, project: StudioProject | null) {
  const ref = item.projectClass;
  const template =
    ref && project?.Libraries.find((library) => library.Id === ref.libraryId)?.Classes.find(({ Template }) => Template.ClassId === ref.classId)?.Template;
  const implicit = !ref && item.kind === 'block';
  return {
    description: template?.Description || descriptions[item.label] || (item.kind === 'entity' ? 'Объект данных модели.' : 'Описание типа не задано.'),
    inputs: template?.Inputs.map((port) => port.Label || port.Description || `Вход ${port.Id}`) ?? (implicit ? ['Первый блок модели'] : []),
    outputs: template?.Outputs.map((port) => port.Label || port.Description || `Выход ${port.Id}`) ?? (implicit ? ['Последний блок модели'] : []),
    parameters: template?.Parameters.map((p) => `${p.Header || p.NameInModel} = ${p.DefaultValue ?? p.Value ?? 'не задано'}`) ?? [],
  };
}

export function libraryInstances(project: StudioProject, item: LibraryDropPayload) {
  const result: { modelIndex: number; path: string[]; id: string; label: string }[] = [];
  function visit(level: TebScheme, modelIndex: number, path: string[], names: string[]) {
    for (const node of level.Nodes) {
      const label = node.NameInModel && node.NameInModel !== node.Header ? `${node.Header} (${node.NameInModel})` : node.Header;
      const labels = [...names, label];
      if (item.projectClass ? node.LibraryId === item.projectClass.libraryId && node.ClassId === item.projectClass.classId : node.LibraryItemId === item.id) {
        result.push({ modelIndex, path, id: node.Id, label: labels.join(' › ') });
      }
      if (node.Child) visit(node.Child, modelIndex, [...path, node.Id], labels);
    }
  }
  project.Models.forEach((model, index) => {
    if (model.Scheme) visit(model.Scheme, index, [], [model.Name]);
  });
  return result;
}

export function readFavorites(key: string): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(stored) ? stored.filter((entry) => typeof entry === 'string') : [];
  } catch {
    return [];
  }
}
