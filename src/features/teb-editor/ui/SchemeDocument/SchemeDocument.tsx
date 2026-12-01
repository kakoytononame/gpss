import { Fragment, useEffect, useMemo, useRef, useState, type DragEvent, type PointerEvent, type WheelEvent } from 'react';
import { readLibraryPayload, type LibraryDropPayload } from '../../../../shared/lib/libraryDrag';
import { clamp } from '../../../../shared/lib/utils';
import type { StudioTebNode } from '../../../../shared/types/project';
import type { SchemeNode } from '../../../../shared/types/teb';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import { pathHeaders, schemeAtPath, schemeExtent } from '../../model/projectScheme';
import { SIMULATION_STATE_LABELS } from '../../model/simulationLabels';
import { linkUsesFirstAvailable } from '../../model/linkInsertion';
import { selectSchemeReport, useTebEditorStore } from '../../store/useTebEditorStore';
import { metricsForLevel } from './schemeMetrics';
import { findLibraryPlacement } from './libraryPlacement';
import {
  buildLinkId,
  center,
  clampNodePosition,
  containsPoint,
  createNodeFromLibraryItem,
  curvedLinkPath,
  DEFAULT_CANVAS,
  fitToViewport,
  MAX_SCHEME_ZOOM,
  MIN_SCHEME_ZOOM,
  pointForPort,
  SCHEME_GRID,
  SCHEME_MARGIN,
  SCHEME_ZOOM_STEP,
  snapToGrid,
  type Bounds,
  type Point,
  type SchemePort,
} from './schemeGeometry';
import { SchemeLibraryPicker } from './SchemeLibraryPicker';
import { SchemeLibraryTypeDialog } from './SchemeLibraryTypeDialog';
import { SchemeMinimap } from './SchemeMinimap';
import { SchemeNodeView } from './SchemeNodeView';
import '../BaseDocument/BaseDocument.css';
import './SchemeDocument.css';

interface NodeDrag {
  id: string;
  offsetX: number;
  offsetY: number;
}

interface Pan {
  startX: number;
  startY: number;
  scrollLeft: number;
  scrollTop: number;
  moved: boolean;
}

interface ConnectionDrag {
  fromId: string;
  port: SchemePort;
  start: Point;
  current: Point;
}

/** The connection tooltip stays this far from the right edge of the canvas. */
const TOOLTIP_RIGHT_MARGIN = 60;

function isEditableElement(element: Element | null): boolean {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement ||
    element?.getAttribute('contenteditable') === 'true'
  );
}

