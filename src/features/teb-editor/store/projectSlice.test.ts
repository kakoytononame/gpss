import { mockBackend, studioProject } from '../../../test/fixtures';
import { resetStore, store } from '../../../test/store';
import { createNodeFromLibraryItem } from '../ui/SchemeDocument/schemeGeometry';

const PROJECTS = '/api/alina-gpss/studio/projects';

function projectBackend(generation = { Text: '* модель\n GENERATE 5\n', Messages: [], GeneratedLines: 3, Success: true }, project = studioProject()) {
  let document: unknown = project;
  return mockBackend((request) => {
    if (request.url === `${PROJECTS}/project-1` && request.method === 'GET') {
      return { status: 200, body: document };
    }

    if (request.url === `${PROJECTS}/generate`) {
      return { status: 200, body: generation };
    }

    if (request.url === PROJECTS && request.method === 'GET') {
      return { status: 200, body: [{ Id: 'project-1', Name: 'Мастерская', ModelCount: 1, UpdatedAt: '2026-10-01T10:00:00Z' }] };
    }

    if (request.url === `${PROJECTS}/project-1` && request.method === 'PUT') {
      document = request.body;
      return { status: 200, body: request.body };
    }

    return undefined;
  });
}

function attachDelayedImage() {
  const readAsDataURL = FileReader.prototype.readAsDataURL;
  let finishReading!: () => void;
  vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementationOnce(function (this: FileReader, file) {
    finishReading = () => readAsDataURL.call(this, file);
  });
  const attached = store().attachImage(new File(['old'], 'old.png', { type: 'image/png' }));
  return async () => {
    finishReading();
    await attached;
  };
}

beforeEach(() => resetStore());

