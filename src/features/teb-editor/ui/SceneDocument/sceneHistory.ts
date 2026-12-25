import type { SceneItem } from './catalog';
import { flowProblem, validStation, type Flow } from './line';

export interface SceneDraft {
  scenario?: symbol;
  items: SceneItem[];
  flow: Flow;
}
interface History {
  past: SceneDraft[];
  current: SceneDraft;
  future: SceneDraft[];
  drag?: number;
}
type Edit = { type: 'change'; apply: (current: SceneDraft) => SceneDraft; drag?: number } | { type: 'undo' | 'redo' | 'drop' };
export function initialHistory(current: SceneDraft): History {
  return { past: [], current, future: [] };
}
export function editHistory(history: History, edit: Edit): History {
  const { past, current, future } = history;
  if (edit.type === 'drop') return history.drag === undefined ? history : { past, current, future };
  const valid = !flowProblem(current.flow) && current.items.every((item) => !item.station || validStation(item.station));
  if (edit.type === 'undo')
    return past.length ? { past: past.slice(0, -1), current: past[past.length - 1], future: valid ? [current, ...future] : future } : history;
  if (edit.type === 'redo') return future.length ? { past: [...past, current], current: future[0], future: future.slice(1) } : history;
  if (edit.type !== 'change') return history;
  const next = edit.apply(current);
  if (next.items === current.items && next.flow === current.flow) return history;
  const merge = edit.drag !== undefined && history.drag === edit.drag;
  return { past: merge || !valid ? past : [...past.slice(-49), current], current: next, future: [], drag: edit.drag };
}
