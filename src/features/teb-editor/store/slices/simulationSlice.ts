import type { StateCreator } from 'zustand';
import { createSimulationApi } from '../../../../shared/api/simulationApi';
import { TebApiError } from '../../../../shared/api/tebApi';
import type { SimulationResult } from '../../../../shared/types/simulation';
import type { IssueItem, SimulationCommand, SimulationState } from '../../../../shared/types/teb';
import { withDocument } from '../../model/documents';
import { appendLogLines, journalLine } from '../../model/modelLog';
import { syncFailureMessage } from '../helpers';
import { resetSimulationContext, selectMetricBindings, selectSchemeReport } from '../schemeReport';
import { applyRunSnapshot, newRunSnapshot } from '../runSnapshot';
import type { SchemeMetricBindings, SimulationSliceActions, SimulationSliceState, TebEditorStore } from '../types';

const MODEL_NAME = 'Столовая';
const DEFAULT_EXAMPLE_ID = 'canteen';
const SIMULATION_ISSUE_PREFIX = 'sim-';
const DEMO_NO_ERRORS_ISSUE_ID = 'issue-no-errors';

/** Ribbon commands and the GPSS statements they send. */
const COMMAND_TEXT: Partial<Record<SimulationCommand, string>> = {
  start: 'START 1',
  step: 'STEP 1',
  halt: 'HALT',
  continue: 'CONTINUE',
  clear: 'CLEAR',
  reset: 'RESET',
};

const RUN_STATE: Record<SimulationResult['State'], SimulationState> = {
  idle: 'idle',
  paused: 'paused',
  completed: 'completed',
  error: 'error',
};

function simulationIssues(result: SimulationResult): IssueItem[] {
  const translationIssues = result.Errors.map<IssueItem>((error, index) => ({
    id: `${SIMULATION_ISSUE_PREFIX}translation-${index}`,
    type: 'error',
    description: error.Line > 0 ? `Строка ${error.Line}: ${error.Message}` : error.Message,
    library: MODEL_NAME,
    className: 'Текст модели',
    instance: error.Line > 0 ? `Строка ${error.Line}` : 'Модель',
    documentId: 'model-text',
    line: error.Line > 0 ? error.Line : undefined,
  }));

  if (result.RuntimeError && result.Errors.length === 0) {
    translationIssues.push({
      id: `${SIMULATION_ISSUE_PREFIX}runtime`,
      type: 'error',
      description: result.RuntimeError,
      library: MODEL_NAME,
      className: 'Моделирование',
      instance: `Время ${result.Clock.toFixed(3)}`,
      documentId: 'model-log',
    });
  }

  if (result.Success && result.State === 'completed') {
    translationIssues.push({
      id: `${SIMULATION_ISSUE_PREFIX}completed`,
      type: 'info',
      description: `Моделирование завершено. Модельное время ${result.Clock.toFixed(3)}.`,
      library: MODEL_NAME,
      className: 'Моделирование',
      instance: 'Стандартный отчёт',
      documentId: 'std-report',
    });
  }

  return translationIssues;
}

