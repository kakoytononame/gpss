import { studioProject } from '../../../test/fixtures';
import { resetStore, store } from '../../../test/store';
import { schemeAtPath, toSchemeView } from '../model/projectScheme';

const advance = { id: 'standard-block-time-advance', label: 'ADVANCE', kind: 'block' } as const;
const seize = { id: 'standard-block-facilities-seize', label: 'SEIZE', kind: 'block' } as const;
const position = { x: 320, y: 180 };

function openProjectScheme(project = studioProject()) {
  const view = toSchemeView(project.Models[0].Scheme!);
  resetStore({ project, schemeNodes: view.nodes, schemeLinks: view.links });
  return project;
}

function currentScheme() {
  const state = store();
  return schemeAtPath(state.project?.Models[state.projectModelIndex], state.schemePath)!;
}

beforeEach(() => resetStore());

describe('link insertion', () => {
  it('splits a demo connection and undoes the insertion without restoring an old layout', () => {
    const original = store().schemeLinks[0];
    store().insertBlockIntoLink(original.id, advance, position);

    const inserted = store().schemeNodes.at(-1)!;
    expect(inserted).toMatchObject({ label: 'ADVANCE', ...position });
    expect(store().schemeLinks).toHaveLength(12);
    expect(store().schemeLinks).toContainEqual({ ...original, to: inserted.id });
    expect(store().schemeLinks).toContainEqual(expect.objectContaining({ from: inserted.id, to: original.to }));
    expect(store().canUndoLinkInsertion()).toBe(true);

    store().setSchemeNodes((nodes) => nodes.map((node) => (node.id === original.from ? { ...node, x: 550 } : node)));
    store().undoLinkInsertion();

    expect(store().schemeLinks[0]).toEqual(original);
    expect(store().schemeNodes.some((node) => node.id === inserted.id)).toBe(false);
    expect(store().schemeNodes.find((node) => node.id === original.from)?.x).toBe(550);
    expect(store().canUndoLinkInsertion()).toBe(false);
  });

  it('keeps outgoing properties, preserves both external ports, and restores the original route on undo', () => {
    const project = studioProject();
    const root = project.Models[0].Scheme!;
    const input = { ...root.Nodes[1].Inputs[0], Id: 14 };
    root.Nodes[1] = { ...root.Nodes[1], Kind: 'simple', Child: null, Inputs: [input] };
    const original = {
      ...root.Links[0],
      ToPortId: 14,
      Priority: 4,
      Probability: 0.25,
      OrderIndex: 5,
      Description: 'Подготовка',
      GpssText: ' ASSIGN 1,2',
      Points: [{ X: 250, Y: 300 }],
    };
    root.Links[0] = original;
    openProjectScheme(project);
    store().setSchemeNodes((nodes) => nodes.map((node) => (node.id === original.FromNodeId ? { ...node, x: 200 } : node)));
    store().insertBlockIntoLink(original.Id, advance, position, 2.5);

    const inserted = currentScheme().Nodes.at(-1)!;
    expect(inserted).toMatchObject({ X: 320, Y: 180, GpssText: ' ADVANCE 2.5' });
    expect(currentScheme().Nodes[0].X).toBe(200);
    const [upstream, downstream] = currentScheme().Links;
    expect(upstream).toEqual({ ...original, ToNodeId: inserted.Id, ToPortId: inserted.Inputs[0].Id, Points: [] });
    expect(downstream).toMatchObject({
      FromNodeId: inserted.Id,
      FromPortId: inserted.Outputs[0].Id,
      ToNodeId: original.ToNodeId,
      ToPortId: 14,
      Probability: 0,
      Priority: 0,
      OrderIndex: 0,
      Description: null,
      GpssText: null,
      Points: [],
    });

    store().setSchemeNodes((nodes) => nodes.map((node) => (node.id === original.ToNodeId ? { ...node, y: 400 } : node)));
    store().undoLinkInsertion();
    expect(currentScheme().Links).toEqual([original]);
    expect(currentScheme().Nodes[1].Y).toBe(400);
    expect(store().schemeLinks).toEqual([{ id: original.Id, from: original.FromNodeId, to: original.ToNodeId }]);
  });

  it('writes the supplied GPSS operands after the standard operation', () => {
    openProjectScheme();
    store().insertBlockIntoLink('l1', seize, position, undefined, ' Cash ');

    expect(currentScheme().Nodes.at(-1)?.GpssText).toBe(' SEIZE Cash');
  });

  it('inserts a standard block in the demo scheme without asking for GPSS operands', () => {
    const original = store().schemeLinks[0];
    store().insertBlockIntoLink(original.id, seize, position);

    expect(store().schemeNodes.at(-1)?.label).toBe('SEIZE');
    expect(store().schemeLinks).toHaveLength(12);
  });

  it('rejects line breaks in the GPSS operands before changing the scheme', () => {
    const project = openProjectScheme();
    store().insertBlockIntoLink('l1', seize, position, undefined, 'Cash\r\n ADVANCE 5');

    expect(store().project).toBe(project);
    expect(store().schemeLinks).toHaveLength(1);
    expect(store().syncMessage).toContain('одной строке');
  });

  it('rejects an empty operand before inserting a standard block that requires one', () => {
    const project = openProjectScheme();
    store().insertBlockIntoLink('l1', seize, position, undefined, '   ');

    expect(store().project).toBe(project);
    expect(store().syncMessage).toContain('операнды');
  });

  it('isolates the insertion inside the active composite from edits in another model', () => {
    const project = studioProject();
    project.Models.push({ ...structuredClone(project.Models[0]), Name: 'Чужая схема', IsCurrent: false });
    const root = project.Models[0].Scheme!;
    const child = root.Nodes[1].Child!;
    const original = child.Links[0];
    const output = { ...root.Nodes[0].Outputs[0], Id: 33 };
    const input = { ...child.Nodes[0].Inputs[0], Id: 32 };
    const template = { ...child.Nodes[0], ClassId: 'type', Header: 'Задержка', GpssText: ' ADVANCE 3', Inputs: [input], Outputs: [output] };
    project.Libraries.push({ Id: 'lib', Name: 'ТЭБы', Version: '1', IsEditable: true, Classes: [{ Category: '', Template: template }] });
    const custom = { id: 'project-lib-type', label: 'Задержка', kind: 'block', projectClass: { libraryId: 'lib', classId: 'type' } } as const;
    openProjectScheme(project);
    store().enterComposite('teb2');
    store().insertBlockIntoLink(original.Id, custom, position);

    const inserted = currentScheme().Nodes.at(-1)!;
    expect(inserted).toMatchObject({ LibraryId: 'lib', ClassId: 'type', GpssText: ' ADVANCE 3' });
    expect(currentScheme().Links[0]).toMatchObject({ FromNodeId: original.FromNodeId, FromPortId: original.FromPortId, ToPortId: 32 });
    expect(currentScheme().Links[1]).toMatchObject({ FromPortId: 33, ToNodeId: original.ToNodeId, ToPortId: original.ToPortId });

    store().selectProjectModel(1);
    store().setSchemeNodes((nodes) => nodes.map((node) => ({ ...node, y: 350 })));
    expect(store().canUndoLinkInsertion()).toBe(false);
    store().undoLinkInsertion();
    store().selectProjectModel(0);
    store().enterComposite('teb2');
    expect(store().canUndoLinkInsertion()).toBe(true);
    store().undoLinkInsertion();
    expect(currentScheme().Links).toEqual([original]);
    expect(store().project?.Models[1].Scheme?.Nodes[0].Y).toBe(350);
  });

  it('explains why code scoped to the original composite target cannot be moved', () => {
    const project = studioProject();
    project.Models[0].Scheme!.Links[0].GpssText = ' SEIZE LocalFacility';
    openProjectScheme(project);

    const reason = store().getLinkInsertionError('l1', advance);
    expect(reason).toMatch(/област/);
    store().insertBlockIntoLink('l1', advance, position);
    expect(store().project).toBe(project);
    expect(store().syncMessage).toBe(reason);
  });

  it('checks the scope of external GPSS text when splitting a connection from a composite input', () => {
    const project = studioProject();
    const root = project.Models[0].Scheme!;
    const container = root.Nodes[1];
    const nested = { ...structuredClone(container), Id: 'nested' };
    container.Child!.Nodes.push(nested);
    container.Child!.Links[0].ToNodeId = nested.Id;
    root.Links[0].GpssText = ' SEIZE LocalFacility';
    openProjectScheme(project);
    store().enterComposite(container.Id);

    expect(store().getLinkInsertionError('in', advance)).toMatch(/област/);
    store().insertBlockIntoLink('in', advance, position);
    expect(currentScheme().Links).toHaveLength(1);
  });

  it('checks the scope of internal GPSS text when splitting an external connection from a composite output', () => {
    const project = studioProject();
    const root = project.Models[0].Scheme!;
    const target = root.Nodes[1];
    const source = { ...structuredClone(target), Id: 'source' };
    const child = source.Child!;
    const output = root.Nodes[0].Outputs[0];
    source.Outputs = [output];
    child.Nodes[0].Outputs = [output];
    child.Boundary.push({ Id: 'out', Direction: 'output', DefinitionId: output.Id });
    child.Links.push({ ...root.Links[0], Id: 'internal-out', FromNodeId: child.Nodes[0].Id, ToNodeId: 'out', GpssText: ' SEIZE LocalFacility' });
    root.Nodes.push(source);
    root.Links[0].FromNodeId = source.Id;
    openProjectScheme(project);

    expect(store().getLinkInsertionError('l1', advance)).toMatch(/област/);
    store().insertBlockIntoLink('l1', advance, position);
    expect(currentScheme().Links).toHaveLength(1);
  });

  it('excludes a terminating block and a library class without an output', () => {
    const project = studioProject();
    const entry = project.Models[0].Scheme!.Nodes[1];
    const empty = { ...entry.Child!.Nodes[0], ClassId: 'empty', GpssText: ' * Пока без модели', Outputs: project.Models[0].Scheme!.Nodes[0].Outputs };
    project.Libraries.push({
      Id: 'lib',
      Name: 'ТЭБы',
      Version: '1',
      IsEditable: true,
      Classes: [
        { Category: '', Template: entry },
        { Category: '', Template: empty },
      ],
    });
    openProjectScheme(project);

    expect(store().canInsertBlockIntoLink('l1', { id: 'standard-block-removal-terminate', label: 'TERMINATE', kind: 'block' })).toBe(false);
    expect(store().canInsertBlockIntoLink('l1', { id: 'data', label: 'Данные', kind: 'entity' })).toBe(false);
    expect(
      store().canInsertBlockIntoLink('l1', {
        id: 'project-lib-type',
        label: entry.Header,
        kind: 'block',
        projectClass: { libraryId: 'lib', classId: entry.ClassId },
      }),
    ).toBe(false);
    expect(
      store().canInsertBlockIntoLink('l1', {
        id: 'project-lib-empty',
        label: empty.Header,
        kind: 'block',
        projectClass: { libraryId: 'lib', classId: empty.ClassId },
      }),
    ).toBe(false);
    expect(store().canInsertBlockIntoLink('l1', advance)).toBe(true);
  });

  it('disables undo if the inserted block has been edited', async () => {
    openProjectScheme();
    store().insertBlockIntoLink('l1', advance, position);
    const inserted = currentScheme().Nodes.at(-1)!;
    store().setSchemeNodes((nodes) => nodes.map((node) => (node.id === inserted.Id ? { ...node, x: 550 } : node)));
    store().openProjectTeb(inserted.Id);
    expect(store().canUndoLinkInsertion()).toBe(true);
    store().updateGpssModelText(' ADVANCE 12');

    expect(store().canUndoLinkInsertion()).toBe(false);
    await store().commitGpssModelText();
    expect(store().canUndoLinkInsertion()).toBe(false);
    store().undoLinkInsertion();
    expect(currentScheme().Nodes.at(-1)).toMatchObject({ Id: inserted.Id, GpssText: ' ADVANCE 12', X: 550 });
    expect(currentScheme().Links).toHaveLength(2);
  });
});
