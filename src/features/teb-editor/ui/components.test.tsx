import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockBackend, simulationResult } from '../../../test/fixtures';
import { resetStore, store } from '../../../test/store';
import { IssuesPanel } from '../../../widgets/desktop-shell/IssuesPanel/IssuesPanel';
import { Ribbon } from '../../../widgets/desktop-shell/Ribbon/Ribbon';
import { PropertiesView } from '../../../widgets/desktop-shell/RightDockPanel/PropertiesView';
import { SimulationChartsDocument } from './SimulationChartsDocument/SimulationChartsDocument';
import { StandardReportDocument } from './StandardReportDocument/StandardReportDocument';
import { CollectionEditor } from './tabs/CollectionEditor';

beforeEach(() => resetStore());

describe('CollectionEditor', () => {
  function setup() {
    const rows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const onMove = vi.fn();
    const onRemove = vi.fn();
    render(
      <CollectionEditor
        rows={rows}
        columns={[{ key: 'id', label: 'Id', render: (row) => row.id }]}
        titles={{ add: 'Добавить', remove: 'Удалить', moveUp: 'Выше', moveDown: 'Ниже' }}
        onAdd={vi.fn()}
        onRemove={onRemove}
        onMove={onMove}
      />,
    );
    return { onMove, onRemove };
  }

  it('disables row actions until a row is selected and at the edges', async () => {
    setup();
    expect(screen.getByRole('button', { name: 'Удалить' })).toBeDisabled();

    await userEvent.click(screen.getByText('a'));
    expect(screen.getByRole('button', { name: 'Удалить' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Выше' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Ниже' })).toBeEnabled();
  });

  it('keeps the selection on the moved row', async () => {
    const { onMove } = setup();
    await userEvent.click(screen.getByText('a'));
    await userEvent.click(screen.getByRole('button', { name: 'Ниже' }));

    expect(onMove).toHaveBeenCalledWith(0, 'down');
    expect(screen.getAllByRole('row')[2]).toHaveClass('is-selected');
  });
});

describe('PropertiesView', () => {
  it('lets the user type intermediate values below the minimum and clamps on blur', async () => {
    resetStore({ schemeSelection: { type: 'node', id: 'kitchen-choice' } });
    render(<PropertiesView />);

    const width = screen.getByRole('spinbutton', { name: 'Ширина' });
    await userEvent.clear(width);
    await userEvent.type(width, '1');
    expect(width).toHaveValue(1);
    await userEvent.type(width, '20');
    await userEvent.tab();

    expect(store().schemeNodes.find((node) => node.id === 'kitchen-choice')?.width).toBe(120);
  });
});

describe('IssuesPanel', () => {
  it('shows server failures as errors but not local warnings', () => {
    resetStore({ syncStatus: 'warning', syncMessage: 'Внимание' });
    const { rerender } = render(<IssuesPanel />);
    expect(screen.getByRole('button', { name: /Ошибки \(0\)/ })).toBeInTheDocument();

    resetStore({ syncStatus: 'offline', syncMessage: 'Сервер недоступен.' });
    rerender(<IssuesPanel />);
    expect(screen.getByRole('button', { name: /Ошибки \(1\)/ })).toBeInTheDocument();
    expect(screen.getByText('Сервер недоступен.')).toBeInTheDocument();
  });
});

