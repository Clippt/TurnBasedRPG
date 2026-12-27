import type { GameObjects, Scene } from 'phaser';
import type { Rect } from '../layout';
import { pressable } from './press';
import { label } from './text';

/** `frame` is the share of the texture inside the outer frame line. The rest is glow and shadow, which are not part of the button. */
const SKINS = {
  gold: { texture: 'button-gold', frame: { width: 624 / 660, height: 138 / 176 }, size: 58, color: '#fff6d6', stroke: '#7a460e', strokeThickness: 10 },
  steel: { texture: 'button-steel', frame: { width: 553 / 581, height: 139 / 168 }, size: 38, color: '#f4f8fc', stroke: '#141b26', strokeThickness: 4 },
} as const;

export function button(
  scene: Scene,
  area: Rect,
  text: string,
  skin: keyof typeof SKINS,
  onPress: () => void,
): GameObjects.Container {
  const { texture, frame, size, ...style } = SKINS[skin];
  const image = scene.add.image(0, 0, texture).setDisplaySize(area.width / frame.width, area.height / frame.height);
  const container = scene.add.container(area.x, area.y, [image, label(scene, 0, 0, text, size, style)]);
  pressable(container, area, onPress);
  return container;
}
