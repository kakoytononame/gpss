import type { ActiveDocument } from '../../../shared/types/teb';

export const DEFAULT_OPEN_DOCUMENTS: ActiveDocument[] = ['editor', 'scheme', 'start', 'model-text'];

export const DOCUMENT_TITLES: Record<ActiveDocument, string> = {
  editor: 'Редактор ТЭБа',
  scheme: 'Структурная схема',
  start: 'Стартовая страница',
  'model-text': 'Текст модели',
  'std-report': 'Стандартный отчёт',
  'model-log': 'Журнал моделирования',
  charts: 'Графики результатов',
  projects: 'Проекты',
  'model-state': 'Состояние модели',
  experiments: 'Эксперименты',
  'input-form': 'Форма ввода данных',
  'dynamic-form': 'Динамическая форма',
  results: 'Результаты моделирования',
  'final-report': 'Итоговый отчёт',
  queueing: 'Конструктор СМО',
  scene: '3D-сцена',
};

const DOCUMENT_STATUS_LABELS: Record<ActiveDocument, string> = {
  editor: 'редактор ТЭБа',
  scheme: 'структурная схема',
  start: 'стартовая страница',
  'model-text': 'текст модели',
  'std-report': 'стандартный отчёт',
  'model-log': 'журнал моделирования',
  charts: 'графики результатов',
  projects: 'управление проектами',
  'model-state': 'состояние модели',
  experiments: 'эксперименты',
  'input-form': 'форма ввода исходных данных',
  'dynamic-form': 'динамическая форма',
  results: 'результаты моделирования',
  'final-report': 'итоговый отчёт',
  queueing: 'конструктор систем массового обслуживания',
  scene: '3D-сцена',
};

/** Project explorer nodes that open a document other than the TEB editor. */
const NODE_DOCUMENTS: Record<string, ActiveDocument> = {
  scheme: 'scheme',
  'model-text': 'model-text',
  'std-report': 'std-report',
  'model-log': 'model-log',
  charts: 'charts',
  'project-home': 'start',
  projects: 'projects',
  'model-state': 'model-state',
  experiments: 'experiments',
  'input-form': 'input-form',
  'results-root': 'results',
  'final-report': 'final-report',
  queueing: 'queueing',
  scene: 'scene',
};

const DOCUMENT_NODES: Record<ActiveDocument, string> = {
  editor: 'library',
  scheme: 'scheme',
  'model-text': 'model-text',
  'std-report': 'std-report',
  'model-log': 'model-log',
  charts: 'charts',
  start: 'project-home',
  projects: 'project-home',
  'model-state': 'model-log',
  experiments: 'model-run',
  'input-form': 'input-form',
  'dynamic-form': 'input-form',
  results: 'results-root',
  'final-report': 'final-report',
  queueing: 'model-run',
  scene: 'model-run',
};

export function nodeToDocument(nodeId: string): ActiveDocument {
  return NODE_DOCUMENTS[nodeId] ?? 'editor';
}

export function nodeForDocument(documentId: ActiveDocument): string {
  return DOCUMENT_NODES[documentId];
}

export function documentLabel(documentId: ActiveDocument): string {
  return DOCUMENT_STATUS_LABELS[documentId];
}

export function withDocument(openDocuments: ActiveDocument[], documentId: ActiveDocument): ActiveDocument[] {
  return openDocuments.includes(documentId) ? openDocuments : [...openDocuments, documentId];
}