export const createSimulationSlice: StateCreator<TebEditorStore, [], [], SimulationSliceState & SimulationSliceActions> = (set, get) => {
  const api = () => createSimulationApi(get().apiBaseUrl);

  /** Applies a server response: journal, state, report, issues and TEB test status. */
  const applyResult = (result: SimulationResult, successMessage: string, sessionBindings?: SchemeMetricBindings | null) => {
    set((state) => {
      const failed = !result.Success;
      const reportChanged = result.Report !== null && result.Report.EndTime !== state.simulationReport?.EndTime;

      return {
        simulationSessionId: result.SessionId ?? state.simulationSessionId,
        simulationState: RUN_STATE[result.State],
        simulationReport: result.Report ?? state.simulationReport,
        ...(sessionBindings === undefined
          ? {}
          : {
              simulationSessionBindings: sessionBindings,
              schemeReport:
                result.Success && result.State !== 'idle' && result.Report && sessionBindings ? { report: result.Report, bindings: sessionBindings } : null,
            }),
        modelState: result.BlockLines
          ? {
              clock: result.Clock,
              terminationCount: result.TerminationCount,
              transactions: result.Transactions ?? [],
              blockLines: result.BlockLines,
              stopReason: result.StopReason ?? null,
            }
          : state.modelState,
        reportCellEdits: reportChanged ? {} : state.reportCellEdits,
        modelLogText: appendLogLines(
          state.modelLogText,
          result.Journal.map((line) => journalLine(line)),
        ),
        // Real simulation results replace the demo "no errors" notice; errors are listed first.
        issues: [
          ...simulationIssues(result),
          ...state.issues.filter((issue) => !issue.id.startsWith(SIMULATION_ISSUE_PREFIX) && issue.id !== DEMO_NO_ERRORS_ISSUE_ID),
        ],
        syncStatus: failed ? 'warning' : 'saved',
        syncMessage: failed
          ? (result.RuntimeError ?? `Ошибки трансляции: ${result.Errors.length}. См. панель замечаний.`)
          : (result.StopReason ?? successMessage),
      };
    });
  };

  const failRequest = (error: unknown) => {
    set((state) => ({
      simulationState: 'error',
      schemeReport: null,
      syncStatus: 'offline',
      syncMessage: error instanceof TebApiError ? `Симулятор: ${error.message}` : `Сервер моделирования недоступен. ${syncFailureMessage(error)}`,
      modelLogText: appendLogLines(state.modelLogText, [journalLine('Сервер моделирования недоступен.')]),
    }));
  };

  const createSession = async (isCurrent: () => boolean) => {
    const state = get();
    const { project, projectModelIndex, modelText, breakpointLines, simulationMonitoring } = state;
    const bindings = selectMetricBindings(state);
    const modelName = project?.Models[projectModelIndex]?.Name ?? MODEL_NAME;
    const snapshot = newRunSnapshot(state, modelName);
    const result = await api().createSession(modelText, modelName, breakpointLines, simulationMonitoring, true);
    if (!isCurrent()) return null;

    set({ lastSimulationRun: applyRunSnapshot(snapshot, result) });
    applyResult(result, result.State === 'completed' ? 'Моделирование завершено.' : 'Модель оттранслирована.', bindings);
    return result;
  };

  /** Runs a command in the current session, re-creating it if the server forgot it (restart / expiry). */
  const execute = async (commandText: string, isCurrent: () => boolean) => {
    let sessionId = get().simulationSessionId;
    if (!sessionId) {
      const created = await createSession(isCurrent);
      if (!created?.SessionId) {
        return;
      }

      sessionId = created.SessionId;
    }

    const executeInSession = async (id: string) => {
      const bindings = get().simulationSessionBindings;
      const result = await api().execute(id, commandText);
      if (isCurrent() && get().simulationSessionId === id) {
        const snapshot = get().lastSimulationRun;
        if (snapshot?.sessionId === id) {
          const previousActions = snapshot.payload.Run?.RunSettings?.Actions.length;
          if (previousActions !== undefined && result.RunSettings && result.RunSettings.Actions.length < previousActions) return;
          set({ lastSimulationRun: applyRunSnapshot(snapshot, result, commandText) });
        }
        applyResult(result, `Команда ${commandText} выполнена.`, bindings);
      }
    };

    try {
      await executeInSession(sessionId);
    } catch (error) {
      if (!isCurrent() || get().simulationSessionId !== sessionId) return;
      if (error instanceof TebApiError && error.status === 404) {
        set({ simulationSessionId: null, simulationSessionBindings: null, schemeReport: null });
        const created = await createSession(isCurrent);
        if (created?.SessionId) {
          await executeInSession(created.SessionId);
        }

        return;
      }

      throw error;
    }
  };

  /** Opens a document / panel without replacing the simulation status message. */
  const navigateKeepingStatus = (navigate: () => void) => {
    const { syncStatus, syncMessage } = get();
    navigate();
    set({ syncStatus, syncMessage });
  };

  const withBusy = async (action: (isCurrent: () => boolean) => Promise<void>) => {
    const { simulationBusy, simulationContextId } = get();
    if (simulationBusy) {
      return;
    }

    if (!get().modelText.trim()) {
      set({ syncStatus: 'warning', syncMessage: 'Текст модели пуст. Откройте документ "Текст модели" и введите GPSS-модель.' });
      get().activateDocument('model-text');
      return;
    }

    const isCurrent = () => get().simulationContextId === simulationContextId;
    set({ simulationBusy: true, simulationState: 'running', syncStatus: 'syncing', syncMessage: 'Выполняется моделирование...' });
    try {
      await action(isCurrent);
    } catch (error) {
      if (isCurrent()) failRequest(error);
    } finally {
      if (isCurrent()) set({ simulationBusy: false });
    }
  };

  return {
    simulationState: 'idle',
    modelText: '',
    simulationSessionId: null,
    simulationContextId: 0,
    simulationSessionBindings: null,
    simulationReport: null,
    schemeReport: null,
    reportRowTarget: null,
    exampleModelText: null,
    simulationBusy: false,
    commandLineFocusRequest: 0,
    breakpointLines: [],
    modelState: null,
    simulationMonitoring: null,
    simulationFormInputs: null,
    simulationStartCount: 1,

    async loadExampleModel() {
      if (get().project || get().exampleModelText) {
        return;
      }

      try {
        const example = await api().getExample(DEFAULT_EXAMPLE_ID);
        set((state) => ({
          exampleModelText: example.Id === DEFAULT_EXAMPLE_ID ? example.Text : null,
          modelText: !state.project && !state.modelText.trim() ? example.Text : state.modelText,
        }));
      } catch {
        // Offline: the model text stays empty until the server is reachable.
      }
    },

    setModelText(text) {
      // A changed model invalidates the translated session.
      set((state) =>
        text === state.modelText
          ? state
          : {
              ...resetSimulationContext(state),
              modelText: text,
              modelTextTarget: null,
              issues: state.issues.filter((issue) => !issue.id.startsWith(`${SIMULATION_ISSUE_PREFIX}translation-`)),
              syncMessage: 'Текст модели изменён.',
            },
      );
    },

    async validateModelText() {
      await withBusy(async (isCurrent) => {
        const result = await api().translate(get().modelText);
        if (!isCurrent()) return;

        applyResult({ ...result, State: result.Success ? 'idle' : 'error' }, 'Трансляция модели выполнена без ошибок.');
        if (!result.Success) {
          navigateKeepingStatus(() => get().openIssuesPanel());
        }
      });
    },

    async startSimulation() {
      await withBusy(async (isCurrent) => {
        const startCount = Math.max(1, get().simulationStartCount);
        set((state) => ({
          simulationSessionId: null,
          simulationSessionBindings: null,
          schemeReport: null,
          openDocuments: withDocument(state.openDocuments, 'model-log'),
        }));
        const created = await createSession(isCurrent);
        if (!created) return;

        if (created.SessionId && created.State === 'idle') {
          // The model has no START statement: run it for the default termination count (1, or the form's).
          await execute(`START ${startCount}`, isCurrent);
        }

        if (!isCurrent()) return;

        const { simulationState } = get();
        if (simulationState === 'completed') {
          navigateKeepingStatus(() => get().activateDocument('std-report'));
        } else if (!created.Success) {
          navigateKeepingStatus(() => {
            get().activateDocument(created.Errors.length ? 'model-text' : 'model-log');
            get().openIssuesPanel();
          });
        }
      });
    },

    async stopSimulation() {
      if (!get().simulationSessionId) {
        set({ simulationState: 'stopped', syncStatus: 'saved', syncMessage: 'Моделирование не выполняется.' });
        return;
      }

      await withBusy(async (isCurrent) => {
        await execute('HALT', isCurrent);
        if (isCurrent()) set({ simulationState: 'stopped' });
      });
    },

    async runSimulationCommand(command) {
      switch (command) {
        case 'conduct':
          await withBusy(async (isCurrent) => {
            set({ simulationSessionId: null, simulationSessionBindings: null, schemeReport: null });
            await createSession(isCurrent);
          });
          return;
        case 'show':
        case 'custom':
          get().activateDocument('model-log');
          get().requestCommandLineFocus();
          return;
        default: {
          const { simulationContextId } = get();
          await get().executeSimulationCommand(COMMAND_TEXT[command] ?? command.toUpperCase());
          if (command === 'step' && get().simulationContextId === simulationContextId) {
            get().activateDocument('model-state');
          }
        }
      }
    },

    async executeSimulationCommand(commandText) {
      const text = commandText.trim();
      if (!text) {
        return;
      }

      set((state) => ({ modelLogText: appendLogLines(state.modelLogText, [journalLine(`> ${text}`)]) }));
      await withBusy((isCurrent) => execute(text, isCurrent));
    },

    openMetricReportRow(sectionId, entity) {
      const metrics = selectSchemeReport(get());
      const section = metrics?.report.Sections.find((item) => item.Id === sectionId);
      const rowIndex = section?.Rows.findIndex((row) => row[0]?.toUpperCase() === entity.toUpperCase()) ?? -1;
      if (!metrics || rowIndex < 0) return;

      set((state) => ({
        reportRowTarget: { report: metrics.report, sectionId, rowIndex, id: (state.reportRowTarget?.id ?? 0) + 1 },
      }));
      get().activateDocument('std-report');
    },

    requestCommandLineFocus() {
      set((state) => ({ commandLineFocusRequest: state.commandLineFocusRequest + 1 }));
    },

    async toggleBreakpoint(line) {
      const { breakpointLines, modelState, simulationSessionId, simulationContextId } = get();
      const block = modelState ? modelState.blockLines.indexOf(line) + 1 : 0;
      if (modelState && block === 0) {
        set({ syncStatus: 'warning', syncMessage: `В строке ${line} нет блока: точку останова поставить нельзя.` });
        return;
      }

      const enabled = !breakpointLines.includes(line);
      set({
        breakpointLines: enabled ? [...breakpointLines, line].sort((a, b) => a - b) : breakpointLines.filter((item) => item !== line),
        syncStatus: 'saved',
        syncMessage: enabled ? `Точка останова в строке ${line}.` : `Точка останова в строке ${line} снята.`,
      });

      // The running session gets the stop condition at once; new sessions receive all breakpoint lines.
      if (simulationSessionId && block > 0) {
        const isCurrent = () => get().simulationContextId === simulationContextId;
        try {
          await execute(enabled ? `STOP ,${block}` : `STOP ,${block},OFF`, isCurrent);
        } catch (error) {
          if (isCurrent()) failRequest(error);
        }
      }
    },

    async clearBreakpoints() {
      set({ breakpointLines: [], syncStatus: 'saved', syncMessage: 'Все точки останова сняты.' });
      const { simulationSessionId, simulationContextId } = get();
      if (simulationSessionId) {
        const isCurrent = () => get().simulationContextId === simulationContextId;
        try {
          await execute('STOP', isCurrent);
        } catch (error) {
          if (isCurrent()) failRequest(error);
        }
      }
    },
  };
};
