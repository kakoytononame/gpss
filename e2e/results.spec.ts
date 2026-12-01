import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openDocumentFromTree, openFreshApp } from './helpers';

const projects = '/api/alina-gpss/studio/projects';
const results = '/api/alina-gpss/studio/results';
const sessions = '/api/alina-gpss/studio/simulation/sessions';
const baseModel = '  GENERATE 10,1\n  SEIZE Counter\n  ADVANCE 2\n  RELEASE Counter\n  TERMINATE 1';
const changedModel = `  RMULT 11\n${baseModel.replace('ADVANCE 2', 'ADVANCE 5')}\n  START 3`;

test('compares saved runs and reproduces the selected run from the JSON export', async ({ page, request }) => {
  const name = `Сравнение прогонов ${Date.now()}`;
  const created = await request.post(projects, { data: { Name: name } });
  expect(created.ok()).toBe(true);
  const project = await created.json();
  const openProject = async () => {
    await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
    await page.locator('.projects-table tr', { hasText: name }).getByRole('button', { name: 'Открыть' }).click();
  };

  try {
    await openFreshApp(page);
    await openDocumentFromTree(page, 'Результаты моделирования');
    await expect(page.getByRole('heading', { name: 'Результаты моделирования', exact: true })).toBeVisible();
    await openProject();
    await openDocumentFromTree(page, 'Результаты моделирования');

    await expect(page.getByText('Выберите результат в дереве слева.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Сохранить последний прогон модели как одиночный эксперимент' })).toBeDisabled();
    await page.screenshot({ path: test.info().outputPath('results-empty.png') });
    const textTab = page.locator('.document-tab__button', { hasText: 'Текст модели' });
    const editor = page.getByRole('textbox', { name: 'Текст GPSS модели' });
    const run = page.getByTestId('quick-command-run-sim');
    const runTree = page.getByRole('navigation', { name: 'Дерево результатов' });
    const nodes = runTree.locator('.results-tree__item');

    for (const [index, source] of [baseModel, changedModel].entries()) {
      if (await textTab.count()) await textTab.click();
      else await openDocumentFromTree(page, 'Текст модели');
      await editor.fill(source);
      await run.click();
      await expect(page.locator('.standard-report-table')).toBeVisible();
      await openDocumentFromTree(page, 'Результаты моделирования');
      await page.getByRole('button', { name: 'Сохранить последний прогон модели как одиночный эксперимент' }).click();
      await expect(nodes).toHaveCount(index + 1);
    }

    const saved = await (await request.get(`${results}?projectId=${project.Id}`)).json();
    await request.patch(`${results}/${saved[0].Id}`, { data: { Name: 'Базовый' } });
    await request.patch(`${results}/${saved[1].Id}`, { data: { Name: 'Изменённый' } });
    await page.reload();
    await openProject();
    await openDocumentFromTree(page, 'Результаты моделирования');
    await page.route(`**${results}/${saved[0].Id}`, (route) => route.abort(), { times: 1 });
    await runTree.getByRole('button', { name: /^Базовый/ }).click();
    await expect(page.getByRole('alert')).toContainText('Результат не открыт');
    await page.screenshot({ path: test.info().outputPath('results-load-error.png') });
    await runTree.getByRole('button', { name: /^Базовый/ }).click();

    await page.getByRole('tab', { name: 'Сравнение' }).click();
    let resumeLoad!: () => void;
    const waitForLoad = new Promise<void>((resolve) => {
      resumeLoad = resolve;
    });
    await page.route(
      `**${results}/${saved[1].Id}`,
      async (route) => {
        await waitForLoad;
        await route.continue();
      },
      { times: 1 },
    );
    const selection = page.getByRole('combobox', { name: 'Сравнить с' });
    await selection.selectOption({ label: 'Изменённый' });
    try {
      await expect(page.getByText('Загрузка результата для сравнения…')).toBeVisible();
      await page.screenshot({ path: test.info().outputPath('comparison-loading.png') });
    } finally {
      resumeLoad();
    }
    await expect(page.getByRole('table', { name: 'Изменения показателей' })).toContainText(/counter/i);
    await expect(page.getByRole('table', { name: 'Длительность' })).toContainText('Длительность по модельному времени');
    const random = page.getByRole('table', { name: 'Настройки случайных чисел' });
    await expect(random).toContainText('1000040 (по умолчанию)');
    await expect(random).toContainText('11 (RMULT)');
    await page.getByText('Текст модели изменился', { exact: true }).click();
    await expect(page.locator('.results-comparison__sources pre').last()).toContainText('ADVANCE 5');
    await page.screenshot({ path: test.info().outputPath('comparison-wide.png') });

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(selection).toBeVisible();
    expect(await page.locator('.results-document').evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    await expect(random).toContainText('11 (RMULT)');
    await random.getByRole('row', { name: /^RN1 / }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: test.info().outputPath('comparison-narrow.png') });

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Скачать JSON с данными выбранного прогона' }).click();
    const download = await downloadPromise;
    const exported = JSON.parse(await readFile((await download.path())!, 'utf8'));
    expect(exported.Replay.CreateSession.Text).toBe(baseModel);
    expect(exported.Replay.Actions).toEqual([{ Command: 'START 1', Expressions: null }]);
    expect(exported.Result.Payload.Run.Journal.join('\n')).toContain('Моделирование завершено');
    const replay = await (await request.post(sessions, { data: exported.Replay.CreateSession })).json();
    const rerun = await (await request.post(`${sessions}/${replay.SessionId}/commands`, { data: { Command: exported.Replay.Actions[0].Command } })).json();
    expect(rerun.Report.Sections).toEqual(exported.Result.Payload.Report.Sections);

    await page.setViewportSize({ width: 1600, height: 900 });
    await textTab.click();
    await editor.fill('  GENERATE 10\n  TRANSFER ,NOWHERE\n  TERMINATE 1');
    await run.click();
    await expect(page.getByText(/Метка "NOWHERE" не определена/)).toBeVisible();
    await openDocumentFromTree(page, 'Результаты моделирования');
    await page.getByRole('button', { name: 'Сохранить последний прогон модели как одиночный эксперимент' }).click();
    await expect(nodes).toHaveCount(3);
    await nodes.last().click();
    await page.getByRole('tab', { name: 'Диагностика' }).click();
    await expect(page.getByRole('tabpanel', { name: 'Диагностика' })).toContainText('Строка 2');
    await page.getByRole('tab', { name: 'Стандартный отчёт' }).click();
    await expect(page.getByText('Отчёт недоступен.')).toBeVisible();
  } finally {
    await request.delete(`${projects}/${project.Id}`);
  }
});
