import { expect, it } from 'vitest';
import { loadCleared, markCleared, parseCleared } from '../src/progress';

it('starts with nothing cleared when the save is missing or broken', () => {
  for (const saved of [null, '', '{', '{}', 'null', '3', '["1"]', '[99]']) expect([...parseCleared(saved)]).toEqual([]);
});

it('remembers each stage once', () => {
  markCleared(1);
  markCleared(3);
  markCleared(1);
  expect([...loadCleared()]).toEqual([1, 3]);
});
