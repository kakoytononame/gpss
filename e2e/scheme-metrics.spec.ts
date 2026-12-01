import { expect, test } from '@playwright/test';
import { openFreshApp } from './helpers';

test('links canteen metrics to the matching rows of the actual run', async ({ page }) => {
  await openFreshApp(page);
  const scheme = page.locator('.document-tab__button', { hasText: 'Структурная схема' });
  const modelText = page.locator('.document-tab__button', { hasText: 'Текст модели' });
  const toggle = page.getByRole('button', { name: 'Показатели', exact: true });

  await scheme.click();
  await toggle.click();
  await expect(page.locator('.scheme-metrics-info')).toContainText('Запустите');
  await expect(page.locator('.scheme-node-metrics')).toHaveCount(0);
  await modelText.click();
  const editor = page.getByRole('textbox', { name: 'Текст GPSS модели' });
  await expect(editor).toHaveValue(/KASSA1/);
  await page.getByTestId('quick-command-run-sim').click();
  await expect(page.locator('.standard-report-nav__title')).toHaveText('Стандартный отчёт: Столовая');

  for (const [section, prefix, column] of [
    ['Устройства', 'KASSA', 2],
    ['Очереди', 'BUF', 6],
  ] as const) {
    await page.getByRole('button', { name: section, exact: true }).click();
    const table = page.locator('.standard-report-table tbody');
    const values = new Map<string, number>();
    for (const row of await table.locator('tr').all()) {
      const cells = await row.locator('td').allTextContents();
      values.set(cells[0], Number(cells[column]));
    }
    await scheme.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    if (section === 'Очереди') {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.getByRole('button', { name: 'Вписать', exact: true }).click();
      await page.getByRole('button', { name: /Среднее ожидание BUF3 —/ }).click();
      await expect(table.locator('tr.is-selected td').first()).toHaveText('BUF3');
      await scheme.click();
    }
    for (let cashier = 1; cashier <= 5; cashier++) {
      const entity = `${prefix}${cashier}`;
      const group = page.getByRole('group', { name: `Показатели блока Обслуживание посетителя Касса ${cashier}` });
      const button = group.getByRole('button', { name: new RegExp(` ${entity} —`) });
      const formatter = new Intl.NumberFormat('ru-RU', prefix === 'KASSA' ? { style: 'percent', maximumFractionDigits: 1 } : { maximumFractionDigits: 3 });
      await expect(button.locator('strong')).toHaveText(formatter.format(values.get(entity)!));
      if (cashier === 5) await button.click();
    }
    await expect(table.locator('tr.is-selected td').first()).toHaveText(`${prefix}5`);
  }

  await modelText.click();
  await editor.fill(' GENERATE 1\n SEIZE KASSA1\n RELEASE KASSA1\n TERMINATE 1');
  await scheme.click();
  await expect(page.locator('.scheme-node-metrics')).toHaveCount(0);
});

test('shows only the chosen queue of a generated project block', async ({ page, request }) => {
  const projects = '/api/alina-gpss/studio/projects';
  const name = `Очередь на схеме ${Date.now()}`;
  const project = await (await request.post(projects, { data: { Name: name } })).json();
  try {
    project.Models[0].Scheme.Nodes = [
      {
        Id: 'counter',
        ClassId: 'desk',
        NameInModel: 'Counter',
        Header: 'Касса проекта',
        Kind: 'simple',
        GpssText: ' GENERATE 1\n QUEUE Buffer\n SEIZE Clerk\n DEPART Buffer\n ADVANCE 3\n RELEASE Clerk\n TERMINATE 1\n START 5',
        SchemeMetric: { Kind: 'queue', Source: 'Buffer' },
        X: 60,
        Y: 80,
        Width: 160,
        Height: 64,
      },
    ];
    expect((await request.put(`${projects}/${project.Id}`, { data: project })).ok()).toBe(true);
    await openFreshApp(page);
    await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
    await page.locator('.projects-table tr', { hasText: name }).getByRole('button', { name: 'Открыть' }).click();
    await page.getByRole('button', { name: 'Показатели', exact: true }).click();
    await page.getByRole('button', { name: 'Собрать текст GPSS модели по структурной схеме' }).click();
    await expect(page.getByRole('textbox', { name: 'Текст GPSS модели' })).toHaveValue(/SEIZE\s+\w+_Clerk/i);
    await page.getByTestId('quick-command-run-sim').click();
    await expect(page.locator('.standard-report-table')).toBeVisible();
    await page.locator('.document-tab__button', { hasText: 'Структурная схема' }).click();
    const buttons = page.getByRole('group', { name: 'Показатели блока Касса проекта' }).getByRole('button');
    await expect(buttons).toHaveCount(1);
    await expect(buttons).toHaveAccessibleName(/Среднее ожидание .*_Buffer/i);
    const entity = await buttons.locator('.scheme-node-metrics__entity').textContent();
    const value = await buttons.locator('strong').innerText();
    await buttons.click();
    const row = page.getByRole('region', { name: 'Очереди' }).locator('tr.is-selected');
    await expect(row.locator('td').first()).toHaveText(entity!);
    expect(Number(value.replace(',', '.'))).toBe(Number(await row.locator('td').nth(6).innerText()));
  } finally {
    await request.delete(`${projects}/${project.Id}`);
  }
});
