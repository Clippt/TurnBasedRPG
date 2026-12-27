/**
 * Sample values copied from the Select Stage design. Nothing earns, spends or saves them yet:
 * replace this file with the real player data once battles exist.
 */
export const SAMPLE_PLAYER = {
  level: 5,
  levelProgress: 0.65,
  energy: 42,
  maxEnergy: 60,
  coins: 25400,
  gems: 1500,
  teamPower: 4850,
  /** Stars earned for each cleared stage, by stage id. A new player has cleared none. */
  stars: {} as Readonly<Record<number, number>>,
};
