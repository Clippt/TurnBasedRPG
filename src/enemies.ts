import type { Element, Stats } from './heroes';

export interface Enemy {
  name: string;
  element: Element;
  boss?: true;
  /** First values, tuned so a new Dorran can win the first two stages. */
  base: Stats;
}

/** The three knights use recoloured boss art until they have their own. */
export const ENEMIES = {
  'flame-knight': { name: 'Flame Knight', element: 'Fire', base: { hp: 240, attack: 95, defense: 40 } },
  'gale-knight': { name: 'Gale Knight', element: 'Wind', base: { hp: 220, attack: 80, defense: 35 } },
  'stone-knight': { name: 'Stone Knight', element: 'Earth', base: { hp: 280, attack: 90, defense: 60 } },
  malakar: { name: 'Malakar the Desolate', element: 'Fire', boss: true, base: { hp: 1900, attack: 150, defense: 60 } },
} as const satisfies Record<string, Enemy>;

/** Also the name of the enemy's picture: battle-<id>. */
export type EnemyId = keyof typeof ENEMIES;
