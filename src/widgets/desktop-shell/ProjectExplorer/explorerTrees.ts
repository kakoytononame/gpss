import type { StudioProject, TebLibrary } from '../../../shared/types/project';
import type { SimulationResultSummary } from '../../../shared/types/result';
import type { ActiveDocument } from '../../../shared/types/teb';
import csProjectIcon from '../../../shared/assets/icons/gpss-native/csproject_16.png';
import entityIcon from '../../../shared/assets/icons/gpss-native/entity_16.png';
import folderIcon from '../../../shared/assets/icons/gpss-native/folder_16.png';
import folderOpenedIcon from '../../../shared/assets/icons/gpss-native/folderopened_16.png';
import formCollectionIcon from '../../../shared/assets/icons/gpss-native/formcollection_16.png';
import formIcon from '../../../shared/assets/icons/gpss-native/form_16.png';
import gpssLogicSwitchIcon from '../../../shared/assets/icons/gpss-native/gpsslogicswitch_16.png';
import gpssMatrixIcon from '../../../shared/assets/icons/gpss-native/gpssmatrix_16.png';
import gpssObjectTableIcon from '../../../shared/assets/icons/gpss-native/gpssobjstable_16.png';
import gpssQueueIcon from '../../../shared/assets/icons/gpss-native/gpssequ_16.png';
import gpssSaveValueIcon from '../../../shared/assets/icons/gpss-native/gpsssavevalue_16.png';
import modelTextIcon from '../../../shared/assets/icons/gpss-native/simmodeltext_16.png';
import projectModelsIcon from '../../../shared/assets/icons/gpss-native/simmodelscollection_16.png';
import schemeIcon from '../../../shared/assets/icons/gpss-native/simmodeldiagram_16.png';
import simModelCurrentIcon from '../../../shared/assets/icons/gpss-native/simmodelcur_16.png';
import simulationIcon from '../../../shared/assets/icons/gpss-native/simmodeltasks_16.png';
import timelineIcon from '../../../shared/assets/icons/gpss-native/timeline_16.png';
import stdJournalIcon from '../../../shared/assets/icons/gpss-native/stdjournal_16.png';
import resultsChartIcon from '../../../shared/assets/icons/gpss-native/formresults_16.png';
import stdReportIcon from '../../../shared/assets/icons/gpss-native/stdreport_16.png';
import simpleTebIcon from '../../../shared/assets/icons/gpss-native/simpleteb16.png';
import tebsLibraryCollectionIcon from '../../../shared/assets/icons/gpss-native/tebslibrarycollection_16.png';
import tebsLibraryIcon from '../../../shared/assets/icons/gpss-native/tebslibrary_16.png';
import { getGpssBlockIconShape } from '../../../shared/lib/gpssBlockShapes';
import { BASIC_TEB_SHAPES } from '../../../shared/lib/tebIconPaths';
import { projectNodeIconShape } from '../../../features/teb-editor/model/projectScheme';
import type { LibraryDropPayload } from '../../../shared/lib/libraryDrag';
import { groupResults, RESULT_KIND_LABELS } from '../../../features/teb-editor/model/simulationResults';

export interface TreeNode {
  id: string;
  label: string;
  icon?: string;
  iconAsset?: string;
  tebIconShape?: string;
  libraryItem?: LibraryDropPayload;
  documentId?: ActiveDocument;
  /** Model of the open project selected by this node. */
  modelIndex?: number;
  /** Form of the current model opened by this node (with {@link documentId}). */
  formIndex?: number;
  /** Saved simulation result opened by this node. */
  resultId?: string;
  children?: TreeNode[];
}

const standardGpssEntities = ['Устройство', 'Очередь', 'Многоканальное устройство', 'Логический ключ', 'Сохраняемая величина', 'Матрица'];

const standardAdditionalTebs = [
  'Внешняя анимация',
  'Генератор XN-потоков',
  'Начало события временной шкалы',
  'Событие временной шкалы',
  'Окончание события временной шкалы',
];

interface LibraryCategory {
  id: string;
  label: string;
  children: TreeNode[];
}

type IconAssetResolver = string | ((label: string, index: number) => string);

const gpssEntityIconAssets = [entityIcon, gpssQueueIcon, gpssObjectTableIcon, gpssLogicSwitchIcon, gpssSaveValueIcon, gpssMatrixIcon];

function createLibraryItems(prefix: string, labels: string[], iconAsset: IconAssetResolver = simpleTebIcon): TreeNode[] {
  return labels.map((label, index) => ({
    id: `${prefix}-${label.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, '-')}`,
    label,
    icon: 'library',
    iconAsset: typeof iconAsset === 'function' ? iconAsset(label, index) : iconAsset,
    tebIconShape: prefix.startsWith('standard-block') || prefix.startsWith('standard-additional') ? getGpssBlockIconShape(label) : undefined,
    documentId: 'editor',
  }));
}

