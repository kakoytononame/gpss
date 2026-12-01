import type { StateCreator } from 'zustand';
import { createProjectApi } from '../../../../shared/api/projectApi';
import type { GenerationMessage, StudioModel, StudioTebNode } from '../../../../shared/types/project';
import { emptyScheme, replaceSchemeAtPath, schemeAtPath } from '../../model/projectScheme';
import { saveLibraryType } from '../../model/tebLibraries';
import { projectTebTests } from '../../model/tebTests';
import type { LibraryTypeSliceActions, TebEditorStore } from '../types';

function templateChecks(node: StudioTebNode): StudioTebNode[] {
  return [node, ...(node.Child?.Nodes.flatMap(templateChecks) ?? [])];
}

function describeError(message: GenerationMessage): string {
  return message.Teb ? `«${message.Teb}». ${message.Message}` : message.Message;
}

function referencedLabel(message: GenerationMessage): string | undefined {
  return /Метка "([^"]+)" не определена\./.exec(message.Message)?.[1];
}

export const createLibraryTypeSlice: StateCreator<TebEditorStore, [], [], LibraryTypeSliceActions> = (set, get) => {
  let saving = false;

  return {
    async saveSelectedLibraryType(options, expectedNodeId) {
      if (saving || get().projectBusy) {
        throw new Error('Дождитесь окончания операции с проектом.');
      }

      get().flushSchemeToProject();
      const { project, projectModelIndex, schemePath, schemeSelection, schemeNodes, apiBaseUrl } = get();
      const model = project?.Models[projectModelIndex];
      const scheme = schemeAtPath(model, schemePath);
      const selectedId = schemeSelection?.type === 'node' ? schemeSelection.id : undefined;
      const node = scheme?.Nodes.find((item) => item.Id === selectedId);
      if (!project || !model?.Scheme || !scheme || !node || (expectedNodeId && expectedNodeId !== node.Id)) {
        throw new Error('Выберите ТЭБ на схеме открытого проекта.');
      }

      saving = true;
      try {
        const updated = saveLibraryType(project, node, options);
        const library = updated.Libraries.find((entry) => !project.Libraries.includes(entry));
        const template = library?.Classes.at(-1)?.Template;
        if (!template || !library) {
          throw new Error('Не удалось подготовить шаблон ТЭБа.');
        }

        const instance = { ...template, NameInModel: node.NameInModel || 'teb1' };
        const validationScheme = { ...emptyScheme(), Nodes: [instance] };
        const validationModel: StudioModel = { ...model, Scheme: validationScheme };
        const checks = projectTebTests(validationModel, null).filter((check) => check.status === 'failed');
        const problems = checks.map((check) => `«${check.group}». ${check.message}`);
        for (const entry of templateChecks(instance)) {
          const names = entry.Parameters.map((parameter) => parameter.NameInModel.trim().toLowerCase()).filter(Boolean);
          if (new Set(names).size !== names.length) {
            problems.push(`«${entry.Header}». Имена параметров повторяются.`);
          }
        }

        if (problems.length > 0) {
          throw new Error(problems.join('\n'));
        }

        const api = createProjectApi(apiBaseUrl);
        const generation = await api.generate(validationScheme, template.Header);
        const errors = generation.Messages.filter(
          (message) =>
            message.Severity === 'error' &&
            !(
              (template.Kind === 'data' || template.Kind === 'transaction') &&
              message.Message === 'Строка 0 сгенерированного текста: Модель не содержит ни одного блока.'
            ),
        );
        const contextual = errors.filter((error) => !error.NodeId && referencedLabel(error));
        const intrinsic = errors.filter((error) => !contextual.includes(error));
        if (intrinsic.length > 0) {
          throw new Error(errors.map(describeError).join('\n'));
        }

        if (contextual.length > 0) {
          // Check unresolved labels in the original model, with the edited template in the original slot.
          const contextualNode = { ...instance, Id: node.Id };
          const linkedScheme = { ...scheme, Nodes: scheme.Nodes.map((entry) => (entry.Id === node.Id ? contextualNode : entry)) };
          const contextualScheme = replaceSchemeAtPath(model, schemePath, linkedScheme).Scheme;
          if (!contextualScheme) {
            throw new Error(contextual.map(describeError).join('\n'));
          }

          const linkedGeneration = await api.generate(contextualScheme, model.Name);
          const subtree = templateChecks(contextualNode);
          const unresolvedLabels = new Set(contextual.map(referencedLabel));
          const linkedErrors = linkedGeneration.Messages.filter(
            (message) =>
              message.Severity === 'error' &&
              (subtree.some((entry) => (message.NodeId ? entry.Id === message.NodeId : entry.Header === message.Teb)) ||
                (!message.NodeId && !message.Teb && unresolvedLabels.has(referencedLabel(message)))),
          );
          if (linkedErrors.length > 0) {
            throw new Error(linkedErrors.map(describeError).join('\n'));
          }
        }

        const current = get();
        if (current.project !== project || current.projectBusy || current.schemeSelection !== schemeSelection || current.schemeNodes !== schemeNodes) {
          throw new Error('Проект или выбранный ТЭБ изменился во время проверки. Повторите сохранение.');
        }

        const contextNote =
          template.Kind === 'transaction'
            ? ' Генератор не проверяет ТЭБы транзакта.'
            : contextual.length > 0
              ? ` Шаблон использует метки текущей модели. ${contextual.map(describeError).join(' ')}`
              : '';
        set({
          project: updated,
          projectDirty: true,
          syncStatus: contextNote ? 'warning' : 'saved',
          syncMessage: `Тип «${template.Header}» добавлен в библиотеку «${library.Name}». Чтобы записать изменения, сохраните проект.${contextNote}`,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Не удалось проверить шаблон ТЭБа.';
        if (get().project === project) {
          set({ syncStatus: 'warning', syncMessage: `Тип блока не сохранён. ${message}` });
        }

        throw new Error(message);
      } finally {
        saving = false;
      }
    },
  };
};
