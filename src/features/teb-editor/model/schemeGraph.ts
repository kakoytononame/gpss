import { createId, deepClone } from '../../../shared/lib/utils';
import type { BoundaryConnector, StudioProject, StudioTebLink, StudioTebNode, TebScheme } from '../../../shared/types/project';
import type { SchemeLink, SchemeNode } from '../../../shared/types/teb';
import { FIRST_BLOCK_LABEL, LAST_BLOCK_LABEL } from './projectScheme';
import { cloneSchemeNode } from './tebLibraries';

export interface SchemePortAddress {
  nodeId: string;
  portId: number;
}

export interface GraphPort extends SchemePortAddress {
  label: string;
  direction: 'input' | 'output';
  side: 'top' | 'right' | 'bottom' | 'left';
  position: number;
  limit: number;
  boundary?: boolean;
  unavailable?: string;
}

const SIDES = ['top', 'left', 'bottom', 'right'] as const;

export function graphPorts(node: SchemeNode, scheme: TebScheme | null): GraphPort[] {
  return readGraphPorts(
    node,
    !scheme,
    scheme?.Nodes.find((entry) => entry.Id === node.id),
    scheme?.Boundary.find((entry) => entry.Id === node.id),
  );
}

function readGraphPorts(node: SchemeNode, freeCanvas: boolean, projectNode?: StudioTebNode, boundary?: BoundaryConnector): GraphPort[] {
  if (node.hidden) return [];
  const directions = ['input', 'output'] as const;
  if (boundary) {
    const direction = boundary.Direction === 'input' ? 'output' : 'input';
    return [
      {
        nodeId: node.id,
        portId: boundary.DefinitionId,
        label: node.label,
        direction,
        side: direction === 'output' ? 'right' : 'left',
        position: 0.5,
        limit: 0,
        boundary: true,
      },
    ];
  }
  if (!projectNode) {
    return freeCanvas && node.kind !== 'data'
      ? directions.map((direction) => ({
          nodeId: node.id,
          portId: 0,
          label: direction === 'input' ? 'Вход' : 'Выход',
          direction,
          side: direction === 'input' ? 'left' : 'right',
          position: 0.5,
          limit: 0,
        }))
      : [];
  }

  return directions.flatMap((direction) =>
    (direction === 'input' ? projectNode.Inputs : projectNode.Outputs).map((port) => {
      const directionLabel = direction === 'input' ? 'Вход' : 'Выход';
      const name = port.Label?.trim() || (port.Mode === 'FirstBlock' ? FIRST_BLOCK_LABEL : port.Mode === 'LastBlock' ? LAST_BLOCK_LABEL : '');
      const configured =
        projectNode.Kind === 'composite' ||
        (direction === 'input' ? port.Mode === 'FirstBlock' : port.Mode === 'LastBlock') ||
        (port.Mode === 'Label' && Boolean(port.Label?.trim()));
      return {
        nodeId: node.id,
        portId: port.Id,
        label: `${directionLabel} №${port.Id}${name ? ` · ${name}` : ''}`,
        direction,
        side: SIDES[port.Side] ?? (direction === 'input' ? 'left' : 'right'),
        position: Math.min(1, Math.max(0, port.Position ?? 0.5)),
        limit: port.ConnectionsLimit,
        unavailable: configured ? undefined : 'Для порта не задан блок GPSS.',
      };
    }),
  );
}

export function portConnectionError(
  output: GraphPort | undefined,
  input: GraphPort | undefined,
  links: readonly SchemeLink[],
  projectLinks: ReadonlyMap<string, StudioTebLink>,
): string | undefined {
  if (output?.direction !== 'output') return 'Выберите доступный выход блока.';
  if (input?.direction !== 'input') return 'У блока нет подходящего входа.';
  if (output.nodeId === input.nodeId) return 'Выберите вход другого блока.';
  if (output.unavailable || input.unavailable) return output.unavailable ?? input.unavailable;

  const outgoing = connectedLinks(output, links, projectLinks);
  const incoming = connectedLinks(input, links, projectLinks);
  const incomingIds = new Set(incoming.map((link) => link.id));
  if (outgoing.some((link) => incomingIds.has(link.id))) return 'Эти порты уже соединены.';
  return portLimitError(output, outgoing.length) ?? portLimitError(input, incoming.length);
}

function connectedLinks(port: GraphPort, links: readonly SchemeLink[], projectLinks: ReadonlyMap<string, StudioTebLink>) {
  const isOutput = port.direction === 'output';
  return links.filter((link) => {
    if (link.hidden || (isOutput ? link.from : link.to) !== port.nodeId) return false;
    const stored = projectLinks.get(link.id);
    const storedId = isOutput ? stored?.FromPortId : stored?.ToPortId;
    return port.boundary || (storedId ?? 0) === port.portId;
  });
}

function portLimitError(port: GraphPort, count: number): string | undefined {
  const direction = port.direction === 'output' ? 'выхода' : 'входа';
  return port.limit > 0 && count >= port.limit ? `Лимит соединений ${direction} (${port.limit}) достигнут.` : undefined;
}

export function outputPortError(port: GraphPort, links: readonly SchemeLink[], projectLinks: ReadonlyMap<string, StudioTebLink>) {
  return port.unavailable ?? portLimitError(port, connectedLinks(port, links, projectLinks).length);
}