function createLibraryFolder(id: string, label: string, children: TreeNode[]): TreeNode {
  return {
    id,
    label,
    icon: 'folder',
    iconAsset: folderOpenedIcon,
    children,
  };
}

const transactionCategories: LibraryCategory[] = [
  { id: 'generation', label: 'Генерация', children: createLibraryItems('standard-block-generation', ['GENERATE', 'SPLIT', 'Поток транзактов']) },
  {
    id: 'modification',
    label: 'Изменение',
    children: createLibraryItems('standard-block-modification', ['ADOPT', 'ASSIGN', 'COUNT', 'INDEX', 'MARK', 'PRIORITY', 'SELECT']),
  },
  { id: 'waiting', label: 'Ожидание', children: createLibraryItems('standard-block-waiting', ['ASSEMBLE', 'GATHER', 'MATCH']) },
  {
    id: 'movement',
    label: 'Перемещение',
    children: createLibraryItems('standard-block-movement', ['DISPLACE', 'EXECUTE', 'GATE', 'LOOP', 'TEST', 'TRANSFER']),
  },
  { id: 'removal', label: 'Удаление', children: createLibraryItems('standard-block-removal', ['TERMINATE']) },
];

const standardTebCategoryFolders: TreeNode[] = [
  createLibraryFolder(
    'standard-category-transactions',
    'Транзакты',
    transactionCategories.map((category) => createLibraryFolder(`standard-transactions-${category.id}`, category.label, category.children)),
  ),
  createLibraryFolder('standard-category-time-control', 'Управление временем', createLibraryItems('standard-block-time', ['ADVANCE', 'BUFFER'])),
  createLibraryFolder('standard-category-queues', 'Очереди', createLibraryItems('standard-block-queues', ['DEPART', 'QUEUE'])),
  createLibraryFolder('standard-category-user-lists', 'Списки пользователя', createLibraryItems('standard-block-user-lists', ['LINK', 'UNLINK'])),
  createLibraryFolder('standard-category-memory', 'Памяти', createLibraryItems('standard-block-memory', ['ENTER', 'LEAVE', 'SAVAIL', 'SUNAVAIL'])),
  createLibraryFolder(
    'standard-category-facilities',
    'Устройства',
    createLibraryItems('standard-block-facilities', ['FAVAIL', 'FUNAVAIL', 'PREEMPT', 'RELEASE', 'RETURN', 'SEIZE']),
  ),
  createLibraryFolder('standard-category-cells', 'Ячейки', createLibraryItems('standard-block-cells', ['SAVEVALUE'])),
  createLibraryFolder('standard-category-logic', 'Логические ключи', createLibraryItems('standard-block-logic', ['LOGIC'])),
  createLibraryFolder('standard-category-matrices', 'Матрицы', [
    ...createLibraryItems('standard-block-matrices', ['MSAVEVALUE']),
    ...createLibraryItems('standard-entity-matrix', ['Матрица'], gpssMatrixIcon),
  ]),
  createLibraryFolder('standard-category-groups', 'Группы', createLibraryItems('standard-block-groups', ['ALTER', 'EXAMINE', 'JOIN', 'REMOVE', 'SCAN'])),
  createLibraryFolder('standard-category-tables', 'Таблицы', createLibraryItems('standard-block-tables', ['TABULATE'])),
  createLibraryFolder('standard-category-files', 'Файлы', createLibraryItems('standard-block-files', ['CLOSE', 'OPEN', 'READ', 'SEEK', 'WRITE'])),
  createLibraryFolder('standard-category-calculations', 'Вычисления', createLibraryItems('standard-block-calculations', ['PLUS'])),
  createLibraryFolder('standard-category-trace', 'Трассировка', createLibraryItems('standard-block-trace', ['TRACE', 'UNTRACE'])),
  createLibraryFolder(
    'standard-category-external-animation',
    'Внешняя анимация',
    createLibraryItems('standard-additional-external-animation', ['API внешней анимации'], simpleTebIcon),
  ),
  createLibraryFolder(
    'standard-category-timeline',
    'Временная диаграмма',
    createLibraryItems('standard-additional-timeline', ['Завершение задачи', 'Начало задачи'], timelineIcon),
  ),
];

