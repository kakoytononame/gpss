import { getGpssBlockIconShape, type GpssBlockIconShape } from '../../lib/gpssBlockShapes';

interface GpssBlockIconProps {
  operation: string;
  className?: string;
}

const iconPaths: Record<GpssBlockIconShape, string> = {
  // Transaction creation and completion.
  generate: 'M6 4v12M2 8l8 4M2 12l8-4M13 10h8m-3-3 3 3-3 3',
  split: 'M3 12h6l6-6h6m-3-3 3 3-3 3M9 12l6 6h6m-3-3 3 3-3 3',
  terminate: 'M3 12h6m-3-3 3 3-3 3M12 6h9v12h-9z',

  // Transaction attributes and selection.
  adopt: 'M12 3v6m-3-3 3 3 3-3M5 11h14v9H5zM9 15h6',
  assign: 'M4 5h16v14H4zM7 12h9m-3-3 3 3-3 3',
  count: 'M4 5v14m5-14v14m5-14v14m5-14v14M2 16l20-8',
  index: 'M4 4h16M4 9h10M4 14h10M4 19h16m-3-10 3 3-3 3',
  mark: 'M6 21V3m0 1h13l-4 4 4 4H6',
  priority: 'M5 18l7-7 7 7M5 11l7-7 7 7',
  select: 'M3 5h8M3 12h8M3 19h8m3-7 3 3 5-6',

  // Joining and synchronizing transactions.
  assemble: 'M4 4v3l8 7 8-7V4M12 14v7m-3-3 3 3 3-3',
  gather: 'M4 4v3l4 4v9M20 4v3l-4 4v9M8 13h8',
  match: 'M3 6h6v12H3zM15 6h6v12h-6zM9 12h6',

  // Timing and control flow.
  advance: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 6v6l4 2',
  buffer: 'M4 5h16M4 19h16M9 9v6m6-6v6',
  displace: 'M3 7h8m-3-3 3 3-3 3M11 7l4 10h6m-3-3 3 3-3 3',
  gate: 'M5 4v16M11 4v4m0 8v4m-8-8h18m-3-3 3 3-3 3',
  loop: 'M18 7H8a5 5 0 0 0 0 10h9m-3-3 3 3-3 3m1-16 3 3-3 3',
  test: 'M12 3l9 9-9 9-9-9zM8 12h8',
  transfer: 'M3 7h18m-3-3 3 3-3 3M10 7v9h8m-3-3 3 3-3 3',
  logic: 'M6 8h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8zM14 12h4',
  execute: 'M4 5h16v14H4zM10 9l5 3-5 3z',

  // Calculations and transaction tracing.
  plus: 'M5 4h14v16H5zM8 8h8m-7 7h6m-3-3v6',
  trace: 'M3 14h4l3-7 4 10 3-5h4',
  untrace: 'M3 14h4l3-7m4 10 3-5h4M5 4l14 16',

  // Queue and user-list operations.
  queue: 'M4 6h16M8 10h12m-16 7h12m-3-3 3 3-3 3',
  depart: 'M4 6h16M8 10h12m-4 7H4m3-3-3 3 3 3',
  link: 'M11 8l2-2a4 4 0 0 1 6 6l-2 2m-4 2-2 2a4 4 0 0 1-6-6l2-2m2 5 6-6',
  unlink: 'M13 5l1-1a4 4 0 0 1 6 6l-1 1m-8 8-1 1a4 4 0 0 1-6-6l1-1M4 4l16 16',

  // Storage uses a wide container. Availability uses a check or a cross.
  enter: 'M3 13v7h18v-7M12 3v13m-4-4 4 4 4-4',
  leave: 'M3 13v7h18v-7M12 16V3m-4 4 4-4 4 4',
  savail: 'M3 13v7h18v-7M7 8l3 3 7-7',
  sunavail: 'M3 13v7h18v-7M9 4l6 6m0-6-6 6',

  // Facility operations use a compact resource box beneath the action.
  favail: 'M7 13h10v7H7zM9 7l2 2 4-5',
  funavail: 'M7 13h10v7H7zM9 4l6 5m0-5-6 5',
  preempt: 'M7 13h10v7H7zM13 2l-4 4h6l-4 4',
  release: 'M7 13h10v7H7zM12 10V3m-3 3 3-3 3 3',
  return: 'M7 13h10v7H7zM19 4h-5a4 4 0 0 0-4 4v2m-3-3 3 3 3-3',
  seize: 'M7 13h10v7H7zM12 3v7m-3-3 3 3 3-3',

  // Single cells, matrices, and statistical tables.
  savevalue: 'M5 11h14v9H5zM12 3v13m-3-3 3 3 3-3',
  msavevalue: 'M4 10h16v10H4zM4 15h16m-8-5v10M12 3v4m-3-3 3 3 3-3',
  tabulate: 'M4 4h16v16H4zM8 16v-3m4 3V8m4 8v-5',

  // Stacked records identify the group operations.
  alter: 'M3 7h9M3 12h6M3 17h6m5 1 1-4 4-4 3 3-4 4z',
  examine: 'M3 7h9M3 12h6M3 17h6m10-2 3 3m-2-6a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  join: 'M3 7h9M3 12h9M3 17h9m3-5h7m-3.5-3.5v7',
  remove: 'M3 7h9M3 12h9M3 17h9m3-5h7',
  scan: 'M3 7h8M3 12h8M3 17h8m4-11h5v12h-5m0-6h5',

  // File operations share the folded document outline.
  close: 'M12 20H4V4h8l4 4v3m-4-7v4h4m-3 6 7 6m0-6-7 6',
  open: 'M12 20H4V4h8l4 4v3m-4-7v4h4m-3 9h8m-4-4v8',
  read: 'M12 20H4V4h8l4 4v3m-4-7v4h4m5 8h-8m3-3-3 3 3 3',
  seek: 'M12 20H4V4h8l4 4v3m-4-7v4h4m4 10 2 2m-1-5a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  write: 'M12 20H4V4h8l4 4v3m-4-7v4h4m-3 8h8m-3-3 3 3-3 3',

  rect: 'M4 6h16v12H4z',
};

export function GpssBlockIcon({ operation, className }: GpssBlockIconProps) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={iconPaths[getGpssBlockIconShape(operation)]} />
    </svg>
  );
}
