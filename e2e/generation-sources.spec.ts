import { expect, test, type Page } from '@playwright/test';

const api = process.env.E2E_API_URL ?? '';
const projects = `${api}/api/alina-gpss/studio/projects`;
const input = { Id: 1, Mode: 'FirstBlock', Side: 4, Position: 0.5 };
const output = { Id: 2, Mode: 'LastBlock', Side: 2, Position: 0.5 };

function node(id: string, header: string, text: string, x: number) {
  return { Id: id, ClassId: id, NameInModel: id, Header: header, Kind: 'simple', GpssText: text, X: x, Y: 80, Width: 140, Height: 64 };
}

async function openProject(page: Page, name: string) {
  await page.goto('/');
  await expect(page.locator('.status-pill--api')).toBeVisible();
  await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
  await page.locator('.projects-table tr', { hasText: name }).getByRole('button', { name: 'Открыть' }).click();
}

test('navigates between actual GPSS lines and nested sources and rechecks a corrected operand', async ({ request, page }, testInfo) => {
  const projectName = `Карта GPSS ${Date.now()}`;
  const project = await (await request.post(projects, { data: { Name: projectName } })).json();
  project.Models[0].Scheme.Nodes = [
    { ...node('arrival', 'Поступление', 'GENERATE 10', 40), Outputs: [output] },
    {
      ...node('group', 'Группа', '', 280),
      Kind: 'composite',
      Inputs: [input],
      Child: {
        Nodes: [{ ...node('counter', 'Касса', 'SEIZE\nADVANCE 2\nTERMINATE 1\nSTART 1', 140), Inputs: [input] }],
        Boundary: [{ Id: 'boundary:in:1', Direction: 'input', DefinitionId: 1, X: 0, Y: 80 }],
        Links: [{ Id: 'nested-link', FromNodeId: 'boundary:in:1', FromPortId: 1, ToNodeId: 'counter', ToPortId: 1 }],
      },
    },
  ];
  project.Models[0].Scheme.Links = [
    {
      Id: 'main-link',
      FromNodeId: 'arrival',
      FromPortId: 2,
      ToNodeId: 'group',
      ToPortId: 1,
      GpssText: 'Wait ADVANCE 1',
    },
  ];
  const projectUrl = `${projects}/${project.Id}`;
  try {
    expect((await request.put(projectUrl, { data: project })).ok()).toBeTruthy();
    await openProject(page, projectName);
    await page.getByRole('button', { name: 'Собрать текст GPSS модели по структурной схеме' }).click();
    await page.locator('.issues-row', { hasText: 'не задан операнд A' }).click();
    await expect(page.locator('.scheme-breadcrumb')).toContainText('Группа');
    await expect(page.locator('.scheme-node.is-selected')).toContainText('Касса');
    await expect(page.locator('#scheme-source-issue')).toContainText('не задан операнд A');
    await page.screenshot({ path: testInfo.outputPath('scheme-diagnostic.png') });
    const showCode = page.getByRole('button', { name: 'Открыть строку сгенерированного текста' });
    const model = page.getByRole('textbox', { name: 'Текст GPSS модели' });
    await showCode.click();
    await expect(model).toBeFocused();
    await expect(page.locator('#model-text-line-diagnostic')).toContainText('не задан операнд A');
    await expect(page.locator('.gpss-line.is-error')).toBeInViewport();
    await page.screenshot({ path: testInfo.outputPath('text-diagnostic.png') });
    await model.press('Alt+Enter');
    await page.getByRole('button', { name: 'Открыть источник замечания для редактирования' }).click();
    const sourceEditor = page.getByRole('textbox', { name: 'Модель ТЭБа GPSS' });
    await expect(sourceEditor).toBeFocused();
    expect(await sourceEditor.evaluate((element: HTMLTextAreaElement) => element.selectionStart)).toBe('SEIZE'.length);
    await sourceEditor.press('Space');
    await sourceEditor.pressSequentially('Clerk');
    await page.getByRole('button', { name: 'Сгенерировать и проверить модель ещё раз' }).click();
    await expect(model).toHaveValue(/counter_Clerk/);
    await expect(page.getByText('не задан операнд A')).toHaveCount(0);

    await model.evaluate((element: HTMLTextAreaElement) => {
      const start = element.value.lastIndexOf('START 1');
      element.setSelectionRange(start, start);
    });
    await model.press('Alt+Enter');
    await expect(page.locator('.scheme-node.is-selected')).toContainText('Касса');
    await showCode.click();
    await expect(model).toBeFocused();
    expect(await model.evaluate((element: HTMLTextAreaElement) => element.value.slice(element.selectionStart, element.selectionEnd))).toBe('START 1');

    await model.evaluate((element: HTMLTextAreaElement) => {
      const start = element.value.indexOf('connection1_Wait ADVANCE');
      element.setSelectionRange(start, start);
    });
    await model.press('Alt+Enter');
    await expect(page.locator('.scheme-link.is-selected')).toHaveCount(1);
    await showCode.click();
    await expect(model).toBeFocused();
    expect(await model.evaluate((element: HTMLTextAreaElement) => element.value.slice(element.selectionStart, element.selectionEnd))).toBe(
      'connection1_Wait ADVANCE 1',
    );
  } finally {
    await request.delete(projectUrl);
  }
});

test('focuses and repairs the exact input among several ports', async ({ request, page }, testInfo) => {
  const projectName = `Проверка порта ${Date.now()}`;
  const project = await (await request.post(projects, { data: { Name: projectName } })).json();
  project.Models[0].Scheme.Nodes = [
    { ...node('arrival', 'Поступление', 'GENERATE 10', 40), Outputs: [output] },
    {
      ...node('finish', 'Завершение', 'AtFinish TERMINATE 1\nSTART 1', 280),
      Inputs: [input, { ...input, Id: 7, Mode: 'Label', Label: 'MissingLabel', Position: 0.7 }],
    },
  ];
  project.Models[0].Scheme.Links = [{ Id: 'to-finish', FromNodeId: 'arrival', FromPortId: 2, ToNodeId: 'finish', ToPortId: 7 }];
  const projectUrl = `${projects}/${project.Id}`;
  try {
    expect((await request.put(projectUrl, { data: project })).ok()).toBeTruthy();
    await openProject(page, projectName);
    await page.getByRole('button', { name: 'Собрать текст GPSS модели по структурной схеме' }).click();
    await page.locator('.issues-row', { hasText: 'Метка входа «MissingLabel»' }).click();
    await expect(page.locator('#scheme-source-issue')).toContainText('Вход №7');
    await expect(page.locator('.scheme-node-port.is-source-issue')).toHaveCount(1);
    await page.screenshot({ path: testInfo.outputPath('port-diagnostic.png') });
    await page.getByRole('button', { name: 'Открыть источник замечания для редактирования' }).click();
    const portBinding = page.getByRole('combobox', { name: 'Связанный блок' }).nth(1);
    await expect(portBinding).toBeFocused();
    await expect(portBinding).toHaveValue('MissingLabel');
    await portBinding.fill('AtFinish');
    await page.getByRole('button', { name: 'Сгенерировать и проверить модель ещё раз' }).click();
    await expect(page.getByRole('textbox', { name: 'Текст GPSS модели' })).toHaveValue(/finish_AtFinish TERMINATE 1/);
    await expect(page.getByText('MissingLabel')).toHaveCount(0);
  } finally {
    await request.delete(projectUrl);
  }
});