export const LIBRARIES_TREE: TreeNode[] = [
  {
    id: 'teb-libraries-root',
    label: 'Библиотеки ТЭБов',
    icon: 'library',
    iconAsset: tebsLibraryCollectionIcon,
    children: [
      {
        id: 'standard-libraries',
        label: 'Стандартные',
        icon: 'folder',
        iconAsset: folderOpenedIcon,
        children: [
          {
            id: 'standard-mining-library',
            label: 'Горнодобывающее пр-во',
            icon: 'library',
            iconAsset: tebsLibraryIcon,
            children: [{ id: 'standard-mine-field-block', label: 'Блок шахтного поля', icon: 'library', iconAsset: simpleTebIcon, documentId: 'editor' }],
          },
          {
            id: 'standard-tebs',
            label: 'Стандартные ТЭБы',
            icon: 'library',
            iconAsset: tebsLibraryIcon,
            children: [
              ...standardTebCategoryFolders,
              createLibraryFolder(
                'standard-gpss-entities',
                'Объекты GPSS',
                createLibraryItems('standard-entity', standardGpssEntities, (_label, index) => gpssEntityIconAssets[index] ?? entityIcon),
              ),
              createLibraryFolder('standard-gpss-additional', 'Дополнительные ТЭБы', createLibraryItems('standard-additional', standardAdditionalTebs)),
            ],
          },
        ],
      },
      {
        id: 'current-project-library',
        label: 'Текущий проект',
        icon: 'folder',
        iconAsset: folderOpenedIcon,
        children: [
          {
            id: 'project-tebs-library',
            label: 'Библиотека ТЭБов',
            icon: 'library',
            iconAsset: tebsLibraryIcon,
            children: [
              { id: 'project-transactions', label: 'Транзакты', icon: 'folder', iconAsset: folderOpenedIcon },
              { id: 'project-canteen-library', label: 'Столовая', icon: 'folder', iconAsset: folderIcon },
            ],
          },
        ],
      },
      {
        id: 'user-libraries',
        label: 'Пользовательские',
        icon: 'folder',
        iconAsset: folderOpenedIcon,
        children: [
          {
            id: 'user-mining-library',
            label: 'Горнодобывающее пр-во',
            icon: 'library',
            iconAsset: tebsLibraryIcon,
            children: [{ id: 'mine-field-block', label: 'Блок шахтного поля', icon: 'library', iconAsset: simpleTebIcon, documentId: 'editor' }],
          },
        ],
      },
    ],
  },
];

export function buildResultsTree(savedResults: SimulationResultSummary[]): TreeNode {
  const grouped = groupResults(savedResults);
  return {
    id: 'results-root',
    label: 'Результаты моделирования',
    icon: 'run',
    iconAsset: resultsChartIcon,
    documentId: 'results',
    children: (['single', 'series'] as const).map((kind) => ({
      id: `results-${kind}`,
      label: RESULT_KIND_LABELS[kind],
      icon: 'folder',
      iconAsset: folderIcon,
      documentId: 'results',
      children: grouped[kind].map((result) => ({
        id: `result-${result.Id}`,
        label: result.Name,
        icon: kind === 'single' ? 'table' : 'run',
        iconAsset: kind === 'single' ? stdReportIcon : simulationIcon,
        documentId: 'results',
        resultId: result.Id,
      })),
    })),
  };
}

