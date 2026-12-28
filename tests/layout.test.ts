import { describe, expect, it } from 'vitest';
import { ELEMENTS, HEROES, HERO_IDS, STAT_BAR_MAX, heroesOf, type Stats } from '../src/heroes';
import { MAX_HEIGHT, MIN_HEIGHT, WIDTH, battleLayout, burstLayout, designHeight, heroLayout, homeLayout, homeSpots, stageSelectLayout, teamLayout, type Rect } from '../src/layout';

const top = (r: Rect) => r.y - r.height / 2;
const bottom = (r: Rect) => r.y + r.height / 2;

describe('designHeight', () => {
  it('follows the shape of the phone', () => {
    expect(designHeight(360, 700)).toBe(1400);
  });

  it('stays within the supported range', () => {
    expect(designHeight(1440, 900)).toBe(MIN_HEIGHT);
    expect(designHeight(300, 900)).toBe(MAX_HEIGHT);
  });

  it('copes with a window that has no size yet', () => {
    expect(designHeight(0, 0)).toBe(1400);
  });
});

describe.each([MIN_HEIGHT, 1400, MAX_HEIGHT])('at height %i', (height) => {
  const home = homeLayout(height);
  const stages = stageSelectLayout(height);
  const hero = heroLayout(height);
  const heroColumn = [hero.back, hero.status, hero.list];
  const team = teamLayout(height);
  const teamColumn = [team.back, team.leaders[0]!, team.slots[0]!, team.list, team.save];
  const burst = burstLayout(height);
  const burstColumn = [burst.back, burst.again];
  const homeColumn = [home.team, home.play, home.editTeam];
  const battle = battleLayout(height);
  const battleColumn = [battle.boss, battle.panels[0]!, battle.panels[2]!];
  const controls = [...battle.panels, home.play, home.editTeam, home.hero, stages.back, stages.editTeam];
  const column = [stages.back, stages.map, ...stages.cards, stages.team];

  it('keeps every control on screen', () => {
    for (const r of [...controls, ...hero.filters, ...hero.cards, ...battleColumn, ...burstColumn, ...homeColumn, ...column, ...heroColumn, ...teamColumn, ...team.cards, ...team.slots, ...team.leaders]) {
      expect(r.x - r.width / 2).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width / 2).toBeLessThanOrEqual(WIDTH);
      expect(top(r)).toBeGreaterThanOrEqual(0);
      expect(bottom(r)).toBeLessThanOrEqual(height);
    }
  });

  it('makes controls at least 44 px tall on a 360 px wide phone', () => {
    for (const r of controls) expect(r.height / 2).toBeGreaterThanOrEqual(44);
  });

  it.each([1, 2, 3, 4])('has room on Home for a team of %i', (size) => {
    const spots = homeSpots(size, height);
    expect(spots).toHaveLength(size);
    for (const { x, feetY, scale } of spots) {
      expect(feetY - 976 * scale - 80).toBeGreaterThan(bottom(home.team)); // the tallest hero and the name tag
      expect(feetY + 30).toBeLessThan(top(home.play));
      expect(x).toBeGreaterThan(90);
      expect(x).toBeLessThan(WIDTH - 90);
    }
  });

  it('leaves room for the tallest fighters between the bars and the panels', () => {
    expect(battle.groundY - 220 - 251 - 45).toBeGreaterThan(battle.hudY + 44); // a knight at the back, with its HP bar
    expect(battle.groundY - 70 - 335).toBeGreaterThan(bottom(battle.boss));
    expect(battle.groundY + 20).toBeLessThan(top(battle.panels[0]!));
  });

  it('keeps the hero list inside its panel, below the filters', () => {
    const [first, last] = [hero.cards[0]!, hero.cards[7]!];
    expect(bottom(hero.filters[0]!)).toBeLessThan(top(first));
    expect(bottom(last)).toBeLessThan(hero.hintY);
    expect(hero.hintY).toBeLessThan(bottom(hero.list));
  });

  it('does not overlap controls', () => {
    expect(bottom(home.play)).toBeLessThan(top(home.editTeam));
    expect(home.editTeam.x + home.editTeam.width / 2).toBeLessThan(home.hero.x - home.hero.width / 2);
    for (const list of [battleColumn, burstColumn, homeColumn, column, heroColumn, teamColumn, team.cards.filter((_, i) => i % 4 === 0), hero.cards.filter((_, i) => i % 4 === 0)]) {
      list.slice(1).forEach((r, i) => expect(bottom(list[i]!)).toBeLessThan(top(r)));
    }
  });
});

it('fits every hero stat in its bar', () => {
  for (const key of Object.keys(STAT_BAR_MAX) as (keyof Stats)[]) {
    for (const { base } of Object.values(HEROES)) expect(base[key]).toBeLessThanOrEqual(STAT_BAR_MAX[key]);
  }
});

it('filters the hero list by element', () => {
  expect(heroesOf()).toEqual(HERO_IDS);
  expect(heroesOf('Water')).toEqual(['eldrin', 'clair']);
  expect(heroesOf('Wind')).toEqual(['pica']);
  expect(heroesOf('Fire')).toEqual([]);
  expect(ELEMENTS.flatMap((element) => heroesOf(element))).toHaveLength(HERO_IDS.length);
});
