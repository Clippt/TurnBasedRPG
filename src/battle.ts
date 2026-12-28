import { ENEMIES, type EnemyId } from './enemies';
import { HEROES, type Element, type HeroId } from './heroes';
import type { Stage } from './stages';
import type { Team } from './team';

/** The battle rules, without any drawing, so they can be tested on their own. */

export const FULL_BURST = 100;
/** Hits by two heroes on the same enemy within this many milliseconds make a spark. */
export const SPARK_WINDOW = 55;
/** The boss prepares its big attack after this many normal turns. */
export const BOSS_PREPARES_AFTER = 2;
/** An attack is split into this many hits. */
export const HITS = 3;

const CRITICAL_CHANCE = 0.1;
const CRITICAL = 1.5;
const SPARK = 1.5;
const STRONG = 1.5;
const WEAK = 0.75;
const GUARD = 0.4;
const SHIELD = 0.6;
const ATTACK_UP = 1.3;
const BIG_ATTACK = 2.2;
/** Auto heals once a living hero is below this share of full HP. */
const HURT = 0.7;
const GAUGE = { attack: 34, spark: 5, guard: 15, struck: 10 };

const BEATS: Readonly<Record<Element, Element>> = { Fire: 'Wind', Wind: 'Earth', Earth: 'Water', Water: 'Fire' };

export type Action = 'attack' | 'burst' | 'guard';

interface Fighter {
  element: Element;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
}

export interface HeroFighter extends Fighter {
  id: HeroId;
  gauge: number;
  /** Has used this turn's action. */
  acted: boolean;
  guarding: boolean;
}

export interface EnemyFighter extends Fighter {
  id: EnemyId;
  /** Will use the big attack next turn. The player sees a warning. */
  preparing: boolean;
  normalTurns: number;
  /** When each hero last hit, to find sparks. */
  lastHits: Map<HeroId, number>;
}

export interface Hit {
  damage: number;
  critical: boolean;
  spark: boolean;
  defeated: boolean;
}

export interface EnemyTurn {
  big: boolean;
  hits: { hero: HeroFighter; damage: number; defeated: boolean }[];
}

export function elementBonus(attacker: Element, defender: Element): number {
  if (BEATS[attacker] === defender) return STRONG;
  return BEATS[defender] === attacker ? WEAK : 1;
}

function baseDamage(attacker: Fighter, defender: Fighter): number {
  return attacker.attack * elementBonus(attacker.element, defender.element) * (100 / (100 + defender.defense));
}

export class Battle {
  readonly heroes: HeroFighter[];
  enemies: EnemyFighter[] = [];
  /** Counts from 0. */
  wave = 0;
  /** Enemy turns left with less damage to the team. */
  shieldTurns = 0;
  /** Turns left with more damage from the team. */
  attackTurns = 0;

  constructor(
    readonly stage: Stage,
    team: Team,
    private readonly random: () => number = Math.random,
  ) {
    this.heroes = team.map((id) => {
      const { element, base } = HEROES[id];
      return { id, element, ...base, maxHp: base.hp, gauge: 0, acted: false, guarding: false };
    });
    this.fillWave();
  }

  private fillWave(): void {
    this.enemies = (this.stage.waves[this.wave] ?? []).map((id) => {
      const { element, base } = ENEMIES[id];
      return { id, element, ...base, maxHp: base.hp, preparing: false, normalTurns: 0, lastHits: new Map() };
    });
  }

  get livingHeroes(): HeroFighter[] {
    return this.heroes.filter(({ hp }) => hp > 0);
  }

  get livingEnemies(): EnemyFighter[] {
    return this.enemies.filter(({ hp }) => hp > 0);
  }

  get waveCleared(): boolean {
    return this.livingEnemies.length === 0;
  }

  get outcome(): 'victory' | 'defeat' | undefined {
    if (this.livingHeroes.length === 0) return 'defeat';
    return this.waveCleared && this.wave === this.stage.waves.length - 1 ? 'victory' : undefined;
  }

  get heroesDone(): boolean {
    return this.livingHeroes.every(({ acted }) => acted);
  }

  canAct(hero: HeroFighter, action: Action): boolean {
    if (hero.hp <= 0 || hero.acted || this.waveCleared) return false;
    return action !== 'burst' || hero.gauge >= FULL_BURST;
  }