export const PROJECT_TREE: TreeNode[] = [
  {
    id: 'project-home',
    label: 'Столовая',
    icon: 'none',
    documentId: 'start',
    children: [
      {
        id: 'models-root',
        label: 'Модели',
        icon: 'model',
        iconAsset: projectModelsIcon,
        children: [
          {
            id: 'current-model',
            label: 'Столовая (текущая модель)',
            icon: 'model',
            iconAsset: simModelCurrentIcon,
            children: [
              { id: 'scheme', label: 'Структурная схема', icon: 'scheme', iconAsset: schemeIcon, documentId: 'scheme' },
              { id: 'model-text', label: 'Текст модели', icon: 'text', iconAsset: modelTextIcon, documentId: 'model-text' },
              { id: 'data-files', label: 'Файлы с данными', icon: 'folder', iconAsset: folderIcon },
            ],
          },
          {
            id: 'model-run',
            label: 'Моделирование от 10.08.2018 10:59',
            icon: 'run',
            iconAsset: simulationIcon,
            children: [
              { id: 'std-report', label: 'Стандартный отчёт', icon: 'table', iconAsset: stdReportIcon, documentId: 'std-report' },
              { id: 'model-log', label: 'Журнал моделирования', icon: 'text', iconAsset: stdJournalIcon, documentId: 'model-log' },
              { id: 'charts', label: 'Графики результатов', icon: 'table', iconAsset: resultsChartIcon, documentId: 'charts' },
            ],
          },
          {
            id: 'forms-root',
            label: 'Формы',
            icon: 'form',
            iconAsset: formCollectionIcon,
            children: [
              {
                id: 'forms-canteen',
                label: 'Столовая',
                icon: 'form',
                iconAsset: formIcon,
                children: [
                  { id: 'input-form', label: 'Форма ввода данных', icon: 'form', iconAsset: formIcon },
                  { id: 'report-templates', label: 'Шаблоны отчётов', icon: 'form', iconAsset: formCollectionIcon },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'libraries-root',
        label: 'Библиотеки ТЭБов проекта',
        icon: 'library',
        iconAsset: tebsLibraryCollectionIcon,
        children: [{ id: 'library', label: 'Библиотека ТЭБов', icon: 'library', iconAsset: tebsLibraryIcon }],
      },
      { id: 'csharp-libraries', label: 'Библиотеки C#', icon: 'code', iconAsset: csProjectIcon },
    ],
  },
];

/**
 * "Текущий проект" tree of an open simulation project: its models (the current one with scheme, text,
 * results and forms) and TEB libraries. Document nodes keep the ids of {@link PROJECT_TREE}.
 */
export function buildProjectTree(project: StudioProject, modelIndex: number, hasResults: boolean, savedResults: SimulationResultSummary[] = []): TreeNode[] {
  const models = project.Models.map<TreeNode>((model, index) => {
    if (index !== modelIndex) {
      return { id: `project-model-${index}`, label: model.Name, icon: 'model', iconAsset: simModelCurrentIcon, modelIndex: index };
    }

    const children: TreeNode[] = [
      ...(model.Scheme ? [{ id: 'scheme', label: 'Структурная схема', icon: 'scheme', iconAsset: schemeIcon, documentId: 'scheme' as const }] : []),
      { id: 'model-text', label: 'Текст модели', icon: 'text', iconAsset: modelTextIcon, documentId: 'model-text' },
    ];
    return { id: 'current-model', label: `${model.Name} (текущая модель)`, icon: 'model', iconAsset: simModelCurrentIcon, children };
  });

  const current = project.Models[modelIndex];
  const results: TreeNode[] = hasResults
    ? [
        {
          id: 'model-run',
          label: 'Моделирование',
          icon: 'run',
          iconAsset: simulationIcon,
          children: [
            { id: 'std-report', label: 'Стандартный отчёт', icon: 'table', iconAsset: stdReportIcon, documentId: 'std-report' },
            { id: 'model-log', label: 'Журнал моделирования', icon: 'text', iconAsset: stdJournalIcon, documentId: 'model-log' },
            { id: 'charts', label: 'Графики результатов', icon: 'table', iconAsset: resultsChartIcon, documentId: 'charts' },
          ],
        },
      ]
    : [];
  const userForms = current?.UserForms ?? [];
  const forms: TreeNode[] = (current?.Forms ?? []).map((form, index) => {
    const formIndex = userForms.findIndex((item) => item.Name === form);
    if (formIndex < 0) {
      return { id: `project-form-${index}`, label: form, icon: 'form', iconAsset: formIcon };
    }

    return {
      id: `project-form-${index}`,
      label: form,
      icon: 'form',
      iconAsset: formIcon,
      formIndex,
      documentId: 'input-form',
      children: [
        { id: `project-form-${index}-input`, label: 'Форма ввода данных', icon: 'form', iconAsset: formIcon, formIndex, documentId: 'input-form' },
        ...(userForms[formIndex].DynamicForm
          ? [
              {
                id: `project-form-${index}-dynamic`,
                label: 'Динамическая форма',
                icon: 'form',
                iconAsset: formIcon,
                formIndex,
                documentId: 'dynamic-form' as const,
              },
            ]
          : []),
      ],
    };
  });

  return [
    {
      id: 'project-home',
      label: project.Name,
      icon: 'none',
      documentId: 'projects',
      children: [
        { id: 'models-root', label: 'Модели', icon: 'model', iconAsset: projectModelsIcon, children: [...models, ...results] },
        ...(forms.length > 0 ? [{ id: 'forms-root', label: 'Формы', icon: 'form', iconAsset: formCollectionIcon, children: forms }] : []),
        buildResultsTree(savedResults),
        { id: 'final-report', label: 'Итоговый отчёт', icon: 'table', iconAsset: stdReportIcon, documentId: 'final-report' },
        {
          id: 'libraries-root',
          label: 'Библиотеки ТЭБов проекта',
          icon: 'library',
          iconAsset: tebsLibraryCollectionIcon,
          children: projectLibraryFolders(project.Libraries),
        },
      ],
    },
  ];
}

/** Library items that can be dragged onto the structural scheme and open the TEB editor. */
export function isLibraryItem(nodeId: string): boolean {
  return (
    nodeId.startsWith('standard-block-') ||
    nodeId.startsWith('standard-entity-') ||
    nodeId.startsWith('standard-additional-') ||
    nodeId === 'mine-field-block' ||
    nodeId === 'standard-mine-field-block'
  );
}

export function isGpssEntityItem(nodeId: string): boolean {
  return nodeId.startsWith('standard-entity-');
}

export function getLibraryDropPayload(node: TreeNode): LibraryDropPayload | null {
  if (node.libraryItem) return node.libraryItem;
  if (!isLibraryItem(node.id)) {
    return null;
  }

  const isEntity = isGpssEntityItem(node.id);
  return {
    id: node.id,
    label: node.label,
    icon: node.iconAsset,
    iconShape: node.tebIconShape ?? (isEntity ? undefined : 'rect'),
    kind: isEntity ? 'entity' : 'block',
  };
}

interface LibraryCatalogEntry {
  item: LibraryDropPayload;
  category: string;
}

function collectLibraryItems(nodes: TreeNode[], path: string[] = []): LibraryCatalogEntry[] {
  return nodes.flatMap((node) => {
    const item = getLibraryDropPayload(node);
    if (item) {
      return [{ item, category: path.join(' › ') }];
    }

    return collectLibraryItems(node.children ?? [], [...path, node.label]);
  });
}

export const LIBRARY_CATALOG = collectLibraryItems(LIBRARIES_TREE.flatMap((node) => node.children ?? []));

export function projectTemplateIcon(template: TebLibrary['Classes'][number]['Template']): Pick<LibraryDropPayload, 'icon' | 'iconShape' | 'imageUrl'> {
  if (template.Shape && (BASIC_TEB_SHAPES.includes(template.Shape) || getGpssBlockIconShape(template.Shape) !== 'rect')) {
    return { iconShape: template.Shape };
  }
  if (template.ImageUrl) return { imageUrl: template.ImageUrl };
  const original = LIBRARY_CATALOG.find(({ item }) => item.id === template.LibraryItemId)?.item;
  if (original) return { iconShape: original.iconShape && original.iconShape !== 'rect' ? original.iconShape : original.label, icon: original.icon };
  const defaultIcon = template.Kind === 'composite' ? 'composite' : template.Kind === 'data' ? 'ТЭБ с данными' : 'block';
  return { iconShape: projectNodeIconShape(template) || defaultIcon };
}

function projectLibraryFolders(libraries: TebLibrary[]): TreeNode[] {
  return libraries.map((library) => {
    const root: TreeNode = { id: `project-library-${encodeURIComponent(library.Id)}`, label: library.Name, iconAsset: tebsLibraryIcon, children: [] };
    for (const { Category, Template: template } of library.Classes) {
      let folder = root;
      for (const part of Category.split(/[\\/]/).filter(Boolean)) {
        const id = `${folder.id}/${encodeURIComponent(part)}`;
        let next = folder.children!.find((child) => child.id === id);
        if (!next) {
          next = createLibraryFolder(id, part, []);
          folder.children!.push(next);
        }
        folder = next;
      }
      const id = `project-library-class/${encodeURIComponent(library.Id)}/${encodeURIComponent(template.ClassId)}`;
      folder.children!.push({
        id,
        label: template.Header,
        libraryItem: {
          id,
          label: template.Header,
          kind: template.Kind === 'data' ? 'entity' : 'block',
          ...projectTemplateIcon(template),
          projectClass: { libraryId: library.Id, classId: template.ClassId },
        },
      });
    }
    return root;
  });
}

export function projectLibraryCatalog(libraries: TebLibrary[]) {
  return [...collectLibraryItems(projectLibraryFolders(libraries)), ...LIBRARY_CATALOG];
}

export function buildLibrariesTree(libraries: TebLibrary[]): TreeNode[] {
  return LIBRARIES_TREE.map((root) => ({
    ...root,
    children: root.children?.map((folder) => (folder.id === 'current-project-library' ? { ...folder, children: projectLibraryFolders(libraries) } : folder)),
  }));
}

/**
 * Keeps nodes whose label matches the query, together with their ancestors.
 */
export function filterTree(nodes: TreeNode[], query: string): TreeNode[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return nodes;
  }

  return nodes.flatMap((node) => {
    const children = filterTree(node.children ?? [], normalizedQuery);
    const isMatch = node.label.toLowerCase().includes(normalizedQuery);
    return isMatch || children.length ? [{ ...node, children }] : [];
  });
}
