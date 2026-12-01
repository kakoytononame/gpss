import type { StudioProject, TebLibrary, TebScheme } from '../types/project';

/** Project libraries imported from older Studio files sometimes have no GUID. */
export function libraryIdentity(library: Pick<TebLibrary, 'Id' | 'Name'>): string {
  return library.Id.trim() || `legacy:v1:${library.Name.trim()}`;
}

/** Reconnect older archive entries whose library GUID was missing at import time. */
export function normalizeProjectLibraries(project: StudioProject): StudioProject {
  const taken = new Set(project.Libraries.map((library) => library.Id.toLowerCase()).filter(Boolean));
  const owners = new Map<string, string | null>();
  const libraries = project.Libraries.map((library) => {
    let id = library.Id;
    if (!id) {
      const declared = new Set(library.Classes.map((entry) => entry.Template.LibraryId).filter(Boolean));
      const base = declared.size === 1 ? [...declared][0]! : libraryIdentity(library);
      id = base;
      let suffix = 2;
      while (taken.has(id.toLowerCase())) id = `${base}#${suffix++}`;
      taken.add(id.toLowerCase());
    }
    for (const { Template } of library.Classes) {
      const key = Template.ClassId.toLowerCase();
      owners.set(key, owners.has(key) ? null : id);
    }
    return id === library.Id ? library : { ...library, Id: id };
  });
  const restore = (scheme: TebScheme) => ({
    ...scheme,
    Nodes: scheme.Nodes.map((node): typeof node => ({
      ...node,
      LibraryId: node.LibraryId || owners.get(node.ClassId.toLowerCase()) || node.LibraryId,
      Child: node.Child ? restore(node.Child) : node.Child,
    })),
  });
  if (!libraries.length) return project;
  return { ...project, Libraries: libraries, Models: project.Models.map((model) => (model.Scheme ? { ...model, Scheme: restore(model.Scheme) } : model)) };
}
