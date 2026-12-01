import type { QueueingSliceActions, QueueingSliceState } from './slices/queueingSlice';
import type {
  ActiveDocument,
  CollectionKey,
  Direction,
  EditorMode,
  EditorQuery,
  ExplorerMode,
  IssueFilter,
  IssueItem,
  ReportCellEdits,
  RightPanelTab,
  SchemeLink,
  SchemeNode,
  SchemeSelection,
  SimulationCommand,
  SimulationState,
  SourceKind,
  SyncStatus,
  TabId,
  TebDocument,
  TebParameter,
  TebTestItem,
} from '../../../shared/types/teb';
import type { GenerationResult, GenerationSource, ProjectSummary, ReportFragment, StudioProject, StudioTebLink, StudioTebNode } from '../../../shared/types/project';
import type { ExperimentResult } from '../../../shared/types/experiment';
import type { ResultInputValue, SeriesResultPayload, SimulationResultDetail, SimulationResultSummary, SingleResultPayload } from '../../../shared/types/result';
import type { SimulationReport, TransactionState } from '../../../shared/types/simulation';
import type { SimulationMonitoring } from '../../../shared/api/simulationApi';
import type { LibraryDropPayload } from '../../../shared/lib/libraryDrag';
import type { ExperimentPlan } from '../model/experimentPlan';
import type { CanvasDraft, ProjectDraft } from '../model/projectDrafts';
import type { ReportFragmentDraft } from '../model/finalReport';
import type { LibraryTypeOptions } from '../model/tebLibraries';
import type { SchemePortAddress } from '../model/schemeGraph';

type Updater<T> = T | ((current: T) => T);

export interface SyncState {
  syncStatus: SyncStatus;
  syncMessage: string;
}

export interface SyncActions {
  setStatusMessage: (message: string, status?: SyncStatus) => void;
}

export interface WorkspaceLayoutState {
  compactPanel: 'explorer' | 'properties' | null;
  schemeMetricsVisible: boolean;
  activeDocument: ActiveDocument | null;
  openDocuments: ActiveDocument[];
  explorerVisible: boolean;
  rightPanelVisible: boolean;
  rightPanelTab: RightPanelTab;
  issuesPanelVisible: boolean;
  explorerMode: ExplorerMode;
  selectedNodeId: string;
  collapsedNodeIds: string[];
  projectSearchQuery: string;
  /** Incremented to ask the project explorer to focus its search box. */
  projectSearchFocusRequest: number;
}

export interface WorkspaceLayoutActions {
  setCompactPanel: (panel: WorkspaceLayoutState['compactPanel']) => void;
  setSchemeMetricsVisible: (visible: boolean) => void;
  activateDocument: (documentId: ActiveDocument) => void;
  closeDocument: (documentId: ActiveDocument) => void;
  focusProjectNode: (nodeId: string) => void;
  selectProjectNode: (nodeId: string) => void;
  toggleExplorer: () => void;
  showExplorer: () => void;
  toggleRightPanel: () => void;
  openRightPanel: (tab?: RightPanelTab, revealCompact?: boolean) => void;
  setRightPanelTab: (tab: RightPanelTab) => void;
  toggleIssuesPanel: () => void;
  openIssuesPanel: () => void;
  setExplorerMode: (mode: ExplorerMode) => void;
  toggleTreeNode: (nodeId: string) => void;
  expandTreeNodes: (nodeIds: string[]) => void;
  setProjectSearchQuery: (query: string) => void;
  requestProjectSearchFocus: () => void;
}

export interface TebEditorDataState extends EditorQuery {
  teb: TebDocument | null;
  loading: boolean;
  loadError: string;
  source: SourceKind;
  activeTab: TabId;
  modelFontSize: number;
  history: TebDocument[];
  historyIndex: number;
}

export interface TebEditorDataActions {
  load: () => Promise<void>;
  refresh: () => Promise<void>;
  setActiveTab: (tabId: TabId) => void;
  setMode: (mode: EditorMode) => Promise<void>;
  undo: () => void;
  redo: () => void;
  zoomInModel: () => void;
  zoomOutModel: () => void;
  resetModelZoom: () => void;
  validateModel: () => void;
  updateGeneralField: (field: GeneralField, value: string) => void;
  commitGeneralField: (field: GeneralField) => Promise<void>;
  updateGpssModelText: (text: string) => void;
  commitGpssModelText: () => Promise<void>;
  attachImage: (file: File) => Promise<void>;
  removeImage: () => Promise<void>;
  addParameter: () => Promise<void>;
  removeParameter: (index: number) => Promise<void>;
  moveParameter: (index: number, direction: Direction) => Promise<void>;
  updateParameter: (index: number, field: keyof TebParameter, value: string | number | boolean) => void;
  commitParameter: (index: number) => Promise<void>;
  commitParameterValue: (index: number) => Promise<void>;
  addCollectionRow: (collection: CollectionKey) => Promise<void>;
  removeCollectionRow: (collection: CollectionKey, index: number) => Promise<void>;
  moveCollectionRow: (collection: CollectionKey, index: number, direction: Direction) => Promise<void>;
  updateCollectionField: (collection: CollectionKey, index: number, field: string, value: string | number | boolean) => void;
  commitCollectionField: (collection: CollectionKey, index: number) => Promise<void>;
}

