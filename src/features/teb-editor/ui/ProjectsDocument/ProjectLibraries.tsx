import { useRef, useState } from 'react';
import { downloadTextFile } from '../../../../shared/lib/utils';
import type { StudioProject, TebLibrary } from '../../../../shared/types/project';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import { applyLibraryImport, inspectLibraryImport, parseLibraryPackage, serializeLibraryPackage } from '../../model/libraryPackage';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import './ProjectLibraries.css';

type VersionChanges = Extract<ReturnType<typeof inspectLibraryImport>, { kind: 'replace' }>;
type DefinitionChange = VersionChanges['changes'][number]['parameters'][number];

const changeLabels = { added: 'Добавлен', removed: 'Удалён', changed: 'Изменён' } as const;

function changeName(before: string | undefined, after: string | undefined, fallback: string): string {
  return before && after && before !== after ? `${before} → ${after}` : after || before || fallback;
}

function DefinitionChanges({ label, changes }: { label: string; changes: DefinitionChange[] }) {
  if (!changes.length) return null;
  return (
    <div>
      <strong>{label}</strong>
      <ul>
        {changes.map(({ id, kind, before, after }) => (
          <li key={id}>
            {changeLabels[kind]} — {changeName(before, after, `№ ${id}`)}
            {before || after ? ` (ID ${id})` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LibraryVersionChanges({ preview, library }: { preview: VersionChanges; library: TebLibrary }) {
  return (
    <>
      <p>
        Текущая библиотека «{preview.current.Name}», версия {preview.current.Version}. В файле «{library.Name}», версия {library.Version}.
      </p>
      <p>Обновление применяется к библиотеке. Уже размещённые ТЭБы сохранят свои параметры, порты и связи.</p>
      {preview.changes.length === 0 ? (
        <p>Состав и содержимое классов совпадают.</p>
      ) : (
        <ul className="project-libraries__changes">
          {preview.changes.map((change) => (
            <li key={change.classId}>
              <strong>
                {changeLabels[change.kind]} класс «{changeName(change.before, change.after, change.classId)}»
              </strong>
              <DefinitionChanges label="Параметры" changes={change.parameters} />
              <DefinitionChanges label="Входные порты" changes={change.inputs} />
              <DefinitionChanges label="Выходные порты" changes={change.outputs} />
              {change.instances.length ? (
                <div>
                  <strong>Экземпляры на схемах</strong>
                  <ul>
                    {change.instances.map((item) => (
                      <li key={`${item.modelIndex}:${item.nodeId}`}>
                        {[item.modelName, ...item.path].join(' / ')} (ID {item.nodeId})
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p>На схемах нет экземпляров этого класса.</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function ProjectLibraries({ project, busy }: { project: StudioProject | null; busy: boolean }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const [incoming, setIncoming] = useState<TebLibrary | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const preview = project && incoming ? inspectLibraryImport(project, incoming) : null;
  const disabled = !project || busy || reading;

  async function readPackage(file: File) {
    setIncoming(null);
    setMessage(null);
    setReading(true);
    try {
      setIncoming(parseLibraryPackage(await file.text()));
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'Не удалось прочитать файл библиотеки.', error: true });
    } finally {
      setReading(false);
    }
  }

  function exportPackage(library: TebLibrary) {
    setMessage(null);
    try {
      const fileName = library.Name.replace(/[<>:"/\\|?*]/g, '_').trim() || 'Библиотека ТЭБов';
      downloadTextFile(`${fileName}.teblib.json`, serializeLibraryPackage(library), 'application/json;charset=utf-8');
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'Не удалось экспортировать библиотеку.', error: true });
    }
  }

  function confirmImport(choice: 'add' | 'replace') {
    const state = useTebEditorStore.getState();
    if (!incoming || !project || state.project !== project || state.projectBusy) return;

    const libraries = applyLibraryImport(project, incoming, choice);
    if (!libraries) return;

    state.setProjectLibraries(libraries);
    setIncoming(null);
    setMessage({
      text: `Библиотека «${incoming.Name}» ${choice === 'replace' ? 'обновлена' : 'подключена'}. Сохраните проект, чтобы записать изменения на сервере.`,
    });
  }

  return (
    <section className="projects-card project-libraries" aria-labelledby="project-libraries-heading">
      <header className="projects-card__header">
        <h3 id="project-libraries-heading">Библиотеки ТЭБов</h3>
        <IconButton title="Импортировать библиотеку ТЭБов" label="Импортировать JSON" disabled={disabled} onClick={() => fileInput.current?.click()} />
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          className="projects-document__file"
          aria-label="JSON-файл библиотеки ТЭБов"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file && !disabled) void readPackage(file);
          }}
        />
      </header>
      {!project ? (
        <p className="projects-card__empty">Откройте или создайте проект, чтобы подключить библиотеку из JSON-файла.</p>
      ) : project.Libraries.length === 0 ? (
        <p className="projects-card__empty">В проекте ещё нет библиотек. Подключите библиотеку из JSON-файла.</p>
      ) : (
        <ul className="project-libraries__list">
          {project.Libraries.map((library, index) => (
            <li key={`${library.Id}:${index}`}>
              <span>
                «{library.Name}» · {library.Version} · классов: {library.Classes.length}
              </span>
              <IconButton
                title={`Экспортировать библиотеку «${library.Name}»`}
                label="Экспортировать JSON"
                disabled={busy}
                onClick={() => exportPackage(library)}
              />
            </li>
          ))}
        </ul>
      )}
      {reading ? <p role="status">Чтение файла библиотеки…</p> : null}
      {message ? (
        <p role={message.error ? 'alert' : 'status'} className={message.error ? 'project-libraries__error' : undefined}>
          {message.text}
        </p>
      ) : null}
      {incoming && preview ? (
        <div className="project-libraries__preview" aria-label="Предпросмотр импорта">
          {preview.kind === 'replace' ? <LibraryVersionChanges library={incoming} preview={preview} /> : null}
          {preview.kind === 'add' ? (
            <p>
              Подключить «{incoming.Name}», версия {incoming.Version}, классов: {incoming.Classes.length}?
            </p>
          ) : null}
          {preview.kind === 'identical' ? <p role="status">Эта версия библиотеки «{incoming.Name}» уже подключена к проекту.</p> : null}
          {preview.kind === 'ambiguous' ? (
            <p role="alert" className="project-libraries__error">
              В проекте несколько библиотек с таким идентификатором. Выбрать библиотеку для обновления невозможно.
            </p>
          ) : null}
          <div className="placeholder-document__actions">
            {preview.kind === 'add' ? (
              <IconButton title="Подключить библиотеку" label="Подключить библиотеку" disabled={disabled} onClick={() => confirmImport('add')} />
            ) : null}
            {preview.kind === 'replace' ? (
              <IconButton title="Обновить библиотеку" label="Обновить библиотеку" disabled={disabled} onClick={() => confirmImport('replace')} />
            ) : null}
            <IconButton
              title={preview.kind === 'add' || preview.kind === 'replace' ? 'Отменить импорт' : 'Закрыть сообщение'}
              label={preview.kind === 'add' || preview.kind === 'replace' ? 'Отмена' : 'Закрыть'}
              onClick={() => setIncoming(null)}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
