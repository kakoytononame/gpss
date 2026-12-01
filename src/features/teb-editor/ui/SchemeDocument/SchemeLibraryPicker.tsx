import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { LibraryDropPayload } from '../../../../shared/lib/libraryDrag';
import { LibraryItemIcon } from '../../../../shared/ui/LibraryItemIcon/LibraryItemIcon';
import { LIBRARY_CATALOG, projectLibraryCatalog } from '../../../../widgets/desktop-shell/ProjectExplorer/explorerTrees';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import { requiresInsertionOperands } from '../../model/linkInsertion';
import './SchemeLibraryPicker.css';

interface SchemeLibraryPickerProps {
  link?: { id: string; from: string; to: string; settings: string; firstAvailable: boolean };
  onSelect: (item: LibraryDropPayload, duration?: number, operands?: string) => void;
  onClose: () => void;
}

export function SchemeLibraryPicker({ link, onSelect, onClose }: SchemeLibraryPickerProps) {
  const titleId = useId();
  const listId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const activeOptionRef = useRef<HTMLLIElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [duration, setDuration] = useState('1');
  const [operandDraft, setOperandDraft] = useState({ itemId: '', value: '' });
  const isProject = useTebEditorStore((state) => Boolean(state.project));
  const getLinkInsertionError = useTebEditorStore((state) => state.getLinkInsertionError);
  const normalizedQuery = query.trim().toLowerCase();
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const libraries = useTebEditorStore((state) => state.project?.Libraries);
  const catalog = useMemo(() => (libraries ? projectLibraryCatalog(libraries) : LIBRARY_CATALOG), [libraries]);
  const found = catalog
    .filter(({ item, category }) => {
      const text = `${item.label} ${category}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .sort((a, b) => matchRank(a.item.label) - matchRank(b.item.label));
  const matches = link ? found.filter(({ item }) => !getLinkInsertionError(link.id, item)) : found;
  const activeItem = matches[activeIndex]?.item;
  const withDuration = Boolean(link && isProject && activeItem && !activeItem.projectClass && activeItem.label === 'ADVANCE');
  const withOperands = Boolean(
    link && isProject && activeItem && !activeItem.projectClass && !['ADVANCE', 'BUFFER', 'TRACE', 'UNTRACE'].includes(activeItem.label),
  );
  const operands = activeItem?.id === operandDraft.itemId ? operandDraft.value : '';
  const operandsRequired = withOperands && activeItem && requiresInsertionOperands(activeItem.label);
  const operandsMissing = Boolean(operandsRequired && !operands.trim());
  const durationValid = duration.trim() !== '' && Number.isFinite(Number(duration)) && Number(duration) >= 0;
  const unavailable = !matches.length && link && found.length ? getLinkInsertionError(link.id, found[0].item) : null;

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
    if ((withDuration && !durationValid) || operandsMissing) return;
    close();
    onSelect(item, withDuration ? Number(duration) : undefined, withOperands ? operands : undefined);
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
        <header>
          <h2 id={titleId}>{link ? 'Вставить блок в связь' : 'Добавить блок'}</h2>
          {link && (
            <p className="scheme-library-picker__route">
              {link.from} → {activeItem?.label ?? '…'} → {link.to}
            </p>
          )}
          {link?.settings && <p className="scheme-library-picker__route">{link.settings}</p>}
          {link?.firstAvailable && (
            <p className="scheme-library-picker__route">При выборе первого доступного пути модель будет проверять вход вставленного блока.</p>
          )}
        </header>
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
                onClick={() => (link ? setActiveIndex(index) : select(item))}
              >
                <LibraryItemIcon item={item} />
                <span>
                  <strong>{item.label}</strong>
                  <small>{category}</small>
                </span>
              </li>
            ))}
          </ul>
          {matches.length === 0 ? <p role="status">{unavailable || 'Совпадений не найдено.'}</p> : null}
        </div>
        <footer>
          {withDuration && (
            <label className="scheme-library-picker__duration">
              Время задержки
              <input
                type="number"
                value={duration}
                min={0}
                step="any"
                required
                aria-invalid={!durationValid}
                onChange={(event) => setDuration(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && activeItem) select(activeItem);
                }}
              />
            </label>
          )}
          {withDuration && !durationValid && <p role="status">Введите время задержки, равное нулю или больше.</p>}
          {withOperands && activeItem && (
            <label className="scheme-library-picker__operands">
              Операнды {activeItem.label}
              <input
                value={operands}
                required={Boolean(operandsRequired)}
                placeholder={['SEIZE', 'RELEASE', 'PREEMPT', 'RETURN'].includes(activeItem.label) ? 'Например, Kassa' : undefined}
                onChange={(event) => setOperandDraft({ itemId: activeItem.id, value: event.target.value })}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing) select(activeItem);
                }}
              />
            </label>
          )}
          <div className="scheme-library-picker__actions">
            <button className="icon-button" type="button" onClick={close}>
              Отмена
            </button>
            {link && (
              <button
                className="icon-button"
                type="button"
                disabled={!activeItem || (withDuration && !durationValid) || operandsMissing}
                onClick={() => activeItem && select(activeItem)}
              >
                Вставить
              </button>
            )}
          </div>
        </footer>
      </div>
    </dialog>
  );
}
