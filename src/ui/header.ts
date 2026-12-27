import type { Scene } from 'phaser';
import type { Rect } from '../layout';
import { pressable } from './press';
import { GOLD, left } from './text';

/** Back button and page name, for pages opened on top of the arena. */
export function header(scene: Scene, back: Rect, text: string, onBack: () => void): void {
  pressable(scene.add.container(back.x, back.y, [scene.add.image(0, 0, 'button-back-gold').setDisplaySize(98, 98)]), back, onBack);
  left(scene, 114, back.y, text, 42, GOLD).setShadow(0, 3, '#0b1219', 6, false, true);
}
