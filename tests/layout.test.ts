import { describe, expect, it } from 'vitest';
import { HEROES, STAT_BAR_MAX, type Stats } from '../src/heroes';
import { MAX_HEIGHT, MIN_HEIGHT, WIDTH, designHeight, heroLayout, homeLayout, stageSelectLayout, teamLayout, type Rect } from '../src/layout';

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
  const heroColumn = [hero.back, hero.info, hero.burst];
  const team = teamLayout(height);
  const teamColumn = [team.back, team.slots[0]!, team.list, team.save];
  const controls = [home.play, home.editTeam, home.hero, stages.back, stages.editTeam];
  const column = [stages.back, stages.map, ...stages.cards, stages.team];

  it('keeps every control on screen', () => {
    for (const r of [...controls, ...hero.arrows, ...column, ...heroColumn, ...teamColumn, ...team.cards, ...team.slots]) {
      expect(r.x - r.width / 2).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width / 2).toBeLessThanOrEqual(WIDTH);
      expect(top(r)).toBeGreaterThanOrEqual(0);
      expect(bottom(r)).toBeLessThanOrEqual(height);
    }
  });

  it('makes controls at least 44 px tall on a 360 px wide phone', () => {
    for (const r of controls) expect(r.height / 2).toBeGreaterThanOrEqual(44);
  });

  it('does not overlap controls', () => {
    expect(bottom(home.play)).toBeLessThan(top(home.editTeam));
    expect(home.editTeam.x + home.editTeam.width / 2).toBeLessThan(home.hero.x - home.hero.width / 2);
    for (const list of [column, heroColumn, teamColumn, team.cards.filter((_, i) => i % 4 === 0)]) {
      list.slice(1).forEach((r, i) => expect(bottom(list[i]!)).toBeLessThan(top(r)));
    }
  });
});

it('fits every hero stat in its bar', () => {
  for (const key of Object.keys(STAT_BAR_MAX) as (keyof Stats)[]) {
    for (const { base } of Object.values(HEROES)) expect(base[key]).toBeLessThanOrEqual(STAT_BAR_MAX[key]);
  }
});
