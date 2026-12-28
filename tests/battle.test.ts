import { describe, expect, it } from 'vitest';
import { Battle, FULL_BURST, HITS, SPARK_WINDOW, autoAction, elementBonus, type EnemyFighter, type HeroFighter } from '../src/battle';
import { HEROES } from '../src/heroes';
import { STAGES, type Stage } from '../src/stages';
import type { Team } from '../src/team';

/** No critical hits and no spread. */
const steady = () => 0.5;
const stage = (id: number): Stage => STAGES.find((s) => s.id === id)!;
const start = (id: number, team: Team = ['dorran', 'eldrin'], random = steady) => {
  const battle = new Battle(stage(id), team, random);
  return { battle, hero: battle.heroes[0]!, other: battle.heroes[1]!, enemy: battle.enemies[0]! };
};

function autoTurn(battle: Battle): void {
  for (const hero of battle.livingHeroes) {
    const action = autoAction(battle, hero);
    const front = battle.livingEnemies[0];
    if (!front || !battle.act(hero, action) || action === 'guard') continue;
    if (action === 'burst' && HEROES[hero.id].burstEffect.targets === 'team') {
      battle.heal(hero);
      continue;
    }
    const targets = action === 'burst' && HEROES[hero.id].burstEffect.targets === 'all' ? battle.livingEnemies : [front];
    for (const enemy of targets) for (let i = 0; i < HITS; i++) battle.hit(hero, enemy, action, i * 1000);
  }
  if (battle.waveCleared) {
    if (!battle.outcome) battle.nextWave();
    return;
  }
  for (const enemy of battle.livingEnemies) battle.strike(enemy);
  battle.endEnemyTurn();
}

/** Share of battles won by Auto, and the average number of turns. */
function simulate(id: number, team: Team, runs = 300): { won: number; turns: number } {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let won = 0;
  let turns = 0;
  for (let i = 0; i < runs; i++) {
    const battle = new Battle(stage(id), team, random);
    for (let turn = 0; turn < 200 && !battle.outcome; turn++) {
      autoTurn(battle);
      turns++;
    }
    if (battle.outcome === 'victory') won++;
  }
  return { won: won / runs, turns: turns / runs };
}

it('follows Fire > Wind > Earth > Water > Fire', () => {
  for (const [strong, weak] of [['Fire', 'Wind'], ['Wind', 'Earth'], ['Earth', 'Water'], ['Water', 'Fire']] as const) {
    expect(elementBonus(strong, weak)).toBe(1.5);
    expect(elementBonus(weak, strong)).toBe(0.75);
  }
  expect(elementBonus('Fire', 'Fire')).toBe(1);
  expect(elementBonus('Fire', 'Earth')).toBe(1);
});

describe('a turn', () => {
  it('gives each hero one action, then the enemies strike', () => {
    const { battle, hero, other, enemy } = start(1);
    expect(battle.act(hero, 'attack')).toBe(true);
    expect(battle.act(hero, 'attack')).toBe(false);
    expect(battle.heroesDone).toBe(false);
    battle.act(other, 'guard');
    expect(battle.heroesDone).toBe(true);
    expect(battle.strike(enemy).hits).toHaveLength(1);
    battle.endEnemyTurn();
    expect(battle.canAct(hero, 'attack')).toBe(true);
    expect(other.guarding).toBe(false);
  });

  it('does not wait for a fallen hero', () => {
    const { battle, hero, other } = start(1);
    other.hp = 0;
    expect(battle.act(other, 'attack')).toBe(false);
    battle.act(hero, 'attack');
    expect(battle.heroesDone).toBe(true);
  });
});

describe('spark', () => {
  const damage = (gap: number, by: 'same' | 'other') => {
    const { battle, hero, other, enemy } = start(3);
    battle.hit(by === 'other' ? other : hero, enemy, 'attack', 1000);
    return battle.hit(hero, enemy, 'attack', 1000 + gap)!;
  };

  it('needs two heroes hitting together', () => {
    expect(damage(SPARK_WINDOW, 'other').spark).toBe(true);
    expect(damage(SPARK_WINDOW + 1, 'other').spark).toBe(false);
    expect(damage(0, 'same').spark).toBe(false);
  });

  it('adds damage', () => {
    expect(damage(0, 'other').damage).toBeGreaterThan(damage(500, 'other').damage * 1.4);
  });
});

describe('burst', () => {
  it('needs a full gauge and empties it', () => {
    const { battle, hero } = start(1);
    expect(battle.act(hero, 'burst')).toBe(false);
    hero.gauge = FULL_BURST;
    expect(battle.act(hero, 'burst')).toBe(true);
    expect(hero.gauge).toBe(0);
  });

  it('fills by attacking', () => {
    const { battle, hero } = start(1);
    for (let i = 0; i < 3; i++) {
      battle.act(hero, 'attack');
      battle.endEnemyTurn();
    }
    expect(hero.gauge).toBe(FULL_BURST);
  });

  it("protects the team for two enemy turns after Dorran's", () => {
    const { battle, hero, enemy } = start(1, ['dorran']);
    const plain = battle.strike(enemy).hits[0]!.damage;
    hero.gauge = FULL_BURST;
    battle.act(hero, 'burst');
    const during: number[] = [];
    for (let i = 0; i < 3; i++) {
      during.push(battle.strike(enemy).hits[0]!.damage);
      battle.endEnemyTurn();
    }
    expect(during[0]).toBeLessThan(plain * 0.65);
    expect(during[1]).toBeLessThan(plain * 0.65);
    expect(during[2]).toBe(plain);
  });
});

