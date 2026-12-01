import type { StateCreator } from 'zustand';
import type { LibraryDropPayload } from '../../../../shared/lib/libraryDrag';
import { createId, deepClone } from '../../../../shared/lib/utils';
import type { StudioTebLink, TebScheme } from '../../../../shared/types/project';
import type { SchemeNode, SchemeSelection } from '../../../../shared/types/teb';
import { createLibrarySchemeNode } from '../../model/librarySchemeNode';
import { getInsertionBlock, hasLinkEndpoints, linkInsertionChangesGpssScope, requiresInsertionOperands } from '../../model/linkInsertion';
import { applySchemeView, createProjectNode, replaceSchemeAtPath, schemeAtPath, tebNodeToDocument, toSchemeView } from '../../model/projectScheme';
import { instantiateLibraryTemplate } from '../../model/tebLibraries';
import { duplicateGraphNodes, graphPorts, portConnectionError } from '../../model/schemeGraph';
import { INITIAL_SCHEME_LINKS, INITIAL_SCHEME_NODES } from '../../model/workspaceData';
import type { LinkInsertion, SchemeSliceActions, SchemeSliceState, TebEditorStore } from '../types';

export const DEFAULT_SCHEME_SELECTION: SchemeSelection = { type: 'node', id: 'kitchen-choice' };
const LINK_UNAVAILABLE = 'Эта связь недоступна для вставки блока.';
const BLOCK_UNAVAILABLE = 'Для вставки выберите проходной блок с входом и выходом.';
const GPSS_SCOPE_CHANGES =
  'Вставка может изменить область видимости GPSS-кода в цепочке связей. Перед разбивкой перенесите код с учётом области видимости и порядка выполнения.';

function activeLevel(state: TebEditorStore) {
  return JSON.stringify([state.project?.Id, state.projectModelIndex, state.schemePath]);
}

function currentScheme(state: TebEditorStore) {
  return schemeAtPath(state.project?.Models[state.projectModelIndex], state.schemePath);
}

function currentEndpoints(state: TebEditorStore, from: string, to: string) {
  return [from, to].every((id) => state.schemeNodes.some((node) => !node.hidden && node.id === id && (node.kind === 'teb' || node.isBoundary)));
}

function insertionError(state: TebEditorStore, linkId: string, payload?: LibraryDropPayload): string | null {
  const link = state.schemeLinks.find((item) => item.id === linkId && !item.hidden);
  if (!link || !currentEndpoints(state, link.from, link.to)) return LINK_UNAVAILABLE;
  const scheme = currentScheme(state);
  if (state.project && !scheme) return LINK_UNAVAILABLE;
  const projectLink = scheme?.Links.find((item) => item.Id === linkId);
  if (projectLink && (projectLink.FromNodeId !== link.from || projectLink.ToNodeId !== link.to)) return LINK_UNAVAILABLE;
  if (scheme && projectLink && !hasLinkEndpoints(scheme, projectLink)) return 'У связи отсутствует исходный выход или целевой вход.';
  if (!payload) return null;

  const block = getInsertionBlock(payload, state.project);
  if (!block) return BLOCK_UNAVAILABLE;
  const model = state.project?.Models[state.projectModelIndex];
  if (model && projectLink && linkInsertionChangesGpssScope(model, state.schemePath, projectLink, block)) return GPSS_SCOPE_CHANGES;
  return null;
}

function projectSchemeChanges(state: TebEditorStore, scheme: TebScheme) {
  const { project, projectModelIndex, schemePath } = state;
  if (!project) return {};
  const models = project.Models.map((model, index) => (index === projectModelIndex ? replaceSchemeAtPath(model, schemePath, scheme) : model));
  return { project: { ...project, Models: models }, projectDirty: true };
}

