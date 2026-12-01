import { expect, test, type APIRequestContext } from '@playwright/test';
import { openFreshApp } from './helpers';

const projects = '/api/alina-gpss/studio/projects';

function node(Id: string, Header: string, X: number, Y: number) {
  return { Id, NameInModel: Id, ClassId: Id, Header, Kind: 'simple', X, Y, Width: 160, Height: 64 };
}

async function graphProject(request: APIRequestContext, name: string) {
  const project = await (await request.post(projects, { data: { Name: name } })).json();
  const input = { Id: 1, Mode: 'FirstBlock', Side: 1, Position: 0.5 };
  const output = { Id: 2, Mode: 'LastBlock', Side: 3, Position: 0.5 };
  project.Models[0].Scheme = {
    Nodes: [
      { ...node('arrival', 'Поступление', 30, 200), Outputs: [output] },
      {
        ...node('shop', 'Цех', 410, 200),
        Kind: 'composite',
        Inputs: [input, { ...input, Id: 11, Label: 'BY_PASS', Side: 0 }],
        Outputs: [output],
        Child: {
          Nodes: [
            {
              ...node('working_station', 'Станок', 150, 100),
              Inputs: [input],
              Parameters: [{ Id: 1, NameInModel: 'Duration', Header: 'Время', Type: 'IntegerParameterType', Value: '8' }],
            },
          ],
          Boundary: [
            { Id: 'shop-input', Direction: 'input', DefinitionId: 1 },
            { Id: 'shop-bypass', Direction: 'input', DefinitionId: 11 },
          ],
        },
      },
      { ...node('done', 'Завершение', 810, 200), Inputs: [input] },
      { ...node('data', 'Данные', 410, 415), Kind: 'data' },
    ],
    Links: [
      { Id: 'standard', FromNodeId: 'arrival', FromPortId: 2, ToNodeId: 'shop', ToPortId: 1 },
      { Id: 'done-edge', FromNodeId: 'shop', FromPortId: 2, ToNodeId: 'done', ToPortId: 1, Description: 'После обработки' },
    ],
  };
  expect((await request.put(`${projects}/${project.Id}`, { data: project })).ok()).toBe(true);
  return project.Id as string;
}

for (const width of [1440, 390]) {
  test(`finds nested TEBs, connects named ports, follows routes and duplicates a group at ${width}px`, async ({ page, request }) => {
    const name = `Проверка графа ${width} ${Date.now()}`;
    const projectId = await graphProject(request, name);
    try {
      await openFreshApp(page);
      await page.getByRole('button', { name: 'Открыть проект / Управление' }).click();
      await page.locator('.projects-table tr', { hasText: name }).getByRole('button', { name: 'Открыть' }).click();
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await expect(page.getByRole('button', { name: 'Найти блок', exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Найти блок', exact: true }).click();
      const search = page.getByRole('searchbox', { name: 'Подпись или имя GPSS' });
      await search.fill('несуществующий');
      await expect(page.getByText('Блоки не найдены.', { exact: true })).toBeVisible();
      await search.fill('станок');
      await expect(page.getByRole('button', { name: /Станок.*working_station/ })).toBeVisible();
      await search.fill('WORKING_STATION');
      await page.getByRole('button', { name: /Станок.*working_station/ }).press('Enter');
      await expect(page.getByRole('navigation', { name: 'Уровень схемы' })).toContainText('Цех');
      const found = page.getByRole('button', { name: 'Станок', exact: true });
      await expect(found).toBeFocused();
      const centered = await found.evaluate((node) => {
        const element = node.closest('.scheme-node')!.getBoundingClientRect();
        const canvas = node.closest('.scheme-canvas')!;
        const viewport = canvas.getBoundingClientRect();
        const document = node.closest('.scheme-document')!.getBoundingClientRect();
        return {
          x: Math.abs(element.x + element.width / 2 - viewport.x - canvas.clientWidth / 2),
          y: Math.abs(element.y + element.height / 2 - viewport.y - canvas.clientHeight / 2),
          visible: element.top >= document.top && element.bottom <= document.bottom,
        };
      });
      expect(centered.x).toBeLessThan(3);
      expect(centered.y).toBeLessThan(3);
      expect(centered.visible).toBe(true);
      await page
        .getByRole('navigation', { name: 'Уровень схемы' })
        .getByRole('button', { name: new RegExp(name) })
        .click();

      const arrival = page.getByRole('button', { name: 'Поступление', exact: true });
      const shop = page.getByRole('button', { name: 'Цех', exact: true });
      await arrival.press('Enter');
      await page.getByRole('button', { name: 'Соединить порты', exact: true }).press('Enter');
      await page.getByRole('list', { name: 'Выходы выбранного блока' }).getByRole('button').press('Enter');
      const target = page.getByRole('combobox', { name: 'Входной блок' });
      await target.selectOption('data');
      await expect(page.getByText('У блока нет входов.', { exact: true })).toBeVisible();
      await target.selectOption('shop');
      const inputs = page.getByRole('list', { name: 'Входы выбранного блока' });
      await expect(inputs.getByRole('button', { name: /№1 ·.*уже соединены/ })).toHaveAttribute('aria-disabled', 'true');
      if (width === 1440) {
        await page
          .locator('.scheme-canvas')
          .getByRole('button', { name: /Цех: Вход №11.*BY_PASS/ })
          .click();
      } else {
        await inputs.getByRole('button', { name: /№11.*BY_PASS/ }).press('Enter');
      }
      await expect(page.locator('.scheme-link')).toHaveCount(3);

      await shop.press('Enter');
      await page.getByRole('button', { name: 'Маршрут', exact: true }).click();
      await page.getByRole('button', { name: /Завершение.*После обработки/ }).click();
      await expect(page.getByRole('button', { name: 'Завершение', exact: true })).toHaveAttribute('aria-pressed', 'true');
      await page.getByRole('button', { name: /Цех.*После обработки/ }).click();
      await expect(shop).toHaveAttribute('aria-pressed', 'true');

      await page.getByRole('button', { name: 'Выбрать блоки', exact: true }).click();
      await arrival.press('Enter');
      await page.getByRole('button', { name: 'Дублировать (2)', exact: true }).press('Enter');
      await expect(page.locator('.scheme-node')).toHaveCount(6);
      await expect(page.locator('.scheme-link')).toHaveCount(5);
      await page.getByRole('button', { name: 'Сохранить проект на сервере' }).click();
      await expect(page.locator('.scheme-breadcrumb__dirty')).toHaveCount(0);
      const saved = await (await request.get(`${projects}/${projectId}`)).json();
      const [copyArrival, copyShop] = saved.Models[0].Scheme.Nodes.slice(-2);
      expect(copyArrival.Id).not.toBe('arrival');
      expect(copyShop.Child.Nodes[0].Id).not.toBe('working_station');
      expect(copyShop.Child.Nodes[0].Parameters[0].Value).toBe('8');
      expect(saved.Models[0].Scheme.Links.slice(-2)).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ FromNodeId: copyArrival.Id, ToNodeId: copyShop.Id, ToPortId: 1 }),
          expect.objectContaining({ FromNodeId: copyArrival.Id, ToNodeId: copyShop.Id, ToPortId: 11 }),
        ]),
      );
    } finally {
      await request.delete(`${projects}/${projectId}`);
    }
  });
}
