import { createElement } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SceneVersion, StudioProject } from '../../../../shared/types/project';
import { mockBackend, studioProject } from '../../../../test/fixtures';
import { resetStore, store } from '../../../../test/store';
import type { SceneItem } from './catalog';
import { defaultFlow, type Flow } from './line';
import { encodeScene } from './sceneFile';
import type { SceneDraft } from './sceneHistory';
import {
  createSceneVersion,
  formatVersionDate,
  MAX_LOCAL_VERSIONS_STORAGE_BYTES,
  MAX_SCENE_VERSION_BYTES,
  MAX_SCENE_VERSIONS,
  MAX_SCENE_VERSIONS_TOTAL_BYTES,
  MAX_VERSION_NAME_LENGTH,
  modelSceneVersions,
  parseSceneVersions,
  readLocalSceneVersions,
  removeSceneVersion,
  restoreSceneVersion,
  saveProjectSceneVersions,
  versionsStorageKey,
  writeLocalSceneVersions,
} from './versionStorage';
import { SceneVersions } from './SceneVersions';

const PROJECTS = '/api/alina-gpss/studio/projects';

function sampleDraft(overrides?: Partial<SceneDraft>): SceneDraft {
  const flow: Flow = { interval: 5, horizon: 180, spread: 1, seed: 42, batch: 50 };
  const items: SceneItem[] = [
    { id: 1, kind: 'entry', x: -5, z: 0, turns: 0, title: 'Вход' },
    {
      id: 2,
      kind: 'machine',
      x: 0,
      z: 0,
      turns: 1,
      title: 'Станок 1',
      station: { order: 1, duration: 4, channels: 2, limit: 3, spread: 0.5 },
      start: true,
      inlet: 1,
      links: [{ to: 3, weight: 1, output: true }],
    },
    { id: 3, kind: 'exit', x: 5, z: 0, turns: 0, observe: -1 },
  ];
  return { items, flow, ...overrides };
}

function makeLargeValidDraft(count = 450): SceneDraft {
  const title = 'Станция '.repeat(24).trim();
  const items: SceneItem[] = Array.from({ length: count }, (_, id) => ({
    id,
    kind: 'box',
    x: (id % 15) - 7,
    z: (id % 11) - 5,
    turns: id % 4,
    title,
    binding: 'queue:WAIT1',
  }));
  return { items, flow: { ...defaultFlow } };
}

function twoModelProject(): StudioProject {
  const base = studioProject();
  return {
    ...base,
    Models: [
      base.Models[0],
      {
        Name: 'Модель 2',
        IsCurrent: false,
        Forms: [],
        ModelText: ' GENERATE 2\n TERMINATE 1\n',
        Scheme: null,
      },
    ],
  };
}

