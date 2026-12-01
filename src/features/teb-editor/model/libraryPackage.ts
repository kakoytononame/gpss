import { libraryIdentity } from '../../../shared/lib/libraryIdentity';
import type { StudioProject, StudioTebNode, TebLibrary, TebScheme } from '../../../shared/types/project';

const FORMAT = 'gpss-studio-teb-library';
const FORMAT_VERSION = 1;

type Validator = (value: unknown, path: string) => void;

function invalid(path: string, expected: string): never {
  throw new Error(`${path}: ${expected}.`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const string: Validator = (value, path) => {
  if (typeof value !== 'string') invalid(path, 'ожидалась строка');
};
const nonEmptyString: Validator = (value, path) => {
  if (typeof value !== 'string' || !value.trim()) invalid(path, 'ожидалась непустая строка');
};
const number: Validator = (value, path) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) invalid(path, 'ожидалось число');
};
const integer: Validator = (value, path) => {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
    invalid(path, 'ожидалось целое 32-битное число');
  }
};
const boolean: Validator = (value, path) => {
  if (typeof value !== 'boolean') invalid(path, 'ожидалось логическое значение');
};
const embeddedImage: Validator = (value, path) => {
  if (typeof value !== 'string' || (value && !/^data:image\/[a-z\d.+-]+(?:;[^,]+)?,.+/is.test(value))) {
    invalid(path, 'ожидалось встроенное изображение в формате data:image');
  }
};

function optional(check: Validator): Validator {
  return (value, path) => {
    if (value !== undefined && value !== null) check(value, path);
  };
}

function oneOf(...choices: string[]): Validator {
  return (value, path) => {
    if (typeof value !== 'string' || !choices.includes(value)) invalid(path, `допустимые значения: ${choices.join(', ')}`);
  };
}

function array(check: Validator): Validator {
  return (value, path) => {
    if (!Array.isArray(value)) invalid(path, 'ожидался список');
    value.forEach((item, index) => check(item, `${path}[${index}]`));
  };
}

function object(fields: Record<string, Validator>): Validator {
  const knownNames = new Set(Object.keys(fields).map((field) => field.toLowerCase()));
  return (value, path) => {
    if (!isRecord(value)) invalid(path, 'ожидался объект');
    for (const field of Object.keys(value)) {
      if (!Object.hasOwn(fields, field) && knownNames.has(field.toLowerCase())) {
        invalid(`${path}.${field}`, 'проверьте регистр имени поля');
      }
    }
    for (const [field, check] of Object.entries(fields)) {
      check(Object.hasOwn(value, field) ? value[field] : undefined, `${path}.${field}`);
    }
  };
}

const optionalString = optional(string);
const bounds = { X: number, Y: number, Width: number, Height: number };
const port = object({
  Id: integer,
  Mode: oneOf('FirstBlock', 'LastBlock', 'Label', 'NotSet'),
  Label: optionalString,
  ConnectionsLimit: integer,
  Description: optionalString,
  TransferMode: oneOf('DirectOrSplit', 'FirstAvail', 'Random', 'CustomModel'),
  GpssText: optionalString,
  Side: integer,
  Position: number,
});
const scheme = object({
  Nodes: array((value, path) => node(value, path)),
  Links: array(
    object({
      Id: nonEmptyString,
      FromNodeId: nonEmptyString,
      FromPortId: integer,
      ToNodeId: nonEmptyString,
      ToPortId: integer,
      Priority: integer,
      Probability: number,
      OrderIndex: integer,
      Description: optionalString,
      GpssText: optionalString,
      Points: array(object({ X: number, Y: number })),
    }),
  ),
  Decors: array(object({ Kind: string, ...bounds, Text: optionalString })),
  Boundary: array(object({ Id: nonEmptyString, Direction: oneOf('input', 'output'), DefinitionId: integer })),
});

const node = object({
  Id: nonEmptyString,
  Kind: oneOf('simple', 'composite', 'data', 'transaction'),
  Header: string,
  NameInModel: optionalString,
  Description: optionalString,
  ClassId: string,
  LibraryId: optionalString,
  LibraryItemId: optionalString,
  IconShape: optionalString,
  SchemeMetric: optional(object({ Kind: oneOf('facility', 'queue'), Source: nonEmptyString, NodePath: optional(array(nonEmptyString)) })),
  Shape: optionalString,
  ImageName: optionalString,
  ImageUrl: optional(embeddedImage),
  InstancesCount: integer,
  ...bounds,
  BackgroundColor: optionalString,
  BorderColor: optionalString,
  TextColor: optionalString,
  GpssText: optionalString,
  Entities: array(
    object({
      Type: string,
      Name: string,
      Value: optionalString,
      Description: optionalString,
      Cells: optional(array(array(string))),
      FunctionType: optionalString,
      Points: optional(array(string)),
    }),
  ),
  Inputs: array(port),
  Outputs: array(port),
  Parameters: array(object({ Id: integer, Type: string, NameInModel: string, Header: optionalString, DefaultValue: optionalString, Value: optionalString })),
  States: array(object({ Name: string, Expression: string, Description: optionalString })),
  Child: optional(scheme),
});

