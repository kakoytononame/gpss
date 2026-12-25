import type { Flow, StationItem } from './line';
import { manualRoute, startOf } from './routes';
import { destinations, pathLength } from './operatingRules';

function sampled(mean: number, exp?: boolean, spread = 0, stream = 1) {
  return exp
    ? '(Exponential(' + stream + ',0,' + mean + '))'
    : spread
      ? '(Uniform(' + stream + ',' + (mean - spread) + ',' + (mean + spread) + '))'
      : String(mean);
}

function serviceCode(item: StationItem, shared: StationItem[], capacity: number) {
  const s = item.station,
    n = s.order,
    p = s.policy ?? {};
  const blocks: string[] = [];
  const controllers: string[] = [];
  const queue = 'LINE' + n;
  const order =
    p.discipline === 'Lifo'
      ? 'LIFO'
      : p.discipline === 'Priority'
        ? 'PR'
        : p.discipline === 'Random'
          ? 'SortKey'
          : p.discipline === 'ShortestJob'
            ? 'Svc'
            : 'FIFO';
  // Резервируем место до UNLINK. Иначе поступление в тот же момент
  // может занять канал и отправить разбуженную заявку в хвост без таймера.
  let serial = 0;
  function wake(stage: StationItem) {
    const target = stage.station.order,
      rules = stage.station.policy;
    const skip = 'NEXT' + n + 'X' + ++serial;
    const code = ['TEST G CH$LINE' + target + ',0,' + skip];
    if (rules?.shift) code.push('TEST E Q$REST' + target + ',0,' + skip);
    if (rules?.failure) code.push('TEST E Q$DOWN' + target + ',0,' + skip);
    code.push('TEST L (Q$BUSY' + target + '+X$Held' + target + '),' + stage.station.channels + ',' + skip);
    if (rules?.pool) code.push('TEST L (Q$PARK+X$FleetHeld),' + capacity + ',' + skip, 'SAVEVALUE FleetHeld+,1');
    code.push(
      'SAVEVALUE Held' + target + '+,' + (rules?.assist ? stage.station.channels : 1),
      'UNLINK LINE' + target + ',READY' + target + ',1',
      skip + ' TEST E 1,1',
    );
    return code;
  }
  for (const [off, on, flag] of [
    [p.shift, p.rest, 'REST'],
    [p.failure, p.repair, 'DOWN'],
  ] as const) {
    if (off && on)
      controllers.push(
        'GENERATE ,,0,1,100',
        flag + n + 'LOOP ADVANCE ' + off,
        'QUEUE ' + flag + n,
        'ADVANCE ' + on,
        'DEPART ' + flag + n,
        ...wake(item),
        'TRANSFER ,' + flag + n + 'LOOP',
      );
  }
  blocks.push('STEP' + n + ' PRIORITY ' + (p.discipline === 'Priority' ? 'P$Rank' : '0'));
  if (s.noWait || s.limit) blocks.push('BUFFER');
  if (s.limit) blocks.push('TEST L Q$WAIT' + n + ',' + s.limit + ',FULL' + n);
  if (p.discipline === 'Random') blocks.push('ASSIGN SortKey,(Uniform(1,0,1))');
  if (p.patience) blocks.push('SAVEVALUE Serial+,1', 'ASSIGN Ticket,X$Serial');
  blocks.push('ASSIGN Svc,' + sampled(s.duration, s.exponential, s.spread), 'QUEUE WAIT' + n);
  const checks = [['SERVER', '(Q$BUSY' + n + '+X$Held' + n + '),' + s.channels]];
  if (p.pool) checks.unshift(['POOL', '(Q$PARK+X$FleetHeld),' + capacity]);
  if (p.shift) checks.unshift(['SHIFT', 'Q$REST' + n + ',1']);
  if (p.failure) checks.unshift(['REPAIR', 'Q$DOWN' + n + ',1']);
  checks.forEach(([cause, test]) => blocks.push('TEST L ' + test + ',HOLD' + cause + n));
  if (!s.noWait) blocks.push('TEST E CH$' + queue + ',0,HOLDSERVER' + n);
  blocks.push('TRANSFER ,STARTWORK' + n, 'READY' + n + ' SAVEVALUE Held' + n + '-,' + (p.assist ? s.channels : 1));
  if (p.pool) blocks.push('SAVEVALUE FleetHeld-,1');
  blocks.push('STARTWORK' + n + ' TEST E 1,1');
  if (p.assist) blocks.push('ASSIGN Team,' + s.channels);
  const units = p.assist ? ',P$Team' : '';
  blocks.push('ENTER UNIT' + n + units, 'DEPART WAIT' + n);
  if (p.pool) blocks.push('ENTER FLEET', 'QUEUE PARK');
  blocks.push('QUEUE BUSY' + n + units);
  if (!p.assist && s.channels > 1) blocks.push('TEST L Q$BUSY' + n + ',' + s.channels + ',WORK' + n, ...wake(item));
  blocks.push('WORK' + n + ' ADVANCE ' + (p.assist ? '(P$Svc/P$Team)' : 'P$Svc'), 'DEPART BUSY' + n + units, 'LEAVE UNIT' + n + units);
  if (p.pool) blocks.push('DEPART PARK', 'LEAVE FLEET', ...shared.filter((stage) => stage.id !== item.id).flatMap(wake), ...wake(item));
  else blocks.push(...wake(item));
  blocks.push('PRIORITY 0', 'TRANSFER ,SEND' + n);
  checks.forEach(([cause]) => blocks.push('HOLD' + cause + n + ' QUEUE BLOCK' + cause + n, 'TRANSFER ,' + (s.noWait ? 'DENY' : 'LINEUP') + n));
  if (!s.noWait) {
    if (p.patience) {
      blocks.push(
        'LINEUP' + n + ' SPLIT 1,TIMER' + n,
        'LINK ' + queue + ',' + order,
        'TIMER' + n + ' ADVANCE ' + p.patience,
        'UNLINK ' + queue + ',LATE' + n + ',1,Ticket',
        'TERMINATE',
        'LATE' + n + ' DEPART WAIT' + n,
        'QUEUE TIMEOUT' + n,
        'TRANSFER ,LOST' + n,
      );
    } else blocks.push('LINEUP' + n + ' LINK ' + queue + ',' + order);
  } else blocks.push('DENY' + n + ' DEPART WAIT' + n, 'TRANSFER ,LOST' + n);
  if (s.limit) blocks.push('FULL' + n + ' QUEUE FULLQ' + n);
  if (s.limit || s.noWait || p.patience) blocks.push('LOST' + n + ' QUEUE LOSS' + n, 'TRANSFER P,Finish');
  return { blocks, controllers };
}

