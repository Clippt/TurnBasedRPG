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
  /** Height in pixels of public/assets/<id>.webp. It is 800 wide with the feet at the bottom. */
  artHeight: number;
  /** Stats at level 1. First values, to be tuned once battles can be played. */
  base: Stats;
}

/** Also the start of each hero's picture names: <id>, card-<id> and portrait-<id>. */
export type HeroId = 'dorran' | 'fire-striker';

export const HEROES: Readonly<Record<HeroId, Hero>> = {
  dorran: {
    name: 'Dorran',
    element: 'Earth',
    role: 'Tank',
    burst: 'Heavy hit on one enemy, then reduces damage to the team.',
    artHeight: 920,
    base: { hp: 1000, attack: 100, defense: 150 },
  },
  'fire-striker': {
    // Working name until the hero gets a real one. The id is saved in teams, so it can stay.
    name: 'Fire Striker',
    element: 'Fire',
    role: 'Striker',
    burst: 'Burning slash that hits all enemies hard.',
    artHeight: 976,
    base: { hp: 750, attack: 180, defense: 80 },
  },
};

/** Every hero the player owns, in the order of the hero list. */
export const HERO_IDS: readonly HeroId[] = ['dorran', 'fire-striker'];

/** A full stat bar on the Hero page. */
export const STAT_BAR_MAX: Stats = { hp: 1500, attack: 250, defense: 200 };

/** What a hero has gained so far. Battles will raise this; every hero starts here. */
export const NEW_HERO = { level: 1, exp: 0, nextLevelExp: 100 };

/** Texture key of the round element icon. */
export function elementIcon(hero: Hero): string {
  return `element-${hero.element.toLowerCase()}`;
}
