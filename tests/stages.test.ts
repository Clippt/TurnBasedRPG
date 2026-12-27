import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { STAGES, stageLabel } from '../src/stages';

it('labels stages as in the design', () => {
  expect(STAGES.map(stageLabel)).toEqual([
    'Stage 1:\nFire Forest',
    'Stage 2:\nWind Valley',
    'Stage 3:\nEarth Palace\n(BOSS)',
  ]);
});

it('has a card image for every stage', () => {
  for (const { card } of STAGES) expect(existsSync(`public/assets/${card}.webp`), card).toBe(true);
});
