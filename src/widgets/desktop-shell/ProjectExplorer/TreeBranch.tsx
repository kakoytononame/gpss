import type { DragEvent, MouseEvent } from 'react';
import { writeLibraryPayload } from '../../../shared/lib/libraryDrag';
import { classNames } from '../../../shared/lib/utils';
import { LibraryItemIcon } from '../../../shared/ui/LibraryItemIcon/LibraryItemIcon';
import { getLibraryDropPayload, type TreeNode } from './explorerTrees';
import { LibraryInstances } from './LibraryInstances';

interface TreeBranchProps {
  node: TreeNode;
  level: number;
  selectedNodeId: string;
  collapsedNodeIds: string[];
  /** While searching every matching branch is shown expanded. */
  forceExpanded: boolean;
  onFocus: (nodeId: string) => void;
  onOpen: (node: TreeNode) => void;
  onToggle: (nodeId: string) => void;
}

function TreeIcon({ node }: { node: TreeNode }) {
  const item = getLibraryDropPayload(node);
  if (item) {
    return <LibraryItemIcon item={item} className="tree-row__item-icon" />;
  }

  if (node.iconAsset) {
    return <img className="tree-row__img" src={node.iconAsset} alt="" aria-hidden="true" />;
  }

  return <span className={`tree-row__icon tree-row__icon--${node.icon}`} />;
}

export function TreeBranch(props: TreeBranchProps) {
  const { node, level, selectedNodeId, collapsedNodeIds, forceExpanded, onFocus, onOpen, onToggle } = props;
  const hasChildren = Boolean(node.children?.length);
  const isCollapsed = hasChildren && !forceExpanded && collapsedNodeIds.includes(node.id);
  const payload = getLibraryDropPayload(node);
  const isDraggable = payload !== null;

  function handleRowClick() {
    onFocus(node.id);

    if (isDraggable) {
      return;
    }

    if (hasChildren && !forceExpanded && node.id !== 'results-root') {
      onToggle(node.id);
      return;
    }

    onOpen(node);
  }

  function handleChevronClick(event: MouseEvent<HTMLSpanElement>) {
    if (!hasChildren) {
      return;
    }

    event.stopPropagation();
    onFocus(node.id);
    onToggle(node.id);
  }

  function handleDragStart(event: DragEvent<HTMLButtonElement>) {
    if (payload) {
      writeLibraryPayload(event.dataTransfer, payload);
    }
  }

  return (
    <div>
      <button
        className={classNames('tree-row', selectedNodeId === node.id && 'is-active', isDraggable && 'is-draggable')}
        style={{ ['--level' as string]: level }}
        type="button"
        draggable={isDraggable}
        title={isDraggable ? 'Перетащите элемент на структурную схему' : node.label}
        aria-expanded={hasChildren ? !isCollapsed : undefined}
        onClick={handleRowClick}
        onDragStart={handleDragStart}
      >
        <span
          className={classNames('tree-row__chevron', hasChildren && 'is-clickable', isCollapsed ? 'is-collapsed' : 'is-expanded')}
          aria-hidden="true"
          onClick={handleChevronClick}
        />
        <TreeIcon node={node} />
        <span className="tree-row__label" title={node.label}>
          {node.label}
        </span>
      </button>
      {selectedNodeId === node.id && payload && <LibraryInstances item={payload} />}

      {isCollapsed ? null : node.children?.map((child) => <TreeBranch {...props} key={child.id} node={child} level={level + 1} />)}
    </div>
  );
}
