import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test';
import { openFreshApp } from './helpers';

const projects = '/api/alina-gpss/studio/projects';
const input = { Id: 1, Mode: 'FirstBlock', Side: 1, Position: 0.5 };
const output = { Id: 2, Mode: 'LastBlock', Side: 3, Position: 0.5 };

function block(id: string, text: string, x: number) {
  return { Id: id, ClassId: id, NameInModel: id, Header: id, Kind: 'simple', GpssText: text, X: x, Y: 80, Width: 140, Height: 64 };
}

async function createFixture(request: APIRequestContext, name: string, author: boolean) {
  const project = await (await request.post(projects, { data: { Name: name } })).json();
  project.Models[0].Scheme.Nodes = author
    ? [
        {
          ...block('Service', ' ADVANCE Duration', 80),
          Inputs: [input],
          Outputs: [output],
          Parameters: [{ Id: 1, NameInModel: 'Duration', Header: 'Время обслуживания', Type: 'IntegerParameterType', DefaultValue: '2' }],
        },
      ]
    : [
        { ...block('Arrival', ' GENERATE 10', 60), Outputs: [output] },
        { ...block('Finish', ' TERMINATE 1', 930), Inputs: [input] },
      ];
  expect((await request.put(`${projects}/${project.Id}`, { data: project })).ok()).toBeTruthy();
  return project.Id as string;
}

async function openProject(page: Page, name: string) {
  await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
  await page.locator('.projects-table tr', { hasText: name }).getByRole('button', { name: 'Открыть' }).click();
  await expect(page.locator('.scheme-breadcrumb')).toContainText(name);
}

async function connect(page: Page, from: Locator, to: Locator) {
  await from.click();
  const port = (await from.locator('.scheme-node-port--right').boundingBox())!;
  const target = (await to.boundingBox())!;
  await page.mouse.move(port.x + 2, port.y + port.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 8 });
  await page.mouse.up();
}

test('shares a parameterized block library and simulates two independent instances after reopening', async ({ page, request }) => {
  const suffix = Date.now();
  const from = `Библиотека ${suffix}`,
    to = `Использование ${suffix}`;
  const authorId = await createFixture(request, from, true);
  const consumerId = await createFixture(request, to, false);
  try {
    await openFreshApp(page);
    await openProject(page, from);
    await page.locator('.scheme-node', { hasText: 'Service' }).click();
    await page.getByRole('button', { name: 'Сохранить как тип блока' }).click();
    const dialog = page.getByRole('dialog', { name: 'Сохранить как тип блока' });
    await dialog.getByLabel('Название библиотеки').fill('Сервис');
    await dialog.getByLabel('Название типа').fill('Касса');
    await dialog.getByLabel('Категория').fill('Обслуживание');
    await dialog.getByLabel('Пиктограмма').selectOption({ label: 'ADVANCE' });
    await dialog.getByRole('button', { name: 'Сохранить тип' }).click();
    await expect(dialog).toHaveCount(0);
    await page.getByRole('button', { name: 'Сохранить проект на сервере' }).click();
    await expect(page.locator('.scheme-breadcrumb__dirty')).toHaveCount(0);
    await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Экспортировать библиотеку «Сервис»' }).click();
    const file = (await (await download).path())!;

    await openProject(page, to);
    await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
    await page.getByLabel('JSON-файл библиотеки ТЭБов').setInputFiles(file);
    await page.getByRole('button', { name: 'Подключить библиотеку' }).click();
    const schemeTab = page.locator('.document-tab__button', { hasText: 'Структурная схема' });
    await schemeTab.click();
    const nodes = page.locator('.scheme-node');
    const counters = nodes.filter({ hasText: 'Касса' });
    for (let i = 0; i < 2; i++) {
      await page.getByRole('button', { name: 'Добавить блок' }).click();
      const search = page.getByRole('combobox', { name: 'Поиск по библиотеке' });
      await search.fill('Касса');
      await expect(page.getByRole('dialog').getByRole('option')).toContainText('Сервис');
      await search.press('Enter');
      await expect(counters).toHaveCount(i + 1);
    }
    await counters.first().click();
    const sideValue = page.getByLabel('Время обслуживания', { exact: true });
    await expect(sideValue).toHaveValue('2');
    await sideValue.fill('9');
    await sideValue.press('Escape');
    await expect(sideValue).toHaveValue('2');
    await sideValue.fill('3');
    await counters.nth(1).click();
    await expect(sideValue).toHaveValue('2');
    await counters.first().click();
    await expect(sideValue).toHaveValue('3');
    await counters.nth(1).dblclick();
    await page.getByRole('tab', { name: 'Параметры', exact: true }).click();
    const value = page.getByLabel('Текущее значение');
    await value.fill('4');
    await value.press('Tab');
    await schemeTab.click();
    await connect(page, nodes.filter({ hasText: 'Arrival' }), counters.first());
    await connect(page, counters.first(), counters.nth(1));
    await connect(page, counters.nth(1), nodes.filter({ hasText: 'Finish' }));
    await expect(page.locator('.scheme-link')).toHaveCount(3);
    await page.getByRole('button', { name: 'Сохранить проект на сервере' }).click();
    await expect(page.locator('.scheme-breadcrumb__dirty')).toHaveCount(0);
    await openProject(page, to);
    await expect(counters).toHaveCount(2);
    await page.getByRole('button', { name: 'Собрать текст GPSS модели по структурной схеме' }).click();
    const text = page.getByRole('textbox', { name: 'Текст GPSS модели' });
    await expect(text).toHaveValue(/ADVANCE\s+3\b/i);
    await expect(text).toHaveValue(/ADVANCE\s+4\b/i);
    await page.getByRole('button', { name: 'Запустить моделирование', exact: true }).last().click();
    await expect(page.locator('.standard-report-table')).toContainText('17.000');
  } finally {
    await request.delete(`${projects}/${authorId}`);
    await request.delete(`${projects}/${consumerId}`);
  }
});
