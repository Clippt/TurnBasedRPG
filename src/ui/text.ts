import type { GameObjects, Scene, Types } from 'phaser';

export const FONT = '"Roboto Condensed", sans-serif';

/** Bold game text, centred on its position and drawn at double resolution to stay sharp. */
export function label(
  scene: Scene,
  x: number,
  y: number,
  text: string,
  size: number,
  style: Types.GameObjects.Text.TextStyle = {},
): GameObjects.Text {
  return scene.add
    .text(x, y, text, {
      fontFamily: FONT,
      fontStyle: '700',
      fontSize: size,
      color: '#ffffff',
      resolution: 2,
      ...style,
    })
    .setOrigin(0.5);
}

export const GOLD = '#f3d08a';
export const MUTED = '#c3ccd6';
export const NUMBER = new Intl.NumberFormat('en-US');

/** Game text that starts at `x` instead of being centred on it. */
export function left(scene: Scene, x: number, y: number, text: string, size: number, color = '#ffffff'): GameObjects.Text {
  return label(scene, x, y, text, size, { color }).setOrigin(0, 0.5);
}
