/**
 * Sample values copied from the Select Stage design. Nothing earns, spends or saves them yet:
 * replace this file with the real player data once battles exist.
 */
export const SAMPLE_PLAYER = {
  /** A new player starts at level 1 with no progress. */
  level: 1,
  levelProgress: 0,
  energy: 42,
  maxEnergy: 60,
  coins: 25400,
  gems: 1500,
  /** Stars earned for each cleared stage, by stage id. A new player has cleared none. */
  stars: {} as Readonly<Record<number, number>>,
};
