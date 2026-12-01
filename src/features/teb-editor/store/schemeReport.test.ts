import type { GeneratedNodeMetric } from '../../../shared/types/project';
import { mockBackend, simulationResult, studioProject } from '../../../test/fixtures';
import { resetStore, store } from '../../../test/store';
import { selectSchemeReport } from './useTebEditorStore';

const generatedText = '  GENERATE 10\n  SEIZE KASSA1\n  TERMINATE 1\n  START 1';
const binding: GeneratedNodeMetric = { NodeId: 'teb3', SchemePath: ['teb2'], Kind: 'facility', Entity: 'KASSA1', Source: 'operand' };

function projectBackend(bindings = [binding]) {
  const project = studioProject();
  project.Models.push({ ...project.Models[0], Name: 'Другая модель', IsCurrent: false });
  return mockBackend((request) => {
    if (request.url.endsWith('/projects/project-1')) return { status: 200, body: project };
    if (request.url.endsWith('/generate')) {
      return { status: 200, body: { Text: generatedText, Success: true, Messages: [], GeneratedLines: 0, NodeMetrics: bindings } };
    }
    return undefined;
  });
}

beforeEach(() => resetStore());

it('distinguishes a current report with no node bindings from unavailable metrics', async () => {
  projectBackend([]);
  await store().openProject('project-1');
  await store().generateModelText();
  expect(selectSchemeReport(store())).toBeNull();

  await store().startSimulation();
  expect(selectSchemeReport(store())?.bindings).toEqual([]);
});

it('retains the report across levels and layout edits and opens an existing report row', async () => {
  projectBackend();
  await store().openProject('project-1');
  await store().generateModelText();
  await store().startSimulation();

  const metrics = selectSchemeReport(store());
  expect(metrics).toMatchObject({ report: { EndTime: 1440 }, bindings: [binding] });
  store().enterComposite('teb2');
  store().setSchemeNodes((nodes) => nodes.map((node) => ({ ...node, x: node.x + 10, shape: 'RELEASE' })));
  store().leaveToSchemeLevel(0);
  expect(selectSchemeReport(store())).toBe(metrics);

  store().activateDocument('scheme');
  store().openMetricReportRow('queues', 'MISSING');
  expect(store().activeDocument).toBe('scheme');
  store().openMetricReportRow('facilities', 'kassa1');
  expect(store()).toMatchObject({ activeDocument: 'std-report', reportRowTarget: { sectionId: 'facilities', rowIndex: 0 } });
});

it('rejects metrics for a changed scheme, changed model text, or selected model', async () => {
  projectBackend();
  await store().openProject('project-1');
  await store().generateModelText();
  await store().startSimulation();
  expect(selectSchemeReport(store())).not.toBeNull();

  store().setSchemeLinks((links) => links.slice(1));
  expect(selectSchemeReport(store())).toBeNull();
  await store().generateModelText();
  await store().startSimulation();
  store().setModelText(`${generatedText}\n* changed`);
  expect(selectSchemeReport(store())).toBeNull();
  await store().startSimulation();
  expect(selectSchemeReport(store())).toBeNull();

  store().selectProjectModel(1);
  expect(selectSchemeReport(store())).toBeNull();
});

it('ignores a delayed response for text superseded by a new run', async () => {
  const backend = mockBackend();
  await store().loadExampleModel();
  let release!: (response: Response) => void;
  backend.fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => (release = resolve)));

  const oldRun = store().startSimulation();
  store().setModelText('GENERATE 7\nTERMINATE 1\nSTART 1');
  await store().startSimulation();
  const latest = store().simulationReport;
  expect(latest).not.toBeNull();
  release(Response.json(simulationResult({ Clock: 7 })));
  await oldRun;
  expect(store().simulationReport).toBe(latest);
  expect(selectSchemeReport(store())).toBeNull();
});

it('recognizes the fetched example when its exact text was restored and clears metrics on a missing new report', async () => {
  const example = '  GENERATE 10\n  TERMINATE 1\n  START 1';
  resetStore({ modelText: example });
  let reportMissing = false;
  mockBackend((request) => {
    if (reportMissing && request.url.endsWith('/commands')) return { status: 200, body: simulationResult({ Report: null }) };
    return undefined;
  });

  await store().loadExampleModel();
  await store().startSimulation();
  const metrics = selectSchemeReport(store());
  expect(metrics?.bindings.some((item) => item.NodeId === 'cashier-1' && item.Entity === 'KASSA1')).toBe(true);
  store().setSchemeNodes((nodes) => nodes.map((node) => ({ ...node, x: node.x + 10 })));
  expect(selectSchemeReport(store())).toBe(metrics);
  await store().runSimulationCommand('step');
  expect(selectSchemeReport(store())).not.toBeNull();
  await store().runSimulationCommand('continue');
  expect(selectSchemeReport(store())).not.toBeNull();

  reportMissing = true;
  await store().runSimulationCommand('clear');
  expect(store().simulationReport).not.toBeNull();
  expect(selectSchemeReport(store())).toBeNull();
});

it('drops example metrics when an unflushed edit changes a connection', async () => {
  mockBackend();
  await store().loadExampleModel();
  await store().startSimulation();
  expect(selectSchemeReport(store())).not.toBeNull();

  store().setSchemeLinks((links) => links.map((link, index) => (index === 0 ? { ...link, to: 'cashier-1' } : link)));
  expect(selectSchemeReport(store())).toBeNull();
});
