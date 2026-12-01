import type { SavedSimulationRun } from '../../../shared/types/result';
import type { SimulationResult } from '../../../shared/types/simulation';
import type { ResultSliceState, TebEditorStore } from './types';

type Snapshot = NonNullable<ResultSliceState['lastSimulationRun']>;

export function newRunSnapshot(state: TebEditorStore, modelName: string): Snapshot {
  const form = state.simulationFormInputs?.ModelText === state.modelText ? state.simulationFormInputs : null;
  const monitoring = state.simulationMonitoring?.monitors.length ? state.simulationMonitoring : null;

  return {
    projectId: state.project?.Id ?? null,
    modelIndex: state.projectModelIndex,
    sessionId: null,
    payload: {
      ModelName: modelName.trim() || 'Модель',
      ModelText: state.modelText,
      FormName: form?.FormName ?? null,
      Inputs: form?.Inputs ?? [],
      StartCount: form ? state.simulationStartCount : null,
      Report: null,
      Run: {
        State: 'idle',
        Errors: [],
        RuntimeError: null,
        Journal: [],
        BreakpointLines: state.breakpointLines,
        Monitoring: monitoring,
        Actions: [],
        Clock: 0,
        TerminationCount: 0,
        StopReason: null,
      },
    },
  };
}

export function applyRunSnapshot(snapshot: Snapshot, result: SimulationResult, command?: string): Snapshot {
  const run = snapshot.payload.Run!;
  const updated: SavedSimulationRun = {
    ...run,
    State: result.State,
    Errors: result.Errors,
    RuntimeError: result.RuntimeError,
    StopReason: result.StopReason ?? null,
    Journal: result.RunJournal ?? [...run.Journal, ...(command ? [`> ${command}`] : []), ...result.Journal],
    Clock: result.Clock,
    TerminationCount: result.TerminationCount,
    Actions: result.RunSettings?.Actions ?? (command ? [...run.Actions, { Command: command }] : run.Actions),
    RunSettings: result.RunSettings,
  };

  return {
    ...snapshot,
    sessionId: result.SessionId ?? snapshot.sessionId,
    payload: { ...snapshot.payload, Report: result.Report, Run: updated },
  };
}

export function belongsToCurrentModel(state: TebEditorStore, snapshot: { projectId: string | null; modelIndex: number } | null) {
  return snapshot?.projectId === (state.project?.Id ?? null) && snapshot.modelIndex === state.projectModelIndex;
}
