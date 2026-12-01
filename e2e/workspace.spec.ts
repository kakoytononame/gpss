import { expect, test } from '@playwright/test';
import { openFreshApp } from './helpers';

test('finds and adds a library item to the scheme from the keyboard', async ({ page }) => {
  await openFreshApp(page);
  await page.locator('.document-tab__button', { hasText: 'Структурная схема' }).click();
  const addBlock = page.getByRole('button', { name: 'Добавить блок' });
  const canvas = page.locator('.scheme-canvas');
  await addBlock.press('Enter');
  const picker = page.getByRole('dialog', { name: 'Добавить блок' });
  const search = picker.getByRole('combobox', { name: 'Поиск по библиотеке' });
  await expect(search).toBeFocused();
  await search.fill('zzz');
  await expect(picker.getByRole('status')).toHaveText('Совпадений не найдено.');
  await search.press('Enter');
  await expect(picker).toBeVisible();
  await search.press('Escape');
  await expect(addBlock).toBeFocused();
  await expect(picker).toHaveCount(0);

  await addBlock.press('Enter');
  await search.fill('exec');
  await search.press('Enter');
  const execute = canvas.getByRole('button', { name: 'EXECUTE', exact: true });
  await expect(execute).toHaveAttribute('aria-pressed', 'true');
  await expect(addBlock).toBeFocused();

  await addBlock.click();
  await search.fill('файлы');
  await search.press('ArrowDown');
  await expect(picker.getByRole('option', { selected: true })).toContainText('OPEN');
  await search.press('Enter');
  const open = canvas.getByRole('button', { name: 'OPEN', exact: true });
  await expect(open).toHaveAttribute('aria-pressed', 'true');

  const first = (await execute.boundingBox())!;
  const second = (await open.boundingBox())!;
  expect(
    first.x + first.width <= second.x || second.x + second.width <= first.x || first.y + first.height <= second.y || second.y + second.height <= first.y,
  ).toBe(true);
});

test('saves the workspace to the database and restores it in a new browser', async ({ page, browser }) => {
  await openFreshApp(page);
  await page.locator('.document-tab__button', { hasText: 'Структурная схема' }).click();
  await page.getByTestId('quick-command-save').click();
  await expect(page.getByRole('status')).toContainText('Снимок рабочей области сохранен в базе данных.');

  const context = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const other = await context.newPage();
  await other.goto('/');
  await expect(other.locator('.document-tab.is-active')).toContainText('Структурная схема');
  await context.close();
});

test('the API health check reports the database', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toEqual({ Status: 'ok', Database: 'ok' });
});
