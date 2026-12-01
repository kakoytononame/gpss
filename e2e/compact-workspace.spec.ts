import { expect, test } from '@playwright/test';
import { openFreshApp } from './helpers';

test('keeps the editor and an error visible, opens mobile properties on demand', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openFreshApp(page);
  const panels = page.getByRole('navigation', { name: 'Рабочие панели' });
  const properties = page.locator('.right-dock-panel');
  await expect(properties).toBeHidden();
  await panels.getByRole('button', { name: 'Свойства' }).click();
  await expect(properties).toBeVisible();
  await panels.getByRole('button', { name: 'Документ' }).click();
  await page.locator('.document-tab__button', { hasText: 'Текст модели' }).click();
  const editor = page.getByRole('textbox', { name: 'Текст GPSS модели' });
  const text = ' GENERATE 1\n ADVANCE 2\n TRANSFER ,UNKNOWN_LABEL\n TERMINATE 1';
  await editor.fill(text);
  await page.getByRole('button', { name: 'Оттранслировать модель и показать ошибки' }).click();
  await page.locator('.issues-row').filter({ hasText: 'UNKNOWN_LABEL' }).click();
  await expect(editor).toBeFocused();
  const selectedLine = await editor.evaluate((input: HTMLTextAreaElement) => input.value.slice(0, input.selectionStart).split('\n').length);
  expect(selectedLine).toBe(3);
  await expect(properties).toBeHidden();
  await expect(page.locator('.document-surface')).toBeInViewport();
  expect((await page.locator('.document-surface').boundingBox())!.height).toBeGreaterThan(240);
});
