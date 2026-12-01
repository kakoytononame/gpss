import type { GeneratedNodeMetric } from '../../../shared/types/project';

// Cashiers and the seating queue in the bundled canteen.gpss example.
export const CANTEEN_METRICS: GeneratedNodeMetric[] = [];
for (let index = 1; index <= 5; index++) {
  const nodeId = `cashier-${index}`;
  CANTEEN_METRICS.push(
    { NodeId: nodeId, SchemePath: [], Kind: 'facility', Entity: `KASSA${index}`, Source: `KASSA${index}` },
    { NodeId: nodeId, SchemePath: [], Kind: 'queue', Entity: `BUF${index}`, Source: `BUF${index}` },
  );
}
CANTEEN_METRICS.push({ NodeId: 'free-seat', SchemePath: [], Kind: 'queue', Entity: 'STOL_Q', Source: 'STOL_Q' });
