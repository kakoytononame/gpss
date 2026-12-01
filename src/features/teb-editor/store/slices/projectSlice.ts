import type { StateCreator } from 'zustand';
import { createProjectApi } from '../../../../shared/api/projectApi';
import type { GenerationMessage, StudioProject } from '../../../../shared/types/project';
import type { IssueItem, IssueType } from '../../../../shared/types/teb';
import { withDocument } from '../../model/documents';
import { instantiateLibraryTemplate } from '../../model/tebLibraries';
import { latestCanvasDraft, latestDraft, removeDraft, writeDraft } from '../../model/projectDrafts';
import { readWorkspaceSnapshot } from '../../../../shared/lib/storage';
import { initialSchemeState } from './schemeSlice';
import { rememberProject } from '../../model/projectHistory';
import { normalizeProjectLibraries } from '../../../../shared/lib/libraryIdentity';
import {
  applyDocumentToNode,
  applySchemeView,
  libraryInstanceInScheme,
  projectNodeIconShape,
  replaceSchemeAtPath,
  schemeAtPath,
  tebNodeToDocument,
  toSchemeView,
} from '../../model/projectScheme';
import { createHistory, historyAwareState, safeTabForDocument, syncFailureMessage } from '../helpers';
import { sourceSelection } from '../generationSources';
import { resetSimulationContext, schemeContentKey } from '../schemeReport';
import { initialResultState } from './resultSlice';
import type { ProjectSliceActions, ProjectSliceState, TebEditorStore } from '../types';

const GENERATION_ISSUE_PREFIX = 'gen-';

const SEVERITY_TYPES: Record<GenerationMessage['Severity'], IssueType> = {
  error: 'error',
  warning: 'warning',
  info: 'info',
};

export const initialProjectState: ProjectSliceState = {
  pendingProjectDraft: null,
  pendingCanvasDraft: null,
  projects: [],
  projectsLoading: false,
  project: null,
  projectModelIndex: 0,
  schemePath: [],
  projectDirty: false,
  projectBusy: false,
  generation: null,
  generationIssueId: null,
  modelTextTarget: null,
  modelTextSourceReturn: null,
  generatedSchemeKey: null,
  editingNode: null,
  projectFormIndex: 0,
};

function currentModelIndex(project: StudioProject): number {
  const current = project.Models.findIndex((model) => model.IsCurrent);
  return current >= 0 ? current : 0;
}

function generationIssues(messages: GenerationMessage[], modelName: string, modelIndex: number): IssueItem[] {
  return messages.map((message, index) => ({
    id: `${GENERATION_ISSUE_PREFIX}${index}`,
    type: SEVERITY_TYPES[message.Severity] ?? 'info',
    description: message.Message,
    library: modelName,
    className: 'Генератор модели',
    instance: message.Teb ?? (message.Source?.LinkId ? 'Связь' : 'Модель'),
    documentId: message.Source || !message.Line ? 'scheme' : 'model-text',
    sourceNodeId: message.NodeId ?? undefined,
    source: message.Source ?? undefined,
    generationModelIndex: modelIndex,
    line: message.Line ?? undefined,
  }));
}

/**
 * Simulation projects in the GPSS Studio format: import, storage on the server, the structural scheme
 * of the selected model (with navigation into composite TEBs), editing TEBs and model generation.
 */