function undoableInsertion(state: TebEditorStore): LinkInsertion | undefined {
  const level = activeLevel(state);
  const insertion = state.linkInsertionHistory.filter((item) => item.level === level).at(-1);
  if (!insertion) return undefined;
  const { original, downstream, node, projectInsertion } = insertion;
  const nodeId = node.id;
  const currentNode = state.schemeNodes.find((item) => item.id === nodeId && !item.hidden);
  if (!currentEndpoints(state, original.from, original.to) || !currentNode) return undefined;
  if (JSON.stringify({ ...currentNode, x: node.x, y: node.y }) !== JSON.stringify(node)) return undefined;
  const adjacent = state.schemeLinks.filter((link) => !link.hidden && (link.from === nodeId || link.to === nodeId));
  if (
    adjacent.length !== 2 ||
    !adjacent.some((link) => link.id === original.id && link.from === original.from && link.to === nodeId) ||
    !adjacent.some((link) => link.id === downstream.id && link.from === nodeId && link.to === downstream.to)
  )
    return undefined;

  if (projectInsertion) {
    const scheme = currentScheme(state);
    const originalNode = projectInsertion.node;
    const currentProjectNode = scheme?.Nodes.find((item) => item.Id === nodeId);
    if (
      !scheme ||
      !currentProjectNode ||
      !hasLinkEndpoints(scheme, projectInsertion.original) ||
      !scheme.Links.includes(projectInsertion.upstream) ||
      !scheme.Links.includes(projectInsertion.downstream) ||
      JSON.stringify({ ...currentProjectNode, X: originalNode.X, Y: originalNode.Y }) !== JSON.stringify(originalNode)
    )
      return undefined;

    const editingNode = state.source === 'project' ? state.editingNode : null;
    if (
      state.teb &&
      editingNode?.nodeId === nodeId &&
      editingNode.modelIndex === state.projectModelIndex &&
      editingNode.schemePath.length === state.schemePath.length &&
      editingNode.schemePath.every((id, index) => id === state.schemePath[index]) &&
      JSON.stringify({ ...tebNodeToDocument(currentProjectNode), mode: state.teb.mode }) !== JSON.stringify(state.teb)
    )
      return undefined;
  }

  return insertion;
}

function refreshBoundaries(nodes: SchemeNode[], projectNodes: SchemeNode[]) {
  const boundaries = new Map(projectNodes.filter((node) => node.isBoundary).map((node) => [node.id, node]));
  return nodes.map((node) => boundaries.get(node.id) ?? node);
}

export function initialSchemeState(): SchemeSliceState {
  return {
    schemeNodes: deepClone(INITIAL_SCHEME_NODES),
    schemeLinks: deepClone(INITIAL_SCHEME_LINKS),
    schemeSelection: DEFAULT_SCHEME_SELECTION,
    schemeFocus: null,
    linkInsertionHistory: [],
  };
}

