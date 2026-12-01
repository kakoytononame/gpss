import { randomUUID } from 'node:crypto';
import { expect, test as base, type Page } from '@playwright/test';
import { openFreshApp } from './helpers';

const projects = '/api/alina-gpss/studio/projects';
const canvasName = 'Структурная схема';

const test = base.extend<{ project: { Id: string; Name: string } }>({
  project: async ({ request }, runWithProject) => {
    const response = await request.post(projects, { data: { Name: `Черновики e2e ${randomUUID()}` } });
    expect(response.ok()).toBe(true);
    const project: { Id: string; Name: string } = await response.json();
    try {
      await runWithProject(project);
    } finally {
      await request.delete(`${projects}/${project.Id}`);
    }
  },
});

async function openProjectManagement(page: Page) {
  await page.getByRole('button', { name: 'Открыть проект / Управление', exact: true }).click();
}

async function openProject(page: Page, name: string) {
  await openProjectManagement(page);
  const row = page.getByRole('row').filter({ has: page.getByRole('cell', { name, exact: true }) });
  await row.getByRole('button', { name: 'Открыть', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Уровень схемы' })).toContainText(name);
}

async function closeProject(page: Page) {
  await openProjectManagement(page);
  await page.getByRole('button', { name: 'Закрыть проект', exact: true }).click();
}

async function openCanvas(page: Page) {
  await page.locator('.document-tab__button').filter({ hasText: canvasName }).click();
}

function block(page: Page, name: string) {
  return page.locator('.scheme-node').getByRole('button', { name, exact: true });
}

async function addBlock(page: Page, name: string) {
  await page.getByRole('button', { name: 'Добавить блок', exact: true }).click();
  const search = page.getByRole('combobox', { name: 'Поиск по библиотеке' });
  await search.fill(name);
  await search.press('Enter');
  await expect(block(page, name)).toBeVisible();
}

async function restoreDraft(page: Page, name: string) {
  const dialog = page.getByRole('dialog', { name: `Восстановить черновик «${name}»?`, exact: true });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Восстановить черновик', exact: true }).click();
}

function draftTimes(page: Page, id: string): Promise<Record<string, string>> {
  return page.evaluate((id) => {
    const suffix = `:${encodeURIComponent(id)}:`;
    const entries = Object.keys(localStorage)
      .filter((key) => key.startsWith('gpss.scheme-draft.v1:') && key.includes(suffix))
      .map((key): [string, string] => {
        const draft: { savedAt: string } = JSON.parse(localStorage.getItem(key)!);
        return [key, draft.savedAt];
      });
    return Object.fromEntries(entries);
  }, id);
}

test('offers the standalone draft when the server project closes and can restore it after reload', async ({ page, project }) => {
  await openFreshApp(page);
  await openCanvas(page);
  await addBlock(page, 'ADVANCE');
  await openProject(page, project.Name);
  await expect(block(page, 'ADVANCE')).toHaveCount(0);

  await closeProject(page);
  await restoreDraft(page, canvasName);
  await expect(block(page, 'ADVANCE')).toBeVisible();

  await page.reload();
  await restoreDraft(page, canvasName);
  await expect(block(page, 'ADVANCE')).toBeVisible();
});

test('keeps the newer project edit first when the older tab hides without making another edit', async ({ page, context, project }) => {
  const tabB = await context.newPage();
  await openFreshApp(page);
  await tabB.goto('/');
  await openProject(page, project.Name);
  await openProject(tabB, project.Name);

  await addBlock(page, 'ADVANCE');
  await expect.poll(async () => Object.keys(await draftTimes(page, project.Id))).toHaveLength(1);
  const [keyA, savedAtA] = Object.entries(await draftTimes(page, project.Id))[0];

  await addBlock(tabB, 'TERMINATE');
  await expect.poll(async () => Object.keys(await draftTimes(tabB, project.Id))).toHaveLength(2);
  const timesBeforeHide = await draftTimes(tabB, project.Id);
  const savedAtB = Object.entries(timesBeforeHide).find(([key]) => key !== keyA)?.[1];
  expect(Date.parse(savedAtB ?? '')).toBeGreaterThan(Date.parse(savedAtA));

  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')));
  expect.soft(await draftTimes(tabB, project.Id)).toEqual(timesBeforeHide);
  await page.evaluate(() => {
    const original = Object.getOwnPropertyDescriptor(document, 'visibilityState');
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    try {
      document.dispatchEvent(new Event('visibilitychange'));
    } finally {
      if (original) Object.defineProperty(document, 'visibilityState', original);
      else Reflect.deleteProperty(document, 'visibilityState');
    }
  });
  expect.soft(await draftTimes(tabB, project.Id)).toEqual(timesBeforeHide);

  const reopened = await context.newPage();
  await reopened.goto('/');
  await restoreDraft(reopened, project.Name);
  await expect(block(reopened, 'TERMINATE')).toBeVisible();
  await expect(block(reopened, 'ADVANCE')).toHaveCount(0);
});

test('offers the standalone draft on reload when it was edited after an unsaved project', async ({ page, project }) => {
  await openFreshApp(page);
  await openProject(page, project.Name);
  await addBlock(page, 'TERMINATE');
  await expect.poll(async () => Object.keys(await draftTimes(page, project.Id))).toHaveLength(1);

  await closeProject(page);
  await openCanvas(page);
  await addBlock(page, 'ADVANCE');
  await expect.poll(async () => Object.keys(await draftTimes(page, '@canvas'))).toHaveLength(1);
  expect(Object.values(await draftTimes(page, '@canvas'))[0] > Object.values(await draftTimes(page, project.Id))[0]).toBe(true);

  await page.reload();
  await restoreDraft(page, canvasName);
  await expect(block(page, 'ADVANCE')).toBeVisible();
  await expect(block(page, 'TERMINATE')).toHaveCount(0);
});
