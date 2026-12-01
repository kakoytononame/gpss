import type { PointerEvent } from 'react';
import { classNames } from '../../../../shared/lib/utils';
import type { SchemeNode } from '../../../../shared/types/teb';
import { getGpssBlockIconShape } from '../../../../shared/lib/gpssBlockShapes';
import { BASIC_TEB_SHAPES } from '../../../../shared/lib/tebIconPaths';
import { LibraryItemIcon } from '../../../../shared/ui/LibraryItemIcon/LibraryItemIcon';
import { LIBRARY_CATALOG } from '../../../../widgets/desktop-shell/ProjectExplorer/explorerTrees';
import type { GraphPort } from '../../model/schemeGraph';
import { getNodeTextMetrics } from './schemeGeometry';

interface SchemeNodeViewProps {
  node: SchemeNode;
  zoom: number;
  isSelected: boolean;
  isGrouped: boolean;
  isConnectionTarget: boolean;
  ports: GraphPort[];
  portError: (port: GraphPort) => string | undefined;
  issue?: { portId?: number | null; direction?: GraphPort['direction'] | null };
  onPointerDown: (node: SchemeNode, event: PointerEvent<HTMLDivElement>) => void;
  onSelect: (addToGroup: boolean) => void;
  onPortPointerDown: (node: SchemeNode, port: GraphPort, event: PointerEvent<HTMLButtonElement>) => void;
  onPortActivate: (port: GraphPort) => void;
  onOpen: () => void;
}

const itemsById = new Map(LIBRARY_CATALOG.map(({ item }) => [item.id, item]));
// Previous workspace snapshots used the original library label in the generated node ID.
const legacyItems = new Map(
  LIBRARY_CATALOG.map(({ item }) => [
    item.label
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]+/gi, '-')
      .replace(/^-|-$/g, ''),
    item,
  ]),
);

function nodeIcon(node: SchemeNode) {
  if (node.shape && (BASIC_TEB_SHAPES.includes(node.shape) || getGpssBlockIconShape(node.shape) !== 'rect')) {
    return { iconShape: node.shape };
  }
  if (node.imageUrl) return { icon: node.imageUrl };
  const legacySlug = /^library-(.+)-\d{13}$/.exec(node.id)?.[1];
  const item = node.libraryItemId ? itemsById.get(node.libraryItemId) : legacySlug && legacyItems.get(legacySlug);
  if (item) return item;
  const defaultShape = node.isComposite ? 'composite' : node.kind === 'data' ? 'ТЭБ с данными' : node.kind === 'time' ? 'advance' : 'block';
  return { iconShape: node.iconShape ?? defaultShape };
}

export function SchemeNodeView({
  node,
  zoom,
  isSelected,
  isGrouped,
  isConnectionTarget,
  ports,
  portError,
  issue,
  onPointerDown,
  onSelect,
  onPortPointerDown,
  onPortActivate,
  onOpen,
}: SchemeNodeViewProps) {
  const iconSize = Math.min(26, node.width * 0.18, node.height * 0.52);
  const textMetrics = getNodeTextMetrics(node, node.isBoundary ? 0 : iconSize + 6);

  return (
    <div
      className={classNames(
        'scheme-node',
        `scheme-node--${node.kind}`,
        !node.isBoundary && 'scheme-node--with-icon',
        node.isComposite && 'scheme-node--composite',
        node.isBoundary && 'scheme-node--boundary',
        (isSelected || isGrouped) && 'is-selected',
        issue && 'is-source-issue',
        isConnectionTarget && 'is-connection-target',
      )}
      style={{
        left: `${node.x * zoom}px`,
        top: `${node.y * zoom}px`,
        width: `${node.width * zoom}px`,
        height: `${node.height * zoom}px`,
        padding: `${textMetrics.paddingY * zoom}px ${textMetrics.paddingX * zoom}px`,
        columnGap: 6 * zoom,
        backgroundColor: node.backgroundColor,
        borderColor: node.borderColor,
        borderWidth: node.borderWidth !== undefined ? `${node.borderWidth}px` : undefined,
        borderRadius: node.cornerRadius !== undefined ? `${node.cornerRadius}px` : undefined,
        color: node.textColor,
        fontFamily: node.fontFamily,
        fontSize: `${textMetrics.fontSize * zoom}px`,
        fontWeight: node.fontBold ? 700 : undefined,
        fontStyle: node.fontItalic ? 'italic' : undefined,
      }}
      title={node.isComposite ? 'Композитный ТЭБ: двойной щелчок открывает его схему' : undefined}
      onDoubleClick={onOpen}
      onPointerDown={(event) => onPointerDown(node, event)}
    >
      <div
        className="scheme-node__control"
        style={{ gridTemplateColumns: node.isBoundary ? undefined : `${iconSize * zoom}px minmax(0, 1fr)` }}
        role="button"
        tabIndex={0}
        data-scheme-node-id={node.id}
        aria-label={node.label}
        aria-pressed={isSelected || isGrouped}
        aria-describedby={issue ? 'scheme-source-issue' : undefined}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect(event.shiftKey);
          }
        }}
      >
        {!node.isBoundary && <LibraryItemIcon item={nodeIcon(node)} className="scheme-node__icon" />}
        <span className="scheme-node__label">{node.label}</span>
      </div>
      {ports.length > 0 && (
        <span className="scheme-node__ports">
          {ports.map((port) => {
            const reason = portError(port);
            const highlighted = issue?.portId === port.portId && (!issue.direction || issue.direction === port.direction);
            const name = `${node.label}: ${port.label}${reason ? ` — ${reason}` : ''}`;
            const sidePosition = `${port.position * 100}%`;
            return (
              <button
                type="button"
                className={classNames(
                  'scheme-node-port',
                  `scheme-node-port--${port.side}`,
                  `scheme-node-port--${port.direction}`,
                  highlighted && 'is-source-issue',
                )}
                style={port.side === 'left' || port.side === 'right' ? { top: sidePosition } : { left: sidePosition }}
                key={`${port.direction}-${port.portId}`}
                title={name}
                aria-label={name}
                aria-disabled={Boolean(reason)}
                aria-describedby={highlighted ? 'scheme-source-issue' : undefined}
                onPointerDown={(event) => onPortPointerDown(node, port, event)}
                onDoubleClick={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  if (event.detail === 0 && !reason) onPortActivate(port);
                }}
              />
            );
          })}
        </span>
      )}
    </div>
  );
}
