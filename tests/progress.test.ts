import { expect, it } from 'vitest';
import { loadCleared, lockedBy, markCleared, parseCleared } from '../src/progress';

it('starts with nothing cleared when the save is missing or broken', () => {
  for (const saved of [null, '', '{', '{}', 'null', '3', '["1"]', '[99]']) expect([...parseCleared(saved)]).toEqual([]);
});

it('remembers each stage once', () => {
  markCleared(1);
  markCleared(3);
  markCleared(1);
  expect([...loadCleared()]).toEqual([1, 3]);
});

it('opens a stage only when every earlier stage is cleared', () => {
  const locks = (...cleared: number[]) => [1, 2, 3].map((id) => lockedBy(id, new Set(cleared))?.id);
  expect(locks()).toEqual([undefined, 1, 1]);
  expect(locks(1)).toEqual([undefined, undefined, 2]);
  expect(locks(1, 2)).toEqual([undefined, undefined, undefined]);
  expect(locks(3)).toEqual([undefined, 1, 1]);
});