export type GeneralField = 'nameInModel' | 'header' | 'description';

export type SchemeMetricBindings = NonNullable<GenerationResult['NodeMetrics']>;

export interface SchemeReport {
  report: SimulationReport;
  bindings: SchemeMetricBindings;
}

export interface ReportRowTarget {
  report: SimulationReport;
  sectionId: string;
  rowIndex: number;
  id: number;
}

export interface SimulationSliceState {
  simulationState: SimulationState;
  /** Full GPSS model of the project ("Текст модели"). */
  modelText: string;
  /** Server-side simulation session (lives in API memory, not persisted). */
  simulationSessionId: string | null;
  simulationContextId: number;
  simulationSessionBindings: SchemeMetricBindings | null;
  simulationReport: SimulationReport | null;
  schemeReport: SchemeReport | null;
  reportRowTarget: ReportRowTarget | null;
  exampleModelText: string | null;
  simulationBusy: boolean;
  /** Incremented to ask the journal to focus its command line. */
  commandLineFocusRequest: number;
  /** Lines of the model text with breakpoints (sent as stop conditions to the simulator). */
  breakpointLines: number[];
  /** Debugger "model state" from the last simulator response. */
  modelState: ModelState | null;
  /** Indicators collected over model time by new sessions (set by a form run). */
  simulationMonitoring: SimulationMonitoring | null;
  simulationFormInputs: { ModelText: string; FormName: string; Inputs: ResultInputValue[] } | null;
  /** Termination count of START for models without a START statement. */
  simulationStartCount: number;
}

export interface ModelState {
  clock: number;
  terminationCount: number;
  transactions: TransactionState[];
  /** Source line of every block (index = block number - 1). */
  blockLines: number[];
  stopReason: string | null;
}

export interface SimulationSliceActions {
  loadExampleModel: () => Promise<void>;
  setModelText: (text: string) => void;
  validateModelText: () => Promise<void>;
  /** Translates the model and runs it to completion (START from the model, otherwise START 1). */
  startSimulation: () => Promise<void>;
  stopSimulation: () => Promise<void>;
  runSimulationCommand: (command: SimulationCommand) => Promise<void>;
  /** Executes any GPSS command, e.g. "START 5" or "SHOW Q$BUF1". */
  executeSimulationCommand: (commandText: string) => Promise<void>;
  openMetricReportRow: (sectionId: string, entity: string) => void;
  requestCommandLineFocus: () => void;
  /** Sets or removes a breakpoint on a line of the model text (the line must hold a block). */
  toggleBreakpoint: (line: number) => Promise<void>;
  clearBreakpoints: () => Promise<void>;
}

export interface SchemeSliceState {
  schemeNodes: SchemeNode[];
  schemeLinks: SchemeLink[];
  schemeSelection: SchemeSelection;
  schemeFocus: SchemeSelection;
  linkInsertionHistory: LinkInsertion[];
}

export interface LinkInsertion {
  level: string;
  node: SchemeNode;
  original: SchemeLink;
  downstream: SchemeLink;
  projectInsertion?: { node: StudioTebNode; original: StudioTebLink; upstream: StudioTebLink; downstream: StudioTebLink };
}

export interface SchemeSliceActions {
  setSchemeNodes: (updater: Updater<SchemeNode[]>, message?: string) => void;
  setSchemeLinks: (updater: Updater<SchemeLink[]>, message?: string) => void;
  setSchemeSelection: (selection: SchemeSelection) => void;
  connectSchemePorts: (output: SchemePortAddress, input: SchemePortAddress) => boolean;
  duplicateSchemeNodes: (ids: string[]) => string[];
  getLinkInsertionError: (linkId: string, payload?: LibraryDropPayload) => string | null;
  canInsertBlockIntoLink: (linkId: string, payload: LibraryDropPayload) => boolean;
  insertBlockIntoLink: (linkId: string, payload: LibraryDropPayload, position: { x: number; y: number }, duration?: number, operands?: string) => void;
  canUndoLinkInsertion: () => boolean;
  undoLinkInsertion: () => void;
  resetScheme: () => void;
}

export interface DiagnosticsSliceState {
  reportCellEdits: ReportCellEdits;
  modelLogText: string;
  issues: IssueItem[];
  issueFilter: IssueFilter;
  tebTests: TebTestItem[];
}

