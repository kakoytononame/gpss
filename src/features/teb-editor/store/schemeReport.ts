import type { TebScheme } from '../../../shared/types/project';
import type { SchemeLink, SchemeNode } from '../../../shared/types/teb';
import { CANTEEN_METRICS } from '../model/canteenMetrics';
import { schemeAtPath, toSchemeView } from '../model/projectScheme';
import { INITIAL_SCHEME_LINKS, INITIAL_SCHEME_NODES } from '../model/workspaceData';
import type { SchemeMetricBindings, SchemeReport, SimulationSliceState, TebEditorStore } from './types';

const schemeKeys = new WeakMap<TebScheme, string>();
const schemeViews = new WeakMap<TebScheme, ReturnType<typeof toSchemeView>>();
const nodeKeys = new WeakMap<SchemeNode[], string>();
const linkKeys = new WeakMap<SchemeLink[], string>();

function schemeContent(scheme: TebScheme): unknown {
  return {
    Boundary: scheme.Boundary,
    Links: scheme.Links.map((link) => ({ ...link, Points: undefined })),
    Nodes: scheme.Nodes.map((node) => ({
      ...node,
      Child: node.Child ? schemeContent(node.Child) : null,
      X: undefined,
      Y: undefined,
      Width: undefined,
      Height: undefined,
      Shape: undefined,
      IconShape: undefined,
      ImageName: undefined,
      ImageUrl: undefined,
      BackgroundColor: undefined,
      BorderColor: undefined,
      TextColor: undefined,
      Inputs: node.Inputs.map((port) => ({ ...port, Side: undefined, Position: undefined })),
      Outputs: node.Outputs.map((port) => ({ ...port, Side: undefined, Position: undefined })),
    })),
  };
}

/** Generation inputs, excluding placement and styling. */
export function schemeContentKey(scheme: TebScheme): string {
  const cached = schemeKeys.get(scheme);
  if (cached !== undefined) return cached;

  const key = JSON.stringify(schemeContent(scheme));
  schemeKeys.set(scheme, key);
  return key;
}

function nodeKey(nodes: SchemeNode[]): string {
  const cached = nodeKeys.get(nodes);
  if (cached !== undefined) return cached;

  const key = JSON.stringify(
    nodes.map((node) => [
      node.id,
      node.label,
      node.kind,
      node.nameInModel,
      node.classId,
      node.libraryItemId,
      node.instanceCount,
      Boolean(node.isBoundary),
      Boolean(node.hidden),
    ]),
  );
  nodeKeys.set(nodes, key);
  return key;
}

function linkKey(links: SchemeLink[]): string {
  const cached = linkKeys.get(links);
  if (cached !== undefined) return cached;

  const key = JSON.stringify(links.map((link) => [link.id, link.from, link.to, Boolean(link.hidden)]));
  linkKeys.set(links, key);
  return key;
}

function matchesView(state: TebEditorStore, nodes: SchemeNode[], links: SchemeLink[]): boolean {
  return nodeKey(state.schemeNodes) === nodeKey(nodes) && linkKey(state.schemeLinks) === linkKey(links);
}

export function selectMetricBindings(state: TebEditorStore): SchemeMetricBindings | null {
  if (!state.project) {
    return state.exampleModelText && state.modelText === state.exampleModelText && matchesView(state, INITIAL_SCHEME_NODES, INITIAL_SCHEME_LINKS)
      ? CANTEEN_METRICS
      : null;
  }

  return state.generation?.Success && matchesSchemeGeneration(state) ? (state.generation.NodeMetrics ?? null) : null;
}

export function matchesSchemeGeneration(state: TebEditorStore): boolean {
  const { generation, generatedSchemeKey, modelText, project, projectModelIndex, schemePath } = state;
  const model = project?.Models[projectModelIndex];
  if (
    !generation ||
    generation.Text !== modelText ||
    !model?.Scheme ||
    schemeContentKey(model.Scheme) !== generatedSchemeKey
  ) {
    return false;
  }

  // The current level may contain unsaved view edits that have not been flushed into the project yet.
  const level = schemeAtPath(model, schemePath);
  if (!level) return false;
  const view = schemeViews.get(level) ?? toSchemeView(level);
  schemeViews.set(level, view);
  return matchesView(state, view.nodes, view.links);
}

export function selectSchemeReport(state: TebEditorStore): SchemeReport | null {
  const { schemeReport, simulationReport } = state;
  return schemeReport && schemeReport.report === simulationReport && schemeReport.bindings === selectMetricBindings(state) ? schemeReport : null;
}

/** Invalidate pending responses and drop the simulator's association with the previous model. */
export function resetSimulationContext(state: SimulationSliceState): Partial<SimulationSliceState> {
  return {
    simulationContextId: state.simulationContextId + 1,
    simulationSessionId: null,
    simulationSessionBindings: null,
    simulationFormInputs: null,
    simulationMonitoring: null,
    simulationStartCount: 1,
    schemeReport: null,
    reportRowTarget: null,
    simulationBusy: false,
    simulationState: 'idle',
    modelState: null,
  };
}
