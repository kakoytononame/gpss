import { clamp } from '../../../../shared/lib/utils';
import type { SchemeNode } from '../../../../shared/types/teb';
import { SCHEME_MARGIN, type Bounds, type Point } from './schemeGeometry';

/** Find the nearest free position for the whole block inside the requested area. */
export function findLibraryPlacement(node: SchemeNode, area: Bounds, nodes: SchemeNode[]): Point | undefined {
  const minX = area.x + SCHEME_MARGIN;
  const minY = area.y + SCHEME_MARGIN;
  const maxX = area.x + area.width - node.width - SCHEME_MARGIN;
  const maxY = area.y + area.height - node.height - SCHEME_MARGIN;
  if (minX > maxX || minY > maxY) {
    return undefined;
  }

  const preferred = { x: clamp(node.x, minX, maxX), y: clamp(node.y, minY, maxY) };
  const gap = SCHEME_MARGIN;
  const nearby = nodes
    .filter(
      (other) =>
        other.x - gap < maxX + node.width && other.x + other.width + gap > minX && other.y - gap < maxY + node.height && other.y + other.height + gap > minY,
    )
    .sort((a, b) => a.x - b.x);
  const rows = new Set([preferred.y, minY, maxY]);
  // The available horizontal intervals only change at the edges of existing blocks.
  nearby.forEach((other) => {
    rows.add(clamp(other.y - node.height - gap, minY, maxY));
    rows.add(clamp(other.y + other.height + gap, minY, maxY));
  });

  let best: Point | undefined;
  let bestDistance = Infinity;
  function considerInterval(y: number, left: number, right: number) {
    if (left > right) {
      return;
    }

    const x = clamp(preferred.x, left, right);
    const distance = (x - preferred.x) ** 2 + (y - preferred.y) ** 2;
    if (distance < bestDistance) {
      best = { x, y };
      bestDistance = distance;
    }
  }

  for (const y of rows) {
    let left = minX;
    for (const other of nearby) {
      if (other.y - gap < y + node.height && other.y + other.height + gap > y) {
        considerInterval(y, left, Math.min(maxX, other.x - node.width - gap));
        left = Math.max(left, other.x + other.width + gap);
      }
    }
    considerInterval(y, left, maxX);
    if (bestDistance === 0) {
      return best;
    }
  }

  return best;
}