export interface DiagnosticsSliceActions {
  setReportCellEdit: (sectionId: string, rowIndex: number, columnIndex: number, value: string) => void;
  setModelLogText: (text: string, message?: string) => void;
  appendModelLog: (line: string) => void;
  clearModelLog: () => void;
  /** Downloads the standard report as a CSV file for Excel. */
  exportReport: () => void;
  /** Copies the standard report tables to the clipboard (tab-separated). */
  copyReport: () => Promise<void>;
  setIssueFilter: (filter: IssueFilter) => void;
}

export interface TebTestSliceState {
  tebTestsBusy: boolean;
}

export interface TebTestSliceActions {
  /**
   * Runs the TEB tests: for an open project — every TEB of the current model (with the model generator),
   * otherwise — the TEB class in the TEB editor.
   */
  runTebTests: () => Promise<void>;
  clearTebTests: () => void;
  /** Shows the TEB of a test: the scheme level with the TEB selected (or the TEB editor). */
  focusTebTest: (test: TebTestItem) => void;
}

export interface ProjectTebAddress {
  modelIndex: number;
  schemePath: string[];
  nodeId: string;
}

export interface ProjectSliceState {
  pendingProjectDraft: ProjectDraft | null;
  pendingCanvasDraft: CanvasDraft | null;
  projects: ProjectSummary[];
  projectsLoading: boolean;
  /** Simulation project open in the workspace (GPSS Studio format). */
  project: StudioProject | null;
  projectModelIndex: number;
  /** Composite TEBs entered from the root scheme of the model. */
  schemePath: string[];
  /** The project has changes not yet saved on the server. */
  projectDirty: boolean;
  projectBusy: boolean;
  generation: GenerationResult | null;
  generationIssueId: string | null;
  modelTextTarget: { line: number; operand?: string } | null;
  modelTextSourceReturn: { source: GenerationSource; line: number } | null;
  generatedSchemeKey: string | null;
  /** Project TEB shown in the TEB editor. */
  editingNode: ProjectTebAddress | null;
  /** Form of the current model shown by the form documents. */
  projectFormIndex: number;
}

export interface ProjectSliceActions {
  resolveProjectDraft: (restore: boolean) => void;
  setProjectLibraries: (libraries: StudioProject['Libraries']) => void;
  insertProjectLibraryBlock: (libraryId: string, classId: string, position: { x: number; y: number }) => SchemeNode | undefined;
  loadProjects: () => Promise<void>;
  createProject: (name: string, description?: string) => Promise<void>;
  /** Imports a GPSS Studio project archive (.zip) or a model file (.gps / .txt). */
  importProject: (file: File) => Promise<void>;
  /** `keepLayout` leaves the open documents unchanged (used when the workspace is restored). */
  openProject: (id: string, options?: { keepLayout?: boolean }) => Promise<void>;
  closeProject: () => void;
  saveProject: () => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  selectProjectModel: (index: number) => void;
  enterComposite: (nodeId: string) => void;
  /** Goes up the composite hierarchy to the given depth (0 = root scheme). */
  leaveToSchemeLevel: (depth: number) => void;
  focusSchemeObject: (modelIndex: number, path: string[], selection: NonNullable<SchemeSelection>) => void;
  /** Double click on a scheme node: enters a composite TEB or opens the TEB editor. */
  openSchemeNode: (nodeId: string) => void;
  /** Writes the edits of the structural scheme document into the project document. */
  flushSchemeToProject: () => void;
  openProjectTeb: (nodeId: string, location?: Omit<ProjectTebAddress, 'nodeId'>) => void;
  /** Writes the TEB editor document into the project (TEB editor in project mode). */
  applyTebToProject: (message: string) => void;
  setProjectLibraryParameterValue: (nodeId: string, parameterId: number, value: string) => void;
  generateModelText: () => Promise<void>;
  showModelTextLine: (line: number, operand?: string) => void;
  showGeneratedLineSource: (line: number, source: GenerationSource) => void;
  focusGenerationIssue: (issue: IssueItem) => void;
  /** Changes a connection of the current scheme level (ports, priority, probability, model). */
  updateProjectLink: (linkId: string, patch: Partial<Omit<StudioTebLink, 'Id' | 'FromNodeId' | 'ToNodeId'>>) => void;
}

export interface ExperimentSliceState {
  experimentPlan: ExperimentPlan;
  experimentResult: ExperimentResult | null;
  experimentBusy: boolean;
  experimentProgress: { completed: number; total: number } | null;
  experimentCancellation: AbortController | null;
}

export interface LibraryTypeSliceActions {
  /** Validates and adds a type to the open project's library. Leaves it for the normal project save. */
  saveSelectedLibraryType: (options: LibraryTypeOptions, expectedNodeId?: string) => Promise<void>;
}

