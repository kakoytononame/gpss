import type { GenerationResult, TebScheme } from '../../../shared/types/project';
import { mockBackend, studioProject } from '../../../test/fixtures';
import { resetStore, store } from '../../../test/store';

const PROJECTS = '/api/alina-gpss/studio/projects';
const options = { libraryName: 'Типы цеха', category: 'Производство', name: 'Шаблон цеха', parameters: [] };
const success: GenerationResult = { Text: ' TERMINATE 1', Messages: [], GeneratedLines: 0, Success: true };

function libraryBackend(generate: (scheme: TebScheme) => GenerationResult = () => success) {
  const project = studioProject();
  return mockBackend((request) => {
    if (request.url === `${PROJECTS}/project-1` && request.method === 'GET') {
      return { status: 200, body: project };
    }

    if (request.url === `${PROJECTS}/generate`) {
      return { status: 200, body: generate((request.body as { Scheme: TebScheme }).Scheme) };
    }

    if (request.url === `${PROJECTS}/project-1` && request.method === 'PUT') {
      return { status: 200, body: request.body };
    }

    return undefined;
  });
}

beforeEach(() => resetStore());

it('validates a copied composite and saves it through the project save action', async () => {
  const backend = libraryBackend((scheme) => {
    expect(scheme.Nodes).toHaveLength(1);
    expect(scheme.Nodes[0]).toMatchObject({ Kind: 'composite', Header: options.name, Child: { Nodes: [{ Header: 'Станок' }] } });
    expect(scheme.Links).toEqual([]);
    return success;
  });
  await store().openProject('project-1');
  store().setSchemeSelection({ type: 'node', id: 'teb2' });

  await store().saveSelectedLibraryType(options);

  expect(store().projectDirty).toBe(true);
  expect(store().project?.Libraries[0].Classes[0].Template.NameInModel).toBeNull();
  expect(backend.requests.some(({ method }) => method === 'PUT')).toBe(false);
  await store().saveProject();
  expect(backend.requests.find(({ method }) => method === 'PUT')?.body).toMatchObject({
    Libraries: [{ Name: options.libraryName, Classes: [{ Category: options.category, Template: { Header: options.name } }] }],
  });
});

it('does not add the type if the generated GPSS model is invalid', async () => {
  libraryBackend(() => ({
    ...success,
    Success: false,
    Messages: [{ Severity: 'error', Teb: options.name, Message: 'Строка 5 сгенерированного текста: неверный операнд.' }],
  }));
  await store().openProject('project-1');
  store().setSchemeSelection({ type: 'node', id: 'teb1' });

  await expect(store().saveSelectedLibraryType(options)).rejects.toThrow('неверный операнд');
  expect(store().project?.Libraries).toEqual([]);
  expect(store().syncMessage).toContain('неверный операнд');
});

it('retries undefined label references with the template in its original model', async () => {
  const generate = vi.fn((scheme: TebScheme): GenerationResult =>
    scheme.Nodes.length > 1
      ? success
      : {
          ...success,
          Success: false,
          Messages: [{ Severity: 'error', Teb: options.name, Message: 'TRANSFER: Метка "Other" не определена.' }],
        },
  );
  libraryBackend(generate);
  await store().openProject('project-1');
  store().setSchemeSelection({ type: 'node', id: 'teb1' });

  await store().saveSelectedLibraryType(options);

  expect(generate).toHaveBeenCalledTimes(2);
  expect(generate.mock.calls[1][0].Nodes[0]).toMatchObject({ Id: 'teb1', Header: options.name });
  expect(store().project?.Libraries).toHaveLength(1);
  expect(store().syncMessage).toContain('использует метки текущей модели');
});

it('rejects a label still missing in the original model when the generator cannot attribute its error', async () => {
  libraryBackend((scheme) => ({
    ...success,
    Success: false,
    Messages: [{ Severity: 'error', Teb: scheme.Nodes.length > 1 ? undefined : options.name, Message: 'TRANSFER: Метка "Other" не определена.' }],
  }));
  await store().openProject('project-1');
  store().setSchemeSelection({ type: 'node', id: 'teb1' });

  await expect(store().saveSelectedLibraryType(options)).rejects.toThrow('Метка "Other" не определена.');
  expect(store().project?.Libraries).toEqual([]);
});
