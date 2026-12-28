import type { Hero } from './heroes';

/**
 * The heroes' idle motion. The sheet's idle frames barely move, so the game bends one sharp picture instead.
 * Positions are pixels in a picture of 800 x 920 with the feet on the bottom edge. Taller art starts above 0.
 */
export const HERO_WIDTH = 800;
export const HERO_HEIGHT = 920;
/** One full breath, in milliseconds. */
export const IDLE_PERIOD = 2400;

/** 0 at `from`, 1 at `to`, smooth in between. `from` may be the larger one. */
function ramp(value: number, from: number, to: number): number {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** How far the point (x, y) of the picture has moved after `time` milliseconds. */
export function idleOffset(x: number, y: number, time: number, gear: Hero['gear'] = 'sword and shield'): { dx: number; dy: number } {
  const phase = (time / IDLE_PERIOD) * Math.PI * 2;
  const breath = Math.sin(phase);
  /** The same wave, arriving later: loose parts follow the body. */
  const late = (delay: number) => Math.sin(phase - delay);

  // Only the upper body moves. Everything below the hips stays still, cape included.
  const body = ramp(y, 590, 380);
  let dy = -18 * breath * body;
  let dx = 8 * late(0.8) * body;

  // The chest widens while the head follows a little later.
  dx += (x - 410) * 0.02 * breath * ramp(y, 560, 400) * ramp(y, 200, 290);
  dy += -6 * late(0.6) * ramp(y, 250, 170);

  if (gear !== 'sword and shield') return { dx, dy };

  // The shield hangs on the arm and lags behind.
  dy += 10 * late(0.4) * ramp(x, 500, 600) * ramp(y, 240, 320) * ramp(y, 590, 480);

  // The weapon swings from the hand at (260, 560).
  // Its edge moves left further down, so the cape beside it stays still.
  const edge = 250 - 0.3 * Math.max(0, y - 640);
  const weapon = 0.075 * late(1) * ramp(x, edge, edge - 35) * ramp(y, 540, 600);
  dx += -(y - 560) * weapon;
  dy += (x - 260) * weapon;
  return { dx, dy };
}
