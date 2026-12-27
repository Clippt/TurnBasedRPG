import type { GameObjects, Scene } from 'phaser';

/** A rounded bar centred on `y`. `share` runs from 0 (empty) to 1 (full). */
export function bar(scene: Scene, x: number, y: number, width: number, height: number, share: number, color: number): GameObjects.Graphics {
  const radius = height / 2;
  const filled = width * Math.min(1, Math.max(0, share));
  const shape = scene.add.graphics();
  shape.fillStyle(0x0b121b).fillRoundedRect(x, y - radius, width, height, radius);
  // Below one full rounding the shape would spill out of the bar's end.
  if (filled >= height) shape.fillStyle(color).fillRoundedRect(x, y - radius, filled, height, radius);
  return shape;
}
