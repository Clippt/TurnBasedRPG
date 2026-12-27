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
}

export const CHAPTER = 'Chapter 1: Journey to the Earth Palace';

export const STAGES: readonly Stage[] = [
  { id: 1, name: 'Fire Forest', card: 'stage-1', difficulty: 'Normal', energy: 5, exp: 100, coins: 250 },
  { id: 2, name: 'Wind Valley', card: 'stage-2', difficulty: 'Normal', energy: 5, exp: 120, coins: 300 },
  {
    id: 3,
    name: 'Earth Palace',
    boss: 'Malakar the Desolate',
    card: 'stage-3',
    difficulty: 'Hard',
    energy: 5,
    exp: 200,
    coins: 500,
  },
];

export function progressLabel(cleared: number, total: number): [string, string] {
  const left = total - cleared;
  const rest = left === 0 ? 'Chapter Complete' : `${left} ${left === 1 ? 'Stage' : 'Stages'} Remaining`;
  return ['Chapter Progress: ', `${cleared}/${total} Clear • ${rest}`];
}
