import { useState } from 'react';
import { collections, layouts } from './catalog';
import { SceneEditor } from './SceneEditor';

export function SceneWorkspace({ prefix }: { prefix: string }) {
  const [name, setName] = useState(() => {
    try {
      const saved = localStorage.getItem(prefix);
      if (saved && (Object.hasOwn(layouts, saved) || Object.hasOwn(collections, saved))) return saved;
    } catch {
      /* Сцена доступна и без локального хранилища. */
    }
    return Object.keys(layouts)[0];
  });
  return (
    <SceneEditor
      key={name}
      name={name}
      storageKey={prefix + '/' + name}
      onChange={(next) => {
        setName(next);
        try {
          localStorage.setItem(prefix, next);
        } catch {
          /* Сохранение отключено. */
        }
      }}
    />
  );
}
