/** All positions use a 720-wide design space; the height follows the phone's shape. */
export const WIDTH = 720;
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
  nameY: number;
  feetY: number;
  pedestal: Rect;
  play: Rect;
  editTeam: Rect;
  hero: Rect;
}

export function homeLayout(height: number): HomeLayout {
  const shift = (height - BASE_HEIGHT) / 2;
  const x = WIDTH / 2;
  return {
    nameY: 285 + shift,
    feetY: 730 + shift,
    pedestal: { x, y: 757 + shift, width: 320, height: 162 },
    play: { x, y: 943 + shift, width: 620, height: 149 },
    editTeam: { x: 206, y: 1098 + shift, width: 290, height: 100 },
    hero: { x: 514, y: 1098 + shift, width: 290, height: 100 },
  };
}

export interface StageSelectLayout {
  titleY: number;
  back: Rect;
  cards: Rect[];
}

export function stageSelectLayout(height: number, count: number): StageSelectLayout {
  const shift = (height - BASE_HEIGHT) / 3;
  return {
    titleY: 100 + shift,
    back: { x: 92, y: 100 + shift, width: 136, height: 88 },
    cards: Array.from({ length: count }, (_, i) => ({
      x: WIDTH / 2,
      y: 320 + shift + i * 284,
      width: 646,
      height: 241,
    })),
  };
}