export interface ExperimentSliceActions {
  setExperimentPlan: (update: (plan: ExperimentPlan) => Partial<ExperimentPlan>) => void;
  /** Proposes factors (INITIAL X$, STORAGE, EQU) and indicators (FR$, QT$, SR$) from the model text. */
  suggestExperimentPlan: () => void;
  runExperiment: () => Promise<void>;
  cancelExperiment: () => void;
  exportExperiment: () => void;
}

export interface FormSliceState {
  /** Values of the dynamic form indicators by indicator id. */
  formIndicatorValues: Record<number, number | null>;
  formBusy: boolean;
}

export interface FormSliceActions {
  /** Opens a form of the current model ("Форма ввода данных" or "Динамическая форма"). */
  openForm: (formIndex: number, documentId: 'input-form' | 'dynamic-form') => void;
  setFormInputValue: (inputNumber: number, operand: string, value: string) => void;
  resetFormInputs: () => void;
  /** Writes the input data into the form's model text and makes it the model text of the project. */
  applyFormToModel: () => Promise<boolean>;
  /** Applies the input data and runs the model with the form's settings (START count, dynamics). */
  runForm: () => Promise<void>;
  /** Reads the values of the dynamic form indicators from the simulation session. */
  refreshFormIndicators: () => Promise<void>;
  /** Fills the experiment plan from the form (factors bound to operands, targets). */
  planExperimentFromForm: () => Promise<void>;
}

export interface ResultSliceState {
  /** Result tree of the open project (results without a project when none is open). */
  simulationResults: SimulationResultSummary[];
  /** Result shown by the "Результаты моделирования" document. */
  selectedResult: SimulationResultDetail | null;
  resultsBusy: boolean;
  resultsError: string | null;
  comparisonResult: SimulationResultDetail | null;
  comparisonBusy: boolean;
  comparisonError: string | null;
  lastSimulationRun: { projectId: string | null; modelIndex: number; sessionId: string | null; payload: SingleResultPayload } | null;
  lastExperimentRun: { projectId: string | null; modelIndex: number; payload: SeriesResultPayload } | null;
}

export interface ResultSliceActions {
  loadResults: () => Promise<void>;
  /** Loads a result and shows it in the "Результаты моделирования" document. */
  openResult: (id: string) => Promise<void>;
  compareResult: (id: string | null) => Promise<void>;
  /**
   * Saves the last run as a single experiment (with the form's input data when the run used a form).
   * `auto` keeps the run's status message and appends the save notice to it.
   */
  saveSimulationResult: (options?: { auto?: boolean }) => Promise<void>;
  /** Saves the last series of experiments with its plan. */
  saveExperimentResult: (options?: { auto?: boolean; snapshot?: NonNullable<ResultSliceState['lastExperimentRun']> }) => Promise<void>;
  renameResult: (id: string, name: string) => Promise<void>;
  deleteResult: (id: string) => Promise<void>;
}

export interface FinalReportSliceActions {
  /** Opens the "Итоговый отчёт" document. */
  openFinalReport: () => void;
  /** Appends fragments (tables, texts, charts of a result tab) to the report of the open project. */
  addReportFragments: (fragments: ReportFragmentDraft[]) => void;
  addReportText: (kind: 'heading' | 'text') => void;
  updateReportFragment: (id: string, patch: Partial<Pick<ReportFragment, 'Title' | 'Text'>>) => void;
  moveReportFragment: (id: string, direction: Direction) => void;
  removeReportFragment: (id: string) => void;
  setReportTitle: (title: string) => void;
  /** Downloads the report as an HTML page or as a Word document (MHTML with the charts). */
  exportFinalReport: (format: 'html' | 'word') => void;
}

export interface PersistenceActions {
  resetWorkspace: () => void;
  saveWorkspaceSnapshot: () => Promise<void>;
  /** `quiet` suppresses the "nothing saved yet" notice used on application start. */
  loadWorkspaceSnapshot: (options?: { quiet?: boolean }) => Promise<void>;
}

export type TebEditorState = SyncState &
  QueueingSliceState &
  WorkspaceLayoutState &
  TebEditorDataState &
  SimulationSliceState &
  SchemeSliceState &
  DiagnosticsSliceState &
  ProjectSliceState &
  ExperimentSliceState &
  FormSliceState &
  ResultSliceState &
  TebTestSliceState;

export type TebEditorActions = SyncActions &
  QueueingSliceActions &
  WorkspaceLayoutActions &
  TebEditorDataActions &
  SimulationSliceActions &
  SchemeSliceActions &
  DiagnosticsSliceActions &
  ProjectSliceActions &
  LibraryTypeSliceActions &
  ExperimentSliceActions &
  FormSliceActions &
  ResultSliceActions &
  FinalReportSliceActions &
  TebTestSliceActions &
  PersistenceActions;

export type TebEditorStore = TebEditorState & TebEditorActions;
