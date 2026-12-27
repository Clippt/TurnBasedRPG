import type { EnemyId } from './enemies';

export interface Stage {
  id: number;
  name: string;
  boss?: string;
  /** Texture key of the finished card; the image is public/assets/<card>.webp */
  card: string;
  difficulty: 'Normal' | 'Hard';
  energy: number;
  exp: number;
  coins: number;
  /** Enemies in each wave, front to back. */
  waves: readonly (readonly EnemyId[])[];
}

export const CHAPTER = 'Chapter 1: Journey to the Earth Palace';
/** Shorter, for the top bar on Home. */
export const CHAPTER_SHORT = ['Chapter 1:', 'The Earth Palace'] as const;

export const STAGES: readonly Stage[] = [
  { id: 1, name: 'Fire Forest', card: 'stage-1', difficulty: 'Normal', energy: 5, exp: 100, coins: 250, waves: [['flame-knight'], ['flame-knight', 'flame-knight']] },
  { id: 2, name: 'Wind Valley', card: 'stage-2', difficulty: 'Normal', energy: 5, exp: 120, coins: 300, waves: [['gale-knight'], ['gale-knight', 'gale-knight'], ['gale-knight', 'gale-knight']] },
  {
    id: 3,
    name: 'Earth Palace',
    boss: 'Malakar the Desolate',
    card: 'stage-3',
    difficulty: 'Hard',
    energy: 5,
    exp: 200,
    coins: 500,
    waves: [['stone-knight'], ['stone-knight', 'stone-knight'], ['malakar']],
  },
];

/** The first stage that is not cleared yet, or the last one when all are. */
export function nextStage(stars: Readonly<Record<number, number>>): Stage | undefined {
  return STAGES.find(({ id }) => !(id in stars)) ?? STAGES.at(-1);
}

export function progressLabel(cleared: number, total: number): [string, string] {
  const left = total - cleared;
  const rest = left === 0 ? 'Chapter Complete' : `${left} ${left === 1 ? 'Stage' : 'Stages'} Remaining`;
  return ['Chapter Progress: ', `${cleared}/${total} Clear • ${rest}`];
}
