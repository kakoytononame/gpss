import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { LibraryDropPayload } from '../../../../shared/lib/libraryDrag';
import { LibraryItemIcon } from '../../../../shared/ui/LibraryItemIcon/LibraryItemIcon';
import { LIBRARY_CATALOG } from '../../../../widgets/desktop-shell/ProjectExplorer/explorerTrees';
import './SchemeLibraryPicker.css';

interface SchemeLibraryPickerProps {
  onSelect: (item: LibraryDropPayload) => void;
  onClose: () => void;
}

export function SchemeLibraryPicker({ onSelect, onClose }: SchemeLibraryPickerProps) {
  const titleId = useId();
  const listId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const activeOptionRef = useRef<HTMLLIElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const normalizedQuery = query.trim().toLowerCase();
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const matches = LIBRARY_CATALOG.filter(({ item, category }) => {
    const text = `${item.label} ${category}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => matchRank(a.item.label) - matchRank(b.item.label));
  const activeItem = matches[activeIndex]?.item;

  function matchRank(label: string) {
    const name = label.toLowerCase();
    if (name === normalizedQuery) {
      return 0;
    }

    if (name.startsWith(normalizedQuery)) {
      return 1;
    }

    return terms.every((term) => name.includes(term)) ? 2 : 3;
  }

  useEffect(() => {
    dialogRef.current?.showModal();
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    activeOptionRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, query]);

  function close() {
    dialogRef.current?.close();
    onClose();
  }

  function select(item: LibraryDropPayload) {
    close();
    onSelect(item);
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || matches.length === 0) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, matches.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case 'Enter':
        event.preventDefault();
        if (activeItem) {
          select(activeItem);
        }
        break;
    }
  }

  return (
    <dialog
      className="scheme-library-picker"
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div className="scheme-library-picker__content">
        <h2 id={titleId}>Добавить блок</h2>
        <input
          ref={searchRef}
          type="text"
          role="combobox"
          aria-label="Поиск по библиотеке"
          aria-autocomplete="list"
          aria-expanded={true}
          aria-controls={listId}
          aria-activedescendant={activeItem ? `${listId}-${activeItem.id}` : undefined}
          autoComplete="off"
          placeholder="Поиск по библиотеке"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleSearchKeyDown}
        />
        <div className="scheme-library-picker__results">
          <ul id={listId} role="listbox" aria-label="Элементы библиотеки">
            {matches.map(({ item, category }, index) => (
              <li
                className="scheme-library-picker__option"
                key={item.id}
                id={`${listId}-${item.id}`}
                ref={index === activeIndex ? activeOptionRef : undefined}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(item)}
              >
                <LibraryItemIcon item={item} />
                <span>
                  <strong>{item.label}</strong>
                  <small>{category}</small>
                </span>
              </li>
            ))}
          </ul>
          {matches.length === 0 ? <p role="status">Совпадений не найдено.</p> : null}
        </div>
        <div className="scheme-library-picker__actions">
          <button className="icon-button" type="button" onClick={close}>
            Отмена
          </button>
        </div>
      </div>
    </dialog>
  );
}
