import { studioProject } from '../../../test/fixtures';
import { resetStore, store } from '../../../test/store';
import { schemeAtPath, toSchemeView } from '../model/projectScheme';

function openProject(project = studioProject()) {
  const scheme = project.Models[0].Scheme!;
  const { nodes, links } = toSchemeView(scheme);
  resetStore({ project, schemeNodes: nodes, schemeLinks: links });
  return scheme;
}

function currentScheme() {
  const { project, projectModelIndex, schemePath } = store();
  return schemeAtPath(project?.Models[projectModelIndex], schemePath)!;
}

it('persists chosen ports and rejects a connection that would exceed an input limit', () => {
  const project = studioProject();
  const root = project.Models[0].Scheme!;
  const [from, to] = root.Nodes;
  from.Outputs.push({ ...from.Outputs[0], Id: 41, Label: 'BY_PASS' });
  to.Inputs.push({ ...to.Inputs[0], Id: 77, ConnectionsLimit: 1 });
  openProject(project);

  const output = { nodeId: from.Id, portId: 41 };
  const input = { nodeId: to.Id, portId: 77 };
  expect(store().connectSchemePorts(output, input)).toBe(true);
  expect(currentScheme().Links.at(-1)).toMatchObject({ FromPortId: 41, ToPortId: 77 });
  expect(store().connectSchemePorts({ nodeId: from.Id, portId: from.Outputs[0].Id }, input)).toBe(false);
  expect(store().syncMessage).toContain('Лимит');
  expect(currentScheme().Links).toHaveLength(2);
});

it('duplicates only internal links and independently copies the complete composite', () => {
  const project = studioProject();
  const root = project.Models[0].Scheme!;
  const [first, composite, data] = root.Nodes;
  root.Links.push({ ...root.Links[0], Id: 'outside', ToNodeId: data.Id });
  openProject(project);

  const ids = store().duplicateSchemeNodes([first.Id, composite.Id]);
  const scheme = currentScheme();
  const copied = scheme.Nodes.find((node) => node.Id === ids[1])!;
  expect(ids).toHaveLength(2);
  expect(scheme.Links.slice(2)).toEqual([expect.objectContaining({ Id: expect.not.stringMatching(root.Links[0].Id), FromNodeId: ids[0], ToNodeId: ids[1] })]);
  expect(copied.NameInModel).not.toBe(composite.NameInModel);
  expect(copied.Child?.Nodes[0].Id).not.toBe(composite.Child?.Nodes[0].Id);
  expect(copied.Child?.Boundary[0].Id).not.toBe(composite.Child?.Boundary[0].Id);
  expect(copied.Child?.Links[0]).toMatchObject({ FromNodeId: copied.Child?.Boundary[0].Id, ToNodeId: copied.Child?.Nodes[0].Id });
  expect(copied.Child?.Nodes[0].Parameters).not.toBe(composite.Child?.Nodes[0].Parameters);
  expect(copied.Child?.Nodes[0].Parameters).toEqual(composite.Child?.Nodes[0].Parameters);
});

it('focuses a nested block by address and preserves unsaved edits to the current level', () => {
  const root = openProject();
  const [first, composite] = root.Nodes;
  const selection = { type: 'node', id: composite.Child!.Nodes[0].Id } as const;
  store().setSchemeNodes((nodes) => nodes.map((node) => (node.id === first.Id ? { ...node, x: 739 } : node)));

  store().focusSchemeObject(0, [composite.Id], selection);

  expect(store()).toMatchObject({ activeDocument: 'scheme', schemePath: [composite.Id], schemeSelection: selection, schemeFocus: selection });
  expect(store().project?.Models[0].Scheme?.Nodes[0].X).toBe(739);
});

it('duplicates the selected branch on the ordinary scheme and excludes all other links', () => {
  resetStore();
  const before = store().schemeLinks;
  const ids = store().duplicateSchemeNodes(['arrival', 'kitchen-choice']);

  expect(ids).toHaveLength(2);
  expect(store().schemeLinks.slice(before.length)).toEqual([expect.objectContaining({ from: ids[0], to: ids[1] })]);
  expect(store().schemeNodes.find((node) => node.id === ids[1])?.label).toBe('Выбор кухни');
});