beforeEach(() => {
  localStorage.clear();
  resetStore();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('Логика версий сцен (sceneVersions)', () => {
  it('формирует ключ локального хранилища и выполняет полный roundtrip сцены', () => {
    expect(versionsStorageKey('gpss.scene.v1/local/0/Линия')).toBe('gpss.scene.v1/local/0/Линия/versions');

    const draft = sampleDraft();
    const fixedDate = new Date('2026-12-25T10:30:00.000Z');
    const created = createSceneVersion([], '  Базовая версия  ', draft, fixedDate);

    expect(created.error).toBeUndefined();
    expect(created.version).toBeDefined();
    expect(created.version?.Name).toBe('Базовая версия');
    expect(created.version?.SavedAt).toBe('2026-12-25T10:30:00.000Z');
    expect(formatVersionDate(created.version!.SavedAt)).not.toBe('');

    const restored = restoreSceneVersion(created.version!);
    expect(restored.error).toBeUndefined();
    expect(restored.draft).toEqual({ items: draft.items, flow: draft.flow });
  });

  it('запрещает перезапись существующего имени и проверяет корректность имени и данных', () => {
    const draft = sampleDraft();
    const first = createSceneVersion([], 'Вариант А', draft);
    expect(first.error).toBeUndefined();

    const duplicate = createSceneVersion(first.versions, '  вариант а  ', draft);
    expect(duplicate.error).toContain('уже существует');
    expect(duplicate.versions).toEqual(first.versions);

    expect(createSceneVersion([], '   ', draft).error).toContain('Укажите название');
    expect(createSceneVersion([], 'я'.repeat(MAX_VERSION_NAME_LENGTH + 1), draft).error).toContain(String(MAX_VERSION_NAME_LENGTH));
    expect(createSceneVersion([], 'Имя\nс переносом', draft).error).toContain('управляющие');

    const badDraft: SceneDraft = { items: [], flow: { interval: 0, horizon: 120 } };
    expect(createSceneVersion([], 'Сломанная', badDraft).error).toMatch(/[А-Яа-яЁё]/);
  });

  it('соблюдает лимиты количества версий, размера одной версии и общего размера', () => {
    const draft = sampleDraft();
    let list: SceneVersion[] = [];
    for (let index = 0; index < MAX_SCENE_VERSIONS; index++) {
      const result = createSceneVersion(list, `Версия ${index + 1}`, draft);
      expect(result.error).toBeUndefined();
      list = result.versions;
    }

    const overCount = createSceneVersion(list, 'Лишняя версия', draft);
    expect(overCount.error).toContain(String(MAX_SCENE_VERSIONS));
    expect(overCount.versions).toHaveLength(MAX_SCENE_VERSIONS);

    const oversized: SceneVersion = {
      Id: 'big-1',
      Name: 'Слишком большая',
      SavedAt: '2026-12-25T10:00:00.000Z',
      Data: ' '.repeat(MAX_SCENE_VERSION_BYTES + 1),
    };
    expect(restoreSceneVersion(oversized).error).toContain('лимит');
    expect(parseSceneVersions([oversized])).toEqual({ versions: [], skipped: 1 });

    // Суммарный лимит 2 МБ: набираем крупные валидные версии и проверяем остановку при превышении.
    const bigDraft = makeLargeValidDraft(450);
    const singleBytes = new TextEncoder().encode(encodeScene(bigDraft.items, bigDraft.flow)).byteLength;
    expect(singleBytes).toBeGreaterThan(100 * 1024);
    expect(singleBytes).toBeLessThan(MAX_SCENE_VERSION_BYTES);

    let heavyList: SceneVersion[] = [];
    let reachedTotalLimit = false;
    for (let index = 0; index < MAX_SCENE_VERSIONS; index++) {
      const result = createSceneVersion(heavyList, `Крупная ${index + 1}`, bigDraft);
      if (result.error) {
        expect(result.error).toContain('Суммарный размер');
        reachedTotalLimit = true;
        break;
      }
      heavyList = result.versions;
    }
    expect(reachedTotalLimit).toBe(true);
    expect(heavyList.length).toBeGreaterThan(0);
    expect(new TextEncoder().encode(JSON.stringify(heavyList)).byteLength).toBeLessThanOrEqual(MAX_SCENE_VERSIONS_TOTAL_BYTES);
  });

  it('обеспечивает совместимость со старыми проектами без версий и фильтрует повреждённые данные', () => {
    const oldProject = studioProject();
    expect(oldProject.Models[0].SceneVersions).toBeUndefined();
    expect(modelSceneVersions(oldProject.Models[0])).toEqual({ versions: [], skipped: 0 });
    expect(parseSceneVersions(undefined)).toEqual({ versions: [], skipped: 0 });
    expect(parseSceneVersions(null)).toEqual({ versions: [], skipped: 0 });
    expect(parseSceneVersions('bad').error).toMatch(/[А-Яа-яЁё]/);

    const validData = encodeScene(sampleDraft().items, sampleDraft().flow);
    const good: SceneVersion = { Id: 'v-1', Name: 'Рабочая', SavedAt: '2026-12-25T12:00:00.000Z', Data: validData };
    const damaged: unknown[] = [
      null,
      42,
      { Id: '', Name: 'Без id', SavedAt: '2026-12-25T12:00:00.000Z', Data: validData },
      { Id: 'v-bad-date', Name: 'Плохая дата', SavedAt: 'not-a-date', Data: validData },
      { Id: 'v-bad-data', Name: 'Битый json', SavedAt: '2026-12-25T12:00:00.000Z', Data: '{broken' },
      { Id: 'v-bad-scene', Name: 'Битая сцена', SavedAt: '2026-12-25T12:00:00.000Z', Data: JSON.stringify({ format: 'wrong', version: 1 }) },
      { Id: 'v-1', Name: 'Дубликат id', SavedAt: '2026-12-25T12:01:00.000Z', Data: validData },
      { Id: 'v-dup-name', Name: 'рабочая', SavedAt: '2026-12-25T12:01:00.000Z', Data: validData },
    ];

    const parsed = parseSceneVersions([good, ...damaged]);
    expect(parsed.versions).toEqual([good]);
    expect(parsed.skipped).toBe(damaged.length);

    // Защита от __proto__
    const rawWithProto = `[{"Id":"v-proto","Name":"Безопасная","SavedAt":"2026-12-25T12:00:00.000Z","Data":${JSON.stringify(validData)},"__proto__":{"polluted":true}}]`;
    localStorage.setItem(versionsStorageKey('proto-key'), rawWithProto);
    const localParsed = readLocalSceneVersions('proto-key');
    expect(localParsed.versions).toHaveLength(1);
    expect(Object.prototype.hasOwnProperty.call({}, 'polluted')).toBe(false);
  });

  it('защищает локальное хранилище от битого JSON, превышения размера и исключений браузера', () => {
    const key = 'scene-local-test';
    localStorage.setItem(versionsStorageKey(key), '{not-json');
    expect(readLocalSceneVersions(key).error).toContain('JSON');

    localStorage.setItem(versionsStorageKey(key), 'x'.repeat(MAX_LOCAL_VERSIONS_STORAGE_BYTES + 1));
    expect(readLocalSceneVersions(key).error).toContain('размер');

    const created = createSceneVersion([], 'Локальная 1', sampleDraft());
    expect(writeLocalSceneVersions(key, created.versions)).toEqual({ ok: true });
    expect(readLocalSceneVersions(key).versions).toEqual(created.versions);

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    const failedWrite = writeLocalSceneVersions(key, created.versions);
    expect(failedWrite.ok).toBe(false);
    expect(failedWrite.error).toContain('переполнено');

    const removed = removeSceneVersion(created.versions, 'missing-id');
    expect(removed.error).toContain('не найдена');
  });

  it('сохраняет версии в StudioModel проекта, выставляет projectDirty и переносит при сохранении/открытии', async () => {
    const serverProjects = new Map<string, StudioProject>();
    mockBackend((request) => {
      if (request.method === 'PUT' && request.url.startsWith(PROJECTS)) {
        const body = request.body as StudioProject;
        serverProjects.set(body.Id, structuredClone(body));
        return { status: 200, body };
      }
      if (request.method === 'GET' && request.url.startsWith(`${PROJECTS}/`)) {
        const id = decodeURIComponent(request.url.slice(`${PROJECTS}/`.length));
        const stored = serverProjects.get(id);
        return stored ? { status: 200, body: structuredClone(stored) } : { status: 404, body: { detail: 'not found' } };
      }
      if (request.method === 'GET' && request.url === PROJECTS) {
        return { status: 200, body: [] };
      }
      if (request.method === 'GET' && request.url.includes('/results')) {
        return { status: 200, body: [] };
      }
      return undefined;
    });

    const project = twoModelProject();
    resetStore({ project, projectModelIndex: 1 });

    const created = createSceneVersion([], 'Для второй модели', sampleDraft());
    expect(saveProjectSceneVersions(created.versions, 'Версия сохранена. Сохраните проект.')).toBe(true);
    expect(store().projectDirty).toBe(true);
    expect(store().syncMessage).toContain('Сохраните проект');
    expect(store().project?.Models[0].SceneVersions).toBeUndefined();
    expect(store().project?.Models[1].SceneVersions).toHaveLength(1);

    await store().saveProject();
    expect(store().projectDirty).toBe(false);

    // Открываем проект заново с сервера и убеждаемся, что версии перенеслись.
    resetStore();
    await store().openProject(project.Id);

    const reopened = store().project;
    expect(reopened?.Models[1].SceneVersions).toHaveLength(1);
    expect(reopened?.Models[1].SceneVersions?.[0].Name).toBe('Для второй модели');
    const restored = restoreSceneVersion(reopened!.Models[1].SceneVersions![0]);
    expect(restored.draft).toEqual({ items: sampleDraft().items, flow: sampleDraft().flow });
  });
});

describe('Компонент SceneVersions', () => {
  it('создаёт, запрещает перезапись, восстанавливает и удаляет версии с подтверждением в открытом проекте', async () => {
    const user = userEvent.setup();
    const project = studioProject();
    resetStore({ project, projectModelIndex: 0 });
    const load = vi.fn();
    const draft = sampleDraft();

    render(createElement(SceneVersions, { draft, load, storageKey: 'gpss.scene.v1/api/project-1/0/Линия' }));

    expect(screen.getByText(/Сохранённые версии · 0/)).toBeInTheDocument();
    expect(screen.getByText(/Модель 1/)).toBeInTheDocument();

    const input = screen.getByRole('textbox', { name: 'Название версии' });
    await user.type(input, 'Базовый план');
    await user.click(screen.getByRole('button', { name: 'Сохранить версию' }));

    expect(store().projectDirty).toBe(true);
    expect(store().syncMessage).toContain('Сохраните проект');
    expect(store().project?.Models[0].SceneVersions).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('Сохраните проект');
    expect(screen.getByRole('button', { name: 'Сохранить проект' })).toBeEnabled();

    const item = screen.getByRole('listitem', { name: 'Базовый план' });
    expect(within(item).getByText('Базовый план')).toBeInTheDocument();
    expect(item.querySelector('time')).not.toBeNull();

    // Повторное создание с тем же именем (в другом регистре) отклоняется без перезаписи.
    await user.type(input, 'базовый план');
    await user.click(screen.getByRole('button', { name: 'Сохранить версию' }));
    expect(screen.getByRole('alert')).toHaveTextContent('уже существует');
    expect(store().project?.Models[0].SceneVersions).toHaveLength(1);

    // Восстановление требует подтверждения; отмена не вызывает load.
    await user.click(within(item).getByRole('button', { name: 'Восстановить' }));
    const restoreRegion = screen.getByRole('region', { name: 'Подтверждение восстановления версии' });
    expect(restoreRegion).toHaveTextContent('Базовый план');
    await user.click(within(restoreRegion).getByRole('button', { name: 'Отмена' }));
    expect(load).not.toHaveBeenCalled();

    // Подтверждённое восстановление передаёт декодированную сцену в load.
    await user.click(within(item).getByRole('button', { name: 'Восстановить' }));
    await user.click(screen.getByRole('button', { name: 'Заменить сцену' }));
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith({ items: draft.items, flow: draft.flow });

    // Удаление требует подтверждения; отмена сохраняет версию, подтверждение удаляет.
    await user.click(within(item).getByRole('button', { name: 'Удалить' }));
    const deleteRegion = screen.getByRole('region', { name: 'Подтверждение удаления версии' });
    await user.click(within(deleteRegion).getByRole('button', { name: 'Отмена' }));
    expect(store().project?.Models[0].SceneVersions).toHaveLength(1);

    await user.click(within(item).getByRole('button', { name: 'Удалить' }));
    await user.click(screen.getByRole('button', { name: 'Удалить версию' }));
    expect(store().project?.Models[0].SceneVersions).toHaveLength(0);
    expect(screen.getByText(/Сохранённые версии · 0/)).toBeInTheDocument();
  });

  it('без открытого проекта сохраняет версии локально в storageKey + "/versions"', async () => {
    const user = userEvent.setup();
    const storageKey = 'gpss.scene.v1/api/local/0/Заводская линия';
    const load = vi.fn();
    const draft = sampleDraft();

    render(createElement(SceneVersions, { draft, load, storageKey }));

    expect(screen.getByText(/Проект не открыт/)).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Название версии' }), 'Локальный снимок');
    await user.click(screen.getByRole('button', { name: 'Сохранить версию' }));

    expect(store().projectDirty).toBe(false);
    const storedRaw = localStorage.getItem(`${storageKey}/versions`);
    expect(storedRaw).not.toBeNull();
    const stored = JSON.parse(storedRaw!) as SceneVersion[];
    expect(stored).toHaveLength(1);
    expect(stored[0].Name).toBe('Локальный снимок');

    const row = screen.getByRole('listitem', { name: 'Локальный снимок' });
    await user.click(within(row).getByRole('button', { name: 'Удалить' }));
    await user.click(screen.getByRole('button', { name: 'Удалить версию' }));

    expect(JSON.parse(localStorage.getItem(`${storageKey}/versions`)!)).toEqual([]);
  });

  it('блокирует сохранение некорректной сцены и предупреждает о повреждённых версиях', () => {
    const storageKey = 'gpss.scene.v1/api/local/0/Damaged';
    localStorage.setItem(`${storageKey}/versions`, JSON.stringify([{ Id: 'bad', Name: 'Битая', SavedAt: 'bad', Data: '{' }]));

    render(createElement(SceneVersions, { draft: { items: [], flow: { interval: 0, horizon: 100 } }, load: vi.fn(), storageKey }));

    expect(screen.getByRole('button', { name: 'Сохранить версию' })).toBeDisabled();
    const alerts = screen.getAllByRole('alert');
    expect(alerts.some((el) => el.textContent?.includes('нельзя сохранить'))).toBe(true);
    expect(alerts.some((el) => el.textContent?.includes('Пропущено повреждённых версий: 1'))).toBe(true);
  });
});
