import { libraryIdentity } from '../../../shared/lib/libraryIdentity';
import { createId, deepClone } from '../../../shared/lib/utils';
import type { GenerationResult, SchemeMetric, StudioProject, StudioTebNode, StudioTebParameter, TebLibrary, TebScheme } from '../../../shared/types/project';
import { emptyScheme, projectNodeIconShape } from './projectScheme';

export interface LibraryTypeOptions {
  libraryId?: string;
  libraryName: string;
  category: string;
  name: string;
  iconShape?: string;
  schemeMetric?: SchemeMetric | null;
  parameters: StudioTebParameter[];
}

function normalizedName(name: string): string {
  return name.trim().toLowerCase();
}

/** Re-identifies a copied scheme. Port IDs are local to the node; boundaries refer to their owner's port definitions. */
function renewSchemeIds(scheme: TebScheme, original: TebScheme): void {
  const ids = new Map<string, string>();
  scheme.Nodes.forEach((node, index) => {
    const id = createId();
    ids.set(node.Id, id);
    node.Id = id;
    renewChildIds(node, original.Nodes[index]);
  });
  for (const boundary of scheme.Boundary) {
    const id = createId();
    ids.set(boundary.Id, id);
    boundary.Id = id;
  }

  scheme.Links = scheme.Links.flatMap((link) => {
    const from = ids.get(link.FromNodeId);
    const to = ids.get(link.ToNodeId);
    return from && to ? [{ ...link, Id: createId(), FromNodeId: from, ToNodeId: to }] : [];
  });
}

function renewChildIds(node: StudioTebNode, original: StudioTebNode): void {
  if (!node.Child || !original.Child) {
    return;
  }
  renewSchemeIds(node.Child, original.Child);

  const metric = node.SchemeMetric;
  if (!metric?.NodePath?.length) {
    return;
  }

  const path: string[] = [];
  let originalScheme: TebScheme | null | undefined = original.Child;
  let copiedScheme: TebScheme | null | undefined = node.Child;
  for (const id of metric.NodePath) {
    const index: number | undefined = originalScheme?.Nodes.findIndex((entry) => entry.Id === id);
    const originalChild: StudioTebNode | undefined = index === undefined ? undefined : originalScheme?.Nodes[index];
    const copiedChild: StudioTebNode | undefined = index === undefined ? undefined : copiedScheme?.Nodes[index];
    if (!originalChild || !copiedChild) {
      return;
    }
    path.push(copiedChild.Id);
    originalScheme = originalChild.Child;
    copiedScheme = copiedChild.Child;
  }
  node.SchemeMetric = { ...metric, NodePath: path };
}

export function cloneSchemeNode(original: StudioTebNode, id: string): StudioTebNode {
  const copy = deepClone(original);
  copy.Id = id;
  renewChildIds(copy, original);
  return copy;
}

export function libraryMetricScheme(node: StudioTebNode, parameters: StudioTebParameter[]): TebScheme {
  function clearMetric(entry: StudioTebNode): StudioTebNode {
    return { ...entry, SchemeMetric: null, Child: entry.Child && { ...entry.Child, Nodes: entry.Child.Nodes.map(clearMetric) } };
  }

  return {
    ...emptyScheme(),
    Nodes: [
      clearMetric({
        ...node,
        NameInModel: node.NameInModel || 'teb1',
        InstancesCount: 1,
        Parameters: parameters.map((parameter) => ({ ...parameter, NameInModel: parameter.NameInModel.trim(), Value: parameter.DefaultValue ?? null })),
      }),
    ],
  };
}

export function libraryMetricValue(metric: SchemeMetric): string {
  return JSON.stringify([metric.Kind, metric.Source.toLowerCase(), metric.NodePath ?? []]);
}

export function libraryMetricOptions(node: StudioTebNode, metrics: GenerationResult['NodeMetrics'] = []): { metric: SchemeMetric; label: string }[] {
  const options = new Map<string, { metric: SchemeMetric; label: string }>();
  for (const { NodeId, SchemePath, Kind, Source } of metrics) {
    const path = [...SchemePath, NodeId];
    if (path[0] !== node.Id) {
      continue;
    }
    const relativePath = path.slice(1);
    let owner: StudioTebNode | undefined = node;
    const labels: string[] = [];
    for (const id of relativePath) {
      const siblings: StudioTebNode[] = owner?.Child?.Nodes ?? [];
      const index = siblings.findIndex((child) => child.Id === id);
      owner = siblings[index];
      if (!owner) {
        break;
      }
      const name = owner.Header || owner.NameInModel || id;
      labels.push(
        siblings.some((sibling, position) => position !== index && (sibling.Header || sibling.NameInModel) === name) ? `${name} (${index + 1})` : name,
      );
    }
    if (!owner || owner.Kind === 'composite') {
      continue;
    }

    const metric = { Kind, Source, NodePath: relativePath };
    const typeLabel = Kind === 'facility' ? 'Загрузка устройства' : 'Среднее ожидание в очереди';
    options.set(libraryMetricValue(metric), { metric, label: `${typeLabel} — ${[...labels, Source].join(' / ')}` });
  }
  return [...options.values()];
}

