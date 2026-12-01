import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { emptyScheme, toSchemeView } from '../../../features/teb-editor/model/projectScheme';
import type { StudioTebNode } from '../../../shared/types/project';
import { mockBackend, studioProject } from '../../../test/fixtures';
import { resetStore, store } from '../../../test/store';
import { PropertiesView } from './PropertiesView';

describe('library instance properties', () => {
  it.each(['simple', 'composite'] as const)('commits only the selected %s instance parameter', async (kind) => {
    const user = userEvent.setup();
    const project = studioProject();
    const firstModel = project.Models[0];
    const root = firstModel.Scheme!;
    const parent = root.Nodes.find((node) => node.Kind === 'composite')!;
    const scheme = parent.Child!;
    const initialValue = kind === 'simple' ? '8' : '5';
    const template: StudioTebNode = {
      ...scheme.Nodes[0],
      Kind: kind,
      LibraryId: 'lib',
      Child: kind === 'composite' ? emptyScheme() : null,
      Parameters: [{ Id: 1, Type: 'Expression', NameInModel: 'Duration', Header: 'Длительность', DefaultValue: '5' }],
    };
    const instance = { ...template, Id: 'instance', Parameters: [{ ...template.Parameters[0], Value: kind === 'simple' ? initialValue : null }] };
    const neighbor = { ...template, Id: 'neighbor' };
    scheme.Nodes = [instance, neighbor];
    const otherModel = { ...firstModel, Name: 'Другая модель', IsCurrent: false, Scheme: root };
    project.Models.push(otherModel);
    project.Libraries = [{ Id: 'lib', Name: 'Шаблоны', Version: '1.0.0.0', IsEditable: true, Classes: [{ Category: '', Template: template }] }];
    const view = toSchemeView(scheme);
    resetStore({ project, schemePath: [parent.Id], schemeNodes: view.nodes, schemeLinks: view.links, schemeSelection: { type: 'node', id: instance.Id } });
    const backend = mockBackend((request) =>
      request.url.endsWith('/generate') ? { status: 200, body: { Text: 'ADVANCE 17', Messages: [], Success: true, GeneratedLines: 1 } } : undefined,
    );
    render(<PropertiesView />);

    const input = screen.getByRole('textbox', { name: 'Длительность' });
    const parameter = () => store().project?.Models[0].Scheme?.Nodes.find((node) => node.Id === parent.Id)?.Child?.Nodes[0].Parameters[0];
    expect(input).toHaveValue(initialValue);
    await user.clear(input);
    await user.type(input, '99{Escape}');
    expect(input).toHaveValue(initialValue);
    expect(store().projectDirty).toBe(false);

    await user.clear(input);
    await user.type(input, '13{Enter}');
    expect(parameter()).toMatchObject({ Value: '13', DefaultValue: '5' });
    await user.clear(input);
    await user.type(input, '17');
    expect(parameter()?.Value).toBe('13');
    await user.tab();

    expect(parameter()).toMatchObject({ Value: '17', DefaultValue: '5' });
    expect(store().projectDirty).toBe(true);
    expect(store().project?.Models[1]).toBe(otherModel);
    expect(store().project?.Models[0].Scheme?.Nodes.find((node) => node.Id === parent.Id)?.Child?.Nodes[1]).toBe(neighbor);
    expect(store().project?.Libraries[0].Classes[0].Template.Parameters[0]).toEqual(template.Parameters[0]);

    await act(async () => {
      await store().saveProject();
      await store().generateModelText();
    });
    const updatedScheme = {
      Nodes: expect.arrayContaining([
        expect.objectContaining({
          Id: parent.Id,
          Child: expect.objectContaining({
            Nodes: expect.arrayContaining([expect.objectContaining({ Id: 'instance', Parameters: [expect.objectContaining({ Value: '17' })] })]),
          }),
        }),
      ]),
    };
    const saved = backend.requests.find((request) => request.method === 'PUT');
    expect(saved?.body).toMatchObject({ Models: [expect.objectContaining({ Scheme: expect.objectContaining(updatedScheme) }), expect.anything()] });
    const generated = backend.requests.find((request) => request.url.endsWith('/generate'));
    expect(generated?.body).toMatchObject({ Scheme: updatedScheme });
  });
});
