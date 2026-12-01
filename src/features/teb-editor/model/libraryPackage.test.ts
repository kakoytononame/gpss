import type { TebLibrary } from '../../../shared/types/project';
import { studioProject } from '../../../test/fixtures';
import { applyLibraryImport, inspectLibraryImport, parseLibraryPackage, serializeLibraryPackage } from './libraryPackage';

function workshopLibrary(): TebLibrary {
  const template = structuredClone(studioProject().Models[0].Scheme!.Nodes[1]);
  template.ImageUrl = 'data:image/png;base64,iVBORw0KGgo=';
  template.Parameters = [{ Id: 1, Type: 'Expression', NameInModel: 'Duration', DefaultValue: '5' }];
  return { Id: 'workshop', Name: 'Цех', Version: '1.0', IsEditable: true, Classes: [{ Category: 'Станки', Template: template }] };
}

it('round trips the whole library, including the nested scheme, embedded image and selected metric', () => {
  const library = workshopLibrary();
  const { Template } = library.Classes[0];
  Template.SchemeMetric = { Kind: 'queue', Source: 'Waiting', NodePath: [Template.Child!.Nodes[0].Id] };
  expect(parseLibraryPackage(`\uFEFF${serializeLibraryPackage(library)}`)).toEqual(library);
});

it('gives legacy libraries without an ID a stable identity across projects', () => {
  const legacy = { ...workshopLibrary(), Id: '' };
  const decoded = parseLibraryPackage(serializeLibraryPackage(legacy));
  const project = studioProject();
  project.Libraries = [legacy];
  expect(decoded.Id).toBe('legacy:v1:Цех');
  expect(inspectLibraryImport(project, decoded).kind).toBe('identical');
});

it('rejects external image references in a portable package', () => {
  const library = workshopLibrary();
  library.Classes[0].Template.Child!.Nodes[0].ImageUrl = '/Resources/bench.png';
  expect(() => serializeLibraryPackage(library)).toThrow(/\.ImageUrl.*data:image/u);
});

it('rejects unknown format versions, malformed nested data and duplicate classes', () => {
  const library = workshopLibrary();
  const file = JSON.parse(serializeLibraryPackage(library));
  expect(() => parseLibraryPackage(JSON.stringify({ ...file, version: 2 }))).toThrow(/верси/iu);
  expect(() => parseLibraryPackage('not json')).toThrow(/JSON/u);
  const invalid = structuredClone(file);
  invalid.library.Classes[0].Template.Child.Links[0].Points = [{ X: 5, Y: 'wrong' }];
  expect(() => parseLibraryPackage(JSON.stringify(invalid))).toThrow(/Points/u);
  library.Classes.push(structuredClone(library.Classes[0]));
  expect(() => serializeLibraryPackage(library)).toThrow(/повтор/iu);
});

it('rejects case aliases that could override validated keys on the server', () => {
  const file = JSON.parse(serializeLibraryPackage(workshopLibrary()));
  file.library.classes = null;
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/library\.classes/u);
});

it('rejects ambiguous or dangling endpoints within nested schemes', () => {
  const file = JSON.parse(serializeLibraryPackage(workshopLibrary()));
  const scheme = file.library.Classes[0].Template.Child;
  const originalBoundaryId = scheme.Boundary[0].Id;
  scheme.Boundary[0].Id = scheme.Nodes[0].Id;
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/Boundary\[0\]\.Id.*повтор/iu);
  scheme.Boundary[0].Id = originalBoundaryId;
  scheme.Nodes.push(structuredClone(scheme.Nodes[0]));
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/Nodes\[1\]\.Id.*повтор/iu);
  scheme.Nodes.pop();
  scheme.Links[0].ToNodeId = 'absent';
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/Links\[0\]\.ToNodeId.*нет/iu);
});

