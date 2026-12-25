import { memo, useEffect, useRef, useState } from 'react';
import { catalog, categories, sectors, sectorForCategory, type Kind } from './catalog';
import { searchEquipment } from './equipmentSearch';
import { createThumbnails } from './viewport';

interface Props {
  initialGroup: number;
  add: (kind: Kind) => void;
  disabled: boolean;
}

const pageSize = 60;

export const SceneLibrary = memo(function SceneLibrary({ add, disabled, initialGroup }: Props) {
  const [sector, setSector] = useState(-1);
  const [limit, setLimit] = useState(pageSize);
  const [category, setCategory] = useState(initialGroup);
  const [query, setQuery] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const thumbnails = useRef<ReturnType<typeof createThumbnails> | null>(null);
  const found = searchEquipment(query, sector, category);
  const visible = found.slice(0, limit);
  useEffect(() => {
    thumbnails.current = createThumbnails();
    return () => {
      thumbnails.current?.dispose();
      thumbnails.current = null;
    };
  }, []);
  useEffect(() => {
    const root = list.current;
    if (!root || disabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const img = entry.target;
          if (!entry.isIntersecting || !(img instanceof HTMLImageElement) || !thumbnails.current) continue;
          const kind = img.dataset.kind as Kind;
          img.src = thumbnails.current.get(kind);
          observer.unobserve(img);
        }
      },
      { root, rootMargin: '150px' },
    );
    if (limit === pageSize) root.scrollTop = 0;
    for (const img of root.querySelectorAll('img:not([src])')) observer.observe(img);
    return () => observer.disconnect();
  }, [category, query, sector, limit, disabled]);

  return (
    <aside className="scene-library">
      <div className="scene-filter">
        <input
          type="search"
          aria-label="Найти элемент"
          placeholder="Поиск по названию или отрасли"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(pageSize);
          }}
        />
        <select
          aria-label="Отрасль"
          value={sector}
          onChange={(e) => {
            setSector(Number(e.target.value));
            setCategory(-1);
            setLimit(pageSize);
          }}
        >
          <option value={-1}>Все отрасли</option>
          {sectors.map((title, i) => (
            <option key={title} value={i}>
              {title}
            </option>
          ))}
        </select>
        <select
          aria-label="Группа элементов"
          value={category}
          onChange={(e) => {
            setCategory(Number(e.target.value));
            setLimit(pageSize);
          }}
        >
          <option value={-1}>Все группы</option>
          {categories.map(
            (c, i) =>
              (sector < 0 || sectorForCategory[i] === sector) && (
                <option key={c} value={i}>
                  {c}
                </option>
              ),
          )}
        </select>
        <span className="scene-total" role="status">
          Найдено моделей · {found.length}
        </span>
      </div>
      <div className="scene-list" ref={list}>
        {categories.map((c, i) => {
          const group = visible.filter((k) => catalog[k][1] === i);
          if (!group.length) return null;
          return (
            <div key={c}>
              <h3>{c}</h3>
              <div className="scene-tiles">
                {group.map((k) => (
                  <button key={k} disabled={disabled} title={'Добавить · ' + catalog[k][0]} onClick={() => add(k)}>
                    <img data-kind={k} alt="" />
                    {catalog[k][0]}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        {found.length > limit && (
          <button className="scene-more" onClick={() => setLimit(limit + pageSize)}>
            Показать ещё {Math.min(pageSize, found.length - limit)}
          </button>
        )}
        {!visible.length && <p>Ничего не найдено. Измените запрос или группу.</p>}
      </div>
    </aside>
  );
});
