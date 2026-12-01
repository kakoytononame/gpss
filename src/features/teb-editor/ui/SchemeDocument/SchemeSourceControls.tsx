import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import { matchesSource, selectLineSources, selectSchemeSourceIssue } from '../../store/generationSources';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import './SchemeSourceControls.css';

export function SchemeSourceControls() {
  const issue = useTebEditorStore(selectSchemeSourceIssue);
  const lineSources = useTebEditorStore(selectLineSources);
  const modelText = useTebEditorStore((state) => state.modelText);
  const selection = useTebEditorStore((state) => state.schemeSelection);
  const path = useTebEditorStore((state) => state.schemePath);
  const returnTarget = useTebEditorStore((state) => state.modelTextSourceReturn);
  const showModelTextLine = useTebEditorStore((state) => state.showModelTextLine);
  const openProjectTeb = useTebEditorStore((state) => state.openProjectTeb);
  const setActiveTab = useTebEditorStore((state) => state.setActiveTab);
  const openRightPanel = useTebEditorStore((state) => state.openRightPanel);
  const generateModelText = useTebEditorStore((state) => state.generateModelText);
  const projectBusy = useTebEditorStore((state) => state.projectBusy);

  const matchingLines = lineSources?.filter((row) => row.Sources.some((source) => matchesSource(source, path, selection)));
  const textLines = matchingLines?.length ? modelText.split('\n') : [];
  const returnLine = lineSources && returnTarget && matchesSource(returnTarget.source, path, selection) ? returnTarget.line : null;
  const line =
    returnLine ??
    (lineSources ? issue?.line : null) ??
    matchingLines?.find((row) => !/^\s*(?:[;*]|$)/.test(textLines[row.Line - 1]))?.Line ??
    matchingLines?.[0]?.Line;

  function editSource() {
    const source = issue?.source;
    if (source?.NodeId) {
      openProjectTeb(source.NodeId);
      if (source.PortDirection) setActiveTab(source.PortDirection === 'input' ? 'inputs' : 'outputs');
      else if (source.SourceLine) setActiveTab('gpss-model');
      else setActiveTab('gpss-objects');
    } else if (source?.LinkId) {
      openRightPanel('properties');
    }
  }

  const omittedTransition = lineSources && selection?.type === 'link' && !line;
  if (!issue && !line && !omittedTransition) return null;

  return (
    <div className="scheme-source-controls">
      {issue ? (
        <p id="scheme-source-issue" className={issue.type === 'error' ? 'is-error' : ''}>
          {typeof issue.source?.PortId === 'number' ? (
            <strong>
              {issue.source.PortDirection === 'input' ? 'Вход' : 'Выход'} №{issue.source.PortId}.{' '}
            </strong>
          ) : null}
          {issue.description}
        </p>
      ) : null}
      {omittedTransition && !issue ? <span>У выбранной связи нет отдельной строки GPSS.</span> : null}
      <div className="scheme-source-controls__actions">
        {line ? (
          <IconButton
            label="К строке GPSS"
            title="Открыть строку сгенерированного текста"
            onClick={() => showModelTextLine(line, line === issue?.line ? (issue.source?.Operand ?? undefined) : undefined)}
          />
        ) : null}
        {issue ? (
          <>
            <IconButton label="Исправить" title="Открыть источник замечания для редактирования" onClick={editSource} />
            <IconButton
              label="Перепроверить схему"
              title="Сгенерировать и проверить модель ещё раз"
              onClick={() => void generateModelText()}
              disabled={projectBusy}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
