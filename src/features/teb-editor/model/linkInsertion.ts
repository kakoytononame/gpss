import { GPSS_BLOCK_ICON_SHAPES } from '../../../shared/lib/gpssBlockShapes';
import type { LibraryDropPayload } from '../../../shared/lib/libraryDrag';
import type { StudioModel, StudioProject, StudioTebLink, StudioTebNode, StudioTebPort, TebLibrary, TebScheme } from '../../../shared/types/project';
import { tokenizeLine } from './gpssSyntax';
import { schemeAtPath } from './projectScheme';

type InsertionBlock = { operation: string } | { library: TebLibrary; entry: TebLibrary['Classes'][number]; inputId: number; outputId: number };

const TERMINAL_OPERATIONS = new Set(['GENERATE', 'TERMINATE', 'LINK']);
const OPERATIONS_WITH_OPTIONAL_OPERANDS = new Set(['ADVANCE', 'BUFFER', 'MARK', 'TRACE', 'UNTRACE', 'CLOSE']);

export function requiresInsertionOperands(operation: string): boolean {
  return !OPERATIONS_WITH_OPTIONAL_OPERANDS.has(operation.trim().toUpperCase());
}

function reachableNodes(scheme: TebScheme, from: string) {
  const visited = new Set<string>();
  const pending = [from];
  while (pending.length > 0) {
    const nodeId = pending.pop()!;
    if (visited.has(nodeId)) continue;
    visited.add(nodeId);
    pending.push(...scheme.Links.filter((link) => link.FromNodeId === nodeId).map((link) => link.ToNodeId));
  }
  return visited;
}

function insertionPorts(template: StudioTebNode) {
  const { Inputs, Outputs, Child } = template;
  if (template.Kind === 'composite' && Child) {
    for (const input of Inputs) {
      const start = Child.Boundary.find((boundary) => boundary.DefinitionId === input.Id && boundary.Direction === 'input');
      if (!start) continue;
      const reachable = reachableNodes(Child, start.Id);
      const output = Outputs.find((port) =>
        Child.Boundary.some((boundary) => boundary.DefinitionId === port.Id && boundary.Direction === 'output' && reachable.has(boundary.Id)),
      );
      if (output) return { input, output };
    }
    return {};
  }
  if (template.Kind !== 'simple') return {};

  const lines = (template.GpssText ?? '').split(/\r\n?|\n/).map(tokenizeLine);
  const blocks = lines.flatMap((tokens) => {
    const operation = tokens.find((token) => token.kind === 'block')?.text.toUpperCase();
    return operation ? [{ operation, label: tokens.find((token) => token.kind === 'label')?.text.toUpperCase() }] : [];
  });
  const first = blocks[0];
  const last = blocks.at(-1);
  const input = Inputs.find((port) => {
    if (port.Mode === 'FirstBlock') return Boolean(first && !TERMINAL_OPERATIONS.has(first.operation));
    const label = port.Label?.trim().toUpperCase();
    return port.Mode === 'Label' && Boolean(label && blocks.some((block) => block.label === label && !TERMINAL_OPERATIONS.has(block.operation)));
  });
  const output = Outputs.find((port) => {
    if (port.Mode === 'LastBlock') return Boolean(last && !TERMINAL_OPERATIONS.has(last.operation));
    const label = port.Label?.trim().toUpperCase();
    return (
      port.Mode === 'Label' && Boolean(label && lines.some((tokens) => tokens.some((token) => token.kind === 'name' && token.text.toUpperCase() === label)))
    );
  });
  return { input, output };
}

