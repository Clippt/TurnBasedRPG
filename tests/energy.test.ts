import { expect, it } from 'vitest';
import { MAX_ENERGY, RECOVERY_TIME, loadEnergy, nextEnergyIn, parseEnergy, spendEnergy } from '../src/energy';

const save = (amount: number, since: number) => JSON.stringify({ amount, since });

it('starts full, also when the save is broken', () => {
  for (const saved of [null, '', '{', '{}', '5', '[]', '{"amount":"9","since":0}', '{"amount":5}']) {
    expect(parseEnergy(saved, 1000).amount, String(saved)).toBe(MAX_ENERGY);
  }
});

it('recovers over time and stops at the maximum', () => {
  expect(parseEnergy(save(10, 0), RECOVERY_TIME - 1).amount).toBe(10);
  expect(parseEnergy(save(10, 0), RECOVERY_TIME * 2.5)).toEqual({ amount: 12, since: RECOVERY_TIME * 2 });
  expect(parseEnergy(save(10, 0), RECOVERY_TIME * 500).amount).toBe(MAX_ENERGY);
});

it('keeps recovering after the clock was set back', () => {
  expect(parseEnergy(save(10, 9_000_000), 1000)).toEqual({ amount: 10, since: 1000 });
});

it('spends energy until there is not enough', () => {
  for (let left = MAX_ENERGY - 5; left >= 0; left -= 5) {
    expect(spendEnergy(5, 1000)).toBe(true);
    expect(loadEnergy(1000).amount).toBe(left);
  }
  expect(spendEnergy(5, 1000)).toBe(false);
  expect(loadEnergy(1000).amount).toBe(0);
});

it('counts down to the next energy', () => {
  expect(nextEnergyIn({ amount: MAX_ENERGY, since: 0 }, 0)).toBeUndefined();
  expect(nextEnergyIn({ amount: 3, since: 0 }, 0)).toBe('5:00');
  expect(nextEnergyIn({ amount: 3, since: 0 }, RECOVERY_TIME - 5000)).toBe('0:05');
});
