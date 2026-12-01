import { useState } from 'react';
import type { StudioTebParameter } from '../../../shared/types/project';

function LibraryParameterInput({ label, value, onCommit }: { label: string; value: string; onCommit: (value: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    if (draft !== null && draft !== value) {
      onCommit(draft);
    }
    setDraft(null);
  }

  return (
    <input
      className="property-input"
      type="text"
      data-instance-parameter-input=""
      aria-label={label}
      value={draft ?? value}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) {
          return;
        }
        if (event.key === 'Enter') {
          event.preventDefault();
          commit();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          setDraft(null);
        }
      }}
    />
  );
}

interface LibraryParameterRowsProps {
  parameters: StudioTebParameter[];
  search: string;
  onCommit: (parameterId: number, value: string) => void;
}

export function LibraryParameterRows({ parameters, search, onCommit }: LibraryParameterRowsProps) {
  const query = search.trim().toLowerCase();
  const rows = parameters
    .map((parameter) => ({
      id: parameter.Id,
      name: parameter.NameInModel,
      label: parameter.Header?.trim() || parameter.NameInModel,
      value: parameter.Value ?? parameter.DefaultValue ?? '',
    }))
    .filter(({ name, label, value }) => `${name} ${label} ${value}`.toLowerCase().includes(query));
  if (!rows.length) {
    return null;
  }

  return (
    <>
      <div className="property-group" role="row">
        Параметры экземпляра
      </div>
      {rows.map(({ id, name, label, value }) => (
        <div className="property-row" role="row" key={id}>
          <div className="property-name" role="cell">
            <span className="property-value-text" title={name}>
              {label}
            </span>
          </div>
          <div className="property-value" role="cell">
            <LibraryParameterInput label={label} value={value} onCommit={(next) => onCommit(id, next)} />
          </div>
        </div>
      ))}
    </>
  );
}
