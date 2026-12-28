import { readSave, writeSave } from './storage';

export const MAX_ENERGY = 60;
/** One energy comes back after this many milliseconds. */
export const RECOVERY_TIME = 5 * 60_000;
const SAVE_KEY = 'turnbasedrpg.energy';

export interface Energy {
  amount: number;
  /** When the energy that is recovering now started to recover. Means nothing while full. */
  since: number;
}

/** Reads saved energy and adds what came back since then. A missing or broken save counts as full. */
export function parseEnergy(saved: string | null, now: number): Energy {
  const full = { amount: MAX_ENERGY, since: now };
  let value: Partial<Record<keyof Energy, unknown>> | null;
  try {
    value = JSON.parse(saved ?? 'null') as typeof value;
  } catch {
    return full;
  }
  const { amount, since } = value ?? {};
  if (!Number.isInteger(amount) || !Number.isFinite(since)) return full;
  // A clock that was set back must not stop the recovery.
  const start = Math.min(since as number, now);
  const recovered = Math.floor((now - start) / RECOVERY_TIME);
  const total = Math.max(0, amount as number) + recovered;
  return total >= MAX_ENERGY ? full : { amount: total, since: start + recovered * RECOVERY_TIME };
}

export function loadEnergy(now = Date.now()): Energy {
  return parseEnergy(readSave(SAVE_KEY), now);
}

/** Takes energy for a battle. Returns false, and takes nothing, when there is not enough. */
export function spendEnergy(cost: number, now = Date.now()): boolean {
  const { amount, since } = loadEnergy(now);
  if (amount < cost) return false;
  writeSave(SAVE_KEY, JSON.stringify({ amount: amount - cost, since } satisfies Energy));
  return true;
}

/** Time until the next energy, such as "4:05", or undefined while full. */
export function nextEnergyIn({ amount, since }: Energy, now = Date.now()): string | undefined {
  if (amount >= MAX_ENERGY) return undefined;
  const seconds = Math.ceil((since + RECOVERY_TIME - now) / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