export function createLibraryTemplate(node: StudioTebNode, options: LibraryTypeOptions): StudioTebNode {
  const name = options.name.trim();
  if (!name) {
    throw new Error('Укажите название типа ТЭБа.');
  }

  const names = new Set<string>();
  const parameters = options.parameters.map((parameter) => {
    const nameInModel = parameter.NameInModel.trim();
    const normalized = normalizedName(nameInModel);
    if (!normalized || names.has(normalized)) {
      throw new Error('Укажите уникальные имена параметров в модели.');
    }
    names.add(normalized);
    return { ...parameter, NameInModel: nameInModel, Value: parameter.DefaultValue ?? null };
  });

  const template = deepClone(node);
  const id = createId();
  if (options.schemeMetric !== undefined) {
    template.SchemeMetric = deepClone(options.schemeMetric);
  }
  renewChildIds(template, node);

  return {
    ...template,
    Id: id,
    ClassId: id,
    LibraryId: options.libraryId ?? null,
    LibraryItemId: options.iconShape === undefined ? node.LibraryItemId : null,
    Header: name,
    NameInModel: null,
    InstancesCount: 1,
    X: 0,
    Y: 0,
    IconShape: options.iconShape ?? projectNodeIconShape(node),
    ...(options.iconShape !== undefined ? { Shape: null, ImageName: null, ImageUrl: null } : {}),
    Parameters: parameters,
  };
}

export function instantiateLibraryTemplate(
  library: TebLibrary,
  entry: TebLibrary['Classes'][number],
  scheme: TebScheme,
  point: { x: number; y: number },
): StudioTebNode {
  const node = deepClone(entry.Template);
  renewChildIds(node, entry.Template);

  const usedNames = new Set(scheme.Nodes.map((item) => item.NameInModel?.toLowerCase()));
  let index = scheme.Nodes.length + 1;
  while (usedNames.has(`teb${index}`)) {
    index++;
  }

  return {
    ...node,
    Id: createId(),
    NameInModel: `teb${index}`,
    LibraryId: libraryIdentity(library),
    InstancesCount: 1,
    X: point.x,
    Y: point.y,
    Parameters: node.Parameters.map((parameter) => ({ ...parameter, Value: parameter.DefaultValue ?? parameter.Value })),
  };
}

function nextVersion(version: string): string {
  if (!/^\d+(?:\.\d+){0,3}$/.test(version)) {
    return version;
  }

  const [major, minor = '0', ...rest] = version.split('.');
  return [major, String(BigInt(minor) + 1n), ...rest.map(() => '0')].join('.');
}

export function saveLibraryType(project: StudioProject, node: StudioTebNode, options: LibraryTypeOptions): StudioProject {
  const libraries = project.Libraries;
  const matching = options.libraryId === undefined ? [] : libraries.filter((library) => libraryIdentity(library) === options.libraryId);
  if (options.libraryId !== undefined && matching.length !== 1) {
    throw new Error('Выберите существующую библиотеку.');
  }

  const [existing] = matching;
  if (existing && !existing.IsEditable) {
    throw new Error('Эта библиотека доступна только для чтения.');
  }

  const libraryName = options.libraryName.trim();
  if (!existing && !libraryName) {
    throw new Error('Укажите название библиотеки.');
  }

  const category = options.category.trim();
  if (
    existing?.Classes.some(
      (entry) => normalizedName(entry.Category) === normalizedName(category) && normalizedName(entry.Template.Header) === normalizedName(options.name),
    )
  ) {
    throw new Error('В этой категории уже есть тип ТЭБа с таким названием.');
  }

  const id = existing ? libraryIdentity(existing) : createId();
  const Template = createLibraryTemplate(node, { ...options, libraryId: id });
  const entry = { Category: category, Template };
  const library: TebLibrary = existing
    ? { ...existing, Id: id, Version: nextVersion(existing.Version), Classes: [...existing.Classes, entry] }
    : { Id: id, Version: '1.0.0.0', Name: libraryName, IsEditable: true, Classes: [entry] };

  return { ...project, Libraries: existing ? libraries.map((item) => (item === existing ? library : item)) : [...libraries, library] };
}
