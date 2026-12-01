import type { StateCreator } from 'zustand';
import { createResultApi, type CreateResultRequest } from '../../../../shared/api/resultApi';
import { withDocument } from '../../model/documents';
import { defaultResultName } from '../../model/simulationResults';
import { belongsToCurrentModel } from '../runSnapshot';
import type { ResultSliceActions, ResultSliceState, TebEditorStore } from '../types';

export const initialResultState: ResultSliceState = {
  simulationResults: [],
  selectedResult: null,
  resultsBusy: false,
  resultsError: null,
  comparisonResult: null,
  comparisonBusy: false,
  comparisonError: null,
  lastSimulationRun: null,
  lastExperimentRun: null,
};

function resultRequestError(error: unknown) {
  return error instanceof Error && !(error instanceof TypeError) ? error.message : 'Сервер недоступен.';
}

/**
 * Database of simulation results ("Результаты моделирования" of GPSS Studio): single experiments saved after
 * a form run and series saved after an experiment, kept on the server per project.
 */
export const createResultSlice: StateCreator<TebEditorStore, [], [], ResultSliceState & ResultSliceActions> = (set, get) => {
  const api = () => createResultApi(get().apiBaseUrl);
  let openRequest = 0;
  let comparisonRequest = 0;

  /** Saves a result and adds it to the tree; after an automatic save the run's status message is kept and completed. */
  const save = async (request: Omit<CreateResultRequest, 'ProjectId'>, auto = false, projectId = get().project?.Id ?? null) => {
    try {
      const created = await api().create({ ...request, ProjectId: projectId });
      if ((get().project?.Id ?? null) !== projectId) return;
      set((state) => ({
        simulationResults: [
          ...state.simulationResults.filter((item) => item.Id !== created.Id),
          { Id: created.Id, ProjectId: created.ProjectId, Kind: created.Kind, Name: created.Name, CreatedAt: created.CreatedAt },
        ],
        syncStatus: auto ? state.syncStatus : 'saved',
        syncMessage: `${auto ? `${state.syncMessage} ` : ''}Результат «${created.Name}» сохранён.`.trim(),
      }));
    } catch (error) {
      if ((get().project?.Id ?? null) === projectId) {
        set({ syncStatus: 'warning', syncMessage: `Результат моделирования не сохранён. ${resultRequestError(error)}` });
      }
    }
  };

  return {
    ...initialResultState,

    async loadResults() {
      const projectId = get().project?.Id ?? null;
      try {
        const results = await api().list(projectId);
        if ((get().project?.Id ?? null) === projectId) {
          set({ simulationResults: results });
        }
      } catch {
        // Offline: the tree shows no results until the server is reachable.
      }
    },

    async openResult(id) {
      const request = ++openRequest;
      const projectId = get().project?.Id ?? null;
      const isCurrent = () => request === openRequest && (get().project?.Id ?? null) === projectId && get().resultsBusy;
      set((state) => ({
        resultsBusy: true,
        resultsError: null,
        openDocuments: withDocument(state.openDocuments, 'results'),
        activeDocument: 'results',
        compactPanel: null,
      }));
      try {
        const result = await api().get(id);
        if (!isCurrent()) return;
        if (result.ProjectId !== projectId) throw new Error('Результат сохранён в другом проекте.');
        comparisonRequest++;
        set({
          selectedResult: result,
          resultsBusy: false,
          comparisonResult: null,
          comparisonBusy: false,
          comparisonError: null,
          syncStatus: 'saved',
          syncMessage: `Открыт результат «${result.Name}».`,
        });
      } catch (error) {
        if (!isCurrent()) return;
        const message = `Результат не открыт. ${resultRequestError(error)}`;
        set({ resultsBusy: false, resultsError: message, syncStatus: 'offline', syncMessage: message });
      }
    },

    async compareResult(id) {
      const request = ++comparisonRequest;
      const { selectedResult: selected } = get();
      const canCompare = Boolean(id && selected && selected.Id !== id);
      set({ comparisonResult: null, comparisonError: null, comparisonBusy: canCompare });
      if (!id || !selected || !canCompare) return;
      const isCurrent = () => request === comparisonRequest && get().selectedResult?.Id === selected.Id && get().comparisonBusy;
      try {
        const result = await api().get(id);
        if (!isCurrent()) return;
        if (result.ProjectId !== selected.ProjectId || result.Kind !== selected.Kind) throw new Error('Выберите результат того же вида из этого проекта.');
        set({ comparisonResult: result, comparisonBusy: false });
      } catch (error) {
        if (isCurrent()) set({ comparisonBusy: false, comparisonError: `Сравнение не загружено. ${resultRequestError(error)}` });
      }
    },

    async saveSimulationResult({ auto = false } = {}) {
      const state = get();
      const snapshot = state.lastSimulationRun;
      if (!snapshot || !belongsToCurrentModel(state, snapshot)) {
        set({ syncStatus: 'warning', syncMessage: 'Нет результатов моделирования для сохранения.' });
        return;
      }

      await save(
        {
          Kind: 'single',
          Name: defaultResultName('single', new Date(), snapshot.payload.FormName),
          Payload: snapshot.payload,
        },
        auto,
      );
    },

    async saveExperimentResult({ auto = false, snapshot = get().lastExperimentRun } = {}) {
      const state = get();
      if (!snapshot || (!auto && !belongsToCurrentModel(state, snapshot))) {
        if (auto) return;
        set({ syncStatus: 'warning', syncMessage: 'Нет результатов серии экспериментов для сохранения.' });
        return;
      }

      await save(
        {
          Kind: 'series',
          Name: defaultResultName('series', new Date()),
          Payload: snapshot.payload,
        },
        auto,
        snapshot.projectId,
      );
    },

    async renameResult(id, name) {
      const trimmed = name.trim();
      if (!trimmed) {
        return;
      }

      try {
        const renamed = await api().rename(id, trimmed);
        set((state) => ({
          simulationResults: state.simulationResults.map((item) => (item.Id === id ? { ...item, Name: renamed.Name } : item)),
          selectedResult: state.selectedResult?.Id === id ? { ...state.selectedResult, Name: renamed.Name } : state.selectedResult,
          comparisonResult: state.comparisonResult?.Id === id ? { ...state.comparisonResult, Name: renamed.Name } : state.comparisonResult,
          syncStatus: 'saved',
          syncMessage: `Результат переименован в «${renamed.Name}».`,
        }));
      } catch (error) {
        set({ syncStatus: 'offline', syncMessage: `Результат не переименован. ${resultRequestError(error)}` });
      }
    },

    async deleteResult(id) {
      try {
        await api().remove(id);
        set((state) => ({
          simulationResults: state.simulationResults.filter((item) => item.Id !== id),
          selectedResult: state.selectedResult?.Id === id ? null : state.selectedResult,
          comparisonResult: state.selectedResult?.Id === id || state.comparisonResult?.Id === id ? null : state.comparisonResult,
          syncStatus: 'saved',
          syncMessage: 'Результат удалён.',
        }));
      } catch (error) {
        set({ syncStatus: 'offline', syncMessage: `Результат не удалён. ${resultRequestError(error)}` });
      }
    },
  };
};
