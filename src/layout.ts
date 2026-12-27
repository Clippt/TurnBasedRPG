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
    namePlate: { x, y: 242 + shift, width: 270, height: 76 },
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
}

export const CARD_HEIGHT = 204;
export const BOSS_CARD_HEIGHT = 236;

/** The blocks need 1152 units; the rest of the height is shared between them. */
export function stageSelectLayout(height: number): StageSelectLayout {
  const gap = (height - 1152) / 7;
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
  };
}

export interface HeroLayout {
  back: Rect;
  feetY: number;
  /** Previous and next hero. */
  arrows: [Rect, Rect];
  info: Rect;
  burst: Rect;
}

/** The blocks need 1240 units; the rest of the height is shared between them. */
export function heroLayout(height: number): HeroLayout {
  const gap = (height - 1240) / 4;
  const x = WIDTH / 2;
  return {
    back: { x: 58, y: 62 + gap, width: 88, height: 88 },
    feetY: 560 + gap * 1.5,
    arrows: [
      { x: 58, y: 370 + gap * 1.5, width: 88, height: 88 },
      { x: WIDTH - 58, y: 370 + gap * 1.5, width: 88, height: 88 },
    ],
    info: { x, y: 806 + gap * 2.3, width: 684, height: 400 },
    burst: { x, y: 1120 + gap * 2.8, width: 684, height: 180 },
  };
}

export interface TeamLayout {
  back: Rect;
  feetY: number;
  slots: Rect[];
  summaryY: number;
  list: Rect;
  cards: Rect[];
  save: Rect;
}

/** The blocks need 1230 units; the rest of the height is shared between them. */
export function teamLayout(height: number): TeamLayout {
  const gap = (height - 1230) / 5;
  const feetY = 420 + gap * 2;
  const list: Rect = { x: WIDTH / 2, y: 804 + gap * 3, width: 684, height: 480 };
  return {
    back: { x: 58, y: 62 + gap, width: 88, height: 88 },
    feetY,
    slots: Array.from({ length: 4 }, (_, i) => ({ x: 102 + i * 172, y: feetY - 108, width: 168, height: 240 })),
    summaryY: 520 + gap * 2.5,
    list,
    cards: Array.from({ length: 8 }, (_, i) => ({
      x: 129 + (i % 4) * 154,
      y: list.y - 74 + Math.floor(i / 4) * 200,
      width: 146,
      height: 192,
    })),
    save: { x: WIDTH / 2, y: 1138 + gap * 4, width: 496, height: 109 },
  };
}
