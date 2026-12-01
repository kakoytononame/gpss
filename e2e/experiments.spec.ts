import { expect, test } from '@playwright/test';
import { openFreshApp } from './helpers';

test('runs a series of experiments with the model', async ({ page }) => {
  await openFreshApp(page);
  await page.locator('.ribbon-tab', { hasText: 'Моделирование' }).click();
  await page.getByTestId('ribbon-command-experiments').click();

  await page.getByRole('button', { name: 'Найти факторы и показатели в тексте модели' }).click();
  await expect(page.getByRole('textbox', { name: 'Выражение показателя' }).first()).not.toHaveValue('');

  await page.getByRole('spinbutton').first().fill('2');
  await page.getByRole('button', { name: 'Выполнить все прогоны плана' }).click();

  const results = page.getByRole('region', { name: 'Результаты серии' });
  await expect(results).toBeVisible({ timeout: 90_000 });
  await expect(results.locator('tbody tr').first()).toContainText('±');
  await expect(page.locator('.global-status')).toContainText('Серия выполнена');
  // Without an open project the series is still kept in the results database.
  await expect(page.locator('.global-status')).toContainText('Результат «Серия экспериментов от');
});

test('cancels a running series after the current replication and saves partial results', async ({ page }) => {
  await openFreshApp(page);
  await page.locator('.document-tab__button', { hasText: 'Текст модели' }).click();
  await page.getByRole('textbox', { name: 'Текст GPSS модели' }).fill(' GENERATE 1\n ADVANCE 1\n TERMINATE 1\n START 300000');
  await page.locator('.ribbon-tab', { hasText: 'Моделирование' }).click();
  await page.getByTestId('ribbon-command-experiments').click();
  await page.getByRole('region', { name: 'Показатели', exact: true }).getByRole('button', { name: 'Добавить' }).click();
  await page.getByRole('textbox', { name: 'Выражение показателя' }).fill('AC1');
  await page.getByRole('spinbutton').first().fill('50');
  await page.getByRole('button', { name: 'Выполнить все прогоны плана' }).click();
  await expect(page.locator('.experiments-document__body > [role=status]')).toContainText(/Выполнено [1-9]\d* из 50/);
  const saving = page.waitForRequest((req) => req.method() === 'POST' && req.url().endsWith('/studio/results'));
  await page.getByRole('button', { name: 'Отменить серию' }).click();
  const payload = (await saving).postDataJSON().Payload.Result;
  expect(payload.Runs.length).toBeGreaterThan(0);
  expect(payload.Runs.length).toBeLessThan(50);
  expect(payload.Messages.join(' ')).toContain('Серия отменена');
  await expect(page.getByRole('region', { name: 'Результаты серии' })).toBeVisible();
});
