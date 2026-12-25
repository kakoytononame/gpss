import { createId } from '../../../../shared/lib/utils';
import type { SceneVersion, StudioModel, StudioProject } from '../../../../shared/types/project';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { decodeScene, encodeScene, type SceneFileData } from './sceneFile';
import type { SceneDraft } from './sceneHistory';

export const MAX_SCENE_VERSIONS = 30;
export const MAX_VERSION_NAME_LENGTH = 80;
export const MAX_VERSION_ID_LENGTH = 100;
export const MAX_VERSION_DATE_LENGTH = 64;
export const MAX_SCENE_VERSION_BYTES = 1024 * 1024;
export const MAX_SCENE_VERSIONS_TOTAL_BYTES = 2 * 1024 * 1024;
export const MAX_LOCAL_VERSIONS_STORAGE_BYTES = 3 * 1024 * 1024;

export interface SceneVersionsSnapshot {
  versions: SceneVersion[];
  skipped: number;
  error?: string;
}

export interface SceneVersionMutationResult {
  versions: SceneVersion[];
  version?: SceneVersion;
  error?: string;
}

export interface SceneVersionRestoreResult {
  draft?: SceneFileData;
  error?: string;
}

export interface LocalWriteResult {
  ok: boolean;
  error?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function own(record: Record<string, unknown>, key: string): unknown {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

function hasControlChars(value: string): boolean {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

export function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

export function versionsStorageKey(storageKey: string): string {
  return `${storageKey}/versions`;
}

export function normalizeVersionName(name: string): string {
  return name.trim().toLocaleLowerCase('ru-RU');
}

export function validateVersionName(rawName: unknown): { name?: string; error?: string } {
  if (typeof rawName !== 'string') {
    return { error: 'Название версии должно быть строкой.' };
  }
  const trimmed = rawName.trim();
  if (!trimmed) {
    return { error: 'Укажите название версии.' };
  }
  if (trimmed.length > MAX_VERSION_NAME_LENGTH) {
    return { error: `Название версии не должно превышать ${MAX_VERSION_NAME_LENGTH} символов.` };
  }
  if (hasControlChars(trimmed)) {
    return { error: 'Название версии содержит недопустимые управляющие символы.' };
  }
  return { name: trimmed };
}

export function versionByteSize(version: SceneVersion): number {
  return utf8ByteLength(JSON.stringify(version));
}

export function totalVersionsBytes(versions: readonly SceneVersion[]): number {
  return utf8ByteLength(JSON.stringify(versions));
}

export function formatVersionDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
}

export function parseSceneVersions(raw: unknown): SceneVersionsSnapshot {
  if (raw === undefined || raw === null) {
    return { versions: [], skipped: 0 };
  }
  if (!Array.isArray(raw)) {
    return { versions: [], skipped: 0, error: 'Некорректный формат списка сохранённых версий.' };
  }

  const versions: SceneVersion[] = [];
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  let totalBytes = 2; // "[]"
  let skipped = 0;

  for (const entry of raw) {
    if (!isRecord(entry)) {
      skipped++;
      continue;
    }

    const id = own(entry, 'Id');
    const rawName = own(entry, 'Name');
    const savedAt = own(entry, 'SavedAt');
    const data = own(entry, 'Data');

    if (typeof id !== 'string' || !id.trim() || id.length > MAX_VERSION_ID_LENGTH || hasControlChars(id)) {
      skipped++;
      continue;
    }
    const nameResult = validateVersionName(rawName);
    if (!nameResult.name) {
      skipped++;
      continue;
    }
    if (
      typeof savedAt !== 'string' ||
      !savedAt.trim() ||
      savedAt.length > MAX_VERSION_DATE_LENGTH ||
      hasControlChars(savedAt) ||
      Number.isNaN(Date.parse(savedAt))
    ) {
      skipped++;
      continue;
    }
    if (typeof data !== 'string' || !data || data.length > MAX_SCENE_VERSION_BYTES || utf8ByteLength(data) > MAX_SCENE_VERSION_BYTES) {
      skipped++;
      continue;
    }

    const normalizedName = normalizeVersionName(nameResult.name);
    if (seenIds.has(id) || seenNames.has(normalizedName)) {
      skipped++;
      continue;
    }

    try {
      decodeScene(data);
    } catch {
      skipped++;
      continue;
    }

    const clean: SceneVersion = { Id: id, Name: nameResult.name, SavedAt: savedAt, Data: data };
    const entryBytes = versionByteSize(clean) + (versions.length > 0 ? 1 : 0);
    if (versions.length >= MAX_SCENE_VERSIONS || totalBytes + entryBytes > MAX_SCENE_VERSIONS_TOTAL_BYTES) {
      skipped++;
      continue;
    }

    seenIds.add(id);
    seenNames.add(normalizedName);
    totalBytes += entryBytes;
    versions.push(clean);
  }

  return { versions, skipped };
}

export function createSceneVersion(existing: readonly SceneVersion[], rawName: string, draft: SceneDraft, now: Date = new Date()): SceneVersionMutationResult {
  const nameResult = validateVersionName(rawName);
  if (!nameResult.name) {
    return { versions: [...existing], error: nameResult.error };
  }
  const name = nameResult.name;

  if (existing.length >= MAX_SCENE_VERSIONS) {
    return {
      versions: [...existing],
      error: `Достигнут лимит версий (${MAX_SCENE_VERSIONS}). Удалите ненужную версию перед сохранением новой.`,
    };
  }

  const normalized = normalizeVersionName(name);
  if (existing.some((version) => normalizeVersionName(version.Name) === normalized)) {
    return {
      versions: [...existing],
      error: `Версия «${name}» уже существует. Укажите другое название.`,
    };
  }

  let data: string;
  try {
    data = encodeScene(draft.items, draft.flow);
  } catch (error) {
    return {
      versions: [...existing],
      error: error instanceof Error ? error.message : 'Не удалось сохранить текущую сцену.',
    };
  }

  if (utf8ByteLength(data) > MAX_SCENE_VERSION_BYTES) {
    return {
      versions: [...existing],
      error: 'Размер версии сцены превышает допустимый лимит 1 МБ.',
    };
  }

  const version: SceneVersion = {
    Id: createId(),
    Name: name,
    SavedAt: now.toISOString(),
    Data: data,
  };

  const next = [version, ...existing];
  if (totalVersionsBytes(next) > MAX_SCENE_VERSIONS_TOTAL_BYTES) {
    return {
      versions: [...existing],
      error: 'Суммарный размер сохранённых версий превышает лимит 2 МБ. Удалите ненужные версии.',
    };
  }

  return { versions: next, version };
}

export function removeSceneVersion(existing: readonly SceneVersion[], id: string): SceneVersionMutationResult {
  const target = existing.find((version) => version.Id === id);
  if (!target) {
    return { versions: [...existing], error: 'Выбранная версия не найдена.' };
  }
  return {
    versions: existing.filter((version) => version.Id !== id),
    version: target,
  };
}

export function restoreSceneVersion(version: SceneVersion): SceneVersionRestoreResult {
  if (typeof version.Data !== 'string' || version.Data.length > MAX_SCENE_VERSION_BYTES || utf8ByteLength(version.Data) > MAX_SCENE_VERSION_BYTES) {
    return { error: 'Размер сохранённой версии превышает допустимый лимит 1 МБ.' };
  }
  try {
    return { draft: decodeScene(version.Data) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Не удалось прочитать сохранённую версию.' };
  }
}

export function activeProjectModel(project: StudioProject | null, modelIndex: number): StudioModel | null {
  if (!project || modelIndex < 0 || modelIndex >= project.Models.length) {
    return null;
  }
  return project.Models[modelIndex];
}

export function modelSceneVersions(model: StudioModel | null | undefined): SceneVersionsSnapshot {
  return parseSceneVersions(model?.SceneVersions);
}

export function saveProjectSceneVersions(versions: SceneVersion[], message: string): boolean {
  const { project, projectModelIndex } = useTebEditorStore.getState();
  if (!project || projectModelIndex < 0 || projectModelIndex >= project.Models.length) {
    return false;
  }

  const models = project.Models.map((model, index) => (index === projectModelIndex ? { ...model, SceneVersions: versions } : model));
  useTebEditorStore.setState({
    project: { ...project, Models: models },
    projectDirty: true,
    syncStatus: 'saved',
    syncMessage: message,
  });
  return true;
}

export function readLocalSceneVersions(storageKey: string): SceneVersionsSnapshot {
  let raw: string | null;
  try {
    raw = localStorage.getItem(versionsStorageKey(storageKey));
  } catch {
    return { versions: [], skipped: 0, error: 'Локальное хранилище браузера недоступно.' };
  }

  if (raw === null) {
    return { versions: [], skipped: 0 };
  }
  if (raw.length > MAX_LOCAL_VERSIONS_STORAGE_BYTES || utf8ByteLength(raw) > MAX_LOCAL_VERSIONS_STORAGE_BYTES) {
    return { versions: [], skipped: 0, error: 'Локальное хранилище версий превышает допустимый размер.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { versions: [], skipped: 0, error: 'Не удалось прочитать локальные версии: повреждён формат JSON.' };
  }

  return parseSceneVersions(parsed);
}

export function writeLocalSceneVersions(storageKey: string, versions: readonly SceneVersion[]): LocalWriteResult {
  const serialized = JSON.stringify(versions);
  if (utf8ByteLength(serialized) > MAX_LOCAL_VERSIONS_STORAGE_BYTES) {
    return { ok: false, error: 'Размер списка версий превышает лимит локального хранилища.' };
  }

  try {
    localStorage.setItem(versionsStorageKey(storageKey), serialized);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Не удалось сохранить версии в браузере: хранилище недоступно или переполнено.' };
  }
}
