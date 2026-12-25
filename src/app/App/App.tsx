import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { ProjectDraftRecovery } from '../../features/teb-editor/ui/ProjectsDocument/ProjectDraftRecovery';
import { latestCanvasDraft, latestDraft } from '../../features/teb-editor/model/projectDrafts';
import { ModelLogDocument } from '../../features/teb-editor/ui/ModelLogDocument/ModelLogDocument';
import { ExperimentsDocument } from '../../features/teb-editor/ui/ExperimentsDocument/ExperimentsDocument';
import { FinalReportDocument } from '../../features/teb-editor/ui/FinalReportDocument/FinalReportDocument';
import { DynamicFormDocument } from '../../features/teb-editor/ui/FormDocuments/DynamicFormDocument';
import { InputFormDocument } from '../../features/teb-editor/ui/FormDocuments/InputFormDocument';
import { ModelStateDocument } from '../../features/teb-editor/ui/ModelStateDocument/ModelStateDocument';
import { ModelTextDocument } from '../../features/teb-editor/ui/ModelTextDocument/ModelTextDocument';
import { QueueingDocument } from '../../features/teb-editor/ui/QueueingDocument/QueueingDocument';
import { ProjectsDocument } from '../../features/teb-editor/ui/ProjectsDocument/ProjectsDocument';
import { ResultsDocument } from '../../features/teb-editor/ui/ResultsDocument/ResultsDocument';
import { SchemeDocument } from '../../features/teb-editor/ui/SchemeDocument/SchemeDocument';
import { SimulationChartsDocument } from '../../features/teb-editor/ui/SimulationChartsDocument/SimulationChartsDocument';
import { StandardReportDocument } from '../../features/teb-editor/ui/StandardReportDocument/StandardReportDocument';
import { StartPageDocument } from '../../features/teb-editor/ui/StartPageDocument/StartPageDocument';
import { TebEditorDocument } from '../../features/teb-editor/ui/TebEditorDocument/TebEditorDocument';
import { SIMULATION_STATE_LABELS } from '../../features/teb-editor/model/simulationLabels';
import { useTebEditorStore } from '../../features/teb-editor/store/useTebEditorStore';
import { classNames } from '../../shared/lib/utils';
import type { ActiveDocument } from '../../shared/types/teb';
import { DocumentTabs } from '../../widgets/desktop-shell/DocumentTabs/DocumentTabs';
import { IssuesPanel } from '../../widgets/desktop-shell/IssuesPanel/IssuesPanel';
import { ProjectExplorer } from '../../widgets/desktop-shell/ProjectExplorer/ProjectExplorer';
import { RightDockPanel } from '../../widgets/desktop-shell/RightDockPanel/RightDockPanel';
import { Ribbon } from '../../widgets/desktop-shell/Ribbon/Ribbon';
import './App.css';

const SceneDocument = lazy(() => import('../../features/teb-editor/ui/SceneDocument/SceneDocument').then(({ SceneDocument }) => ({ default: SceneDocument })));

const DOCUMENT_VIEWS: Record<ActiveDocument, () => ReactNode> = {
  editor: () => <TebEditorDocument />,
  scheme: () => <SchemeDocument />,
  start: () => <StartPageDocument />,
  'model-text': () => <ModelTextDocument />,
  'std-report': () => <StandardReportDocument />,
  'model-log': () => <ModelLogDocument />,
  charts: () => <SimulationChartsDocument />,
  projects: () => <ProjectsDocument />,
  'model-state': () => <ModelStateDocument />,
  experiments: () => <ExperimentsDocument />,
  'input-form': () => <InputFormDocument />,
  'dynamic-form': () => <DynamicFormDocument />,
  results: () => <ResultsDocument />,
  'final-report': () => <FinalReportDocument />,
  queueing: () => <QueueingDocument />,
  scene: () => (
    <Suspense
      fallback={
        <div className="empty-document-surface" role="status">
          Загрузка 3D-сцены…
        </div>
      }
    >
      <SceneDocument />
    </Suspense>
  ),
};

function ActiveDocumentView() {
  const activeDocument = useTebEditorStore((state) => state.activeDocument);

  if (!activeDocument) {
    return (
      <div className="empty-document-surface" aria-label="Нет открытых документов">
        <span>Нет открытых документов</span>
      </div>
    );
  }

  return DOCUMENT_VIEWS[activeDocument]();
}

