import type { GameObjects, Scene } from 'phaser';
import type { Rect } from '../layout';
import { pressable } from './press';
import { label } from './text';

/** `glow` is the soft edge around the frame in the texture; it does not count as part of the button. */
const SKINS = {
  gold: { texture: 'button-gold', glow: 20, size: 58, color: '#fff6d6', stroke: '#7a460e', strokeThickness: 10 },
  glass: { texture: 'button-glass', glow: 10, size: 40, color: '#f4f8fc', stroke: '#141b26', strokeThickness: 4 },
  glassSmall: { texture: 'button-glass-small', glow: 10, size: 40, color: '#f4f8fc', stroke: '#141b26', strokeThickness: 4 },
} as const;

export function button(
  scene: Scene,
  area: Rect,
  text: string,
  skin: keyof typeof SKINS,
  onPress: () => void,
): GameObjects.Container {
  const { texture, glow, size, ...style } = SKINS[skin];
  const image = scene.add.image(0, 0, texture).setDisplaySize(area.width + 2 * glow, area.height + 2 * glow);
  const container = scene.add.container(area.x, area.y, [image, label(scene, 0, 0, text, size, style)]);
  pressable(container, area, onPress);
  return container;
}
