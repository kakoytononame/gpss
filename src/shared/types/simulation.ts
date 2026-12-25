/** Contracts of the GPSS simulation API (backend/GpssStudio.WebApi/Controllers/SimulationController.cs). */

export type SimulationRunState = 'idle' | 'paused' | 'completed' | 'error';

/** Transaction in the debugger "model state" window. */
export interface TransactionState {
  Number: number;
  Priority: number;
  AssemblySet: number;
  CurrentBlock: number;
  NextBlock: number;
  Chain: string;
  MoveTime: number | null;
  TransitTime: number;
  Parameters: Record<string, number>;
}

/** Stop condition: transaction number (0 = any), block number and its source line. */
export interface BreakpointInfo {
  Transaction: number;
  Block: number;
  Line: number;
}

export interface TranslationError {
  Line: number;
  Message: string;
}

export interface RandomSeed {
  Stream: number;
  Seed: number;
  Source: string;
}

export interface RandomSettings {
  Modulus: number;
  Multiplier: number;
  DefaultOffset: number;
  DefaultStride: number;
  Streams: RandomSeed[];
  Overrides: RandomSeed[];
}

export interface SimulationRunAction {
  Command: string | null;
  Expressions?: string[] | null;
}

export interface SimulationRunSettings {
  StartCounts: number[];
  Actions: SimulationRunAction[];
  Random: RandomSettings | null;
  ElapsedSeconds: number;
}

export interface SimulationReportSection {
  Id: string;
  Label: string;
  Columns: string[];
  Rows: string[][];
}

export interface ChartBar {
  Name: string;
  Value: number;
}

export interface ChartSeries {
  /** monitor: indicator sampled on a model time grid ("динамика показателей"). */
  Kind: 'queue' | 'storage' | 'monitor';
  Name: string;
  /** [time, value] pairs of a step function. */
  Points: Array<[number, number]>;
}

export interface SceneEvent {
  Time: number;
  Transaction: number;
  Block: number;
  Kind: 'queue' | 'block';
  Name: string;
  Delta: number;
}

export interface SceneTrace {
  Events: SceneEvent[];
  Truncated: boolean;
}

export interface TableHistogram {
  Name: string;
  Mean: number;
  StandardDeviation: number;
  Count: number;
  Bins: Array<{ Label: string; Frequency: number }>;
}

export interface SimulationCharts {
  TimeSeries: ChartSeries[];
  FacilityUtilization: ChartBar[];
  QueueAverageContent: ChartBar[];
  QueueAverageTime: ChartBar[];
  StorageUtilization: ChartBar[];
  BlockEntries: ChartBar[];
  Tables: TableHistogram[];
}

export interface SimulationReport {
  ModelName: string;
  CreatedAt: string;
  StartTime: number;
  EndTime: number;
  Sections: SimulationReportSection[];
  Charts: SimulationCharts;
}

export interface SimulationResult {
  SessionId: string | null;
  Success: boolean;
  State: SimulationRunState;
  Clock: number;
  TerminationCount: number;
  Errors: TranslationError[];
  RuntimeError: string | null;
  Journal: string[];
  Report: SimulationReport | null;
  /** Debugger data (missing in responses of older servers). */
  Transactions?: TransactionState[];
  Breakpoints?: BreakpointInfo[];
  BlockLines?: number[];
  StopReason?: string | null;
  RunSettings?: SimulationRunSettings | null;
  RunJournal?: string[] | null;
}

export interface ExampleModel {
  Id: string;
  Name: string;
  Text: string;
}
