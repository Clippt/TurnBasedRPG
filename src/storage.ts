/** Used when the browser blocks storage, so saves still last until the page closes. */
const inMemory = new Map<string, string>();

export function readSave(key: string): string | null {
  try {
    return localStorage.getItem(key) ?? inMemory.get(key) ?? null;
  } catch {
    return inMemory.get(key) ?? null;
  }
}

export function writeSave(key: string, value: string): void {
  inMemory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage is blocked or full; the copy in memory is enough for this visit.
  }
}
