import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { createProjectApi } from '../../../../shared/api/projectApi';
import { GPSS_BLOCK_ICON_SHAPES } from '../../../../shared/lib/gpssBlockShapes';
import { BASIC_TEB_SHAPES } from '../../../../shared/lib/tebIconPaths';
import type { SchemeMetric, StudioTebNode, TebLibrary, TebScheme } from '../../../../shared/types/project';
import { LibraryItemIcon } from '../../../../shared/ui/LibraryItemIcon/LibraryItemIcon';
import { projectTemplateIcon } from '../../../../widgets/desktop-shell/ProjectExplorer/explorerTrees';
import { libraryMetricOptions, libraryMetricScheme, libraryMetricValue } from '../../model/tebLibraries';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import './SchemeLibraryTypeDialog.css';

const ICON_SHAPES = [...BASIC_TEB_SHAPES, ...Object.keys(GPSS_BLOCK_ICON_SHAPES)];

interface SchemeLibraryTypeDialogProps {
  node: StudioTebNode;
  libraries: TebLibrary[];
  onClose: () => void;
}

export function SchemeLibraryTypeDialog({ node, libraries, onClose }: SchemeLibraryTypeDialogProps) {
  const titleId = useId();
  const categoriesId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const saveType = useTebEditorStore((state) => state.saveSelectedLibraryType);
  const apiBaseUrl = useTebEditorStore((state) => state.apiBaseUrl);
  const editableLibraries = libraries.filter((library) => library.IsEditable);
  const [libraryId, setLibraryId] = useState(() => (editableLibraries.find((library) => library.Id === node.LibraryId) ?? editableLibraries[0])?.Id ?? '');
  const [newLibraryName, setNewLibraryName] = useState('');
  const [category, setCategory] = useState('');
  const [name, setName] = useState(node.Header);
  const [iconShape, setIconShape] = useState('');
  const [parameters, setParameters] = useState(() =>
    node.Parameters.map((parameter) => ({ ...parameter, DefaultValue: parameter.DefaultValue ?? parameter.Value ?? '' })),
  );
  const [schemeMetric, setSchemeMetric] = useState<SchemeMetric | null>(node.SchemeMetric ?? null);
  const [metricResult, setMetricResult] = useState<{ scheme: TebScheme; options: ReturnType<typeof libraryMetricOptions> | null } | null>(null);
  const metricScheme = useMemo(() => libraryMetricScheme(node, parameters), [node, parameters]);
  const metricPending = metricResult?.scheme !== metricScheme;
  const metricOptions = metricPending ? null : metricResult.options;
  const metricValue = schemeMetric ? libraryMetricValue(schemeMetric) : '';
  const missingMetric = schemeMetric && !metricOptions?.some(({ metric }) => libraryMetricValue(metric) === metricValue);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const selectedLibrary = editableLibraries.find((library) => library.Id === libraryId);
  const categories = [...new Set(selectedLibrary?.Classes.map((item) => item.Category) ?? [])].filter(Boolean);
  const libraryName = selectedLibrary?.Name ?? newLibraryName;
  const currentIcon = projectTemplateIcon(node);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    nameRef.current?.focus();
    nameRef.current?.select();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void createProjectApi(apiBaseUrl)
        .generate(metricScheme, node.Header)
        .then((generation) => {
          if (active) {
            setMetricResult({ scheme: metricScheme, options: libraryMetricOptions(node, generation.NodeMetrics) });
          }
        })
        .catch(() => {
          if (active) {
            setMetricResult({ scheme: metricScheme, options: null });
          }
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [apiBaseUrl, metricScheme, node]);

  function close() {
    dialogRef.current?.close();
    onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !libraryName.trim() || !name.trim()) {
      return;
    }

    setSaving(true);
    setError('');
    try {
      await saveType({ libraryId: libraryId || undefined, libraryName, category, name, iconShape: iconShape || undefined, parameters, schemeMetric }, node.Id);
      close();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось сохранить тип блока.');
      setSaving(false);
    }
  }

  return (
    <dialog
      className="scheme-library-type"
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) {
          close();
        }
      }}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <form className="scheme-library-type__form" onSubmit={(event) => void submit(event)} aria-busy={saving}>
        <h2 id={titleId}>Сохранить как тип блока</h2>
        <fieldset className="scheme-library-type__fields" disabled={saving}>
          <label>
            <span>Библиотека</span>
            <select value={libraryId} onChange={(event) => setLibraryId(event.target.value)}>
              {editableLibraries.map((library) => (
                <option value={library.Id} key={library.Id}>
                  {library.Name}
                </option>
              ))}
              <option value="">Создать библиотеку</option>
            </select>
          </label>
          {!libraryId ? (
            <label>
              <span>Название библиотеки</span>
              <input value={newLibraryName} onChange={(event) => setNewLibraryName(event.target.value)} required />
            </label>
          ) : null}
          <label>
            <span>Категория</span>
            <input list={categoriesId} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Корень библиотеки" />
          </label>
          <datalist id={categoriesId}>
            {categories.map((entry) => (
              <option value={entry} key={entry} />
            ))}
          </datalist>
          <label>
            <span>Название типа</span>
            <input ref={nameRef} value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <label>
            <span>Пиктограмма</span>
            <span className="scheme-library-type__icon">
              <select value={iconShape} onChange={(event) => setIconShape(event.target.value)}>
                <option value="">Оставить текущую</option>
                {ICON_SHAPES.map((shape) => (
                  <option value={shape} key={shape}>
                    {shape}
                  </option>
                ))}
              </select>
              <LibraryItemIcon item={iconShape ? { iconShape } : currentIcon} />
            </span>
          </label>
          {(metricOptions?.length || metricPending || metricOptions === null || schemeMetric) && (
            <label>
              <span>Показатель на схеме</span>
              <select
                value={metricValue}
                disabled={metricPending}
                onChange={(event) => setSchemeMetric(metricOptions?.find(({ metric }) => libraryMetricValue(metric) === event.target.value)?.metric ?? null)}
              >
                <option value="">Автоматически</option>
                {metricOptions?.map(({ metric, label }) => (
                  <option value={libraryMetricValue(metric)} key={libraryMetricValue(metric)}>
                    {label}
                  </option>
                ))}
                {missingMetric ? (
                  <option value={metricValue} disabled>
                    {metricPending ? `Выбранный показатель — ${schemeMetric.Source}` : `Показатель недоступен — ${schemeMetric.Source}`}
                  </option>
                ) : null}
              </select>
              {metricPending ? <small role="status">Поиск показателей…</small> : null}
              {!metricPending && metricOptions === null ? <small role="status">Не удалось загрузить показатели.</small> : null}
            </label>
          )}
        </fieldset>
        {parameters.length > 0 ? (
          <fieldset className="scheme-library-type__fields scheme-library-type__parameters" disabled={saving}>
            <legend>Значения параметров по умолчанию</legend>
            {parameters.map((parameter, index) => (
              <label key={index}>
                <span>{parameter.Header || parameter.NameInModel || `Параметр №${parameter.Id}`}</span>
                <input
                  value={parameter.DefaultValue}
                  onChange={(event) => {
                    const value = event.target.value;
                    setParameters((current) => current.map((entry, position) => (position === index ? { ...entry, DefaultValue: value } : entry)));
                  }}
                />
              </label>
            ))}
          </fieldset>
        ) : null}
        {error ? (
          <p className="scheme-library-type__error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="scheme-library-type__actions">
          <button className="icon-button" type="button" onClick={close} disabled={saving}>
            Отмена
          </button>
          <button className="icon-button" type="submit" disabled={saving || !libraryName.trim() || !name.trim()}>
            {saving ? 'Проверка…' : 'Сохранить тип'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
