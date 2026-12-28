export interface Stats {
  hp: number;
  attack: number;
  defense: number;
}

export const ELEMENTS = ['Fire', 'Water', 'Wind', 'Earth'] as const;
export type Element = (typeof ELEMENTS)[number];

/** What a Burst does in battle. `burst` describes it in words. */
export interface BurstEffect {
  /** Damage compared with a normal attack. For a Burst on the team, the share of their full HP that each hero gets back. */
  power: number;
  /** One enemy, every enemy, or the hero's own team, which is healed. */
  targets: 'one' | 'all' | 'team';
  /** Enemy turns during which the whole team takes less damage. */
  shieldTurns?: number;
  /** Turns during which the whole team hits harder, counting the one the Burst is used in. */
  attackTurns?: number;
}

export interface Hero {
  name: string;
  element: Element;
  role: 'Tank' | 'Striker' | 'Healer' | 'Support';
  burst: string;
  burstEffect: BurstEffect;
  /** What the hero holds while standing. A sword and shield swing a little, the others stay still. */
  gear: 'sword and shield' | 'staff' | 'bow';
  /** Height in pixels of public/assets/<id>.webp. It is 800 wide with the feet at the bottom. */
  artHeight: number;
  /** Stats at level 1. First values, to be tuned once battles can be played. */
  base: Stats;
}

/** Also the start of each hero's picture names: <id>, card-<id>, portrait-<id> and tall-<id>. */
export type HeroId = 'dorran' | 'eldrin' | 'clair' | 'pica';

export const HEROES: Readonly<Record<HeroId, Hero>> = {
  dorran: {
    name: 'Dorran',
    element: 'Earth',
    role: 'Tank',
    burst: 'Heavy hit on one enemy, then reduces damage to the team.',
    burstEffect: { power: 3.5, targets: 'one', shieldTurns: 2 },
    gear: 'sword and shield',
    artHeight: 920,
    base: { hp: 1000, attack: 100, defense: 150 },
  },
  eldrin: {
    name: 'Eldrin',
    element: 'Water',
    role: 'Striker',
    burst: 'Rushing water slash that hits all enemies hard.',
    burstEffect: { power: 2.2, targets: 'all' },
    gear: 'sword and shield',
    artHeight: 976,
    base: { hp: 750, attack: 180, defense: 80 },
  },
  clair: {
    name: 'Clair',
    element: 'Water',
    role: 'Healer',
    burst: 'Healing light that restores HP to the whole team.',
    burstEffect: { power: 0.4, targets: 'team' },
    gear: 'staff',
    artHeight: 960,
    base: { hp: 800, attack: 90, defense: 100 },
  },
  pica: {
    name: 'Pica',
    element: 'Wind',
    role: 'Support',
    burst: "Raises the team's attack, then shoots wind arrows at all enemies.",
    burstEffect: { power: 1.2, targets: 'all', attackTurns: 2 },
    gear: 'bow',
    artHeight: 900,
    base: { hp: 700, attack: 130, defense: 85 },
  },
};

/** Every hero the player owns, in the order of the hero list. */
export const HERO_IDS: readonly HeroId[] = ['dorran', 'eldrin', 'clair', 'pica'];

/** The owned heroes of one element, or all of them. */
export function heroesOf(element?: Element): HeroId[] {
  return HERO_IDS.filter((id) => !element || HEROES[id].element === element);
}

/** A full stat bar on the Hero page. */
export const STAT_BAR_MAX: Stats = { hp: 1500, attack: 250, defense: 200 };

/** What a hero has gained so far. Battles will raise this; every hero starts here. */
export const NEW_HERO = { level: 1, exp: 0, nextLevelExp: 100 };

/** Texture key of the round element icon. */
export function elementIcon(hero: { element: Element }): string {
  return `element-${hero.element.toLowerCase()}`;
}
