export interface Stats {
  hp: number;
  attack: number;
  defense: number;
}

export interface Hero {
  name: string;
  element: 'Fire' | 'Water' | 'Wind' | 'Earth';
  role: 'Tank' | 'Striker' | 'Healer' | 'Support';
  burst: string;
  /** Stats at level 1. First values, to be tuned once battles can be played. */
  base: Stats;
}

export const DORRAN: Hero = {
  name: 'Dorran',
  element: 'Earth',
  role: 'Tank',
  burst: 'Heavy hit on one enemy, then reduces damage to the team.',
  base: { hp: 1000, attack: 100, defense: 150 },
};

/** A full stat bar on the Hero page. */
export const STAT_BAR_MAX: Stats = { hp: 1500, attack: 250, defense: 200 };

/** What a hero has gained so far. Battles will raise this; every hero starts here. */
export const NEW_HERO = { level: 1, exp: 0, nextLevelExp: 100 };