export function getInsertionBlock(payload: LibraryDropPayload, project: StudioProject | null): InsertionBlock | null {
  if (payload.kind !== 'block') return null;
  const ref = payload.projectClass;
  if (ref) {
    const library = project?.Libraries.find((item) => item.Id === ref.libraryId);
    const entry = library?.Classes.find((item) => item.Template.ClassId === ref.classId);
    if (!library || !entry) return null;
    const { input, output } = insertionPorts(entry.Template);
    return input && output ? { library, entry, inputId: input.Id, outputId: output.Id } : null;
  }

  const operation = payload.label.trim().toUpperCase();
  return payload.id.startsWith('standard-block-') && Object.hasOwn(GPSS_BLOCK_ICON_SHAPES, operation) && !TERMINAL_OPERATIONS.has(operation)
    ? { operation }
    : null;
}

export function hasLinkEndpoints(scheme: TebScheme, link: StudioTebLink): boolean {
  const from = scheme.Nodes.find((node) => node.Id === link.FromNodeId);
  const to = scheme.Nodes.find((node) => node.Id === link.ToNodeId);
  const fromPort = from
    ? from.Outputs.some((port) => port.Id === link.FromPortId)
    : scheme.Boundary.some((connector) => connector.Id === link.FromNodeId && connector.Direction === 'input');
  const toPort = to
    ? to.Inputs.some((port) => port.Id === link.ToPortId)
    : scheme.Boundary.some((connector) => connector.Id === link.ToNodeId && connector.Direction === 'output');
  return fromPort && toPort;
}

interface LinkLocation {
  path: string[];
  link: StudioTebLink;
}

/** Follow transit links across composite boundaries to the elementary outputs that route the transaction. */
function hasUpstreamOutput(model: StudioModel, location: LinkLocation, matches: (port: StudioTebPort, link: StudioTebLink) => boolean): boolean {
  const pending = [location];
  const visited = new Set<StudioTebLink>();
  while (pending.length > 0) {
    const { path, link } = pending.pop()!;
    if (visited.has(link)) continue;
    visited.add(link);
    const scheme = schemeAtPath(model, path);
    if (!scheme) continue;

    const source = scheme.Nodes.find((node) => node.Id === link.FromNodeId);
    const port = source?.Kind === 'simple' && source.Outputs.find((item) => item.Id === link.FromPortId);
    if (port && matches(port, link)) return true;
    if (source?.Kind === 'composite' && source.Child) {
      const downstreamPort = source.Child.Boundary.filter((item) => item.Direction === 'output' && item.DefinitionId === link.FromPortId);
      for (const upstream of source.Child.Links) {
        if (downstreamPort.some((item) => item.Id === upstream.ToNodeId)) pending.push({ path: [...path, source.Id], link: upstream });
      }
    } else if (!source && path.length > 0) {
      const boundary = scheme.Boundary.find((item) => item.Direction === 'input' && item.Id === link.FromNodeId);
      if (!boundary) continue;
      const ownerId = path.at(-1);
      const parent = path.slice(0, -1);
      for (const upstream of schemeAtPath(model, parent)?.Links ?? []) {
        if (upstream.ToNodeId === ownerId && upstream.ToPortId === boundary.DefinitionId) pending.push({ path: parent, link: upstream });
      }
    }
  }
  return false;
}

/** Link fragments use the data names visible to the destination TEB resolved by the generator. */
export function linkInsertionChangesGpssScope(model: StudioModel, path: string[], link: StudioTebLink, block: InsertionBlock): boolean {
  const scheme = schemeAtPath(model, path);
  if (!scheme) return false;
  const target = scheme.Nodes.find((node) => node.Id === link.ToNodeId);
  const crossesBoundary = target?.Kind !== 'simple' || ('entry' in block && block.entry.Template.Kind === 'composite');
  return (
    crossesBoundary &&
    hasUpstreamOutput(model, { path, link }, (_, edge) => Boolean(edge.GpssText?.split(/\r\n?|\n/).some((line) => line.trim() && !/^\s*[*;]/.test(line))))
  );
}

export function linkUsesFirstAvailable(model: StudioModel, path: string[], link: StudioTebLink): boolean {
  return hasUpstreamOutput(model, { path, link }, (port) => port.TransferMode === 'FirstAvail');
}
