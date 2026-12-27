import type { Scene } from 'phaser';
import { WIDTH } from '../layout';

const NAVY = 0x121b28;

/** The Home arena, moved up so its stone circle stays under the feet, fading into the page colour. */
export function arena(scene: Scene, height: number, feetY: number): void {
  const picture = scene.add.image(WIDTH / 2, feetY - 14, 'bg-home');
  picture.setScale(Math.max(WIDTH / picture.width, (2 * feetY) / picture.height));
  const shade = scene.add.graphics();
  shade.fillGradientStyle(NAVY, NAVY, NAVY, NAVY, 0, 0, 1, 1).fillRect(0, feetY - 60, WIDTH, 150);
  shade.fillStyle(NAVY).fillRect(0, feetY + 90, WIDTH, height - feetY - 90);
}
