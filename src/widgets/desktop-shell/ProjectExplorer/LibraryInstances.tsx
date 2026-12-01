import { useMemo, useState } from 'react';
import { libraryInstances } from '../../../features/teb-editor/model/libraryDetails';
import { useTebEditorStore } from '../../../features/teb-editor/store/useTebEditorStore';
import type { LibraryDropPayload } from '../../../shared/lib/libraryDrag';

export function LibraryInstances({ item }: { item: LibraryDropPayload }) {
  const project = useTebEditorStore((state) => state.project);
  const [open, setOpen] = useState(false);
  const positions = useMemo(() => (open && project ? libraryInstances(project, item) : []), [open, project, item]);
  if (!project) return null;
  return (
    <div className="library-instances">
      <button
        className="icon-button"
        aria-expanded={open}
        onClick={() => {
          if (!open) useTebEditorStore.getState().flushSchemeToProject();
          setOpen(!open);
        }}
      >
        Экземпляры на схемах
      </button>
      {open &&
        (positions.length ? (
          <ul>
            {positions.map(({ modelIndex, path, id, label }) => (
              <li key={JSON.stringify([modelIndex, path, id])}>
                <button onClick={() => useTebEditorStore.getState().focusSchemeObject(modelIndex, path, { type: 'node', id })}>{label}</button>
              </li>
            ))}
          </ul>
        ) : (
          <p>В проекте пока нет экземпляров этого типа.</p>
        ))}
    </div>
  );
}
