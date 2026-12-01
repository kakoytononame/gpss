import { useEffect, useMemo, useRef, useState } from 'react';
import type { GenerationSource } from '../../../../shared/types/project';
import runSimIcon from '../../../../shared/assets/icons/run-sim.png';
import saveIcon from '../../../../shared/assets/icons/save.png';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import { collectNames } from '../../model/gpssSyntax';
import { schemeAtPath } from '../../model/projectScheme';
import { selectLineSources } from '../../store/generationSources';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { GpssCodeEditor, type GpssCodeEditorHandle } from './GpssCodeEditor';
import '../BaseDocument/BaseDocument.css';
import './ModelTextDocument.css';

const ERROR_LINE_PATTERN = /^Строка (\d+):/;

/** Full GPSS World model of the project; this is the text that is translated and simulated. */
export function ModelTextDocument() {
  const text = useTebEditorStore((state) => state.modelText);
  const modelFontSize = useTebEditorStore((state) => state.modelFontSize);
  const simulationBusy = useTebEditorStore((state) => state.simulationBusy);
  const issues = useTebEditorStore((state) => state.issues);
  const lineSources = useTebEditorStore(selectLineSources);
  const projectModel = useTebEditorStore((state) => state.project?.Models[state.projectModelIndex]);
  const showGeneratedLineSource = useTebEditorStore((state) => state.showGeneratedLineSource);
  const modelTextTarget = useTebEditorStore((state) => state.modelTextTarget);
  const setModelText = useTebEditorStore((state) => state.setModelText);
  const setStatusMessage = useTebEditorStore((state) => state.setStatusMessage);
  const saveWorkspaceSnapshot = useTebEditorStore((state) => state.saveWorkspaceSnapshot);
  const validateModelText = useTebEditorStore((state) => state.validateModelText);
  const startSimulation = useTebEditorStore((state) => state.startSimulation);
  const breakpointLines = useTebEditorStore((state) => state.breakpointLines);
  const toggleBreakpoint = useTebEditorStore((state) => state.toggleBreakpoint);
  // The simulation stopped before a block: highlight the line of that block.
  const currentLine = useTebEditorStore((state) => {
    const model = state.modelState;
    const next = model?.stopReason
      ? model.transactions.find((transaction) => model.stopReason?.includes(`транзакт ${transaction.Number} `))?.NextBlock
      : undefined;
    return next ? (model?.blockLines[next - 1] ?? null) : null;
  });
  const editorRef = useRef<GpssCodeEditorHandle | null>(null);
  const [namesVisible, setNamesVisible] = useState(false);
  const [nameFilter, setNameFilter] = useState('');
  const [selectedLine, setSelectedLine] = useState(modelTextTarget?.line ?? 1);
  const [chosenOrigin, setChosenOrigin] = useState({ line: 0, index: 0 });

  const sourcesByLine = useMemo(() => new Map(lineSources?.map((row) => [row.Line, row.Sources])), [lineSources]);
  const origins = sourcesByLine.get(selectedLine) ?? [];
  const originIndex = chosenOrigin.line === selectedLine && chosenOrigin.index < origins.length ? chosenOrigin.index : 0;

  useEffect(() => {
    if (modelTextTarget) editorRef.current?.revealLine(modelTextTarget.line, modelTextTarget.operand);
  }, [modelTextTarget]);

  function goToSource(line: number, index = 0) {
    const source = sourcesByLine.get(line)?.[index];
    if (source) showGeneratedLineSource(line, source);
  }

  function sourceLabel(source: GenerationSource) {
    const scheme = schemeAtPath(projectModel, source.SchemePath);
    const path = source.SchemePath.map((id, index) => {
      const parent = schemeAtPath(projectModel, source.SchemePath.slice(0, index));
      return parent?.Nodes.find((node) => node.Id === id)?.Header || id;
    });
    const link = scheme?.Links.find((item) => item.Id === source.LinkId);
    const name = source.LinkId
      ? `Связь ${scheme?.Nodes.find((node) => node.Id === link?.FromNodeId)?.Header || link?.FromNodeId || ''} → ${scheme?.Nodes.find((node) => node.Id === link?.ToNodeId)?.Header || link?.ToNodeId || ''}`
      : scheme?.Nodes.find((node) => node.Id === source.NodeId)?.Header || source.NodeId;
    return [...path, name].join(' / ');
  }

  // Translation errors are reported as "Строка N: ..." issues pointing at this document.
  const errorsByLine = useMemo(() => {
    const errors = new Map<number, string>();
    for (const issue of issues) {
      if (issue.type !== 'error' || (issue.generationModelIndex === undefined ? issue.documentId !== 'model-text' : lineSources === null)) continue;
      const line = issue.line ?? Number(ERROR_LINE_PATTERN.exec(issue.description)?.[1]);
      if (line > 0 && !errors.has(line)) errors.set(line, issue.description);
    }
    return errors;
  }, [issues, lineSources]);
  const errorLines = useMemo(() => new Set(errorsByLine.keys()), [errorsByLine]);
  const selectedError = errorsByLine.get(selectedLine);
  const names = useMemo(() => (namesVisible ? collectNames(text) : []), [namesVisible, text]);
  const visibleNames = names.filter((entry) => entry.name.toLowerCase().includes(nameFilter.trim().toLowerCase()));
  const firstError = Math.min(...errorLines);

  return (
    <section className={`placeholder-document model-text-document${selectedError ? ' has-diagnostic' : ''}`}>
      <div className="placeholder-document__header">
        <h2>Текст модели</h2>
        <div className="placeholder-document__actions">
          <IconButton icon={saveIcon} label="Сохранить" title="Сохранить текст модели" onClick={() => void saveWorkspaceSnapshot()} />
          <IconButton label="Проверить" title="Оттранслировать модель и показать ошибки" disabled={simulationBusy} onClick={() => void validateModelText()} />
          <IconButton
            label="К схеме"
            title="Показать источник строки на схеме (Alt+Enter)"
            disabled={!origins.length}
            onClick={() => goToSource(selectedLine, originIndex)}
          />
          {origins.length > 1 ? (
            <select
              aria-label="Источник строки GPSS"
              value={originIndex}
              onChange={(event) => setChosenOrigin({ line: selectedLine, index: Number(event.target.value) })}
            >
              {origins.map((source, index) => (
                <option key={index} value={index}>
                  {sourceLabel(source)}
                </option>
              ))}
            </select>
          ) : null}
          <IconButton
            label="К ошибке"
            title="Перейти к первой строке с ошибкой"
            disabled={errorLines.size === 0}
            onClick={() => editorRef.current?.revealLine(firstError)}
          />
          <IconButton
            label="Таблица имён"
            title="Показать таблицу имён модели (переход к определению — F12)"
            onClick={() => setNamesVisible((visible) => !visible)}
          />
          <IconButton icon={runSimIcon} label="Запустить" title="Запустить моделирование" disabled={simulationBusy} onClick={() => void startSimulation()} />
        </div>
      </div>
      {selectedError ? (
        <p className="model-text-document__diagnostic" id="model-text-line-diagnostic">
          {selectedError}
        </p>
      ) : null}
      <div className={namesVisible ? 'model-text-document__body has-names' : 'model-text-document__body'}>
        <GpssCodeEditor
          ref={editorRef}
          value={text}
          fontSize={modelFontSize}
          label="Текст GPSS модели"
          descriptionId={selectedError ? 'model-text-line-diagnostic' : undefined}
          placeholder="; Текст модели GPSS World. Пример загружается с сервера моделирования."
          errorLines={errorLines}
          breakpointLines={breakpointLines}
          currentLine={currentLine}
          onToggleBreakpoint={(line) => void toggleBreakpoint(line)}
          onChange={setModelText}
          onSelectLine={setSelectedLine}
          onGoToSource={(line) => goToSource(line, line === selectedLine ? originIndex : 0)}
          onDefinitionMissing={(name) => setStatusMessage(`Определение «${name}» в тексте модели не найдено.`, 'warning')}
        />
        {namesVisible ? (
          <aside className="names-table" aria-label="Таблица имён">
            <input
              type="search"
              placeholder="Поиск имени"
              aria-label="Поиск имени"
              value={nameFilter}
              onChange={(event) => setNameFilter(event.target.value)}
            />
            <table>
              <thead>
                <tr>
                  <th>Имя</th>
                  <th>Вид</th>
                  <th>Строка</th>
                  <th>Исп.</th>
                </tr>
              </thead>
              <tbody>
                {visibleNames.map((entry) => (
                  <tr key={`${entry.name}-${entry.line}`} onClick={() => editorRef.current?.revealLine(entry.line)}>
                    <td>{entry.name}</td>
                    <td>{entry.kind}</td>
                    <td>{entry.line}</td>
                    <td>{entry.uses}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