describe("Clair's healing Burst", () => {
  it('gives living heroes 40% of their full HP and never more than they lost', () => {
    const { battle, hero, other } = start(1, ['dorran', 'clair', 'eldrin']);
    hero.hp = 100;
    other.hp = other.maxHp - 50;
    battle.heroes[2]!.hp = 0;
    expect(battle.heal(other).map(({ hero: { id }, amount }) => [id, amount])).toEqual([['dorran', 400], ['clair', 50]]);
    expect(hero.hp).toBe(500);
    expect(battle.heroes[2]!.hp).toBe(0);
  });

  it('is kept by Auto until someone is hurt', () => {
    const { battle, hero, other } = start(1, ['dorran', 'clair']);
    other.gauge = FULL_BURST;
    expect(autoAction(battle, other)).toBe('attack');
    hero.hp = hero.maxHp * 0.6;
    expect(autoAction(battle, other)).toBe('burst');
  });
});

it("raises the team's damage this turn and the next after Pica's Burst", () => {
  const { battle, hero, other, enemy } = start(1, ['pica', 'dorran']);
  enemy.hp = enemy.maxHp = 1e6;
  const damage = () => battle.hit(other, enemy, 'attack', 0)!.damage;
  const plain = damage();
  hero.gauge = FULL_BURST;
  battle.act(hero, 'burst');
  const raised = damage();
  expect(raised / plain).toBeCloseTo(1.3, 1);
  battle.endEnemyTurn();
  expect(damage()).toBe(raised);
  battle.endEnemyTurn();
  expect(damage()).toBe(plain);
});

describe('the boss', () => {
  const boss = (): { battle: Battle; hero: HeroFighter; enemy: EnemyFighter } => {
    const { battle } = start(3, ['dorran']);
    battle.nextWave();
    battle.nextWave();
    return { battle, hero: battle.heroes[0]!, enemy: battle.enemies[0]! };
  };

  it('warns one turn before its big attack, then starts over', () => {
    const { battle, enemy } = boss();
    const seen = Array.from({ length: 6 }, () => [battle.strike(enemy).big, enemy.preparing]);
    expect(seen).toEqual([[false, false], [false, true], [true, false], [false, false], [false, true], [true, false]]);
  });

  it('is much less dangerous to a guarding hero', () => {
    const { battle, hero, enemy } = boss();
    enemy.preparing = true;
    const open = battle.strike(enemy).hits[0]!.damage;
    enemy.preparing = true;
    battle.act(hero, 'guard');
    expect(battle.strike(enemy).hits[0]!.damage).toBeLessThan(open * 0.45);
  });
});

it('ends in victory after the last wave, or in defeat', () => {
  const { battle, hero } = start(1, ['dorran']);
  battle.enemies.forEach((enemy) => (enemy.hp = 0));
  expect(battle.outcome).toBeUndefined();
  battle.nextWave();
  expect(battle.enemies).toHaveLength(2);
  battle.enemies.forEach((enemy) => (enemy.hp = 0));
  expect(battle.outcome).toBe('victory');
  hero.hp = 0;
  expect(battle.outcome).toBe('defeat');
});

it('ignores hits on an enemy that is already down', () => {
  const { battle, hero, enemy } = start(1);
  enemy.hp = 0;
  expect(battle.hit(hero, enemy, 'attack', 0)).toBeUndefined();
});

describe('difficulty with Auto', () => {
  it('lets a new Dorran win the first two stages alone', () => {
    for (const id of [1, 2]) expect(simulate(id, ['dorran']).won, `stage ${id}`).toBeGreaterThan(0.95);
  });

  it('lets Dorran and Eldrin beat every stage in a reasonable time', () => {
    for (const id of [1, 2, 3]) {
      const { won, turns } = simulate(id, ['dorran', 'eldrin']);
      expect(won, `stage ${id}`).toBeGreaterThan(0.9);
      expect(turns).toBeLessThan(25);
    }
  });

  it('lets a team with Clair beat every stage', () => {
    for (const team of [['dorran', 'clair'], ['dorran', 'eldrin', 'clair']] satisfies Team[]) {
      for (const id of [1, 2, 3]) {
        const { won, turns } = simulate(id, team);
        expect(won, `stage ${id} with ${team.join(' and ')}`).toBeGreaterThan(0.9);
        expect(turns).toBeLessThan(40);
      }
    }
  });

  it('lets a team with Pica beat every stage', () => {
    for (const team of [['dorran', 'pica'], ['dorran', 'eldrin', 'clair', 'pica']] satisfies Team[]) {
      for (const id of [1, 2, 3]) {
        const { won, turns } = simulate(id, team);
        expect(won, `stage ${id} with ${team.join(' and ')}`).toBeGreaterThan(0.9);
        expect(turns).toBeLessThan(40);
      }
    }
  });

  it('makes the boss a real test for one hero', () => {
    expect(simulate(3, ['dorran']).won).toBeLessThan(0.6);
  });
});
