import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { stageSelectLayout } from '../src/layout';
import { STAGES, nextStage, progressLabel } from '../src/stages';

it('describes chapter progress', () => {
  expect(progressLabel(2, 3).join('')).toBe('Chapter Progress: 2/3 Clear • 1 Stage Remaining');
  expect(progressLabel(0, 3)[1]).toBe('0/3 Clear • 3 Stages Remaining');
  expect(progressLabel(3, 3)[1]).toBe('3/3 Clear • Chapter Complete');
});

it('has a card image and a place on the page for every stage', () => {
  expect(stageSelectLayout(1400).cards).toHaveLength(STAGES.length);
  for (const { card } of STAGES) expect(existsSync(`public/assets/${card}.webp`), card).toBe(true);
});

it('offers the first stage that is not cleared', () => {
  expect(nextStage(new Set())?.id).toBe(1);
  expect(nextStage(new Set([1]))?.id).toBe(2);
  expect(nextStage(new Set([1, 2, 3]))?.id).toBe(3);
});

it('has a picture for every enemy', () => {
  for (const id of new Set(STAGES.flatMap(({ waves }) => waves.flat()))) {
    expect(existsSync(`public/assets/battle-${id}.webp`), id).toBe(true);
  }
});
