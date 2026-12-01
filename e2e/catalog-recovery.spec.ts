import { expect, test, type Page } from '@playwright/test';
import { openFreshApp } from './helpers';

const projects = '/api/alina-gpss/studio/projects';
const tab = (page: Page, name: string) => page.locator('.document-tab__button').filter({ hasText: name }).click();

test('opens real history, previews and pins a type, then recovers the unsaved project', async ({ page, request }) => {
  const name = `Каталог ${Date.now()}`;
  const project = await (await request.post(projects, { data: { Name: name } })).json();
  const makeNode = (id: string, header: string) => ({
    Id: id,
    ClassId: 'desk',
    LibraryId: 'service',
    Kind: 'simple',
    Header: header,
    NameInModel: id,
    GpssText: ' ADVANCE Duration',
    X: 140,
    Y: 80,
    Width: 160,
    Height: 70,
    Description: 'Обслуживание у кассы',
    Parameters: [{ Id: 1, NameInModel: 'Duration', Header: 'Время', DefaultValue: '4' }],
    Inputs: [{ Id: 1, Label: 'К оплате', Mode: 'FirstBlock' }],
    Outputs: [{ Id: 2, Label: 'Оплачено', Mode: 'LastBlock' }],
  });
  project.Libraries = [{ Id: 'service', Name: 'Магазин', Classes: [{ Category: 'Обслуживание', Template: makeNode('template', 'Касса магазина') }] }];
  project.Models[0].Scheme.Nodes = [
    {
      ...makeNode('parent', 'Торговый зал'),
      Kind: 'composite',
      ClassId: 'hall',
      LibraryId: null,
      Child: { Nodes: [makeNode('cash2', 'Касса 2')], Links: [], Boundary: [], Decors: [] },
    },
  ];
  expect((await request.put(projects + '/' + project.Id, { data: project })).ok()).toBe(true);
  try {
    await openFreshApp(page);
    await tab(page, 'Стартовая страница');
    await expect(page.getByText('Вы ещё не открывали проекты в этом браузере.')).toBeVisible();
    await expect(page.getByRole('button', { name: /Столовая.*Открыть встроенный пример/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Модель порта.*Импортировать из ZIP/ })).toBeVisible();
    await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
    await page.locator('.projects-table tr', { hasText: name }).getByRole('button', { name: 'Открыть' }).click();
    await tab(page, 'Стартовая страница');
    await expect(page.locator('.recent-project')).toHaveCount(1);
    await page.locator('.recent-project', { hasText: name }).click();
    await page.getByRole('button', { name: 'Добавить блок', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Добавить блок' });
    await dialog.getByRole('combobox').fill('Касса магазина');
    const details = dialog.getByRole('region', { name: 'Сведения о типе' });
    for (const value of ['Обслуживание у кассы', 'Время = 4', 'К оплате', 'Оплачено']) await expect(details).toContainText(value);
    await dialog.getByRole('button', { name: 'Закрепить тип' }).click();
    await dialog.getByRole('button', { name: 'Отмена', exact: true }).click();
    await page.getByRole('button', { name: 'Добавить блок', exact: true }).click();
    await dialog.getByRole('button', { name: 'Избранное', exact: true }).click();
    await expect(dialog.getByRole('option')).toHaveCount(1);
    await dialog.getByRole('button', { name: 'Добавить на схему' }).click();
    await expect(page.locator('.scheme-node', { hasText: 'Касса магазина' })).toHaveCount(1);
    await page.reload();
    const recovery = page.getByRole('dialog', { name: /Восстановить черновик/ });
    await expect(recovery).toContainText(name);
    await expect(recovery).not.toContainText('время сохранения неизвестно');
    await recovery.getByRole('button', { name: 'Восстановить черновик', exact: true }).click();
    await expect(page.locator('.scheme-node', { hasText: 'Касса магазина' })).toHaveCount(1);
    await page.getByRole('button', { name: 'Сохранить проект на сервере' }).click();
    await expect(page.locator('.scheme-breadcrumb__dirty')).toHaveCount(0);
    expect((await (await request.get(projects + '/' + project.Id)).json()).Models[0].Scheme.Nodes).toHaveLength(2);
    await page.getByRole('tab', { name: 'Библиотеки ТЭБов', exact: true }).click();
    await page.getByRole('searchbox', { name: 'Поиск по библиотекам ТЭБов (F3)' }).fill('Касса магазина');
    await page.locator('.tree-row', { hasText: 'Касса магазина' }).last().click();
    await page.getByRole('button', { name: 'Экземпляры на схемах' }).click();
    await page.getByRole('button', { name: /Торговый зал.*Касса 2/ }).click();
    await expect(page.locator('.scheme-node.is-selected')).toContainText('Касса 2');
  } finally {
    await request.delete(projects + '/' + project.Id);
  }
});

test('recovers the standalone canvas and keeps an explicitly saved version', async ({ page }) => {
  await openFreshApp(page);
  await tab(page, 'Структурная схема');
  await page.getByRole('button', { name: 'Добавить блок', exact: true }).click();
  await page.getByRole('combobox', { name: 'Поиск по библиотеке' }).fill('ADVANCE');
  await page.getByRole('combobox', { name: 'Поиск по библиотеке' }).press('Enter');
  await page.reload();
  const dialog = page.getByRole('dialog', { name: /Восстановить черновик/ });
  await dialog.getByRole('button', { name: 'Восстановить черновик', exact: true }).click();
  await expect(page.locator('.scheme-node', { hasText: 'ADVANCE' })).toHaveCount(1);
  await page.getByTestId('quick-command-save').click();
  await expect(page.locator('.global-status')).toContainText('сохранен');
  await page.reload();
  await expect(page.getByRole('button', { name: 'ADVANCE', exact: true })).toBeVisible();
  await expect(dialog).toHaveCount(0);
});