describe('StandardReportDocument', () => {
  it('opens the report section and selects the entity row requested from the scheme', async () => {
    const report = simulationResult().Report!;
    report.Sections.find((section) => section.Id === 'facilities')?.Rows.unshift(['OTHER', '0.5']);
    mockBackend((request) => (request.url.endsWith('/sessions') ? { status: 200, body: simulationResult({ Report: report }) } : undefined));
    await store().loadExampleModel();
    await store().startSimulation();
    store().openMetricReportRow('facilities', 'KASSA1');
    render(<StandardReportDocument />);

    expect(screen.getByRole('button', { name: 'Устройства' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('row', { name: 'KASSA1 0.278' })).toHaveClass('is-selected');
    expect(screen.getByRole('row', { name: 'OTHER 0.5' })).not.toHaveClass('is-selected');
  });

  it('handles a report without sections', () => {
    const report = simulationResult().Report!;
    resetStore({ simulationReport: { ...report, Sections: [] } });
    render(<StandardReportDocument />);

    expect(screen.getByText('Нет данных')).toBeInTheDocument();
  });

  it('shows the demo report before the first run and the real one afterwards', async () => {
    const { rerender } = render(<StandardReportDocument />);
    expect(screen.getByText(/демонстрационный/)).toBeInTheDocument();

    resetStore({ simulationReport: simulationResult().Report });
    rerender(<StandardReportDocument />);
    await userEvent.click(screen.getByRole('button', { name: 'Устройства' }));

    const table = screen.getByRole('region', { name: 'Устройства' });
    expect(within(table).getByText('KASSA1')).toBeInTheDocument();
    expect(within(table).getByText('0.278')).toBeInTheDocument();
  });

  it('uses the calculated value even when there is a saved edit for the same cell', async () => {
    resetStore({ simulationReport: simulationResult().Report, reportCellEdits: { 'facilities:0:1': '0.999' } });
    render(<StandardReportDocument />);

    await userEvent.click(screen.getByRole('button', { name: 'Устройства' }));
    await userEvent.dblClick(screen.getByRole('cell', { name: '0.278' }));

    expect(screen.getByRole('cell', { name: '0.278' })).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('keeps demo report cells editable', async () => {
    render(<StandardReportDocument />);
    const table = screen.getByRole('region', { name: 'Общая информация' });
    await userEvent.dblClick(within(table).getAllByRole('cell')[0]);
    const editor = within(table).getByRole('textbox');
    await userEvent.clear(editor);
    await userEvent.type(editor, '123.000{Enter}');

    expect(within(table).getByRole('cell', { name: '123.000' })).toBeInTheDocument();
  });

  it('shows only report operations in the calculated report ribbon', async () => {
    resetStore({ activeDocument: 'std-report', simulationReport: simulationResult().Report });
    render(<Ribbon />);
    await userEvent.click(screen.getByRole('button', { name: 'Стандартный отчёт' }));

    expect(screen.queryByRole('region', { name: 'История изменений' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Экспортировать в Excel' })).toBeInTheDocument();
  });

  it('copies and exports calculated tables even when there are saved cell edits', async () => {
    const user = userEvent.setup();
    const clipboard = vi.spyOn(navigator.clipboard, 'writeText');
    const createObjectURL = vi.fn((_blob: Blob) => 'blob:report');
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    resetStore({ activeDocument: 'std-report', simulationReport: simulationResult().Report, reportCellEdits: { 'facilities:0:1': '0.999' } });
    render(<Ribbon />);
    await user.click(screen.getByRole('button', { name: 'Стандартный отчёт' }));

    await user.click(screen.getByRole('button', { name: 'Копировать ряды' }));
    await user.click(screen.getByRole('button', { name: 'Экспортировать в Excel' }));

    const copied = clipboard.mock.calls[0][0];
    const csv = await createObjectURL.mock.calls[0][0].text();
    expect(copied).toContain('KASSA1\t0.278');
    expect(copied).not.toContain('0.999');
    expect(csv).toContain('KASSA1;0.278');
    expect(csv).not.toContain('0.999');
  });
});

describe('SimulationChartsDocument', () => {
  it('invites to run the model when there are no results', () => {
    render(<SimulationChartsDocument />);
    expect(screen.getByRole('button', { name: 'Запустить моделирование' })).toBeInTheDocument();
  });

  it('lists only chart sections that have data', async () => {
    resetStore({ simulationReport: simulationResult().Report });
    render(<SimulationChartsDocument />);

    expect(screen.getByText('Коэффициент использования устройств')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Многоканальные устройства' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Динамика очередей и памяти' }));
    expect(screen.getByText('BUF1')).toBeInTheDocument();
  });
});
