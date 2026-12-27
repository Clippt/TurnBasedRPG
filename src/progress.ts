import { STAGES, type Stage } from './stages';
import { readSave, writeSave } from './storage';

const SAVE_KEY = 'turnbasedrpg.cleared';

/** Ids of the stages that have been won. */
export type Cleared = ReadonlySet<number>;

/** Reads saved progress. Anything broken or unknown counts as not cleared. */
export function parseCleared(saved: string | null): Cleared {
  try {
    const value: unknown = JSON.parse(saved ?? '[]');
    return new Set(Array.isArray(value) ? STAGES.map(({ id }) => id).filter((id) => value.includes(id)) : []);
  } catch {
    return new Set();
  }
}

export function loadCleared(): Cleared {
  return parseCleared(readSave(SAVE_KEY));
}

export function markCleared(stageId: number): void {
  writeSave(SAVE_KEY, JSON.stringify([...new Set([...loadCleared(), stageId])]));
}

/** The earlier stage that must be won before this one opens, or undefined when it is open. */
export function lockedBy(stageId: number, cleared: Cleared): Stage | undefined {
  return STAGES.find(({ id }) => id < stageId && !cleared.has(id));
}
