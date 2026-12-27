/** All positions use a 720-wide design space; the height follows the phone's shape. */
export const WIDTH = 720;
/** The canvas has twice as many pixels as the design, so text and Dorran stay sharp on phone screens. */
export const RESOLUTION = 2;
export const MIN_HEIGHT = 1280; // 16:9
export const MAX_HEIGHT = 1600; // 20:9

/** Height at which the screens match the proposal exactly. */
const BASE_HEIGHT = 1400;

export function designHeight(viewWidth: number, viewHeight: number): number {
  if (viewWidth <= 0 || viewHeight <= 0) return BASE_HEIGHT;
  const height = Math.round((WIDTH * viewHeight) / viewWidth);
  return Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, height));
}

export interface Rect {
  /** Centre of the rectangle. */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HomeLayout {
  namePlate: Rect;
  feetY: number;
  play: Rect;
  editTeam: Rect;
  hero: Rect;
}

export function homeLayout(height: number): HomeLayout {
  const shift = (height - BASE_HEIGHT) / 2;
  const x = WIDTH / 2;
  return {
    namePlate: { x, y: 262 + shift, width: 270, height: 76 },
    feetY: 730 + shift,
    play: { x, y: 943 + shift, width: 620, height: 136 },
    editTeam: { x: 206, y: 1098 + shift, width: 290, height: 100 },
    hero: { x: 514, y: 1098 + shift, width: 290, height: 100 },
  };
}

export interface StageSelectLayout {
  headerY: number;
  back: Rect;
  map: Rect;
  cards: Rect[];
  team: Rect;
  editTeam: Rect;
  proceed: Rect;
  costY: number;
}

export const CARD_HEIGHT = 204;
export const BOSS_CARD_HEIGHT = 236;

/** Fills a 16:9 phone exactly; taller phones share the extra height between the blocks. */
export function stageSelectLayout(height: number): StageSelectLayout {
  const gap = (height - MIN_HEIGHT) / 8;
  const x = WIDTH / 2;
  const block = (top: number, gaps: number, blockHeight: number, width = 684): Rect => ({
    x,
    y: top + gaps * gap + blockHeight / 2,
    width,
    height: blockHeight,
  });
  const team = block(1056, 6, 96, WIDTH);
  return {
    headerY: 62 + gap,
    back: { x: 58, y: 62 + gap, width: 88, height: 88 },
    map: block(118, 2, 209),
    cards: [block(340, 3, CARD_HEIGHT), block(558, 4, CARD_HEIGHT), block(804, 5, BOSS_CARD_HEIGHT)],
    team,
    editTeam: { x: 618, y: team.y, width: 160, height: 88 },
    proceed: { x, y: 1204 + 7 * gap, width: 460, height: 88 },
    costY: 1260 + 7 * gap,
  };
}