export const createSchemeSlice: StateCreator<TebEditorStore, [], [], SchemeSliceState & SchemeSliceActions> = (set, get) => ({
  ...initialSchemeState(),

  setSchemeNodes(updater, message = 'Структурная схема обновлена.') {
    set((state) => ({
      schemeNodes: typeof updater === 'function' ? updater(state.schemeNodes) : updater,
      projectDirty: Boolean(state.project) || state.projectDirty,
      syncStatus: 'saved',
      syncMessage: message,
    }));
  },

  setSchemeLinks(updater, message = 'Связи структурной схемы обновлены.') {
    set((state) => ({
      schemeLinks: typeof updater === 'function' ? updater(state.schemeLinks) : updater,
      projectDirty: Boolean(state.project) || state.projectDirty,
      syncStatus: 'saved',
      syncMessage: message,
    }));
  },

  setSchemeSelection(selection) {
    set({ schemeSelection: selection, schemeFocus: null });
  },

  connectSchemePorts(output, input) {
    const state = get();
    const { schemeNodes, schemeLinks } = state;
    const current = currentScheme(state);
    if (state.project && !current) return false;
    const scheme = current ? applySchemeView(current, schemeNodes, schemeLinks) : null;
    const from = schemeNodes.find((node) => node.id === output.nodeId);
    const to = schemeNodes.find((node) => node.id === input.nodeId);
    const portFrom = from && graphPorts(from, scheme).find((port) => port.direction === 'output' && port.portId === output.portId);
    const portTo = to && graphPorts(to, scheme).find((port) => port.direction === 'input' && port.portId === input.portId);
    const error = portConnectionError(portFrom, portTo, schemeLinks, new Map(scheme?.Links.map((link) => [link.Id, link])));
    if (error) {
      set({ syncStatus: 'warning', syncMessage: error });
      return false;
    }

    const id = createId();
    const link = { id, from: output.nodeId, to: input.nodeId };
    const updated = scheme && {
      ...scheme,
      Links: [...scheme.Links, {
        Id: id, FromNodeId: link.from, FromPortId: output.portId, ToNodeId: link.to, ToPortId: input.portId,
        Priority: 0, Probability: 0, OrderIndex: 0, Points: [],
      }],
    };
    set({
      ...(updated ? projectSchemeChanges(state, updated) : {}),
      schemeLinks: [...schemeLinks, link],
      schemeSelection: { type: 'link', id },
      schemeFocus: null,
      syncStatus: 'saved',
      syncMessage: 'Порты соединены.',
    });
    return true;
  },

  duplicateSchemeNodes(ids) {
    const state = get();
    const { schemeNodes, schemeLinks } = state;
    const current = currentScheme(state);
    if (state.project && !current) return [];
    const scheme = current ? applySchemeView(current, schemeNodes, schemeLinks) : null;
    const result = duplicateGraphNodes(schemeNodes, schemeLinks, ids, scheme);
    if (!result) return [];

    const selection = { type: 'node' as const, id: result.copies[0].id };
    set({
      ...(result.scheme ? projectSchemeChanges(state, result.scheme) : {}),
      schemeNodes: result.scheme ? refreshBoundaries(result.nodes, toSchemeView(result.scheme).nodes) : result.nodes,
      schemeLinks: result.links,
      schemeSelection: selection,
      schemeFocus: selection,
      syncStatus: 'saved',
      syncMessage: `Скопировано блоков: ${result.copies.length}.`,
    });
    return result.copies.map((node) => node.id);
  },

  getLinkInsertionError(linkId, payload) {
    return insertionError(get(), linkId, payload);
  },

  canInsertBlockIntoLink(linkId, payload) {
    return get().getLinkInsertionError(linkId, payload) === null;
  },

  insertBlockIntoLink(linkId, payload, position, duration = 1, operands = '') {
    set((state) => {
      const error = insertionError(state, linkId, payload);
      if (error) return { syncStatus: 'warning', syncMessage: error };
      if (!Number.isFinite(position.x) || !Number.isFinite(position.y)) return state;

      const block = getInsertionBlock(payload, state.project);
      const original = state.schemeLinks.find((link) => link.id === linkId);
      if (!block || !original) return state;
      let gpssText = '';
      if (state.project && 'operation' in block) {
        if (block.operation === 'ADVANCE' && (!Number.isFinite(duration) || duration < 0)) {
          return { syncStatus: 'warning', syncMessage: 'Укажите неотрицательное время задержки.' };
        }
        if (/[\r\n\v\f\u0085\u2028\u2029]/u.test(operands)) {
          return { syncStatus: 'warning', syncMessage: 'Введите операнды GPSS в одной строке.' };
        }
        const values = block.operation === 'ADVANCE' ? String(duration) : operands.trim();
        if (!values && requiresInsertionOperands(block.operation)) {
          return { syncStatus: 'warning', syncMessage: `Укажите операнды GPSS для блока ${block.operation}.` };
        }
        gpssText = values ? ` ${block.operation} ${values}` : ` ${block.operation}`;
      }

      const scheme = currentScheme(state);
      let updated: TebScheme | undefined;
      let projectInsertion: LinkInsertion['projectInsertion'];
      let schemeNodes = state.schemeNodes;
      let inserted = { ...createLibrarySchemeNode(payload, position), id: createId() };
      const downstreamId = createId();

      if (scheme) {
        const fresh = applySchemeView(scheme, state.schemeNodes, state.schemeLinks);
        const projectLink = fresh.Links.find((link) => link.Id === original.id);
        if (!projectLink || !hasLinkEndpoints(fresh, projectLink)) return { syncStatus: 'warning', syncMessage: LINK_UNAVAILABLE };
        const model = state.project?.Models[state.projectModelIndex];
        if (model && linkInsertionChangesGpssScope(replaceSchemeAtPath(model, state.schemePath, fresh), state.schemePath, projectLink, block)) {
          return { syncStatus: 'warning', syncMessage: GPSS_SCOPE_CHANGES };
        }
        const node =
          'operation' in block
            ? { ...createProjectNode(inserted, fresh), GpssText: gpssText }
            : instantiateLibraryTemplate(block.library, block.entry, fresh, position);
        const upstream: StudioTebLink = {
          ...projectLink,
          ToNodeId: node.Id,
          ToPortId: 'inputId' in block ? block.inputId : node.Inputs[0].Id,
          Points: [],
        };
        const downstream: StudioTebLink = {
          Id: downstreamId,
          FromNodeId: node.Id,
          FromPortId: 'outputId' in block ? block.outputId : node.Outputs[0].Id,
          ToNodeId: projectLink.ToNodeId,
          ToPortId: projectLink.ToPortId,
          Priority: 0,
          Probability: 0,
          OrderIndex: 0,
          Description: null,
          GpssText: null,
          Points: [],
        };
        projectInsertion = { node, original: projectLink, upstream, downstream };
        updated = { ...fresh, Nodes: [...fresh.Nodes, node], Links: [...fresh.Links.map((link) => (link === projectLink ? upstream : link)), downstream] };
        const view = toSchemeView(updated);
        inserted = view.nodes.find((viewNode) => viewNode.id === node.Id)!;
        schemeNodes = refreshBoundaries(schemeNodes, view.nodes);
      }

      const upstream = { ...original, to: inserted.id };
      const downstream = { id: downstreamId, from: inserted.id, to: original.to };
      return {
        ...(updated ? projectSchemeChanges(state, updated) : {}),
        schemeNodes: [...schemeNodes, inserted],
        schemeLinks: [...state.schemeLinks.map((link) => (link === original ? upstream : link)), downstream],
        schemeSelection: { type: 'node', id: inserted.id },
        linkInsertionHistory: [...state.linkInsertionHistory, { level: activeLevel(state), node: inserted, original, downstream, projectInsertion }],
        syncStatus: 'saved',
        syncMessage: `Блок «${inserted.label}» вставлен в связь.`,
      };
    });
  },

  canUndoLinkInsertion() {
    return Boolean(undoableInsertion(get()));
  },

  undoLinkInsertion() {
    set((state) => {
      const insertion = undoableInsertion(state);
      if (!insertion) return state;
      const { original, downstream, node, projectInsertion } = insertion;
      const scheme = currentScheme(state);
      let updated: TebScheme | undefined;
      let schemeNodes = state.schemeNodes.filter((item) => item.id !== node.id);
      if (scheme && projectInsertion) {
        const fresh = applySchemeView(scheme, state.schemeNodes, state.schemeLinks);
        updated = {
          ...fresh,
          Nodes: fresh.Nodes.filter((item) => item.Id !== node.id),
          Links: fresh.Links.filter((link) => link !== projectInsertion.downstream).map((link) =>
            link === projectInsertion.upstream ? projectInsertion.original : link,
          ),
        };
        schemeNodes = refreshBoundaries(schemeNodes, toSchemeView(updated).nodes);
      }

      return {
        ...(updated ? projectSchemeChanges(state, updated) : {}),
        schemeNodes,
        schemeLinks: state.schemeLinks.filter((link) => link.id !== downstream.id).map((link) => (link.id === original.id ? original : link)),
        schemeSelection: { type: 'link', id: original.id },
        linkInsertionHistory: state.linkInsertionHistory.filter((item) => item !== insertion),
        syncStatus: 'saved',
        syncMessage: 'Вставка блока в связь отменена.',
      };
    });
  },

  /** Discards unsaved scheme edits: the demo scheme, or the saved level of the open project. */
  resetScheme() {
    const { project, projectModelIndex, schemePath } = get();
    const projectScheme = project ? schemeAtPath(project.Models[projectModelIndex], schemePath) : null;
    if (projectScheme) {
      const view = toSchemeView(projectScheme);
      set({ schemeNodes: view.nodes, schemeLinks: view.links, schemeSelection: null, syncStatus: 'saved', syncMessage: 'Схема восстановлена из проекта.' });
      return;
    }

    set({ ...initialSchemeState(), syncStatus: 'saved', syncMessage: 'Структурная схема восстановлена.' });
  },
});