  /** Uses the hero's action for this turn. Attacks and bursts then land through `hit`. */
  act(hero: HeroFighter, action: Action): boolean {
    if (!this.canAct(hero, action)) return false;
    hero.acted = true;
    if (action === 'attack') this.charge(hero, GAUGE.attack);
    if (action === 'guard') {
      hero.guarding = true;
      this.charge(hero, GAUGE.guard);
    }
    if (action === 'burst') {
      hero.gauge = 0;
      const { shieldTurns = 0, attackTurns = 0 } = HEROES[hero.id].burstEffect;
      this.shieldTurns = Math.max(this.shieldTurns, shieldTurns);
      this.attackTurns = Math.max(this.attackTurns, attackTurns);
    }
    return true;
  }

  /** One of the HITS of an attack or burst reaches an enemy at `time` milliseconds. Nothing happens if it is already down. */
  hit(hero: HeroFighter, enemy: EnemyFighter, action: 'attack' | 'burst', time: number): Hit | undefined {
    if (enemy.hp <= 0) return undefined;
    const spark = [...enemy.lastHits].some(([id, at]) => id !== hero.id && Math.abs(time - at) <= SPARK_WINDOW);
    enemy.lastHits.set(hero.id, time);
    const critical = this.random() < CRITICAL_CHANCE;
    const power = action === 'burst' ? HEROES[hero.id].burstEffect.power : 1;
    const raised = this.attackTurns > 0 ? ATTACK_UP : 1;
    const spread = 0.95 + this.random() * 0.1;
    const amount = (baseDamage(hero, enemy) * power * raised * spread * (critical ? CRITICAL : 1) * (spark ? SPARK : 1)) / HITS;
    if (spark && action === 'attack') this.charge(hero, GAUGE.spark);
    const damage = this.wound(enemy, amount);
    return { damage, critical, spark, defeated: enemy.hp <= 0 };
  }

  /** A healing Burst reaches the team. Fallen heroes stay down. Returns what each hero got back. */
  heal(healer: HeroFighter): { hero: HeroFighter; amount: number }[] {
    const { power } = HEROES[healer.id].burstEffect;
    return this.livingHeroes.map((hero) => {
      const amount = Math.min(hero.maxHp - hero.hp, Math.round(hero.maxHp * power));
      hero.hp += amount;
      return { hero, amount };
    });
  }

  /** The enemy strikes one hero, or the whole team with its big attack. */
  strike(enemy: EnemyFighter): EnemyTurn {
    const big = enemy.preparing;
    enemy.preparing = false;
    enemy.normalTurns = big ? 0 : enemy.normalTurns + 1;
    if ('boss' in ENEMIES[enemy.id] && enemy.normalTurns >= BOSS_PREPARES_AFTER) enemy.preparing = true;

    const living = this.livingHeroes;
    const one = living[Math.floor(this.random() * living.length)];
    const hits = (big ? living : one ? [one] : []).map((hero) => {
      const cover = (hero.guarding ? GUARD : 1) * (this.shieldTurns > 0 ? SHIELD : 1);
      const damage = this.wound(hero, baseDamage(enemy, hero) * (big ? BIG_ATTACK : 1) * cover * (0.95 + this.random() * 0.1));
      this.charge(hero, GAUGE.struck);
      return { hero, damage, defeated: hero.hp <= 0 };
    });
    return { big, hits };
  }

  /** After every enemy has struck, the heroes can act again. */
  endEnemyTurn(): void {
    this.shieldTurns = Math.max(0, this.shieldTurns - 1);
    this.attackTurns = Math.max(0, this.attackTurns - 1);
    this.readyHeroes();
  }

  /** Brings in the next enemies. HP and Burst carry over. */
  nextWave(): void {
    this.wave += 1;
    this.fillWave();
    this.readyHeroes();
  }

  private readyHeroes(): void {
    for (const hero of this.heroes) Object.assign(hero, { acted: false, guarding: false });
  }

  private charge(hero: HeroFighter, amount: number): void {
    hero.gauge = Math.min(FULL_BURST, hero.gauge + amount);
  }

  private wound(fighter: Fighter, amount: number): number {
    const damage = Math.max(1, Math.round(amount));
    fighter.hp = Math.max(0, fighter.hp - damage);
    return damage;
  }
}

/** What Auto does: Burst when full (a healing Burst waits until someone is hurt), guard against a big attack, otherwise attack. */
export function autoAction(battle: Battle, hero: HeroFighter): Action {
  const useful = HEROES[hero.id].burstEffect.targets !== 'team' || battle.livingHeroes.some(({ hp, maxHp }) => hp < maxHp * HURT);
  if (hero.gauge >= FULL_BURST && useful) return 'burst';
  return battle.livingEnemies.some(({ preparing }) => preparing) ? 'guard' : 'attack';
}
