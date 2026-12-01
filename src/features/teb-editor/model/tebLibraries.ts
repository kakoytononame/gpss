import { libraryIdentity } from '../../../shared/lib/libraryIdentity';
import { createId, deepClone } from '../../../shared/lib/utils';
import type { StudioProject, StudioTebNode, StudioTebParameter, TebLibrary, TebScheme } from '../../../shared/types/project';
import { projectNodeIconShape } from './projectScheme';

export interface LibraryTypeOptions {
  libraryId?: string;
  libraryName: string;
  category: string;
  name: string;
  iconShape?: string;
  parameters: StudioTebParameter[];
}

function normalizedName(name: string): string {
  return name.trim().toLowerCase();
}

/** Re-identifies a copied scheme. Port IDs are local to the node; boundaries refer to their owner's port definitions. */
function renewSchemeIds(scheme: TebScheme): void {
  const ids = new Map<string, string>();
  for (const node of scheme.Nodes) {
    const id = createId();
    ids.set(node.Id, id);
    node.Id = id;
    if (node.Child) {
      renewSchemeIds(node.Child);
    }
  }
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
  if (template.Child) {
    renewSchemeIds(template.Child);
  }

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
  if (node.Child) {
    renewSchemeIds(node.Child);
  }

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
