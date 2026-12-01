import { createSimulationApi } from '../../../../shared/api/simulationApi';
import { readRecentProjects, rememberProject } from '../../model/projectHistory';
import { writeCanvasDraft } from '../../model/projectDrafts';
import { initialSchemeState } from '../../store/slices/schemeSlice';
import { useTebEditorStore } from '../../store/useTebEditorStore';
import openProjectIcon from '../../../../shared/assets/icons/open-project.png';
import exampleAgro from '../../../../shared/assets/start-page/example-agro.png';
import exampleCanteen from '../../../../shared/assets/start-page/example-canteen.png';
import exampleGas from '../../../../shared/assets/start-page/example-gas.png';
import examplePort from '../../../../shared/assets/start-page/example-port.png';
import './StartPageDocument.css';

interface ExampleProject {
  id: string;
  title: string;
  description: string;
  image: string;
  badge?: string;
  isSelected?: boolean;
}

const BUNDLED_PROJECT_ID = 'canteen';

function formatLaunch(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }).replace(',', '');
}

const exampleProjects: ExampleProject[] = [
  {
    id: 'gas',
    title: 'Автозаправочная станция',
    description: 'АЗС состоит из двух заправочных колонок. Интервалы времени со средним значением зависят от времени суток.',
    image: exampleGas,
  },
  {
    id: 'agro',
    title: 'Агропромпарк',
    description: 'Необходимо определить, при каких значениях входных параметров достигается максимальная загруженность накопителя.',
    image: exampleAgro,
    badge: '+оптимизация',
  },
  {
    id: 'port',
    title: 'Модель порта',
    description: 'Необходимо определить поток кораблей, при котором достижение обслуживания кораблей портом приемлемо.',
    image: examplePort,
  },
  {
    id: 'canteen',
    title: 'Столовая',
    description: 'Рассматривается работа столовой. Продукты питания оплачиваются, после чего посетитель занимает место на время приёма пищи.',
    image: exampleCanteen,
    isSelected: true,
  },
];

export function StartPageDocument() {
  const activateDocument = useTebEditorStore((state) => state.activateDocument);
  const setStatusMessage = useTebEditorStore((state) => state.setStatusMessage);
  const apiUrl = useTebEditorStore((state) => state.apiBaseUrl);
  const currentProjectId = useTebEditorStore((state) => state.project?.Id);
  const openServerProject = useTebEditorStore((state) => state.openProject);
  const recent = readRecentProjects(apiUrl);

  async function openExample(id: string) {
    if (id !== BUNDLED_PROJECT_ID) {
      activateDocument('projects');
      setStatusMessage('Выберите ZIP-архив папки проекта GPSS Studio для импорта примера.');
      return;
    }
    const before = useTebEditorStore.getState();
    try {
      const text = before.exampleModelText ?? (await createSimulationApi(apiUrl).getExample(id)).Text;
      const state = useTebEditorStore.getState();
      if (state.activeDocument !== 'start' || state.project !== before.project) return;
      if (!state.project) writeCanvasDraft(state);
      state.closeProject();
      state.setModelText(text);
      useTebEditorStore.setState({ exampleModelText: text, ...initialSchemeState() });
      rememberProject(apiUrl, id, 'Столовая');
      activateDocument('scheme');
      setStatusMessage('Открыт пример «Столовая».', 'saved');
    } catch {
      setStatusMessage('Не удалось загрузить пример «Столовая». Проверьте соединение и повторите открытие.', 'offline');
    }
  }

  return (
    <section className="start-page">
      <div className="start-page__recent">
        <h2 className="start-page__title">Последние открытые проекты:</h2>

        <div className="recent-projects">
          {recent.length === 0 && <p>Вы ещё не открывали проекты в этом браузере.</p>}
          {recent.map((project) => (
            <button
              className={`recent-project ${project.id === currentProjectId ? 'is-selected' : ''}`}
              key={project.id}
              type="button"
              onClick={() => (project.id === BUNDLED_PROJECT_ID ? void openExample(project.id) : void openServerProject(project.id))}
            >
              <img className="recent-project__icon" src={openProjectIcon} alt="" aria-hidden="true" />

              <div className="recent-project__content">
                <div className="recent-project__title">{project.title}</div>

                <div className="recent-project__meta">
                  <span className="recent-project__meta-label">Прошлый запуск:</span>
                  <span className="recent-project__meta-value">{formatLaunch(project.openedAt)}</span>
                </div>

                <div className="recent-project__meta">
                  <span className="recent-project__meta-label">Расположение:</span>
                  <span className="recent-project__meta-value">{project.id === BUNDLED_PROJECT_ID ? 'Встроенный пример' : 'Сервер проектов'}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <aside className="start-page__examples">
        <h2 className="start-page__title">Примеры проектов:</h2>

        <div className="start-page__example-list">
          {exampleProjects.map((project) => (
            <button
              className={`start-example ${project.isSelected ? 'is-selected' : ''}`}
              key={project.id}
              type="button"
              onClick={() => void openExample(project.id)}
            >
              <img className="start-example__image" src={project.image} alt="" aria-hidden="true" />
              <div className="start-example__content">
                <div className="start-example__heading">
                  <span className="start-example__title">{project.title}</span>
                  {project.badge ? <span className="start-example__badge">{project.badge}</span> : null}
                </div>
                <p className="start-example__description">{project.description}</p>
                <small>{project.id === BUNDLED_PROJECT_ID ? 'Открыть встроенный пример' : 'Импортировать из ZIP'}</small>
              </div>
            </button>
          ))}
        </div>
      </aside>
    </section>
  );
}
