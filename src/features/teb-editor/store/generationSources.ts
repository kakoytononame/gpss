import type { GenerationSource } from '../../../shared/types/project';
import type { SchemeSelection } from '../../../shared/types/teb';
import { matchesSchemeGeneration } from './schemeReport';
import type { TebEditorStore } from './types';

export function sourceSelection(source: GenerationSource): NonNullable<SchemeSelection> | null {
  if (source.NodeId) return { type: 'node', id: source.NodeId };
  if (source.LinkId) return { type: 'link', id: source.LinkId };
  return null;
}

export function matchesSource(source: GenerationSource, path: string[], selection: SchemeSelection) {
  const target = sourceSelection(source);
  return (
    target &&
    target.type === selection?.type &&
    target.id === selection.id &&
    source.SchemePath.length === path.length &&
    source.SchemePath.every((id, index) => id === path[index])
  );
}

export const selectLineSources = (state: TebEditorStore) => (matchesSchemeGeneration(state) ? (state.generation?.LineSources ?? null) : null);

function focusedIssue(state: TebEditorStore) {
  return state.issues.find((issue) => issue.id === state.generationIssueId && issue.generationModelIndex === state.projectModelIndex);
}

export function selectSchemeSourceIssue(state: TebEditorStore) {
  const issue = focusedIssue(state);
  return issue?.source && matchesSource(issue.source, state.schemePath, state.schemeSelection) ? issue : null;
}

export function selectEditorSourceIssue(state: TebEditorStore) {
  const { editingNode } = state;
  const issue = focusedIssue(state);
  if (state.source !== 'project' || !editingNode || !issue?.source || editingNode.modelIndex !== issue.generationModelIndex) return null;
  return matchesSource(issue.source, editingNode.schemePath, { type: 'node', id: editingNode.nodeId }) ? issue : null;
}
