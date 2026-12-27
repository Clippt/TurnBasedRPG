import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { stageSelectLayout } from '../src/layout';
import { STAGES, progressLabel } from '../src/stages';

it('describes chapter progress', () => {
  expect(progressLabel(2, 3).join('')).toBe('Chapter Progress: 2/3 Clear • 1 Stage Remaining');
  expect(progressLabel(0, 3)[1]).toBe('0/3 Clear • 3 Stages Remaining');
  expect(progressLabel(3, 3)[1]).toBe('3/3 Clear • Chapter Complete');
});

it('has a card image and a place on the page for every stage', () => {
  expect(stageSelectLayout(1400).cards).toHaveLength(STAGES.length);
  for (const { card } of STAGES) expect(existsSync(`public/assets/${card}.webp`), card).toBe(true);
});
