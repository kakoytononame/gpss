import { useEffect, useRef } from 'react';
import { removeDraft, writeCanvasDraft, writeDraft } from '../../model/projectDrafts';
import { readWorkspaceSnapshot } from '../../../../shared/lib/storage';
import { useTebEditorStore } from '../../store/useTebEditorStore';

function installDraftWriter() {
  let timer: number | undefined;
  let canvasEdited = false;
  let projectEdited = false;
  let editedAt: string | undefined;
  const store = useTebEditorStore;
  function flush() {
    window.clearTimeout(timer);
    const state = store.getState();
    const ok = state.project ? !projectEdited || writeDraft(state, editedAt) : !canvasEdited || writeCanvasDraft(state, editedAt);
    if (ok) {
      canvasEdited = false;
      projectEdited = false;
    }
    if (!ok) state.setStatusMessage('Браузер не смог записать черновик. Сохраните работу вручную.', 'warning');
  }
  const unsubscribe = store.subscribe((state, last) => {
    if (state.project?.Id !== last.project?.Id) {
      if (last.project && projectEdited) writeDraft(last, editedAt);
      else if (canvasEdited) writeCanvasDraft(last, editedAt);
      canvasEdited = false;
      projectEdited = false;
    }
    if (state.project === last.project && state.schemeNodes === last.schemeNodes && state.schemeLinks === last.schemeLinks) return;
    window.clearTimeout(timer);
    if (!state.project && !last.project && !state.pendingCanvasDraft) canvasEdited = true;
    projectEdited = state.projectDirty && !state.pendingProjectDraft;
    if (canvasEdited || projectEdited) {
      editedAt = new Date().toISOString();
      timer = window.setTimeout(flush, 300);
    }
  });
  window.addEventListener('pagehide', flush);
  const hidden = () => {
    if (document.visibilityState === 'hidden') flush();
  };
  document.addEventListener('visibilitychange', hidden);
  return () => {
    window.clearTimeout(timer);
    unsubscribe();
    window.removeEventListener('pagehide', flush);
    document.removeEventListener('visibilitychange', hidden);
  };
}

export function ProjectDraftRecovery() {
  const draft = useTebEditorStore((state) => state.pendingProjectDraft);
  const projectSavedAt = useTebEditorStore((state) => state.project?.UpdatedAt);
  const canvasDraft = useTebEditorStore((state) => state.pendingCanvasDraft);
  const saved = canvasDraft && !draft ? readWorkspaceSnapshot()?.savedAt : projectSavedAt;
  const resolve = useTebEditorStore((state) => state.resolveProjectDraft);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(installDraftWriter, []);
  useEffect(() => {
    if ((draft || canvasDraft) && !dialog.current?.open) dialog.current?.showModal();
  }, [draft, canvasDraft]);
  if (!draft && !canvasDraft) return null;
  function choose(restore: boolean) {
    if (draft) {
      resolve(restore);
      return;
    }
    if (!canvasDraft) return;
    const store = useTebEditorStore.getState();
    if (restore) {
      store.setModelText(canvasDraft.modelText);
      store.setSchemeNodes(canvasDraft.nodes);
      store.setSchemeLinks(canvasDraft.links);
      store.activateDocument('scheme');
      if (writeCanvasDraft(useTebEditorStore.getState())) removeDraft(store.apiBaseUrl, '@canvas', canvasDraft, true);
    } else removeDraft(store.apiBaseUrl, '@canvas', canvasDraft);
    useTebEditorStore.setState({ pendingCanvasDraft: null });
  }
  return (
    <dialog className="project-draft-dialog" aria-labelledby="draft-title" ref={dialog} onCancel={(event) => event.preventDefault()}>
      <h2 id="draft-title">Восстановить черновик «{draft?.project.Name ?? 'Структурная схема'}»?</h2>
      <p>Черновик в этом браузере — {new Date((draft ?? canvasDraft)!.savedAt).toLocaleString('ru-RU')}.</p>
      <p>
        {draft ? 'Версия на сервере' : 'Сохранённая рабочая область'} — {saved ? new Date(saved).toLocaleString('ru-RU') : 'время сохранения неизвестно'}.
      </p>
      <div>
        <button className="icon-button" onClick={() => choose(true)}>
          Восстановить черновик
        </button>
        <button className="icon-button" onClick={() => choose(false)}>
          Открыть сохранённую версию и удалить черновик
        </button>
      </div>
    </dialog>
  );
}
