import { expect, test } from '@playwright/test';
import { openFreshApp } from './helpers';

test('inserts a timed block into a configured link, undoes it, then saves and runs the changed route', async ({ page, request }) => {
  const api = '/api/alina-gpss/studio/projects';
  const name = `Вставка в связь ${Date.now()}`;
  const project = await (await request.post(api, { data: { Name: name } })).json();
  const projectUrl = `${api}/${project.Id}`;
  const original = {
    Id: 'route',
    FromNodeId: 'arrival',
    FromPortId: 7,
    ToNodeId: 'finish',
    ToPortId: 11,
    Priority: 3,
    Probability: 1,
    OrderIndex: 2,
    Description: 'Проверяемый маршрут',
    GpssText: ' ADVANCE 2',
    Points: [{ X: 230, Y: 80 }],
  };
  try {
    project.Models[0].Scheme = {
      Nodes: [
        {
          Id: 'arrival',
          Header: 'Источник',
          NameInModel: 'source',
          Kind: 'simple',
          X: 40,
          Y: 80,
          Width: 160,
          Height: 76,
          GpssText: ' GENERATE 10',
          Outputs: [{ Id: 7, Mode: 'LastBlock', TransferMode: 'DirectOrSplit' }],
        },
        {
          Id: 'finish',
          Header: 'Выход',
          NameInModel: 'finish',
          Kind: 'simple',
          X: 850,
          Y: 80,
          Width: 160,
          Height: 76,
          GpssText: ' TERMINATE 1',
          Inputs: [{ Id: 11, Mode: 'FirstBlock' }],
        },
      ],
      Links: [original],
    };
    expect((await request.put(projectUrl, { data: project })).ok()).toBeTruthy();
    await openFreshApp(page);
    async function openProject() {
      await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
      await page.locator('.projects-table tr', { hasText: name }).getByRole('button', { name: 'Открыть' }).click();
      await expect(page.locator('.scheme-breadcrumb')).toContainText(name);
    }
    await openProject();
    const edge = page.getByRole('button', { name: 'Связь: Источник → Выход', exact: true });
    const picker = page.getByRole('dialog', { name: 'Вставить блок в связь' });
    const search = picker.getByRole('combobox');
    await edge.press('Enter');
    await search.fill('SEIZE');
    const insert = picker.getByRole('button', { name: 'Вставить', exact: true });
    await expect(insert).toBeDisabled();
    await picker.getByLabel('Операнды SEIZE').fill('Kassa');
    await insert.click();
    await expect(page.locator('.scheme-node.is-selected')).toHaveText('SEIZE');
    await page.keyboard.press('Control+z');
    await expect(edge).toHaveAttribute('aria-pressed', 'true');
    async function insertDelay() {
      await edge.press('Enter');
      await search.fill('ADVANCE');
      await expect(picker).toContainText('Источник → ADVANCE → Выход');
      await expect(picker).toContainText('приоритет 3');
      await picker.getByLabel('Время задержки').fill('4');
      await picker.getByRole('button', { name: 'Вставить', exact: true }).click();
      await expect(page.locator('.scheme-link')).toHaveCount(2);
    }
    await insertDelay();
    await page.getByRole('button', { name: 'Отменить вставку', exact: true }).click();
    await expect(edge).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.scheme-node')).toHaveCount(2);
    await insertDelay();
    await page.getByRole('button', { name: 'Сохранить проект на сервере' }).click();
    await expect(page.locator('.scheme-breadcrumb__dirty')).toHaveCount(0);
    await openProject();
    await expect(page.locator('.scheme-link')).toHaveCount(2);
    await page.getByRole('button', { name: 'Собрать текст GPSS модели по структурной схеме' }).click();
    const text = page.getByRole('textbox', { name: 'Текст GPSS модели' });
    await expect(text).toHaveValue(/ADVANCE\s+4/i);
    await expect(text).toHaveValue(/ADVANCE\s+2/i);
    await page.getByRole('button', { name: 'Запустить моделирование', exact: true }).last().click();
    await expect(page.locator('.standard-report-table')).toContainText('16.000');
  } finally {
    await request.delete(projectUrl);
  }
});
