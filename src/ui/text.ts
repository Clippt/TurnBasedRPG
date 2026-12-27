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

export function title(scene: Scene, x: number, y: number, text: string, size = 52): GameObjects.Text {
  return label(scene, x, y, text, size).setShadow(0, 4, '#0b1219', 6, false, true);
}
