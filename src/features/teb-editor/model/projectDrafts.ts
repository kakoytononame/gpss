import type { StudioProject } from '../../../shared/types/project';
import { createId } from '../../../shared/lib/utils';
import { readWorkspaceSnapshot } from '../../../shared/lib/storage';
import type { SchemeNode, SchemeLink } from '../../../shared/types/teb';
import { INITIAL_SCHEME_LINKS, INITIAL_SCHEME_NODES } from './workspaceData';
import type { TebEditorStore } from '../store/types';
import { applySchemeView, replaceSchemeAtPath, schemeAtPath } from './projectScheme';

export interface ProjectDraft {
  key: string;
  savedAt: string;
  project: StudioProject;
  modelIndex: number;
  path: string[];
}

const writer = createId();
const prefix = (api: string) => `gpss.scheme-draft.v1:${encodeURIComponent(api)}:`;
const ownKey = (api: string, id: string) => `${prefix(api)}${encodeURIComponent(id)}:${writer}`;
const lastProjectWrite = new WeakMap<StudioProject, Pick<TebEditorStore, 'schemeNodes' | 'schemeLinks' | 'schemePath' | 'projectModelIndex'>>();

export interface CanvasDraft {
  key: string;
  savedAt: string;
  nodes: SchemeNode[];
  links: SchemeLink[];
  modelText: string;
}

export function latestCanvasDraft(api: string): CanvasDraft | null {
  const pattern = prefix(api) + '%40canvas:';
  let latest: CanvasDraft | null = null;
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(pattern)) continue;
      try {
        const draft: CanvasDraft = JSON.parse(localStorage.getItem(key) ?? 'null');
        if (
          draft?.key === key &&
          Array.isArray(draft.nodes) &&
          Array.isArray(draft.links) &&
          typeof draft.modelText === 'string' &&
          (!latest || draft.savedAt > latest.savedAt)
        )
          latest = draft;
      } catch {
        /* Leave other drafts readable. */
      }
    }
  } catch {
    /* Storage is optional. */
  }
  return latest;
}

export function writeCanvasDraft(state: TebEditorStore, savedAt = new Date().toISOString()): boolean {
  try {
    const snapshot = readWorkspaceSnapshot();
    const saved = snapshot?.projectId ? null : snapshot;
    const key = ownKey(state.apiBaseUrl, '@canvas');
    if (
      JSON.stringify(state.schemeNodes) === JSON.stringify(saved?.schemeNodes ?? INITIAL_SCHEME_NODES) &&
      JSON.stringify(state.schemeLinks) === JSON.stringify(saved?.schemeLinks ?? INITIAL_SCHEME_LINKS)
    ) {
      localStorage.removeItem(key);
    } else {
      const draft: CanvasDraft = { key, savedAt, nodes: state.schemeNodes, links: state.schemeLinks, modelText: state.modelText };
      localStorage.setItem(key, JSON.stringify(draft));
    }
    return true;
  } catch {
    return false;
  }
}

export function latestDraft(api: string, id?: string): ProjectDraft | null {
  let latest: ProjectDraft | null = null;
  try {
    const pattern = prefix(api) + (id ? `${encodeURIComponent(id)}:` : '');
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(pattern)) continue;
      try {
        const draft: ProjectDraft = JSON.parse(localStorage.getItem(key) ?? 'null');
        if (
          draft?.key === key &&
          typeof draft.project?.Id === 'string' &&
          Array.isArray(draft.project.Models) &&
          Array.isArray(draft.path) &&
          draft.project.Models[draft.modelIndex] &&
          (!latest || draft.savedAt > latest.savedAt)
        )
          latest = draft;
      } catch {
        /* Skip a damaged draft without disturbing other versions. */
      }
    }
  } catch {
    /* Browser storage is unavailable. */
  }
  return latest;
}

export function writeDraft(state: TebEditorStore, savedAt = new Date().toISOString()): boolean {
  const { project, schemeNodes, schemeLinks, projectModelIndex: modelIndex, schemePath: path, apiBaseUrl } = state;
  if (!project || !state.projectDirty || state.pendingProjectDraft) return true;
  try {
    const previous = lastProjectWrite.get(project);
    if (
      previous?.schemeNodes === schemeNodes &&
      previous.schemeLinks === schemeLinks &&
      previous.projectModelIndex === modelIndex &&
      previous.schemePath === path
    )
      return true;
    const model = project.Models[modelIndex];
    const level = schemeAtPath(model, path);
    const models = project.Models.slice();
    if (level) models[modelIndex] = replaceSchemeAtPath(model, path, applySchemeView(level, schemeNodes, schemeLinks));
    const key = ownKey(apiBaseUrl, project.Id);
    const draft: ProjectDraft = { key, savedAt, project: { ...project, Models: models }, modelIndex, path };
    localStorage.setItem(key, JSON.stringify(draft));
    lastProjectWrite.set(project, { schemeNodes, schemeLinks, schemePath: path, projectModelIndex: modelIndex });
    return true;
  } catch {
    return false;
  }
}

export function removeDraft(api: string, id: string, chosen?: Pick<ProjectDraft, 'key' | 'savedAt'>, keepOwn = false) {
  try {
    const key = chosen?.key ?? ownKey(api, id);
    if (keepOwn && key === ownKey(api, id)) return;
    if (chosen && JSON.parse(localStorage.getItem(key) ?? 'null')?.savedAt !== chosen.savedAt) return;
    localStorage.removeItem(key);
  } catch {
    /* Storage is optional. */
  }
}
