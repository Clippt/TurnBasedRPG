import { HEROES, type Hero, type HeroId } from './heroes';

export const TEAM_SIZE = 4;

/** Heroes in order; the first one is the leader. */
export type Team = readonly HeroId[];

const DEFAULT_TEAM: Team = ['dorran'];
const SAVE_KEY = 'turnbasedrpg.team';

/** Takes a hero out of the team, or adds it at the end if there is room. */
export function toggleHero(team: Team, id: HeroId): Team {
  if (team.includes(id)) return team.filter((member) => member !== id);
  return team.length < TEAM_SIZE ? [...team, id] : team;
}

/** Moves a member to the front, which makes them the leader. The others keep their order. */
export function setLeader(team: Team, id: HeroId): Team {
  return team.includes(id) ? [id, ...team.filter((member) => member !== id)] : team;
}

/** One number for comparing teams: a tenth of HP, plus attack and defense. */
export function teamPower(team: Team): number {
  return team.reduce((sum, id) => {
    const { hp, attack, defense }: Hero['base'] = HEROES[id].base;
    return sum + Math.round(hp / 10) + attack + defense;
  }, 0);
}

/** Reads a saved team. Anything unknown, repeated or empty falls back to the starting team. */
export function parseTeam(saved: string | null): Team {
  try {
    const value: unknown = JSON.parse(saved ?? 'null');
    if (!Array.isArray(value)) return DEFAULT_TEAM;
    const known = value.filter((id): id is HeroId => typeof id === 'string' && Object.hasOwn(HEROES, id));
    const team = [...new Set(known)].slice(0, TEAM_SIZE);
    return team.length > 0 ? team : DEFAULT_TEAM;
  } catch {
    return DEFAULT_TEAM;
  }
}

/** Used when the browser blocks storage, so the team still lasts until the page closes. */
let inMemory: string | null = null;

export function loadTeam(): Team {
  try {
    return parseTeam(localStorage.getItem(SAVE_KEY) ?? inMemory);
  } catch {
    return parseTeam(inMemory);
  }
}

export function saveTeam(team: Team): void {
  inMemory = JSON.stringify(team);
  try {
    localStorage.setItem(SAVE_KEY, inMemory);
  } catch {
    // Storage is blocked or full; the copy in memory is enough for this visit.
  }
}
