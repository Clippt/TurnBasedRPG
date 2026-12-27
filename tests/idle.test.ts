import { expect, it } from 'vitest';
import { IDLE_PERIOD, idleOffset } from '../src/idle';

const times = Array.from({ length: 24 }, (_, i) => (i * IDLE_PERIOD) / 24);

it('keeps the feet planted', () => {
  for (const t of times) {
    for (const x of [320, 420, 560]) {
      const { dx, dy } = idleOffset(x, 900, t);
      expect(Math.hypot(dx, dy)).toBeLessThan(0.5);
    }
  }
});

it('moves the head enough to see, and loops without a jump', () => {
  const head = times.map((t) => idleOffset(430, 100, t).dy);
  expect(Math.max(...head) - Math.min(...head)).toBeGreaterThan(30);
  expect(idleOffset(430, 100, IDLE_PERIOD).dy).toBeCloseTo(idleOffset(430, 100, 0).dy);
});