const checkLibrary = object({
  Id: string,
  Name: nonEmptyString,
  Version: nonEmptyString,
  Description: optionalString,
  IsEditable: boolean,
  Classes: array(object({ Category: string, Template: node })),
});

function identity(value: string): string {
  return value.trim().toLowerCase();
}

function validateChildScheme(owner: StudioTebNode, path: string): void {
  const scheme = owner.Child;
  if (!scheme) return;

  const endpoints = new Map<string, { input: number[]; output: number[] }>();
  const addEndpoint = (id: string, field: string, input: number[], output: number[]) => {
    if (endpoints.has(id)) invalid(field, 'идентификатор узла или граничного порта повторяется');
    endpoints.set(id, { input, output });
  };
  scheme.Nodes.forEach((item, index) => {
    const nodePath = `${path}.Nodes[${index}]`;
    addEndpoint(
      item.Id,
      `${nodePath}.Id`,
      item.Inputs.map(({ Id }) => Id),
      item.Outputs.map(({ Id }) => Id),
    );
    validateChildScheme(item, `${nodePath}.Child`);
  });
  scheme.Boundary.forEach((item, index) => {
    const boundaryPath = `${path}.Boundary[${index}]`;
    const parentPorts = item.Direction === 'input' ? owner.Inputs : owner.Outputs;
    if (!parentPorts.some(({ Id }) => Id === item.DefinitionId)) {
      invalid(`${boundaryPath}.DefinitionId`, 'у родительского ТЭБа нет соответствующего порта');
    }

    // Inside the child scheme, the parent's input is a source and its output is a destination.
    // Imported schemes can use zero on the link side; the boundary carries the real definition.
    const portIds = [0, item.DefinitionId];
    addEndpoint(item.Id, `${boundaryPath}.Id`, item.Direction === 'output' ? portIds : [], item.Direction === 'input' ? portIds : []);
  });
  scheme.Links.forEach((link, index) => {
    const linkPath = `${path}.Links[${index}]`;
    const from = endpoints.get(link.FromNodeId);
    const to = endpoints.get(link.ToNodeId);
    if (!from) invalid(`${linkPath}.FromNodeId`, 'на этом уровне схемы нет указанного источника');
    if (!to) invalid(`${linkPath}.ToNodeId`, 'на этом уровне схемы нет указанного получателя');
    if (!from.output.includes(link.FromPortId)) invalid(`${linkPath}.FromPortId`, 'у источника нет указанного выходного порта');
    if (!to.input.includes(link.ToPortId)) invalid(`${linkPath}.ToPortId`, 'у получателя нет указанного входного порта');
  });
}

function validateLibrary(value: unknown): asserts value is TebLibrary {
  checkLibrary(value, 'library');
  const library = value as TebLibrary;
  const classIds = new Set<string>();
  library.Classes.forEach(({ Template }, index) => {
    const path = `library.Classes[${index}].Template`;
    nonEmptyString(Template.ClassId, `${path}.ClassId`);
    const id = identity(Template.ClassId);
    if (classIds.has(id)) invalid(`${path}.ClassId`, 'идентификатор класса повторяется');
    classIds.add(id);
    validateChildScheme(Template, `${path}.Child`);
  });
}

export function serializeLibraryPackage(library: TebLibrary): string {
  validateLibrary(library);
  return JSON.stringify({ format: FORMAT, version: FORMAT_VERSION, library: { ...library, Id: libraryIdentity(library) } }, null, 2);
}

export function parseLibraryPackage(text: string): TebLibrary {
  let value: unknown;
  try {
    value = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('В файле повреждён JSON.');
  }
  if (!isRecord(value) || value.format !== FORMAT) throw new Error('Выберите JSON-файл библиотеки ТЭБов GPSS Studio.');
  if (value.version !== FORMAT_VERSION) throw new Error('Эта версия файла библиотеки ТЭБов не поддерживается.');
  validateLibrary(value.library);
  return { ...value.library, Id: libraryIdentity(value.library) };
}

type ChangeKind = 'added' | 'removed' | 'changed';

interface DefinitionChange {
  kind: ChangeKind;
  id: number;
  before?: string;
  after?: string;
}

interface InstanceLocation {
  modelIndex: number;
  modelName: string;
  nodeId: string;
  path: string[];
}

