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

/** Where a team member stands. Heroes further back are smaller and higher up. */
export interface Spot {
  x: number;
  feetY: number;
  scale: number;
}

export interface HomeLayout {
  /** Middle of the row in the top bar. The bar ends 46 below it. */
  barY: number;
  team: Rect;
  play: Rect;
  editTeam: Rect;
  hero: Rect;
}

/** Follows the Home design, which fills 1280 units. Taller phones get more room between the blocks. */
export function homeLayout(height: number): HomeLayout {
  const extra = height - MIN_HEIGHT;
  const x = WIDTH / 2;
  const buttonY = 1118 + extra * 0.85;
  return {
    barY: 47 + extra * 0.1,
    team: { x, y: 194 + extra * 0.25, width: 473, height: 130 },
    play: { x, y: 962 + extra * 0.78, width: 600, height: 128 },
    editTeam: { x: 208, y: buttonY, width: 280, height: 88 },
    hero: { x: 512, y: buttonY, width: 280, height: 88 },
  };
}

/** Places for a team of `size` heroes on Home, leader first. */
export function homeSpots(size: number, height: number): Spot[] {
  const y = 782 + (height - MIN_HEIGHT) * 0.55;
  const leader = { feetY: y, scale: 0.36 };
  if (size <= 1) return [{ ...leader, x: 360, scale: 0.4 }].slice(0, size);
  if (size === 2) {
    return [
      { ...leader, x: 470 },
      { x: 215, feetY: y - 33, scale: 0.32 },
    ];
  }
  return [
    { ...leader, x: 436 },
    { x: 262, feetY: y - 33, scale: 0.31 },
    { x: 614, feetY: y - 38, scale: 0.29 },
    { x: 108, feetY: y - 71, scale: 0.28 },
  ].slice(0, size);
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
  hero: { x: number; feetY: number };
  status: Rect;
  list: Rect;
  /** Element filters in the list's title row. */
  filters: Rect[];
  cards: Rect[];
  hintY: number;
}

/** Follows the Hero page design, which fills 1280 units. Taller phones get more room around the hero. */
export function heroLayout(height: number): HeroLayout {
  const extra = height - MIN_HEIGHT;
  const listTop = 676 + extra * 0.8;
  return {
    back: { x: 58, y: 57 + extra * 0.15, width: 88, height: 88 },
    hero: { x: 300, feetY: 566 + extra * 0.65 },
    status: { x: 580, y: listTop - 162, width: 250, height: 300 },
    list: { x: WIDTH / 2, y: listTop + 282, width: 676, height: 564 },
    filters: Array.from({ length: 5 }, (_, i) => ({ x: 255 + i * 96, y: listTop + 32, width: 94, height: 88 })),
    cards: Array.from({ length: 8 }, (_, i) => ({
      x: 117 + (i % 4) * 162,
      y: listTop + 184 + Math.floor(i / 4) * 222,
      width: 147,
      height: 208,
    })),
    hintY: listTop + 536,
  };
}

export interface BattleLayout {
  hudY: number;
  boss: Rect;
  /** Feet of the first hero and the first enemy. */
  groundY: number;
  /** One for each team place, two by two. */
  panels: Rect[];
  hintY: number;
}

/** The bars and hero panels keep their size; taller phones get a larger field. */
export function battleLayout(height: number): BattleLayout {
  return {
    hudY: 52,
    boss: { x: WIDTH / 2, y: 180, width: 690, height: 147 },
    groundY: height - 350 - (height - MIN_HEIGHT) * 0.42,
    panels: Array.from({ length: 4 }, (_, i) => ({
      x: i % 2 ? 536 : 184,
      y: height - 252 + Math.floor(i / 2) * 140,
      width: 344,
      height: 130,
    })),
    hintY: height - 24,
  };
}

export interface BurstLayout {
  back: Rect;
  groundY: number;
  textY: number;
  again: Rect;
}

export function burstLayout(height: number): BurstLayout {
  const { back } = heroLayout(height);
  const { groundY } = battleLayout(height);
  return { back, groundY, textY: groundY + 110, again: { x: WIDTH / 2, y: groundY + 230, width: 420, height: 92 } };
}

export interface TeamLayout {
  back: Rect;
  feetY: number;
  slots: Rect[];
  /** Above each hero: the leader's tag, or the button that makes them leader. */
  leaders: Rect[];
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
    leaders: Array.from({ length: 4 }, (_, i) => ({ x: 102 + i * 172, y: feetY - 274, width: 168, height: 88 })),
    summaryY: 520 + gap * 2.5,
    list,
    cards: Array.from({ length: 8 }, (_, i) => ({
      x: 129 + (i % 4) * 154,
      y: list.y - 74 + Math.floor(i / 4) * 200,
      width: 146,
      height: 192,
    })),
    save: { x: WIDTH / 2, y: 1138 + gap * 4, width: 507, height: 117 },
  };
}