it.each([0, 1])('preserves boundary links with source port ID %i', (fromPortId) => {
  const library = workshopLibrary();
  const template = library.Classes[0].Template;
  const scheme = template.Child!;
  const inputLink = scheme.Links[0];
  inputLink.FromPortId = fromPortId;
  const output = { ...template.Inputs[0], Id: 2, Mode: 'LastBlock' as const };
  template.Outputs = [output];
  scheme.Nodes[0].Outputs = [output];
  scheme.Boundary.push({ Id: 'boundary:out', Direction: 'output', DefinitionId: 2 });
  scheme.Links.push({ ...inputLink, Id: 'out', FromNodeId: scheme.Nodes[0].Id, FromPortId: 2, ToNodeId: 'boundary:out', ToPortId: fromPortId ? 2 : 0 });

  expect(parseLibraryPackage(serializeLibraryPackage(library))).toEqual(library);
});

it('rejects links with missing or wrong-direction ports and boundaries with missing parent ports', () => {
  const file = JSON.parse(serializeLibraryPackage(workshopLibrary()));
  const scheme = file.library.Classes[0].Template.Child;
  const [link] = scheme.Links;
  link.ToPortId = 999;
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/Links\[0\]\.ToPortId/u);
  link.ToPortId = 1;
  link.FromNodeId = scheme.Nodes[0].Id;
  link.FromPortId = 1;
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/Links\[0\]\.FromPortId/u);

  link.FromNodeId = scheme.Boundary[0].Id;
  link.FromPortId = 999;
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/Links\[0\]\.FromPortId/u);
  link.FromPortId = 0;
  const [boundary] = scheme.Boundary;
  const parent = file.library.Classes[0].Template;
  parent.Outputs = parent.Inputs;
  boundary.Direction = 'output';
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/Links\[0\]\.FromPortId/u);
  boundary.Direction = 'input';
  scheme.Boundary[0].DefinitionId = 999;
  expect(() => parseLibraryPackage(JSON.stringify(file))).toThrow(/Boundary\[0\]\.DefinitionId/u);
});

it('skips identical packages and previews only instances from the matching library and class', () => {
  const project = studioProject();
  const library = workshopLibrary();
  const otherLibrary = { ...library, Id: 'other' };
  project.Libraries = [library, otherLibrary];
  const scheme = project.Models[0].Scheme!;
  const composite = scheme.Nodes[1];
  const child = composite.Child!.Nodes[0];
  child.ClassId = composite.ClassId;
  child.LibraryId = library.Id.toUpperCase();
  composite.LibraryId = otherLibrary.Id;
  expect(inspectLibraryImport(project, library).kind).toBe('identical');
  const persisted = structuredClone(library);
  persisted.Description = null;
  persisted.Classes[0].Template.Parameters[0].Value = null;
  expect(inspectLibraryImport(project, persisted).kind).toBe('identical');

  const next = structuredClone(library);
  next.Version = '2.0';
  const template = next.Classes[0].Template;
  template.Parameters[0].DefaultValue = '10';
  template.Inputs = [];

  const preview = inspectLibraryImport(project, next);
  expect(preview).toMatchObject({
    kind: 'replace',
    changes: [
      {
        classId: composite.ClassId,
        parameters: [{ kind: 'changed', id: 1, before: 'Duration', after: 'Duration' }],
        inputs: [{ kind: 'removed', id: 1 }],
        instances: [{ modelIndex: 0, path: ['Цех', 'Станок'], nodeId: child.Id }],
      },
    ],
  });
  expect(applyLibraryImport(project, next, 'add')).toBeNull();
  expect(applyLibraryImport(project, next, 'replace')).toEqual([next, otherLibrary]);
  expect(project.Libraries[0]).toBe(library);
  expect(project.Models[0].Scheme!.Nodes[1].Child!.Nodes[0]).toBe(child);
});

it('adds distinct libraries with overlapping class IDs and blocks ambiguous library IDs', () => {
  const project = studioProject();
  const library = workshopLibrary();
  const otherLibrary = { ...library, Id: 'OTHER' };
  project.Libraries = [otherLibrary];
  expect(applyLibraryImport(project, library, 'add')).toEqual([otherLibrary, library]);
  expect(applyLibraryImport(project, library, 'replace')).toBeNull();
  project.Libraries.push(library, { ...library, Id: library.Id.toUpperCase() });
  expect(inspectLibraryImport(project, library).kind).toBe('ambiguous');
});
