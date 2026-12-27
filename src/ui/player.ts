import type { Scene } from 'phaser';
import { SAMPLE_PLAYER } from '../sample';
import { bar } from './bar';
import { MUTED, NUMBER, left } from './text';

/** The player's level, energy, coins and gems, at the right edge of the screen. */
export function playerPanel(scene: Scene, y: number): void {
  const { level, levelProgress, energy, maxEnergy, coins, gems } = SAMPLE_PLAYER;
  const x = 448;
  const panel = scene.add.graphics();
  panel.fillStyle(0x1b2838).fillRoundedRect(x, y - 46, 290, 92, 22);
  panel.lineStyle(2, 0x4a6076).strokeRoundedRect(x, y - 46, 290, 92, 22);
  bar(scene, x + 66, y - 2, 200, 9, levelProgress, 0xe9b04f);
  scene.add.image(x + 34, y - 14, 'icon-player');
  left(scene, x + 66, y - 26, `Player Lv. ${level}`, 23, MUTED);
  scene.add.image(x + 192, y - 26, 'icon-energy').setScale(0.75);
  left(scene, x + 206, y - 26, `${energy}/${maxEnergy}`, 23);
  scene.add.image(x + 82, y + 24, 'icon-coin').setScale(0.8);
  left(scene, x + 100, y + 24, NUMBER.format(coins), 24);
  scene.add.image(x + 190, y + 24, 'icon-gem').setScale(0.8);
  left(scene, x + 208, y + 24, NUMBER.format(gems), 24);
}