export function SchemeDocument() {
  const startSimulation = useTebEditorStore((state) => state.startSimulation);
  const stopSimulation = useTebEditorStore((state) => state.stopSimulation);
  const setStatusMessage = useTebEditorStore((state) => state.setStatusMessage);
  const simulationState = useTebEditorStore((state) => state.simulationState);
  const nodes = useTebEditorStore((state) => state.schemeNodes);
  const links = useTebEditorStore((state) => state.schemeLinks);
  const selection = useTebEditorStore((state) => state.schemeSelection);
  const setNodes = useTebEditorStore((state) => state.setSchemeNodes);
  const setLinks = useTebEditorStore((state) => state.setSchemeLinks);
  const setSelection = useTebEditorStore((state) => state.setSchemeSelection);
  const resetScheme = useTebEditorStore((state) => state.resetScheme);
  const openRightPanel = useTebEditorStore((state) => state.openRightPanel);
  const openSchemeNode = useTebEditorStore((state) => state.openSchemeNode);
  const openProjectTeb = useTebEditorStore((state) => state.openProjectTeb);
  const project = useTebEditorStore((state) => state.project);
  const projectModel = useTebEditorStore((state) => state.project?.Models[state.projectModelIndex]);
  const schemePath = useTebEditorStore((state) => state.schemePath);
  const metricsVisible = useTebEditorStore((state) => state.schemeMetricsVisible);
  const setMetricsVisible = useTebEditorStore((state) => state.setSchemeMetricsVisible);
  const report = useTebEditorStore(selectSchemeReport);
  const openMetricReportRow = useTebEditorStore((state) => state.openMetricReportRow);
  const simulationBusy = useTebEditorStore((state) => state.simulationBusy);
  const nodeMetrics = useMemo(() => metricsForLevel(metricsVisible ? report : null, schemePath), [metricsVisible, report, schemePath]);
  const projectBusy = useTebEditorStore((state) => state.projectBusy);
  const projectDirty = useTebEditorStore((state) => state.projectDirty);
  const leaveToSchemeLevel = useTebEditorStore((state) => state.leaveToSchemeLevel);
  const generateModelText = useTebEditorStore((state) => state.generateModelText);
  const saveProject = useTebEditorStore((state) => state.saveProject);
  const insertProjectLibraryBlock = useTebEditorStore((state) => state.insertProjectLibraryBlock);
  const insertBlockIntoLink = useTebEditorStore((state) => state.insertBlockIntoLink);
  const canUndoInsertion = useTebEditorStore((state) => state.canUndoLinkInsertion());
  const undoLinkInsertion = useTebEditorStore((state) => state.undoLinkInsertion);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const documentRef = useRef<HTMLElement | null>(null);
  const addBlockButtonRef = useRef<HTMLButtonElement | null>(null);
  const insertBlockButtonRef = useRef<HTMLButtonElement | null>(null);
  const saveTypeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'canvas' | { linkId: string } | null>(null);
  const [libraryTypeNode, setLibraryTypeNode] = useState<StudioTebNode | null>(null);
  const [nodeDrag, setNodeDrag] = useState<NodeDrag | null>(null);
  const [connectionDrag, setConnectionDrag] = useState<ConnectionDrag | null>(null);
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [snap, setSnap] = useState(true);
  const [viewport, setViewport] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const panRef = useRef<Pan | null>(null);
  const [panning, setPanning] = useState(false);
  const projectModelIndex = useTebEditorStore((state) => state.projectModelIndex);

  const visibleNodes = useMemo(() => nodes.filter((node) => !node.hidden), [nodes]);
  // Imported schemes can be larger than the default canvas; the surface grows with its content.
  const surface = useMemo(() => (project ? schemeExtent(nodes, DEFAULT_CANVAS) : DEFAULT_CANVAS), [nodes, project]);
  const levelHeaders = useMemo(() => pathHeaders(projectModel, schemePath), [projectModel, schemePath]);
  const nodeById = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
  const selectedNode = selection?.type === 'node' ? (nodeById.get(selection.id) ?? null) : null;
  const selectedLink = selection?.type === 'link' ? links.find((link) => link.id === selection.id && !link.hidden) : undefined;
  const insertionLink = pickerTarget && pickerTarget !== 'canvas' && selectedLink?.id === pickerTarget.linkId ? selectedLink : undefined;
  const insertionScheme = insertionLink ? schemeAtPath(projectModel, schemePath) : null;
  const modelLink = insertionScheme?.Links.find((link) => link.Id === insertionLink?.id);
  const firstAvailable = Boolean(projectModel && modelLink && linkUsesFirstAvailable(projectModel, schemePath, modelLink));
  const linkSettings = modelLink
    ? [
        modelLink.Priority && `приоритет ${modelLink.Priority}`,
        modelLink.Probability && `вероятность ${modelLink.Probability}`,
        modelLink.OrderIndex && `порядок ${modelLink.OrderIndex}`,
        modelLink.Description && 'описание',
        modelLink.GpssText?.trim() && 'GPSS-текст связи',
      ]
        .filter(Boolean)
        .join(', ')
    : '';
  const connectionTarget = connectionDrag ? findConnectionTarget(connectionDrag) : null;

  function findConnectionTarget(drag: ConnectionDrag): SchemeNode | null {
    return visibleNodes.find((node) => node.id !== drag.fromId && containsPoint(node, drag.current)) ?? null;
  }

  function readCanvasPoint(clientX: number, clientY: number): Point {
    const element = canvasRef.current;
    if (!element) {
      return { x: 0, y: 0 };
    }

    const rect = element.getBoundingClientRect();
    return {
      x: clamp((element.scrollLeft + clientX - rect.left) / zoom, 0, surface.width),
      y: clamp((element.scrollTop + clientY - rect.top) / zoom, 0, surface.height),
    };
  }

  function selectNode(node: SchemeNode) {
    setSelection({ type: 'node', id: node.id });
    openRightPanel('properties');
  }

  function handleNodePointerDown(node: SchemeNode, event: PointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = readCanvasPoint(event.clientX, event.clientY);
    selectNode(node);
    setNodeDrag({ id: node.id, offsetX: point.x - node.x, offsetY: point.y - node.y });
  }

  function handlePortPointerDown(node: SchemeNode, port: SchemePort, event: PointerEvent<HTMLSpanElement>) {
    event.stopPropagation();
    selectNode(node);
    setNodeDrag(null);
    setConnectionDrag({ fromId: node.id, port, start: pointForPort(node, port), current: readCanvasPoint(event.clientX, event.clientY) });
    setStatusMessage('Выберите входной блок для создания связи.', 'saved');
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const pan = panRef.current;
    if (pan && canvasRef.current) {
      const dx = event.clientX - pan.startX;
      const dy = event.clientY - pan.startY;
      if (!pan.moved && Math.hypot(dx, dy) > 3) {
        pan.moved = true;
        setPanning(true);
      }

      canvasRef.current.scrollLeft = pan.scrollLeft - dx;
      canvasRef.current.scrollTop = pan.scrollTop - dy;
      return;
    }

    if (connectionDrag) {
      const current = readCanvasPoint(event.clientX, event.clientY);
      setConnectionDrag((drag) => (drag ? { ...drag, current } : null));
      return;
    }

    if (!nodeDrag) {
      return;
    }

    const point = readCanvasPoint(event.clientX, event.clientY);
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === nodeDrag.id
          ? {
              ...node,
              ...clampNodePosition(
                snap ? snapToGrid(point.x - nodeDrag.offsetX) : point.x - nodeDrag.offsetX,
                snap ? snapToGrid(point.y - nodeDrag.offsetY) : point.y - nodeDrag.offsetY,
                node.width,
                node.height,
                surface,
              ),
            }
          : node,
      ),
    );
  }

  function finishConnection(drag: ConnectionDrag) {
    const target = findConnectionTarget(drag);
    setConnectionDrag(null);

    if (!target) {
      setStatusMessage('Создание связи отменено: входной блок не выбран.', 'saved');
      return;
    }

    const existingLink = links.find((link) => !link.hidden && link.from === drag.fromId && link.to === target.id);
    const linkId = existingLink?.id ?? buildLinkId(drag.fromId, target.id);

    if (!existingLink) {
      setLinks((currentLinks) => [...currentLinks, { id: linkId, from: drag.fromId, to: target.id }], 'Связь структурной схемы создана.');
    }

    setSelection({ type: 'link', id: linkId });
    setStatusMessage(existingLink ? 'Такая связь уже существует.' : 'Выход блока связан со входом выбранного блока.', 'saved');
  }

  function handleCanvasPointerDown(event: PointerEvent<HTMLDivElement>) {
    // Dragging the empty canvas scrolls it; a click without movement clears the selection.
    const canvas = canvasRef.current;
    if (!canvas || event.button > 1) {
      return;
    }

    panRef.current = { startX: event.clientX, startY: event.clientY, scrollLeft: canvas.scrollLeft, scrollTop: canvas.scrollTop, moved: false };
  }

  function finishPan() {
    const pan = panRef.current;
    panRef.current = null;
    setPanning(false);
    if (pan && !pan.moved) {
      setSelection(null);
    }

    return pan !== null;
  }

  function handlePointerUp() {
    if (finishPan()) {
      return;
    }

    if (connectionDrag) {
      finishConnection(connectionDrag);
      return;
    }

    setNodeDrag(null);
  }

  function handlePointerLeave() {
    panRef.current = null;
    setPanning(false);
    if (connectionDrag) {
      setConnectionDrag(null);
      setStatusMessage('Создание связи отменено.', 'saved');
    }

    setNodeDrag(null);
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    const canvas = canvasRef.current;
    if (!canvas || (!event.ctrlKey && Math.abs(event.deltaY) < Math.abs(event.deltaX))) {
      return;
    }

    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;
    const logicalX = (canvas.scrollLeft + pointerX) / zoom;
    const logicalY = (canvas.scrollTop + pointerY) / zoom;
    const step = event.deltaY > 0 ? -SCHEME_ZOOM_STEP : SCHEME_ZOOM_STEP;
    const nextZoom = clamp(Number((zoom + step).toFixed(2)), MIN_SCHEME_ZOOM, MAX_SCHEME_ZOOM);

    if (nextZoom === zoom) {
      return;
    }

    setZoom(nextZoom);
    // Keep the point under the cursor in place once the surface has been resized.
    window.requestAnimationFrame(() => {
      canvas.scrollLeft = Math.max(0, logicalX * nextZoom - pointerX);
      canvas.scrollTop = Math.max(0, logicalY * nextZoom - pointerY);
    });
  }

  /** Zooms around the centre of the visible area. */
  function zoomTo(nextZoom: number) {
    const canvas = canvasRef.current;
    const target = clamp(Number(nextZoom.toFixed(2)), MIN_SCHEME_ZOOM, MAX_SCHEME_ZOOM);
    if (!canvas || target === zoom) {
      return;
    }

    const centerX = (canvas.scrollLeft + canvas.clientWidth / 2) / zoom;
    const centerY = (canvas.scrollTop + canvas.clientHeight / 2) / zoom;
    setZoom(target);
    window.requestAnimationFrame(() => {
      canvas.scrollLeft = Math.max(0, centerX * target - canvas.clientWidth / 2);
      canvas.scrollTop = Math.max(0, centerY * target - canvas.clientHeight / 2);
    });
  }

  function fitScheme() {
    const canvas = canvasRef.current;
    if (!canvas || canvas.clientWidth === 0) {
      return;
    }

    const fit = fitToViewport(visibleNodes, { width: canvas.clientWidth, height: canvas.clientHeight });
    setZoom(fit.zoom);
    window.requestAnimationFrame(() => {
      canvas.scrollLeft = fit.scrollLeft;
      canvas.scrollTop = fit.scrollTop;
    });
  }

  function scrollToPoint(point: Point) {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.scrollLeft = Math.max(0, point.x * zoom - canvas.clientWidth / 2);
      canvas.scrollTop = Math.max(0, point.y * zoom - canvas.clientHeight / 2);
    }
  }

  function updateViewport() {
    const canvas = canvasRef.current;
    if (canvas) {
      setViewport({ left: canvas.scrollLeft / zoom, top: canvas.scrollTop / zoom, width: canvas.clientWidth / zoom, height: canvas.clientHeight / zoom });
    }
  }

  function nudgeSelection(dx: number, dy: number) {
    const current = useTebEditorStore.getState().schemeSelection;
    if (current?.type !== 'node') {
      return;
    }

    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === current.id ? { ...node, ...clampNodePosition(node.x + dx, node.y + dy, node.width, node.height, surface) } : node,
      ),
    );
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const payload = readLibraryPayload(event.dataTransfer);

    if (payload) {
      insertLibraryItem(payload, readCanvasPoint(event.clientX, event.clientY));
    }
  }

  function insertLibraryItem(
    payload: LibraryDropPayload,
    point: Point,
    visibleArea?: Bounds,
    split?: { linkId: string; duration?: number; operands?: string },
  ) {
    const node = createNodeFromLibraryItem(payload, point, surface);
    const ref = payload.projectClass;
    if (ref) {
      const template = project?.Libraries.find((library) => library.Id === ref.libraryId)?.Classes.find(
        (entry) => entry.Template.ClassId === ref.classId,
      )?.Template;
      if (!template) {
        setStatusMessage('Этот тип блока отсутствует в открытом проекте.', 'warning');
        return;
      }
      node.width = template.Width || node.width;
      node.height = template.Height || node.height;
      Object.assign(node, clampNodePosition(point.x - node.width / 2, point.y - node.height / 2, node.width, node.height, surface));
    }
    if (visibleArea) {
      const position = findLibraryPlacement(node, visibleArea, visibleNodes) ?? findLibraryPlacement(node, { x: 0, y: 0, ...surface }, visibleNodes);
      if (position) {
        Object.assign(node, position);
      } else if (project) {
        node.y = surface.height + SCHEME_MARGIN;
      } else {
        setStatusMessage(
          'На схеме нет свободного места для блока. Переместите существующие блоки или перетащите новый из библиотеки в нужное место.',
          'warning',
        );
        return;
      }
    }

    if (split) {
      insertBlockIntoLink(split.linkId, payload, { x: node.x, y: node.y }, split.duration, split.operands);
      if (useTebEditorStore.getState().schemeSelection?.type === 'node') openRightPanel('properties');
      return;
    }

    if (ref) {
      const inserted = insertProjectLibraryBlock(ref.libraryId, ref.classId, { x: node.x, y: node.y });
      if (inserted) selectNode(inserted);
      return;
    }
    setNodes((currentNodes) => [...currentNodes, node], `ТЭБ "${payload.label}" добавлен на структурную схему.`);
    selectNode(node);
  }

  function insertFromLibraryPicker(payload: LibraryDropPayload, duration?: number, operands?: string) {
    const canvas = canvasRef.current;
    const schemeDocument = documentRef.current;
    if (!canvas || !schemeDocument) {
      return;
    }

    const view = canvas.getBoundingClientRect();
    const clip = schemeDocument.getBoundingClientRect();
    const start = readCanvasPoint(Math.max(view.left, clip.left), Math.max(view.top, clip.top));
    const end = readCanvasPoint(Math.min(view.left + canvas.clientWidth, clip.right), Math.min(view.top + canvas.clientHeight, clip.bottom));
    const width = Math.max(0, end.x - start.x);
    const height = Math.max(0, end.y - start.y);
    if (pickerTarget && pickerTarget !== 'canvas') {
      const from = insertionLink && nodeById.get(insertionLink.from);
      const to = insertionLink && nodeById.get(insertionLink.to);
      if (!from || !to) return;
      const a = center(from);
      const b = center(to);
      insertLibraryItem(payload, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, { x: 0, y: 0, ...surface }, { linkId: pickerTarget.linkId, duration, operands });
    } else {
      insertLibraryItem(payload, { x: start.x + width / 2, y: start.y + height / 2 }, { ...start, width, height });
    }
    window.requestAnimationFrame(() => {
      const selected = canvas.querySelector<HTMLElement>('.scheme-node.is-selected');
      if (insertionLink) selected?.focus({ preventScroll: true });
      selected?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }

  function closeLibraryPicker() {
    setPickerTarget(null);
    (pickerTarget === 'canvas' ? addBlockButtonRef.current : insertBlockButtonRef.current)?.focus({ preventScroll: true });
  }

  function openLinkPicker(linkId: string) {
    const state = useTebEditorStore.getState();
    if (state.project) state.flushSchemeToProject();
    const reason = state.getLinkInsertionError(linkId);
    if (reason) {
      setStatusMessage(reason, 'warning');
      return;
    }
    setPickerTarget({ linkId });
  }

  function openLibraryTypeDialog() {
    const store = useTebEditorStore.getState();
    store.flushSchemeToProject();
    const currentProject = useTebEditorStore.getState().project;
    const scheme = schemeAtPath(currentProject?.Models[store.projectModelIndex], store.schemePath);
    const node = scheme?.Nodes.find((entry) => entry.Id === selectedNode?.id);
    if (node) {
      setLibraryTypeNode(node);
    } else {
      setStatusMessage('Выберите ТЭБ на схеме открытого проекта.', 'warning');
    }
  }

  function closeLibraryTypeDialog() {
    setLibraryTypeNode(null);
    saveTypeButtonRef.current?.focus({ preventScroll: true });
  }

  function deleteSelection() {
    if (!selection) {
      return;
    }

    if (selection.type === 'node' && nodeById.get(selection.id)?.isBoundary) {
      setStatusMessage('Входы и выходы композитного ТЭБа задаются на вкладках «Входы» и «Выходы» его свойств.', 'warning');
      return;
    }

    if (selection.type === 'node') {
      setNodes((currentNodes) => currentNodes.map((node) => (node.id === selection.id ? { ...node, hidden: true } : node)));
      setLinks((currentLinks) => currentLinks.map((link) => (link.from === selection.id || link.to === selection.id ? { ...link, hidden: true } : link)));
      setStatusMessage('Элемент схемы удалён.', 'saved');
    } else {
      setLinks((currentLinks) => currentLinks.map((link) => (link.id === selection.id ? { ...link, hidden: true } : link)));
      setStatusMessage('Связь схемы удалена.', 'saved');
    }

    setSelection(null);
  }

  const keyActionsRef = useRef({ deleteSelection, nudgeSelection, zoomTo, fitScheme, zoom });
  useEffect(() => {
    keyActionsRef.current = { deleteSelection, nudgeSelection, zoomTo, fitScheme, zoom };
  });

  // Every new scheme level (or project model) is shown whole.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => keyActionsRef.current.fitScheme());
    return () => window.cancelAnimationFrame(frame);
  }, [project?.Id, projectModelIndex, schemePath.length]);

  useEffect(() => {
    updateViewport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, surface.width, surface.height]);

  useEffect(() => {
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    function handleKeyDown(event: KeyboardEvent) {
      if (isEditableElement(document.activeElement)) {
        return;
      }

      const actions = keyActionsRef.current;
      const selected = useTebEditorStore.getState().schemeSelection;
      const state = useTebEditorStore.getState();
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.code === 'KeyZ' && state.canUndoLinkInsertion()) {
        event.preventDefault();
        state.undoLinkInsertion();
      } else if (event.key === 'Delete' && selected) {
        event.preventDefault();
        actions.deleteSelection();
      } else if (event.key in arrows && selected?.type === 'node') {
        event.preventDefault();
        const step = event.shiftKey ? SCHEME_GRID * 5 : event.altKey ? 1 : SCHEME_GRID;
        actions.nudgeSelection(arrows[event.key][0] * step, arrows[event.key][1] * step);
      } else if (event.key === 'Escape' && selected) {
        setSelection(null);
      } else if ((event.ctrlKey || event.metaKey) && (event.key === '=' || event.key === '+')) {
        event.preventDefault();
        actions.zoomTo(actions.zoom + SCHEME_ZOOM_STEP * 2);
      } else if ((event.ctrlKey || event.metaKey) && event.key === '-') {
        event.preventDefault();
        actions.zoomTo(actions.zoom - SCHEME_ZOOM_STEP * 2);
      } else if ((event.ctrlKey || event.metaKey) && event.key === '0') {
        event.preventDefault();
        actions.fitScheme();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSelection]);

  return (
    <section
      className="placeholder-document"
      ref={documentRef}
      onPointerDownCapture={() => {
        // A pointer press can change selection before the focused parameter input would lose focus.
        const focused = document.activeElement;
        if (focused instanceof HTMLInputElement && focused.hasAttribute('data-instance-parameter-input')) {
          focused.blur();
        }
      }}
    >
      <div className="placeholder-document__header">
        {project ? (
          <nav className="scheme-breadcrumb" aria-label="Уровень схемы">
            <button type="button" onClick={() => leaveToSchemeLevel(0)} disabled={schemePath.length === 0}>
              {project.Name} › {projectModel?.Name ?? 'Модель'}
            </button>
            {levelHeaders.map((header, index) => (
              <button type="button" key={schemePath[index]} onClick={() => leaveToSchemeLevel(index + 1)} disabled={index === levelHeaders.length - 1}>
                › {header}
              </button>
            ))}
            {projectDirty ? <span className="scheme-breadcrumb__dirty">изменён</span> : null}
          </nav>
        ) : (
          <h2>Структурная схема</h2>
        )}
        <div className="placeholder-document__actions">
          <button className="icon-button" type="button" ref={addBlockButtonRef} aria-haspopup="dialog" onClick={() => setPickerTarget('canvas')}>
            Добавить блок
          </button>
          {selectedLink && (
            <button className="icon-button" type="button" ref={insertBlockButtonRef} aria-haspopup="dialog" onClick={() => openLinkPicker(selectedLink.id)}>
              Вставить блок в связь
            </button>
          )}
          {canUndoInsertion && (
            <button
              className="icon-button"
              type="button"
              title="Отменить вставку блока в связь (Ctrl+Z)"
              onClick={() => {
                undoLinkInsertion();
                window.requestAnimationFrame(() => insertBlockButtonRef.current?.focus({ preventScroll: true }));
              }}
            >
              Отменить вставку
            </button>
          )}
          {project ? (
            <>
              <button
                className="icon-button"
                type="button"
                ref={saveTypeButtonRef}
                aria-haspopup="dialog"
                disabled={projectBusy || !selectedNode || selectedNode.isBoundary || selectedNode.hidden}
                onClick={openLibraryTypeDialog}
              >
                Сохранить как тип блока
              </button>
              <IconButton
                label="Сгенерировать текст модели"
                title="Собрать текст GPSS модели по структурной схеме"
                disabled={projectBusy}
                onClick={() => void generateModelText()}
              />
              <IconButton
                label="Сохранить проект"
                title="Сохранить проект на сервере"
                disabled={projectBusy || !projectDirty}
                onClick={() => void saveProject()}
              />
              {schemePath.length > 0 ? (
                <IconButton label="Наверх" title="Перейти на уровень выше" onClick={() => leaveToSchemeLevel(schemePath.length - 1)} />
              ) : null}
            </>
          ) : null}
          <IconButton
            label={selectedNode?.isComposite ? 'Открыть схему' : 'Открыть ТЭБ'}
            title={selectedNode?.isComposite ? 'Открыть схему композитного ТЭБа' : 'Перейти к редактору ТЭБа'}
            disabled={!selectedNode}
            onClick={() => selectedNode && openSchemeNode(selectedNode.id)}
          />
          {project && selectedNode?.isComposite && (
            <IconButton label="Свойства ТЭБа" title="Открыть свойства составного ТЭБа" onClick={() => openProjectTeb(selectedNode.id)} />
          )}
          <IconButton label="Старт" title="Запустить моделирование" onClick={() => void startSimulation()} />
          <button type="button" className="icon-button scheme-metrics-toggle" aria-pressed={metricsVisible} onClick={() => setMetricsVisible(!metricsVisible)}>
            Показатели
          </button>
          <IconButton label="Стоп" title="Остановить моделирование" onClick={() => void stopSimulation()} />
          <IconButton label="Удалить" title="Удалить выбранный объект" disabled={!selection} onClick={deleteSelection} />
          <IconButton label="Сброс" title="Восстановить схему" onClick={resetScheme} />
        </div>
      </div>

      <div className="scheme-workspace">
        {metricsVisible && (
          <div className="scheme-metrics-info" role="status">
            {simulationBusy ? (
              'Идёт моделирование…'
            ) : report ? (
              nodeMetrics.size > 0 ? (
                <>
                  Загрузка устройств, % <span aria-hidden="true">·</span> Среднее ожидание, {project ? 'ед. модельного времени' : 'мин'}
                </>
              ) : (
                'В отчёте нет показателей для блоков этого уровня.'
              )
            ) : simulationState === 'error' ? (
              'Запуск завершился с ошибкой. Подробности в журнале.'
            ) : project ? (
              'Сгенерируйте текст текущей схемы и запустите модель.'
            ) : (
              'Запустите исходную модель «Столовая», чтобы увидеть показатели.'
            )}
          </div>
        )}
        <div
          className={`scheme-canvas${panning ? ' is-panning' : ''}`}
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handleCanvasPointerDown}
          onScroll={updateViewport}
          onWheel={handleWheel}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <div
            className={`scheme-surface${showGrid ? ' scheme-surface--grid' : ''}`}
            style={{
              width: `${surface.width * zoom}px`,
              height: `${surface.height * zoom}px`,
              backgroundSize: `${SCHEME_GRID * 2 * zoom}px ${SCHEME_GRID * 2 * zoom}px`,
            }}
          >
            <svg
              className="scheme-links"
              viewBox={`0 0 ${surface.width} ${surface.height}`}
              preserveAspectRatio="none"
              role="group"
              aria-label="Связи структурной схемы"
            >
              <defs>
                <marker id="scheme-arrow" viewBox="0 0 10 10" refX="9.2" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto">
                  <path d="M 0 0 L 10 5 L 0 10 z" />
                </marker>
                <marker
                  id="scheme-arrow-draft"
                  viewBox="0 0 10 10"
                  refX="9.2"
                  refY="5"
                  markerWidth="11"
                  markerHeight="11"
                  markerUnits="userSpaceOnUse"
                  orient="auto"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" />
                </marker>
              </defs>
              {links.map((link) => {
                const from = nodeById.get(link.from);
                const to = nodeById.get(link.to);
                if (!from || !to || from.hidden || to.hidden || link.hidden) {
                  return null;
                }

                const related = selection?.type === 'node' && (link.from === selection.id || link.to === selection.id);
                const path = curvedLinkPath(from, to);
                const selected = selection?.type === 'link' && selection.id === link.id;
                return (
                  <g
                    className="scheme-link-control"
                    key={link.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Связь: ${from.label} → ${to.label}`}
                    aria-pressed={selected}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelection({ type: 'link', id: link.id });
                        openLinkPicker(link.id);
                      }
                    }}
                    onPointerDown={(event) => {
                      event.stopPropagation();
                      setSelection({ type: 'link', id: link.id });
                    }}
                  >
                    <path d={path} className="scheme-link-hit" aria-hidden="true" />
                    <path d={path} className={`scheme-link${selected ? ' is-selected' : ''}${related ? ' is-related' : ''}`} markerEnd="url(#scheme-arrow)" />
                  </g>
                );
              })}
              {connectionDrag ? (
                <path
                  className={`scheme-link-draft ${connectionTarget ? 'is-connectable' : ''}`}
                  d={`M ${connectionDrag.start.x} ${connectionDrag.start.y} L ${connectionDrag.current.x} ${connectionDrag.current.y}`}
                  markerEnd="url(#scheme-arrow-draft)"
                />
              ) : null}
            </svg>

            {visibleNodes.map((node) => {
              const isSelected = selection?.type === 'node' && selection.id === node.id;
              const metrics = nodeMetrics.get(node.id);
              return (
                <Fragment key={node.id}>
                  <SchemeNodeView
                    node={node}
                    zoom={zoom}
                    isSelected={isSelected}
                    isConnectionTarget={connectionTarget?.id === node.id}
                    showPorts={isSelected || Boolean(connectionDrag)}
                    onPointerDown={handleNodePointerDown}
                    onPortPointerDown={handlePortPointerDown}
                    onOpen={() => openSchemeNode(node.id)}
                  />
                  {metrics && (
                    <div
                      className="scheme-node-metrics"
                      aria-label={`Показатели блока ${node.label}`}
                      role="group"
                      style={{ left: node.x * zoom, top: (node.y + node.height) * zoom + 2, width: node.width * zoom }}
                      onPointerDown={(event) => event.stopPropagation()}
                    >
                      {metrics.map((metric) => {
                        const title =
                          metric.kind === 'facility'
                            ? `Загрузка ${metric.entity} — ${metric.value}`
                            : `Среднее ожидание ${metric.entity} — ${metric.value} ${project ? 'ед. времени' : 'мин'}`;
                        return (
                          <button
                            key={`${metric.section}/${metric.entity}`}
                            type="button"
                            title={title}
                            aria-label={`${title}, открыть строку отчёта`}
                            onClick={() => openMetricReportRow(metric.section, metric.entity)}
                          >
                            <span className="scheme-node-metrics__entity">{metric.entity}</span>
                            <strong>{metric.value}</strong>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </Fragment>
              );
            })}

            {connectionDrag && connectionTarget ? (
              <div
                className="scheme-connection-tooltip"
                style={{
                  left: `${Math.min((surface.width - TOOLTIP_RIGHT_MARGIN) * zoom, connectionDrag.current.x * zoom + 18)}px`,
                  top: `${Math.max(8, connectionDrag.current.y * zoom - 8)}px`,
                }}
              >
                <strong>Элементарный ТЭБ: {connectionTarget.label}</strong>
                <span>Класс: {connectionTarget.className || connectionTarget.label}</span>
              </div>
            ) : null}

            {!metricsVisible && <div className="scheme-caption">Состояние моделирования: {SIMULATION_STATE_LABELS[simulationState]}</div>}
          </div>
        </div>

        <div className="scheme-toolbar" role="toolbar" aria-label="Вид схемы" onPointerDown={(event) => event.stopPropagation()}>
          <button type="button" title="Уменьшить (Ctrl −)" aria-label="Уменьшить" onClick={() => zoomTo(zoom - SCHEME_ZOOM_STEP * 2)}>
            −
          </button>
          <button type="button" className="scheme-toolbar__zoom" title="Масштаб 100 %" aria-label="Масштаб 100 %" onClick={() => zoomTo(1)}>
            {Math.round(zoom * 100)} %
          </button>
          <button type="button" title="Увеличить (Ctrl +)" aria-label="Увеличить" onClick={() => zoomTo(zoom + SCHEME_ZOOM_STEP * 2)}>
            +
          </button>
          <button type="button" title="Показать всю схему (Ctrl 0)" onClick={fitScheme}>
            Вписать
          </button>
          <button type="button" className={showGrid ? 'is-active' : ''} aria-pressed={showGrid} title="Сетка" onClick={() => setShowGrid((value) => !value)}>
            Сетка
          </button>
          <button
            type="button"
            className={snap ? 'is-active' : ''}
            aria-pressed={snap}
            title="Привязка к сетке при перемещении"
            onClick={() => setSnap((value) => !value)}
          >
            Привязка
          </button>
        </div>

        <SchemeMinimap nodes={visibleNodes} links={links} surface={surface} viewport={viewport} onNavigate={scrollToPoint} />
        <div className="scheme-hint">Перетаскивание фона — прокрутка · Ctrl + колесо — масштаб · стрелки — сдвиг ТЭБа · Delete — удалить</div>
      </div>
      {(pickerTarget === 'canvas' || insertionLink) && (
        <SchemeLibraryPicker
          link={
            insertionLink
              ? {
                  id: insertionLink.id,
                  from: nodeById.get(insertionLink.from)?.label ?? '',
                  to: nodeById.get(insertionLink.to)?.label ?? '',
                  settings: linkSettings ? `Первый участок сохранит ${linkSettings}.` : '',
                  firstAvailable,
                }
              : undefined
          }
          onSelect={insertFromLibraryPicker}
          onClose={closeLibraryPicker}
        />
      )}
      {project && libraryTypeNode ? <SchemeLibraryTypeDialog node={libraryTypeNode} libraries={project.Libraries} onClose={closeLibraryTypeDialog} /> : null}
    </section>
  );
}
