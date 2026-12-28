import { expect, it } from 'vitest';
import { IDLE_PERIOD, idleOffset } from '../src/idle';

const times = Array.from({ length: 24 }, (_, i) => (i * IDLE_PERIOD) / 24);

it('keeps the legs still', () => {
  for (const t of times) {
    for (let x = 260; x <= 620; x += 40) {
      for (let y = 600; y <= 920; y += 40) {
        const { dx, dy } = idleOffset(x, y, t);
        expect(Math.hypot(dx, dy)).toBeLessThan(0.01);
      }
    }
  }
});

it('moves the head enough to see, and loops without a jump', () => {
  const head = times.map((t) => idleOffset(430, 100, t).dy);
  expect(Math.max(...head) - Math.min(...head)).toBeGreaterThan(30);
  expect(idleOffset(430, 100, IDLE_PERIOD).dy).toBeCloseTo(idleOffset(430, 100, 0).dy);
});

it('keeps a staff still where it stands on the ground', () => {
  for (const t of times) {
    const { dx, dy } = idleOffset(200, 900, t, 'staff');
    expect(Math.hypot(dx, dy)).toBeLessThan(0.01);
  }
});
