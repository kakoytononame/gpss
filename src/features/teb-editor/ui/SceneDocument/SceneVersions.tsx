import { useMemo, useState, type FormEvent } from 'react';
import type { SceneVersion } from '../../../../shared/types/project';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { flowProblem, steps, validStation } from './line';
import type { SceneDraft } from './sceneHistory';
import {
  activeProjectModel,
  createSceneVersion,
  formatVersionDate,
  MAX_VERSION_NAME_LENGTH,
  modelSceneVersions,
  readLocalSceneVersions,
  removeSceneVersion,
  restoreSceneVersion,
  saveProjectSceneVersions,
  writeLocalSceneVersions,
} from './versionStorage';

type ConfirmAction = { kind: 'restore'; version: SceneVersion; itemsCount: number; stagesCount: number } | { kind: 'delete'; version: SceneVersion };

export function SceneVersions({ draft, load, storageKey }: { draft: SceneDraft; load: (draft: SceneDraft) => void; storageKey: string }) {
  const project = useTebEditorStore((state) => state.project);
  const projectModelIndex = useTebEditorStore((state) => state.projectModelIndex);
  const projectDirty = useTebEditorStore((state) => state.projectDirty);
  const projectBusy = useTebEditorStore((state) => state.projectBusy);
  const saveProject = useTebEditorStore((state) => state.saveProject);

  const [name, setName] = useState('');
  const [localRevision, setLocalRevision] = useState(0);
  const [listOpen, setListOpen] = useState(true);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const contextKey = `${project?.Id ?? 'local'}:${projectModelIndex}:${storageKey}`;
  const [trackedContext, setTrackedContext] = useState(contextKey);
  if (trackedContext !== contextKey) {
    setTrackedContext(contextKey);
    setConfirmAction(null);
    setError('');
    setStatus('');
  }

  const model = activeProjectModel(project, projectModelIndex);
  const hasProject = model !== null;

  const snapshot = useMemo(() => {
    void localRevision;
    return model ? modelSceneVersions(model) : readLocalSceneVersions(storageKey);
  }, [model, storageKey, localRevision]);

  const invalidDraft = Boolean(flowProblem(draft.flow)) || draft.items.some((item) => Boolean(item.station && !validStation(item.station)));

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    setError('');
    setStatus('');
    setConfirmAction(null);

    const latest = model ? modelSceneVersions(model) : readLocalSceneVersions(storageKey);
    if (latest.error || latest.skipped) {
      setError(latest.error ?? 'Есть нечитаемые версии. Сохраните сцену в отдельный файл.');
      return;
    }
    const created = createSceneVersion(latest.versions, name, draft);
    if (created.error || !created.version) {
      setError(created.error ?? 'Не удалось сохранить версию сцены.');
      return;
    }

    if (hasProject) {
      const message = `Версия сцены «${created.version.Name}» сохранена в модели. Сохраните проект, чтобы записать изменения.`;
      if (!saveProjectSceneVersions(created.versions, message)) {
        setError('Не удалось записать версию в открытый проект.');
        return;
      }
      setStatus(message);
    } else {
      const written = writeLocalSceneVersions(storageKey, created.versions);
      if (!written.ok) {
        setError(written.error ?? 'Не удалось сохранить версию локально.');
        return;
      }
      setLocalRevision((value) => value + 1);
      setStatus(`Версия «${created.version.Name}» сохранена локально.`);
    }

    setName('');
    setListOpen(true);
  }

  function requestRestore(version: SceneVersion) {
    setError('');
    setStatus('');
    const decoded = restoreSceneVersion(version);
    if (decoded.error || !decoded.draft) {
      setConfirmAction(null);
      setError(`Не удалось прочитать версию «${version.Name}»: ${decoded.error ?? 'повреждённые данные.'}`);
      return;
    }
    setConfirmAction({
      kind: 'restore',
      version,
      itemsCount: decoded.draft.items.length,
      stagesCount: steps(decoded.draft.items).length,
    });
  }

  function requestDelete(version: SceneVersion) {
    setError('');
    setStatus('');
    setConfirmAction({ kind: 'delete', version });
  }

  function handleConfirm() {
    if (!confirmAction) return;
    setError('');
    setStatus('');

    const latest = model ? modelSceneVersions(model) : readLocalSceneVersions(storageKey);
    if (confirmAction.kind === 'restore') {
      const target = latest.versions.find((version) => version.Id === confirmAction.version.Id);
      if (!target) {
        setConfirmAction(null);
        setError('Выбранная версия больше не существует.');
        return;
      }
      const decoded = restoreSceneVersion(target);
      if (decoded.error || !decoded.draft) {
        setConfirmAction(null);
        setError(`Не удалось восстановить версию «${target.Name}»: ${decoded.error ?? 'повреждённые данные.'}`);
        return;
      }
      setConfirmAction(null);
      setStatus(`Версия «${target.Name}» восстановлена.`);
      load({ items: decoded.draft.items, flow: decoded.draft.flow });
      return;
    }

    if (latest.error || latest.skipped) {
      setError(latest.error ?? 'Есть нечитаемые версии. Удаление недоступно.');
      return;
    }
    const removed = removeSceneVersion(latest.versions, confirmAction.version.Id);
    if (removed.error || !removed.version) {
      setConfirmAction(null);
      setError(removed.error ?? 'Не удалось удалить версию.');
      return;
    }

    if (hasProject) {
      const message = `Версия сцены «${removed.version.Name}» удалена из модели. Сохраните проект, чтобы записать изменения.`;
      if (!saveProjectSceneVersions(removed.versions, message)) {
        setError('Не удалось обновить открытый проект.');
        return;
      }
      setStatus(message);
    } else {
      const written = writeLocalSceneVersions(storageKey, removed.versions);
      if (!written.ok) {
        setError(written.error ?? 'Не удалось обновить локальные версии.');
        return;
      }
      setLocalRevision((value) => value + 1);
      setStatus(`Версия «${removed.version.Name}» удалена.`);
    }

    setConfirmAction(null);
  }

  return (
    <section aria-label="Версии сцены">
      <h4>Версии сцены</h4>
      <form className="scene-config" onSubmit={handleCreate}>
        <label>
          Название версии
          <input
            type="text"
            maxLength={MAX_VERSION_NAME_LENGTH}
            placeholder="Например, Базовая линия"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError('');
            }}
          />
        </label>
        <div className="scene-result-actions">
          <button type="submit" className="scene-primary" disabled={invalidDraft || !name.trim()}>
            Сохранить версию
          </button>
          {hasProject && projectDirty && (
            <button type="button" disabled={projectBusy} onClick={() => void saveProject()}>
              Сохранить проект
            </button>
          )}
        </div>
      </form>

      <p>
        {hasProject
          ? `Версии хранятся в модели «${model.Name}» открытого проекта.${projectDirty ? ' Сохраните проект, чтобы записать изменения.' : ''}`
          : 'Проект не открыт: версии сохраняются локально в этом браузере.'}
      </p>

      {invalidDraft && <p role="alert">Текущую сцену нельзя сохранить в версию: проверьте параметры потока и этапов обработки.</p>}
      {snapshot.error && <p role="alert">{snapshot.error}</p>}
      {snapshot.skipped > 0 && <p role="alert">Пропущено повреждённых версий: {snapshot.skipped}.</p>}
      {status && <p role="status">{status}</p>}
      {error && <p role="alert">{error}</p>}

      {confirmAction && (
        <div
          className="scene-import"
          role="region"
          aria-label={confirmAction.kind === 'restore' ? 'Подтверждение восстановления версии' : 'Подтверждение удаления версии'}
        >
          <p style={{ overflowWrap: 'anywhere' }}>
            {confirmAction.kind === 'restore'
              ? `Восстановить версию «${confirmAction.version.Name}» от ${formatVersionDate(confirmAction.version.SavedAt)}? Текущая сцена будет заменена (объектов — ${confirmAction.itemsCount}, этапов — ${confirmAction.stagesCount}). Замену можно отменить.`
              : `Удалить версию «${confirmAction.version.Name}» от ${formatVersionDate(confirmAction.version.SavedAt)}?`}
          </p>
          <div className="scene-result-actions">
            <button type="button" className={confirmAction.kind === 'restore' ? 'scene-primary' : undefined} onClick={handleConfirm}>
              {confirmAction.kind === 'restore' ? 'Заменить сцену' : 'Удалить версию'}
            </button>
            <button type="button" onClick={() => setConfirmAction(null)}>
              Отмена
            </button>
          </div>
        </div>
      )}

      <details className="scene-snapshot" open={listOpen} onToggle={(event) => setListOpen(event.currentTarget.open)}>
        <summary>Сохранённые версии · {snapshot.versions.length}</summary>
        {snapshot.versions.length === 0 ? (
          <p>Сохранённых версий пока нет. Укажите название выше и сохраните текущий вариант сцены.</p>
        ) : (
          <div className="scene-config" role="list" aria-label="Список версий сцены">
            {snapshot.versions.map((version) => (
              <div key={version.Id} className="scene-snapshot" role="listitem" aria-label={version.Name}>
                <p style={{ overflowWrap: 'anywhere' }}>
                  <strong>{version.Name}</strong> · <time dateTime={version.SavedAt}>{formatVersionDate(version.SavedAt)}</time>
                </p>
                <div className="scene-result-actions">
                  <button type="button" onClick={() => requestRestore(version)}>
                    Восстановить
                  </button>
                  <button type="button" onClick={() => requestDelete(version)}>
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </details>
    </section>
  );
}
