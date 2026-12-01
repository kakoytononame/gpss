import type { PointerEvent } from 'react';
import { classNames } from '../../../../shared/lib/utils';
import type { SchemeNode } from '../../../../shared/types/teb';
import { getGpssBlockIconShape } from '../../../../shared/lib/gpssBlockShapes';
import { BASIC_TEB_SHAPES } from '../../../../shared/lib/tebIconPaths';
import { LibraryItemIcon } from '../../../../shared/ui/LibraryItemIcon/LibraryItemIcon';
import { LIBRARY_CATALOG } from '../../../../widgets/desktop-shell/ProjectExplorer/explorerTrees';
import { getNodeTextMetrics, SCHEME_PORTS, type SchemePort } from './schemeGeometry';

interface SchemeNodeViewProps {
  node: SchemeNode;
  zoom: number;
  isSelected: boolean;
  isConnectionTarget: boolean;
  showPorts: boolean;
  onPointerDown: (node: SchemeNode, event: PointerEvent<HTMLDivElement>) => void;
  onPortPointerDown: (node: SchemeNode, port: SchemePort, event: PointerEvent<HTMLSpanElement>) => void;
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

export function SchemeNodeView({ node, zoom, isSelected, isConnectionTarget, showPorts, onPointerDown, onPortPointerDown, onOpen }: SchemeNodeViewProps) {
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
        isSelected && 'is-selected',
        isConnectionTarget && 'is-connection-target',
      )}
      style={{
        left: `${node.x * zoom}px`,
        top: `${node.y * zoom}px`,
        width: `${node.width * zoom}px`,
        height: `${node.height * zoom}px`,
        padding: `${textMetrics.paddingY * zoom}px ${textMetrics.paddingX * zoom}px`,
        columnGap: 6 * zoom,
        gridTemplateColumns: node.isBoundary ? undefined : `${iconSize * zoom}px minmax(0, 1fr)`,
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
      role="button"
      tabIndex={0}
      aria-label={node.label}
      title={node.isComposite ? 'Композитный ТЭБ: двойной щелчок открывает его схему' : undefined}
      aria-pressed={isSelected}
      onDoubleClick={onOpen}
      onPointerDown={(event) => onPointerDown(node, event)}
    >
      {!node.isBoundary && <LibraryItemIcon item={nodeIcon(node)} className="scheme-node__icon" />}
      <span className="scheme-node__label">{node.label}</span>
      {showPorts ? (
        <span className="scheme-node__ports" aria-hidden="true">
          {SCHEME_PORTS.map((port) => (
            <span className={`scheme-node-port scheme-node-port--${port}`} key={port} onPointerDown={(event) => onPortPointerDown(node, port, event)} />
          ))}
        </span>
      ) : null}
    </div>
  );
}