/** Loads the TEB from the API, then restores the saved workspace layout. */
function useInitialLoad() {
  const [ready, setReady] = useState(false);
  const load = useTebEditorStore((state) => state.load);
  const loadWorkspaceSnapshot = useTebEditorStore((state) => state.loadWorkspaceSnapshot);
  const loadExampleModel = useTebEditorStore((state) => state.loadExampleModel);

  useEffect(() => {
    let cancelled = false;

    void load()
      .then(() => (cancelled ? undefined : loadWorkspaceSnapshot({ quiet: true })))
      .then(async () => {
        if (cancelled) return;
        const state = useTebEditorStore.getState();
        const draft = latestDraft(state.apiBaseUrl);
        const canvasDraft = latestCanvasDraft(state.apiBaseUrl);
        if (canvasDraft && (!draft || canvasDraft.savedAt > draft.savedAt)) {
          if (state.project) state.closeProject();
          else useTebEditorStore.setState({ pendingCanvasDraft: canvasDraft });
        } else if (draft && draft.project.Id !== state.project?.Id) {
          await state.openProject(draft.project.Id, { keepLayout: true });
        }
        if (!cancelled) await loadExampleModel();
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [load, loadWorkspaceSnapshot, loadExampleModel]);
  return ready;
}

export default function App() {
  const editorTitle = useTebEditorStore((state) => state.teb?.header || state.teb?.nameInModel || 'Экземпляр ТЭБа');
  const activeDocument = useTebEditorStore((state) => state.activeDocument);
  const openDocuments = useTebEditorStore((state) => state.openDocuments);
  const activateDocument = useTebEditorStore((state) => state.activateDocument);
  const closeDocument = useTebEditorStore((state) => state.closeDocument);
  const explorerVisible = useTebEditorStore((state) => state.explorerVisible);
  const compactPanel = useTebEditorStore((state) => state.compactPanel);
  const setCompactPanel = useTebEditorStore((state) => state.setCompactPanel);
  const toggleIssues = useTebEditorStore((state) => state.toggleIssuesPanel);
  const rightPanelVisible = useTebEditorStore((state) => state.rightPanelVisible);
  const issuesPanelVisible = useTebEditorStore((state) => state.issuesPanelVisible);
  const syncMessage = useTebEditorStore((state) => state.syncMessage);
  const simulationState = useTebEditorStore((state) => state.simulationState);
  const [explorerAutoHide, setExplorerAutoHide] = useState(false);
  const ready = useInitialLoad();

  const desktopClassName = classNames(
    'gpss-desktop',
    !explorerVisible && 'gpss-desktop--collapsed',
    explorerAutoHide && 'gpss-desktop--explorer-auto-hide',
    !rightPanelVisible && 'gpss-desktop--right-collapsed',
  );

  return (
    <main className={desktopClassName} data-compact-panel={compactPanel ?? 'document'}>
      {ready && <ProjectDraftRecovery />}
      <Ribbon />
      <nav className="compact-panels" aria-label="Рабочие панели">
        <button aria-pressed={!compactPanel} onClick={() => setCompactPanel(null)}>
          Документ
        </button>
        <button aria-pressed={compactPanel === 'explorer'} onClick={() => setCompactPanel(compactPanel === 'explorer' ? null : 'explorer')}>
          Проект
        </button>
        <button aria-pressed={compactPanel === 'properties'} onClick={() => setCompactPanel(compactPanel === 'properties' ? null : 'properties')}>
          Свойства
        </button>
        <button
          aria-pressed={issuesPanelVisible && !compactPanel}
          onClick={() => {
            setCompactPanel(null);
            if (!compactPanel || !issuesPanelVisible) toggleIssues();
          }}
        >
          Замечания
        </button>
      </nav>

      <div className="workbench">
        {explorerVisible ? (
          <div className="explorer-dock">
            <ProjectExplorer autoHide={explorerAutoHide} onToggleAutoHide={() => setExplorerAutoHide((value) => !value)} />
          </div>
        ) : null}

        <section className={classNames('document-host', issuesPanelVisible && 'document-host--with-issues')}>
          <DocumentTabs
            activeDocument={activeDocument}
            editorTitle={editorTitle}
            openDocuments={openDocuments}
            onActivate={activateDocument}
            onClose={closeDocument}
          />
          <div className="document-surface">
            <ActiveDocumentView />
          </div>
          {issuesPanelVisible ? <IssuesPanel /> : null}
        </section>

        {rightPanelVisible ? <RightDockPanel /> : null}
      </div>

      <footer className="global-status" role="status">
        <span>Приложение готово к работе</span>
        <span>
          {simulationState !== 'idle' ? `Моделирование: ${SIMULATION_STATE_LABELS[simulationState]}. ` : ''}
          {syncMessage}
        </span>
      </footer>
    </main>
  );
}
