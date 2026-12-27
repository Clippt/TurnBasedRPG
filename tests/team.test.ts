import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { HERO_IDS } from '../src/heroes';
import { loadTeam, parseTeam, saveTeam, teamPower, toggleHero } from '../src/team';

it('adds and removes a hero', () => {
  expect(toggleHero(['dorran'], 'dorran')).toEqual([]);
  expect(toggleHero([], 'dorran')).toEqual(['dorran']);
  expect(toggleHero(['dorran'], 'fire-striker')).toEqual(['dorran', 'fire-striker']);
  expect(toggleHero(['dorran', 'fire-striker'], 'dorran')).toEqual(['fire-striker']);
});

it('adds up team power', () => {
  expect(teamPower([])).toBe(0);
  expect(teamPower(['dorran'])).toBe(350);
  expect(teamPower(['dorran', 'fire-striker'])).toBe(685);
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
  for (const id of HERO_IDS) {
    for (const key of [id, `card-${id}`, `portrait-${id}`]) expect(existsSync(`public/assets/${key}.webp`), key).toBe(true);
  }
});