describe('projects', () => {
  it('opens a project: root scheme, saved model text and the scheme document', async () => {
    projectBackend();
    await store().openProject('project-1');

    expect(store()).toMatchObject({ projectModelIndex: 0, schemePath: [], projectDirty: false, activeDocument: 'scheme' });
    expect(store().schemeNodes.map((node) => node.id)).toEqual(['teb1', 'teb2', 'data']);
    expect(store().modelText).toContain('сохранённый текст');
  });

  it('navigates into composite TEBs and back', async () => {
    projectBackend();
    await store().openProject('project-1');

    store().openSchemeNode('teb2');
    expect(store().schemePath).toEqual(['teb2']);
    expect(store().schemeNodes.map((node) => node.id)).toEqual(['teb3', 'boundary:1']);

    store().leaveToSchemeLevel(0);
    expect(store().schemePath).toEqual([]);
  });

  it('writes scheme edits into the project and saves it', async () => {
    const backend = projectBackend();
    await store().openProject('project-1');
    store().setSchemeNodes((nodes) => nodes.map((node) => (node.id === 'teb1' ? { ...node, x: 33 } : node)));

    await store().saveProject();

    const put = backend.requests.find((request) => request.method === 'PUT');
    expect(put?.url).toBe(`${PROJECTS}/project-1`);
    expect((put?.body as { Models: { Scheme: { Nodes: { X: number }[] } }[] }).Models[0].Scheme.Nodes[0].X).toBe(33);
    expect(store().projectDirty).toBe(false);
  });

  it('reopens inserted library nodes with their operation and resource identities after renaming', async () => {
    projectBackend();
    await store().openProject('project-1');
    const operation = createNodeFromLibraryItem({ id: 'standard-block-facilities-seize', label: 'SEIZE', kind: 'block' }, { x: 200, y: 200 });
    const resource = createNodeFromLibraryItem({ id: 'standard-entity-очередь', label: 'Очередь', kind: 'entity' }, { x: 400, y: 200 });
    store().setSchemeNodes((nodes) => [...nodes, { ...operation, label: 'Занять кассу' }, { ...resource, label: 'Ожидание' }]);
    await store().saveProject();
    store().closeProject();
    await store().openProject('project-1');

    expect(store().schemeNodes.find((node) => node.id === operation.id)).toMatchObject({
      label: 'Занять кассу',
      libraryItemId: 'standard-block-facilities-seize',
      iconShape: 'seize',
    });
    expect(store().schemeNodes.find((node) => node.id === resource.id)).toMatchObject({
      label: 'Ожидание',
      libraryItemId: 'standard-entity-очередь',
    });
  });

  it('reopens a project TEB with its selected shape and attached class image', async () => {
    projectBackend();
    await store().openProject('project-1');
    store().setSchemeNodes((nodes) => nodes.map((node) => (node.id === 'teb1' ? { ...node, shape: 'RELEASE' } : node)));
    store().openProjectTeb('teb1');
    await store().attachImage(new File(['icon'], 'teb.png', { type: 'image/png' }));
    expect(store().schemeNodes[0].imageUrl).toBe('data:image/png;base64,aWNvbg==');
    await store().saveProject();
    store().closeProject();
    await store().openProject('project-1');

    expect(store().schemeNodes[0]).toMatchObject({ shape: 'RELEASE', imageUrl: 'data:image/png;base64,aWNvbg==' });
    store().openProjectTeb('teb1');
    expect(store().teb).toMatchObject({ imageName: 'teb.png', imageUrl: 'data:image/png;base64,aWNvbg==' });

    await store().removeImage();
    expect(store().schemeNodes[0].imageUrl).toBeUndefined();
  });

  it('discards an image read when another project TEB is opened', async () => {
    projectBackend();
    await store().openProject('project-1');
    store().openProjectTeb('teb1');
    const finish = attachDelayedImage();
    store().openProjectTeb('data');
    await finish();

    expect(store().editingNode?.nodeId).toBe('data');
    expect(store().teb?.imageUrl).toBeUndefined();
    expect(store().schemeNodes.every((node) => !node.imageUrl)).toBe(true);
  });

  it('discards a previous image read after returning to the original TEB', async () => {
    projectBackend();
    await store().openProject('project-1');
    store().openProjectTeb('teb1');
    const finish = attachDelayedImage();
    store().openProjectTeb('data');
    store().openProjectTeb('teb1');
    await finish();

    expect(store().teb?.imageUrl).toBeUndefined();
    expect(store().schemeNodes[0].imageUrl).toBeUndefined();
  });

  it('applies the image to the same TEB without discarding changes made while it was read', async () => {
    projectBackend();
    await store().openProject('project-1');
    store().openProjectTeb('teb1');
    const finish = attachDelayedImage();
    store().updateGeneralField('header', 'Новый заголовок');
    await finish();

    expect(store().schemeNodes[0]).toMatchObject({ label: 'Новый заголовок', imageUrl: 'data:image/png;base64,b2xk' });
  });

  it('keeps the newer image when its read finishes before an older one', async () => {
    projectBackend();
    await store().openProject('project-1');
    store().openProjectTeb('teb1');
    const finish = attachDelayedImage();
    await store().attachImage(new File(['new'], 'new.png', { type: 'image/png' }));
    await finish();

    expect(store().teb?.imageName).toBe('new.png');
    expect(store().schemeNodes[0].imageUrl).toBe('data:image/png;base64,bmV3');
  });

  it('keeps an image removed when an older read finishes', async () => {
    projectBackend();
    await store().openProject('project-1');
    store().openProjectTeb('teb1');
    await store().attachImage(new File(['icon'], 'teb.png', { type: 'image/png' }));
    const finish = attachDelayedImage();
    await store().removeImage();
    await finish();

    expect(store().teb?.imageName).toBe('');
    expect(store().schemeNodes[0].imageUrl).toBeUndefined();
  });

  it('edits a project TEB in the TEB editor without calling the TEB API', async () => {
    const backend = projectBackend();
    await store().openProject('project-1');
    store().openSchemeNode('teb1');
    expect(store()).toMatchObject({ source: 'project', activeDocument: 'editor', editingNode: { modelIndex: 0, schemePath: [], nodeId: 'teb1' } });

    store().updateGeneralField('header', 'Заявки');
    await store().commitGeneralField('header');

    expect(backend.mutations()).toEqual([]);
    expect(store().project?.Models[0].Scheme?.Nodes[0].Header).toBe('Заявки');
    expect(store().schemeNodes[0].label).toBe('Заявки');
    expect(store().projectDirty).toBe(true);
  });

  it('edits the nested TEB only in the composite whose scheme is open', async () => {
    const project = studioProject();
    const root = project.Models[0].Scheme!;
    const otherComposite = structuredClone(root.Nodes[1]);
    otherComposite.Id = 'second-composite';
    otherComposite.Child!.Nodes[0].Header = 'Второй станок';
    root.Nodes.push(otherComposite);
    projectBackend(undefined, project);
    await store().openProject('project-1');
    store().enterComposite(otherComposite.Id);
    store().openSchemeNode('teb3');

    expect(store().teb?.header).toBe('Второй станок');
    store().updateGeneralField('header', 'Второй станок изменён');
    await store().commitGeneralField('header');
    const savedNodes = store().project?.Models[0].Scheme?.Nodes;
    expect(savedNodes?.[1].Child?.Nodes[0].Header).toBe('Станок');
    expect(savedNodes?.[3].Child?.Nodes[0].Header).toBe('Второй станок изменён');
  });

  it('keeps the editor tied to its source model when another model is selected', async () => {
    const project = studioProject();
    const secondModel = structuredClone(project.Models[0]);
    secondModel.IsCurrent = false;
    secondModel.Name = 'Модель 2';
    secondModel.Scheme!.Nodes[0].Header = 'Поступление во второй модели';
    project.Models.push(secondModel);
    projectBackend(undefined, project);
    await store().openProject('project-1');
    store().openSchemeNode('teb1');
    store().selectProjectModel(1);
    await store().refresh();

    expect(store().teb?.header).toBe('Поступление');
    store().updateGeneralField('header', 'Поступление изменено');
    await store().commitGeneralField('header');
    expect(store().project?.Models[0].Scheme?.Nodes[0].Header).toBe('Поступление изменено');
    expect(store().project?.Models[1].Scheme?.Nodes[0].Header).toBe('Поступление во второй модели');
    expect(store().schemeNodes[0].label).toBe('Поступление во второй модели');
  });

  it('generates the model text and reports generator messages as issues', async () => {
    const backend = projectBackend({
      Text: '* модель\n',
      Messages: [{ Severity: 'error', Message: 'Метка входа не найдена.', NodeId: 'teb3', Teb: 'Станок' }],
      GeneratedLines: 1,
      Success: false,
    } as never);
    await store().openProject('project-1');

    await store().generateModelText();

    expect(backend.requests.find((request) => request.url.endsWith('/generate'))?.body).toMatchObject({ ModelName: 'Модель 1' });
    expect(store().modelText).toBe('* модель\n');
    expect(store().issues.find((issue) => issue.id === 'gen-0')).toMatchObject({ type: 'error', instance: 'Станок', sourceNodeId: 'teb3' });
    expect(store().issuesPanelVisible).toBe(true);
    expect(store().activeDocument).toBe('scheme');
  });

  it('switches to the model text after a successful generation', async () => {
    projectBackend();
    await store().openProject('project-1');
    await store().generateModelText();

    expect(store()).toMatchObject({ activeDocument: 'model-text', modelText: '* модель\n GENERATE 5\n' });
    expect(store().syncMessage).toMatch(/из них автоматически 3/);
  });

  it('reports server failures instead of throwing', async () => {
    mockBackend(() => ({ status: 400, body: { detail: 'Не удалось прочитать проект: архив повреждён' } }));
    await store().importProject(new File(['x'], 'broken.zip'));

    expect(store()).toMatchObject({ projectBusy: false, syncStatus: 'offline' });
    expect(store().syncMessage).toContain('архив повреждён');
  });
});
