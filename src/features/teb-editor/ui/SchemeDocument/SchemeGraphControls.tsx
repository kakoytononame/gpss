import { useState } from 'react';
import type { SchemeLink, SchemeNode } from '../../../../shared/types/teb';
import type { StudioTebLink } from '../../../../shared/types/project';
import { portConnectionError, type GraphPort, type SchemeSearchResult } from '../../model/schemeGraph';

interface SearchProps {
  results: SchemeSearchResult[];
  onChoose: (result: SchemeSearchResult) => void;
}

export function SchemeBlockSearch({ results, onChoose }: SearchProps) {
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLocaleLowerCase();
  const matching = normalized
    ? results.filter((result) => [result.label, result.nameInModel].some((value) => value?.toLocaleLowerCase().includes(normalized)))
    : [];

  return (
    <div className="scheme-graph-panel">
      <label htmlFor="scheme-block-search">Подпись или имя GPSS</label>
      <input
        id="scheme-block-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && matching.length === 1) onChoose(matching[0]);
        }}
      />
      {normalized && matching.length === 0 && <p role="status">Блоки не найдены.</p>}
      {matching.length > 0 && (
        <ul className="scheme-graph-list" aria-label="Найденные блоки">
          {matching.map((result) => (
            <li key={JSON.stringify([result.modelIndex, result.path, result.id])}>
              <button type="button" onClick={() => onChoose(result)}>
                <strong>{result.label}</strong>
                <span>{[result.nameInModel, result.location].filter(Boolean).join(' · ')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface GraphProps {
  nodes: SchemeNode[];
  ports: ReadonlyMap<string, GraphPort[]>;
  links: SchemeLink[];
  projectLinks: ReadonlyMap<string, StudioTebLink>;
}

interface PortsProps extends GraphProps {
  source: SchemeNode | undefined;
  output: GraphPort | undefined;
  target: SchemeNode | undefined;
  sourceError: (port: GraphPort) => string | undefined;
  onOutput: (port: GraphPort) => void;
  onTarget: (id: string) => void;
  onInput: (port: GraphPort) => void;
}

export function SchemePortPicker({ nodes, ports, links, projectLinks, source, output, target, sourceError, onOutput, onTarget, onInput }: PortsProps) {
  const outputs = ports.get(source?.id ?? '')?.filter((port) => port.direction === 'output') ?? [];
  const inputs = ports.get(target?.id ?? '')?.filter((port) => port.direction === 'input') ?? [];
  return (
    <div className={`scheme-graph-panel${output ? ' scheme-port-panel' : ''}`}>
      <div className="scheme-port-panel__side">
        {source && <strong>{source.label}</strong>}
        {!source ? (
          <p>Выберите блок с выходом.</p>
        ) : outputs.length === 0 ? (
          <p>У блока нет выходов.</p>
        ) : (
          <ul className="scheme-graph-list" aria-label="Выходы выбранного блока">
            {outputs.map((port) => {
              const reason = sourceError(port);
              return (
                <li key={port.portId}>
                  <button type="button" aria-pressed={port.portId === output?.portId} aria-disabled={Boolean(reason)} onClick={() => !reason && onOutput(port)}>
                    {port.label}
                    {reason && <span>{reason}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {output && (
        <div className="scheme-port-panel__side">
          <label htmlFor="scheme-port-target">Входной блок</label>
          <select id="scheme-port-target" value={target?.id ?? ''} onChange={(event) => onTarget(event.target.value)}>
            <option value="">Выберите блок</option>
            {nodes.map((node) => (
              <option value={node.id} key={node.id}>
                {node.label}
                {node.nameInModel ? ` · ${node.nameInModel}` : ''}
              </option>
            ))}
          </select>
          {target &&
            (inputs.length === 0 ? (
              <p role="status">У блока нет входов.</p>
            ) : (
              <ul className="scheme-graph-list" aria-label="Входы выбранного блока">
                {inputs.map((port) => {
                  const reason = portConnectionError(output, port, links, projectLinks);
                  return (
                    <li key={port.portId}>
                      <button type="button" aria-disabled={Boolean(reason)} onClick={() => !reason && onInput(port)}>
                        {port.label}
                        {reason && <span>{reason}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ))}
        </div>
      )}
    </div>
  );
}

interface RouteProps {
  node: SchemeNode;
  nodeById: ReadonlyMap<string, SchemeNode>;
  ports: GraphProps['ports'];
  links: SchemeLink[];
  projectLinks: GraphProps['projectLinks'];
  onChoose: (nodeId: string) => void;
}

export function SchemeRoutes({ node, nodeById, ports, links, projectLinks, onChoose }: RouteProps) {
  const adjacent = links
    .filter((link) => !link.hidden && (link.from === node.id || link.to === node.id))
    .sort((a, b) => (projectLinks.get(a.id)?.OrderIndex ?? 0) - (projectLinks.get(b.id)?.OrderIndex ?? 0));
  const directions = ['incoming', 'outgoing'] as const;
  return (
    <div className="scheme-graph-panel scheme-route-panel" aria-label={`Маршрут блока ${node.label}`}>
      {directions.map((direction) => {
        const incoming = direction === 'incoming';
        const branches = adjacent.flatMap((link) => {
          if (node.id !== (incoming ? link.to : link.from)) return [];
          const neighbor = nodeById.get(incoming ? link.from : link.to);
          if (!neighbor || neighbor.hidden) return [];
          return [{ link, neighbor }];
        });
        return (
          <div key={direction}>
            <strong>{incoming ? 'Входящие связи' : 'Исходящие связи'}</strong>
            {branches.length === 0 ? (
              <p>Связей нет.</p>
            ) : (
              <ul className="scheme-graph-list">
                {branches.map(({ link, neighbor }) => {
                  const stored = projectLinks.get(link.id);
                  const from = ports
                    .get(link.from)
                    ?.find((port) => port.direction === 'output' && (port.boundary || port.portId === stored?.FromPortId))?.label;
                  const to = ports.get(link.to)?.find((port) => port.direction === 'input' && (port.boundary || port.portId === stored?.ToPortId))?.label;
                  const labels = [from, to].filter(Boolean).join(' → ');
                  return (
                    <li key={link.id}>
                      <button type="button" onClick={() => onChoose(neighbor.id)}>
                        <strong>{neighbor.label}</strong>
                        <span>{[stored?.Description?.trim(), labels].filter(Boolean).join(' · ')}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
