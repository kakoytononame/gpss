import type { GeneratedNodeMetric } from '../../../../shared/types/project';
import type { SchemeReport } from '../../store/types';

const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 });
const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 1 });

export interface SchemeMetricValue {
  kind: GeneratedNodeMetric['Kind'];
  section: 'facilities' | 'queues';
  entity: string;
  value: string;
}

export function metricsForLevel(result: SchemeReport | null, path: string[]) {
  const byNode = new Map<string, SchemeMetricValue[]>();
  if (!result) return byNode;

  const rows = new Map(
    result.report.Sections.filter(({ Id }) => Id === 'facilities' || Id === 'queues').map(({ Id, Rows }) => [
      Id,
      new Map(Rows.map((row) => [row[0].toUpperCase(), row])),
    ]),
  );

  for (const { SchemePath, NodeId, Kind, Entity } of result.bindings) {
    if (SchemePath.length !== path.length || !SchemePath.every((id, i) => id === path[i])) continue;
    const section = Kind === 'facility' ? 'facilities' : 'queues';
    const row = rows.get(section)?.get(Entity.toUpperCase());
    // Columns from StandardReportBuilder: utilization fraction and mean residence time including zero waits.
    const cell = row?.[Kind === 'facility' ? 2 : 6];
    if (!row || !cell?.trim() || !Number.isFinite(Number(cell))) continue;
    const items = byNode.get(NodeId) ?? [];
    if (items.some((item) => item.section === section && item.entity === row[0])) continue;
    const value = (Kind === 'facility' ? percent : number).format(Number(cell));
    items.push({ kind: Kind, section, entity: row[0], value });
    byNode.set(NodeId, items);
  }
  return byNode;
}
