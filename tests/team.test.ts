import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { HEROES, HERO_IDS, type HeroId } from '../src/heroes';
import { loadTeam, parseTeam, saveTeam, setLeader, teamPower, toggleHero } from '../src/team';

it('adds and removes a hero', () => {
  expect(toggleHero(['dorran'], 'dorran')).toEqual([]);
  expect(toggleHero([], 'dorran')).toEqual(['dorran']);
  expect(toggleHero(['dorran'], 'eldrin')).toEqual(['dorran', 'eldrin']);
  expect(toggleHero(['dorran', 'eldrin'], 'dorran')).toEqual(['eldrin']);
});

it('makes a member the leader', () => {
  expect(setLeader(['dorran', 'eldrin'], 'eldrin')).toEqual(['eldrin', 'dorran']);
  expect(setLeader(['dorran', 'eldrin'], 'dorran')).toEqual(['dorran', 'eldrin']);
  expect(setLeader(['dorran'], 'eldrin')).toEqual(['dorran']);
});

it('adds up team power', () => {
  expect(teamPower([])).toBe(0);
  expect(teamPower(['dorran'])).toBe(350);
  expect(teamPower(['dorran', 'eldrin'])).toBe(685);
});

it('falls back to Dorran when the saved team is missing or broken', () => {
  for (const saved of [null, '', '{', '{}', '[]', '["wira"]', '["toString"]', '[1]']) expect(parseTeam(saved)).toEqual(['dorran']);
  expect(parseTeam('["dorran","dorran"]')).toEqual(['dorran']);
});

it('works when the browser has no storage', () => {
  saveTeam(['dorran']);
  expect(loadTeam()).toEqual(['dorran']);
});

it('has every picture for every hero', () => {
  const battle: Record<HeroId, string[]> = {
    dorran: ['battle-dorran', 'burst-dorran'],
    eldrin: ['battle-eldrin', 'attack-eldrin', 'burst-eldrin'],
    clair: ['attack-clair', 'burst-clair', 'clair-bolt'],
    pica: ['attack-pica', ...['shot', 'circle', 'vortex', 'ribbon', 'flash', 'crescent', 'arrow', 'star', 'loop'].map((name) => `pica-${name}`)],
  };
  for (const id of HERO_IDS) {
    for (const key of [id, `card-${id}`, `portrait-${id}`, `tall-${id}`, `tag-${HEROES[id].element.toLowerCase()}`, ...battle[id]]) expect(existsSync(`public/assets/${key}.webp`), key).toBe(true);
  }
});