export const createProjectSlice: StateCreator<TebEditorStore, [], [], ProjectSliceState & ProjectSliceActions> = (set, get) => {
  const api = () => createProjectApi(get().apiBaseUrl);

  const fail = (error: unknown, prefix: string) =>
    set({
      projectBusy: false,
      projectsLoading: false,
      syncStatus: 'offline',
      syncMessage: `${prefix}: ${error instanceof Error ? error.message : syncFailureMessage(error)}`,
    });

  /** Shows the scheme level at the current path in the structural scheme document. */
  const showSchemeLevel = (project: StudioProject, modelIndex: number, path: string[]) => {
    const scheme = schemeAtPath(project.Models[modelIndex], path);
    const view = scheme ? toSchemeView(scheme) : { nodes: [], links: [] };
    set({ schemeNodes: view.nodes, schemeLinks: view.links, schemeSelection: null, schemeFocus: null, schemePath: path, projectModelIndex: modelIndex });
  };

  /** `keepLayout` leaves the open documents as they are (workspace restore). */
  const openLoadedProject = (project: StudioProject, message: string, keepLayout = false) => {
    const apiUrl = get().apiBaseUrl;
    if (!keepLayout) rememberProject(apiUrl, project.Id, project.Name);
    project = normalizeProjectLibraries(project);
    const modelIndex = currentModelIndex(project);
    const model = project.Models[modelIndex];
    const preferred = model?.Scheme ? 'scheme' : 'model-text';
    set((state) => ({
      ...resetSimulationContext(state),
      project,
      projectDirty: false,
      pendingProjectDraft: latestDraft(apiUrl, project.Id),
      pendingCanvasDraft: null,
      linkInsertionHistory: [],
      projectBusy: false,
      generation: null,
      generationIssueId: null,
      modelTextTarget: null,
      modelTextSourceReturn: null,
      issues: state.issues.filter((issue) => issue.generationModelIndex === undefined),
      generatedSchemeKey: null,
      editingNode: null,
      projectFormIndex: 0,
      simulationMonitoring: null,
      simulationStartCount: 1,
      modelText: model?.ModelText ?? state.modelText,
      simulationReport: null,
      ...initialResultState,
      openDocuments: keepLayout ? state.openDocuments : withDocument(state.openDocuments, preferred),
      activeDocument: keepLayout ? state.activeDocument : preferred,
      syncStatus: project.ImportNotes.length > 0 ? 'warning' : 'saved',
      syncMessage: project.ImportNotes.length > 0 ? `${message} Замечаний импорта: ${project.ImportNotes.length}.` : message,
    }));
    showSchemeLevel(project, modelIndex, []);
    void get().loadResults();
  };

  return {
    ...initialProjectState,

    resolveProjectDraft(restore) {
      const { project, pendingProjectDraft: draft, apiBaseUrl } = get();
      if (!draft || draft.project.Id !== project?.Id) return;
      if (!restore) {
        removeDraft(apiBaseUrl, project.Id, draft);
        set({ pendingProjectDraft: null, syncMessage: 'Открыта серверная версия проекта.' });
        return;
      }
      const restored = normalizeProjectLibraries(draft.project);
      showSchemeLevel(restored, draft.modelIndex, draft.path);
      set((state) => ({
        ...resetSimulationContext(state),
        pendingProjectDraft: null,
        project: restored,
        projectDirty: true,
        generation: null,
        generatedSchemeKey: null,
        generationIssueId: null,
        modelTextTarget: null,
        modelTextSourceReturn: null,
        issues: state.issues.filter((issue) => issue.generationModelIndex === undefined),
        editingNode: null,
        modelText: restored.Models[draft.modelIndex].ModelText ?? '',
        activeDocument: 'scheme',
        openDocuments: withDocument(state.openDocuments, 'scheme'),
        syncMessage: 'Черновик восстановлен. Сохраните проект, чтобы записать его на сервер.',
      }));
      if (writeDraft(get())) removeDraft(apiBaseUrl, project.Id, draft, true);
    },

    setProjectLibraries(libraries) {
      const { project } = get();
      if (project) set({ project: { ...project, Libraries: libraries }, projectDirty: true });
    },

    insertProjectLibraryBlock(libraryId, classId, position) {
      get().flushSchemeToProject();
      const { project, projectModelIndex, schemePath } = get();
      const model = project?.Models[projectModelIndex];
      const scheme = schemeAtPath(model, schemePath);
      const library = project?.Libraries.find((item) => item.Id === libraryId);
      const entry = library?.Classes.find((item) => item.Template.ClassId === classId);
      if (!project || !model || !scheme || !library || !entry) {
        set({ syncStatus: 'warning', syncMessage: 'Тип блока отсутствует в библиотеках открытого проекта.' });
        return;
      }
      const instance = instantiateLibraryTemplate(library, entry, scheme, position);
      const updated = { ...scheme, Nodes: [...scheme.Nodes, instance] };
      const view = toSchemeView(updated);
      const models = project.Models.map((item, index) => (index === projectModelIndex ? replaceSchemeAtPath(item, schemePath, updated) : item));
      set({
        project: { ...project, Models: models },
        projectDirty: true,
        schemeNodes: view.nodes,
        schemeLinks: view.links,
        schemeSelection: { type: 'node', id: instance.Id },
        syncStatus: 'saved',
        syncMessage: `Добавлен экземпляр «${instance.Header}» из библиотеки «${library.Name}».`,
      });
      return view.nodes.find((node) => node.id === instance.Id);
    },

    async loadProjects() {
      set({ projectsLoading: true });
      try {
        set({ projects: await api().list(), projectsLoading: false });
      } catch (error) {
        fail(error, 'Список проектов не получен');
      }
    },

    async createProject(name, description) {
      set({ projectBusy: true, syncStatus: 'syncing', syncMessage: 'Создание проекта...' });
      try {
        const project = await api().create(name, description);
        openLoadedProject(project, `Проект «${project.Name}» создан.`);
        await get().loadProjects();
      } catch (error) {
        fail(error, 'Проект не создан');
      }
    },

    async importProject(file) {
      set({ projectBusy: true, syncStatus: 'syncing', syncMessage: `Импорт «${file.name}»...` });
      try {
        const project = await api().importFile(file);
        openLoadedProject(project, `Проект «${project.Name}» импортирован: моделей ${project.Models.length}, библиотек ТЭБов ${project.Libraries.length}.`);
        await get().loadProjects();
      } catch (error) {
        fail(error, 'Импорт не выполнен');
      }
    },

    async openProject(id, { keepLayout = false } = {}) {
      if (get().project?.Id === id) writeDraft(get());
      set({ projectBusy: true, syncStatus: 'syncing', syncMessage: 'Открытие проекта...' });
      try {
        const project = await api().get(id);
        openLoadedProject(project, `Открыт проект «${project.Name}».`, keepLayout);
      } catch (error) {
        fail(error, 'Проект не открыт');
      }
    },

    closeProject() {
      const snapshot = readWorkspaceSnapshot();
      const saved = snapshot?.projectId ? null : snapshot;
      const view = initialSchemeState();
      set((state) => ({
        ...resetSimulationContext(state),
        ...initialProjectState,
        ...initialResultState,
        ...view,
        pendingCanvasDraft: latestCanvasDraft(state.apiBaseUrl),
        schemeNodes: saved?.schemeNodes ?? view.schemeNodes,
        schemeLinks: saved?.schemeLinks ?? view.schemeLinks,
        modelText: saved?.modelText ?? state.exampleModelText ?? '',
        projects: state.projects,
        simulationReport: null,
        simulationMonitoring: null,
        simulationStartCount: 1,
        syncStatus: 'saved',
        syncMessage: 'Проект закрыт.',
      }));
    },

    async saveProject() {
      if (get().projectBusy) return;
      get().flushSchemeToProject();
      const { project, schemeNodes, schemeLinks, projectModelIndex } = get();
      if (!project) {
        return;
      }

      set({ projectBusy: true, syncStatus: 'syncing', syncMessage: 'Сохранение проекта...' });
      try {
        const saved = await api().save({ ...project, Models: project.Models.map((model, index) => ({ ...model, IsCurrent: index === projectModelIndex })) });
        const current = get();
        if (current.project?.Id !== project.Id) return;
        const changed = current.project !== project || current.schemeNodes !== schemeNodes || current.schemeLinks !== schemeLinks;
        if (!changed) removeDraft(current.apiBaseUrl, project.Id);
        set({
          projectBusy: false,
          projectDirty: changed,
          project: { ...current.project, UpdatedAt: saved.UpdatedAt ?? current.project.UpdatedAt },
          syncStatus: 'saved',
          syncMessage: changed ? 'Версия проекта сохранена. Есть более новые изменения.' : `Проект «${project.Name}» сохранён.`,
        });
        await get().loadProjects();
      } catch (error) {
        if (get().project?.Id === project.Id) fail(error, 'Проект не сохранён');
      }
    },

    async deleteProject(id) {
      set({ projectBusy: true });
      try {
        await api().remove(id);
        if (get().project?.Id === id) {
          get().closeProject();
        }
        rememberProject(get().apiBaseUrl, id);
        for (let draft = latestDraft(get().apiBaseUrl, id); draft;) {
          removeDraft(get().apiBaseUrl, id, draft);
          const next = latestDraft(get().apiBaseUrl, id);
          if (next?.key === draft.key) break;
          draft = next;
        }

        set({ projectBusy: false, syncStatus: 'saved', syncMessage: 'Проект удалён.' });
        await get().loadProjects();
      } catch (error) {
        fail(error, 'Проект не удалён');
      }
    },

    selectProjectModel(index) {
      get().flushSchemeToProject();
      const { project, projectModelIndex, modelText } = get();
      const model = project?.Models[index];
      if (!project || !model) {
        return;
      }

      if (index === projectModelIndex && modelText === (model.ModelText ?? '')) {
        showSchemeLevel(project, index, []);
        return;
      }

      set((state) => ({
        ...resetSimulationContext(state),
        modelText: model.ModelText ?? '',
        generation: null,
        generationIssueId: null,
        modelTextTarget: null,
        modelTextSourceReturn: null,
        issues: state.issues.filter((issue) => issue.generationModelIndex === undefined),
        generatedSchemeKey: null,
        simulationReport: null,
        projectFormIndex: 0,
        simulationMonitoring: null,
        simulationStartCount: 1,
        syncMessage: `Выбрана модель «${model.Name}».`,
      }));
      showSchemeLevel(project, index, []);
    },

    enterComposite(nodeId) {
      get().flushSchemeToProject();
      const { project, projectModelIndex, schemePath } = get();
      const scheme = schemeAtPath(project?.Models[projectModelIndex], schemePath);
      const node = scheme?.Nodes.find((item) => item.Id === nodeId);
      if (!project || !node?.Child) {
        return;
      }

      showSchemeLevel(project, projectModelIndex, [...schemePath, nodeId]);
      set({ syncStatus: 'saved', syncMessage: `Открыта схема композитного ТЭБа «${node.Header}».` });
    },

    leaveToSchemeLevel(depth) {
      get().flushSchemeToProject();
      const { project, projectModelIndex, schemePath } = get();
      if (project) {
        showSchemeLevel(project, projectModelIndex, schemePath.slice(0, Math.max(0, depth)));
      }
    },

    focusSchemeObject(modelIndex, path, selection) {
      const current = get();
      const changedLevel =
        current.project &&
        (modelIndex !== current.projectModelIndex || path.length !== current.schemePath.length || path.some((id, index) => id !== current.schemePath[index]));
      if (changedLevel) {
        current.flushSchemeToProject();
        const { project } = get();
        if (!project || !schemeAtPath(project.Models[modelIndex], path)) return;
        if (modelIndex !== current.projectModelIndex) get().selectProjectModel(modelIndex);
        showSchemeLevel(project, modelIndex, path);
      }

      const { schemeNodes, schemeLinks } = get();
      const visible = selection.type === 'node' ? schemeNodes : schemeLinks;
      if (!visible.some((item) => item.id === selection.id && !item.hidden)) return;
      get().activateDocument('scheme');
      set({ schemeSelection: selection, schemeFocus: { ...selection }, compactPanel: null });
    },

    openSchemeNode(nodeId) {
      const { project, projectModelIndex, schemePath } = get();
      if (!project) {
        get().activateDocument('editor');
        return;
      }

      const node = schemeAtPath(project.Models[projectModelIndex], schemePath)?.Nodes.find((item) => item.Id === nodeId);
      if (!node) {
        // Boundary connector of the composite TEB: nothing to open.
        return;
      }

      if (node.Kind === 'composite' && node.Child) {
        get().enterComposite(nodeId);
        return;
      }

      get().openProjectTeb(nodeId);
    },

    flushSchemeToProject() {
      const { project, projectModelIndex, schemePath, schemeNodes, schemeLinks } = get();
      const model = project?.Models[projectModelIndex];
      const scheme = schemeAtPath(model, schemePath);
      if (!project || !model || !scheme) {
        return;
      }

      const updated = applySchemeView(scheme, schemeNodes, schemeLinks);
      if (JSON.stringify(updated) === JSON.stringify(scheme)) {
        return;
      }

      const models = project.Models.map((item, index) => (index === projectModelIndex ? replaceSchemeAtPath(item, schemePath, updated) : item));
      set({ project: { ...project, Models: models }, projectDirty: true });
    },

    openProjectTeb(nodeId, location) {
      get().flushSchemeToProject();
      const { project, projectModelIndex, schemePath } = get();
      const address = { modelIndex: projectModelIndex, schemePath, ...location, nodeId };
      const scheme = schemeAtPath(project?.Models[address.modelIndex], address.schemePath);
      const node = scheme?.Nodes.find((item) => item.Id === nodeId);
      if (!node) {
        return;
      }

      const teb = tebNodeToDocument(node);
      if (node.LibraryId) teb.mode = 'instance';
      set((state) => ({
        teb,
        source: 'project',
        mode: teb.mode,
        loadError: '',
        editingNode: address,
        activeTab: safeTabForDocument(state.activeTab, teb.type),
        openDocuments: withDocument(state.openDocuments, 'editor'),
        activeDocument: 'editor',
        syncStatus: 'saved',
        syncMessage: `Открыт ТЭБ «${node.Header}» проекта.`,
        ...createHistory(teb),
      }));
    },

    applyTebToProject(message) {
      const { project, projectModelIndex, schemePath, editingNode, teb } = get();
      if (!project || !editingNode || !teb) {
        return;
      }

      const model = project.Models[editingNode.modelIndex];
      const scheme = schemeAtPath(model, editingNode.schemePath);
      const node = scheme?.Nodes.find((item) => item.Id === editingNode.nodeId);
      if (!model || !scheme || !node) {
        return;
      }

      const updated = applyDocumentToNode(node, teb);
      const updatedScheme = { ...scheme, Nodes: scheme.Nodes.map((item) => (item === node ? updated : item)) };
      const models = project.Models.map((item, index) =>
        index === editingNode.modelIndex ? replaceSchemeAtPath(item, editingNode.schemePath, updatedScheme) : item,
      );
      const editingVisibleLevel =
        projectModelIndex === editingNode.modelIndex &&
        schemePath.length === editingNode.schemePath.length &&
        schemePath.every((id, index) => id === editingNode.schemePath[index]);
      set((state) => ({
        project: { ...project, Models: models },
        projectDirty: true,
        schemeNodes: editingVisibleLevel
          ? state.schemeNodes.map((view) =>
              view.id === updated.Id
                ? {
                    ...view,
                    label: updated.Header,
                    nameInModel: updated.NameInModel ?? undefined,
                    imageUrl: updated.ImageUrl || undefined,
                    iconShape: projectNodeIconShape(updated),
                  }
                : view,
            )
          : state.schemeNodes,
        syncStatus: 'saved',
        syncMessage: message,
      }));
    },

    setProjectLibraryParameterValue(nodeId, parameterId, value) {
      const state = get();
      const { project, projectModelIndex, schemePath, schemeSelection, source, editingNode, teb } = state;
      if (!project || schemeSelection?.type !== 'node' || schemeSelection.id !== nodeId) {
        return;
      }

      const model = project.Models[projectModelIndex];
      const scheme = schemeAtPath(model, schemePath);
      const node = libraryInstanceInScheme(scheme, nodeId);
      const parameter = node?.Parameters.find((item) => item.Id === parameterId);
      if (!scheme || !node || !parameter || (parameter.Value ?? parameter.DefaultValue ?? '') === value) {
        return;
      }

      const updated = { ...node, Parameters: node.Parameters.map((item) => (item === parameter ? { ...item, Value: value } : item)) };
      const updatedScheme = { ...scheme, Nodes: scheme.Nodes.map((item) => (item === node ? updated : item)) };
      const models = project.Models.map((item, index) => (index === projectModelIndex ? replaceSchemeAtPath(item, schemePath, updatedScheme) : item));
      const isOpenInEditor =
        source === 'project' &&
        editingNode?.nodeId === nodeId &&
        editingNode.modelIndex === projectModelIndex &&
        editingNode.schemePath.length === schemePath.length &&
        editingNode.schemePath.every((id, index) => id === schemePath[index]);
      set({
        ...(isOpenInEditor && teb
          ? historyAwareState(state, {
              ...teb,
              parameters: teb.parameters.map((item) => (item.id === String(parameterId) ? { ...item, currentValue: value } : item)),
            })
          : {}),
        project: { ...project, Models: models },
        projectDirty: true,
        syncStatus: 'saved',
        syncMessage: 'Значение параметра экземпляра изменено. Сохраните проект, чтобы записать изменения.',
      });
    },

    updateProjectLink(linkId, patch) {
      get().flushSchemeToProject();
      const { project, projectModelIndex, schemePath } = get();
      const model = project?.Models[projectModelIndex];
      const scheme = schemeAtPath(model, schemePath);
      if (!project || !model || !scheme?.Links.some((link) => link.Id === linkId)) {
        return;
      }

      const updated = { ...scheme, Links: scheme.Links.map((link) => (link.Id === linkId ? { ...link, ...patch } : link)) };
      const models = project.Models.map((item, index) => (index === projectModelIndex ? replaceSchemeAtPath(item, schemePath, updated) : item));
      set({ project: { ...project, Models: models }, projectDirty: true, syncStatus: 'saved', syncMessage: 'Свойства связи изменены.' });
    },

    showModelTextLine(line, operand) {
      get().activateDocument('model-text');
      set({ modelTextTarget: { line, operand } });
    },

    showGeneratedLineSource(line, source) {
      const selection = sourceSelection(source);
      if (!selection) return;
      set({ modelTextSourceReturn: { source, line } });
      get().focusSchemeObject(get().projectModelIndex, source.SchemePath, selection);
    },

    focusGenerationIssue(issue) {
      const { source, generationModelIndex } = issue;
      const { project, projectModelIndex } = get();
      if (generationModelIndex !== projectModelIndex || !project) return;
      set({ generationIssueId: issue.id, modelTextSourceReturn: null });
      if (!source) {
        if (issue.line) get().showModelTextLine(issue.line);
        else {
          get().activateDocument('scheme');
          if (issue.sourceNodeId) get().focusProjectNode(issue.sourceNodeId);
        }
        return;
      }

      const selection = sourceSelection(source);
      if (selection) get().focusSchemeObject(projectModelIndex, source.SchemePath, selection);
    },

    async generateModelText() {
      if (get().projectBusy) return;
      get().flushSchemeToProject();
      const { project, projectModelIndex, schemeNodes, schemeLinks, simulationContextId } = get();
      const model = project?.Models[projectModelIndex];
      const scheme = model?.Scheme;
      if (!project || !scheme) {
        set({ syncStatus: 'warning', syncMessage: 'Откройте проект со структурной схемой, чтобы сгенерировать текст модели.' });
        return;
      }

      set({ projectBusy: true, syncStatus: 'syncing', syncMessage: 'Генерация текста модели...' });
      try {
        const generation = await api().generate(scheme, model.Name);
        const current = get();
        if (current.project?.Id !== project.Id) return;
        if (
          current.project?.Models[projectModelIndex] !== model ||
          current.projectModelIndex !== projectModelIndex ||
          current.simulationContextId !== simulationContextId ||
          current.schemeNodes !== schemeNodes ||
          current.schemeLinks !== schemeLinks
        ) {
          set({ projectBusy: false, syncStatus: 'warning', syncMessage: 'Модель изменилась во время генерации. Сгенерируйте текст модели ещё раз.' });
          return;
        }
        const issues = generationIssues(generation.Messages, model.Name, projectModelIndex);
        const models = current.project.Models.map((item, index) => (index === projectModelIndex ? { ...item, ModelText: generation.Text } : item));
        const total = generation.Text.split('\n').length;

        set((state) => ({
          ...resetSimulationContext(state),
          generation,
          generationIssueId: null,
          modelTextTarget: null,
          modelTextSourceReturn: null,
          generatedSchemeKey: schemeContentKey(scheme),
          projectBusy: false,
          project: { ...current.project!, Models: models },
          projectDirty: true,
          modelText: generation.Text,
          issues: [...state.issues.filter((issue) => !issue.id.startsWith(GENERATION_ISSUE_PREFIX) && issue.id !== 'issue-no-errors'), ...issues],
          issuesPanelVisible: state.issuesPanelVisible || issues.some((issue) => issue.type !== 'info'),
          openDocuments: withDocument(state.openDocuments, 'model-text'),
          activeDocument: generation.Success ? 'model-text' : state.activeDocument,
          syncStatus: generation.Success ? 'saved' : 'warning',
          syncMessage: generation.Success
            ? `Текст модели сгенерирован: ${total} строк, из них автоматически ${generation.GeneratedLines}.`
            : `Генерация завершена с ошибками: ${issues.filter((issue) => issue.type === 'error').length}. См. «Замечания и ошибки».`,
        }));
      } catch (error) {
        if (get().project?.Id === project.Id) fail(error, 'Текст модели не сгенерирован');
      }
    },
  };
};