interface ClassChange {
  kind: ChangeKind;
  classId: string;
  before?: string;
  after?: string;
  parameters: DefinitionChange[];
  inputs: DefinitionChange[];
  outputs: DefinitionChange[];
  instances: InstanceLocation[];
}

type LibraryImportPreview = { kind: 'add' | 'identical' | 'ambiguous' } | { kind: 'replace'; current: TebLibrary; index: number; changes: ClassChange[] };

function sameValue(before: unknown, after: unknown): boolean {
  if (before === after) return true;
  if (Array.isArray(before)) {
    return Array.isArray(after) && before.length === after.length && before.every((item, index) => sameValue(item, after[index]));
  }
  if (isRecord(before) && isRecord(after)) {
    const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
    // Saving a project can fill omitted nullable properties with null.
    return [...keys].every((key) => sameValue(before[key] ?? null, after[key] ?? null));
  }
  return false;
}

function changedDefinitions<T extends { Id: number }>(before: T[] = [], after: T[] = [], label: (value: T) => string | undefined): DefinitionChange[] {
  const previous = new Map(before.map((item) => [item.Id, item]));
  const incoming = new Map(after.map((item) => [item.Id, item]));
  return [...new Set([...previous.keys(), ...incoming.keys()])].flatMap((id) => {
    const old = previous.get(id);
    const next = incoming.get(id);
    if (sameValue(old, next)) return [];
    return [{ id, kind: !old ? 'added' : !next ? 'removed' : 'changed', before: old && label(old), after: next && label(next) }];
  });
}

function matchingInstances(project: StudioProject, libraryId: string, classIds: Set<string>): Map<string, InstanceLocation[]> {
  const result = new Map<string, InstanceLocation[]>();
  project.Models.forEach((model, modelIndex) => {
    const visit = (scheme: TebScheme | null | undefined, parentPath: string[]) => {
      scheme?.Nodes.forEach((item) => {
        const path = [...parentPath, item.Header || item.NameInModel || item.Id];
        const classId = identity(item.ClassId);
        if (item.LibraryId && identity(item.LibraryId) === libraryId && classIds.has(classId)) {
          const locations = result.get(classId) ?? [];
          locations.push({ modelIndex, modelName: model.Name, nodeId: item.Id, path });
          result.set(classId, locations);
        }
        visit(item.Child, path);
      });
    };
    visit(model.Scheme, []);
  });
  return result;
}

export function inspectLibraryImport(project: StudioProject, library: TebLibrary): LibraryImportPreview {
  const libraryId = identity(libraryIdentity(library));
  const matches = project.Libraries.flatMap((item, index) => (identity(libraryIdentity(item)) === libraryId ? [index] : []));
  if (matches.length === 0) return { kind: 'add' };
  if (matches.length > 1) return { kind: 'ambiguous' };

  const [index] = matches;
  const current = project.Libraries[index];
  if (sameValue({ ...current, Id: libraryId }, { ...library, Id: libraryId })) return { kind: 'identical' };

  const previous = new Map(current.Classes.map((item) => [identity(item.Template.ClassId), item]));
  const incoming = new Map(library.Classes.map((item) => [identity(item.Template.ClassId), item]));
  const changes = [...new Set([...previous.keys(), ...incoming.keys()])].flatMap((id): ClassChange[] => {
    const old = previous.get(id);
    const next = incoming.get(id);
    if (sameValue(old, next)) return [];
    const before = old?.Template;
    const after = next?.Template;
    return [
      {
        classId: (after ?? before)!.ClassId,
        kind: !old ? 'added' : !next ? 'removed' : 'changed',
        before: before?.Header,
        after: after?.Header,
        parameters: changedDefinitions(before?.Parameters, after?.Parameters, (parameter) => parameter.Header || parameter.NameInModel),
        inputs: changedDefinitions(before?.Inputs, after?.Inputs, (port) => port.Label || port.Description || undefined),
        outputs: changedDefinitions(before?.Outputs, after?.Outputs, (port) => port.Label || port.Description || undefined),
        instances: [],
      },
    ];
  });
  const instances = matchingInstances(project, libraryId, new Set(changes.map(({ classId }) => identity(classId))));
  for (const change of changes) {
    change.instances = instances.get(identity(change.classId)) ?? [];
  }
  return { kind: 'replace', current, index, changes };
}

export function applyLibraryImport(project: StudioProject, library: TebLibrary, choice: 'add' | 'replace'): TebLibrary[] | null {
  const preview = inspectLibraryImport(project, library);
  if (preview.kind !== choice) return null;

  const imported = { ...library, Id: libraryIdentity(library) };
  if (preview.kind === 'replace') {
    return project.Libraries.map((item, index) => (index === preview.index ? imported : item));
  }
  return [...project.Libraries, imported];
}