export function networkText(route: StationItem[], flow: Flow, formatFraction: (weight: number, total: number) => string) {
  const manual = manualRoute(route);
  const first = startOf(route)!;
  const shared = route.filter((i) => i.station.policy?.pool);
  const defs: string[] = shared.length ? ['FLEET STORAGE ' + (flow.resources ?? 1)] : [];
  const main: string[] = [],
    controllers: string[] = [];
  const lookup = new Map(route.map((i) => [i.id, i.station.order]));
  const classes = flow.streams?.length
    ? flow.streams
    : [{ entry: first.id, interval: flow.interval, priority: 0, population: 0, exponential: flow.exponential }];
  const seed = flow.seed ?? 1000040;
  classes.forEach((source, index) => {
    const n = index + 1;
    const delay = sampled(source.interval, source.exponential, flow.streams?.length ? 0 : flow.spread, n + 1);
    main.push(
      source.population ? 'GENERATE ,,0,' + source.population : 'GENERATE ' + delay + ',,,' + (flow.streams?.length ? 10000 : (flow.batch ?? 10000)),
      'ASSIGN Rank,' + source.priority,
      'ASSIGN Finish,RETURN' + n,
    );
    if (source.population) main.push('THINK' + n + ' ADVANCE ' + delay);
    main.push('QUEUE STREAM' + n);
    if (first.inlet !== undefined && source.entry === first.id) main.push('QUEUE INPUT');
    main.push('TRANSFER ,STEP' + lookup.get(source.entry), 'RETURN' + n + ' PRIORITY 0', source.population ? 'TRANSFER ,THINK' + n : 'TERMINATE');
  });
  route.forEach((item, index) => {
    const s = item.station,
      n = s.order,
      p = s.policy ?? {};
    defs.push('UNIT' + n + ' STORAGE ' + s.channels);
    if (p.vehicles) defs.push('TRUCK' + n + ' STORAGE ' + p.vehicles);
    const service = serviceCode(item, shared, flow.resources ?? 1);
    main.push(...service.blocks);
    controllers.push(...service.controllers);
    const edges = manual ? (item.links ?? []) : route[index + 1] ? [{ to: route[index + 1].id, weight: 1, output: false }] : [];
    const leg = (k: number) => 'LEG' + n + 'X' + (k + 1);
    const choices: string[] = [];
    if (p.shortest) {
      edges.forEach((edge, k) => {
        const target = lookup.get(edge.to)!;
        const length = 'Q$WAIT' + target;
        if (k) choices.push('TEST L ' + length + ',P$Best,SKIP' + n + 'X' + k);
        choices.push('ASSIGN Best,' + length, 'ASSIGN Goal,' + leg(k));
        if (k) choices.push('SKIP' + n + 'X' + k + ' TEST E 1,1');
      });
      choices.push('TRANSFER P,Goal');
    } else {
      let total = edges.reduce((sum, e) => sum + e.weight, 0);
      edges.slice(0, -1).forEach((edge, k) => {
        choices.push('TRANSFER ' + formatFraction(edge.weight, total) + ',,' + leg(k));
        total -= edge.weight;
      });
      choices.push('TRANSFER ,' + leg(Math.max(0, edges.length - 1)));
    }
    choices[0] = 'SEND' + n + ' ' + choices[0];
    main.push(...choices);
    const targets = destinations(item, route);
    for (let k = 0; k < Math.max(edges.length, 1); k++) {
      const edge = edges[k];
      const lines: string[] = [];
      if (p.vehicles) lines.push('QUEUE DOCK' + n, 'ENTER TRUCK' + n, 'DEPART DOCK' + n);
      if (p.speed || s.transfer) {
        const duration = p.speed ? (pathLength([item, ...(p.points ?? []), targets[k]!]) / p.speed).toFixed(8) : sampled(s.transfer!, false, s.transferSpread);
        lines.push('QUEUE PATH' + n + 'X' + (k + 1), 'QUEUE MOVE' + n, 'ADVANCE ' + duration, 'DEPART MOVE' + n, 'DEPART PATH' + n + 'X' + (k + 1));
      }
      if (p.vehicles) lines.push('LEAVE TRUCK' + n);
      lines.push('QUEUE DONE' + n);
      if (edge?.output) lines.push('QUEUE OUT' + edge.to);
      lines.push(edge && !edge.output ? 'TRANSFER ,STEP' + lookup.get(edge.to) : 'TRANSFER P,Finish');
      lines[0] = leg(k) + ' ' + lines[0];
      main.push(...lines);
    }
  });
  const seeds = Array.from({ length: classes.length + 1 }, (_, i) => ((seed - 1 + 7919 * i) % 2147483646) + 1);
  return [...defs, ...main, ...controllers, 'GENERATE ' + (flow.horizon + (flow.warmUp ?? 0)), 'TERMINATE 1', 'RMULT ' + seeds.join(','), 'START 1'].join('\n');
}