export function graphPortMap(nodes: SchemeNode[], scheme: TebScheme | null) {
  const projectNodes = new Map(scheme?.Nodes.map((node) => [node.Id, node]));
  const boundaries = new Map(scheme?.Boundary.map((boundary) => [boundary.Id, boundary]));
  return new Map(nodes.map((node) => [node.id, readGraphPorts(node, !scheme, projectNodes.get(node.id), boundaries.get(node.id))]));
}

function copyNodePositions(nodes: SchemeNode[], selected: SchemeNode[]) {
  const left = Math.min(...selected.map((node) => node.x));
  const right = Math.max(...selected.map((node) => node.x + node.width));
  const top = Math.min(...selected.map((node) => node.y));
  const bottom = Math.max(...selected.map((node) => node.y + node.height));
  const rightmost = Math.max(
    right,
    ...nodes.filter((node) => !node.hidden && !node.isBoundary && node.y < bottom && node.y + node.height > top).map((node) => node.x + node.width),
  );
  return rightmost - left + 40;
}

export function duplicateGraphNodes(nodes: SchemeNode[], links: SchemeLink[], selectedIds: string[], scheme: TebScheme | null) {
  const requested = new Set(selectedIds);
  const selected = nodes.filter((node) => requested.has(node.id) && !node.hidden && !node.isBoundary);
  if (!selected.length) return null;

  const offset = copyNodePositions(nodes, selected);
  const ids = new Map(selected.map((node) => [node.id, createId()]));
  const usedNames = new Set(nodes.map((node) => node.nameInModel?.toLowerCase()));
  let suffix = nodes.length + 1;
  const copies = selected.map((node) => {
    while (usedNames.has(`teb${suffix}`)) suffix++;
    return { ...deepClone(node), id: ids.get(node.id)!, x: node.x + offset, nameInModel: `teb${suffix++}` };
  });
  const copiedLinks = new Map(links.filter((link) => !link.hidden && ids.has(link.from) && ids.has(link.to)).map((link) => [link.id, createId()]));
  const view = {
    nodes: [...nodes, ...copies],
    links: [
      ...links,
      ...links
        .filter((link) => copiedLinks.has(link.id))
        .map((link) => ({
          ...link,
          id: copiedLinks.get(link.id)!,
          from: ids.get(link.from)!,
          to: ids.get(link.to)!,
        })),
    ],
  };
  if (!scheme) return { ...view, copies, scheme: null };

  const copyByOriginal = new Map(selected.map((original, index) => [original.id, copies[index]]));
  const updatedScheme: TebScheme = {
    ...scheme,
    Nodes: [
      ...scheme.Nodes,
      ...scheme.Nodes.flatMap((node) => {
        const copy = copyByOriginal.get(node.Id);
        if (!copy) return [];
        return [{ ...cloneSchemeNode(node, copy.id), NameInModel: copy.nameInModel, X: copy.x, Y: copy.y }];
      }),
    ],
    Links: [
      ...scheme.Links,
      ...scheme.Links.filter((link) => copiedLinks.has(link.Id)).map((link) => ({
        ...link,
        Id: copiedLinks.get(link.Id)!,
        FromNodeId: ids.get(link.FromNodeId)!,
        ToNodeId: ids.get(link.ToNodeId)!,
        Points: link.Points.map((point) => ({ X: point.X + offset, Y: point.Y })),
      })),
    ],
  };
  return { ...view, copies, scheme: updatedScheme };
}

export interface SchemeSearchResult {
  modelIndex: number;
  path: string[];
  location: string;
  id: string;
  label: string;
  nameInModel?: string;
}

export function schemeSearchIndex(project: StudioProject | null, modelIndex: number, activePath: string[], nodes: SchemeNode[]) {
  const index: SchemeSearchResult[] = [];
  function visit(scheme: TebScheme | null | undefined, indexInProject: number, path: string[], location: string[]) {
    const current = indexInProject === modelIndex && path.length === activePath.length && path.every((id, i) => id === activePath[i]);
    const currentNodes = current ? nodes.filter((node) => !node.hidden && !node.isBoundary) : null;
    const entries =
      currentNodes ??
      (scheme?.Nodes ?? []).map((node) => ({
        id: node.Id,
        label: node.Header || node.NameInModel || 'ТЭБ',
        nameInModel: node.NameInModel ?? undefined,
      }));
    const locationLabel = location.join(' › ');
    for (const { id, label, nameInModel } of entries) {
      index.push({ modelIndex: indexInProject, path, location: locationLabel, id, label, nameInModel });
    }

    const shownIds = currentNodes && new Set(currentNodes.map((node) => node.id));
    for (const child of scheme?.Nodes ?? []) {
      if (!child.Child || (shownIds && !shownIds.has(child.Id))) continue;
      const currentLabel = currentNodes?.find((node) => node.id === child.Id)?.label;
      visit(child.Child, indexInProject, [...path, child.Id], [...location, currentLabel ?? (child.Header || child.NameInModel || 'ТЭБ')]);
    }
  }

  if (project) project.Models.forEach((model, indexInProject) => visit(model.Scheme, indexInProject, [], [model.Name]));
  else visit(null, modelIndex, activePath, []);
  return index;
}
